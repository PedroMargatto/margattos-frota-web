import { normalizarRelatorioResponse } from "./exportarCsv";

function moedaFormatada(valor, moeda = "BRL") {
  const num = Number(valor || 0);
  return num.toLocaleString("pt-BR", {
    style: "currency",
    currency: moeda === "EUR" ? "EUR" : "BRL",
  });
}

function pegarLista(dao, empresaId, ...nomesMetodo) {
  for (const nome of nomesMetodo) {
    const fn = dao?.[nome];
    if (typeof fn === "function") {
      const res = fn.call(dao, empresaId);
      if (Array.isArray(res)) return res;
    }
  }
  const estado = dao?.estado || dao?.dados || {};
  return Array.isArray(estado?.veiculos) && nomesMetodo.includes("listarVeiculos")
    ? estado.veiculos
    : [];
}

export function gerarRelatorio(codigo, dao, { empresaId = null, moeda = "BRL" } = {}) {
  const veiculos = pegarLista(dao, empresaId, "listarVeiculos", "getVeiculos");
  const abastecimentos = pegarLista(dao, empresaId, "listarAbastecimentos", "getAbastecimentos");
  const manutencoes = pegarLista(dao, empresaId, "listarManutencoes", "getManutencoes");

  const specs = {
    R01: () => ({
      titulo: "Cadastro Geral da Frota",
      colunas: ["Placa", "Modelo", "Ano", "Combustível", "Status", "KM"],
      linhas: veiculos.map((v) => [
        v.placa ?? "",
        v.modelo ?? "",
        v.ano ?? "",
        v.combustivel ?? v.tipo ?? "",
        v.status ?? "",
        v.km ?? v.odometro ?? 0,
      ]),
    }),

    R02: () => ({
      titulo: "Veículos por Status Operacional",
      colunas: ["Status", "Quantidade"],
      linhas: Object.entries(
        veiculos.reduce((acc, v) => {
          const k = v.status || "SEM_STATUS";
          acc[k] = (acc[k] || 0) + 1;
          return acc;
        }, {})
      ),
    }),

    R03: () => ({
      titulo: "Odômetro e Quilometragem Acumulada",
      colunas: ["Placa", "Modelo", "KM Atual", "Próxima Revisão"],
      linhas: veiculos.map((v) => [
        v.placa ?? "",
        v.modelo ?? "",
        v.km ?? 0,
        v.proximaRevisaoKm ?? v.proxRevisao ?? "-",
      ]),
    }),

    R04: () => ({
      titulo: "Alertas de Revisão Preventiva",
      colunas: ["Placa", "KM Atual", "Limite", "Situação"],
      linhas: veiculos.map((v) => {
        const km = Number(v.km || 0);
        const limite = Number(v.proximaRevisaoKm || 100000);
        const sit = km >= limite ? "VENCIDA" : km >= limite - 5000 ? "PROXIMA" : "EM_DIA";
        return [v.placa ?? "", km, limite, sit];
      }),
    }),

    R05: () => ({
      titulo: "Abastecimentos Detalhados",
      colunas: ["Data", "Placa", "Tipo", "Quantidade", "Valor Total"],
      linhas: abastecimentos.map((a) => [
        a.data ?? "",
        a.placa ?? "",
        a.tipo ?? "",
        `${a.quantidade ?? 0} ${a.unidade ?? (a.tipo === "ELETRICA" ? "kWh" : "L")}`,
        moedaFormatada(a.valorTotal ?? a.valor, moeda),
      ]),
    }),

    R06: () => ({
      titulo: "Consumo por Tipo de Combustível",
      colunas: ["Tipo", "Registros", "Total Gasto"],
      linhas: Object.entries(
        abastecimentos.reduce((acc, a) => {
          const tipo = a.tipo || "OUTRO";
          if (!acc[tipo]) acc[tipo] = { qtd: 0, total: 0 };
          acc[tipo].qtd += 1;
          acc[tipo].total += Number(a.valorTotal ?? a.valor ?? 0);
          return acc;
        }, {})
      ).map(([tipo, d]) => [tipo, d.qtd, moedaFormatada(d.total, moeda)]),
    }),

    R07: () => ({
      titulo: "Comparativo Combustão vs Elétricos",
      colunas: ["Categoria", "Total Gasto"],
      linhas: (() => {
        let comb = 0;
        let elet = 0;
        for (const a of abastecimentos) {
          const val = Number(a.valorTotal ?? a.valor ?? 0);
          if (String(a.tipo).toUpperCase() === "ELETRICA") elet += val;
          else comb += val;
        }
        return [
          ["Combustão", moedaFormatada(comb, moeda)],
          ["Elétricos", moedaFormatada(elet, moeda)],
        ];
      })(),
    }),

    R08: () => ({
      titulo: "Custo Médio por Abastecimento",
      colunas: ["Placa", "Abastecimentos", "Média"],
      linhas: Object.entries(
        abastecimentos.reduce((acc, a) => {
          const p = a.placa || "GERAL";
          if (!acc[p]) acc[p] = { n: 0, soma: 0 };
          acc[p].n += 1;
          acc[p].soma += Number(a.valorTotal ?? a.valor ?? 0);
          return acc;
        }, {})
      ).map(([p, d]) => [p, d.n, moedaFormatada(d.n ? d.soma / d.n : 0, moeda)]),
    }),

    R09: () => ({
      titulo: "Resumo de Abastecimentos da Empresa",
      colunas: ["Data", "Tipo", "Quantidade", "Valor Total"],
      linhas: abastecimentos.map((a) => [
        a.data ?? "",
        a.tipo ?? "",
        `${a.quantidade ?? 0} ${a.unidade ?? (a.tipo === "ELETRICA" ? "kWh" : "L")}`,
        moedaFormatada(a.valorTotal ?? a.valor, moeda),
      ]),
    }),

    R10: () => ({
      titulo: "Manutenções Registradas",
      colunas: ["Data", "Placa", "Tipo", "OS", "Custo"],
      linhas: manutencoes.map((m) => [
        m.data ?? "",
        m.placa ?? "",
        m.tipo ?? m.categoria ?? "",
        m.os ?? m.codigoOs ?? "-",
        moedaFormatada(m.custo ?? m.valor ?? 0, moeda),
      ]),
    }),

    R11: () => ({
      titulo: "Preventiva vs Corretiva",
      colunas: ["Categoria", "Quantidade", "Total"],
      linhas: Object.entries(
        manutencoes.reduce((acc, m) => {
          const cat = m.categoria || m.tipo || "OUTRA";
          if (!acc[cat]) acc[cat] = { n: 0, total: 0 };
          acc[cat].n += 1;
          acc[cat].total += Number(m.custo ?? m.valor ?? 0);
          return acc;
        }, {})
      ).map(([cat, d]) => [cat, d.n, moedaFormatada(d.total, moeda)]),
    }),

    R12: () => ({
      titulo: "Ocorrências Bloqueantes e OS Automáticas",
      colunas: ["OS", "Placa", "Severidade", "Status"],
      linhas: manutencoes
        .filter((m) => String(m.severidade || m.prioridade || "").toUpperCase().includes("BLOQ"))
        .map((m) => [m.os ?? "-", m.placa ?? "", m.severidade ?? "BLOQUEANTE", m.status ?? "ABERTA"]),
    }),

    R13: () => ({
      titulo: "Depreciação Linear por Veículo",
      colunas: ["Placa", "Valor Compra", "Residual", "Depreciação Estimada"],
      linhas: veiculos.map((v) => {
        const compra = Number(v.valorCompra ?? v.valor ?? 0);
        const residual = Number(v.valorResidual ?? compra * 0.2);
        return [
          v.placa ?? "",
          moedaFormatada(compra, moeda),
          moedaFormatada(residual, moeda),
          moedaFormatada(Math.max(0, compra - residual), moeda),
        ];
      }),
    }),

    R14: () => ({
      titulo: "Valor Contábil Líquido (VCL)",
      colunas: ["Placa", "VCL Estimado"],
      linhas: veiculos.map((v) => {
        const compra = Number(v.valorCompra ?? v.valor ?? 0);
        const dep = Number(v.depreciacaoAcumulada ?? 0);
        return [v.placa ?? "", moedaFormatada(Math.max(0, compra - dep), moeda)];
      }),
    }),

    R15: () => ({
      titulo: "Custo Total por KM (Combustível + Manutenção)",
      colunas: ["Placa", "KM", "Custo Total", "Custo/KM"],
      linhas: veiculos.map((v) => {
        const placa = v.placa ?? "";
        const km = Math.max(1, Number(v.km || 0));
        const gastoAb = abastecimentos
          .filter((a) => a.placa === placa)
          .reduce((s, a) => s + Number(a.valorTotal ?? a.valor ?? 0), 0);
        const gastoMn = manutencoes
          .filter((m) => m.placa === placa)
          .reduce((s, m) => s + Number(m.custo ?? m.valor ?? 0), 0);
        const total = gastoAb + gastoMn;
        return [placa, km, moedaFormatada(total, moeda), moedaFormatada(total / km, moeda)];
      }),
    }),

    R16: () => ({
      titulo: "Mapa de Pneus (P1–P4)",
      colunas: ["Placa", "P1", "P2", "P3", "P4"],
      linhas: veiculos.map((v) => {
        const p = v.pneus || {};
        return [v.placa ?? "", p.P1 ?? "OK", p.P2 ?? "OK", p.P3 ?? "OK", p.P4 ?? "OK"];
      }),
    }),

    R17: () => ({
      titulo: "Auditoria Multi-Empresa (Isolamento)",
      colunas: ["Empresa ID", "Veículos", "Abastecimentos", "Manutenções"],
      linhas: [[empresaId ?? "-", veiculos.length, abastecimentos.length, manutencoes.length]],
    }),

    R18: () => ({
      titulo: "Consolidado Executivo da Frota",
      colunas: ["Indicador", "Valor"],
      linhas: [
        ["Veículos", veiculos.length],
        ["Abastecimentos", abastecimentos.length],
        ["Manutenções", manutencoes.length],
        [
          "Total Abastecido",
          moedaFormatada(
            abastecimentos.reduce((s, a) => s + Number(a.valorTotal ?? a.valor ?? 0), 0),
            moeda
          ),
        ],
      ],
    }),
  };

  const montar = specs[codigo];
  const base = montar
    ? montar()
    : { titulo: `Relatório ${codigo}`, colunas: ["Info"], linhas: [] };

  return normalizarRelatorioResponse(
    {
      codigo,
      titulo: base.titulo,
      empresaId,
      moeda,
      geradoEm: new Date().toISOString(),
      colunas: base.colunas,
      linhas: base.linhas,
    },
    codigo
  );
}

export const CATALOGO_R01_R18 = [
  "R01", "R02", "R03", "R04", "R05", "R06",
  "R07", "R08", "R09", "R10", "R11", "R12",
  "R13", "R14", "R15", "R16", "R17", "R18",
].map((codigo) => ({
  codigo,
  titulo: gerarRelatorio(codigo, null).titulo,
}));