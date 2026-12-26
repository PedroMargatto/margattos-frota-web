import React, { useEffect, useMemo, useState } from "react";
import DashboardExecutivoPanel from "./components/DashboardExecutivoPanel";
import RelatoriosCatalogoPanel from "./components/RelatoriosCatalogoPanel";

const EMPRESAS_PADRAO = [{ id: 10, nome: "Margatto's Transportes (#10)" }];

const ACOES_OPERACAO = [
  { id: "veiculos", label: "Cadastrar Veículos", relatorio: "R01" },
  { id: "abastecimento", label: "Abastecimento", relatorio: "R15" },
  { id: "manutencao", label: "Manutenção", relatorio: "R10" },
  { id: "frota", label: "Frota", relatorio: "R09" },
  { id: "depreciacao", label: "Depreciação", relatorio: "R12" },
  { id: "relatorios", label: "Relatórios", relatorio: "R01" },
];

const MENU_LATERAL = [
  { id: "dashboards", label: "Dashboards", relatorio: "R01", resumo: "Visão executiva consolidada da frota, custos e atalhos R01–R18." },
  { id: "bi", label: "BI Suite", relatorio: "R15", resumo: "Indicadores analíticos de consumo, eficiência por km e tendência mensal." },
  { id: "veiculos", label: "Veículos", relatorio: "R01", resumo: "Cadastro, quilometragem acumulada e situação operacional dos veículos." },
  { id: "manutencao", label: "Manutenção", relatorio: "R10", resumo: "Ordens de serviço, revisões preventivas e custos de oficina." },
  { id: "combustivel", label: "Combustível", relatorio: "R15", resumo: "Abastecimentos por tipo (gasolina, diesel, elétrica) e custo por litro." },
  { id: "pneus", label: "Pneus", relatorio: "R09", resumo: "Rodízio, desgaste e acompanhamento de recapagem por eixo." },
  { id: "checklist", label: "Checklist", relatorio: "R08", resumo: "Inspeções pré-viagem e pendências de segurança." },
  { id: "documentacao", label: "Documentação", relatorio: "R06", resumo: "Licenciamento, seguros, CRLV e vencimentos legais." },
  { id: "multas", label: "Multas", relatorio: "R11", resumo: "Infrações registradas, prazos de recurso e rateio por veículo." },
  { id: "calendario", label: "Calendário", relatorio: "R09", resumo: "Agenda de revisões, vistorias e compromissos da frota." },
  { id: "disponibilidade", label: "Disponibilidade", relatorio: "R02", resumo: "Veículos prontos, em rota ou bloqueados por manutenção." },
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
};

