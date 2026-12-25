import React, { useMemo, useState } from "react";
import "./App.css";
import dadosIniciais from "./dados/frota.json";

const LINKS_SOCIAIS = {
  facebook: "#",
  instagram: "#",
  linkedin: "#",
  youtube: "#"
};

const LINKS_RODAPE = {
  produto: [
    "Rastreamento veicular",
    "Roteirização inteligente",
    "Custo e manutenção",
    "Checklist digital",
    "Videotelemetria",
    "Multas e impostos",
    "Pedagiômetro",
    "Calculadora de Frete"
  ],
  empresa: ["Quem somos", "Trabalhe conosco", "Seja parceiro", "Seja técnico"],
  recursos: ["Blog", "Indique", "Ouvidoria", "Contato"],
  legal: ["Política de Privacidade", "Termos de Uso"]
};

const MENU_DASHBOARD = [
  "Dashboards",
  "BI Suite",
  "Veículos",
  "Manutenção",
  "Combustível",
  "Pneus",
  "Checklist",
  "Documentação",
  "Multas",
  "Calendário",
  "Disponibilidade"
];

const FROTA_DEMO_VITRINE = [
  { marca: "FORD", status: "OPERACIONAL", placa: "AD-412-KQ", modelo: "Transit 350L", tipo: "Utilitário", base: "Uberaba/MG", km: "56.542 km" },
  { marca: "VW", status: "EM_MANUTENCAO", placa: "MX-733-PQ", modelo: "Delivery 9.170", tipo: "Caminhão Leve", base: "Uberlândia/MG", km: "241.050 km" },
  { marca: "IVECO", status: "OPERACIONAL", placa: "BK-219-TR", modelo: "Daily 35S14", tipo: "Utilitário", base: "Ribeirão Preto/SP", km: "68.259 km" },
  { marca: "FORD", status: "OPERACIONAL", placa: "AEA-317-FB", modelo: "Ranger XLS", tipo: "Pick-up", base: "Uberaba/MG", km: "92.310 km" }
];

function formatarMoeda(valor, moeda) {
  return new Intl.NumberFormat(moeda === "EUR" ? "pt-PT" : "pt-BR", {
    style: "currency",
    currency: moeda
  }).format(valor || 0);
}

function calcularDepreciacao(v) {
  const base = Math.max(0, Number(v.valorAquisicao || 0) - Number(v.valorResidual || 0));
  const vida = Number(v.vidaUtilAnos || 5);
  const depAnual = vida > 0 ? base / vida : 0;
  const depMensal = depAnual / 12;
  const inicio = new Date(`${v.dataAquisicao || "2025-01-01"}T00:00:00`);
  const hoje = new Date();
  const meses = Math.max(
    0,
    Math.min(
      vida * 12,
      (hoje.getFullYear() - inicio.getFullYear()) * 12 +
        (hoje.getMonth() - inicio.getMonth())
    )
  );
  const acumulada = Math.min(base, depMensal * meses);
  const vcl = Math.max(Number(v.valorResidual || 0), Number(v.valorAquisicao || 0) - acumulada);
  return { depAnual, depMensal, acumulada, vcl };
}

