import React, { useEffect, useMemo, useState } from "react";
import DashboardExecutivoPanel from "./components/DashboardExecutivoPanel";
import RelatoriosCatalogoPanel from "./components/RelatoriosCatalogoPanel";

const EMPRESAS_PADRAO = [{ id: 10, nome: "Margatto's Transportes (#10)" }];

const STORAGE_KEY_OPERACAO = "margatto_frotas_operacao_v1";

const PERFIS_USUARIO = [
  { id: "executor", label: "Executor / Operador do Sistema" },
  { id: "gerente", label: "Gerente" },
  { id: "diretor", label: "Diretor" },
];

const MOTIVOS_BAIXA = [
  { id: "VENDA", label: "Venda do veículo" },
  { id: "ACIDENTE", label: "Perda total por acidente" },
  { id: "BAIXA_PATRIMONIAL", label: "Baixa patrimonial / Sucata" },
  { id: "DEVOLUCAO", label: "Devolução / Fim de contrato" },
  { id: "OUTRO", label: "Outro" },
];

const CATEGORIAS_CNH = ["B", "C", "D", "E", "AE"];

const CHECKLIST_ITENS = [
  { id: "lataria", label: "Lataria, para-choques e pintura sem avarias" },
  { id: "vidros", label: "Para-brisa, retrovisores e vidros íntegros" },
  { id: "pneus", label: "Pneus e calibragem em conformidade" },
  { id: "iluminacao", label: "Faróis, setas, freio e lanternas funcionando" },
  { id: "fluidos", label: "Níveis de óleo, água e arrefecimento verificados" },
  { id: "mecanica", label: "Freios, direção e embreagem sem ruídos anormais" },
  { id: "limpeza", label: "Cabine/interior limpo e sem resíduos" },
  { id: "documentos", label: "CRLV, cartão de abastecimento e chave reserva conferidos" },
];

const MOTORISTAS_INICIAIS = [
  {
    id: 1,
    empresaId: 10,
    nome: "Carlos Eduardo Mendes",
    cnh: "04128977310",
    modalidadeCnh: "E",
    validadeCnh: "2028-09-15",
    telefone: "(34) 99911-2233",
    ativo: true,
  },
  {
    id: 2,
    empresaId: 10,
    nome: "Roberto Alves Souza",
    cnh: "08834112095",
    modalidadeCnh: "D",
    validadeCnh: "2026-11-30",
    telefone: "(34) 99844-5566",
    ativo: true,
  },
];

const USUARIOS_INICIAIS = [
  {
    id: 1,
    empresaId: 10,
    nome: "Pedro Margatto",
    email: "diretor@margatto.com.br",
    perfil: "diretor",
    ativo: true,
  },
  {
    id: 2,
    empresaId: 10,
    nome: "Coordenação Operacional",
    email: "gerente@margatto.com.br",
    perfil: "gerente",
    ativo: true,
  },
  {
    id: 3,
    empresaId: 10,
    nome: "Operador de Pátio",
    email: "executor@margatto.com.br",
    perfil: "executor",
    ativo: true,
  },
];

const ACOES_OPERACAO = [
  { id: "veiculos", label: "Cadastrar Veículo", relatorio: "R01" },
  { id: "consultar-veiculo", label: "Consultar Veículo", relatorio: "R01" },
  { id: "motoristas", label: "Cadastrar Motorista", relatorio: "R01" },
  { id: "vincular-motorista", label: "Vincular Motorista / Solicitação", relatorio: "R02" },
  { id: "devolucao", label: "Devolução e Vistoria", relatorio: "R08" },
  { id: "combustivel", label: "Abastecimento", relatorio: "R15" },
  { id: "manutencao", label: "Manutenção", relatorio: "R10" },
  { id: "disponibilidade", label: "Frota", relatorio: "R09" },
  { id: "depreciacao", label: "Depreciação", relatorio: "R12" },
  { id: "relatorios", label: "Relatórios", relatorio: "R01" },
];

const MENU_LATERAL = [
  { id: "dashboards", label: "Dashboards", relatorio: "R01", resumo: "Visão executiva consolidada da frota e atalhos R01–R18." },
  { id: "bi", label: "BI Suite", relatorio: "R15", resumo: "Indicadores analíticos de consumo e eficiência por veículo." },
  { id: "veiculos", label: "Veículos", relatorio: "R01", resumo: "Cadastro, consulta e baixa/exclusão de veículos da empresa." },
  { id: "motoristas", label: "Motoristas", relatorio: "R01", resumo: "Cadastro de motoristas, modalidade e validade da CNH." },
  { id: "solicitacoes", label: "Solicitações", relatorio: "R02", resumo: "Vínculo motorista-veículo e solicitações de saída." },
  { id: "devolucao", label: "Devolução / Vistoria", relatorio: "R08", resumo: "KM de saída/retorno, ocorrências e checklist de devolução." },
  { id: "manutencao", label: "Manutenção", relatorio: "R10", resumo: "Combustível, bateria, revisão com mão de obra, seguro, IPVA e taxas." },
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
      categoria: "REVISAO_MAO_DE_OBRA",
      descricao: "Revisão de freios e pneus",
      valorMaoObra: 450.0,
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
  baterias: [],
  encargosVeiculo: [],
  baixasVeiculos: [],
  motoristas: MOTORISTAS_INICIAIS,
  solicitacoesViagem: [
    {
      id: 101,
      empresaId: 10,
      codigo: "SOL-101",
      motoristaId: 1,
      veiculoId: 1,
      destino: "Uberaba -> Belo Horizonte",
      dataSaida: "2026-12-26",
      kmSaida: 99430,
      kmRetorno: null,
      ocorrencias: "",
      checklistSaida: {},
      checklistRetorno: {},
      status: "EM_CURSO",
      dataDevolucao: null,
    },
  ],
};

function criarChecklistVazio() {
  return CHECKLIST_ITENS.reduce((acc, item) => {
    acc[item.id] = false;
    return acc;
  }, {});
}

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
    baterias: Array.isArray(raiz.baterias) ? raiz.baterias : [],
    encargosVeiculo: Array.isArray(raiz.encargosVeiculo) ? raiz.encargosVeiculo : [],
    baixasVeiculos: Array.isArray(raiz.baixasVeiculos) ? raiz.baixasVeiculos : [],
    motoristas:
      Array.isArray(raiz.motoristas) && raiz.motoristas.length > 0
        ? raiz.motoristas
        : MOTORISTAS_INICIAIS,
    solicitacoesViagem: Array.isArray(raiz.solicitacoesViagem)
      ? raiz.solicitacoesViagem
      : FROTA_FALLBACK.solicitacoesViagem,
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

function labelPerfil(perfil) {
  return PERFIS_USUARIO.find((p) => p.id === perfil)?.label || perfil;
}

function labelMotivoBaixa(motivoId) {
  return MOTIVOS_BAIXA.find((m) => m.id === motivoId)?.label || motivoId;
}

function statusCnh(validade) {
  if (!validade) return { texto: "Sem data", vencida: false };
  const hoje = new Date().toISOString().slice(0, 10);
  if (validade < hoje) return { texto: "Vencida", vencida: true };
  return { texto: "Válida", vencida: false };
}

