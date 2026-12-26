import React, { useEffect, useMemo, useState } from "react";
import DashboardExecutivoPanel from "./components/DashboardExecutivoPanel";
import RelatoriosCatalogoPanel from "./components/RelatoriosCatalogoPanel";

const EMPRESAS_PADRAO = [{ id: 10, nome: "Margatto's Transportes (#10)" }];

const ACOES_OPERACAO = [
  { id: "veiculos", label: "Cadastrar Veículos", relatorio: "R01" },
  { id: "combustivel", label: "Abastecimento", relatorio: "R15" },
  { id: "manutencao", label: "Manutenção", relatorio: "R10" },
  { id: "disponibilidade", label: "Frota", relatorio: "R09" },
  { id: "depreciacao", label: "Depreciação", relatorio: "R12" },
  { id: "relatorios", label: "Relatórios", relatorio: "R01" },
];

const MENU_LATERAL = [
  { id: "dashboards", label: "Dashboards", relatorio: "R01", resumo: "Visão executiva consolidada da frota e atalhos R01–R18." },
  { id: "bi", label: "BI Suite", relatorio: "R15", resumo: "Indicadores analíticos de consumo e eficiência por veículo." },
  { id: "veiculos", label: "Veículos", relatorio: "R01", resumo: "Selecione um veículo para filtrar os demais painéis." },
  { id: "manutencao", label: "Manutenção", relatorio: "R10", resumo: "Ordens de serviço e revisões por veículo." },
  { id: "combustivel", label: "Combustível", relatorio: "R15", resumo: "Consumo e gastos mostrando exatamente qual carro utilizou." },
  { id: "pneus", label: "Pneus", relatorio: "R09", resumo: "Trocas de pneus, eixos e quilometragem por veículo." },
  { id: "checklist", label: "Checklist", relatorio: "R08", resumo: "Inspeções pré-viagem e pendências de segurança." },
  { id: "documentacao", label: "Documentação", relatorio: "R06", resumo: "Licenciamento, seguros, CRLV e vencimentos." },
  { id: "multas", label: "Multas", relatorio: "R11", resumo: "Infrações registradas e rateio por veículo." },
  { id: "calendario", label: "Calendário", relatorio: "R09", resumo: "Agenda de revisões e vistorias da frota." },
  { id: "disponibilidade", label: "Disponibilidade", relatorio: "R02", resumo: "Veículos ativos, em rota ou em manutenção." },
];

const FROTA_FALLBACK = {
  veiculos: [
    {
      id: 1,
      empresaId: 10,
      placa: "ABC-1D23",
      modelo: "Volvo FH 540",
      status: "Ativo",
      kmAtual: 99430,
      revisaoPendente: true,
    },
    {
      id: 2,
      empresaId: 10,
      placa: "DEF-4G56",
      modelo: "Scania R 450",
      status: "Em rota",
      kmAtual: 62340,
      revisaoPendente: false,
    },
  ],
  abastecimentos: [
    {
      id: 1,
      empresaId: 10,
      veiculoId: 1,
      data: "2026-12-18",
      tipo: "GASOLINA",
      quantidade: 42.5,
      valorTotal: 255.0,
    },
    {
      id: 2,
      empresaId: 10,
      veiculoId: 2,
      data: "2026-12-20",
      tipo: "DIESEL",
      quantidade: 65.0,
      valorTotal: 396.5,
    },
    {
      id: 3,
      empresaId: 10,
      veiculoId: 1,
      data: "2026-12-22",
      tipo: "ELETRICA",
      quantidade: 98.0,
      valorTotal: 88.2,
    },
  ],
  manutencoes: [
    {
      id: 1,
      empresaId: 10,
      veiculoId: 1,
      data: "2026-12-10",
      descricao: "Revisão de freios e pneus",
      valorTotal: 1450.0,
    },
  ],
  pneus: [
    {
      id: 1,
      empresaId: 10,
      veiculoId: 1,
      data: "2026-12-05",
      posicao: "Dianteiro Esquerdo",
      medida: "295/80 R22.5",
      marca: "Michelin",
      kmTroca: 98000,
      valorTotal: 2450.0,
    },
    {
      id: 2,
      empresaId: 10,
      veiculoId: 2,
      data: "2026-12-12",
      posicao: "Tração Direita Interna",
      medida: "295/80 R22.5",
      marca: "Pirelli",
      kmTroca: 61500,
      valorTotal: 2190.0,
    },
  ],
};