function PainelDashboardVisual({ modoDemo, menuAtivo, onSelectMenu, veiculos = [], moeda = "BRL" }) {
  const listaExibida = modoDemo
    ? FROTA_DEMO_VITRINE
    : veiculos.map((v) => ({
        marca: (v.modelo || "FROTA").split(" ")[0].toUpperCase(),
        status: v.status === "EM_MANUTENCAO" ? "EM_MANUTENCAO" : "OPERACIONAL",
        placa: v.placa,
        modelo: v.modelo,
        tipo: v.propulsao === "ELETRICO" ? "Elétrico" : "Combustão",
        base: "Empresa ativa",
        km: `${Number(v.kmAtual || 0).toLocaleString("pt-BR")} km`
      }));

  return (
    <div className="dash-shell">
      <aside className="dash-sidebar">
        <div className="dash-sidebar-title">
          {modoDemo ? "Prévia do Painel" : "Painel da Empresa"}
        </div>
        {MENU_DASHBOARD.map((item) => (
          <button
            key={item}
            className={`dash-side-btn ${menuAtivo === item ? "active" : ""}`}
            onClick={() => onSelectMenu(item)}
          >
            <span>{item}</span>
            <span>›</span>
          </button>
        ))}
      </aside>

      <div className="dash-main">
        <div className="dash-top-kpis">
          <div className="dash-card">
            <div className="dash-card-header">
              <h4>Custo total — {menuAtivo}</h4>
              <span className="muted">Período: Geral</span>
            </div>

            <div className="dash-mini-metrics">
              <div>
                <strong>{modoDemo ? "R$ 3,43" : formatarMoeda(3.43, moeda)}</strong>
                <span>Custo/km</span>
              </div>
              <div>
                <strong>62,34 km</strong>
                <span>Média km/dia</span>
              </div>
              <div>
                <strong>99.430 km</strong>
                <span>Percorrido</span>
              </div>
            </div>

            <div className="dash-donut-wrap">
              <div className="dash-donut">
                <div className="dash-donut-inner">
                  {modoDemo ? "R$ 340.590" : "Frota Ativa"}
                </div>
              </div>
              <div className="dash-legend">
                <div className="dash-legend-row">
                  <span><i className="dash-dot" style={{ background: "#0f766e" }} />Corretiva</span>
                  <strong>66,5%</strong>
                </div>
                <div className="dash-legend-row">
                  <span><i className="dash-dot" style={{ background: "#2563eb" }} />Preventivo</span>
                  <strong>18,0%</strong>
                </div>
                <div className="dash-legend-row">
                  <span><i className="dash-dot" style={{ background: "#60a5fa" }} />Leasing / Dep.</span>
                  <strong>10,5%</strong>
                </div>
                <div className="dash-legend-row">
                  <span><i className="dash-dot" style={{ background: "#cbd5e1" }} />Multas</span>
                  <strong>5,0%</strong>
                </div>
              </div>
            </div>
          </div>

          <div className="dash-card">
            <div className="dash-card-header">
              <h4>Pneus</h4>
              <span className="muted">{listaExibida[0]?.placa || "—"}</span>
            </div>
            <div className="tires-grid">
              <div className="tire-box tire-ok">P1</div>
              <div className="tire-box tire-ok">P2</div>
              <div className="tire-box tire-warn">P3</div>
              <div className="tire-box tire-ok">P4</div>
              <div className="tire-box tire-spare">R1</div>
            </div>
            <p className="muted" style={{ textAlign: "center" }}>
              4 ativos • 1 estepe • P3 rodízio
            </p>
          </div>
        </div>

        <div className="dash-card">
          <div className="dash-card-header">
            <h4>{modoDemo ? "Visão de Veículos (Dados Ilustrativos)" : "Veículos da Empresa"}</h4>
            <span className="muted">{listaExibida.length} registro(s)</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Marca</th>
                  <th>Status</th>
                  <th>Veículo</th>
                  <th>Modelo</th>
                  <th>Tipo</th>
                  <th>Base</th>
                  <th>Medidor</th>
                </tr>
              </thead>
              <tbody>
                {listaExibida.map((item, idx) => (
                  <tr key={`${item.placa}-${idx}`}>
                    <td><strong>{item.marca}</strong></td>
                    <td>
                      <span
                        className={`status-pill ${
                          item.status === "EM_MANUTENCAO" ? "status-EM_MANUTENCAO" : "status-PRONTO"
                        }`}
                      >
                        {item.status.replace("_", " ")}
                      </span>
                    </td>
                    <td>{item.placa}</td>
                    <td>{item.modelo}</td>
                    <td>{item.tipo}</td>
                    <td>{item.base}</td>
                    <td>{item.km}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [empresas, setEmpresas] = useState(dadosIniciais.empresas);
  const [sessao, setSessao] = useState(null);
  const [modalLoginAberto, setModalLoginAberto] = useState(false);
  const [modalDemoAberto, setModalDemoAberto] = useState(false);
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erroLogin, setErroLogin] = useState("");
  const [moedaOverride, setMoedaOverride] = useState(null);

  const [menuDashDemo, setMenuDashDemo] = useState("Dashboards");
  const [menuDashPrivado, setMenuDashPrivado] = useState("Dashboards");

  const [demoEmpresa, setDemoEmpresa] = useState("");
  const [demoEmail, setDemoEmail] = useState("");
  const [demoFrota, setDemoFrota] = useState("");
  const [demoEnviado, setDemoEnviado] = useState(false);

  const [moduloAtivo, setModuloAtivo] = useState(null);
  const [mensagemOperacao, setMensagemOperacao] = useState("");

  const [placa, setPlaca] = useState("");
  const [modelo, setModelo] = useState("");
  const [ano, setAno] = useState("2026");
  const [propulsao, setPropulsao] = useState("COMBUSTAO");
  const [statusVeiculo, setStatusVeiculo] = useState("REVISADO");
  const [kmAtual, setKmAtual] = useState("0");
  const [proximoKmRevisao, setProximoKmRevisao] = useState("10000");
  const [valorAquisicao, setValorAquisicao] = useState("100000");
  const [valorResidual, setValorResidual] = useState("25000");

  const [veiculoAbastId, setVeiculoAbastId] = useState("");
  const [tipoAbast, setTipoAbast] = useState("GASOLINA");
  const [quantidadeAbast, setQuantidadeAbast] = useState("");
  const [valorAbast, setValorAbast] = useState("");
  const [dataAbast, setDataAbast] = useState("2026-12-25");

  const [veiculoManutId, setVeiculoManutId] = useState("");
  const [categoriaManut, setCategoriaManut] = useState("PECAS");
  const [descricaoManut, setDescricaoManut] = useState("");
  const [valorPecas, setValorPecas] = useState("");
  const [valorMaoObra, setValorMaoObra] = useState("");
  const [dataManut, setDataManut] = useState("2026-12-25");

  const empresaAtiva = useMemo(() => {
    if (!sessao) return null;
    return empresas.find((e) => e.empresaId === sessao.empresaId) || null;
  }, [empresas, sessao]);

  const moeda = moedaOverride || empresaAtiva?.moeda || "BRL";
  const veiculos = empresaAtiva?.veiculos || [];
  const abastecimentos = empresaAtiva?.abastecimentos || [];
  const manutencoes = empresaAtiva?.manutencoes || [];

  const totais = useMemo(() => {
    const revisados = veiculos.filter((v) => v.status !== "EM_MANUTENCAO").length;
    const emOficina = veiculos.filter((v) => v.status === "EM_MANUTENCAO").length;
    const custoCombustivel = abastecimentos.reduce((s, a) => s + Number(a.valorTotal || 0), 0);
    const custoManutencao = manutencoes.reduce(
      (s, m) => s + Number(m.valorPecas || 0) + Number(m.valorMaoObra || 0),
      0
    );
    const pctRevisado = veiculos.length ? Math.round((revisados / veiculos.length) * 100) : 0;
    return { revisados, emOficina, custoCombustivel, custoManutencao, pctRevisado };
  }, [veiculos, abastecimentos, manutencoes]);

  function irParaSecao(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }

  function alternarModulo(nomeModulo) {
    setMensagemOperacao("");
    setModuloAtivo((atual) => (atual === nomeModulo ? null : nomeModulo));
  }

  function handleLogin(e) {
    e.preventDefault();
    const empresa = empresas.find(
      (item) =>
        item.email.toLowerCase() === email.trim().toLowerCase() &&
        item.senhaDemo === senha
    );

    if (!empresa) {
      setErroLogin("E-mail ou senha inválidos para este acesso.");
      return;
    }

    setSessao({
      empresaId: empresa.empresaId,
      nomeEmpresa: empresa.nomeEmpresa,
      email: empresa.email
    });
    setVeiculoAbastId(String(empresa.veiculos[0]?.id || ""));
    setVeiculoManutId(String(empresa.veiculos[0]?.id || ""));
    setMoedaOverride(null);
    setErroLogin("");
    setModalLoginAberto(false);
    setSenha("");
    setModuloAtivo(null);
    setMensagemOperacao("");
  }

  function handleLogout() {
    setSessao(null);
    setMoedaOverride(null);
    setModuloAtivo(null);
    setMensagemOperacao("");
    irParaSecao("topo");
  }

  function atualizarEmpresaAtiva(transformador) {
    if (!empresaAtiva) return;
    setEmpresas((prev) =>
      prev.map((emp) =>
        emp.empresaId === empresaAtiva.empresaId ? transformador(emp) : emp
      )
    );
  }

  function cadastrarVeiculo(e) {
    e.preventDefault();
    if (!empresaAtiva) return;

    const novoId = Math.max(0, ...veiculos.map((v) => Number(v.id || 0))) + 1;
    const novoVeiculo = {
      id: novoId,
      placa: placa.trim().toUpperCase(),
      modelo: modelo.trim(),
      ano: Number(ano) || 2026,
      propulsao,
      status: statusVeiculo,
      kmAtual: Number(kmAtual) || 0,
      proximoKmRevisao: Number(proximoKmRevisao) || 10000,
      valorAquisicao: Number(valorAquisicao) || 0,
      valorResidual: Number(valorResidual) || 0,
      vidaUtilAnos: 5,
      dataAquisicao: "2026-12-25"
    };

    atualizarEmpresaAtiva((emp) => ({
      ...emp,
      veiculos: [...emp.veiculos, novoVeiculo]
    }));

    setVeiculoAbastId(String(novoId));
    setVeiculoManutId(String(novoId));
    setPlaca("");
    setModelo("");
    setMensagemOperacao(`Veículo ${novoVeiculo.placa} cadastrado na Empresa #${empresaAtiva.empresaId}.`);
    setModuloAtivo("frota");
  }

  function registrarAbastecimento(e) {
    e.preventDefault();
    if (!empresaAtiva) return;

    const unidade = tipoAbast === "ELETRICA" ? "kWh" : "L";
    const novoRegistro = {
      id: Math.max(0, ...abastecimentos.map((a) => Number(a.id || 0))) + 1,
      veiculoId: Number(veiculoAbastId || veiculos[0]?.id || 0),
      tipo: tipoAbast,
      quantidade: Number(quantidadeAbast) || 0,
      unidade,
      valorTotal: Number(valorAbast) || 0,
      data: dataAbast
    };

    atualizarEmpresaAtiva((emp) => ({
      ...emp,
      abastecimentos: [novoRegistro, ...emp.abastecimentos]
    }));

    setQuantidadeAbast("");
    setValorAbast("");
    setMensagemOperacao(`Abastecimento/recarga (${novoRegistro.quantidade} ${unidade}) registrado.`);
    setModuloAtivo("relatorios");
  }

  function registrarManutencao(e) {
    e.preventDefault();
    if (!empresaAtiva) return;

    const alvoId = Number(veiculoManutId || veiculos[0]?.id || 0);
    const novaManut = {
      id: Math.max(0, ...manutencoes.map((m) => Number(m.id || 0))) + 1,
      veiculoId: alvoId,
      categoria: categoriaManut,
      descricao: descricaoManut.trim(),
      valorPecas: Number(valorPecas) || 0,
      valorMaoObra: Number(valorMaoObra) || 0,
      data: dataManut
    };

    atualizarEmpresaAtiva((emp) => ({
      ...emp,
      manutencoes: [novaManut, ...emp.manutencoes],
      veiculos: emp.veiculos.map((v) =>
        v.id === alvoId ? { ...v, status: "EM_MANUTENCAO" } : v
      )
    }));

    setDescricaoManut("");
    setValorPecas("");
    setValorMaoObra("");
    setMensagemOperacao(`Manutenção registrada e veículo #${alvoId} marcado como EM MANUTENÇÃO.`);
    setModuloAtivo("frota");
  }

  function exportarCsv() {
    if (!empresaAtiva) {
      setModalLoginAberto(true);
      return;
    }
    const linhas = [
      "secao;empresa_id;empresa;moeda;id;descricao;valor",
      ...veiculos.map(
        (v) =>
          `VEICULO;${empresaAtiva.empresaId};${empresaAtiva.nomeEmpresa};${moeda};${v.id};${v.placa} - ${v.modelo};${v.status}`
      ),
      ...abastecimentos.map(
        (a) =>
          `ABASTECIMENTO;${empresaAtiva.empresaId};${empresaAtiva.nomeEmpresa};${moeda};${a.id};${a.tipo} (${a.quantidade} ${a.unidade});${Number(a.valorTotal).toFixed(2)}`
      ),
      ...manutencoes.map(
        (m) =>
          `MANUTENCAO;${empresaAtiva.empresaId};${empresaAtiva.nomeEmpresa};${moeda};${m.id};${m.categoria} - ${m.descricao};${(
            Number(m.valorPecas) + Number(m.valorMaoObra)
          ).toFixed(2)}`
      )
    ];
    const blob = new Blob([linhas.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `relatorio_frota_empresa_${empresaAtiva.empresaId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const inputStyle = {
    padding: 10,
    borderRadius: 8,
    border: "1px solid #cbd5e1",
    background: "#fff"
  };

  return (
    <>
      <header id="topo">
        <div className="logo">
          <div className="logo-icon">M</div>
          MARGATTO&apos;S<span>FROTAS</span>
        </div>

        <nav>
          <button className="active" onClick={() => { setSessao(null); irParaSecao("topo"); }}>
            Início
          </button>
          <button onClick={() => irParaSecao("quem-somos")}>
            Quem somos
          </button>
          <button onClick={() => irParaSecao("contato")}>
            Contato
          </button>
        </nav>

        <div className="header-actions">
          {empresaAtiva ? (
            <>
              <span className="tenant-badge">
                {empresaAtiva.nomeEmpresa} (#{empresaAtiva.empresaId})
              </span>
              <button
                className="btn-nav-link"
                onClick={() => setMoedaOverride((m) => (m === "EUR" ? "BRL" : "EUR"))}
              >
                {moeda}
              </button>
              <button className="btn-outline-sm" onClick={handleLogout}>
                Sair
              </button>
            </>
          ) : (
            <>
              <button
                className="btn-nav-link"
                onClick={() => {
                  setErroLogin("");
                  setModalLoginAberto(true);
                }}
              >
                Login
              </button>
              <button
                className="btn-outline-sm"
                onClick={() => {
                  setDemoEnviado(false);
                  setModalDemoAberto(true);
                }}
              >
                Solicitar demonstração
              </button>
            </>
          )}
        </div>
      </header>

      <main>
        {!empresaAtiva ? (
          <>
            <section className="hero">
              <div className="hero-content">
                <h1>Gestão e Manutenção de Veículos</h1>
                <p>
                  Plataforma multi-tenant para controle preventivo, abastecimento (litros e kWh),
                  depreciação contábil e relatórios exclusivos por empresa.
                </p>
                <div className="hero-buttons">
                  <button
                    className="btn-primary"
                    onClick={() => {
                      setErroLogin("");
                      setModalLoginAberto(true);
                    }}
                  >
                    Login da Empresa
                  </button>
                  <button
                    className="btn-secondary"
                    onClick={() => {
                      setDemoEnviado(false);
                      setModalDemoAberto(true);
                    }}
                  >
                    Solicitar demonstração
                  </button>
                </div>
              </div>
              <div className="hero-visual">
                <img src="/oficina-hero.jpg" alt="Central de controle e oficina de gestão de frotas" />
              </div>
            </section>

            <section id="quem-somos" className="metrics-grid">
              <div className="metric-card">
                <h3>Gestão de Frota</h3>
                <div className="muted">Placas, status operacional, KM e alertas de revisão preventiva.</div>
              </div>
              <div className="metric-card">
                <h3>Combustão e Elétricos</h3>
                <div className="muted">Consumo em litros e recargas em kWh com comparativo de custo.</div>
              </div>
              <div className="metric-card">
                <h3>Depreciação Contábil</h3>
                <div className="muted">Cálculo linear, valor residual e VCL pronto para auditoria.</div>
              </div>
              <div className="metric-card">
                <h3>Acesso Isolado</h3>
                <div className="muted">Cada empresa vê apenas os próprios veículos e relatórios.</div>
              </div>
            </section>

            <section className="dashboard-showcase">
              <div className="dashboard-showcase-header">
                <h2>Conheça o Painel Inteligente na Prática</h2>
                <span className="demo-badge">Prévia Demonstrativa • Dados Fictícios</span>
              </div>
              <PainelDashboardVisual
                modoDemo={true}
                menuAtivo={menuDashDemo}
                onSelectMenu={setMenuDashDemo}
              />
            </section>
          </>
        ) : (
          <>
            <section className="panel" style={{ marginBottom: 20 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 12,
                  marginBottom: 16
                }}
              >
                <div>
                  <h2 style={{ marginBottom: 4 }}>
                    Operação — {empresaAtiva.nomeEmpresa} (#{empresaAtiva.empresaId})
                  </h2>
                  <div className="muted">Clique em um botão abaixo para abrir o módulo desejado.</div>
                </div>

                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button
                    className={moduloAtivo === "cadastro" ? "btn-primary" : "btn-secondary"}
                    onClick={() => alternarModulo("cadastro")}
                  >
                    Cadastrar Veículos
                  </button>
                  <button
                    className={moduloAtivo === "abastecimento" ? "btn-primary" : "btn-secondary"}
                    onClick={() => alternarModulo("abastecimento")}
                  >
                    Abastecimento
                  </button>
                  <button
                    className={moduloAtivo === "manutencao" ? "btn-primary" : "btn-secondary"}
                    onClick={() => alternarModulo("manutencao")}
                  >
                    Manutenção
                  </button>
                  <button
                    className={moduloAtivo === "frota" ? "btn-primary" : "btn-secondary"}
                    onClick={() => alternarModulo("frota")}
                  >
                    Frota
                  </button>
                  <button
                    className={moduloAtivo === "depreciacao" ? "btn-primary" : "btn-secondary"}
                    onClick={() => alternarModulo("depreciacao")}
                  >
                    Depreciação
                  </button>
                  <button
                    className={moduloAtivo === "relatorios" ? "btn-primary" : "btn-secondary"}
                    onClick={() => alternarModulo("relatorios")}
                  >
                    Relatórios
                  </button>
                  {moduloAtivo && (
                    <button className="btn-outline-sm" onClick={() => setModuloAtivo(null)}>
                      Fechar
                    </button>
                  )}
                </div>
              </div>

              {mensagemOperacao && (
                <div
                  style={{
                    background: "#ecfdf5",
                    border: "1px solid #a7f3d0",
                    color: "#065f46",
                    padding: "10px 14px",
                    borderRadius: 10,
                    marginBottom: 16,
                    fontSize: "0.9rem",
                    fontWeight: 500
                  }}
                >
                  {mensagemOperacao}
                </div>
              )}

              {!moduloAtivo && (
                <div className="metrics-grid">
                  <div className="metric-card">
                    <h3>Revisões em dia</h3>
                    <div className="big-value">{totais.pctRevisado}%</div>
                    <div className="muted">
                      {totais.revisados} de {veiculos.length} veículos
                    </div>
                  </div>
                  <div className="metric-card">
                    <h3>Status da Frota</h3>
                    <div className="big-value">{veiculos.length - totais.emOficina} Ativos</div>
                    <div className="muted">{totais.emOficina} em manutenção</div>
                  </div>
                  <div className="metric-card">
                    <h3>Combustível / Energia</h3>
                    <div className="big-value">{formatarMoeda(totais.custoCombustivel, moeda)}</div>
                    <div className="muted">{abastecimentos.length} registros</div>
                  </div>
                  <div className="metric-card">
                    <h3>Custo de Manutenção</h3>
                    <div className="big-value">{formatarMoeda(totais.custoManutencao, moeda)}</div>
                    <div className="muted">Peças + mão de obra</div>
                  </div>
                </div>
              )}

              {moduloAtivo === "cadastro" && (
                <form
                  onSubmit={cadastrarVeiculo}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                    gap: 12
                  }}
                >
                  <input placeholder="Placa (ex.: XYZ-9A87)" value={placa} onChange={(e) => setPlaca(e.target.value)} required style={inputStyle} />
                  <input placeholder="Modelo (ex.: Fiat Strada)" value={modelo} onChange={(e) => setModelo(e.target.value)} required style={inputStyle} />
                  <input type="number" placeholder="Ano" value={ano} onChange={(e) => setAno(e.target.value)} required style={inputStyle} />
                  <select value={propulsao} onChange={(e) => setPropulsao(e.target.value)} style={inputStyle}>
                    <option value="COMBUSTAO">COMBUSTAO</option>
                    <option value="ELETRICO">ELETRICO</option>
                  </select>
                  <select value={statusVeiculo} onChange={(e) => setStatusVeiculo(e.target.value)} style={inputStyle}>
                    <option value="REVISADO">REVISADO</option>
                    <option value="PRONTO">PRONTO</option>
                    <option value="EM_MANUTENCAO">EM_MANUTENCAO</option>
                  </select>
                  <input type="number" placeholder="KM Atual" value={kmAtual} onChange={(e) => setKmAtual(e.target.value)} required style={inputStyle} />
                  <input type="number" placeholder="Próx. Revisão (KM)" value={proximoKmRevisao} onChange={(e) => setProximoKmRevisao(e.target.value)} required style={inputStyle} />
                  <input type="number" placeholder="Valor Aquisição" value={valorAquisicao} onChange={(e) => setValorAquisicao(e.target.value)} required style={inputStyle} />
                  <input type="number" placeholder="Valor Residual" value={valorResidual} onChange={(e) => setValorResidual(e.target.value)} required style={inputStyle} />
                  <button type="submit" className="btn-primary">Salvar Veículo</button>
                </form>
              )}

              {moduloAtivo === "abastecimento" && (
                <form
                  onSubmit={registrarAbastecimento}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                    gap: 12
                  }}
                >
                  <select value={veiculoAbastId} onChange={(e) => setVeiculoAbastId(e.target.value)} style={inputStyle}>
                    {veiculos.map((v) => (
                      <option key={v.id} value={v.id}>{v.placa} — {v.modelo}</option>
                    ))}
                  </select>
                  <select value={tipoAbast} onChange={(e) => setTipoAbast(e.target.value)} style={inputStyle}>
                    <option value="GASOLINA">GASOLINA (L)</option>
                    <option value="DIESEL">DIESEL (L)</option>
                    <option value="ELETRICA">ELETRICA (kWh)</option>
                  </select>
                  <input type="number" step="0.1" placeholder="Quantidade (L ou kWh)" value={quantidadeAbast} onChange={(e) => setQuantidadeAbast(e.target.value)} required style={inputStyle} />
                  <input type="number" step="0.01" placeholder="Valor Total" value={valorAbast} onChange={(e) => setValorAbast(e.target.value)} required style={inputStyle} />
                  <input type="date" value={dataAbast} onChange={(e) => setDataAbast(e.target.value)} required style={inputStyle} />
                  <button type="submit" className="btn-primary">Registrar Abastecimento</button>
                </form>
              )}

              {moduloAtivo === "manutencao" && (
                <form
                  onSubmit={registrarManutencao}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                    gap: 12
                  }}
                >
                  <select value={veiculoManutId} onChange={(e) => setVeiculoManutId(e.target.value)} style={inputStyle}>
                    {veiculos.map((v) => (
                      <option key={v.id} value={v.id}>{v.placa} — {v.modelo}</option>
                    ))}
                  </select>
                  <select value={categoriaManut} onChange={(e) => setCategoriaManut(e.target.value)} style={inputStyle}>
                    <option value="PECAS">PECAS</option>
                    <option value="BATERIA">BATERIA</option>
                    <option value="REVISAO">REVISAO</option>
                  </select>
                  <input placeholder="Descrição do serviço" value={descricaoManut} onChange={(e) => setDescricaoManut(e.target.value)} required style={inputStyle} />
                  <input type="number" step="0.01" placeholder="Valor Peças" value={valorPecas} onChange={(e) => setValorPecas(e.target.value)} required style={inputStyle} />
                  <input type="number" step="0.01" placeholder="Valor Mão de Obra" value={valorMaoObra} onChange={(e) => setValorMaoObra(e.target.value)} required style={inputStyle} />
                  <input type="date" value={dataManut} onChange={(e) => setDataManut(e.target.value)} required style={inputStyle} />
                  <button type="submit" className="btn-primary">Registrar Manutenção</button>
                </form>
              )}

              {moduloAtivo === "frota" && (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Placa</th>
                        <th>Modelo</th>
                        <th>Propulsão</th>
                        <th>KM Atual</th>
                        <th>Próx. Revisão</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {veiculos.map((v) => (
                        <tr key={v.id}>
                          <td>#{v.id}</td>
                          <td>{v.placa}</td>
                          <td>{v.modelo}</td>
                          <td>{v.propulsao}</td>
                          <td>{Number(v.kmAtual).toLocaleString("pt-BR")} km</td>
                          <td>{Number(v.proximoKmRevisao).toLocaleString("pt-BR")} km</td>
                          <td>
                            <span className={`status-pill status-${v.status}`}>
                              {v.status.replace("_", " ")}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {moduloAtivo === "depreciacao" && (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Veículo</th>
                        <th>Aquisição</th>
                        <th>Residual</th>
                        <th>Dep. Anual</th>
                        <th>Dep. Mensal</th>
                        <th>Acumulada</th>
                        <th>VCL</th>
                      </tr>
                    </thead>
                    <tbody>
                      {veiculos.map((v) => {
                        const d = calcularDepreciacao(v);
                        return (
                          <tr key={v.id}>
                            <td>{v.placa} — {v.modelo}</td>
                            <td>{formatarMoeda(v.valorAquisicao, moeda)}</td>
                            <td>{formatarMoeda(v.valorResidual, moeda)}</td>
                            <td>{formatarMoeda(d.depAnual, moeda)}</td>
                            <td>{formatarMoeda(d.depMensal, moeda)}</td>
                            <td>{formatarMoeda(d.acumulada, moeda)}</td>
                            <td><strong>{formatarMoeda(d.vcl, moeda)}</strong></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {moduloAtivo === "relatorios" && (
                <>
                  <button className="btn-primary" onClick={exportarCsv} style={{ marginBottom: 16 }}>
                    Exportar CSV da Empresa #{empresaAtiva.empresaId} ({moeda})
                  </button>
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
                        {abastecimentos.map((a) => (
                          <tr key={a.id}>
                            <td>{a.data}</td>
                            <td>{a.tipo}</td>
                            <td>{a.quantidade} {a.unidade}</td>
                            <td>{formatarMoeda(a.valorTotal, moeda)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </section>

            <section className="dashboard-showcase">
              <div className="dashboard-showcase-header">
                <h2>Dashboard Oficial — {empresaAtiva.nomeEmpresa} (#{empresaAtiva.empresaId})</h2>
                <span className="demo-badge">Área Autenticada</span>
              </div>
              <PainelDashboardVisual
                modoDemo={false}
                menuAtivo={menuDashPrivado}
                onSelectMenu={setMenuDashPrivado}
                veiculos={veiculos}
                moeda={moeda}
              />
            </section>
          </>
        )}
      </main>

      <footer id="contato" className="site-footer">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="logo">
              <div className="logo-icon">M</div>
              MARGATTO&apos;S<span>FROTAS</span>
            </div>
            <p>
              <strong>MARGATTO CONSULTORIA E ASSESSORIA EMPRESARIAL LTDA</strong>
              <br />
              Rua Frei Martinho Benet, 359 — Quinta da Boa Esperança
              <br />
              CEP 38017-320 — Uberaba/MG
              <br />
              Fone: (34) 99769-XXXX • E-mail: pedromargatto@gmail.com
            </p>
            <div className="footer-social">
              <a className="social-btn" href={LINKS_SOCIAIS.facebook} rel="noreferrer">Facebook</a>
              <a className="social-btn" href={LINKS_SOCIAIS.instagram} rel="noreferrer">Instagram</a>
              <a className="social-btn" href={LINKS_SOCIAIS.linkedin} rel="noreferrer">LinkedIn</a>
              <a className="social-btn" href={LINKS_SOCIAIS.youtube} rel="noreferrer">YouTube</a>
            </div>
          </div>

          <div className="footer-col">
            <h4>Produto</h4>
            <ul>
              {LINKS_RODAPE.produto.map((item) => (
                <li key={item}><a href="#produto" onClick={(e) => e.preventDefault()}>{item}</a></li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h4>Empresa</h4>
            <ul>
              {LINKS_RODAPE.empresa.map((item) => (
                <li key={item}><a href="#empresa" onClick={(e) => e.preventDefault()}>{item}</a></li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h4>Recursos</h4>
            <ul>
              {LINKS_RODAPE.recursos.map((item) => (
                <li key={item}><a href="#recursos" onClick={(e) => e.preventDefault()}>{item}</a></li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h4>Legal</h4>
            <ul>
              {LINKS_RODAPE.legal.map((item) => (
                <li key={item}><a href="#legal" onClick={(e) => e.preventDefault()}>{item}</a></li>
              ))}
              <li>
                <a
                  href="/docs/Codigo_de_Etica_e_Integridade_Margattos.docx"
                  target="_blank"
                  rel="noreferrer"
                >
                  Código de Ética e Integridade
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 Margatto Consultoria e Assessoria Empresarial Ltda — Uberaba/MG</span>
          <span>Plataforma Multi-Tenant</span>
        </div>
      </footer>

      {modalLoginAberto && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(13, 27, 42, 0.65)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            zIndex: 200
          }}
        >
          <div className="panel" style={{ maxWidth: 420, width: "100%", marginTop: 0 }}>
            <h2>Login da Empresa</h2>
            <p className="muted" style={{ marginBottom: 16 }}>
              Acesse apenas os dados e relatórios vinculados à sua empresa.
            </p>
            <form onSubmit={handleLogin} style={{ display: "grid", gap: 12 }}>
              <input type="email" placeholder="E-mail corporativo" value={email} onChange={(e) => setEmail(e.target.value)} required style={inputStyle} />
              <input type="password" placeholder="Senha" value={senha} onChange={(e) => setSenha(e.target.value)} required style={inputStyle} />
              {erroLogin && <div style={{ color: "#b91c1c", fontSize: "0.85rem" }}>{erroLogin}</div>}
              <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                <button type="button" className="btn-secondary" onClick={() => setModalLoginAberto(false)}>Cancelar</button>
                <button type="submit" className="btn-primary">Entrar</button>
              </div>
            </form>
            <div className="muted" style={{ marginTop: 14 }}>
              Demo #10: <code>pedromargatto@gmail.com</code> / <code>25011977@</code>
              <br />
              Demo #20: <code>operacao@atlantico.pt</code> / <code>frota456</code>
            </div>
          </div>
        </div>
      )}

      {modalDemoAberto && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(13, 27, 42, 0.65)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            zIndex: 200
          }}
        >
          <div className="panel" style={{ maxWidth: 440, width: "100%", marginTop: 0 }}>
            <h2>Solicitar demonstração</h2>
            <p className="muted" style={{ marginBottom: 16 }}>
              Deixe os dados da sua empresa para agendar uma apresentação da plataforma.
            </p>
            {demoEnviado ? (
              <div style={{ display: "grid", gap: 14 }}>
                <div className="muted">
                  Solicitação registrada para <strong>{demoEmpresa || "sua empresa"}</strong>.
                </div>
                <button className="btn-primary" onClick={() => setModalDemoAberto(false)}>Fechar</button>
              </div>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); setDemoEnviado(true); }} style={{ display: "grid", gap: 12 }}>
                <input placeholder="Nome da empresa" value={demoEmpresa} onChange={(e) => setDemoEmpresa(e.target.value)} required style={inputStyle} />
                <input type="email" placeholder="E-mail corporativo" value={demoEmail} onChange={(e) => setDemoEmail(e.target.value)} required style={inputStyle} />
                <input type="number" placeholder="Quantidade aproximada de veículos" value={demoFrota} onChange={(e) => setDemoFrota(e.target.value)} required style={inputStyle} />
                <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                  <button type="button" className="btn-secondary" onClick={() => setModalDemoAberto(false)}>Cancelar</button>
                  <button type="submit" className="btn-primary">Enviar solicitação</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}