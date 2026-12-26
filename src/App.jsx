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
  { id: "dashboards", label: "Dashboards", relatorio: "R01" },
  { id: "bi", label: "BI Suite", relatorio: "R15" },
  { id: "veiculos", label: "Veículos", relatorio: "R01" },
  { id: "manutencao", label: "Manutenção", relatorio: "R10" },
  { id: "combustivel", label: "Combustível", relatorio: "R15" },
  { id: "pneus", label: "Pneus", relatorio: "R09" },
  { id: "checklist", label: "Checklist", relatorio: "R08" },
  { id: "documentacao", label: "Documentação", relatorio: "R06" },
  { id: "multas", label: "Multas", relatorio: "R11" },
  { id: "calendario", label: "Calendário", relatorio: "R09" },
  { id: "disponibilidade", label: "Disponibilidade", relatorio: "R02" },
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

export default function App() {
  const [empresas] = useState(EMPRESAS_PADRAO);
  const [empresaId, setEmpresaId] = useState(EMPRESAS_PADRAO[0].id);
  const [moeda, setMoeda] = useState("BRL");
  const [taxaEur] = useState(0.16);
  const [periodoDashboard, setPeriodoDashboard] = useState("TODOS");
  const [abaAtiva, setAbaAtiva] = useState("dashboard"); // "dashboard" | "relatorios"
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

  const handleAbrirRelatorioDoDashboard = (codigo) => {
    setRelatorioAtivo(codigo || "R01");
    setAbaAtiva("relatorios");
  };

  const handleAcaoOperacao = (acao) => {
    setModuloAtivo(acao.id);
    if (acao.id === "relatorios") {
      setRelatorioAtivo(acao.relatorio || "R01");
      setAbaAtiva("relatorios");
      return;
    }
    setAbaAtiva("dashboard");
  };

  const handleMenuLateral = (item) => {
    setModuloAtivo(item.id);
    setRelatorioAtivo(item.relatorio || "R01");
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
                <span>Módulo ativo: {moduloAtivo}</span>
              </div>
              <div className="operacao-botoes">
                {ACOES_OPERACAO.map((acao) => (
                  <button
                    key={acao.id}
                    type="button"
                    className={moduloAtivo === acao.id ? "ativo" : ""}
                    onClick={() => handleAcaoOperacao(acao)}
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
                        onClick={() => handleMenuLateral(item)}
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
                  onClick={() => setAbaAtiva("relatorios")}
                >
                  Abrir {relatorioAtivo} em Relatórios
                </button>
              </aside>

              <div className="workspace-conteudo">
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