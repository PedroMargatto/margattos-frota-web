export const CATALOGO_RELATORIOS = [
  { codigo: "R01", titulo: "Cadastro Geral da Frota", grupo: "Frota" },
  { codigo: "R02", titulo: "Veículos por Status Operacional", grupo: "Frota" },
  { codigo: "R03", titulo: "Odômetro e Quilometragem Acumulada", grupo: "Frota" },
  { codigo: "R04", titulo: "Alertas de Revisão Preventiva", grupo: "Frota" },
  { codigo: "R05", titulo: "Abastecimentos Detalhados", grupo: "Combustível" },
  { codigo: "R06", titulo: "Consumo por Tipo de Combustível", grupo: "Combustível" },
  { codigo: "R07", titulo: "Comparativo Combustão vs Elétricos", grupo: "Combustível" },
  { codigo: "R08", titulo: "Custo Médio por Abastecimento", grupo: "Combustível" },
  { codigo: "R09", titulo: "Resumo de Abastecimentos da Empresa", grupo: "Combustível" },
  { codigo: "R10", titulo: "Manutenções Registradas", grupo: "Manutenção" },
  { codigo: "R11", titulo: "Preventiva vs Corretiva", grupo: "Manutenção" },
  { codigo: "R12", titulo: "Ocorrências Bloqueantes e OS Automáticas", grupo: "Manutenção" },
  { codigo: "R13", titulo: "Depreciação Linear por Veículo", grupo: "Financeiro" },
  { codigo: "R14", titulo: "Valor Contábil Líquido (VCL)", grupo: "Financeiro" },
  { codigo: "R15", titulo: "Custo Total por KM (Combustível + Manutenção)", grupo: "Financeiro" },
  { codigo: "R16", titulo: "Mapa de Pneus (P1–P4)", grupo: "Ativos" },
  { codigo: "R17", titulo: "Auditoria Multi-Empresa (Isolamento)", grupo: "Auditoria" },
  { codigo: "R18", titulo: "Consolidado Executivo da Frota", grupo: "Executivo" },
];

function normalizarMoeda(valor, moeda = "BRL", taxaEur = 0.16) {
  const num = Number(valor || 0);
  const convertido = moeda === "EUR" ? num * Number(taxaEur || 0.16) : num;
  if (moeda === "EUR") {
    return new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" }).format(convertido);
  }
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(convertido);
}

function somar(lista, campo = "valorTotal") {
  return (lista || []).reduce((acc, item) => acc + Number(item?.[campo] || 0), 0);
}

function filtrarEmpresa(lista, empresaId) {
  const alvo = Number(empresaId);
  return (lista || []).filter((item) => Number(item?.empresaId) === alvo);
}

