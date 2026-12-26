import React, { useEffect, useMemo, useState } from "react";
import DashboardExecutivoPanel from "./components/DashboardExecutivoPanel";
import RelatoriosCatalogoPanel from "./components/RelatoriosCatalogoPanel";

const EMPRESAS_PADRAO = [
  { id: 10, nome: "Margatto's Transportes (#10)" },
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
  const raiz = payload.dados && typeof payload.dados === "object" ? payload.dados : payload;
  return {
    veiculos: Array.isArray(raiz.veiculos) ? raiz.veiculos : FROTA_FALLBACK.veiculos,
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

  const handleAbrirRelatorioDoDashboard = (codigo) => {
    setRelatorioAtivo(codigo || "R01");
    setAbaAtiva("relatorios");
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
          <DashboardExecutivoPanel
            dadosFrota={frotaBase}
            empresaId={empresaAtual.id}
            empresaNome={empresaAtual.nome}
            moeda={moeda}
            taxaEur={taxaEur}
            periodoMes={periodoDashboard}
            onChangePeriodo={setPeriodoDashboard}
            onAbrirRelatorio={handleAbrirRelatorioDoDashboard}
            dtoResumo={{ origem: origemDados }}
          />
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