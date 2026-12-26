/**
 * Normaliza arrays vindos de frota-base.json ou de RelatorioResponseDTO (Spring Boot).
 */
function extrairLista(base, chaves) {
  for (const chave of chaves) {
    if (Array.isArray(base?.[chave])) return base[chave];
    if (Array.isArray(base?.dados?.[chave])) return base.dados[chave];
  }
  return [];
}

function normalizarNumero(valor, fallback = 0) {
  if (typeof valor === "number") return Number.isFinite(valor) ? valor : fallback;
  if (typeof valor === "string") {
    const limpo = valor
      .replace(/[R$€\s]/g, "")
      .replace(/\.(?=\d{3}(?:,|$))/g, "")
      .replace(",", ".");
    const parsed = Number(limpo);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
}

function extrairMesChave(dataRaw) {
  if (!dataRaw) return "Sem data";
  const texto = String(dataRaw).trim();
  const isoMatch = texto.match(/^(\d{4}-\d{2})/);
  if (isoMatch) return isoMatch[1];
  const brMatch = texto.match(/^\d{2}\/(\d{2})\/(\d{4})/);
  if (brMatch) return `${brMatch[2]}-${brMatch[1]}`;
  const dt = new Date(texto);
  if (!Number.isNaN(dt.getTime())) {
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
  }
  return "Sem data";
}

export function formatarMoeda(valor, moeda = "BRL") {
  const num = normalizarNumero(valor, 0);
  const isEur = moeda === "EUR";
  return new Intl.NumberFormat(isEur ? "pt-PT" : "pt-BR", {
    style: "currency",
    currency: isEur ? "EUR" : "BRL",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

/**
 * Calcula métricas consolidadas para o Dashboard Executivo.
 * @param {object} base - frota-base.json ou payload compatível com RelatorioResponseDTO
 * @param {object} opcoes - { empresaId, moeda, taxaEur, periodoMes }
 */
export function calcularMetricasDashboard(base = {}, opcoes = {}) {
  const {
    empresaId = null,
    moeda = "BRL",
    taxaEur = 0.16,
    periodoMes = "TODOS",
  } = opcoes;

  const fator = moeda === "EUR" ? normalizarNumero(taxaEur, 0.16) : 1;

  const veiculosRaw = extrairLista(base, ["veiculos", "vehicles"]);
  const abastecimentosRaw = extrairLista(base, ["abastecimentos", "fuelings", "fuel"]);
  const manutencoesRaw = extrairLista(base, ["manutencoes", "maintenances"]);

  const filtrarEmpresa = (item) => {
    if (empresaId === null || empresaId === undefined || empresaId === "") return true;
    const idItem = item?.empresaId ?? item?.empresa_id ?? item?.companyId ?? null;
    if (idItem === null || idItem === undefined) return true;
    return String(idItem) === String(empresaId);
  };

  const filtrarPeriodo = (item) => {
    if (!periodoMes || periodoMes === "TODOS") return true;
    const dataRef = item?.data ?? item?.dataHora ?? item?.createdAt ?? item?.competencia;
    return extrairMesChave(dataRef) === periodoMes;
  };

  const veiculos = veiculosRaw.filter(filtrarEmpresa);
  const abastecimentos = abastecimentosRaw
    .filter(filtrarEmpresa)
    .filter(filtrarPeriodo);
  const manutencoes = manutencoesRaw
    .filter(filtrarEmpresa)
    .filter(filtrarPeriodo);

  const mapaVeiculos = new Map();
  for (const v of veiculos) {
    const chave = String(v.id ?? v.placa ?? v.codigo ?? "");
    mapaVeiculos.set(chave, {
      id: v.id ?? v.placa ?? chave,
      placa: v.placa ?? v.codigo ?? "S/N",
      modelo: v.modelo ?? v.descricao ?? "Veículo",
      status: v.status ?? v.situacao ?? "Ativo",
      kmAtual: normalizarNumero(v.kmAtual ?? v.hodometro ?? v.quilometragem, 0),
      revisaoPendente: Boolean(
        v.revisaoPendente ?? v.alertaRevisao ?? v.manutencaoPendente
      ),
      custoCombustivel: 0,
      custoManutencao: 0,
    });
  }

  let totalCombustivelBruto = 0;
  let totalLitros = 0;
  const serieMensalMap = new Map();

  const garantirMes = (chave) => {
    if (!serieMensalMap.has(chave)) {
      serieMensalMap.set(chave, { mes: chave, combustivel: 0, manutencao: 0 });
    }
    return serieMensalMap.get(chave);
  };

  for (const ab of abastecimentos) {
    const valor = normalizarNumero(ab.valorTotal ?? ab.valor ?? ab.total, 0);
    const litros = normalizarNumero(ab.quantidade ?? ab.litros ?? ab.volume, 0);
    totalCombustivelBruto += valor;
    totalLitros += litros;

    const mes = extrairMesChave(ab.data ?? ab.dataAbastecimento ?? ab.createdAt);
    garantirMes(mes).combustivel += valor * fator;

    const vKey = String(ab.veiculoId ?? ab.veiculo_id ?? ab.placa ?? "");
    if (mapaVeiculos.has(vKey)) {
      mapaVeiculos.get(vKey).custoCombustivel += valor;
    }
  }

  let totalManutencaoBruto = 0;
  for (const mn of manutencoes) {
    const valor = normalizarNumero(mn.valorTotal ?? mn.valor ?? mn.custo, 0);
    totalManutencaoBruto += valor;

    const mes = extrairMesChave(mn.data ?? mn.dataManutencao ?? mn.createdAt);
    garantirMes(mes).manutencao += valor * fator;

    const vKey = String(mn.veiculoId ?? mn.veiculo_id ?? mn.placa ?? "");
    if (mapaVeiculos.has(vKey)) {
      mapaVeiculos.get(vKey).custoManutencao += valor;
    }
  }

  const kmTotal = Array.from(mapaVeiculos.values()).reduce(
    (acc, v) => acc + v.kmAtual,
    0
  );

  const totalCombustivel = totalCombustivelBruto * fator;
  const totalManutencao = totalManutencaoBruto * fator;
  const custoTotal = totalCombustivel + totalManutencao;
  const custoPorKm = kmTotal > 0 ? custoTotal / kmTotal : 0;

  const porStatus = {};
  for (const v of mapaVeiculos.values()) {
    porStatus[v.status] = (porStatus[v.status] || 0) + 1;
  }

  const topVeiculosCusto = Array.from(mapaVeiculos.values())
    .map((v) => {
      const totalVeiculo = (v.custoCombustivel + v.custoManutencao) * fator;
      return {
        ...v,
        custoTotal: totalVeiculo,
        custoPorKm: v.kmAtual > 0 ? totalVeiculo / v.kmAtual : 0,
      };
    })
    .sort((a, b) => b.custoTotal - a.custoTotal)
    .slice(0, 5);

  const mesesDisponiveis = Array.from(
    new Set([
      ...abastecimentosRaw.map((a) =>
        extrairMesChave(a.data ?? a.dataAbastecimento ?? a.createdAt)
      ),
      ...manutencoesRaw.map((m) =>
        extrairMesChave(m.data ?? m.dataManutencao ?? m.createdAt)
      ),
    ])
  )
    .filter((m) => m && m !== "Sem data")
    .sort()
    .reverse();

  const serieMensal = Array.from(serieMensalMap.values())
    .filter((item) => item.mes !== "Sem data")
    .sort((a, b) => a.mes.localeCompare(b.mes))
    .slice(-6);

  const alertas = [];
  if (Array.from(mapaVeiculos.values()).some((v) => v.revisaoPendente)) {
    alertas.push({
      codigo: "R09",
      titulo: "Veículos com revisão pendente",
      severidade: "alerta",
    });
  }
  if (manutencoes.length > 0) {
    alertas.push({
      codigo: "R10",
      titulo: "Histórico e custos de manutenção",
      severidade: "info",
    });
  }
  if (abastecimentos.length > 0) {
    alertas.push({
      codigo: "R15",
      titulo: "Consumo e eficiência de combustível",
      severidade: "info",
    });
  }

  return {
    totalVeiculos: mapaVeiculos.size,
    kmTotal,
    totalLitros,
    totalCombustivel,
    totalManutencao,
    custoTotal,
    custoPorKm,
    porStatus,
    topVeiculosCusto,
    serieMensal,
    mesesDisponiveis,
    alertas,
  };
}