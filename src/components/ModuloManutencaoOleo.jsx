import React, { useEffect, useMemo, useState } from "react";

const STORAGE_PREFIX = "margatto_manutencao_oleo_v1_";

const ABAS = [
  { id: "oleo", label: "Troca de Óleo" },
  { id: "filtros", label: "Controle de Filtros" },
  { id: "preventiva", label: "Preventiva" },
  { id: "corretiva", label: "Corretiva" },
  { id: "os", label: "Ordens de Serviço" },
  { id: "plano", label: "Plano por Veículo" },
];

const CHECKLIST_PREVENTIVA = [
  "Revisão programada",
  "Inspeção de freios",
  "Correias e mangueiras",
  "Sistema de arrefecimento",
  "Suspensão e direção",
];

const TIPOS_FILTRO = [
  { id: "OLEO", label: "Filtro de Óleo" },
  { id: "AR", label: "Filtro de Ar" },
  { id: "COMBUSTIVEL", label: "Filtro de Combustível" },
  { id: "CABINE", label: "Filtro de Cabine" },
];

function hojeIso() {
  return new Date().toISOString().slice(0, 10);
}

function somarDias(dataIso, dias) {
  const base = new Date(`${dataIso || hojeIso()}T12:00:00`);
  if (Number.isNaN(base.getTime())) return hojeIso();
  base.setDate(base.getDate() + Number(dias || 0));
  return base.toISOString().slice(0, 10);
}

function formatarMoeda(valor, moeda = "BRL", taxaEur = 0.16) {
  const num = Number(valor || 0);
  if (moeda === "EUR") {
    return new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" }).format(num * taxaEur);
  }
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(num);
}

function estadoInicial() {
  return {
    filtros: [],
    preventivas: [],
    corretivas: [],
    ordensServico: [],
    planos: [],
  };
}