function normalizarBaseFrota(payload) {
  if (!payload || typeof payload !== "object") return FROTA_FALLBACK;
  const raiz =
    payload.dados && typeof payload.dados === "object" ? payload.dados : payload;
  return {
    veiculos: Array.isArray(raiz.veiculos)
      ? raiz.veiculos
      : FROTA_FALLBACK.veiculos,
    abastecimentos: Array.isArray(raiz.abastecimentos)
      ? raiz.abastecimentos
      : FROTA_FALLBACK.abastecimentos,
    manutencoes: Array.isArray(raiz.manutencoes)
      ? raiz.manutencoes
      : FROTA_FALLBACK.manutencoes,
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
  const [abaAtiva, setAbaAtiva] = useState("dashboard");
  const [moduloAtivo, setModuloAtivo] = useState("dashboards");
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
    () =>
      empresas.find((e) => Number(e.id) === Number(empresaId)) || empresas[0],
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

  const abastecimentosEmpresa = useMemo(
    () => frotaBase.abastecimentos.filter((a) => Number(a.empresaId) === Number(empresaId)),
    [frotaBase.abastecimentos, empresaId]
  );

  const manutencoesEmpresa = useMemo(
    () => frotaBase.manutencoes.filter((m) => Number(m.empresaId) === Number(empresaId)),
    [frotaBase.manutencoes, empresaId]
  );

  const handleAbrirRelatorioDoDashboard = (codigo) => {
    setRelatorioAtivo(codigo || "R01");
    setAbaAtiva("relatorios");
  };

  const handleAcaoOperacao = (acao, event) => {
    event?.currentTarget?.blur?.();
    const idNormalizado = acao.id === "frota" ? "disponibilidade" : acao.id;
    setModuloAtivo(idNormalizado);
    setRelatorioAtivo(acao.relatorio || "R01");
    setAbaAtiva(acao.id === "relatorios" ? "relatorios" : "dashboard");
  };

  const handleMenuLateral = (item, event) => {
    event?.currentTarget?.blur?.();
    setModuloAtivo(item.id);
    setRelatorioAtivo(item.relatorio || "R01");
    setAbaAtiva("dashboard");
  };

  const renderConteudoModulo = () => {
    if (moduloAtivo === "dashboards" || moduloAtivo === "bi") {
      return null;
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
          <p className="muted" style={{ marginBottom: 12 }}>{moduloMeta.resumo}</p>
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
                  <tr key={v.id}>
                    <td>{v.placa}</td>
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
      );
    }

    if (moduloAtivo === "combustivel") {
      return (
        <section className="panel" style={{ marginBottom: 18 }}>
          <div className="dash-card-header">
            <h2>Combustível e Abastecimentos</h2>
            <button
              type="button"
              className="btn-outline-sm"
              onClick={() => handleAbrirRelatorioDoDashboard("R15")}
            >
              Abrir R15
            </button>
          </div>
          <p className="muted" style={{ marginBottom: 12 }}>{moduloMeta.resumo}</p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Tipo</th>
                  <th>Quantidade</th>
                  <th>Valor Total</th>
                </tr>
              </thead>
              <tbody>
                {abastecimentosEmpresa.map((a) => (
                  <tr key={a.id}>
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
      return (
        <section className="panel" style={{ marginBottom: 18 }}>
          <div className="dash-card-header">
            <h2>Manutenção Preventiva e Corretiva</h2>
            <button
              type="button"
              className="btn-outline-sm"
              onClick={() => handleAbrirRelatorioDoDashboard("R10")}
            >
              Abrir R10
            </button>
          </div>
          <p className="muted" style={{ marginBottom: 12 }}>{moduloMeta.resumo}</p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Descrição</th>
                  <th>Valor Total</th>
                </tr>
              </thead>
              <tbody>
                {manutencoesEmpresa.map((m) => (
                  <tr key={m.id}>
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
          <h2>{moduloMeta.label}</h2>
          <button
            type="button"
            className="btn-outline-sm"
            onClick={() => handleAbrirRelatorioDoDashboard(moduloMeta.relatorio)}
          >
            Abrir {moduloMeta.relatorio} em Relatórios
          </button>
        </div>
        <p className="muted" style={{ marginBottom: 14 }}>{moduloMeta.resumo}</p>
        <div className="metrics-grid">
          <div className="metric-card">
            <h3>Veículos monitorados</h3>
            <div className="big-value">{veiculosEmpresa.length}</div>
            <p className="muted">Base ativa da empresa</p>
          </div>
          <div className="metric-card">
            <h3>Relatório vinculado</h3>
            <div className="big-value">{moduloMeta.relatorio}</div>
            <p className="muted">Clique no botão acima para detalhar</p>
          </div>
        </div>
      </section>
    );
  };

  return (
    <div className="app-shell">
      <header className="topbar no-print">
        <div className="brand">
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
            onChange={(e) => setEmpresaId(Number(e.target.value))}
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
                <span>Módulo ativo: {moduloMeta.label}</span>
              </div>
              <div className="operacao-botoes">
                {ACOES_OPERACAO.map((acao) => {
                  const ativo =
                    moduloAtivo === acao.id ||
                    (acao.id === "frota" && moduloAtivo === "disponibilidade");
                  return (
                    <button
                      key={acao.id}
                      type="button"
                      className={ativo ? "ativo" : ""}
                      onClick={(e) => handleAcaoOperacao(acao, e)}
                    >
                      {acao.label}
                    </button>
                  );
                })}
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
                  dtoResumo={{ origem: origemDados, moduloAtivo }}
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