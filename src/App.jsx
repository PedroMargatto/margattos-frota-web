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
  const [logado, setLogado] = useState(false);
  const [modalLoginAberto, setModalLoginAberto] = useState(false);
  const [destinoPosLogin, setDestinoPosLogin] = useState({
    modulo: "dashboards",
    aba: "dashboard",
  });
  const [usuarioLogin, setUsuarioLogin] = useState("gestor@margatto.com.br");
  const [senhaLogin, setSenhaLogin] = useState("••••••••");
  const [erroLogin, setErroLogin] = useState("");

  const [abaDemo, setAbaDemo] = useState("visao");

  const [empresas] = useState(EMPRESAS_PADRAO);
  const [empresaId, setEmpresaId] = useState(EMPRESAS_PADRAO[0].id);
  const [moeda, setMoeda] = useState("BRL");
  const [taxaEur] = useState(0.16);
  const [periodoDashboard, setPeriodoDashboard] = useState("TODOS");
  const [abaAtiva, setAbaAtiva] = useState("dashboard");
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

  const solicitarAcessoSistema = (moduloInicial = "dashboards", abaInicial = "dashboard") => {
    setDestinoPosLogin({ modulo: moduloInicial, aba: abaInicial });
    setErroLogin("");
    setModalLoginAberto(true);
  };

  const confirmarLogin = (e) => {
    e.preventDefault();
    if (!usuarioLogin.trim() || !senhaLogin.trim()) {
      setErroLogin("Informe e-mail/usuário e senha para entrar.");
      return;
    }
    setModuloAtivo(destinoPosLogin.modulo);
    setAbaAtiva(destinoPosLogin.aba);
    setModalLoginAberto(false);
    setLogado(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const sairParaHome = () => {
    setLogado(false);
    setModalLoginAberto(false);
    setVeiculoSelecionadoId(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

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

  const renderModalLogin = () => {
    if (!modalLoginAberto || logado) return null;

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Login da Empresa"
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(13, 27, 42, 0.65)",
          display: "grid",
          placeItems: "center",
          padding: 16,
          zIndex: 999,
        }}
        onClick={() => setModalLoginAberto(false)}
      >
        <form
          className="panel"
          style={{ width: "100%", maxWidth: 420 }}
          onSubmit={confirmarLogin}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="dash-card-header">
            <h2 style={{ margin: 0 }}>Entrar no Painel da Empresa</h2>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setModalLoginAberto(false)}
            >
              Fechar
            </button>
          </div>

          <p className="muted" style={{ marginBottom: 14 }}>
            Confirme o acesso para abrir {empresaAtual.nome}.
          </p>

          <div style={{ display: "grid", gap: 12, marginBottom: 16 }}>
            <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>
              Empresa
              <select
                value={empresaId}
                onChange={(e) => setEmpresaId(Number(e.target.value))}
                style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }}
              >
                {empresas.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.nome}
                  </option>
                ))}
              </select>
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>
              E-mail ou usuário
              <input
                type="text"
                value={usuarioLogin}
                onChange={(e) => setUsuarioLogin(e.target.value)}
                style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }}
              />
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>
              Senha
              <input
                type="password"
                value={senhaLogin}
                onChange={(e) => setSenhaLogin(e.target.value)}
                style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }}
              />
            </label>
          </div>

          {erroLogin && (
            <p style={{ color: "#b91c1c", fontSize: "0.88rem", marginBottom: 12 }}>
              {erroLogin}
            </p>
          )}

          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setModalLoginAberto(false)}
            >
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              Confirmar Login
            </button>
          </div>
        </form>
      </div>
    );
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
            <button
              type="button"
              className="btn-outline-sm"
              onClick={() => handleAbrirRelatorioDoDashboard("R09")}
            >
              Abrir R09
            </button>
          </div>
          {renderBarraFiltroVeiculos()}
          <p className="muted" style={{ marginBottom: 10 }}>
            <strong>{pneusFiltrados.length}</strong> troca(s) · Total:{" "}
            <strong>{formatarMoeda(total, moeda, taxaEur)}</strong>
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
                {pneusFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="muted">
                      Nenhuma troca de pneu registrada para este filtro.
                    </td>
                  </tr>
                ) : (
                  pneusFiltrados.map((p) => (
                    <tr
                      key={p.id}
                      style={{ cursor: "pointer" }}
                      onClick={() => setVeiculoSelecionadoId(p.veiculoId)}
                    >
                      <td><strong>{nomeDoVeiculo(p.veiculoId)}</strong></td>
                      <td>{p.data}</td>
                      <td>{p.posicao}</td>
                      <td>{p.marca} · {p.medida}</td>
                      <td>{Number(p.kmTroca || 0).toLocaleString("pt-BR")} km</td>
                      <td>{formatarMoeda(p.valorTotal, moeda, taxaEur)}</td>
                    </tr>
                  ))
                )}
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
            <button
              type="button"
              className="btn-outline-sm"
              onClick={() => handleAbrirRelatorioDoDashboard("R15")}
            >
              Abrir R15
            </button>
          </div>
          {renderBarraFiltroVeiculos()}
          <p className="muted" style={{ marginBottom: 10 }}>
            <strong>{abastecimentosFiltrados.length}</strong> abastecimento(s) · Total:{" "}
            <strong>{formatarMoeda(total, moeda, taxaEur)}</strong>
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
                {abastecimentosFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="muted">
                      Nenhum abastecimento encontrado para este filtro.
                    </td>
                  </tr>
                ) : (
                  abastecimentosFiltrados.map((a) => (
                    <tr
                      key={a.id}
                      style={{ cursor: "pointer" }}
                      onClick={() => setVeiculoSelecionadoId(a.veiculoId)}
                    >
                      <td><strong>{nomeDoVeiculo(a.veiculoId)}</strong></td>
                      <td>{a.data}</td>
                      <td>{a.tipo}</td>
                      <td>{a.quantidade}</td>
                      <td>{formatarMoeda(a.valorTotal, moeda, taxaEur)}</td>
                    </tr>
                  ))
                )}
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
            <button
              type="button"
              className="btn-outline-sm"
              onClick={() => handleAbrirRelatorioDoDashboard("R10")}
            >
              Abrir R10
            </button>
          </div>
          {renderBarraFiltroVeiculos()}
          <p className="muted" style={{ marginBottom: 10 }}>
            <strong>{manutencoesFiltradas.length}</strong> ordem(ns) · Total:{" "}
            <strong>{formatarMoeda(total, moeda, taxaEur)}</strong>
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
                {manutencoesFiltradas.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="muted">
                      Nenhuma manutenção encontrada para este filtro.
                    </td>
                  </tr>
                ) : (
                  manutencoesFiltradas.map((m) => (
                    <tr
                      key={m.id}
                      style={{ cursor: "pointer" }}
                      onClick={() => setVeiculoSelecionadoId(m.veiculoId)}
                    >
                      <td><strong>{nomeDoVeiculo(m.veiculoId)}</strong></td>
                      <td>{m.data}</td>
                      <td>{m.descricao}</td>
                      <td>{formatarMoeda(m.valorTotal, moeda, taxaEur)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      );
    }

    if (moduloAtivo === "veiculos" || moduloAtivo === "disponibilidade") {
      return (
        <section className="panel" style={{ marginBottom: 18 }}>
          <div className="dash-card-header">
            <h2>{moduloMeta.label}</h2>
            <button
              type="button"
              className="btn-outline-sm"
              onClick={() => handleAbrirRelatorioDoDashboard(moduloMeta.relatorio)}
            >
              Abrir {moduloMeta.relatorio}
            </button>
          </div>
          <p className="muted" style={{ marginBottom: 12 }}>
            Clique em um veículo para filtrar Pneus, Combustível e Manutenção por ele.
          </p>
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
                {veiculosEmpresa.map((v) => {
                  const ativo = Number(veiculoSelecionadoId) === Number(v.id);
                  return (
                    <tr
                      key={v.id}
                      style={{
                        cursor: "pointer",
                        background: ativo ? "#e8f1fb" : undefined,
                      }}
                      onClick={() => setVeiculoSelecionadoId(ativo ? null : v.id)}
                    >
                      <td><strong>{v.placa}</strong></td>
                      <td>{v.modelo}</td>
                      <td>{v.status}</td>
                      <td>{Number(v.kmAtual || 0).toLocaleString("pt-BR")} km</td>
                      <td>{v.revisaoPendente ? "Pendente" : "Em dia"}</td>
                    </tr>
                  );
                })}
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
          <button
            type="button"
            className="btn-outline-sm"
            onClick={() => handleAbrirRelatorioDoDashboard(moduloMeta.relatorio)}
          >
            Abrir {moduloMeta.relatorio}
          </button>
        </div>
        <p className="muted" style={{ marginBottom: 12 }}>{moduloMeta.resumo}</p>
        {renderBarraFiltroVeiculos()}
      </section>
    );
  };

  if (!logado) {
    return (
      <div className="app-shell">
        <header>
          <div className="logo">
            <div className="logo-icon">M</div>
            <div>
              MARGATTO&apos;S<span>FROTAS</span>
            </div>
          </div>

          <nav aria-label="Navegação do site">
            <button type="button" className="active" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
              Início
            </button>
            <button
              type="button"
              onClick={() => {
                document.getElementById("demonstracao-bi")?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              Recursos
            </button>
            <button
              type="button"
              onClick={() => {
                document.getElementById("rodape-institucional")?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              Sobre
            </button>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="btn-nav-link"
              onClick={() => solicitarAcessoSistema("dashboards", "relatorios")}
            >
              Relatórios
            </button>
            <button
              type="button"
              className="btn-outline-sm"
              onClick={() => solicitarAcessoSistema("dashboards", "dashboard")}
            >
              Entrar no Sistema
            </button>
          </div>
        </header>

        <main>
          <section className="hero">
            <div>
              <h1>Gestão completa de frotas, custos e indicadores BI</h1>
              <p>
                Controle veículos, abastecimentos, manutenções preventivas, pneus e
                relatórios gerenciais R01–R18 em uma única plataforma empresarial.
              </p>
              <div className="hero-buttons">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => solicitarAcessoSistema("dashboards", "dashboard")}
                >
                  Acessar Painel da Empresa
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    document.getElementById("demonstracao-bi")?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  Ver Demonstração
                </button>
              </div>
            </div>
            <div className="hero-visual">
              <img
                src="https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=900&q=80"
                alt="Frota de veículos comerciais"
              />
            </div>
          </section>

          <section className="metrics-grid">
            <div className="metric-card">
              <h3>Veículos &amp; Frota</h3>
              <div className="big-value">R01–R02</div>
              <p className="muted">Cadastro, quilometragem, disponibilidade e status em tempo real.</p>
            </div>
            <div className="metric-card">
              <h3>Combustível &amp; Energia</h3>
              <div className="big-value">R15</div>
              <p className="muted">Acompanhe gasolina, diesel e elétrica identificando qual carro usou.</p>
            </div>
            <div className="metric-card">
              <h3>Manutenção &amp; OS</h3>
              <div className="big-value">R10</div>
              <p className="muted">Revisões preventivas, corretivas e histórico de custos por placa.</p>
            </div>
            <div className="metric-card">
              <h3>Pneus &amp; Recapagem</h3>
              <div className="big-value">R09</div>
              <p className="muted">Controle de posição por eixo, trocas e vida útil dos pneus.</p>
            </div>
          </section>

          <section id="demonstracao-bi" className="dashboard-showcase">
            <div className="dashboard-showcase-header">
              <h2>O que existe dentro da plataforma</h2>
              <span className="demo-badge">Visão demonstrativa</span>
            </div>

            <div className="dash-shell">
              <div className="dash-sidebar">
                <div className="dash-sidebar-title">Módulos do Software</div>
                <button
                  type="button"
                  className={`dash-side-btn ${abaDemo === "visao" ? "active" : ""}`}
                  onClick={() => setAbaDemo("visao")}
                >
                  <span>Visão Geral &amp; Custos</span>
                  <span>›</span>
                </button>
                <button
                  type="button"
                  className={`dash-side-btn ${abaDemo === "pneus" ? "active" : ""}`}
                  onClick={() => setAbaDemo("pneus")}
                >
                  <span>Controle de Pneus</span>
                  <span>›</span>
                </button>
                <button
                  type="button"
                  className={`dash-side-btn ${abaDemo === "combustivel" ? "active" : ""}`}
                  onClick={() => setAbaDemo("combustivel")}
                >
                  <span>Combustível &amp; Consumo</span>
                  <span>›</span>
                </button>
                <button
                  type="button"
                  className={`dash-side-btn ${abaDemo === "relatorios" ? "active" : ""}`}
                  onClick={() => setAbaDemo("relatorios")}
                >
                  <span>Relatórios R01–R18</span>
                  <span>›</span>
                </button>
              </div>

              <div className="dash-main">
                <div className="dash-top-kpis">
                  <div className="dash-card">
                    <div className="dash-card-header">
                      <h4>Composição de Custos da Frota (Exemplo)</h4>
                    </div>
                    <div className="dash-donut-wrap">
                      <div className="dash-donut">
                        <div className="dash-donut-inner">
                          100%<br />Auditado
                        </div>
                      </div>
                      <div className="dash-legend">
                        <div className="dash-legend-row">
                          <span><i className="dash-dot" style={{ background: "#0f766e" }} />Combustível</span>
                          <strong>66,5%</strong>
                        </div>
                        <div className="dash-legend-row">
                          <span><i className="dash-dot" style={{ background: "#2563eb" }} />Manutenção</span>
                          <strong>18,0%</strong>
                        </div>
                        <div className="dash-legend-row">
                          <span><i className="dash-dot" style={{ background: "#60a5fa" }} />Pneus</span>
                          <strong>10,5%</strong>
                        </div>
                        <div className="dash-legend-row">
                          <span><i className="dash-dot" style={{ background: "#cbd5e1" }} />Outros</span>
                          <strong>5,0%</strong>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="dash-card">
                    <div className="dash-card-header">
                      <h4>Mapa de Pneus por Eixo</h4>
                    </div>
                    <div className="tires-grid">
                      <div className="tire-box tire-ok">DE</div>
                      <div className="tire-box tire-ok">DD</div>
                      <div className="tire-box tire-warn">TE</div>
                      <div className="tire-box tire-ok">TD</div>
                      <div className="tire-box tire-spare">EST</div>
                    </div>
                    <p className="muted" style={{ textAlign: "center", fontSize: "0.82rem" }}>
                      {abaDemo === "pneus"
                        ? "Faça login para filtrar as trocas de pneus por carro."
                        : "Acompanhamento visual de desgaste e substituições."}
                    </p>
                  </div>
                </div>

                <div className="dash-card">
                  <div className="dash-card-header">
                    <h4>Pronto para gerenciar sua frota?</h4>
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() =>
                        solicitarAcessoSistema(
                          abaDemo === "pneus" ? "pneus" : abaDemo === "combustivel" ? "combustivel" : "dashboards",
                          abaDemo === "relatorios" ? "relatorios" : "dashboard"
                        )
                      }
                    >
                      Entrar no Sistema Agora
                    </button>
                  </div>
                  <p className="muted">
                    Ao confirmar o login, você acessa o painel operacional da empresa com filtro por veículo,
                    módulos laterais ativos e catálogo completo de relatórios R01–R18.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </main>

        <footer id="rodape-institucional" className="site-footer">
          <div className="footer-grid">
            <div className="footer-brand">
              <strong style={{ color: "#ffffff", fontSize: "1.1rem" }}>MARGATTO&apos;S FROTAS</strong>
              <p>
                Margatto Consultoria e Assessoria Empresarial Ltda. Solução integrada para
                gestão operacional, financeira e analítica de frotas.
              </p>
            </div>
            <div className="footer-col">
              <h4>Plataforma</h4>
              <ul>
                <li><a href="#demonstracao-bi">Visão Geral</a></li>
                <li><a href="#demonstracao-bi">Dashboard BI</a></li>
                <li><a href="#demonstracao-bi">Relatórios R01–R18</a></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>Operação</h4>
              <ul>
                <li><a href="#demonstracao-bi">Veículos</a></li>
                <li><a href="#demonstracao-bi">Combustível</a></li>
                <li><a href="#demonstracao-bi">Manutenção e Pneus</a></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>Acesso</h4>
              <ul>
                <li>
                  <button
                    type="button"
                    className="social-btn"
                    onClick={() => solicitarAcessoSistema("dashboards", "dashboard")}
                  >
                    Área da Empresa
                  </button>
                </li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>Contato</h4>
              <ul>
                <li><span style={{ fontSize: "0.88rem", color: "#9fb3c8" }}>Uberaba — MG</span></li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© 2026 Margatto&apos;s Frotas. Todos os direitos reservados.</span>
            <span>Versão Web · React + Vite</span>
          </div>
        </footer>

        {renderModalLogin()}
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar no-print">
        <div
          className="brand"
          style={{ cursor: "pointer" }}
          onClick={sairParaHome}
          title="Voltar para a página principal"
        >
          <strong>MARGATTO&apos;S FROTAS</strong>
          <span>Gestão Operacional e BI</span>
        </div>

        <nav className="nav-acoes" aria-label="Navegação principal">
          <button
            type="button"
            className={abaAtiva === "dashboard" ? "ativo" : ""}
            onClick={() => setAbaAtiva("dashboard")}
          >
            Dashboard
          </button>
          <button
            type="button"
            className={abaAtiva === "relatorios" ? "ativo" : ""}
            onClick={() => setAbaAtiva("relatorios")}
          >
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

          <button
            type="button"
            onClick={() => setMoeda((prev) => (prev === "BRL" ? "EUR" : "BRL"))}
          >
            {moeda}
          </button>

          <button
            type="button"
            className="btn-outline-sm"
            onClick={sairParaHome}
          >
            Sair
          </button>
        </nav>
      </header>

      <main className="conteudo-principal">
        {carregando && (
          <p className="aviso-carregando">Carregando base da frota...</p>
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