export default function ModuloManutencaoOleo({
  veiculos = [],
  trocasOleo = [],
  manutencoes = [],
  empresaId = "012026",
  moeda = "BRL",
  taxaEur = 0.16,
  onNotificar,
  onRegistrarTrocaOleo,
  onRegistrarCustoManutencao,
}) {
  const storageKey = `${STORAGE_PREFIX}${empresaId}`;
  const [aba, setAba] = useState("oleo");
  const [dados, setDados] = useState(() => {
    try {
      const salvo = localStorage.getItem(storageKey);
      if (salvo) return { ...estadoInicial(), ...JSON.parse(salvo) };
    } catch {
      // ignora erro de localStorage
    }
    return estadoInicial();
  });

  useEffect(() => {
    try {
      const salvo = localStorage.getItem(storageKey);
      setDados(salvo ? { ...estadoInicial(), ...JSON.parse(salvo) } : estadoInicial());
    } catch {
      setDados(estadoInicial());
    }
  }, [storageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(dados));
    } catch {
      // ignora erro de cota
    }
  }, [storageKey, dados]);

  const mapaVeiculos = useMemo(() => {
    const map = {};
    veiculos.forEach((v) => {
      map[Number(v.id)] = v;
    });
    return map;
  }, [veiculos]);

  const veiculoPadraoId = veiculos[0]?.id ?? "";

  // Estados: Troca de óleo
  const [oleoVeiculoId, setOleoVeiculoId] = useState(veiculoPadraoId);
  const [oleoData, setOleoData] = useState(hojeIso());
  const [oleoSpec, setOleoSpec] = useState("5W30 Sintético");
  const [oleoQtd, setOleoQtd] = useState("5");
  const [oleoKm, setOleoKm] = useState("");
  const [oleoFiltro, setOleoFiltro] = useState("Filtro de óleo");
  const [oleoValorPecas, setOleoValorPecas] = useState("300");
  const [oleoMaoObra, setOleoMaoObra] = useState("50");
  const [oleoIntervaloKm, setOleoIntervaloKm] = useState("10000");
  const [oleoIntervaloDias, setOleoIntervaloDias] = useState("180");

  // Estados: Controle de filtros
  const [filtroVeiculoId, setFiltroVeiculoId] = useState(veiculoPadraoId);
  const [filtroTipo, setFiltroTipo] = useState("OLEO");
  const [filtroData, setFiltroData] = useState(hojeIso());
  const [filtroKm, setFiltroKm] = useState("");
  const [filtroMarca, setFiltroMarca] = useState("");
  const [filtroValor, setFiltroValor] = useState("85");
  const [filtroIntegrar, setFiltroIntegrar] = useState(true);

  // Estados: Preventiva
  const [prevVeiculoId, setPrevVeiculoId] = useState(veiculoPadraoId);
  const [prevData, setPrevData] = useState(hojeIso());
  const [prevKm, setPrevKm] = useState("");
  const [prevItens, setPrevItens] = useState(["Revisão programada", "Inspeção de freios"]);
  const [prevObs, setPrevObs] = useState("");
  const [prevValor, setPrevValor] = useState("450");

  // Estados: Corretiva
  const [corrVeiculoId, setCorrVeiculoId] = useState(veiculoPadraoId);
  const [corrData, setCorrData] = useState(hojeIso());
  const [corrDefeito, setCorrDefeito] = useState("");
  const [corrServico, setCorrServico] = useState("");
  const [corrPecas, setCorrPecas] = useState("");
  const [corrValorPecas, setCorrValorPecas] = useState("0");
  const [corrMaoObra, setCorrMaoObra] = useState("0");

  // Estados: Ordens de serviço
  const [osVeiculoId, setOsVeiculoId] = useState(veiculoPadraoId);
  const [osProblema, setOsProblema] = useState("");
  const [osServicos, setOsServicos] = useState("");
  const [osDataAbertura, setOsDataAbertura] = useState(hojeIso());
  const [osDataConclusao, setOsDataConclusao] = useState("");
  const [osValor, setOsValor] = useState("0");

  // Estados: Plano por veículo
  const [planoVeiculoId, setPlanoVeiculoId] = useState(veiculoPadraoId);
  const [planoItem, setPlanoItem] = useState("Troca de óleo e filtro");
  const [planoIntervaloKm, setPlanoIntervaloKm] = useState("10000");
  const [planoIntervaloHoras, setPlanoIntervaloHoras] = useState("0");
  const [planoIntervaloDias, setPlanoIntervaloDias] = useState("180");
  const [planoRecomendacao, setPlanoRecomendacao] = useState("");

  useEffect(() => {
    if (!veiculoPadraoId) return;
    if (!oleoVeiculoId) setOleoVeiculoId(veiculoPadraoId);
    if (!filtroVeiculoId) setFiltroVeiculoId(veiculoPadraoId);
    if (!prevVeiculoId) setPrevVeiculoId(veiculoPadraoId);
    if (!corrVeiculoId) setCorrVeiculoId(veiculoPadraoId);
    if (!osVeiculoId) setOsVeiculoId(veiculoPadraoId);
    if (!planoVeiculoId) setPlanoVeiculoId(veiculoPadraoId);
  }, [veiculoPadraoId]);

  const notificar = (msg) => {
    if (onNotificar) onNotificar(msg);
  };

  const nomeVeiculo = (id) => {
    const v = mapaVeiculos[Number(id)];
    return v ? `${v.placa} — ${v.modelo}` : `Veículo #${id}`;
  };

  // KPIs e alertas
  const kpis = useMemo(() => {
    const hoje = hojeIso();
    let atrasadas = 0;
    let proximas = 0;

    trocasOleo.forEach((t) => {
      const v = mapaVeiculos[Number(t.veiculoId)];
      const kmAtual = Number(v?.kmAtual || 0);
      const kmVenc = Number(t.kmTroca || 0) + Number(t.intervaloKm || 15000);
      const dataVenc = somarDias(t.dataTroca || hoje, t.intervaloDias || 180);
      const diasRest = Math.ceil((new Date(`${dataVenc}T12:00:00`) - new Date(`${hoje}T12:00:00`)) / 86400000);
      if (kmAtual >= kmVenc || diasRest < 0) atrasadas += 1;
      else if (kmVenc - kmAtual <= 1500 || diasRest <= 15) proximas += 1;
    });

    const osAbertas = dados.ordensServico.filter((o) => o.status !== "CONCLUIDA").length;
    const custoTotal = manutencoes.reduce((s, m) => s + Number(m.valorTotal || 0), 0);

    return { atrasadas, proximas, osAbertas, custoTotal };
  }, [trocasOleo, mapaVeiculos, dados.ordensServico, manutencoes]);

  const salvarTrocaOleo = (e) => {
    e.preventDefault();
    const vId = Number(oleoVeiculoId || veiculoPadraoId);
    if (!vId) return notificar("Cadastre ao menos um veículo antes de lançar.");
    const v = mapaVeiculos[vId];
    const kmTroca = oleoKm === "" ? Number(v?.kmAtual || 0) : Number(oleoKm);
    const valorPecas = Number(oleoValorPecas || 0);
    const maoObra = Number(oleoMaoObra || 0);
    const valorTotal = valorPecas + maoObra;
    const intervaloKm = Math.max(500, Number(oleoIntervaloKm || 10000));
    const intervaloDias = Math.max(7, Number(oleoIntervaloDias || 180));

    if (onRegistrarTrocaOleo) {
      onRegistrarTrocaOleo({
        veiculoId: vId,
        dataTroca: oleoData,
        kmTroca,
        intervaloDias,
        intervaloKm,
        oleo: `${oleoSpec.trim()} (${oleoQtd || 0}L)`,
        filtro: oleoFiltro.trim(),
        valorMaoObra: maoObra,
        valorTotal,
      });
    }
    setOleoKm("");
    notificar(`Troca de óleo lançada (${formatarMoeda(valorTotal, moeda, taxaEur)} enviados para custos).`);
  };

  const salvarFiltro = (e) => {
    e.preventDefault();
    const vId = Number(filtroVeiculoId || veiculoPadraoId);
    if (!vId) return notificar("Selecione um veículo.");
    const v = mapaVeiculos[vId];
    const km = filtroKm === "" ? Number(v?.kmAtual || 0) : Number(filtroKm);
    const valor = Number(filtroValor || 0);
    const labelTipo = TIPOS_FILTRO.find((t) => t.id === filtroTipo)?.label || filtroTipo;

    const novo = {
      id: Date.now(),
      veiculoId: vId,
      tipo: filtroTipo,
      tipoLabel: labelTipo,
      data: filtroData,
      km,
      marca: filtroMarca.trim() || "—",
      valor,
    };
    setDados((prev) => ({ ...prev, filtros: [novo, ...prev.filtros] }));

    if (filtroIntegrar && onRegistrarCustoManutencao && valor > 0) {
      onRegistrarCustoManutencao({
        veiculoId: vId,
        data: filtroData,
        categoria: "FILTRO",
        descricao: `${labelTipo}${novo.marca !== "—" ? ` — ${novo.marca}` : ""} (${km.toLocaleString("pt-BR")} km)`,
        valorMaoObra: 0,
        valorTotal: valor,
      });
    }
    setFiltroMarca("");
    setFiltroKm("");
    notificar(`Troca de ${labelTipo} registrada.`);
  };

  const toggleItemPrev = (item) => {
    setPrevItens((prev) => (prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]));
  };

  const salvarPreventiva = (e) => {
    e.preventDefault();
    const vId = Number(prevVeiculoId || veiculoPadraoId);
    if (!vId) return notificar("Selecione um veículo.");
    const v = mapaVeiculos[vId];
    const km = prevKm === "" ? Number(v?.kmAtual || 0) : Number(prevKm);
    const valor = Number(prevValor || 0);

    const nova = {
      id: Date.now(),
      veiculoId: vId,
      data: prevData,
      km,
      itens: [...prevItens],
      observacao: prevObs.trim(),
      valor,
    };
    setDados((prev) => ({ ...prev, preventivas: [nova, ...prev.preventivas] }));

    if (onRegistrarCustoManutencao && valor > 0) {
      onRegistrarCustoManutencao({
        veiculoId: vId,
        data: prevData,
        categoria: "PREVENTIVA",
        descricao: `Preventiva: ${prevItens.join(", ") || "Inspeção geral"}`,
        valorMaoObra: 0,
        valorTotal: valor,
      });
    }
    setPrevObs("");
    setPrevKm("");
    notificar("Manutenção preventiva registrada e enviada para custos.");
  };

  const salvarCorretiva = (e) => {
    e.preventDefault();
    const vId = Number(corrVeiculoId || veiculoPadraoId);
    if (!vId) return notificar("Selecione um veículo.");
    const vPecas = Number(corrValorPecas || 0);
    const vMao = Number(corrMaoObra || 0);
    const total = vPecas + vMao;

    const nova = {
      id: Date.now(),
      veiculoId: vId,
      data: corrData,
      defeito: corrDefeito.trim() || "Defeito informado",
      servico: corrServico.trim() || "Reparo executado",
      pecas: corrPecas.trim() || "—",
      valorPecas: vPecas,
      maoObra: vMao,
      valorTotal: total,
    };
    setDados((prev) => ({ ...prev, corretivas: [nova, ...prev.corretivas] }));

    if (onRegistrarCustoManutencao && total > 0) {
      onRegistrarCustoManutencao({
        veiculoId: vId,
        data: corrData,
        categoria: "CORRETIVA",
        descricao: `Corretiva: ${nova.defeito} — ${nova.servico}`,
        valorMaoObra: vMao,
        valorTotal: total,
      });
    }
    setCorrDefeito("");
    setCorrServico("");
    setCorrPecas("");
    setCorrValorPecas("0");
    setCorrMaoObra("0");
    notificar("Manutenção corretiva registrada e integrada aos custos.");
  };

  const salvarOrdemServico = (e) => {
    e.preventDefault();
    const vId = Number(osVeiculoId || veiculoPadraoId);
    if (!vId) return notificar("Selecione um veículo.");
    const valor = Number(osValor || 0);
    const concluida = Boolean(osDataConclusao);

    const nova = {
      id: Date.now(),
      codigo: `OS-${String(Date.now()).slice(-4)}`,
      veiculoId: vId,
      problema: osProblema.trim() || "Verificação operacional",
      servicos: osServicos.trim() || "Aguardando execução",
      dataAbertura: osDataAbertura,
      dataConclusao: osDataConclusao || null,
      status: concluida ? "CONCLUIDA" : "ABERTA",
      valor,
    };
    setDados((prev) => ({ ...prev, ordensServico: [nova, ...prev.ordensServico] }));

    if (concluida && onRegistrarCustoManutencao && valor > 0) {
      onRegistrarCustoManutencao({
        veiculoId: vId,
        data: osDataConclusao,
        categoria: "ORDEM_SERVICO",
        descricao: `${nova.codigo}: ${nova.servicos}`,
        valorMaoObra: 0,
        valorTotal: valor,
      });
    }
    setOsProblema("");
    setOsServicos("");
    setOsDataConclusao("");
    setOsValor("0");
    notificar(`Ordem de serviço ${nova.codigo} salva.`);
  };

  const concluirOS = (os) => {
    const dataFim = hojeIso();
    setDados((prev) => ({
      ...prev,
      ordensServico: prev.ordensServico.map((item) =>
        item.id === os.id ? { ...item, status: "CONCLUIDA", dataConclusao: dataFim } : item
      ),
    }));
    if (onRegistrarCustoManutencao && Number(os.valor || 0) > 0) {
      onRegistrarCustoManutencao({
        veiculoId: os.veiculoId,
        data: dataFim,
        categoria: "ORDEM_SERVICO",
        descricao: `${os.codigo}: ${os.servicos}`,
        valorMaoObra: 0,
        valorTotal: Number(os.valor || 0),
      });
    }
    notificar(`${os.codigo} concluída.`);
  };

  const salvarPlano = (e) => {
    e.preventDefault();
    const vId = Number(planoVeiculoId || veiculoPadraoId);
    if (!vId) return notificar("Selecione um veículo.");
    const novo = {
      id: Date.now(),
      veiculoId: vId,
      item: planoItem.trim() || "Revisão",
      intervaloKm: Number(planoIntervaloKm || 0),
      intervaloHoras: Number(planoIntervaloHoras || 0),
      intervaloDias: Number(planoIntervaloDias || 0),
      recomendacao: planoRecomendacao.trim() || "Manual do fabricante",
    };
    setDados((prev) => ({ ...prev, planos: [novo, ...prev.planos] }));
    setPlanoRecomendacao("");
    notificar(`Plano salvo para ${nomeVeiculo(vId)}.`);
  };

  return (
    <section className="panel" style={{ marginBottom: 18 }}>
      <div className="dash-card-header">
        <div>
          <h2 style={{ margin: 0 }}>Gestão de Manutenção &amp; Lubrificantes</h2>
          <p className="muted">
            Troca de óleo, filtros, preventiva, corretiva, ordens de serviço e plano por veículo integrados à planilha de custos.
          </p>
        </div>
      </div>

      <div className="metrics-grid" style={{ marginBottom: 16 }}>
        <div className="metric-card">
          <h3>Manutenções atrasadas</h3>
          <div className="big-value" style={{ color: kpis.atrasadas > 0 ? "#b91c1c" : undefined }}>
            {kpis.atrasadas}
          </div>
        </div>
        <div className="metric-card">
          <h3>Próximas revisões</h3>
          <div className="big-value">{kpis.proximas}</div>
        </div>
        <div className="metric-card">
          <h3>OS em aberto</h3>
          <div className="big-value">{kpis.osAbertas}</div>
        </div>
        <div className="metric-card">
          <h3>Custo consolidado</h3>
          <div className="big-value">{formatarMoeda(kpis.custoTotal, moeda, taxaEur)}</div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        {ABAS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={aba === item.id ? "btn-primary" : "btn-secondary"}
            onClick={() => setAba(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {aba === "oleo" && (
        <div>
          <form
            onSubmit={salvarTrocaOleo}
            style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10, marginBottom: 16 }}
          >
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              Veículo
              <select value={oleoVeiculoId} onChange={(e) => setOleoVeiculoId(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }}>
                {veiculos.map((v) => <option key={v.id} value={v.id}>{v.placa} — {v.modelo}</option>)}
              </select>
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              Óleo / Spec
              <input value={oleoSpec} onChange={(e) => setOleoSpec(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              Litros
              <input type="number" step="0.1" value={oleoQtd} onChange={(e) => setOleoQtd(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              Data
              <input type="date" value={oleoData} onChange={(e) => setOleoData(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              KM da troca
              <input type="number" value={oleoKm} onChange={(e) => setOleoKm(e.target.value)} placeholder="Atual do veículo" style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              Filtro
              <input value={oleoFiltro} onChange={(e) => setOleoFiltro(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              Óleo/Peças
              <input type="number" step="0.01" value={oleoValorPecas} onChange={(e) => setOleoValorPecas(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              Mão de obra
              <input type="number" step="0.01" value={oleoMaoObra} onChange={(e) => setOleoMaoObra(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              Próx. em (km)
              <input type="number" value={oleoIntervaloKm} onChange={(e) => setOleoIntervaloKm(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              Próx. em (dias)
              <input type="number" value={oleoIntervaloDias} onChange={(e) => setOleoIntervaloDias(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
            </label>
            <div style={{ display: "flex", alignItems: "end" }}>
              <button type="submit" className="btn-primary" style={{ width: "100%" }}>Salvar Troca</button>
            </div>
          </form>

          <div className="table-wrap">
            <table>
              <thead><tr><th>Veículo</th><th>Data</th><th>Óleo</th><th>KM Troca</th><th>Próx. KM</th><th>Próx. Data</th><th>Total</th></tr></thead>
              <tbody>
                {trocasOleo.length === 0 ? (
                  <tr><td colSpan={7} className="muted">Nenhuma troca de óleo registrada.</td></tr>
                ) : trocasOleo.map((t) => (
                  <tr key={t.id}>
                    <td><strong>{nomeVeiculo(t.veiculoId)}</strong></td>
                    <td>{t.dataTroca}</td>
                    <td>{t.oleo}</td>
                    <td>{Number(t.kmTroca || 0).toLocaleString("pt-BR")} km</td>
                    <td>{(Number(t.kmTroca || 0) + Number(t.intervaloKm || 15000)).toLocaleString("pt-BR")} km</td>
                    <td>{somarDias(t.dataTroca, t.intervaloDias || 180)}</td>
                    <td>{formatarMoeda(t.valorTotal, moeda, taxaEur)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {aba === "filtros" && (
        <div>
          <form onSubmit={salvarFiltro} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10, marginBottom: 16 }}>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              Veículo
              <select value={filtroVeiculoId} onChange={(e) => setFiltroVeiculoId(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }}>
                {veiculos.map((v) => <option key={v.id} value={v.id}>{v.placa} — {v.modelo}</option>)}
              </select>
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              Tipo
              <select value={filtroTipo} onChange={(e) => setFiltroTipo(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }}>
                {TIPOS_FILTRO.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
              </select>
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              Data
              <input type="date" value={filtroData} onChange={(e) => setFiltroData(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              KM
              <input type="number" value={filtroKm} onChange={(e) => setFiltroKm(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              Marca
              <input value={filtroMarca} onChange={(e) => setFiltroMarca(e.target.value)} placeholder="Tecfil / Mann" style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              Valor
              <input type="number" step="0.01" value={filtroValor} onChange={(e) => setFiltroValor(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.84rem" }}>
              <input type="checkbox" checked={filtroIntegrar} onChange={(e) => setFiltroIntegrar(e.target.checked)} />
              Lançar em custos
            </label>
            <div style={{ display: "flex", alignItems: "end" }}>
              <button type="submit" className="btn-primary" style={{ width: "100%" }}>Salvar Filtro</button>
            </div>
          </form>

          <div className="table-wrap">
            <table>
              <thead><tr><th>Veículo</th><th>Filtro</th><th>Marca</th><th>Data</th><th>KM</th><th>Valor</th></tr></thead>
              <tbody>
                {dados.filtros.length === 0 ? (
                  <tr><td colSpan={6} className="muted">Nenhuma substituição de filtro registrada.</td></tr>
                ) : dados.filtros.map((f) => (
                  <tr key={f.id}>
                    <td><strong>{nomeVeiculo(f.veiculoId)}</strong></td>
                    <td>{f.tipoLabel}</td>
                    <td>{f.marca}</td>
                    <td>{f.data}</td>
                    <td>{Number(f.km || 0).toLocaleString("pt-BR")} km</td>
                    <td>{formatarMoeda(f.valor, moeda, taxaEur)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {aba === "preventiva" && (
        <div>
          <form onSubmit={salvarPreventiva} style={{ display: "grid", gap: 12, marginBottom: 16 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}>
              <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
                Veículo
                <select value={prevVeiculoId} onChange={(e) => setPrevVeiculoId(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }}>
                  {veiculos.map((v) => <option key={v.id} value={v.id}>{v.placa} — {v.modelo}</option>)}
                </select>
              </label>
              <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
                Data
                <input type="date" value={prevData} onChange={(e) => setPrevData(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
              </label>
              <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
                KM
                <input type="number" value={prevKm} onChange={(e) => setPrevKm(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
              </label>
              <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
                Valor total
                <input type="number" step="0.01" value={prevValor} onChange={(e) => setPrevValor(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
              </label>
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              {CHECKLIST_PREVENTIVA.map((item) => (
                <label key={item} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.85rem" }}>
                  <input type="checkbox" checked={prevItens.includes(item)} onChange={() => toggleItemPrev(item)} />
                  {item}
                </label>
              ))}
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <input value={prevObs} onChange={(e) => setPrevObs(e.target.value)} placeholder="Observações da revisão..." style={{ flex: 1, padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
              <button type="submit" className="btn-primary">Salvar Preventiva</button>
            </div>
          </form>

          <div className="table-wrap">
            <table>
              <thead><tr><th>Veículo</th><th>Data</th><th>KM</th><th>Itens</th><th>Valor</th></tr></thead>
              <tbody>
                {dados.preventivas.length === 0 ? (
                  <tr><td colSpan={5} className="muted">Nenhuma preventiva registrada.</td></tr>
                ) : dados.preventivas.map((p) => (
                  <tr key={p.id}>
                    <td><strong>{nomeVeiculo(p.veiculoId)}</strong></td>
                    <td>{p.data}</td>
                    <td>{Number(p.km || 0).toLocaleString("pt-BR")} km</td>
                    <td>{p.itens.join(", ")}</td>
                    <td>{formatarMoeda(p.valor, moeda, taxaEur)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {aba === "corretiva" && (
        <div>
          <form onSubmit={salvarCorretiva} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10, marginBottom: 16 }}>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              Veículo
              <select value={corrVeiculoId} onChange={(e) => setCorrVeiculoId(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }}>
                {veiculos.map((v) => <option key={v.id} value={v.id}>{v.placa} — {v.modelo}</option>)}
              </select>
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              Data
              <input type="date" value={corrData} onChange={(e) => setCorrData(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              Defeito
              <input value={corrDefeito} onChange={(e) => setCorrDefeito(e.target.value)} placeholder="Ex.: Vazamento" style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              Serviço
              <input value={corrServico} onChange={(e) => setCorrServico(e.target.value)} placeholder="Troca de mangueira" style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              Peças
              <input value={corrPecas} onChange={(e) => setCorrPecas(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              Valor peças
              <input type="number" step="0.01" value={corrValorPecas} onChange={(e) => setCorrValorPecas(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              Mão de obra
              <input type="number" step="0.01" value={corrMaoObra} onChange={(e) => setCorrMaoObra(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
            </label>
            <div style={{ display: "flex", alignItems: "end" }}>
              <button type="submit" className="btn-primary" style={{ width: "100%" }}>Salvar Corretiva</button>
            </div>
          </form>

          <div className="table-wrap">
            <table>
              <thead><tr><th>Veículo</th><th>Data</th><th>Defeito</th><th>Serviço</th><th>Peças</th><th>Total</th></tr></thead>
              <tbody>
                {dados.corretivas.length === 0 ? (
                  <tr><td colSpan={6} className="muted">Nenhuma corretiva registrada.</td></tr>
                ) : dados.corretivas.map((c) => (
                  <tr key={c.id}>
                    <td><strong>{nomeVeiculo(c.veiculoId)}</strong></td>
                    <td>{c.data}</td>
                    <td>{c.defeito}</td>
                    <td>{c.servico}</td>
                    <td>{c.pecas}</td>
                    <td>{formatarMoeda(c.valorTotal, moeda, taxaEur)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {aba === "os" && (
        <div>
          <form onSubmit={salvarOrdemServico} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10, marginBottom: 16 }}>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              Veículo
              <select value={osVeiculoId} onChange={(e) => setOsVeiculoId(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }}>
                {veiculos.map((v) => <option key={v.id} value={v.id}>{v.placa} — {v.modelo}</option>)}
              </select>
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              Abertura
              <input type="date" value={osDataAbertura} onChange={(e) => setOsDataAbertura(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              Conclusão (opcional)
              <input type="date" value={osDataConclusao} onChange={(e) => setOsDataConclusao(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              Problema
              <input value={osProblema} onChange={(e) => setOsProblema(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              Serviços
              <input value={osServicos} onChange={(e) => setOsServicos(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              Valor
              <input type="number" step="0.01" value={osValor} onChange={(e) => setOsValor(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
            </label>
            <div style={{ display: "flex", alignItems: "end" }}>
              <button type="submit" className="btn-primary" style={{ width: "100%" }}>Abrir OS</button>
            </div>
          </form>

          <div className="table-wrap">
            <table>
              <thead><tr><th>OS</th><th>Veículo</th><th>Problema</th><th>Abertura</th><th>Status</th><th>Valor</th><th>Ação</th></tr></thead>
              <tbody>
                {dados.ordensServico.length === 0 ? (
                  <tr><td colSpan={7} className="muted">Nenhuma ordem de serviço registrada.</td></tr>
                ) : dados.ordensServico.map((o) => (
                  <tr key={o.id}>
                    <td><strong>{o.codigo}</strong></td>
                    <td>{nomeVeiculo(o.veiculoId)}</td>
                    <td>{o.problema}</td>
                    <td>{o.dataAbertura}</td>
                    <td>{o.status}</td>
                    <td>{formatarMoeda(o.valor, moeda, taxaEur)}</td>
                    <td>
                      {o.status !== "CONCLUIDA" ? (
                        <button type="button" className="btn-secondary" onClick={() => concluirOS(o)}>Concluir</button>
                      ) : o.dataConclusao}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {aba === "plano" && (
        <div>
          <form onSubmit={salvarPlano} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10, marginBottom: 16 }}>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              Veículo
              <select value={planoVeiculoId} onChange={(e) => setPlanoVeiculoId(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }}>
                {veiculos.map((v) => <option key={v.id} value={v.id}>{v.placa} — {v.modelo}</option>)}
              </select>
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              Item do plano
              <input value={planoItem} onChange={(e) => setPlanoItem(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              Intervalo (km)
              <input type="number" value={planoIntervaloKm} onChange={(e) => setPlanoIntervaloKm(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              Horímetro (h)
              <input type="number" value={planoIntervaloHoras} onChange={(e) => setPlanoIntervaloHoras(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              Intervalo (dias)
              <input type="number" value={planoIntervaloDias} onChange={(e) => setPlanoIntervaloDias(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
              Recomendação
              <input value={planoRecomendacao} onChange={(e) => setPlanoRecomendacao(e.target.value)} placeholder="Manual do fabricante" style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
            </label>
            <div style={{ display: "flex", alignItems: "end" }}>
              <button type="submit" className="btn-primary" style={{ width: "100%" }}>Salvar Plano</button>
            </div>
          </form>

          <div className="table-wrap">
            <table>
              <thead><tr><th>Veículo</th><th>Item</th><th>KM</th><th>Horímetro</th><th>Dias</th><th>Recomendação</th></tr></thead>
              <tbody>
                {dados.planos.length === 0 ? (
                  <tr><td colSpan={6} className="muted">Nenhum plano personalizado cadastrado.</td></tr>
                ) : dados.planos.map((pl) => (
                  <tr key={pl.id}>
                    <td><strong>{nomeVeiculo(pl.veiculoId)}</strong></td>
                    <td>{pl.item}</td>
                    <td>{pl.intervaloKm ? `${pl.intervaloKm.toLocaleString("pt-BR")} km` : "—"}</td>
                    <td>{pl.intervaloHoras ? `${pl.intervaloHoras} h` : "—"}</td>
                    <td>{pl.intervaloDias ? `${pl.intervaloDias} dias` : "—"}</td>
                    <td>{pl.recomendacao}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}