export default function App() {
  const [logado, setLogado] = useState(false);
  const [modalLoginAberto, setModalLoginAberto] = useState(false);
  const [destinoPosLogin, setDestinoPosLogin] = useState({
    modulo: "dashboards",
    aba: "dashboard",
  });
  const [usuarioLogin, setUsuarioLogin] = useState("diretor@margatto.com.br");
  const [senhaLogin, setSenhaLogin] = useState("••••••••");
  const [perfilLogado, setPerfilLogado] = useState("diretor");
  const [erroLogin, setErroLogin] = useState("");

  const [abaDemo, setAbaDemo] = useState("visao");

  const [empresas] = useState(EMPRESAS_PADRAO);
  const [empresaId, setEmpresaId] = useState(EMPRESAS_PADRAO[0].id);
  const [moeda, setMoeda] = useState("BRL");
  const [taxaEur] = useState(0.16);
  const [periodoDashboard, setPeriodoDashboard] = useState("TODOS");
  const [abaAtiva, setAbaAtiva] = useState("dashboard");
  const [moduloAtivo, setModuloAtivo] = useState("dashboards");
  const [veiculoSelecionadoId, setVeiculoSelecionadoId] = useState(1);
  const [relatorioAtivo, setRelatorioAtivo] = useState("R01");
  const [frotaBase, setFrotaBase] = useState(FROTA_FALLBACK);
  const [origemDados, setOrigemDados] = useState("local-fallback");
  const [carregando, setCarregando] = useState(false);
  const [mensagemToast, setMensagemToast] = useState("");

  const [usuarios, setUsuarios] = useState(USUARIOS_INICIAIS);
  const [modalUsuarioAberto, setModalUsuarioAberto] = useState(false);
  const [novoUsuarioNome, setNovoUsuarioNome] = useState("");
  const [novoUsuarioEmail, setNovoUsuarioEmail] = useState("");
  const [novoUsuarioPerfil, setNovoUsuarioPerfil] = useState("executor");

  const [modalCadastroVeiculoAberto, setModalCadastroVeiculoAberto] = useState(false);
  const [novaPlaca, setNovaPlaca] = useState("");
  const [novoModelo, setNovoModelo] = useState("");
  const [novoStatus, setNovoStatus] = useState("Ativo");
  const [novoKmAtual, setNovoKmAtual] = useState("0");
  const [novaRevisaoPendente, setNovaRevisaoPendente] = useState(false);

  const [modalMotoristaAberto, setModalMotoristaAberto] = useState(false);
  const [nomeMotorista, setNomeMotorista] = useState("");
  const [cnhMotorista, setCnhMotorista] = useState("");
  const [modalidadeCnh, setModalidadeCnh] = useState("D");
  const [validadeCnh, setValidadeCnh] = useState("2028-12-31");
  const [telefoneMotorista, setTelefoneMotorista] = useState("");

  const [modalSolicitacaoAberto, setModalSolicitacaoAberto] = useState(false);
  const [solMotoristaId, setSolMotoristaId] = useState(1);
  const [solVeiculoId, setSolVeiculoId] = useState(1);
  const [solDestino, setSolDestino] = useState("");
  const [solDataSaida, setSolDataSaida] = useState("2026-12-26");
  const [solKmSaida, setSolKmSaida] = useState("99430");

  const [solicitacaoDevolucaoId, setSolicitacaoDevolucaoId] = useState(101);
  const [vistoriaMotoristaId, setVistoriaMotoristaId] = useState(1);
  const [vistoriaVeiculoId, setVistoriaVeiculoId] = useState(1);
  const [kmSaidaForm, setKmSaidaForm] = useState("");
  const [kmRetornoForm, setKmRetornoForm] = useState("");
  const [ocorrenciasForm, setOcorrenciasForm] = useState("");
  const [checklistSaidaForm, setChecklistSaidaForm] = useState(criarChecklistVazio);
  const [checklistRetornoForm, setChecklistRetornoForm] = useState(criarChecklistVazio);

  const [veiculoParaBaixa, setVeiculoParaBaixa] = useState(null);
  const [motivoBaixa, setMotivoBaixa] = useState("VENDA");
  const [dataBaixa, setDataBaixa] = useState("2026-12-26");
  const [observacaoBaixa, setObservacaoBaixa] = useState("");

  const [abaManutencao, setAbaManutencao] = useState("lancamentos");
  const [buscaVeiculoManutencao, setBuscaVeiculoManutencao] = useState("");
  const [veiculosMarcadosIds, setVeiculosMarcadosIds] = useState([1]);
  const [abaLancamentoManutencao, setAbaLancamentoManutencao] = useState("combustivel");
  const [dataLancamento, setDataLancamento] = useState("2026-12-26");
  const [tipoCombustivel, setTipoCombustivel] = useState("DIESEL");
  const [quantidadeCombustivel, setQuantidadeCombustivel] = useState("100");
  const [valorCombustivel, setValorCombustivel] = useState("610");
  const [marcaBateria, setMarcaBateria] = useState("Moura");
  const [amperagemBateria, setAmperagemBateria] = useState("150Ah");
  const [valorBateria, setValorBateria] = useState("1250");
  const [descricaoRevisao, setDescricaoRevisao] = useState("Revisão completa programada");
  const [valorMaoObra, setValorMaoObra] = useState("650");
  const [valorPecasRevisao, setValorPecasRevisao] = useState("900");
  const [tipoEncargo, setTipoEncargo] = useState("SEGURO");
  const [seguradoraOuOrgao, setSeguradoraOuOrgao] = useState("Porto Seguro");
  const [vencimentoEncargo, setVencimentoEncargo] = useState("2027-06-30");
  const [valorEncargo, setValorEncargo] = useState("4800");

  const podeCadastrarUsuario =
    perfilLogado === "gerente" || perfilLogado === "diretor";

  const notificar = (texto) => {
    setMensagemToast(texto);
    window.clearTimeout(window.__margattoToastTimer);
    window.__margattoToastTimer = window.setTimeout(() => {
      setMensagemToast("");
    }, 3600);
  };

  useEffect(() => {
    let ativo = true;

    async function carregarBase() {
      setCarregando(true);
      let baseInicial = FROTA_FALLBACK;
      let origem = "local-fallback";

      try {
        const res = await fetch("/frota-base.json", { cache: "no-store" });
        if (res.ok) {
          const json = await res.json();
          baseInicial = normalizarBaseFrota(json);
          origem = "frota-base.json";
        }
      } catch {
        baseInicial = FROTA_FALLBACK;
        origem = "local-fallback";
      }

      try {
        const salvo = localStorage.getItem(STORAGE_KEY_OPERACAO);
        if (salvo) {
          const parsed = JSON.parse(salvo);
          if (parsed && typeof parsed === "object") {
            if (parsed.frotaBase) {
              baseInicial = normalizarBaseFrota(parsed.frotaBase);
              origem = `${origem}+local`;
            }
            if (Array.isArray(parsed.usuarios) && parsed.usuarios.length > 0) {
              if (ativo) setUsuarios(parsed.usuarios);
            }
          }
        }
      } catch {
        // Ignora erro de localStorage
      }

      if (!ativo) return;
      setFrotaBase(baseInicial);
      setOrigemDados(origem);
      setCarregando(false);
    }

    carregarBase();
    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_OPERACAO,
        JSON.stringify({ frotaBase, usuarios })
      );
    } catch {
      // Ignora erro de cota
    }
  }, [frotaBase, usuarios]);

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

  const motoristasEmpresa = useMemo(
    () => (frotaBase.motoristas || []).filter((m) => Number(m.empresaId) === Number(empresaId)),
    [frotaBase.motoristas, empresaId]
  );

  const solicitacoesEmpresa = useMemo(
    () =>
      (frotaBase.solicitacoesViagem || []).filter(
        (s) => Number(s.empresaId) === Number(empresaId)
      ),
    [frotaBase.solicitacoesViagem, empresaId]
  );

  const baixasEmpresa = useMemo(
    () => (frotaBase.baixasVeiculos || []).filter((b) => Number(b.empresaId) === Number(empresaId)),
    [frotaBase.baixasVeiculos, empresaId]
  );

  const mapaVeiculos = useMemo(() => {
    const mapa = {};
    veiculosEmpresa.forEach((v) => {
      mapa[Number(v.id)] = v;
    });
    return mapa;
  }, [veiculosEmpresa]);

  const mapaMotoristas = useMemo(() => {
    const mapa = {};
    motoristasEmpresa.forEach((m) => {
      mapa[Number(m.id)] = m;
    });
    return mapa;
  }, [motoristasEmpresa]);

  const veiculosFiltradosBusca = useMemo(() => {
    const termo = buscaVeiculoManutencao.trim().toLowerCase();
    if (!termo) return veiculosEmpresa;
    return veiculosEmpresa.filter(
      (v) =>
        String(v.placa || "").toLowerCase().includes(termo) ||
        String(v.modelo || "").toLowerCase().includes(termo) ||
        String(v.status || "").toLowerCase().includes(termo)
    );
  }, [veiculosEmpresa, buscaVeiculoManutencao]);

  const veiculoSelecionado = useMemo(() => {
    if (veiculoSelecionadoId && mapaVeiculos[Number(veiculoSelecionadoId)]) {
      return mapaVeiculos[Number(veiculoSelecionadoId)];
    }
    return veiculosEmpresa[0] || null;
  }, [veiculoSelecionadoId, mapaVeiculos, veiculosEmpresa]);

  const idsAlvoLancamento = useMemo(() => {
    const validos = veiculosMarcadosIds
      .map(Number)
      .filter((id) => Boolean(mapaVeiculos[id]));
    if (validos.length > 0) return validos;
    return veiculoSelecionado ? [Number(veiculoSelecionado.id)] : [];
  }, [veiculosMarcadosIds, mapaVeiculos, veiculoSelecionado]);

  const alternarMarcacaoVeiculo = (id) => {
    const numId = Number(id);
    setVeiculosMarcadosIds((prev) => {
      const existe = prev.includes(numId);
      const proximo = existe ? prev.filter((item) => item !== numId) : [...prev, numId];
      if (!existe) setVeiculoSelecionadoId(numId);
      return proximo;
    });
  };

  const marcarTodosFiltrados = () => {
    const ids = veiculosFiltradosBusca.map((v) => Number(v.id));
    setVeiculosMarcadosIds((prev) => Array.from(new Set([...prev, ...ids])));
    if (ids.length > 0) setVeiculoSelecionadoId(ids[0]);
  };

  const limparMarcacaoVeiculos = () => {
    setVeiculosMarcadosIds([]);
  };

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

  const bateriasFiltradas = useMemo(
    () => filtrarPorVeiculo(frotaBase.baterias || []),
    [frotaBase.baterias, empresaId, veiculoSelecionadoId]
  );

  const encargosFiltrados = useMemo(
    () => filtrarPorVeiculo(frotaBase.encargosVeiculo || []),
    [frotaBase.encargosVeiculo, empresaId, veiculoSelecionadoId]
  );

  const usuariosEmpresa = useMemo(
    () => usuarios.filter((u) => Number(u.empresaId) === Number(empresaId)),
    [usuarios, empresaId]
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
    notificar(`Sessão iniciada como ${labelPerfil(perfilLogado)}.`);
  };

  const sairParaHome = () => {
    setLogado(false);
    setModalLoginAberto(false);
    setModalUsuarioAberto(false);
    setModalCadastroVeiculoAberto(false);
    setModalMotoristaAberto(false);
    setModalSolicitacaoAberto(false);
    setVeiculoParaBaixa(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const abrirCadastroUsuario = () => {
    if (!podeCadastrarUsuario) {
      notificar("Apenas Gerente e Diretor podem cadastrar usuários.");
      return;
    }
    setNovoUsuarioNome("");
    setNovoUsuarioEmail("");
    setNovoUsuarioPerfil("executor");
    setModalUsuarioAberto(true);
  };

  const salvarNovoUsuario = (e) => {
    e.preventDefault();
    if (!podeCadastrarUsuario) return;
    if (!novoUsuarioNome.trim() || !novoUsuarioEmail.trim()) {
      notificar("Preencha nome e e-mail do usuário.");
      return;
    }
    const novo = {
      id: Date.now(),
      empresaId,
      nome: novoUsuarioNome.trim(),
      email: novoUsuarioEmail.trim(),
      perfil: novoUsuarioPerfil,
      ativo: true,
    };
    setUsuarios((prev) => [novo, ...prev]);
    setModalUsuarioAberto(false);
    notificar(`Usuário ${novo.nome} (${labelPerfil(novo.perfil)}) cadastrado.`);
  };

  const salvarNovoVeiculo = (e) => {
    e.preventDefault();
    const placaLimpa = novaPlaca.trim().toUpperCase();
    if (!placaLimpa || !novoModelo.trim()) {
      notificar("Informe placa e modelo do veículo.");
      return;
    }
    const novo = {
      id: Date.now(),
      empresaId,
      placa: placaLimpa,
      modelo: novoModelo.trim(),
      status: novoStatus,
      kmAtual: Number(novoKmAtual || 0),
      revisaoPendente: Boolean(novaRevisaoPendente),
    };
    setFrotaBase((prev) => ({
      ...prev,
      veiculos: [...prev.veiculos, novo],
    }));
    setVeiculoSelecionadoId(novo.id);
    setVeiculosMarcadosIds([novo.id]);
    setSolVeiculoId(novo.id);
    setNovaPlaca("");
    setNovoModelo("");
    setNovoKmAtual("0");
    setNovaRevisaoPendente(false);
    setModalCadastroVeiculoAberto(false);
    setModuloAtivo("veiculos");
    setAbaAtiva("dashboard");
    notificar(`Veículo ${novo.placa} — ${novo.modelo} cadastrado.`);
  };

  const salvarNovoMotorista = (e) => {
    e.preventDefault();
    if (!nomeMotorista.trim() || !cnhMotorista.trim() || !validadeCnh) {
      notificar("Preencha nome, CNH e validade da carteira.");
      return;
    }
    const novo = {
      id: Date.now(),
      empresaId,
      nome: nomeMotorista.trim(),
      cnh: cnhMotorista.trim(),
      modalidadeCnh,
      validadeCnh,
      telefone: telefoneMotorista.trim() || "—",
      ativo: true,
    };
    setFrotaBase((prev) => ({
      ...prev,
      motoristas: [novo, ...(prev.motoristas || [])],
    }));
    setSolMotoristaId(novo.id);
    setNomeMotorista("");
    setCnhMotorista("");
    setTelefoneMotorista("");
    setModalMotoristaAberto(false);
    setModuloAtivo("motoristas");
    setAbaAtiva("dashboard");
    notificar(`Motorista ${novo.nome} (CNH ${novo.modalidadeCnh}) cadastrado.`);
  };

  const abrirModalSolicitacao = (veiculoInicialId) => {
    const vId =
      veiculoInicialId ||
      (veiculoSelecionado ? veiculoSelecionado.id : veiculosEmpresa[0]?.id || 1);
    const v = mapaVeiculos[Number(vId)];
    const mId = motoristasEmpresa[0]?.id || 1;
    setSolMotoristaId(mId);
    setSolVeiculoId(vId);
    setSolDestino("");
    setSolDataSaida("2026-12-26");
    setSolKmSaida(String(v?.kmAtual ?? 0));
    setModalSolicitacaoAberto(true);
  };

  const criarSolicitacaoVinculo = (e) => {
    e.preventDefault();
    const vId = Number(solVeiculoId);
    const mId = Number(solMotoristaId);
    const kmSaidaNum = Number(solKmSaida || 0);
    const nova = {
      id: Date.now(),
      empresaId,
      codigo: `SOL-${String(Date.now()).slice(-4)}`,
      motoristaId: mId,
      veiculoId: vId,
      destino: solDestino.trim() || "Rota operacional",
      dataSaida: solDataSaida,
      kmSaida: kmSaidaNum,
      kmRetorno: null,
      ocorrencias: "",
      checklistSaida: criarChecklistVazio(),
      checklistRetorno: criarChecklistVazio(),
      status: "EM_CURSO",
      dataDevolucao: null,
    };

    setFrotaBase((prev) => ({
      ...prev,
      solicitacoesViagem: [nova, ...(prev.solicitacoesViagem || [])],
      veiculos: prev.veiculos.map((v) =>
        Number(v.id) === vId
          ? { ...v, status: "Em rota", kmAtual: Math.max(Number(v.kmAtual || 0), kmSaidaNum) }
          : v
      ),
    }));

    setSolicitacaoDevolucaoId(nova.id);
    setVistoriaMotoristaId(mId);
    setVistoriaVeiculoId(vId);
    setKmSaidaForm(String(nova.kmSaida));
    setKmRetornoForm("");
    setOcorrenciasForm("");
    setChecklistSaidaForm(criarChecklistVazio());
    setChecklistRetornoForm(criarChecklistVazio());
    setModalSolicitacaoAberto(false);
    setModuloAtivo("devolucao");
    setAbaAtiva("dashboard");
    notificar(`Solicitação ${nova.codigo} gerada para ${nomeDoVeiculo(vId)}.`);
  };

  const abrirDevolucaoSolicitacao = (sol) => {
    if (!sol) return;
    setSolicitacaoDevolucaoId(sol.id);
    setVistoriaMotoristaId(Number(sol.motoristaId || motoristasEmpresa[0]?.id || 1));
    setVistoriaVeiculoId(Number(sol.veiculoId || veiculosEmpresa[0]?.id || 1));
    setKmSaidaForm(sol.kmSaida != null ? String(sol.kmSaida) : "");
    setKmRetornoForm(sol.kmRetorno != null ? String(sol.kmRetorno) : "");
    setOcorrenciasForm(sol.ocorrencias || "");
    setChecklistSaidaForm({ ...criarChecklistVazio(), ...(sol.checklistSaida || {}) });
    setChecklistRetornoForm({ ...criarChecklistVazio(), ...(sol.checklistRetorno || {}) });
    setModuloAtivo("devolucao");
    setAbaAtiva("dashboard");
  };

  const confirmarDevolucaoEVistoria = (e) => {
    e.preventDefault();
    const solAlvo = solicitacoesEmpresa.find(
      (s) => Number(s.id) === Number(solicitacaoDevolucaoId)
    );
    const vId = Number(vistoriaVeiculoId || solAlvo?.veiculoId || 0);
    const mId = Number(vistoriaMotoristaId || solAlvo?.motoristaId || 0);
    const saidaNum = Number(kmSaidaForm || 0);
    const retornoNum = Number(kmRetornoForm || 0);

    if (kmRetornoForm !== "" && retornoNum < saidaNum) {
      notificar("O KM de retorno não pode ser menor que o KM de saída.");
      return;
    }

    const hoje = new Date().toISOString().slice(0, 10);

    setFrotaBase((prev) => {
      const listaAtual = prev.solicitacoesViagem || [];
      const existe = solAlvo && listaAtual.some((s) => Number(s.id) === Number(solAlvo.id));
      const atualizada = {
        id: solAlvo?.id || Date.now(),
        empresaId,
        codigo: solAlvo?.codigo || `SOL-${String(Date.now()).slice(-4)}`,
        motoristaId: mId,
        veiculoId: vId,
        destino: solAlvo?.destino || "Vistoria e devolução",
        dataSaida: solAlvo?.dataSaida || hoje,
        kmSaida: saidaNum,
        kmRetorno: kmRetornoForm === "" ? null : retornoNum,
        ocorrencias: ocorrenciasForm.trim(),
        checklistSaida: { ...checklistSaidaForm },
        checklistRetorno: { ...checklistRetornoForm },
        status: "DEVOLVIDA",
        dataDevolucao: hoje,
      };

      const proximasSolicitacoes = existe
        ? listaAtual.map((s) => (Number(s.id) === Number(solAlvo.id) ? atualizada : s))
        : [atualizada, ...listaAtual];

      return {
        ...prev,
        solicitacoesViagem: proximasSolicitacoes,
        veiculos: prev.veiculos.map((v) =>
          Number(v.id) === vId
            ? {
                ...v,
                kmAtual: kmRetornoForm === "" ? v.kmAtual : retornoNum,
                status: "Ativo",
              }
            : v
        ),
      };
    });

    notificar("Devolução e vistoria (saída/retorno) registradas.");
  };

  const abrirModalBaixaVeiculo = (veiculo) => {
    if (!veiculo) return;
    setVeiculoParaBaixa(veiculo);
    setMotivoBaixa("VENDA");
    setDataBaixa("2026-12-26");
    setObservacaoBaixa("");
  };

  const confirmarBaixaVeiculo = (e) => {
    e.preventDefault();
    if (!veiculoParaBaixa) return;
    const idAlvo = Number(veiculoParaBaixa.id);
    const registroBaixa = {
      id: Date.now(),
      empresaId: veiculoParaBaixa.empresaId,
      veiculoId: idAlvo,
      placa: veiculoParaBaixa.placa,
      modelo: veiculoParaBaixa.modelo,
      kmFinal: Number(veiculoParaBaixa.kmAtual || 0),
      motivo: motivoBaixa,
      data: dataBaixa,
      observacao: observacaoBaixa.trim(),
      responsavel: labelPerfil(perfilLogado),
    };

    const restantes = frotaBase.veiculos.filter((v) => Number(v.id) !== idAlvo);
    setFrotaBase((prev) => ({
      ...prev,
      veiculos: restantes,
      baixasVeiculos: [registroBaixa, ...(prev.baixasVeiculos || [])],
    }));

    setVeiculosMarcadosIds((prev) => prev.filter((id) => Number(id) !== idAlvo));
    if (Number(veiculoSelecionadoId) === idAlvo) {
      const proximo = restantes.find((v) => Number(v.empresaId) === Number(empresaId));
      setVeiculoSelecionadoId(proximo ? proximo.id : null);
    }

    setVeiculoParaBaixa(null);
    notificar(
      `Veículo ${registroBaixa.placa} excluído (${labelMotivoBaixa(registroBaixa.motivo)}).`
    );
  };

  const handleAbrirRelatorioDoDashboard = (codigo) => {
    setRelatorioAtivo(codigo || "R01");
    setAbaAtiva("relatorios");
  };

  const handleAcaoOperacao = (acao, event) => {
    event?.currentTarget?.blur?.();
    if (acao.id === "veiculos") {
      setModalCadastroVeiculoAberto(true);
      return;
    }
    if (acao.id === "motoristas") {
      setModalMotoristaAberto(true);
      return;
    }
    if (acao.id === "vincular-motorista") {
      abrirModalSolicitacao(veiculoSelecionado?.id);
      return;
    }
    if (acao.id === "consultar-veiculo") {
      setModuloAtivo("veiculos");
      setAbaAtiva("dashboard");
      return;
    }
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
    if (v) return `${v.placa} — ${v.modelo}`;
    const baixado = baixasEmpresa.find((b) => Number(b.veiculoId) === Number(id));
    if (baixado) return `${baixado.placa} — ${baixado.modelo} (Baixado)`;
    return `Veículo #${id}`;
  };

  const nomeDoMotorista = (id) => {
    const m = mapaMotoristas[Number(id)];
    return m ? `${m.nome} (CNH ${m.modalidadeCnh})` : `Motorista #${id}`;
  };

  const lancarCombustivelVeiculo = (e) => {
    e.preventDefault();
    if (idsAlvoLancamento.length === 0) return;
    const baseTime = Date.now();
    const novos = idsAlvoLancamento.map((veiculoId, idx) => ({
      id: baseTime + idx,
      empresaId,
      veiculoId,
      data: dataLancamento,
      tipo: tipoCombustivel,
      quantidade: Number(quantidadeCombustivel || 0),
      valorTotal: Number(valorCombustivel || 0),
    }));
    setFrotaBase((prev) => ({
      ...prev,
      abastecimentos: [...novos, ...prev.abastecimentos],
    }));
    notificar(`Combustível lançado para ${novos.length} veículo(s).`);
  };

  const lancarBateriaVeiculo = (e) => {
    e.preventDefault();
    if (idsAlvoLancamento.length === 0) return;
    const baseTime = Date.now();
    const novos = idsAlvoLancamento.map((veiculoId, idx) => ({
      id: baseTime + idx,
      empresaId,
      veiculoId,
      data: dataLancamento,
      marca: marcaBateria,
      amperagem: amperagemBateria,
      valorTotal: Number(valorBateria || 0),
    }));
    setFrotaBase((prev) => ({
      ...prev,
      baterias: [...novos, ...(prev.baterias || [])],
    }));
    notificar(`Troca de bateria lançada para ${novos.length} veículo(s).`);
  };

  const lancarRevisaoMaoObra = (e) => {
    e.preventDefault();
    if (idsAlvoLancamento.length === 0) return;
    const maoObra = Number(valorMaoObra || 0);
    const pecas = Number(valorPecasRevisao || 0);
    const baseTime = Date.now();
    const novos = idsAlvoLancamento.map((veiculoId, idx) => ({
      id: baseTime + idx,
      empresaId,
      veiculoId,
      data: dataLancamento,
      categoria: "REVISAO_MAO_DE_OBRA",
      descricao: `${descricaoRevisao} (Mão de obra: ${formatarMoeda(maoObra, moeda, taxaEur)})`,
      valorMaoObra: maoObra,
      valorTotal: maoObra + pecas,
    }));
    setFrotaBase((prev) => ({
      ...prev,
      manutencoes: [...novos, ...prev.manutencoes],
    }));
    notificar(`Revisão com mão de obra lançada para ${novos.length} veículo(s).`);
  };

  const lancarEncargoVeiculo = (e) => {
    e.preventDefault();
    if (idsAlvoLancamento.length === 0) return;
    const baseTime = Date.now();
    const novos = idsAlvoLancamento.map((veiculoId, idx) => ({
      id: baseTime + idx,
      empresaId,
      veiculoId,
      data: dataLancamento,
      tipo: tipoEncargo,
      provedor: seguradoraOuOrgao,
      vencimento: vencimentoEncargo,
      valorTotal: Number(valorEncargo || 0),
    }));
    setFrotaBase((prev) => ({
      ...prev,
      encargosVeiculo: [...novos, ...(prev.encargosVeiculo || [])],
    }));
    notificar(`${tipoEncargo} lançado para ${novos.length} veículo(s).`);
  };

  const renderBarraFiltroVeiculos = () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 14, alignItems: "center" }}>
      <select
        aria-label="Filtrar veículos"
        value={veiculoSelecionadoId || ""}
        onChange={(e) => {
          const val = e.target.value ? Number(e.target.value) : null;
          setVeiculoSelecionadoId(val);
          if (val) setVeiculosMarcadosIds([val]);
        }}
        style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid var(--borda)", minWidth: 260 }}
      >
        <option value="">Todos os veículos ({veiculosEmpresa.length})</option>
        {veiculosEmpresa.map((v) => (
          <option key={v.id} value={v.id}>
            {v.placa} — {v.modelo}
          </option>
        ))}
      </select>
      {veiculoSelecionadoId && (
        <button
          type="button"
          className="btn-secondary"
          onClick={() => setVeiculoSelecionadoId(null)}
        >
          Limpar filtro
        </button>
      )}
    </div>
  );

  const renderPainelMotoristasESolicitacoes = () => (
    <section className="panel" style={{ marginBottom: 18 }}>
      <div className="dash-card-header">
        <div>
          <h2 style={{ margin: 0 }}>Motoristas e Solicitações de Viagem</h2>
          <p className="muted">
            Cadastro com validade e modalidade da CNH, vínculo com veículo e devolução.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setModalMotoristaAberto(true)}
          >
            Cadastrar Motorista
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={() => abrirModalSolicitacao(veiculoSelecionado?.id)}
          >
            Vincular Motorista / Solicitação
          </button>
        </div>
      </div>

      <h3 style={{ color: "var(--azul-marinho)", fontSize: "1rem", marginBottom: 8 }}>
        Motoristas Cadastrados ({motoristasEmpresa.length})
      </h3>
      <div className="table-wrap" style={{ marginBottom: 18 }}>
        <table>
          <thead>
            <tr>
              <th>Nome</th>
              <th>CNH</th>
              <th>Modalidade</th>
              <th>Validade CNH</th>
              <th>Status</th>
              <th>Telefone</th>
            </tr>
          </thead>
          <tbody>
            {motoristasEmpresa.map((m) => {
              const st = statusCnh(m.validadeCnh);
              return (
                <tr key={m.id}>
                  <td><strong>{m.nome}</strong></td>
                  <td>{m.cnh}</td>
                  <td>Categoria {m.modalidadeCnh}</td>
                  <td>{m.validadeCnh}</td>
                  <td>
                    <span
                      className="status-pill"
                      style={{
                        background: st.vencida ? "#fee2e2" : "#dcfce7",
                        color: st.vencida ? "#991b1b" : "#166534",
                      }}
                    >
                      {st.texto}
                    </span>
                  </td>
                  <td>{m.telefone}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h3 style={{ color: "var(--azul-marinho)", fontSize: "1rem", marginBottom: 8 }}>
        Solicitações Vinculadas ({solicitacoesEmpresa.length})
      </h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Solicitação</th>
              <th>Motorista</th>
              <th>Veículo</th>
              <th>KM Saída</th>
              <th>KM Retorno</th>
              <th>Status</th>
              <th>Ação</th>
            </tr>
          </thead>
          <tbody>
            {solicitacoesEmpresa.map((s) => (
              <tr key={s.id}>
                <td><strong>{s.codigo}</strong></td>
                <td>{nomeDoMotorista(s.motoristaId)}</td>
                <td>{nomeDoVeiculo(s.veiculoId)}</td>
                <td>{Number(s.kmSaida || 0).toLocaleString("pt-BR")} km</td>
                <td>
                  {s.kmRetorno != null
                    ? `${Number(s.kmRetorno).toLocaleString("pt-BR")} km`
                    : "Pendente"}
                </td>
                <td>{s.status}</td>
                <td>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => abrirDevolucaoSolicitacao(s)}
                  >
                    Devolução / Vistoria
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );

  const renderPainelDevolucaoEVistoria = () => {
    const solAtual =
      solicitacoesEmpresa.find((s) => Number(s.id) === Number(solicitacaoDevolucaoId)) ||
      null;

    const kmRodados =
      kmRetornoForm !== ""
        ? Math.max(0, Number(kmRetornoForm || 0) - Number(kmSaidaForm || 0))
        : 0;

    return (
      <section className="panel folha-vistoria-print" style={{ marginBottom: 18 }}>
        <div className="dash-card-header">
          <div>
            <h2 style={{ margin: 0 }}>
              Folha de Vistoria e Devolução {solAtual ? `— ${solAtual.codigo}` : ""}
            </h2>
            <p className="muted no-print">
              O motorista preenche motorista, veículo, KM de saída/retorno, ocorrências e marca a vistoria na saída e no retorno.
            </p>
          </div>
          <div className="no-print" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => window.print()}
            >
              Imprimir Folha
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => abrirModalSolicitacao(veiculoSelecionado?.id)}
            >
              Nova Solicitação
            </button>
          </div>
        </div>

        <form onSubmit={confirmarDevolucaoEVistoria}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 12,
              marginBottom: 14,
            }}
          >
            <label style={{ display: "grid", gap: 4, fontSize: "0.88rem", fontWeight: 600 }}>
              Solicitação vinculada
              <select
                value={solAtual ? solAtual.id : ""}
                onChange={(e) => {
                  const id = Number(e.target.value);
                  const escolhida = solicitacoesEmpresa.find((s) => Number(s.id) === id);
                  if (escolhida) abrirDevolucaoSolicitacao(escolhida);
                }}
                style={{ padding: 9, borderRadius: 8, border: "1px solid var(--borda)" }}
              >
                <option value="">Preenchimento avulso</option>
                {solicitacoesEmpresa.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.codigo} ({s.status})
                  </option>
                ))}
              </select>
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.88rem", fontWeight: 600 }}>
              Motorista (quem preenche)
              <select
                required
                value={vistoriaMotoristaId}
                onChange={(e) => setVistoriaMotoristaId(Number(e.target.value))}
                style={{ padding: 9, borderRadius: 8, border: "1px solid var(--borda)" }}
              >
                {motoristasEmpresa.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nome} — CNH {m.modalidadeCnh}
                  </option>
                ))}
              </select>
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.88rem", fontWeight: 600 }}>
              Veículo (quem preenche)
              <select
                required
                value={vistoriaVeiculoId}
                onChange={(e) => setVistoriaVeiculoId(Number(e.target.value))}
                style={{ padding: 9, borderRadius: 8, border: "1px solid var(--borda)" }}
              >
                {veiculosEmpresa.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.placa} — {v.modelo}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: 12,
              marginBottom: 14,
            }}
          >
            <label style={{ display: "grid", gap: 4, fontSize: "0.88rem", fontWeight: 600 }}>
              KM de saída
              <input
                type="number"
                required
                value={kmSaidaForm}
                onChange={(e) => setKmSaidaForm(e.target.value)}
                placeholder="Ex.: 99430"
                style={{ padding: 9, borderRadius: 8, border: "1px solid var(--borda)" }}
              />
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.88rem", fontWeight: 600 }}>
              KM de retorno
              <input
                type="number"
                value={kmRetornoForm}
                onChange={(e) => setKmRetornoForm(e.target.value)}
                placeholder="Ex.: 99850"
                style={{ padding: 9, borderRadius: 8, border: "1px solid var(--borda)" }}
              />
            </label>

            <div className="metric-card" style={{ padding: 12 }}>
              <span className="muted">KM percorridos</span>
              <strong style={{ display: "block", fontSize: "1.2rem", color: "var(--azul-marinho)" }}>
                {kmRodados.toLocaleString("pt-BR")} km
              </strong>
            </div>
          </div>

          <label style={{ display: "grid", gap: 4, fontSize: "0.88rem", fontWeight: 600, marginBottom: 14 }}>
            Ocorrências do trajeto (preenchido pelo motorista)
            <textarea
              rows={3}
              value={ocorrenciasForm}
              onChange={(e) => setOcorrenciasForm(e.target.value)}
              placeholder="Descreva avarias, atrasos, multas, barulhos ou intercorrências do trajeto..."
              style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)", fontFamily: "inherit" }}
            />
          </label>

          <h3 style={{ color: "var(--azul-marinho)", fontSize: "1rem", marginBottom: 8 }}>
            Checklist de Vistoria — 2 Momentos (Saída e Retorno)
          </h3>

          <div className="table-wrap" style={{ marginBottom: 16 }}>
            <table>
              <thead>
                <tr>
                  <th>Item de Vistoria</th>
                  <th style={{ width: 120, textAlign: "center" }}>Saída</th>
                  <th style={{ width: 120, textAlign: "center" }}>Retorno</th>
                </tr>
              </thead>
              <tbody>
                {CHECKLIST_ITENS.map((item) => (
                  <tr key={item.id}>
                    <td>{item.label}</td>
                    <td style={{ textAlign: "center" }}>
                      <input
                        type="checkbox"
                        aria-label={`${item.label} - Saída`}
                        checked={Boolean(checklistSaidaForm[item.id])}
                        onChange={(e) =>
                          setChecklistSaidaForm((prev) => ({
                            ...prev,
                            [item.id]: e.target.checked,
                          }))
                        }
                      />
                    </td>
                    <td style={{ textAlign: "center" }}>
                      <input
                        type="checkbox"
                        aria-label={`${item.label} - Retorno`}
                        checked={Boolean(checklistRetornoForm[item.id])}
                        onChange={(e) =>
                          setChecklistRetornoForm((prev) => ({
                            ...prev,
                            [item.id]: e.target.checked,
                          }))
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button type="submit" className="btn-primary">
              Confirmar Devolução e Vistoria
            </button>
          </div>
        </form>
      </section>
    );
  };

  const renderPainelManutencaoCompleto = () => {
    const alvo = veiculoSelecionado || veiculosEmpresa[0];
    const resumoSelecao =
      idsAlvoLancamento.length > 1
        ? `${idsAlvoLancamento.length} veículos marcados para lançamento`
        : alvo
          ? `${alvo.placa} — ${alvo.modelo}`
          : "Nenhum veículo";

    return (
      <section className="panel" style={{ marginBottom: 18 }}>
        <div className="dash-card-header">
          <div>
            <h2 style={{ margin: 0 }}>
              Manutenção e Lançamentos — {resumoSelecao}
            </h2>
            <p className="muted">
              Combustível, troca de bateria, revisão com mão de obra, seguro, IPVA e taxas.
            </p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setModalCadastroVeiculoAberto(true)}
            >
              Cadastrar Veículo
            </button>
            {alvo && (
              <button
                type="button"
                className="btn-secondary"
                style={{ color: "#b91c1c", borderColor: "#fecaca", background: "#fef2f2" }}
                onClick={() => abrirModalBaixaVeiculo(alvo)}
              >
                Excluir / Baixa
              </button>
            )}
            <button
              type="button"
              className="btn-outline-sm"
              onClick={() => handleAbrirRelatorioDoDashboard("R10")}
            >
              Abrir R10
            </button>
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
          <button
            type="button"
            className={abaManutencao === "lancamentos" ? "btn-primary" : "btn-secondary"}
            onClick={() => setAbaManutencao("lancamentos")}
          >
            Lançamentos
          </button>
          <button
            type="button"
            className={abaManutencao === "selecionar-veiculos" ? "btn-primary" : "btn-secondary"}
            onClick={() => setAbaManutencao("selecionar-veiculos")}
          >
            Selecionar Veículos ({veiculosMarcadosIds.length} marcado(s) / {veiculosEmpresa.length})
          </button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "minmax(240px, 1fr) auto", gap: 10, marginBottom: 14, alignItems: "center" }}>
          <select
            aria-label="Selecionar veículo principal"
            value={alvo ? alvo.id : ""}
            onChange={(e) => {
              const id = Number(e.target.value);
              setVeiculoSelecionadoId(id);
              setVeiculosMarcadosIds([id]);
            }}
            style={{ padding: "10px 12px", borderRadius: 8, border: "1px solid var(--borda)", background: "#fff" }}
          >
            {veiculosEmpresa.length === 0 ? (
              <option value="">Nenhum veículo ativo</option>
            ) : (
              veiculosEmpresa.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.placa} — {v.modelo} ({v.status})
                </option>
              ))
            )}
          </select>

          <button
            type="button"
            className="btn-secondary"
            onClick={() => setAbaManutencao("selecionar-veiculos")}
          >
            Marcar vários veículos
          </button>
        </div>

        {abaManutencao === "selecionar-veiculos" ? (
          <div style={{ marginBottom: 18, border: "1px solid var(--borda)", borderRadius: 12, padding: 14, background: "#f8fafc" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12, alignItems: "center" }}>
              <input
                type="text"
                value={buscaVeiculoManutencao}
                onChange={(e) => setBuscaVeiculoManutencao(e.target.value)}
                placeholder="Buscar por placa, modelo ou status..."
                style={{ flex: "1 1 240px", padding: "9px 12px", borderRadius: 8, border: "1px solid var(--borda)", background: "#fff" }}
              />
              <button type="button" className="btn-secondary" onClick={marcarTodosFiltrados}>
                Marcar filtrados ({veiculosFiltradosBusca.length})
              </button>
              <button type="button" className="btn-secondary" onClick={limparMarcacaoVeiculos}>
                Limpar marcação
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => setAbaManutencao("lancamentos")}
              >
                Ir para Lançamentos
              </button>
            </div>

            <div className="table-wrap" style={{ maxHeight: 320, overflowY: "auto" }}>
              <table>
                <thead>
                  <tr>
                    <th style={{ width: 60 }}>Marcar</th>
                    <th>Placa</th>
                    <th>Modelo</th>
                    <th>Status</th>
                    <th>KM Atual</th>
                    <th>Ação</th>
                  </tr>
                </thead>
                <tbody>
                  {veiculosFiltradosBusca.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="muted">
                        Nenhum veículo encontrado para essa busca.
                      </td>
                    </tr>
                  ) : (
                    veiculosFiltradosBusca.map((v) => {
                      const marcado = veiculosMarcadosIds.includes(Number(v.id));
                      return (
                        <tr
                          key={v.id}
                          style={{
                            cursor: "pointer",
                            background: marcado ? "#e8f1fb" : undefined,
                          }}
                          onClick={() => alternarMarcacaoVeiculo(v.id)}
                        >
                          <td>
                            <input
                              type="checkbox"
                              checked={marcado}
                              onChange={() => {}}
                              aria-label={`Marcar ${v.placa}`}
                            />
                          </td>
                          <td><strong>{v.placa}</strong></td>
                          <td>{v.modelo}</td>
                          <td>{v.status}</td>
                          <td>{Number(v.kmAtual || 0).toLocaleString("pt-BR")} km</td>
                          <td>
                            <button
                              type="button"
                              className="btn-secondary"
                              style={{ color: "#b91c1c", borderColor: "#fecaca", background: "#fef2f2", padding: "5px 10px" }}
                              onClick={(e) => {
                                e.stopPropagation();
                                abrirModalBaixaVeiculo(v);
                              }}
                            >
                              Excluir
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
              {[
                { id: "combustivel", label: "Lançar Combustível" },
                { id: "bateria", label: "Lançar Troca de Bateria" },
                { id: "revisao", label: "Revisão com Mão de Obra" },
                { id: "seguro", label: "Seguro" },
                { id: "ipva", label: "IPVA" },
                { id: "taxas", label: "Taxas" },
              ].map((aba) => (
                <button
                  key={aba.id}
                  type="button"
                  className={abaLancamentoManutencao === aba.id ? "btn-primary" : "btn-secondary"}
                  onClick={() => {
                    setAbaLancamentoManutencao(aba.id);
                    if (aba.id === "seguro") {
                      setTipoEncargo("SEGURO");
                      setSeguradoraOuOrgao("Porto Seguro");
                    } else if (aba.id === "ipva") {
                      setTipoEncargo("IPVA");
                      setSeguradoraOuOrgao("SEFAZ / DETRAN");
                    } else if (aba.id === "taxas") {
                      setTipoEncargo("TAXAS");
                      setSeguradoraOuOrgao("Licenciamento / Pedágio");
                    }
                  }}
                >
                  {aba.label}
                </button>
              ))}
            </div>

            {abaLancamentoManutencao === "combustivel" && (
              <form onSubmit={lancarCombustivelVeiculo} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 12, marginBottom: 18 }}>
                <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>
                  Data
                  <input type="date" value={dataLancamento} onChange={(e) => setDataLancamento(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
                </label>
                <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>
                  Tipo
                  <select value={tipoCombustivel} onChange={(e) => setTipoCombustivel(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }}>
                    <option value="DIESEL">DIESEL</option>
                    <option value="GASOLINA">GASOLINA</option>
                    <option value="ELETRICA">ELETRICA</option>
                  </select>
                </label>
                <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>
                  Quantidade (L / kWh)
                  <input type="number" step="0.1" value={quantidadeCombustivel} onChange={(e) => setQuantidadeCombustivel(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
                </label>
                <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>
                  Valor Total
                  <input type="number" step="0.01" value={valorCombustivel} onChange={(e) => setValorCombustivel(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
                </label>
                <div style={{ display: "flex", alignItems: "end" }}>
                  <button type="submit" className="btn-primary" style={{ width: "100%" }}>Salvar Combustível</button>
                </div>
              </form>
            )}

            {abaLancamentoManutencao === "bateria" && (
              <form onSubmit={lancarBateriaVeiculo} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 12, marginBottom: 18 }}>
                <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>
                  Data
                  <input type="date" value={dataLancamento} onChange={(e) => setDataLancamento(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
                </label>
                <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>
                  Marca
                  <input type="text" value={marcaBateria} onChange={(e) => setMarcaBateria(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
                </label>
                <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>
                  Capacidade
                  <input type="text" value={amperagemBateria} onChange={(e) => setAmperagemBateria(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
                </label>
                <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>
                  Valor da Bateria
                  <input type="number" step="0.01" value={valorBateria} onChange={(e) => setValorBateria(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
                </label>
                <div style={{ display: "flex", alignItems: "end" }}>
                  <button type="submit" className="btn-primary" style={{ width: "100%" }}>Salvar Bateria</button>
                </div>
              </form>
            )}

            {abaLancamentoManutencao === "revisao" && (
              <form onSubmit={lancarRevisaoMaoObra} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 12, marginBottom: 18 }}>
                <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>
                  Descrição
                  <input type="text" value={descricaoRevisao} onChange={(e) => setDescricaoRevisao(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
                </label>
                <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>
                  Mão de Obra
                  <input type="number" step="0.01" value={valorMaoObra} onChange={(e) => setValorMaoObra(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
                </label>
                <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>
                  Peças / Insumos
                  <input type="number" step="0.01" value={valorPecasRevisao} onChange={(e) => setValorPecasRevisao(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
                </label>
                <div style={{ display: "flex", alignItems: "end" }}>
                  <button type="submit" className="btn-primary" style={{ width: "100%" }}>Salvar Revisão</button>
                </div>
              </form>
            )}

            {(abaLancamentoManutencao === "seguro" ||
              abaLancamentoManutencao === "ipva" ||
              abaLancamentoManutencao === "taxas") && (
              <form onSubmit={lancarEncargoVeiculo} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 12, marginBottom: 18 }}>
                <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>
                  Seguradora / Órgão
                  <input type="text" value={seguradoraOuOrgao} onChange={(e) => setSeguradoraOuOrgao(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
                </label>
                <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>
                  Vencimento
                  <input type="date" value={vencimentoEncargo} onChange={(e) => setVencimentoEncargo(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
                </label>
                <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>
                  Valor
                  <input type="number" step="0.01" value={valorEncargo} onChange={(e) => setValorEncargo(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} />
                </label>
                <div style={{ display: "flex", alignItems: "end" }}>
                  <button type="submit" className="btn-primary" style={{ width: "100%" }}>
                    Salvar {tipoEncargo}
                  </button>
                </div>
              </form>
            )}
          </>
        )}

        <div className="metrics-grid" style={{ marginBottom: 14 }}>
          <div className="metric-card">
            <h3>Combustível (filtro)</h3>
            <div className="big-value">
              {formatarMoeda(
                abastecimentosFiltrados.reduce((s, a) => s + Number(a.valorTotal || 0), 0),
                moeda,
                taxaEur
              )}
            </div>
            <p className="muted">{abastecimentosFiltrados.length} lançamento(s)</p>
          </div>
          <div className="metric-card">
            <h3>Baterias (filtro)</h3>
            <div className="big-value">
              {formatarMoeda(
                bateriasFiltradas.reduce((s, b) => s + Number(b.valorTotal || 0), 0),
                moeda,
                taxaEur
              )}
            </div>
            <p className="muted">{bateriasFiltradas.length} troca(s)</p>
          </div>
          <div className="metric-card">
            <h3>Revisões / Mão de Obra</h3>
            <div className="big-value">
              {formatarMoeda(
                manutencoesFiltradas.reduce((s, m) => s + Number(m.valorTotal || 0), 0),
                moeda,
                taxaEur
              )}
            </div>
            <p className="muted">{manutencoesFiltradas.length} ordem(ns)</p>
          </div>
          <div className="metric-card">
            <h3>Seguro, IPVA e Taxas</h3>
            <div className="big-value">
              {formatarMoeda(
                encargosFiltrados.reduce((s, e) => s + Number(e.valorTotal || 0), 0),
                moeda,
                taxaEur
              )}
            </div>
            <p className="muted">{encargosFiltrados.length} registro(s)</p>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Tipo</th>
                <th>Carro</th>
                <th>Data / Vencimento</th>
                <th>Detalhe</th>
                <th>Valor</th>
              </tr>
            </thead>
            <tbody>
              {manutencoesFiltradas.map((m) => (
                <tr key={`man-${m.id}`}>
                  <td><strong>Manutenção</strong></td>
                  <td>{nomeDoVeiculo(m.veiculoId)}</td>
                  <td>{m.data}</td>
                  <td>{m.descricao}</td>
                  <td>{formatarMoeda(m.valorTotal, moeda, taxaEur)}</td>
                </tr>
              ))}
              {bateriasFiltradas.map((b) => (
                <tr key={`bat-${b.id}`}>
                  <td><strong>Bateria</strong></td>
                  <td>{nomeDoVeiculo(b.veiculoId)}</td>
                  <td>{b.data}</td>
                  <td>{b.marca} · {b.amperagem}</td>
                  <td>{formatarMoeda(b.valorTotal, moeda, taxaEur)}</td>
                </tr>
              ))}
              {encargosFiltrados.map((enc) => (
                <tr key={`enc-${enc.id}`}>
                  <td><strong>{enc.tipo}</strong></td>
                  <td>{nomeDoVeiculo(enc.veiculoId)}</td>
                  <td>{enc.vencimento || enc.data}</td>
                  <td>{enc.provedor}</td>
                  <td>{formatarMoeda(enc.valorTotal, moeda, taxaEur)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    );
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
          style={{ width: "100%", maxWidth: 440 }}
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
            Executor/Operador, Gerente e Diretor têm acesso completo ao sistema.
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
              Perfil de Acesso
              <select
                value={perfilLogado}
                onChange={(e) => setPerfilLogado(e.target.value)}
                style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }}
              >
                {PERFIS_USUARIO.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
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

  const renderModalUsuario = () => {
    if (!modalUsuarioAberto || !logado) return null;

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Cadastrar Usuário"
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(13, 27, 42, 0.65)",
          display: "grid",
          placeItems: "center",
          padding: 16,
          zIndex: 999,
        }}
        onClick={() => setModalUsuarioAberto(false)}
      >
        <form
          className="panel"
          style={{ width: "100%", maxWidth: 460 }}
          onSubmit={salvarNovoUsuario}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="dash-card-header">
            <h2 style={{ margin: 0 }}>Cadastrar Usuário</h2>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setModalUsuarioAberto(false)}
            >
              Fechar
            </button>
          </div>

          <div style={{ display: "grid", gap: 12, marginBottom: 16 }}>
            <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>
              Nome completo
              <input
                type="text"
                value={novoUsuarioNome}
                onChange={(e) => setNovoUsuarioNome(e.target.value)}
                placeholder="Ex.: João Silva"
                style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }}
              />
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>
              E-mail
              <input
                type="email"
                value={novoUsuarioEmail}
                onChange={(e) => setNovoUsuarioEmail(e.target.value)}
                placeholder="joao@margatto.com.br"
                style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }}
              />
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>
              Perfil (acesso total ao sistema)
              <select
                value={novoUsuarioPerfil}
                onChange={(e) => setNovoUsuarioPerfil(e.target.value)}
                style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }}
              >
                {PERFIS_USUARIO.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="table-wrap" style={{ marginBottom: 14 }}>
            <table>
              <thead>
                <tr>
                  <th>Usuário</th>
                  <th>Perfil</th>
                </tr>
              </thead>
              <tbody>
                {usuariosEmpresa.map((u) => (
                  <tr key={u.id}>
                    <td>{u.nome} ({u.email})</td>
                    <td>{labelPerfil(u.perfil)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setModalUsuarioAberto(false)}
            >
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              Salvar Usuário
            </button>
          </div>
        </form>
      </div>
    );
  };

  const renderModalCadastroVeiculo = () => {
    if (!modalCadastroVeiculoAberto || !logado) return null;

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Cadastrar Veículo"
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(13, 27, 42, 0.65)",
          display: "grid",
          placeItems: "center",
          padding: 16,
          zIndex: 999,
        }}
        onClick={() => setModalCadastroVeiculoAberto(false)}
      >
        <form
          className="panel"
          style={{ width: "100%", maxWidth: 460 }}
          onSubmit={salvarNovoVeiculo}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="dash-card-header">
            <h2 style={{ margin: 0 }}>Cadastrar Veículo</h2>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setModalCadastroVeiculoAberto(false)}
            >
              Fechar
            </button>
          </div>

          <div style={{ display: "grid", gap: 12, marginBottom: 16 }}>
            <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>
              Placa
              <input
                type="text"
                value={novaPlaca}
                onChange={(e) => setNovaPlaca(e.target.value)}
                placeholder="Ex.: GHI-7J89"
                style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }}
              />
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>
              Modelo
              <input
                type="text"
                value={novoModelo}
                onChange={(e) => setNovoModelo(e.target.value)}
                placeholder="Ex.: Mercedes-Benz Actros 2651"
                style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }}
              />
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>
              Status
              <select
                value={novoStatus}
                onChange={(e) => setNovoStatus(e.target.value)}
                style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }}
              >
                <option value="Ativo">Ativo</option>
                <option value="Em rota">Em rota</option>
                <option value="Em manutenção">Em manutenção</option>
              </select>
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>
              KM Atual
              <input
                type="number"
                value={novoKmAtual}
                onChange={(e) => setNovoKmAtual(e.target.value)}
                style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }}
              />
            </label>

            <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: "0.9rem" }}>
              <input
                type="checkbox"
                checked={novaRevisaoPendente}
                onChange={(e) => setNovaRevisaoPendente(e.target.checked)}
              />
              Revisão pendente
            </label>
          </div>

          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setModalCadastroVeiculoAberto(false)}
            >
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              Salvar Veículo
            </button>
          </div>
        </form>
      </div>
    );
  };

  const renderModalMotorista = () => {
    if (!modalMotoristaAberto || !logado) return null;

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Cadastrar Motorista"
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(13, 27, 42, 0.65)",
          display: "grid",
          placeItems: "center",
          padding: 16,
          zIndex: 999,
        }}
        onClick={() => setModalMotoristaAberto(false)}
      >
        <form
          className="panel"
          style={{ width: "100%", maxWidth: 460 }}
          onSubmit={salvarNovoMotorista}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="dash-card-header">
            <h2 style={{ margin: 0 }}>Cadastrar Motorista</h2>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setModalMotoristaAberto(false)}
            >
              Fechar
            </button>
          </div>

          <div style={{ display: "grid", gap: 12, marginBottom: 16 }}>
            <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>
              Nome completo
              <input
                type="text"
                value={nomeMotorista}
                onChange={(e) => setNomeMotorista(e.target.value)}
                placeholder="Ex.: Marcos Antônio"
                style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }}
              />
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>
              Número da CNH
              <input
                type="text"
                value={cnhMotorista}
                onChange={(e) => setCnhMotorista(e.target.value)}
                placeholder="Ex.: 01234567890"
                style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }}
              />
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>
              Modalidade da carteira (Categoria)
              <select
                value={modalidadeCnh}
                onChange={(e) => setModalidadeCnh(e.target.value)}
                style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }}
              >
                {CATEGORIAS_CNH.map((cat) => (
                  <option key={cat} value={cat}>
                    Categoria {cat}
                  </option>
                ))}
              </select>
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>
              Validade da carteira de habilitação
              <input
                type="date"
                value={validadeCnh}
                onChange={(e) => setValidadeCnh(e.target.value)}
                style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }}
              />
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>
              Telefone
              <input
                type="text"
                value={telefoneMotorista}
                onChange={(e) => setTelefoneMotorista(e.target.value)}
                placeholder="(34) 99999-0000"
                style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }}
              />
            </label>
          </div>

          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setModalMotoristaAberto(false)}
            >
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              Salvar Motorista
            </button>
          </div>
        </form>
      </div>
    );
  };

  const renderModalSolicitacao = () => {
    if (!modalSolicitacaoAberto || !logado) return null;

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Vincular Motorista e Gerar Solicitação"
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(13, 27, 42, 0.65)",
          display: "grid",
          placeItems: "center",
          padding: 16,
          zIndex: 999,
        }}
        onClick={() => setModalSolicitacaoAberto(false)}
      >
        <form
          className="panel"
          style={{ width: "100%", maxWidth: 480 }}
          onSubmit={criarSolicitacaoVinculo}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="dash-card-header">
            <h2 style={{ margin: 0 }}>Vincular Motorista / Solicitação</h2>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setModalSolicitacaoAberto(false)}
            >
              Fechar
            </button>
          </div>

          <div style={{ display: "grid", gap: 12, marginBottom: 16 }}>
            <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>
              Motorista
              <select
                value={solMotoristaId}
                onChange={(e) => setSolMotoristaId(Number(e.target.value))}
                style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }}
              >
                {motoristasEmpresa.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nome} — CNH {m.modalidadeCnh} (Val.: {m.validadeCnh})
                  </option>
                ))}
              </select>
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>
              Veículo
              <select
                value={solVeiculoId}
                onChange={(e) => {
                  const vId = Number(e.target.value);
                  setSolVeiculoId(vId);
                  const v = mapaVeiculos[vId];
                  if (v) setSolKmSaida(String(v.kmAtual || 0));
                }}
                style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }}
              >
                {veiculosEmpresa.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.placa} — {v.modelo} ({Number(v.kmAtual || 0).toLocaleString("pt-BR")} km)
                  </option>
                ))}
              </select>
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>
              Destino / Finalidade
              <input
                type="text"
                value={solDestino}
                onChange={(e) => setSolDestino(e.target.value)}
                placeholder="Ex.: Entrega em São Paulo / Rota Regional"
                style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }}
              />
            </label>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>
                Data de saída
                <input
                  type="date"
                  value={solDataSaida}
                  onChange={(e) => setSolDataSaida(e.target.value)}
                  style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }}
                />
              </label>

              <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>
                KM de saída
                <input
                  type="number"
                  value={solKmSaida}
                  onChange={(e) => setSolKmSaida(e.target.value)}
                  style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }}
                />
              </label>
            </div>
          </div>

          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setModalSolicitacaoAberto(false)}
            >
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              Gerar Solicitação
            </button>
          </div>
        </form>
      </div>
    );
  };

  const renderModalBaixaVeiculo = () => {
    if (!veiculoParaBaixa || !logado) return null;

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Excluir ou dar baixa em veículo"
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(13, 27, 42, 0.65)",
          display: "grid",
          placeItems: "center",
          padding: 16,
          zIndex: 999,
        }}
        onClick={() => setVeiculoParaBaixa(null)}
      >
        <form
          className="panel"
          style={{ width: "100%", maxWidth: 460 }}
          onSubmit={confirmarBaixaVeiculo}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="dash-card-header">
            <h2 style={{ margin: 0, color: "#b91c1c" }}>Excluir / Dar Baixa</h2>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setVeiculoParaBaixa(null)}
            >
              Fechar
            </button>
          </div>

          <p className="muted" style={{ marginBottom: 14 }}>
            Confirme a retirada do veículo{" "}
            <strong>
              {veiculoParaBaixa.placa} — {veiculoParaBaixa.modelo}
            </strong>{" "}
            da frota ativa. O registro ficará salvo no histórico de baixas.
          </p>

          <div style={{ display: "grid", gap: 12, marginBottom: 16 }}>
            <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>
              Motivo da baixa / exclusão
              <select
                value={motivoBaixa}
                onChange={(e) => setMotivoBaixa(e.target.value)}
                style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }}
              >
                {MOTIVOS_BAIXA.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>
              Data da baixa
              <input
                type="date"
                value={dataBaixa}
                onChange={(e) => setDataBaixa(e.target.value)}
                style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }}
              />
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>
              Observação (comprador, BO, valor, sinistro...)
              <input
                type="text"
                value={observacaoBaixa}
                onChange={(e) => setObservacaoBaixa(e.target.value)}
                placeholder="Ex.: Vendido por R$ 320.000 / Sinistro nº 4582"
                style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }}
              />
            </label>
          </div>

          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setVeiculoParaBaixa(null)}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn-primary"
              style={{ background: "#b91c1c", borderColor: "#991b1b" }}
            >
              Confirmar Exclusão / Baixa
            </button>
          </div>
        </form>
      </div>
    );
  };

  const renderConteudoModulo = () => {
    if (moduloAtivo === "dashboards" || moduloAtivo === "bi") return null;

    if (moduloAtivo === "motoristas" || moduloAtivo === "solicitacoes") {
      return renderPainelMotoristasESolicitacoes();
    }

    if (moduloAtivo === "devolucao") {
      return renderPainelDevolucaoEVistoria();
    }

    if (moduloAtivo === "manutencao") {
      return renderPainelManutencaoCompleto();
    }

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
                {pneusFiltrados.map((p) => (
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
                {abastecimentosFiltrados.map((a) => (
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
                ))}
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
            <h2>Consultar Veículo — {moduloMeta.label}</h2>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setModalCadastroVeiculoAberto(true)}
              >
                Cadastrar Veículo
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => abrirModalSolicitacao(veiculoSelecionado?.id)}
              >
                Vincular Motorista
              </button>
              <button
                type="button"
                className="btn-outline-sm"
                onClick={() => {
                  setModuloAtivo("manutencao");
                  setAbaManutencao("lancamentos");
                  setAbaLancamentoManutencao("combustivel");
                }}
              >
                Abrir Manutenção / Lançamentos
              </button>
            </div>
          </div>
          <p className="muted" style={{ marginBottom: 12 }}>
            Clique em um veículo para selecionar, vincular motorista, abrir lançamentos ou dar baixa/excluir.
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
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {veiculosEmpresa.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="muted">
                      Nenhum veículo ativo cadastrado.
                    </td>
                  </tr>
                ) : (
                  veiculosEmpresa.map((v) => {
                    const ativo = Number(veiculoSelecionadoId) === Number(v.id);
                    return (
                      <tr
                        key={v.id}
                        style={{
                          cursor: "pointer",
                          background: ativo ? "#e8f1fb" : undefined,
                        }}
                        onClick={() => setVeiculoSelecionadoId(v.id)}
                      >
                        <td><strong>{v.placa}</strong></td>
                        <td>{v.modelo}</td>
                        <td>{v.status}</td>
                        <td>{Number(v.kmAtual || 0).toLocaleString("pt-BR")} km</td>
                        <td>{v.revisaoPendente ? "Pendente" : "Em dia"}</td>
                        <td>
                          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                            <button
                              type="button"
                              className="btn-secondary"
                              onClick={(e) => {
                                e.stopPropagation();
                                abrirModalSolicitacao(v.id);
                              }}
                            >
                              Solicitação
                            </button>
                            <button
                              type="button"
                              className="btn-secondary"
                              onClick={(e) => {
                                e.stopPropagation();
                                setVeiculoSelecionadoId(v.id);
                                setVeiculosMarcadosIds([v.id]);
                                setModuloAtivo("manutencao");
                                setAbaManutencao("lancamentos");
                              }}
                            >
                              Manutenção
                            </button>
                            <button
                              type="button"
                              className="btn-secondary"
                              style={{ color: "#b91c1c", borderColor: "#fecaca", background: "#fef2f2" }}
                              onClick={(e) => {
                                e.stopPropagation();
                                abrirModalBaixaVeiculo(v);
                              }}
                            >
                              Excluir / Baixa
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {baixasEmpresa.length > 0 && (
            <div style={{ marginTop: 18 }}>
              <h3 style={{ color: "var(--azul-marinho)", marginBottom: 8, fontSize: "1rem" }}>
                Histórico de Baixas / Exclusões ({baixasEmpresa.length})
              </h3>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Placa</th>
                      <th>Modelo</th>
                      <th>Motivo</th>
                      <th>Data</th>
                      <th>Observação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {baixasEmpresa.map((b) => (
                      <tr key={b.id}>
                        <td><strong>{b.placa}</strong></td>
                        <td>{b.modelo}</td>
                        <td>{labelMotivoBaixa(b.motivo)}</td>
                        <td>{b.data}</td>
                        <td>{b.observacao || "—"}</td>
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

          {podeCadastrarUsuario && (
            <button
              type="button"
              className="btn-outline-sm"
              onClick={abrirCadastroUsuario}
            >
              Cadastrar Usuário
            </button>
          )}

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

          <span className="tenant-badge">{labelPerfil(perfilLogado)}</span>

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
        {mensagemToast && (
          <p className="aviso-carregando no-print">{mensagemToast}</p>
        )}

        {carregando && (
          <p className="aviso-carregando no-print">Carregando base da frota...</p>
        )}

        {abaAtiva === "dashboard" && (
          <>
            <section className="operacao-strip no-print" aria-label="Ações da operação">
              <div className="operacao-header">
                <strong>Operação — {empresaAtual.nome}</strong>
                <span>
                  Perfil: {labelPerfil(perfilLogado)} · Módulo ativo: {moduloMeta.label}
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
                {podeCadastrarUsuario && (
                  <button
                    type="button"
                    onClick={abrirCadastroUsuario}
                  >
                    Cadastrar Usuário
                  </button>
                )}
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

                <div className={moduloAtivo === "devolucao" ? "no-print" : undefined}>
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
                      perfilLogado,
                    }}
                  />
                </div>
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

      {renderModalUsuario()}
      {renderModalCadastroVeiculo()}
      {renderModalMotorista()}
      {renderModalSolicitacao()}
      {renderModalBaixaVeiculo()}
    </div>
  );
}