function normalizarBaseFrota(payload) {
  if (!payload || typeof payload !== "object") return FROTA_FALLBACK;
  const raiz =
    payload.dados && typeof payload.dados === "object" ? payload.dados : payload;
  return {
    veiculos: Array.isArray(raiz.veiculos) ? raiz.veiculos : FROTA_FALLBACK.veiculos,
    abastecimentos: Array.isArray(raiz.abastecimentos)
      ? raiz.abastecimentos
      : FROTA_FALLBACK.abastecimentos,
    manutencoes: Array.isArray(raiz.manutencoes)
      ? raiz.manutencoes
      : FROTA_FALLBACK.manutencoes,
    pneus: Array.isArray(raiz.pneus) ? raiz.pneus : FROTA_FALLBACK.pneus,
  };
}

function formatarMoeda(valor, moeda, taxaEur) {
  const numero = Number(valor || 0);
  if (moeda === "EUR") {
    return new Intl.NumberFormat("pt-PT", {
      style: "currency",
      currency: "EUR",
    }).format(numero * taxaEur);
  }
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(numero);
}

export default function App() {
  const [empresas] = useState(EMPRESAS_PADRAO);
  const [empresaId, setEmpresaId] = useState(EMPRESAS_PADRAO[0].id);
  const [moeda, setMoeda] = useState("BRL");
  const [taxaEur] = useState(0.16);
  const [periodoDashboard, setPeriodoDashboard] = useState("TODOS");
  // "inicio" = página principal (Hero + KPIs + Frota) | "dashboard" | "relatorios"
  const [abaAtiva, setAbaAtiva] = useState("inicio");
  const [moduloAtivo, setModuloAtivo] = useState("dashboards");
  const [veiculoSelecionadoId, setVeiculoSelecionadoId] = useState(null);
  const [relatorioAtivo, setRelatorioAtivo] = useState("R01");
  const [frotaBase, setFrotaBase] = useState(FROTA_FALLBACK);
  const [origemDados, setOrigemDados] = useState("local-fallback");
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    let ativo = true;
    async function carregarBase() {
      setCarregando(true);
      try {
        const res = await fetch("/frota-base.json", { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (!ativo) return;
        setFrotaBase(normalizarBaseFrota(json));
        setOrigemDados("frota-base.json");
      } catch {
        if (!ativo) return;
        setFrotaBase(FROTA_FALLBACK);
        setOrigemDados("local-fallback");
      } finally {
        if (ativo) setCarregando(false);
      }
    }
    carregarBase();
    return () => {
      ativo = false;
    };
  }, []);

  const empresaAtual = useMemo(
    () => empresas.find((e) => Number(e.id) === Number(empresaId)) || empresas[0],
    [empresas, empresaId]
  );

  const moduloMeta = useMemo(
    () => MENU_LATERAL.find((m) => m.id === moduloAtivo) || MENU_LATERAL[0],
    [moduloAtivo]
  );

  const veiculosEmpresa = useMemo(
    () => frotaBase.veiculos.filter((v) => Number(v.empresaId) === Number(empresaId)),
    [frotaBase.veiculos, empresaId]
  );

  const mapaVeiculos = useMemo(() => {
    const mapa = {};
    veiculosEmpresa.forEach((v) => {
      mapa[Number(v.id)] = v;
    });
    return mapa;
  }, [veiculosEmpresa]);

  const veiculoSelecionado = useMemo(
    () => (veiculoSelecionadoId ? mapaVeiculos[Number(veiculoSelecionadoId)] || null : null),
    [veiculoSelecionadoId, mapaVeiculos]
  );

  const filtrarPorVeiculo = (lista) => {
    const daEmpresa = lista.filter((item) => Number(item.empresaId) === Number(empresaId));
    if (!veiculoSelecionadoId) return daEmpresa;
    return daEmpresa.filter((item) => Number(item.veiculoId) === Number(veiculoSelecionadoId));
  };

  const abastecimentosEmpresa = useMemo(
    () => frotaBase.abastecimentos.filter((a) => Number(a.empresaId) === Number(empresaId)),
    [frotaBase.abastecimentos, empresaId]
  );
  const manutencoesEmpresa = useMemo(
    () => frotaBase.manutencoes.filter((m) => Number(m.empresaId) === Number(empresaId)),
    [frotaBase.manutencoes, empresaId]
  );
  const abastecimentosFiltrados = useMemo(
    () => filtrarPorVeiculo(frotaBase.abastecimentos),
    [frotaBase.abastecimentos, empresaId, veiculoSelecionadoId]
  );
  const manutencoesFiltradas = useMemo(
    () => filtrarPorVeiculo(frotaBase.manutencoes),
    [frotaBase.manutencoes, empresaId, veiculoSelecionadoId]
  );
  const pneusFiltrados = useMemo(
    () => filtrarPorVeiculo(frotaBase.pneus || []),
    [frotaBase.pneus, empresaId, veiculoSelecionadoId]
  );

  const totalCombustivel = useMemo(
    () => abastecimentosEmpresa.reduce((s, a) => s + Number(a.valorTotal || 0), 0),
    [abastecimentosEmpresa]
  );
  const totalManutencao = useMemo(
    () => manutencoesEmpresa.reduce((s, m) => s + Number(m.valorTotal || 0), 0),
    [manutencoesEmpresa]
  );
  const kmTotal = useMemo(
    () => veiculosEmpresa.reduce((s, v) => s + Number(v.kmAtual || 0), 0),
    [veiculosEmpresa]
  );

  const handleAbrirRelatorioDoDashboard = (codigo) => {
    setRelatorioAtivo(codigo || "R01");
    setAbaAtiva("relatorios");
  };

  const handleAcaoOperacao = (acao, event) => {
    event?.currentTarget?.blur?.();
    setModuloAtivo(acao.id);
    setRelatorioAtivo(acao.relatorio || "R01");
    setAbaAtiva(acao.id === "relatorios" ? "relatorios" : "dashboard");
  };

  const handleMenuLateral = (item, event) => {
    event?.currentTarget?.blur?.();
    setModuloAtivo(item.id);
    setRelatorioAtivo(item.relatorio || "R01");
    setAbaAtiva("dashboard");
  };

  const nomeDoVeiculo = (id) => {
    const v = mapaVeiculos[Number(id)];
    return v ? `${v.placa} — ${v.modelo}` : `Veículo #${id}`;
  };

  const renderBarraFiltroVeiculos = () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
      <button
        type="button"
        className={!veiculoSelecionadoId ? "btn-primary" : "btn-secondary"}
        onClick={() => setVeiculoSelecionadoId(null)}
      >
        Todos os veículos ({veiculosEmpresa.length})
      </button>
      {veiculosEmpresa.map((v) => {
        const selecionado = Number(veiculoSelecionadoId) === Number(v.id);
        return (
          <button
            key={v.id}
            type="button"
            className={selecionado ? "btn-primary" : "btn-secondary"}
            onClick={() => setVeiculoSelecionadoId(v.id)}
          >
            {v.placa} — {v.modelo}
          </button>
        );
      })}
    </div>
  );

  const renderConteudoModulo = () => {
    if (moduloAtivo === "dashboards" || moduloAtivo === "bi") return null;

    if (moduloAtivo === "pneus") {
      const total = pneusFiltrados.reduce((s, p) => s + Number(p.valorTotal || 0), 0);
      return (
        <section className="panel" style={{ marginBottom: 18 }}>
          <div className="dash-card-header">
            <h2>Pneus Trocados {veiculoSelecionado ? `— ${veiculoSelecionado.placa}` : ""}</h2>
            <button type="button" className="btn-outline-sm" onClick={() => handleAbrirRelatorioDoDashboard("R09")}>
              Abrir R09
            </button>
          </div>
          {renderBarraFiltroVeiculos()}
          <p className="muted" style={{ marginBottom: 10 }}>
            <strong>{pneusFiltrados.length}</strong> troca(s) · Total: <strong>{formatarMoeda(total, moeda, taxaEur)}</strong>
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Carro / Placa</th>
                  <th>Data</th>
                  <th>Posição</th>
                  <th>Marca / Medida</th>
                  <th>KM</th>
                  <th>Valor</th>
                </tr>
              </thead>
              <tbody>
                {pneusFiltrados.map((p) => (
                  <tr key={p.id} style={{ cursor: "pointer" }} onClick={() => setVeiculoSelecionadoId(p.veiculoId)}>
                    <td><strong>{nomeDoVeiculo(p.veiculoId)}</strong></td>
                    <td>{p.data}</td>
                    <td>{p.posicao}</td>
                    <td>{p.marca} · {p.medida}</td>
                    <td>{Number(p.kmTroca || 0).toLocaleString("pt-BR")} km</td>
                    <td>{formatarMoeda(p.valorTotal, moeda, taxaEur)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      );
    }

    if (moduloAtivo === "combustivel") {
      const total = abastecimentosFiltrados.reduce((s, a) => s + Number(a.valorTotal || 0), 0);
      return (
        <section className="panel" style={{ marginBottom: 18 }}>
          <div className="dash-card-header">
            <h2>Combustível {veiculoSelecionado ? `— ${veiculoSelecionado.placa}` : ""}</h2>
            <button type="button" className="btn-outline-sm" onClick={() => handleAbrirRelatorioDoDashboard("R15")}>
              Abrir R15
            </button>
          </div>
          {renderBarraFiltroVeiculos()}
          <p className="muted" style={{ marginBottom: 10 }}>
            <strong>{abastecimentosFiltrados.length}</strong> abastecimento(s) · Total: <strong>{formatarMoeda(total, moeda, taxaEur)}</strong>
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Carro que usou</th>
                  <th>Data</th>
                  <th>Tipo</th>
                  <th>Quantidade</th>
                  <th>Valor Total</th>
                </tr>
              </thead>
              <tbody>
                {abastecimentosFiltrados.map((a) => (
                  <tr key={a.id} style={{ cursor: "pointer" }} onClick={() => setVeiculoSelecionadoId(a.veiculoId)}>
                    <td><strong>{nomeDoVeiculo(a.veiculoId)}</strong></td>
                    <td>{a.data}</td>
                    <td>{a.tipo}</td>
                    <td>{a.quantidade}</td>
                    <td>{formatarMoeda(a.valorTotal, moeda, taxaEur)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      );
    }

    if (moduloAtivo === "manutencao") {
      const total = manutencoesFiltradas.reduce((s, m) => s + Number(m.valorTotal || 0), 0);
      return (
        <section className="panel" style={{ marginBottom: 18 }}>
          <div className="dash-card-header">
            <h2>Manutenção {veiculoSelecionado ? `— ${veiculoSelecionado.placa}` : ""}</h2>
            <button type="button" className="btn-outline-sm" onClick={() => handleAbrirRelatorioDoDashboard("R10")}>
              Abrir R10
            </button>
          </div>
          {renderBarraFiltroVeiculos()}
          <p className="muted" style={{ marginBottom: 10 }}>
            <strong>{manutencoesFiltradas.length}</strong> ordem(ns) · Total: <strong>{formatarMoeda(total, moeda, taxaEur)}</strong>
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Carro / Placa</th>
                  <th>Data</th>
                  <th>Descrição</th>
                  <th>Valor Total</th>
                </tr>
              </thead>
              <tbody>
                {manutencoesFiltradas.map((m) => (
                  <tr key={m.id} style={{ cursor: "pointer" }} onClick={() => setVeiculoSelecionadoId(m.veiculoId)}>
                    <td><strong>{nomeDoVeiculo(m.veiculoId)}</strong></td>
                    <td>{m.data}</td>
                    <td>{m.descricao}</td>
                    <td>{formatarMoeda(m.valorTotal, moeda, taxaEur)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      );
    }

    return (
      <section className="panel" style={{ marginBottom: 18 }}>
        <div className="dash-card-header">
          <h2>{moduloMeta.label} {veiculoSelecionado ? `— ${veiculoSelecionado.placa}` : ""}</h2>
          <button type="button" className="btn-outline-sm" onClick={() => handleAbrirRelatorioDoDashboard(moduloMeta.relatorio)}>
            Abrir {moduloMeta.relatorio}
          </button>
        </div>
        <p className="muted" style={{ marginBottom: 12 }}>{moduloMeta.resumo}</p>
        {renderBarraFiltroVeiculos()}
      </section>
    );
  };

  return (
    <div className="app-shell">
      <header className="topbar no-print">
        <div className="brand" style={{ cursor: "pointer" }} onClick={() => setAbaAtiva("inicio")}>
          <strong>MARGATTO&apos;S FROTAS</strong>
          <span>Gestão Operacional e BI</span>
        </div>

        <nav className="nav-acoes" aria-label="Navegação principal">
          <button type="button" className={abaAtiva === "inicio" ? "ativo" : ""} onClick={() => setAbaAtiva("inicio")}>
            Início
          </button>
          <button type="button" className={abaAtiva === "dashboard" ? "ativo" : ""} onClick={() => setAbaAtiva("dashboard")}>
            Dashboard
          </button>
          <button type="button" className={abaAtiva === "relatorios" ? "ativo" : ""} onClick={() => setAbaAtiva("relatorios")}>
            Relatórios (R01–R18)
          </button>

          <select
            aria-label="Selecionar empresa"
            value={empresaId}
            onChange={(e) => {
              setEmpresaId(Number(e.target.value));
              setVeiculoSelecionadoId(null);
            }}
          >
            {empresas.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.nome}
              </option>
            ))}
          </select>

          <button type="button" onClick={() => setMoeda((prev) => (prev === "BRL" ? "EUR" : "BRL"))}>
            {moeda}
          </button>
        </nav>
      </header>

      <main className="conteudo-principal">
        {carregando && <p className="aviso-carregando">Carregando base da frota...</p>}

        {abaAtiva === "inicio" && (
          <>
            <section className="hero">
              <div>
                <h1>Gestão inteligente de frotas, custos e indicadores</h1>
                <p>
                  Acompanhe {empresaAtual.nome} com visão consolidada de veículos, abastecimentos,
                  manutenções, pneus e relatórios R01–R18.
                </p>
                <div className="hero-buttons">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => {
                      setModuloAtivo("dashboards");
                      setAbaAtiva("dashboard");
                    }}
                  >
                    Abrir Dashboard Interativo
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setAbaAtiva("relatorios")}
                  >
                    Ver Relatórios (R01–R18)
                  </button>
                </div>
              </div>
              <div className="hero-visual">
                <img
                  src="https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=900&q=80"
                  alt="Frota de caminhões em operação"
                />
              </div>
            </section>

            <section className="metrics-grid" style={{ marginBottom: 24 }}>
              <div className="metric-card">
                <h3>Veículos na frota</h3>
                <div className="big-value">{veiculosEmpresa.length}</div>
                <p className="muted">{kmTotal.toLocaleString("pt-BR")} km acumulados</p>
              </div>
              <div className="metric-card">
                <h3>Combustível</h3>
                <div className="big-value">{formatarMoeda(totalCombustivel, moeda, taxaEur)}</div>
                <p className="muted">{abastecimentosEmpresa.length} abastecimento(s)</p>
              </div>
              <div className="metric-card">
                <h3>Manutenção</h3>
                <div className="big-value">{formatarMoeda(totalManutencao, moeda, taxaEur)}</div>
                <p className="muted">{manutencoesEmpresa.length} ordem(ns) registrada(s)</p>
              </div>
            </section>

            <section className="panel">
              <div className="dash-card-header">
                <h2>Frota da Empresa</h2>
                <button
                  type="button"
                  className="btn-outline-sm"
                  onClick={() => {
                    setModuloAtivo("veiculos");
                    setAbaAtiva("dashboard");
                  }}
                >
                  Filtrar no Dashboard
                </button>
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Placa</th>
                      <th>Modelo</th>
                      <th>Status</th>
                      <th>KM Atual</th>
                      <th>Revisão</th>
                    </tr>
                  </thead>
                  <tbody>
                    {veiculosEmpresa.map((v) => (
                      <tr
                        key={v.id}
                        style={{ cursor: "pointer" }}
                        onClick={() => {
                          setVeiculoSelecionadoId(v.id);
                          setModuloAtivo("combustivel");
                          setAbaAtiva("dashboard");
                        }}
                      >
                        <td><strong>{v.placa}</strong></td>
                        <td>{v.modelo}</td>
                        <td>{v.status}</td>
                        <td>{Number(v.kmAtual || 0).toLocaleString("pt-BR")} km</td>
                        <td>{v.revisaoPendente ? "Pendente" : "Em dia"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {abaAtiva === "dashboard" && (
          <>
            <section className="operacao-strip no-print" aria-label="Ações da operação">
              <div className="operacao-header">
                <strong>Operação — {empresaAtual.nome}</strong>
                <span>
                  Módulo ativo: {moduloMeta.label}
                  {veiculoSelecionado ? ` · Carro: ${veiculoSelecionado.placa}` : ""}
                </span>
              </div>
              <div className="operacao-botoes">
                {ACOES_OPERACAO.map((acao) => (
                  <button
                    key={acao.id}
                    type="button"
                    className={moduloAtivo === acao.id ? "ativo" : ""}
                    onClick={(e) => handleAcaoOperacao(acao, e)}
                  >
                    {acao.label}
                  </button>
                ))}
              </div>
            </section>

            <div className="workspace-grid">
              <aside className="painel-lateral no-print" aria-label="Painel da Empresa">
                <div className="painel-lateral-titulo">Painel da Empresa</div>
                <ul>
                  {MENU_LATERAL.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        className={moduloAtivo === item.id ? "ativo" : ""}
                        onClick={(e) => handleMenuLateral(item, e)}
                      >
                        <span>{item.label}</span>
                        <span>›</span>
                      </button>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  className="abrir-relatorio-lateral"
                  onClick={() => handleAbrirRelatorioDoDashboard(moduloMeta.relatorio)}
                >
                  Abrir {moduloMeta.relatorio} em Relatórios
                </button>
              </aside>

              <div className="workspace-conteudo">
                {renderConteudoModulo()}

                <DashboardExecutivoPanel
                  dadosFrota={frotaBase}
                  empresaId={empresaAtual.id}
                  empresaNome={empresaAtual.nome}
                  moeda={moeda}
                  taxaEur={taxaEur}
                  periodoMes={periodoDashboard}
                  onChangePeriodo={setPeriodoDashboard}
                  onAbrirRelatorio={handleAbrirRelatorioDoDashboard}
                  dtoResumo={{
                    origem: origemDados,
                    moduloAtivo,
                    veiculoSelecionadoId,
                  }}
                />
              </div>
            </div>
          </>
        )}

        {abaAtiva === "relatorios" && (
          <RelatoriosCatalogoPanel
            codigoInicial={relatorioAtivo}
            moeda={moeda}
            empresaId={empresaAtual.id}
            dadosFrota={frotaBase}
          />
        )}
      </main>
    </div>
  );
}