export function construirRelatorio(codigo, contexto = {}) {
  const cod = String(codigo || "R01").toUpperCase();
  const base = contexto.dadosFrota || {};
  const empresaId = Number(contexto.empresaId ?? 10);
  const moeda = contexto.moeda || "BRL";
  const taxaEur = Number(contexto.taxaEur ?? 0.16);

  const veiculos = filtrarEmpresa(base.veiculos, empresaId);
  const motoristas = filtrarEmpresa(base.motoristas, empresaId);
  const abastecimentos = filtrarEmpresa(base.abastecimentos, empresaId);
  const trocasOleo = filtrarEmpresa(base.trocasOleo, empresaId);
  const manutencoes = filtrarEmpresa(base.manutencoes, empresaId);
  const pneus = filtrarEmpresa(base.pneus, empresaId);
  const baterias = filtrarEmpresa(base.baterias, empresaId);
  const encargos = filtrarEmpresa(base.encargosVeiculo, empresaId);
  const depreciacoes = filtrarEmpresa(base.depreciacoes, empresaId);
  const multas = filtrarEmpresa(base.multas, empresaId);
  const baixas = filtrarEmpresa(base.baixasVeiculos, empresaId);
  const solicitacoes = filtrarEmpresa(base.solicitacoesViagem, empresaId);

  const mapaVeiculos = {};
  veiculos.forEach((v) => {
    mapaVeiculos[Number(v.id)] = v;
  });
  const placaDe = (id) => mapaVeiculos[Number(id)]?.placa || `VEIC-${id}`;

  switch (cod) {
    case "R01":
      return {
        colunas: ["PLACA", "MODELO", "ANO", "COMBUSTÍVEL", "STATUS", "KM"],
        linhas: veiculos.map((v) => ({
          PLACA: v.placa || "—",
          MODELO: v.modelo || "—",
          ANO: v.ano || "2026",
          COMBUSTÍVEL: v.combustivel || "Diesel / Híbrido",
          STATUS: v.status || "Ativo",
          KM: Number(v.kmAtual || 0).toLocaleString("pt-BR"),
        })),
      };

    case "R02": {
      const contagem = {};
      veiculos.forEach((v) => {
        const st = v.status || "Ativo";
        contagem[st] = (contagem[st] || 0) + 1;
      });
      return {
        colunas: ["STATUS", "QUANTIDADE", "% DA FROTA"],
        linhas: Object.entries(contagem).map(([status, qtd]) => ({
          STATUS: status,
          QUANTIDADE: qtd,
          "% DA FROTA": veiculos.length ? `${Math.round((qtd / veiculos.length) * 100)}%` : "0%",
        })),
      };
    }

    case "R03":
      return {
        colunas: ["PLACA", "MODELO", "KM ATUAL", "SOLICITAÇÕES"],
        linhas: [...veiculos]
          .sort((a, b) => Number(b.kmAtual || 0) - Number(a.kmAtual || 0))
          .map((v) => ({
            PLACA: v.placa,
            MODELO: v.modelo,
            "KM ATUAL": Number(v.kmAtual || 0).toLocaleString("pt-BR"),
            SOLICITAÇÕES: solicitacoes.filter((s) => Number(s.veiculoId) === Number(v.id)).length,
          })),
      };

    case "R04":
      return {
        colunas: ["PLACA", "MODELO", "REVISÃO PENDENTE", "KM ATUAL"],
        linhas: veiculos.map((v) => ({
          PLACA: v.placa,
          MODELO: v.modelo,
          "REVISÃO PENDENTE": v.revisaoPendente ? "Pendente" : "Em dia",
          "KM ATUAL": Number(v.kmAtual || 0).toLocaleString("pt-BR"),
        })),
      };

    case "R05":
      return {
        colunas: ["DATA", "PLACA", "TIPO", "QUANTIDADE", "VALOR TOTAL"],
        linhas: abastecimentos.map((a) => ({
          DATA: a.data || "—",
          PLACA: placaDe(a.veiculoId),
          TIPO: a.tipo || "—",
          QUANTIDADE: Number(a.quantidade || 0).toLocaleString("pt-BR"),
          "VALOR TOTAL": normalizarMoeda(a.valorTotal, moeda, taxaEur),
        })),
      };

    case "R06": {
      const porTipo = {};
      abastecimentos.forEach((a) => {
        const t = a.tipo || "OUTROS";
        if (!porTipo[t]) porTipo[t] = { qtd: 0, valor: 0 };
        porTipo[t].qtd += Number(a.quantidade || 0);
        porTipo[t].valor += Number(a.valorTotal || 0);
      });
      return {
        colunas: ["COMBUSTÍVEL", "VOLUME", "VALOR TOTAL"],
        linhas: Object.entries(porTipo).map(([t, info]) => ({
          COMBUSTÍVEL: t,
          VOLUME: info.qtd.toLocaleString("pt-BR"),
          "VALOR TOTAL": normalizarMoeda(info.valor, moeda, taxaEur),
        })),
      };
    }

    case "R07": {
      const eletrica = abastecimentos.filter((a) => String(a.tipo).toUpperCase() === "ELETRICA");
      const combustao = abastecimentos.filter((a) => String(a.tipo).toUpperCase() !== "ELETRICA");
      return {
        colunas: ["CATEGORIA", "LANÇAMENTOS", "VOLUME", "VALOR TOTAL"],
        linhas: [
          {
            CATEGORIA: "Combustão",
            LANÇAMENTOS: combustao.length,
            VOLUME: somar(combustao, "quantidade").toLocaleString("pt-BR"),
            "VALOR TOTAL": normalizarMoeda(somar(combustao, "valorTotal"), moeda, taxaEur),
          },
          {
            CATEGORIA: "Elétrica",
            LANÇAMENTOS: eletrica.length,
            VOLUME: somar(eletrica, "quantidade").toLocaleString("pt-BR"),
            "VALOR TOTAL": normalizarMoeda(somar(eletrica, "valorTotal"), moeda, taxaEur),
          },
        ],
      };
    }

    case "R08":
      return {
        colunas: ["PLACA", "ABASTECIMENTOS", "VALOR TOTAL", "MÉDIA"],
        linhas: veiculos.map((v) => {
          const itens = abastecimentos.filter((a) => Number(a.veiculoId) === Number(v.id));
          const total = somar(itens, "valorTotal");
          return {
            PLACA: v.placa,
            ABASTECIMENTOS: itens.length,
            "VALOR TOTAL": normalizarMoeda(total, moeda, taxaEur),
            MÉDIA: normalizarMoeda(itens.length ? total / itens.length : 0, moeda, taxaEur),
          };
        }),
      };

    case "R09":
      return {
        colunas: ["EMPRESA ID", "LANÇAMENTOS", "VOLUME", "CUSTO COMBUSTÍVEL"],
        linhas: [
          {
            "EMPRESA ID": empresaId,
            LANÇAMENTOS: abastecimentos.length,
            VOLUME: somar(abastecimentos, "quantidade").toLocaleString("pt-BR"),
            "CUSTO COMBUSTÍVEL": normalizarMoeda(somar(abastecimentos, "valorTotal"), moeda, taxaEur),
          },
        ],
      };

    case "R10":
      return {
        colunas: ["DATA", "PLACA", "TIPO", "DESCRIÇÃO", "VALOR"],
        linhas: [
          ...manutencoes.map((m) => ({
            DATA: m.data || "—",
            PLACA: placaDe(m.veiculoId),
            TIPO: "Manutenção",
            DESCRIÇÃO: m.descricao || "—",
            VALOR: normalizarMoeda(m.valorTotal, moeda, taxaEur),
          })),
          ...trocasOleo.map((t) => ({
            DATA: t.dataTroca || "—",
            PLACA: placaDe(t.veiculoId),
            TIPO: "Óleo",
            DESCRIÇÃO: t.oleo || "—",
            VALOR: normalizarMoeda(t.valorTotal, moeda, taxaEur),
          })),
          ...baterias.map((b) => ({
            DATA: b.data || "—",
            PLACA: placaDe(b.veiculoId),
            TIPO: "Bateria",
            DESCRIÇÃO: `${b.marca || ""} ${b.amperagem || ""}`.trim(),
            VALOR: normalizarMoeda(b.valorTotal, moeda, taxaEur),
          })),
        ],
      };

    case "R11":
      return {
        colunas: ["TIPO", "QUANTIDADE", "VALOR TOTAL"],
        linhas: [
          {
            TIPO: "Trocas de Óleo",
            QUANTIDADE: trocasOleo.length,
            "VALOR TOTAL": normalizarMoeda(somar(trocasOleo, "valorTotal"), moeda, taxaEur),
          },
          {
            TIPO: "Manutenções",
            QUANTIDADE: manutencoes.length,
            "VALOR TOTAL": normalizarMoeda(somar(manutencoes, "valorTotal"), moeda, taxaEur),
          },
          {
            TIPO: "Multas",
            QUANTIDADE: multas.length,
            "VALOR TOTAL": normalizarMoeda(somar(multas, "valorTotal"), moeda, taxaEur),
          },
        ],
      };

    case "R12":
      return {
        colunas: ["CÓDIGO", "PLACA", "STATUS", "OCORRÊNCIAS"],
        linhas: solicitacoes.map((s) => ({
          CÓDIGO: s.codigo || `SOL-${s.id}`,
          PLACA: placaDe(s.veiculoId),
          STATUS: s.status || "—",
          OCORRÊNCIAS: s.ocorrencias || "Sem ocorrência",
        })),
      };

    case "R13":
      return {
        colunas: ["PLACA", "VALOR BEM", "VIDA ÚTIL", "ANUAL"],
        linhas: depreciacoes.map((d) => ({
          PLACA: placaDe(d.veiculoId),
          "VALOR BEM": normalizarMoeda(d.valorBem, moeda, taxaEur),
          "VIDA ÚTIL": `${d.vida || 0} anos`,
          ANUAL: normalizarMoeda(d.anual, moeda, taxaEur),
        })),
      };

    case "R14":
      return {
        colunas: ["PLACA", "VALOR BEM", "ACUMULADA", "VCL ATUAL"],
        linhas: depreciacoes.map((d) => ({
          PLACA: placaDe(d.veiculoId),
          "VALOR BEM": normalizarMoeda(d.valorBem, moeda, taxaEur),
          ACUMULADA: normalizarMoeda(d.acumulada, moeda, taxaEur),
          "VCL ATUAL": normalizarMoeda(d.contabil, moeda, taxaEur),
        })),
      };

    case "R15":
      return {
        colunas: ["PLACA", "KM ATUAL", "COMBUSTÍVEL", "OUTROS", "CUSTO / KM"],
        linhas: veiculos.map((v) => {
          const id = Number(v.id);
          const comb = somar(abastecimentos.filter((a) => Number(a.veiculoId) === id), "valorTotal");
          const outros =
            somar(manutencoes.filter((m) => Number(m.veiculoId) === id), "valorTotal") +
            somar(trocasOleo.filter((t) => Number(t.veiculoId) === id), "valorTotal") +
            somar(pneus.filter((p) => Number(p.veiculoId) === id), "valorTotal") +
            somar(baterias.filter((b) => Number(b.veiculoId) === id), "valorTotal") +
            somar(encargos.filter((e) => Number(e.veiculoId) === id), "valorTotal") +
            somar(multas.filter((m) => Number(m.veiculoId) === id), "valorTotal");
          const km = Number(v.kmAtual || 0);
          return {
            PLACA: v.placa,
            "KM ATUAL": km.toLocaleString("pt-BR"),
            COMBUSTÍVEL: normalizarMoeda(comb, moeda, taxaEur),
            OUTROS: normalizarMoeda(outros, moeda, taxaEur),
            "CUSTO / KM": normalizarMoeda(km > 0 ? (comb + outros) / km : 0, moeda, taxaEur),
          };
        }),
      };

    case "R16":
      return {
        colunas: ["DATA", "PLACA", "POSIÇÃO", "MARCA / MEDIDA", "VALOR"],
        linhas: pneus.map((p) => ({
          DATA: p.data || "—",
          PLACA: placaDe(p.veiculoId),
          POSIÇÃO: p.posicao || "—",
          "MARCA / MEDIDA": `${p.marca || ""} ${p.medida || ""}`.trim() || "—",
          VALOR: normalizarMoeda(p.valorTotal, moeda, taxaEur),
        })),
      };

    case "R17":
      return {
        colunas: ["EMPRESA ID", "VEÍCULOS", "MOTORISTAS", "SOLICITAÇÕES", "BAIXAS"],
        linhas: [
          {
            "EMPRESA ID": empresaId,
            VEÍCULOS: veiculos.length,
            MOTORISTAS: motoristas.length,
            SOLICITAÇÕES: solicitacoes.length,
            BAIXAS: baixas.length,
          },
        ],
      };

    case "R18":
    default: {
      const totalComb = somar(abastecimentos, "valorTotal");
      const totalManut =
        somar(manutencoes, "valorTotal") +
        somar(trocasOleo, "valorTotal") +
        somar(pneus, "valorTotal") +
        somar(baterias, "valorTotal") +
        somar(encargos, "valorTotal") +
        somar(multas, "valorTotal");
      return {
        colunas: ["INDICADOR", "VALOR"],
        linhas: [
          { INDICADOR: "Veículos ativos", VALOR: veiculos.length },
          { INDICADOR: "Motoristas", VALOR: motoristas.length },
          { INDICADOR: "Total Combustível", VALOR: normalizarMoeda(totalComb, moeda, taxaEur) },
          { INDICADOR: "Total Manutenção / Outros", VALOR: normalizarMoeda(totalManut, moeda, taxaEur) },
          { INDICADOR: "Custo Consolidado", VALOR: normalizarMoeda(totalComb + totalManut, moeda, taxaEur) },
        ],
      };
    }
  }
}

export const montarRelatorio = construirRelatorio;