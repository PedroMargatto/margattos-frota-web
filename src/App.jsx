import React, { useEffect, useMemo, useState } from "react";
import DashboardBIInterativo from "./components/DashboardBIInterativo";
import RelatoriosCatalogoPanel from "./components/RelatoriosCatalogoPanel";
import GestaoFuncionariosEmpresaPanel from "./components/GestaoFuncionariosEmpresaPanel";
import PainelGestorSistema from "./components/PainelGestorSistema";
import { SessaoProvider, useSessao } from "./auth/SessaoContext";
import { PAPEIS, PLANOS_EMPRESA } from "./auth/permissoes";
import {
  enviarConviteAcessoEmpresa,
  NIVEIS_ACESSO_EMPRESA,
  podeGerenciarEquipe,
  podeVerRelatorios,
  validarAcessoEmpresa,
} from "./auth/acessoRegras";
import {
  carregarEstadoSaasInicial,
  salvarEstadoSaas,
  validarCadastroVeiculoDaEmpresa,
} from "./auth/SaasIntegracaoGuard";

const STORAGE_KEY_OPERACAO = "margatto_frotas_operacao_v1";
const ENDPOINT_CONVITE_EMAIL = import.meta?.env?.VITE_CONVITE_EMAIL_URL || "";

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

const DEMO_MODULOS = {
  visao: {
    titulo: "Visão Geral & Custos Operacionais",
    descricao: "Acompanhe KM rodado, status da frota, vencimentos de CNH, depreciação e rateio por veículo.",
    destaques: [
      { titulo: "Controle de Frota", detalhe: "Disponível, em rota e manutenção" },
      { titulo: "Checklist Digital", detalhe: "Saída, retorno e ocorrências" },
      { titulo: "Rateio Contábil", detalhe: "BRL / EUR com histórico" },
    ],
  },
  pneus: {
    titulo: "Controle de Pneus & Troca de Óleo",
    descricao: "Registre posições, medidas, marcas e alertas automáticos de troca de óleo por data e KM.",
    destaques: [
      { titulo: "Alertas Preventivos", detalhe: "Dias e KM restantes" },
      { titulo: "Mão de Obra + Peças", detalhe: "Revisões detalhadas" },
      { titulo: "Encargos Anuais", detalhe: "IPVA, seguro e CRLV" },
    ],
  },
  combustivel: {
    titulo: "Combustível & Consumo",
    descricao: "Módulo próprio para abastecimentos em diesel, gasolina ou elétrica, separado da manutenção.",
    destaques: [
      { titulo: "Litros / kWh", detalhe: "Lançamento por veículo" },
      { titulo: "Custo por Rota", detalhe: "Base para BI e metas" },
      { titulo: "Auditoria", detalhe: "Histórico exportável" },
    ],
  },
  relatorios: {
    titulo: "Catálogo Gerencial R01–R18",
    descricao: "Relatórios operacionais, financeiros, fiscais e de conformidade prontos para consulta.",
    destaques: [
      { titulo: "R01–R08", detalhe: "Cadastro, rotas e vistorias" },
      { titulo: "R09–R14", detalhe: "Preventivas, custos e depreciação" },
      { titulo: "R15–R18", detalhe: "Consumo e indicadores BI" },
    ],
  },
};

const MOTORISTAS_INICIAIS = [
  { id: 1, empresaId: 10, nome: "Carlos Eduardo Mendes", cnh: "04128977310", modalidadeCnh: "E", validadeCnh: "2028-09-15", telefone: "(34) 99911-2233", ativo: true },
  { id: 2, empresaId: 10, nome: "Roberto Alves Souza", cnh: "08834112095", modalidadeCnh: "D", validadeCnh: "2026-11-30", telefone: "(34) 99844-5566", ativo: true },
];

const USUARIOS_INICIAIS = [
  { id: 1, empresaId: 10, nome: "Pedro Margatto", email: "diretor@margatto.com.br", perfil: "diretor", ativo: true },
  { id: 2, empresaId: 10, nome: "Coordenação Operacional", email: "gerente@margatto.com.br", perfil: "gerente", ativo: true },
  { id: 3, empresaId: 10, nome: "Operador de Pátio", email: "executor@margatto.com.br", perfil: "executor", ativo: true },
];

const ACOES_OPERACAO = [
  { id: "veiculos", label: "Cadastrar Veículo", relatorio: "R01" },
  { id: "consultar-veiculo", label: "Consultar Veículo", relatorio: "R01" },
  { id: "motoristas", label: "Cadastrar Motorista", relatorio: "R01" },
  { id: "consultar-motoristas", label: "Consultar Motoristas", relatorio: "R01" },
  { id: "vincular-motorista", label: "Vincular Motorista / Solicitação", relatorio: "R02" },
  { id: "devolucao", label: "Devolução e Vistoria", relatorio: "R08" },
  { id: "combustivel", label: "Abastecimento", relatorio: "R15" },
  { id: "troca-oleo", label: "Troca de Óleo", relatorio: "R09" },
  { id: "manutencao", label: "Manutenção", relatorio: "R10" },
  { id: "despesas", label: "Despesas", relatorio: "R10" },
  { id: "disponibilidade", label: "Frota", relatorio: "R09" },
  { id: "depreciacao", label: "Depreciação", relatorio: "R12" },
  { id: "relatorios", label: "Relatórios", relatorio: "R01", exigeRelatorios: true },
];

const MENU_LATERAL = [
  { id: "bi", label: "BI Suite", relatorio: "R15", exigeRelatorios: true, resumo: "Indicadores analíticos de consumo e eficiência por veículo." },
  { id: "veiculos", label: "Veículos", relatorio: "R01", resumo: "Cadastro, consulta, atualização e baixa/exclusão de veículos." },
  { id: "motoristas", label: "Motoristas", relatorio: "R01", resumo: "Cadastro, atualização, exclusão e validade da CNH." },
  { id: "solicitacoes", label: "Solicitações", relatorio: "R02", resumo: "Vínculo motorista-veículo e solicitações de saída." },
  { id: "devolucao", label: "Devolução / Vistoria", relatorio: "R08", resumo: "KM de saída/retorno, cancelamento, ocorrências e checklist." },
  { id: "combustivel", label: "Abastecimento", relatorio: "R15", resumo: "Módulo próprio de abastecimento, litros e gastos por veículo." },
  { id: "troca-oleo", label: "Troca de Óleo", relatorio: "R09", resumo: "Controle de óleo com alerta de vencimento por data e por KM rodado." },
  { id: "manutencao", label: "Manutenção", relatorio: "R10", resumo: "Bateria, pneus, revisão com mão de obra, seguro, IPVA, licenciamento e pedágio." },
  { id: "despesas", label: "Despesas", relatorio: "R10", resumo: "Consolidado de despesas totais e por veículo." },
  { id: "pneus", label: "Pneus", relatorio: "R09", resumo: "Trocas de pneus, eixos e quilometragem por veículo." },
  { id: "depreciacao", label: "Depreciação", relatorio: "R12", resumo: "Cálculo, edição, exclusão e histórico de depreciação da frota." },
  { id: "checklist", label: "Checklist", relatorio: "R08", resumo: "Inspeções pré-viagem e pendências de segurança." },
  { id: "documentacao", label: "Documentação", relatorio: "R06", resumo: "Licenciamento, seguros, CRLV e vencimentos." },
  { id: "multas", label: "Multas", relatorio: "R11", resumo: "Infrações por veículo, edição, exclusão e rateio." },
  { id: "calendario", label: "Calendário", relatorio: "R09", resumo: "Agenda de revisões, vencimentos de óleo, encargos e vistorias." },
  { id: "disponibilidade", label: "Disponibilidade", relatorio: "R02", resumo: "Veículos ativos, em rota ou em manutenção." },
];

const FROTA_FALLBACK = {
  veiculos: [
    { id: 1, empresaId: 10, placa: "ABC-1D23", modelo: "Volvo FH 540", status: "Ativo", kmAtual: 99430, revisaoPendente: true },
    { id: 2, empresaId: 10, placa: "DEF-4G56", modelo: "Scania R 450", status: "Em rota", kmAtual: 62340, revisaoPendente: false },
  ],
  abastecimentos: [
    { id: 1, empresaId: 10, veiculoId: 1, data: "2026-12-18", tipo: "GASOLINA", quantidade: 42.5, valorTotal: 255.0 },
    { id: 2, empresaId: 10, veiculoId: 2, data: "2026-12-20", tipo: "DIESEL", quantidade: 65.0, valorTotal: 396.5 },
    { id: 3, empresaId: 10, veiculoId: 1, data: "2026-12-22", tipo: "ELETRICA", quantidade: 98.0, valorTotal: 88.2 },
  ],
  trocasOleo: [
    {
      id: 1, empresaId: 10, veiculoId: 1, dataTroca: "2026-07-01", kmTroca: 88000,
      intervaloDias: 180, intervaloKm: 15000, oleo: "15W40 Sintético", valorTotal: 890.0,
    },
    {
      id: 2, empresaId: 10, veiculoId: 2, dataTroca: "2026-11-15", kmTroca: 52000,
      intervaloDias: 180, intervaloKm: 15000, oleo: "15W40 Semi-Sintético", valorTotal: 760.0,
    },
  ],
  manutencoes: [
    { id: 1, empresaId: 10, veiculoId: 1, data: "2026-12-10", categoria: "REVISAO_MAO_DE_OBRA", descricao: "Revisão de freios e pneus", valorMaoObra: 450.0, valorTotal: 1450.0 },
  ],
  pneus: [
    { id: 1, empresaId: 10, veiculoId: 1, data: "2026-12-05", posicao: "Dianteiro Esquerdo", medida: "295/80 R22.5", marca: "Michelin", kmTroca: 98000, valorTotal: 2450.0 },
    { id: 2, empresaId: 10, veiculoId: 2, data: "2026-12-12", posicao: "Tração Direita Interna", medida: "295/80 R22.5", marca: "Pirelli", kmTroca: 61500, valorTotal: 2190.0 },
  ],
  baterias: [],
  encargosVeiculo: [],
  depreciacoes: [],
  multas: [],
  baixasVeiculos: [],
  motoristas: MOTORISTAS_INICIAIS,
  solicitacoesViagem: [
    {
      id: 101, empresaId: 10, codigo: "SOL-101", motoristaId: 1, veiculoId: 1,
      destino: "Uberaba -> Belo Horizonte", dataSaida: "2026-12-26", kmSaida: 99430,
      kmRetorno: null, kmPercorridos: null, ocorrencias: "", checklistSaida: {},
      checklistRetorno: {}, status: "EM_CURSO", dataDevolucao: null,
    },
  ],
};

function normalizarEmpresasSaas(lista) {
  const base = Array.isArray(lista) && lista.length > 0
    ? lista
    : [{ id: 10, nome: "Margatto's Transportes (#10)", planoCodigo: "NIVEL_4", status: "ATIVA" }];

  return base.map((emp) => {
    const nivelInferido =
      Number(emp.nivel) ||
      (emp.planoCodigo === "NIVEL_1" ? 1 : emp.planoCodigo === "NIVEL_2" ? 2 : 3);
    return {
      ...emp,
      email: emp.email || "diretor@margatto.com.br",
      nivel: [1, 2, 3].includes(nivelInferido) ? nivelInferido : 3,
      nivelAtivo: emp.nivelAtivo !== undefined ? Boolean(emp.nivelAtivo) : emp.status !== "SUSPENSA",
      convite: emp.convite || null,
    };
  });
}

function criarChecklistVazio() {
  return CHECKLIST_ITENS.reduce((acc, item) => {
    acc[item.id] = false;
    return acc;
  }, {});
}

function normalizarBaseFrota(payload) {
  if (!payload || typeof payload !== "object") return FROTA_FALLBACK;
  const raiz = payload.dados && typeof payload.dados === "object" ? payload.dados : payload;
  return {
    veiculos: Array.isArray(raiz.veiculos) ? raiz.veiculos : FROTA_FALLBACK.veiculos,
    abastecimentos: Array.isArray(raiz.abastecimentos) ? raiz.abastecimentos : FROTA_FALLBACK.abastecimentos,
    trocasOleo: Array.isArray(raiz.trocasOleo) ? raiz.trocasOleo : FROTA_FALLBACK.trocasOleo,
    manutencoes: Array.isArray(raiz.manutencoes) ? raiz.manutencoes : FROTA_FALLBACK.manutencoes,
    pneus: Array.isArray(raiz.pneus) ? raiz.pneus : FROTA_FALLBACK.pneus,
    baterias: Array.isArray(raiz.baterias) ? raiz.baterias : [],
    encargosVeiculo: Array.isArray(raiz.encargosVeiculo) ? raiz.encargosVeiculo : [],
    depreciacoes: Array.isArray(raiz.depreciacoes) ? raiz.depreciacoes : [],
    multas: Array.isArray(raiz.multas) ? raiz.multas : [],
    baixasVeiculos: Array.isArray(raiz.baixasVeiculos) ? raiz.baixasVeiculos : [],
    motoristas: Array.isArray(raiz.motoristas) && raiz.motoristas.length > 0 ? raiz.motoristas : MOTORISTAS_INICIAIS,
    solicitacoesViagem: Array.isArray(raiz.solicitacoesViagem) ? raiz.solicitacoesViagem : FROTA_FALLBACK.solicitacoesViagem,
  };
}

function somarDiasIso(dataIso, dias) {
  const base = new Date(`${dataIso}T12:00:00`);
  if (Number.isNaN(base.getTime())) return dataIso;
  base.setDate(base.getDate() + Number(dias || 0));
  return base.toISOString().slice(0, 10);
}

function avaliarAlertaOleo(troca, kmAtualVeiculo) {
  const hojeIso = new Date().toISOString().slice(0, 10);
  const dataVenc = somarDiasIso(troca.dataTroca || hojeIso, troca.intervaloDias || 180);
  const kmVenc = Number(troca.kmTroca || 0) + Number(troca.intervaloKm || 15000);
  const kmAtual = Number(kmAtualVeiculo || 0);

  const diasRestantes = Math.ceil((new Date(`${dataVenc}T12:00:00`) - new Date(`${hojeIso}T12:00:00`)) / 86400000);
  const kmRestantes = kmVenc - kmAtual;

  const vencidoPorData = diasRestantes < 0;
  const vencidoPorKm = kmRestantes <= 0;
  const proximoPorData = !vencidoPorData && diasRestantes <= 15;
  const proximoPorKm = !vencidoPorKm && kmRestantes <= 1500;

  let nivel = "OK";
  let resumo = "Em dia";
  if (vencidoPorData || vencidoPorKm) {
    nivel = "VENCIDO";
    const partes = [];
    if (vencidoPorData) partes.push(`data vencida há ${Math.abs(diasRestantes)}d`);
    if (vencidoPorKm) partes.push(`excedeu ${Math.abs(kmRestantes).toLocaleString("pt-BR")} km`);
    resumo = `Vencida (${partes.join(" · ")})`;
  } else if (proximoPorData || proximoPorKm) {
    nivel = "PROXIMO";
    resumo = `Vence em ${diasRestantes}d / ${kmRestantes.toLocaleString("pt-BR")} km`;
  }

  return { dataVenc, kmVenc, diasRestantes, kmRestantes, nivel, resumo };
}

function formatarMoeda(valor, moeda, taxaEur) {
  const numero = Number(valor || 0);
  if (moeda === "EUR") {
    return new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" }).format(numero * taxaEur);
  }
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(numero);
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

function mapearPerfilParaPapelSaas(perfil) {
  if (perfil === "diretor") return PAPEIS.DIRETOR;
  if (perfil === "gerente") return PAPEIS.GERENTE;
  return PAPEIS.EXECUTOR;
}

function AppConteudo() {
  const { usuario, isSuperAdmin, entrar, sair, empresaEfetiva } = useSessao();

  const [saasState, setSaasState] = useState(() => {
    const inicial = carregarEstadoSaasInicial();
    return { ...inicial, empresas: normalizarEmpresasSaas(inicial.empresas) };
  });
  const [logado, setLogado] = useState(false);
  const [modalLoginAberto, setModalLoginAberto] = useState(false);
  const [destinoPosLogin, setDestinoPosLogin] = useState({ modulo: "veiculos", aba: "operacao" });
  const [usuarioLogin, setUsuarioLogin] = useState("gestor@margatto.com.br");
  const [senhaLogin, setSenhaLogin] = useState("••••••••");
  const [perfilLogado, setPerfilLogado] = useState("super_admin");
  const [erroLogin, setErroLogin] = useState("");
  const [abaDemo, setAbaDemo] = useState("visao");

  const empresasDisponiveis = useMemo(
    () => normalizarEmpresasSaas(saasState.empresas),
    [saasState.empresas]
  );

  const [empresaId, setEmpresaId] = useState(empresasDisponiveis[0]?.id ?? 10);
  const [moeda, setMoeda] = useState("BRL");
  const [taxaEur] = useState(0.16);
  const [abaAtiva, setAbaAtiva] = useState("operacao");
  const [moduloAtivo, setModuloAtivo] = useState("veiculos");
  const [veiculoSelecionadoId, setVeiculoSelecionadoId] = useState(1);
  const [veiculoIdLancamento, setVeiculoIdLancamento] = useState(1);
  const [relatorioAtivo, setRelatorioAtivo] = useState("R01");
  const [frotaBase, setFrotaBase] = useState(FROTA_FALLBACK);
  const [carregando, setCarregando] = useState(false);
  const [mensagemToast, setMensagemToast] = useState("");
  const [buscaVeiculoConsulta, setBuscaVeiculoConsulta] = useState("");
  const [buscaMotoristaConsulta, setBuscaMotoristaConsulta] = useState("");

  const [confirmacaoExclusao, setConfirmacaoExclusao] = useState(null);

  const [usuarios, setUsuarios] = useState(USUARIOS_INICIAIS);
  const [modalUsuarioAberto, setModalUsuarioAberto] = useState(false);
  const [usuarioEditandoId, setUsuarioEditandoId] = useState(null);
  const [novoUsuarioNome, setNovoUsuarioNome] = useState("");
  const [novoUsuarioEmail, setNovoUsuarioEmail] = useState("");
  const [novoUsuarioPerfil, setNovoUsuarioPerfil] = useState("executor");

  const [modalCadastroVeiculoAberto, setModalCadastroVeiculoAberto] = useState(false);
  const [veiculoEditandoId, setVeiculoEditandoId] = useState(null);
  const [novaPlaca, setNovaPlaca] = useState("");
  const [novoModelo, setNovoModelo] = useState("");
  const [novoStatus, setNovoStatus] = useState("Ativo");
  const [novoKmAtual, setNovoKmAtual] = useState("0");
  const [novaRevisaoPendente, setNovaRevisaoPendente] = useState(false);

  const [modalMotoristaAberto, setModalMotoristaAberto] = useState(false);
  const [motoristaEditandoId, setMotoristaEditandoId] = useState(null);
  const [nomeMotorista, setNomeMotorista] = useState("");
  const [cnhMotorista, setCnhMotorista] = useState("");
  const [modalidadeCnh, setModalidadeCnh] = useState("D");
  const [validadeCnh, setValidadeCnh] = useState("2028-12-31");
  const [telefoneMotorista, setTelefoneMotorista] = useState("");

  const [modalSolicitacaoAberto, setModalSolicitacaoAberto] = useState(false);
  const [solicitacaoEditandoId, setSolicitacaoEditandoId] = useState(null);
  const [solMotoristaId, setSolMotoristaId] = useState(1);
  const [solVeiculoId, setSolVeiculoId] = useState(1);
  const [solDestino, setSolDestino] = useState("");
  const [solDataSaida, setSolDataSaida] = useState("2026-12-26");
  const [solKmSaida, setSolKmSaida] = useState("99430");

  const [solicitacaoDevolucaoId, setSolicitacaoDevolucaoId] = useState(101);
  const [vistoriaMotoristaId, setVistoriaMotoristaId] = useState(1);
  const [vistoriaVeiculoId, setVistoriaVeiculoId] = useState(1);
  const [kmSaidaForm, setKmSaidaForm] = useState("99430");
  const [kmRetornoForm, setKmRetornoForm] = useState("");
  const [kmPercorridosForm, setKmPercorridosForm] = useState("");
  const [ocorrenciasForm, setOcorrenciasForm] = useState("");
  const [checklistSaidaForm, setChecklistSaidaForm] = useState(criarChecklistVazio);
  const [checklistRetornoForm, setChecklistRetornoForm] = useState(criarChecklistVazio);

  const [veiculoParaBaixa, setVeiculoParaBaixa] = useState(null);
  const [motivoBaixa, setMotivoBaixa] = useState("VENDA");
  const [dataBaixa, setDataBaixa] = useState("2026-12-26");
  const [observacaoBaixa, setObservacaoBaixa] = useState("");

  const [abastEditandoId, setAbastEditandoId] = useState(null);
  const [dataAbast, setDataAbast] = useState("2026-12-26");
  const [tipoAbast, setTipoAbast] = useState("DIESEL");
  const [qtdAbast, setQtdAbast] = useState("100");
  const [valorAbast, setValorAbast] = useState("610");

  const [oleoEditandoId, setOleoEditandoId] = useState(null);
  const [dataOleo, setDataOleo] = useState("2026-12-26");
  const [kmOleo, setKmOleo] = useState("");
  const [intervaloDiasOleo, setIntervaloDiasOleo] = useState("180");
  const [intervaloKmOleo, setIntervaloKmOleo] = useState("15000");
  const [tipoOleo, setTipoOleo] = useState("15W40 Sintético");
  const [valorOleo, setValorOleo] = useState("890");

  const [abaManutencao, setAbaManutencao] = useState("lancamentos");
  const [buscaVeiculoManutencao, setBuscaVeiculoManutencao] = useState("");
  const [veiculosMarcadosIds, setVeiculosMarcadosIds] = useState([1]);
  const [abaLancamentoManutencao, setAbaLancamentoManutencao] = useState("revisao");
  const [dataLancamento, setDataLancamento] = useState("2026-12-26");

  const [bateriaEditandoId, setBateriaEditandoId] = useState(null);
  const [marcaBateria, setMarcaBateria] = useState("Moura");
  const [amperagemBateria, setAmperagemBateria] = useState("150Ah");
  const [valorBateria, setValorBateria] = useState("1250");

  const [pneuEditandoId, setPneuEditandoId] = useState(null);
  const [marcaPneu, setMarcaPneu] = useState("Michelin");
  const [medidaPneu, setMedidaPneu] = useState("295/80 R22.5");
  const [posicaoPneu, setPosicaoPneu] = useState("Dianteiro Esquerdo");
  const [valorPneu, setValorPneu] = useState("2450");

  const [revisaoEditandoId, setRevisaoEditandoId] = useState(null);
  const [descricaoRevisao, setDescricaoRevisao] = useState("Revisão completa programada");
  const [valorMaoObra, setValorMaoObra] = useState("650");
  const [valorPecasRevisao, setValorPecasRevisao] = useState("900");

  const [encargoEditandoId, setEncargoEditandoId] = useState(null);
  const [tipoEncargo, setTipoEncargo] = useState("LICENCIAMENTO");
  const [seguradoraOuOrgao, setSeguradoraOuOrgao] = useState("DETRAN / CRLV");
  const [vencimentoEncargo, setVencimentoEncargo] = useState("2027-06-30");
  const [valorEncargo, setValorEncargo] = useState("4800");

  const [depEditandoId, setDepEditandoId] = useState(null);
  const [valorBemDep, setValorBemDep] = useState("450000");
  const [valorResidualDep, setValorResidualDep] = useState("90000");
  const [vidaUtilAnosDep, setVidaUtilAnosDep] = useState("5");
  const [anosDecorridosDep, setAnosDecorridosDep] = useState("1");

  const [multaEditandoId, setMultaEditandoId] = useState(null);
  const [dataMulta, setDataMulta] = useState("2026-12-26");
  const [autoMulta, setAutoMulta] = useState("");
  const [descricaoMulta, setDescricaoMulta] = useState("Excesso de velocidade");
  const [pontosMulta, setPontosMulta] = useState("5");
  const [valorMulta, setValorMulta] = useState("195.23");

  const papelAtual = isSuperAdmin ? PAPEIS.SUPER_ADMIN : mapearPerfilParaPapelSaas(perfilLogado);
  const podeRelatorios = podeVerRelatorios(papelAtual);
  const podeEquipe = podeGerenciarEquipe(papelAtual);

  const notificar = (texto) => {
    setMensagemToast(texto);
    window.clearTimeout(window.__margattoToastTimer);
    window.__margattoToastTimer = window.setTimeout(() => setMensagemToast(""), 4200);
  };

  const solicitarConfirmacaoExclusao = ({ titulo, descricao, aoConfirmar }) => {
    setConfirmacaoExclusao({ titulo, descricao, aoConfirmar });
  };

  const executarConfirmacaoExclusao = () => {
    if (!confirmacaoExclusao?.aoConfirmar) return;
    confirmacaoExclusao.aoConfirmar();
    setConfirmacaoExclusao(null);
  };

  useEffect(() => {
    salvarEstadoSaas(saasState);
  }, [saasState]);

  const empresaEfetivaId = useMemo(() => {
    const fallbackId = empresasDisponiveis[0]?.id ?? 10;
    const resolvida = empresaEfetiva(empresaId);
    return resolvida ?? fallbackId;
  }, [empresaEfetiva, empresaId, empresasDisponiveis]);

  useEffect(() => {
    if (!isSuperAdmin && usuario?.empresaId && Number(empresaId) !== Number(usuario.empresaId)) {
      setEmpresaId(Number(usuario.empresaId));
    }
  }, [isSuperAdmin, usuario, empresaId]);

  // Guarda estrita: Executor nunca permanece em Dashboard, Relatórios ou BI Suite
  useEffect(() => {
    if (!podeRelatorios) {
      if (abaAtiva === "dashboard" || abaAtiva === "relatorios") {
        setAbaAtiva("operacao");
      }
      if (moduloAtivo === "bi" || moduloAtivo === "relatorios") {
        setModuloAtivo("veiculos");
      }
    }
    if (!podeEquipe && abaAtiva === "equipe") {
      setAbaAtiva("operacao");
    }
    if (!isSuperAdmin && abaAtiva === "saas") {
      setAbaAtiva("operacao");
    }
  }, [podeRelatorios, podeEquipe, isSuperAdmin, abaAtiva, moduloAtivo]);

  useEffect(() => {
    let ativo = true;
    async function carregarBase() {
      setCarregando(true);
      let baseInicial = FROTA_FALLBACK;
      try {
        const res = await fetch("/frota-base.json", { cache: "no-store" });
        if (res.ok) {
          const json = await res.json();
          baseInicial = normalizarBaseFrota(json);
        }
      } catch {
        baseInicial = FROTA_FALLBACK;
      }
      try {
        const salvo = localStorage.getItem(STORAGE_KEY_OPERACAO);
        if (salvo) {
          const parsed = JSON.parse(salvo);
          if (parsed?.frotaBase) baseInicial = normalizarBaseFrota(parsed.frotaBase);
          if (Array.isArray(parsed?.usuarios) && parsed.usuarios.length > 0 && ativo) {
            setUsuarios(parsed.usuarios);
          }
        }
      } catch {
        // Ignora erro de localStorage
      }
      if (!ativo) return;
      setFrotaBase(baseInicial);
      setCarregando(false);
    }
    carregarBase();
    return () => { ativo = false; };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_OPERACAO, JSON.stringify({ frotaBase, usuarios }));
    } catch {
      // Ignora erro de cota
    }
  }, [frotaBase, usuarios]);

  const empresaAtual = useMemo(
    () =>
      empresasDisponiveis.find((e) => Number(e.id) === Number(empresaEfetivaId)) || {
        id: empresaEfetivaId,
        nome: `Empresa #${empresaEfetivaId}`,
        email: "diretor@margatto.com.br",
        nivel: 1,
        nivelAtivo: true,
        planoCodigo: "NIVEL_1",
        status: "ATIVA",
      },
    [empresasDisponiveis, empresaEfetivaId]
  );

  const planoEmpresaAtual = useMemo(
    () => NIVEIS_ACESSO_EMPRESA[empresaAtual.nivel] || PLANOS_EMPRESA[empresaAtual.planoCodigo] || PLANOS_EMPRESA.NIVEL_1,
    [empresaAtual.nivel, empresaAtual.planoCodigo]
  );

  const acoesOperacaoVisiveis = useMemo(
    () => ACOES_OPERACAO.filter((a) => (!a.exigeRelatorios ? true : podeRelatorios)),
    [podeRelatorios]
  );

  const menuLateralVisivel = useMemo(
    () => MENU_LATERAL.filter((m) => (!m.exigeRelatorios ? true : podeRelatorios)),
    [podeRelatorios]
  );

  const moduloMeta = useMemo(
    () => menuLateralVisivel.find((m) => m.id === moduloAtivo) || menuLateralVisivel[0] || MENU_LATERAL[1],
    [menuLateralVisivel, moduloAtivo]
  );

  const veiculosEmpresa = useMemo(
    () => frotaBase.veiculos.filter((v) => Number(v.empresaId) === Number(empresaEfetivaId)),
    [frotaBase.veiculos, empresaEfetivaId]
  );

  const veiculosConsultaFiltrados = useMemo(() => {
    const termo = buscaVeiculoConsulta.trim().toLowerCase();
    if (!termo) return veiculosEmpresa;
    return veiculosEmpresa.filter(
      (v) =>
        String(v.placa || "").toLowerCase().includes(termo) ||
        String(v.modelo || "").toLowerCase().includes(termo) ||
        String(v.status || "").toLowerCase().includes(termo)
    );
  }, [veiculosEmpresa, buscaVeiculoConsulta]);

  const motoristasEmpresa = useMemo(
    () => (frotaBase.motoristas || []).filter((m) => Number(m.empresaId) === Number(empresaEfetivaId)),
    [frotaBase.motoristas, empresaEfetivaId]
  );

  const motoristasConsultaFiltrados = useMemo(() => {
    const termo = buscaMotoristaConsulta.trim().toLowerCase();
    if (!termo) return motoristasEmpresa;
    return motoristasEmpresa.filter(
      (m) =>
        String(m.nome || "").toLowerCase().includes(termo) ||
        String(m.cnh || "").toLowerCase().includes(termo) ||
        String(m.modalidadeCnh || "").toLowerCase().includes(termo) ||
        String(m.telefone || "").toLowerCase().includes(termo)
    );
  }, [motoristasEmpresa, buscaMotoristaConsulta]);

  const solicitacoesEmpresa = useMemo(
    () => (frotaBase.solicitacoesViagem || []).filter((s) => Number(s.empresaId) === Number(empresaEfetivaId)),
    [frotaBase.solicitacoesViagem, empresaEfetivaId]
  );

  const baixasEmpresa = useMemo(
    () => (frotaBase.baixasVeiculos || []).filter((b) => Number(b.empresaId) === Number(empresaEfetivaId)),
    [frotaBase.baixasVeiculos, empresaEfetivaId]
  );

  const mapaVeiculos = useMemo(() => {
    const mapa = {};
    veiculosEmpresa.forEach((v) => { mapa[Number(v.id)] = v; });
    return mapa;
  }, [veiculosEmpresa]);

  const mapaMotoristas = useMemo(() => {
    const mapa = {};
    motoristasEmpresa.forEach((m) => { mapa[Number(m.id)] = m; });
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
    const validos = veiculosMarcadosIds.map(Number).filter((id) => Boolean(mapaVeiculos[id]));
    if (validos.length > 0) return validos;
    return veiculoSelecionado ? [Number(veiculoSelecionado.id)] : [];
  }, [veiculosMarcadosIds, mapaVeiculos, veiculoSelecionado]);

  const prepararVeiculoEdicao = (item) => {
    const id = Number(item?.veiculoId || veiculoSelecionado?.id || veiculosEmpresa[0]?.id || 1);
    setVeiculoIdLancamento(id);
    setVeiculoSelecionadoId(id);
  };

  const alternarMarcacaoVeiculo = (id) => {
    const numId = Number(id);
    setVeiculosMarcadosIds((prev) => {
      const existe = prev.includes(numId);
      const proximo = existe ? prev.filter((item) => item !== numId) : [...prev, numId];
      if (!existe) {
        setVeiculoSelecionadoId(numId);
        setVeiculoIdLancamento(numId);
      }
      return proximo;
    });
  };

  const marcarTodosFiltrados = () => {
    const ids = veiculosFiltradosBusca.map((v) => Number(v.id));
    setVeiculosMarcadosIds((prev) => Array.from(new Set([...prev, ...ids])));
    if (ids.length > 0) {
      setVeiculoSelecionadoId(ids[0]);
      setVeiculoIdLancamento(ids[0]);
    }
  };

  const limparMarcacaoVeiculos = () => setVeiculosMarcadosIds([]);

  const filtrarPorVeiculo = (lista) => {
    const daEmpresa = lista.filter((item) => Number(item.empresaId) === Number(empresaEfetivaId));
    if (!veiculoSelecionadoId) return daEmpresa;
    return daEmpresa.filter((item) => Number(item.veiculoId) === Number(veiculoSelecionadoId));
  };

  const abastecimentosFiltrados = useMemo(() => filtrarPorVeiculo(frotaBase.abastecimentos), [frotaBase.abastecimentos, empresaEfetivaId, veiculoSelecionadoId]);
  const trocasOleoFiltradas = useMemo(() => filtrarPorVeiculo(frotaBase.trocasOleo || []), [frotaBase.trocasOleo, empresaEfetivaId, veiculoSelecionadoId]);
  const manutencoesFiltradas = useMemo(() => filtrarPorVeiculo(frotaBase.manutencoes), [frotaBase.manutencoes, empresaEfetivaId, veiculoSelecionadoId]);
  const pneusFiltrados = useMemo(() => filtrarPorVeiculo(frotaBase.pneus || []), [frotaBase.pneus, empresaEfetivaId, veiculoSelecionadoId]);
  const bateriasFiltradas = useMemo(() => filtrarPorVeiculo(frotaBase.baterias || []), [frotaBase.baterias, empresaEfetivaId, veiculoSelecionadoId]);
  const encargosFiltrados = useMemo(() => filtrarPorVeiculo(frotaBase.encargosVeiculo || []), [frotaBase.encargosVeiculo, empresaEfetivaId, veiculoSelecionadoId]);
  const depreciacoesFiltradas = useMemo(() => filtrarPorVeiculo(frotaBase.depreciacoes || []), [frotaBase.depreciacoes, empresaEfetivaId, veiculoSelecionadoId]);
  const multasFiltradas = useMemo(() => filtrarPorVeiculo(frotaBase.multas || []), [frotaBase.multas, empresaEfetivaId, veiculoSelecionadoId]);
  const usuariosEmpresa = useMemo(() => usuarios.filter((u) => Number(u.empresaId) === Number(empresaEfetivaId)), [usuarios, empresaEfetivaId]);

  const alertasOleoEmpresa = useMemo(() => {
    return (frotaBase.trocasOleo || [])
      .filter((t) => Number(t.empresaId) === Number(empresaEfetivaId))
      .map((t) => {
        const v = mapaVeiculos[Number(t.veiculoId)];
        const alerta = avaliarAlertaOleo(t, v?.kmAtual);
        return { ...t, placa: v?.placa || `#${t.veiculoId}`, ...alerta };
      })
      .filter((item) => item.nivel !== "OK");
  }, [frotaBase.trocasOleo, empresaEfetivaId, mapaVeiculos]);

  const solicitarAcessoSistema = (moduloInicial = "veiculos", abaInicial = "operacao") => {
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
    const emailNorm = usuarioLogin.trim().toLowerCase();
    const isGestorSaas = perfilLogado === "super_admin" || emailNorm === "gestor@margatto.com.br";

    if (isGestorSaas) {
      entrar({
        id: "super-admin",
        nome: "Gestor do Sistema",
        email: emailNorm,
        papel: PAPEIS.SUPER_ADMIN,
        empresaId: null,
      });
      setAbaAtiva("saas");
    } else {
      const empId = Number(empresaId || empresasDisponiveis[0]?.id || 10);
      const empAlvo = empresasDisponiveis.find((emp) => Number(emp.id) === empId);
      const validacao = validarAcessoEmpresa(empAlvo);
      if (!validacao.ok) {
        setErroLogin(validacao.motivo);
        return;
      }

      const papelSaas = mapearPerfilParaPapelSaas(perfilLogado);
      entrar({
        id: `user-${perfilLogado}`,
        nome: usuarioLogin.trim(),
        email: emailNorm,
        papel: papelSaas,
        empresaId: empId,
      });
      setEmpresaId(empId);

      const podeRelLogin = podeVerRelatorios(papelSaas);
      const abaDestino = !podeRelLogin && (destinoPosLogin.aba === "relatorios" || destinoPosLogin.aba === "dashboard")
        ? "operacao"
        : destinoPosLogin.aba;
      const moduloDestino = !podeRelLogin && destinoPosLogin.modulo === "bi" ? "veiculos" : destinoPosLogin.modulo;

      setModuloAtivo(moduloDestino);
      setAbaAtiva(abaDestino);
    }

    setModalLoginAberto(false);
    setLogado(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
    notificar(
      isGestorSaas
        ? "Sessão iniciada como Gestor do Sistema (SUPER_ADMIN)."
        : `Sessão iniciada como ${labelPerfil(perfilLogado)} na empresa #${empresaId}.`
    );
  };

  const sairParaHome = () => {
    sair();
    setLogado(false);
    setModalLoginAberto(false);
    setModalUsuarioAberto(false);
    setModalCadastroVeiculoAberto(false);
    setModalMotoristaAberto(false);
    setModalSolicitacaoAberto(false);
    setConfirmacaoExclusao(null);
    setVeiculoParaBaixa(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Gestor do Sistema: cadastrar empresa, ligar nível 1/2/3, enviar convite por e-mail
  const handleCadastrarEmpresaSistema = (novaEmpresa) => {
    if (!isSuperAdmin) return;
    const nivel = [1, 2, 3].includes(Number(novaEmpresa.nivel)) ? Number(novaEmpresa.nivel) : 1;
    const planoCodigo = `NIVEL_${nivel}`;
    const registro = {
      ...novaEmpresa,
      nivel,
      planoCodigo,
      limiteVeiculos: NIVEIS_ACESSO_EMPRESA[nivel].limiteVeiculos,
      nivelAtivo: false,
      status: "ATIVA",
      convite: null,
    };
    setSaasState((prev) => ({
      ...prev,
      empresas: [registro, ...normalizarEmpresasSaas(prev.empresas)],
    }));
    setEmpresaId(registro.id);
    notificar(`Empresa "${registro.nome}" cadastrada no Nível ${nivel}. Ligue o nível para enviar o acesso.`);
  };

  const handleLigarNivelEmpresaSistema = (idEmp, novoNivel, nivelAtivo) => {
    if (!isSuperAdmin) return;
    const nivel = [1, 2, 3].includes(Number(novoNivel)) ? Number(novoNivel) : 1;
    const planoCodigo = `NIVEL_${nivel}`;
    setSaasState((prev) => ({
      ...prev,
      empresas: normalizarEmpresasSaas(prev.empresas).map((emp) =>
        Number(emp.id) === Number(idEmp)
          ? {
              ...emp,
              nivel,
              planoCodigo,
              limiteVeiculos: NIVEIS_ACESSO_EMPRESA[nivel].limiteVeiculos,
              nivelAtivo: Boolean(nivelAtivo),
              ativadoEm: nivelAtivo ? new Date().toISOString() : emp.ativadoEm,
            }
          : emp
      ),
    }));
    notificar(
      nivelAtivo
        ? `Nível ${nivel} LIGADO para a empresa #${idEmp}.`
        : `Nível de acesso DESLIGADO para a empresa #${idEmp}.`
    );
  };

  const handleEnviarAcessoEmailSistema = async (empresaAlvo) => {
    if (!isSuperAdmin || !empresaAlvo) return;
    if (!empresaAlvo.nivelAtivo) {
      notificar("Ligue o nível de acesso (1, 2 ou 3) antes de enviar o acesso por e-mail.");
      return;
    }
    try {
      const convite = await enviarConviteAcessoEmpresa({
        empresa: empresaAlvo,
        endpointEmail: ENDPOINT_CONVITE_EMAIL,
      });
      setSaasState((prev) => ({
        ...prev,
        empresas: normalizarEmpresasSaas(prev.empresas).map((emp) =>
          Number(emp.id) === Number(empresaAlvo.id) ? { ...emp, convite } : emp
        ),
      }));
      notificar(
        ENDPOINT_CONVITE_EMAIL
          ? `Acesso enviado para ${empresaAlvo.email} (${convite.token}).`
          : `Convite ${convite.token} gerado para ${empresaAlvo.email} (sem endpoint de e-mail configurado).`
      );
    } catch (err) {
      notificar(err?.message || "Falha ao enviar acesso por e-mail.");
    }
  };

  const handleAdicionarFuncionarioSaas = (novoFunc) => {
    if (!podeEquipe) return;
    const papelFunc = novoFunc.papel === "GERENTE" ? "GERENTE" : "EXECUTOR";
    setSaasState((prev) => ({
      ...prev,
      funcionarios: [
        { ...novoFunc, papel: papelFunc, empresaId: Number(empresaEfetivaId) },
        ...(prev.funcionarios || []),
      ],
    }));
    notificar(`${novoFunc.nome} (${papelFunc}) adicionado à empresa #${empresaEfetivaId}.`);
  };

  const handleAlternarAtivoFuncionarioSaas = (funcId) => {
    if (!podeEquipe) return;
    setSaasState((prev) => ({
      ...prev,
      funcionarios: (prev.funcionarios || []).map((f) =>
        Number(f.id) === Number(funcId) && Number(f.empresaId) === Number(empresaEfetivaId)
          ? { ...f, ativo: f.ativo === false ? true : false }
          : f
      ),
    }));
  };

  // Usuários da empresa (Diretor / Gerente)
  const abrirCadastroUsuario = () => {
    if (!podeEquipe) {
      notificar("Apenas Gerente e Diretor podem cadastrar ou alterar usuários.");
      return;
    }
    setUsuarioEditandoId(null);
    setNovoUsuarioNome("");
    setNovoUsuarioEmail("");
    setNovoUsuarioPerfil("executor");
    setModalUsuarioAberto(true);
  };

  const abrirEditarUsuario = (u) => {
    if (!podeEquipe) {
      notificar("Apenas Gerente e Diretor podem atualizar usuários.");
      return;
    }
    setUsuarioEditandoId(u.id);
    setNovoUsuarioNome(u.nome || "");
    setNovoUsuarioEmail(u.email || "");
    setNovoUsuarioPerfil(u.perfil || "executor");
    setModalUsuarioAberto(true);
  };

  const excluirUsuario = (u) => {
    if (!podeEquipe) {
      notificar("Apenas Gerente e Diretor podem excluir usuários.");
      return;
    }
    if (usuarios.length <= 1) {
      notificar("Mantenha ao menos um usuário ativo no sistema.");
      return;
    }
    solicitarConfirmacaoExclusao({
      titulo: "Confirmar exclusão de usuário",
      descricao: `Deseja realmente excluir o usuário "${u.nome}"?`,
      aoConfirmar: () => {
        setUsuarios((prev) => prev.filter((item) => Number(item.id) !== Number(u.id)));
        notificar(`Usuário ${u.nome} excluído.`);
      },
    });
  };

  const salvarNovoUsuario = (e) => {
    e.preventDefault();
    if (!podeEquipe || !novoUsuarioNome.trim() || !novoUsuarioEmail.trim()) return;
    if (usuarioEditandoId !== null) {
      setUsuarios((prev) =>
        prev.map((u) =>
          Number(u.id) === Number(usuarioEditandoId)
            ? { ...u, nome: novoUsuarioNome.trim(), email: novoUsuarioEmail.trim(), perfil: novoUsuarioPerfil }
            : u
        )
      );
      setModalUsuarioAberto(false);
      setUsuarioEditandoId(null);
      notificar(`Usuário ${novoUsuarioNome.trim()} atualizado.`);
      return;
    }
    const novo = { id: Date.now(), empresaId: empresaEfetivaId, nome: novoUsuarioNome.trim(), email: novoUsuarioEmail.trim(), perfil: novoUsuarioPerfil, ativo: true };
    setUsuarios((prev) => [novo, ...prev]);
    setModalUsuarioAberto(false);
    notificar(`Usuário ${novo.nome} (${labelPerfil(novo.perfil)}) cadastrado.`);
  };

  // Veículos (com trava de plano N1–N4 e status da empresa)
  const abrirCadastroVeiculo = () => {
    const checagem = validarCadastroVeiculoDaEmpresa({
      empresa: empresaAtual,
      veiculos: frotaBase.veiculos,
      empresaId: empresaEfetivaId,
    });
    if (!checagem.permitido) {
      notificar(checagem.motivo);
      return;
    }
    setVeiculoEditandoId(null);
    setNovaPlaca("");
    setNovoModelo("");
    setNovoStatus("Ativo");
    setNovoKmAtual("0");
    setNovaRevisaoPendente(false);
    setModalCadastroVeiculoAberto(true);
  };

  const abrirEditarVeiculo = (v) => {
    setVeiculoEditandoId(v.id);
    setNovaPlaca(v.placa || "");
    setNovoModelo(v.modelo || "");
    setNovoStatus(v.status || "Ativo");
    setNovoKmAtual(String(v.kmAtual ?? 0));
    setNovaRevisaoPendente(Boolean(v.revisaoPendente));
    setModalCadastroVeiculoAberto(true);
  };

  const salvarNovoVeiculo = (e) => {
    e.preventDefault();
    const placaLimpa = novaPlaca.trim().toUpperCase();
    if (!placaLimpa || !novoModelo.trim()) return;
    if (veiculoEditandoId !== null) {
      setFrotaBase((prev) => ({
        ...prev,
        veiculos: prev.veiculos.map((v) =>
          Number(v.id) === Number(veiculoEditandoId)
            ? { ...v, placa: placaLimpa, modelo: novoModelo.trim(), status: novoStatus, kmAtual: Number(novoKmAtual || 0), revisaoPendente: Boolean(novaRevisaoPendente) }
            : v
        ),
      }));
      setModalCadastroVeiculoAberto(false);
      setVeiculoEditandoId(null);
      notificar(`Veículo ${placaLimpa} atualizado.`);
      return;
    }

    const checagem = validarCadastroVeiculoDaEmpresa({
      empresa: empresaAtual,
      veiculos: frotaBase.veiculos,
      empresaId: empresaEfetivaId,
    });
    if (!checagem.permitido) {
      notificar(checagem.motivo);
      return;
    }

    const novo = { id: Date.now(), empresaId: empresaEfetivaId, placa: placaLimpa, modelo: novoModelo.trim(), status: novoStatus, kmAtual: Number(novoKmAtual || 0), revisaoPendente: Boolean(novaRevisaoPendente) };
    setFrotaBase((prev) => ({ ...prev, veiculos: [...prev.veiculos, novo] }));
    setVeiculoSelecionadoId(novo.id);
    setVeiculoIdLancamento(novo.id);
    setVeiculosMarcadosIds([novo.id]);
    setSolVeiculoId(novo.id);
    setNovaPlaca("");
    setNovoModelo("");
    setNovoKmAtual("0");
    setNovaRevisaoPendente(false);
    setModalCadastroVeiculoAberto(false);
    setModuloAtivo("veiculos");
    setAbaAtiva("operacao");
    notificar(`Veículo ${novo.placa} — ${novo.modelo} cadastrado.`);
  };

  // Motoristas
  const abrirCadastroMotorista = () => {
    setMotoristaEditandoId(null);
    setNomeMotorista("");
    setCnhMotorista("");
    setModalidadeCnh("D");
    setValidadeCnh("2028-12-31");
    setTelefoneMotorista("");
    setModalMotoristaAberto(true);
  };

  const abrirEditarMotorista = (m) => {
    setMotoristaEditandoId(m.id);
    setNomeMotorista(m.nome || "");
    setCnhMotorista(m.cnh || "");
    setModalidadeCnh(m.modalidadeCnh || "D");
    setValidadeCnh(m.validadeCnh || "2028-12-31");
    setTelefoneMotorista(m.telefone || "");
    setModalMotoristaAberto(true);
  };

  const excluirMotorista = (m) => {
    solicitarConfirmacaoExclusao({
      titulo: "Confirmar exclusão de motorista",
      descricao: `Deseja realmente excluir o motorista "${m.nome}"?`,
      aoConfirmar: () => {
        setFrotaBase((prev) => ({
          ...prev,
          motoristas: (prev.motoristas || []).filter((item) => Number(item.id) !== Number(m.id)),
        }));
        notificar(`Motorista ${m.nome} excluído do sistema.`);
      },
    });
  };

  const salvarNovoMotorista = (e) => {
    e.preventDefault();
    if (!nomeMotorista.trim() || !cnhMotorista.trim() || !validadeCnh) return;
    if (motoristaEditandoId !== null) {
      setFrotaBase((prev) => ({
        ...prev,
        motoristas: (prev.motoristas || []).map((m) =>
          Number(m.id) === Number(motoristaEditandoId)
            ? { ...m, nome: nomeMotorista.trim(), cnh: cnhMotorista.trim(), modalidadeCnh, validadeCnh, telefone: telefoneMotorista.trim() || "—" }
            : m
        ),
      }));
      setModalMotoristaAberto(false);
      setMotoristaEditandoId(null);
      notificar(`Motorista ${nomeMotorista.trim()} atualizado.`);
      return;
    }
    const novo = { id: Date.now(), empresaId: empresaEfetivaId, nome: nomeMotorista.trim(), cnh: cnhMotorista.trim(), modalidadeCnh, validadeCnh, telefone: telefoneMotorista.trim() || "—", ativo: true };
    setFrotaBase((prev) => ({ ...prev, motoristas: [novo, ...(prev.motoristas || [])] }));
    setSolMotoristaId(novo.id);
    setNomeMotorista("");
    setCnhMotorista("");
    setTelefoneMotorista("");
    setModalMotoristaAberto(false);
    setModuloAtivo("motoristas");
    setAbaAtiva("operacao");
    notificar(`Motorista ${novo.nome} (CNH ${novo.modalidadeCnh}) cadastrado.`);
  };

  // Solicitações
  const abrirModalSolicitacao = (veiculoInicialId) => {
    const vId = veiculoInicialId || (veiculoSelecionado ? veiculoSelecionado.id : veiculosEmpresa[0]?.id || 1);
    const v = mapaVeiculos[Number(vId)];
    setSolicitacaoEditandoId(null);
    setSolMotoristaId(motoristasEmpresa[0]?.id || 1);
    setSolVeiculoId(vId);
    setSolDestino("");
    setSolDataSaida("2026-12-26");
    setSolKmSaida(String(v?.kmAtual ?? 0));
    setModalSolicitacaoAberto(true);
  };

  const abrirEditarSolicitacao = (s) => {
    setSolicitacaoEditandoId(s.id);
    setSolMotoristaId(Number(s.motoristaId || 1));
    setSolVeiculoId(Number(s.veiculoId || 1));
    setSolDestino(s.destino || "");
    setSolDataSaida(s.dataSaida || "2026-12-26");
    setSolKmSaida(String(s.kmSaida ?? 0));
    setModalSolicitacaoAberto(true);
  };

  const excluirSolicitacao = (s) => {
    solicitarConfirmacaoExclusao({
      titulo: "Confirmar exclusão de solicitação",
      descricao: `Deseja realmente excluir a solicitação ${s.codigo}?`,
      aoConfirmar: () => {
        setFrotaBase((prev) => ({
          ...prev,
          solicitacoesViagem: (prev.solicitacoesViagem || []).filter((item) => Number(item.id) !== Number(s.id)),
        }));
        notificar(`Solicitação ${s.codigo} excluída.`);
      },
    });
  };

  const criarSolicitacaoVinculo = (e) => {
    e.preventDefault();
    const vId = Number(solVeiculoId);
    const mId = Number(solMotoristaId);
    const kmSaidaNum = Number(solKmSaida || 0);

    if (solicitacaoEditandoId !== null) {
      setFrotaBase((prev) => ({
        ...prev,
        solicitacoesViagem: (prev.solicitacoesViagem || []).map((s) =>
          Number(s.id) === Number(solicitacaoEditandoId)
            ? { ...s, motoristaId: mId, veiculoId: vId, destino: solDestino.trim() || "Rota operacional", dataSaida: solDataSaida, kmSaida: kmSaidaNum }
            : s
        ),
      }));
      setModalSolicitacaoAberto(false);
      setSolicitacaoEditandoId(null);
      notificar("Solicitação atualizada.");
      return;
    }

    const nova = {
      id: Date.now(), empresaId: empresaEfetivaId, codigo: `SOL-${String(Date.now()).slice(-4)}`, motoristaId: mId, veiculoId: vId,
      destino: solDestino.trim() || "Rota operacional", dataSaida: solDataSaida, kmSaida: kmSaidaNum,
      kmRetorno: null, kmPercorridos: null, ocorrencias: "", checklistSaida: criarChecklistVazio(),
      checklistRetorno: criarChecklistVazio(), status: "EM_CURSO", dataDevolucao: null,
    };
    setFrotaBase((prev) => ({
      ...prev,
      solicitacoesViagem: [nova, ...(prev.solicitacoesViagem || [])],
      veiculos: prev.veiculos.map((v) =>
        Number(v.id) === vId ? { ...v, status: "Em rota", kmAtual: Math.max(Number(v.kmAtual || 0), kmSaidaNum) } : v
      ),
    }));
    setSolicitacaoDevolucaoId(nova.id);
    setVistoriaMotoristaId(mId);
    setVistoriaVeiculoId(vId);
    setKmSaidaForm(String(nova.kmSaida));
    setKmRetornoForm("");
    setKmPercorridosForm("");
    setOcorrenciasForm("");
    setChecklistSaidaForm(criarChecklistVazio());
    setChecklistRetornoForm(criarChecklistVazio());
    setModalSolicitacaoAberto(false);
    setModuloAtivo("devolucao");
    setAbaAtiva("operacao");
    notificar(`Solicitação ${nova.codigo} gerada.`);
  };

  const abrirDevolucaoSolicitacao = (sol) => {
    if (!sol) return;
    setSolicitacaoDevolucaoId(sol.id);
    setVistoriaMotoristaId(Number(sol.motoristaId || motoristasEmpresa[0]?.id || 1));
    setVistoriaVeiculoId(Number(sol.veiculoId || veiculosEmpresa[0]?.id || 1));
    setKmSaidaForm(sol.kmSaida != null ? String(sol.kmSaida) : "");
    setKmRetornoForm(sol.kmRetorno != null ? String(sol.kmRetorno) : "");
    setKmPercorridosForm(sol.kmPercorridos != null ? String(sol.kmPercorridos) : "");
    setOcorrenciasForm(sol.ocorrencias || "");
    setChecklistSaidaForm({ ...criarChecklistVazio(), ...(sol.checklistSaida || {}) });
    setChecklistRetornoForm({ ...criarChecklistVazio(), ...(sol.checklistRetorno || {}) });
    setModuloAtivo("devolucao");
    setAbaAtiva("operacao");
  };

  const cancelarSolicitacaoSemUso = () => {
    const solAlvo = solicitacoesEmpresa.find((s) => Number(s.id) === Number(solicitacaoDevolucaoId));
    const vId = Number(vistoriaVeiculoId || solAlvo?.veiculoId || 0);
    setFrotaBase((prev) => ({
      ...prev,
      solicitacoesViagem: (prev.solicitacoesViagem || []).map((s) =>
        solAlvo && Number(s.id) === Number(solAlvo.id)
          ? { ...s, status: "CANCELADA", ocorrencias: ocorrenciasForm.trim() || "Cancelada — veículo não utilizado." }
          : s
      ),
      veiculos: prev.veiculos.map((v) => (Number(v.id) === vId ? { ...v, status: "Ativo" } : v)),
    }));
    notificar("Solicitação cancelada (veículo não utilizado) e devolvido a Ativo.");
  };

  const confirmarDevolucaoEVistoria = (e) => {
    e.preventDefault();
    const solAlvo = solicitacoesEmpresa.find((s) => Number(s.id) === Number(solicitacaoDevolucaoId));
    const vId = Number(vistoriaVeiculoId || solAlvo?.veiculoId || 0);
    const mId = Number(vistoriaMotoristaId || solAlvo?.motoristaId || 0);
    const saidaNum = kmSaidaForm === "" ? 0 : Number(kmSaidaForm);
    const retornoNum = kmRetornoForm === "" ? null : Number(kmRetornoForm);
    const percorridosNum = kmPercorridosForm === "" ? null : Number(kmPercorridosForm);
    if (retornoNum !== null && retornoNum < saidaNum) {
      notificar("O KM de retorno não pode ser menor que o KM de saída.");
      return;
    }
    const hoje = new Date().toISOString().slice(0, 10);
    setFrotaBase((prev) => {
      const listaAtual = prev.solicitacoesViagem || [];
      const existe = solAlvo && listaAtual.some((s) => Number(s.id) === Number(solAlvo.id));
      const atualizada = {
        id: solAlvo?.id || Date.now(), empresaId: empresaEfetivaId, codigo: solAlvo?.codigo || `SOL-${String(Date.now()).slice(-4)}`,
        motoristaId: mId, veiculoId: vId, destino: solAlvo?.destino || "Vistoria e devolução",
        dataSaida: solAlvo?.dataSaida || hoje, kmSaida: saidaNum, kmRetorno: retornoNum,
        kmPercorridos: percorridosNum, ocorrencias: ocorrenciasForm.trim(),
        checklistSaida: { ...checklistSaidaForm }, checklistRetorno: { ...checklistRetornoForm },
        status: "DEVOLVIDA", dataDevolucao: hoje,
      };
      return {
        ...prev,
        solicitacoesViagem: existe
          ? listaAtual.map((s) => (Number(s.id) === Number(solAlvo.id) ? atualizada : s))
          : [atualizada, ...listaAtual],
        veiculos: prev.veiculos.map((v) =>
          Number(v.id) === vId ? { ...v, kmAtual: retornoNum === null ? v.kmAtual : retornoNum, status: "Ativo" } : v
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
    const alvo = veiculoParaBaixa;
    solicitarConfirmacaoExclusao({
      titulo: "Confirmar baixa / exclusão de veículo",
      descricao: `Deseja realmente excluir/baixar o veículo ${alvo.placa} — ${alvo.modelo}?`,
      aoConfirmar: () => {
        const idAlvo = Number(alvo.id);
        const registroBaixa = {
          id: Date.now(), empresaId: alvo.empresaId, veiculoId: idAlvo,
          placa: alvo.placa, modelo: alvo.modelo, kmFinal: Number(alvo.kmAtual || 0),
          motivo: motivoBaixa, data: dataBaixa, observacao: observacaoBaixa.trim(), responsavel: labelPerfil(perfilLogado),
        };
        const restantes = frotaBase.veiculos.filter((v) => Number(v.id) !== idAlvo);
        setFrotaBase((prev) => ({ ...prev, veiculos: restantes, baixasVeiculos: [registroBaixa, ...(prev.baixasVeiculos || [])] }));
        setVeiculosMarcadosIds((prev) => prev.filter((id) => Number(id) !== idAlvo));
        if (Number(veiculoSelecionadoId) === idAlvo) {
          const proximo = restantes.find((v) => Number(v.empresaId) === Number(empresaEfetivaId));
          setVeiculoSelecionadoId(proximo ? proximo.id : null);
          setVeiculoIdLancamento(proximo ? proximo.id : null);
        }
        setVeiculoParaBaixa(null);
        notificar(`Veículo ${registroBaixa.placa} excluído (${labelMotivoBaixa(registroBaixa.motivo)}).`);
      },
    });
  };

  const handleAbrirRelatorioDoDashboard = (codigo) => {
    if (!podeRelatorios) {
      notificar("Acesso a relatórios bloqueado para o perfil Executor.");
      return;
    }
    setRelatorioAtivo(codigo || "R01");
    setAbaAtiva("relatorios");
  };

  const handleAcaoOperacao = (acao, event) => {
    event?.currentTarget?.blur?.();
    if (acao.exigeRelatorios && !podeRelatorios) {
      notificar("Acesso a relatórios bloqueado para o perfil Executor.");
      return;
    }
    if (acao.id === "veiculos") return abrirCadastroVeiculo();
    if (acao.id === "motoristas") return abrirCadastroMotorista();
    if (acao.id === "consultar-motoristas") {
      setModuloAtivo("motoristas");
      setAbaAtiva("operacao");
      return;
    }
    if (acao.id === "vincular-motorista") return abrirModalSolicitacao(veiculoSelecionado?.id);
    if (acao.id === "consultar-veiculo") {
      setModuloAtivo("consultar-veiculo");
      setAbaAtiva("operacao");
      return;
    }
    setModuloAtivo(acao.id);
    setRelatorioAtivo(acao.relatorio || "R01");
    setAbaAtiva(acao.id === "relatorios" ? "relatorios" : "operacao");
  };

  const handleMenuLateral = (item, event) => {
    event?.currentTarget?.blur?.();
    if (item.exigeRelatorios && !podeRelatorios) {
      notificar("Acesso a BI e relatórios bloqueado para o perfil Executor.");
      return;
    }
    setModuloAtivo(item.id);
    setRelatorioAtivo(item.relatorio || "R01");
    setAbaAtiva("operacao");
  };

  const nomeDoVeiculo = (id) => {
    const v = mapaVeiculos[Number(id)];
    if (v) return `${v.placa} — ${v.modelo}`;
    const baixado = baixasEmpresa.find((b) => Number(b.veiculoId) === Number(id));
    return baixado ? `${baixado.placa} — ${baixado.modelo} (Baixado)` : `Veículo #${id}`;
  };

  const nomeDoMotorista = (id) => {
    const m = mapaMotoristas[Number(id)];
    return m ? `${m.nome} (CNH ${m.modalidadeCnh})` : `Motorista #${id}`;
  };

  const renderSeletorVeiculoLancamento = () => (
    <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>
      Veículo do lançamento
      <select
        value={veiculoIdLancamento ?? veiculoSelecionado?.id ?? ""}
        onChange={(e) => setVeiculoIdLancamento(Number(e.target.value))}
        style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }}
      >
        {veiculosEmpresa.map((v) => (
          <option key={v.id} value={v.id}>{v.placa} — {v.modelo}</option>
        ))}
      </select>
    </label>
  );

  // CRUDs operacionais
  const lancarAbastecimentoDireto = (e) => {
    e.preventDefault();
    const alvoId = Number(veiculoIdLancamento || veiculoSelecionado?.id || veiculosEmpresa[0]?.id);
    if (!alvoId) return;
    if (abastEditandoId !== null) {
      setFrotaBase((prev) => ({
        ...prev,
        abastecimentos: prev.abastecimentos.map((a) =>
          Number(a.id) === Number(abastEditandoId)
            ? { ...a, veiculoId: alvoId, data: dataAbast, tipo: tipoAbast, quantidade: Number(qtdAbast || 0), valorTotal: Number(valorAbast || 0) }
            : a
        ),
      }));
      setAbastEditandoId(null);
      setVeiculoSelecionadoId(alvoId);
      notificar(`Abastecimento atualizado (${nomeDoVeiculo(alvoId)}).`);
      return;
    }
    const novo = {
      id: Date.now(), empresaId: empresaEfetivaId, veiculoId: alvoId, data: dataAbast,
      tipo: tipoAbast, quantidade: Number(qtdAbast || 0), valorTotal: Number(valorAbast || 0),
    };
    setFrotaBase((prev) => ({ ...prev, abastecimentos: [novo, ...prev.abastecimentos] }));
    notificar(`Abastecimento registrado para ${nomeDoVeiculo(alvoId)}.`);
  };

  const editarAbastecimento = (a) => {
    setAbastEditandoId(a.id);
    prepararVeiculoEdicao(a);
    setDataAbast(a.data || "2026-12-26");
    setTipoAbast(a.tipo || "DIESEL");
    setQtdAbast(String(a.quantidade ?? 0));
    setValorAbast(String(a.valorTotal ?? 0));
  };

  const excluirAbastecimento = (a) => {
    solicitarConfirmacaoExclusao({
      titulo: "Confirmar exclusão de abastecimento",
      descricao: `Deseja excluir o abastecimento de ${nomeDoVeiculo(a.veiculoId)} em ${a.data}?`,
      aoConfirmar: () => {
        setFrotaBase((prev) => ({
          ...prev,
          abastecimentos: prev.abastecimentos.filter((item) => Number(item.id) !== Number(a.id)),
        }));
        if (Number(abastEditandoId) === Number(a.id)) setAbastEditandoId(null);
        notificar("Abastecimento excluído.");
      },
    });
  };

  const lancarTrocaOleo = (e) => {
    e.preventDefault();
    const alvoId = Number(veiculoIdLancamento || veiculoSelecionado?.id || veiculosEmpresa[0]?.id);
    if (!alvoId) return;
    const kmBase = kmOleo === "" ? Number(mapaVeiculos[alvoId]?.kmAtual || 0) : Number(kmOleo);
    if (oleoEditandoId !== null) {
      setFrotaBase((prev) => ({
        ...prev,
        trocasOleo: (prev.trocasOleo || []).map((t) =>
          Number(t.id) === Number(oleoEditandoId)
            ? {
                ...t, veiculoId: alvoId, dataTroca: dataOleo, kmTroca: kmBase,
                intervaloDias: Math.max(1, Number(intervaloDiasOleo || 180)),
                intervaloKm: Math.max(100, Number(intervaloKmOleo || 15000)),
                oleo: tipoOleo.trim() || "15W40", valorTotal: Number(valorOleo || 0),
              }
            : t
        ),
      }));
      setOleoEditandoId(null);
      setKmOleo("");
      setVeiculoSelecionadoId(alvoId);
      notificar(`Troca de óleo atualizada (${nomeDoVeiculo(alvoId)}).`);
      return;
    }
    const nova = {
      id: Date.now(), empresaId: empresaEfetivaId, veiculoId: alvoId, dataTroca: dataOleo, kmTroca: kmBase,
      intervaloDias: Math.max(1, Number(intervaloDiasOleo || 180)),
      intervaloKm: Math.max(100, Number(intervaloKmOleo || 15000)),
      oleo: tipoOleo.trim() || "15W40", valorTotal: Number(valorOleo || 0),
    };
    setFrotaBase((prev) => ({ ...prev, trocasOleo: [nova, ...(prev.trocasOleo || [])] }));
    setKmOleo("");
    notificar(`Troca de óleo registrada para ${nomeDoVeiculo(alvoId)}.`);
  };

  const editarTrocaOleo = (t) => {
    setOleoEditandoId(t.id);
    prepararVeiculoEdicao(t);
    setDataOleo(t.dataTroca || "2026-12-26");
    setKmOleo(String(t.kmTroca ?? 0));
    setIntervaloDiasOleo(String(t.intervaloDias ?? 180));
    setIntervaloKmOleo(String(t.intervaloKm ?? 15000));
    setTipoOleo(t.oleo || "15W40");
    setValorOleo(String(t.valorTotal ?? 0));
  };

  const excluirTrocaOleo = (t) => {
    solicitarConfirmacaoExclusao({
      titulo: "Confirmar exclusão de troca de óleo",
      descricao: `Deseja excluir a troca de óleo de ${nomeDoVeiculo(t.veiculoId)}?`,
      aoConfirmar: () => {
        setFrotaBase((prev) => ({
          ...prev,
          trocasOleo: (prev.trocasOleo || []).filter((item) => Number(item.id) !== Number(t.id)),
        }));
        if (Number(oleoEditandoId) === Number(t.id)) setOleoEditandoId(null);
        notificar("Troca de óleo excluída.");
      },
    });
  };

  const lancarBateriaVeiculo = (e) => {
    e.preventDefault();
    const alvoEdicaoId = Number(veiculoIdLancamento || veiculoSelecionado?.id || veiculosEmpresa[0]?.id);
    if (bateriaEditandoId !== null) {
      setFrotaBase((prev) => ({
        ...prev,
        baterias: (prev.baterias || []).map((b) =>
          Number(b.id) === Number(bateriaEditandoId)
            ? { ...b, veiculoId: alvoEdicaoId, data: dataLancamento, marca: marcaBateria, amperagem: amperagemBateria, valorTotal: Number(valorBateria || 0) }
            : b
        ),
      }));
      setBateriaEditandoId(null);
      setVeiculoSelecionadoId(alvoEdicaoId);
      notificar(`Bateria atualizada (${nomeDoVeiculo(alvoEdicaoId)}).`);
      return;
    }
    const destinos = idsAlvoLancamento.length > 0 ? idsAlvoLancamento : alvoEdicaoId ? [alvoEdicaoId] : [];
    if (destinos.length === 0) return;
    const baseTime = Date.now();
    const novos = destinos.map((vId, idx) => ({
      id: baseTime + idx, empresaId: empresaEfetivaId, veiculoId: vId, data: dataLancamento,
      marca: marcaBateria, amperagem: amperagemBateria, valorTotal: Number(valorBateria || 0),
    }));
    setFrotaBase((prev) => ({ ...prev, baterias: [...novos, ...(prev.baterias || [])] }));
    notificar(`Troca de bateria lançada para ${novos.length} veículo(s).`);
  };

  const editarBateria = (b) => {
    setAbaManutencao("lancamentos");
    setAbaLancamentoManutencao("bateria");
    setBateriaEditandoId(b.id);
    prepararVeiculoEdicao(b);
    setDataLancamento(b.data || "2026-12-26");
    setMarcaBateria(b.marca || "Moura");
    setAmperagemBateria(b.amperagem || "150Ah");
    setValorBateria(String(b.valorTotal ?? 0));
  };

  const excluirBateria = (b) => {
    solicitarConfirmacaoExclusao({
      titulo: "Confirmar exclusão de bateria",
      descricao: `Deseja excluir o registro de bateria de ${nomeDoVeiculo(b.veiculoId)}?`,
      aoConfirmar: () => {
        setFrotaBase((prev) => ({ ...prev, baterias: (prev.baterias || []).filter((item) => Number(item.id) !== Number(b.id)) }));
        if (Number(bateriaEditandoId) === Number(b.id)) setBateriaEditandoId(null);
        notificar("Registro de bateria excluído.");
      },
    });
  };

  const lancarPneuVeiculo = (e) => {
    e.preventDefault();
    const alvoEdicaoId = Number(veiculoIdLancamento || veiculoSelecionado?.id || veiculosEmpresa[0]?.id);
    if (pneuEditandoId !== null) {
      setFrotaBase((prev) => ({
        ...prev,
        pneus: (prev.pneus || []).map((p) =>
          Number(p.id) === Number(pneuEditandoId)
            ? { ...p, veiculoId: alvoEdicaoId, data: dataLancamento, marca: marcaPneu, medida: medidaPneu, posicao: posicaoPneu, valorTotal: Number(valorPneu || 0) }
            : p
        ),
      }));
      setPneuEditandoId(null);
      setVeiculoSelecionadoId(alvoEdicaoId);
      notificar(`Registro de pneu atualizado (${nomeDoVeiculo(alvoEdicaoId)}).`);
      return;
    }
    const destinos = idsAlvoLancamento.length > 0 ? idsAlvoLancamento : alvoEdicaoId ? [alvoEdicaoId] : [];
    if (destinos.length === 0) return;
    const baseTime = Date.now();
    const novos = destinos.map((vId, idx) => ({
      id: baseTime + idx, empresaId: empresaEfetivaId, veiculoId: vId, data: dataLancamento,
      marca: marcaPneu, medida: medidaPneu, posicao: posicaoPneu,
      kmTroca: Number(mapaVeiculos[vId]?.kmAtual || 0), valorTotal: Number(valorPneu || 0),
    }));
    setFrotaBase((prev) => ({ ...prev, pneus: [...novos, ...(prev.pneus || [])] }));
    notificar(`Pneu lançado para ${novos.length} veículo(s).`);
  };

  const editarPneu = (p) => {
    setAbaManutencao("lancamentos");
    setAbaLancamentoManutencao("pneus");
    setPneuEditandoId(p.id);
    prepararVeiculoEdicao(p);
    setDataLancamento(p.data || "2026-12-26");
    setMarcaPneu(p.marca || "Michelin");
    setMedidaPneu(p.medida || "295/80 R22.5");
    setPosicaoPneu(p.posicao || "Dianteiro Esquerdo");
    setValorPneu(String(p.valorTotal ?? 0));
  };

  const excluirPneu = (p) => {
    solicitarConfirmacaoExclusao({
      titulo: "Confirmar exclusão de pneu",
      descricao: `Deseja excluir o registro de pneu de ${nomeDoVeiculo(p.veiculoId)}?`,
      aoConfirmar: () => {
        setFrotaBase((prev) => ({ ...prev, pneus: (prev.pneus || []).filter((item) => Number(item.id) !== Number(p.id)) }));
        if (Number(pneuEditandoId) === Number(p.id)) setPneuEditandoId(null);
        notificar("Registro de pneu excluído.");
      },
    });
  };

  const lancarRevisaoMaoObra = (e) => {
    e.preventDefault();
    const maoObra = Number(valorMaoObra || 0);
    const pecas = Number(valorPecasRevisao || 0);
    const alvoEdicaoId = Number(veiculoIdLancamento || veiculoSelecionado?.id || veiculosEmpresa[0]?.id);
    if (revisaoEditandoId !== null) {
      setFrotaBase((prev) => ({
        ...prev,
        manutencoes: prev.manutencoes.map((m) =>
          Number(m.id) === Number(revisaoEditandoId)
            ? {
                ...m, veiculoId: alvoEdicaoId, data: dataLancamento,
                descricao: `${descricaoRevisao} (Mão de obra: ${formatarMoeda(maoObra, moeda, taxaEur)})`,
                valorMaoObra: maoObra, valorTotal: maoObra + pecas,
              }
            : m
        ),
      }));
      setRevisaoEditandoId(null);
      setVeiculoSelecionadoId(alvoEdicaoId);
      notificar(`Revisão atualizada (${nomeDoVeiculo(alvoEdicaoId)}).`);
      return;
    }
    const destinos = idsAlvoLancamento.length > 0 ? idsAlvoLancamento : alvoEdicaoId ? [alvoEdicaoId] : [];
    if (destinos.length === 0) return;
    const baseTime = Date.now();
    const novos = destinos.map((vId, idx) => ({
      id: baseTime + idx, empresaId: empresaEfetivaId, veiculoId: vId, data: dataLancamento, categoria: "REVISAO_MAO_DE_OBRA",
      descricao: `${descricaoRevisao} (Mão de obra: ${formatarMoeda(maoObra, moeda, taxaEur)})`,
      valorMaoObra: maoObra, valorTotal: maoObra + pecas,
    }));
    setFrotaBase((prev) => ({ ...prev, manutencoes: [...novos, ...prev.manutencoes] }));
    notificar(`Revisão com mão de obra lançada para ${novos.length} veículo(s).`);
  };

  const editarRevisao = (m) => {
    setAbaManutencao("lancamentos");
    setAbaLancamentoManutencao("revisao");
    setRevisaoEditandoId(m.id);
    prepararVeiculoEdicao(m);
    setDataLancamento(m.data || "2026-12-26");
    setDescricaoRevisao(String(m.descricao || "").replace(/\s*\(Mão de obra:.*\)$/i, ""));
    const mao = Number(m.valorMaoObra || 0);
    const total = Number(m.valorTotal || 0);
    setValorMaoObra(String(mao));
    setValorPecasRevisao(String(Math.max(0, total - mao)));
  };

  const excluirRevisao = (m) => {
    solicitarConfirmacaoExclusao({
      titulo: "Confirmar exclusão de manutenção",
      descricao: `Deseja excluir a manutenção de ${nomeDoVeiculo(m.veiculoId)}?`,
      aoConfirmar: () => {
        setFrotaBase((prev) => ({ ...prev, manutencoes: prev.manutencoes.filter((item) => Number(item.id) !== Number(m.id)) }));
        if (Number(revisaoEditandoId) === Number(m.id)) setRevisaoEditandoId(null);
        notificar("Manutenção excluída.");
      },
    });
  };

  const lancarEncargoVeiculo = (e) => {
    e.preventDefault();
    const alvoEdicaoId = Number(veiculoIdLancamento || veiculoSelecionado?.id || veiculosEmpresa[0]?.id);
    if (encargoEditandoId !== null) {
      setFrotaBase((prev) => ({
        ...prev,
        encargosVeiculo: (prev.encargosVeiculo || []).map((enc) =>
          Number(enc.id) === Number(encargoEditandoId)
            ? { ...enc, veiculoId: alvoEdicaoId, data: dataLancamento, tipo: tipoEncargo, provedor: seguradoraOuOrgao, vencimento: vencimentoEncargo, valorTotal: Number(valorEncargo || 0) }
            : enc
        ),
      }));
      setEncargoEditandoId(null);
      setVeiculoSelecionadoId(alvoEdicaoId);
      notificar(`${tipoEncargo} atualizado (${nomeDoVeiculo(alvoEdicaoId)}).`);
      return;
    }
    const destinos = idsAlvoLancamento.length > 0 ? idsAlvoLancamento : alvoEdicaoId ? [alvoEdicaoId] : [];
    if (destinos.length === 0) return;
    const baseTime = Date.now();
    const novos = destinos.map((vId, idx) => ({
      id: baseTime + idx, empresaId: empresaEfetivaId, veiculoId: vId, data: dataLancamento,
      tipo: tipoEncargo, provedor: seguradoraOuOrgao, vencimento: vencimentoEncargo, valorTotal: Number(valorEncargo || 0),
    }));
    setFrotaBase((prev) => ({ ...prev, encargosVeiculo: [...novos, ...(prev.encargosVeiculo || [])] }));
    notificar(`${tipoEncargo} lançado para ${novos.length} veículo(s).`);
  };

  const editarEncargo = (enc) => {
    setAbaManutencao("lancamentos");
    const tipoLower = String(enc.tipo || "LICENCIAMENTO").toLowerCase();
    setAbaLancamentoManutencao(["seguro", "ipva", "licenciamento", "pedagio"].includes(tipoLower) ? tipoLower : "licenciamento");
    setEncargoEditandoId(enc.id);
    prepararVeiculoEdicao(enc);
    setTipoEncargo(enc.tipo || "LICENCIAMENTO");
    setSeguradoraOuOrgao(enc.provedor || "");
    setVencimentoEncargo(enc.vencimento || "2027-06-30");
    setValorEncargo(String(enc.valorTotal ?? 0));
  };

  const excluirEncargo = (enc) => {
    solicitarConfirmacaoExclusao({
      titulo: "Confirmar exclusão de encargo",
      descricao: `Deseja excluir ${enc.tipo} de ${nomeDoVeiculo(enc.veiculoId)}?`,
      aoConfirmar: () => {
        setFrotaBase((prev) => ({ ...prev, encargosVeiculo: (prev.encargosVeiculo || []).filter((item) => Number(item.id) !== Number(enc.id)) }));
        if (Number(encargoEditandoId) === Number(enc.id)) setEncargoEditandoId(null);
        notificar("Encargo excluído.");
      },
    });
  };

  const lancarDepreciacaoVeiculo = (e) => {
    e.preventDefault();
    const valorBem = Number(valorBemDep || 0);
    const residual = Number(valorResidualDep || 0);
    const vida = Math.max(1, Number(vidaUtilAnosDep || 1));
    const anos = Math.max(0, Number(anosDecorridosDep || 0));
    const anual = Math.max(0, (valorBem - residual) / vida);
    const acumulada = Math.min(Math.max(0, valorBem - residual), anual * anos);
    const contabil = Math.max(residual, valorBem - acumulada);
    const alvoEdicaoId = Number(veiculoIdLancamento || veiculoSelecionado?.id || veiculosEmpresa[0]?.id);

    if (depEditandoId !== null) {
      setFrotaBase((prev) => ({
        ...prev,
        depreciacoes: (prev.depreciacoes || []).map((d) =>
          Number(d.id) === Number(depEditandoId)
            ? { ...d, veiculoId: alvoEdicaoId, data: dataLancamento, valorBem, residual, vida, anos, anual, acumulada, contabil }
            : d
        ),
      }));
      setDepEditandoId(null);
      setVeiculoSelecionadoId(alvoEdicaoId);
      notificar(`Depreciação atualizada (${nomeDoVeiculo(alvoEdicaoId)}).`);
      return;
    }
    const destinos = idsAlvoLancamento.length > 0 ? idsAlvoLancamento : alvoEdicaoId ? [alvoEdicaoId] : [];
    if (destinos.length === 0) return;
    const baseTime = Date.now();
    const novos = destinos.map((vId, idx) => ({
      id: baseTime + idx, empresaId: empresaEfetivaId, veiculoId: vId, data: dataLancamento,
      valorBem, residual, vida, anos, anual, acumulada, contabil,
    }));
    setFrotaBase((prev) => ({ ...prev, depreciacoes: [...novos, ...(prev.depreciacoes || [])] }));
    notificar(`Depreciação registrada para ${novos.length} veículo(s).`);
  };

  const editarDepreciacao = (d) => {
    setDepEditandoId(d.id);
    prepararVeiculoEdicao(d);
    setValorBemDep(String(d.valorBem ?? 0));
    setValorResidualDep(String(d.residual ?? 0));
    setVidaUtilAnosDep(String(d.vida ?? 5));
    setAnosDecorridosDep(String(d.anos ?? 1));
  };

  const excluirDepreciacao = (d) => {
    solicitarConfirmacaoExclusao({
      titulo: "Confirmar exclusão de depreciação",
      descricao: `Deseja excluir a depreciação de ${nomeDoVeiculo(d.veiculoId)}?`,
      aoConfirmar: () => {
        setFrotaBase((prev) => ({ ...prev, depreciacoes: (prev.depreciacoes || []).filter((item) => Number(item.id) !== Number(d.id)) }));
        if (Number(depEditandoId) === Number(d.id)) setDepEditandoId(null);
        notificar("Depreciação excluída.");
      },
    });
  };

  const lancarMultaVeiculo = (e) => {
    e.preventDefault();
    const alvoId = Number(veiculoIdLancamento || veiculoSelecionado?.id || veiculosEmpresa[0]?.id);
    if (!alvoId) return;
    if (multaEditandoId !== null) {
      setFrotaBase((prev) => ({
        ...prev,
        multas: (prev.multas || []).map((m) =>
          Number(m.id) === Number(multaEditandoId)
            ? {
                ...m, veiculoId: alvoId, data: dataMulta, auto: autoMulta.trim() || "—",
                descricao: descricaoMulta.trim() || "Infração de trânsito",
                pontos: Number(pontosMulta || 0), valorTotal: Number(valorMulta || 0),
              }
            : m
        ),
      }));
      setMultaEditandoId(null);
      setVeiculoSelecionadoId(alvoId);
      notificar(`Multa atualizada (${nomeDoVeiculo(alvoId)}).`);
      return;
    }
    const nova = {
      id: Date.now(), empresaId: empresaEfetivaId, veiculoId: alvoId, data: dataMulta,
      auto: autoMulta.trim() || `AIT-${String(Date.now()).slice(-5)}`,
      descricao: descricaoMulta.trim() || "Infração de trânsito",
      pontos: Number(pontosMulta || 0), valorTotal: Number(valorMulta || 0),
    };
    setFrotaBase((prev) => ({ ...prev, multas: [nova, ...(prev.multas || [])] }));
    setAutoMulta("");
    notificar(`Multa lançada para ${nomeDoVeiculo(alvoId)}.`);
  };

  const editarMulta = (m) => {
    setMultaEditandoId(m.id);
    prepararVeiculoEdicao(m);
    setDataMulta(m.data || "2026-12-26");
    setAutoMulta(m.auto || "");
    setDescricaoMulta(m.descricao || "");
    setPontosMulta(String(m.pontos ?? 0));
    setValorMulta(String(m.valorTotal ?? 0));
  };

  const excluirMulta = (m) => {
    solicitarConfirmacaoExclusao({
      titulo: "Confirmar exclusão de multa",
      descricao: `Deseja excluir a multa ${m.auto} de ${nomeDoVeiculo(m.veiculoId)}?`,
      aoConfirmar: () => {
        setFrotaBase((prev) => ({ ...prev, multas: (prev.multas || []).filter((item) => Number(item.id) !== Number(m.id)) }));
        if (Number(multaEditandoId) === Number(m.id)) setMultaEditandoId(null);
        notificar("Multa excluída.");
      },
    });
  };

  const renderBarraFiltroVeiculos = () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 14, alignItems: "center" }}>
      <select
        aria-label="Filtrar veículos"
        value={veiculoSelecionadoId || ""}
        onChange={(e) => {
          const val = e.target.value ? Number(e.target.value) : null;
          setVeiculoSelecionadoId(val);
          if (val) {
            setVeiculoIdLancamento(val);
            setVeiculosMarcadosIds([val]);
          }
        }}
        style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid var(--borda)", minWidth: 260 }}
      >
        <option value="">Todos os veículos ({veiculosEmpresa.length})</option>
        {veiculosEmpresa.map((v) => (
          <option key={v.id} value={v.id}>{v.placa} — {v.modelo}</option>
        ))}
      </select>
      {veiculoSelecionadoId && (
        <button type="button" className="btn-secondary" onClick={() => setVeiculoSelecionadoId(null)}>
          Limpar filtro
        </button>
      )}
    </div>
  );

  const renderPainelAbastecimento = () => {
    const total = abastecimentosFiltrados.reduce((s, a) => s + Number(a.valorTotal || 0), 0);
    return (
      <section className="panel" style={{ marginBottom: 18 }}>
        <div className="dash-card-header">
          <div>
            <h2 style={{ margin: 0 }}>Abastecimento {veiculoSelecionado ? `— ${veiculoSelecionado.placa}` : ""}</h2>
            <p className="muted">Módulo independente de manutenção para registro, troca de carro, atualização e exclusão.</p>
          </div>
          {podeRelatorios && (
            <button type="button" className="btn-outline-sm" onClick={() => handleAbrirRelatorioDoDashboard("R15")}>Abrir R15</button>
          )}
        </div>
        {renderBarraFiltroVeiculos()}
        <form onSubmit={lancarAbastecimentoDireto} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12, marginBottom: 16 }}>
          {renderSeletorVeiculoLancamento()}
          <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Data<input type="date" value={dataAbast} onChange={(e) => setDataAbast(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
          <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Combustível<select value={tipoAbast} onChange={(e) => setTipoAbast(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }}><option value="DIESEL">DIESEL</option><option value="GASOLINA">GASOLINA</option><option value="ELETRICA">ELETRICA</option></select></label>
          <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Litros / kWh<input type="number" step="0.1" value={qtdAbast} onChange={(e) => setQtdAbast(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
          <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Valor Total<input type="number" step="0.01" value={valorAbast} onChange={(e) => setValorAbast(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
          <div style={{ display: "flex", alignItems: "end", gap: 6 }}>
            <button type="submit" className="btn-primary" style={{ flex: 1 }}>{abastEditandoId ? "Atualizar" : "Registrar"}</button>
            {abastEditandoId && <button type="button" className="btn-secondary" onClick={() => setAbastEditandoId(null)}>Cancelar</button>}
          </div>
        </form>
        <p className="muted" style={{ marginBottom: 10 }}><strong>{abastecimentosFiltrados.length}</strong> registro(s) · Total: <strong>{formatarMoeda(total, moeda, taxaEur)}</strong></p>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Carro que usou</th><th>Data</th><th>Tipo</th><th>Quantidade</th><th>Valor Total</th><th>Ações</th></tr></thead>
            <tbody>
              {abastecimentosFiltrados.map((a) => (
                <tr key={a.id}>
                  <td><strong>{nomeDoVeiculo(a.veiculoId)}</strong></td><td>{a.data}</td><td>{a.tipo}</td><td>{a.quantidade}</td><td>{formatarMoeda(a.valorTotal, moeda, taxaEur)}</td>
                  <td>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      <button type="button" className="btn-secondary" onClick={() => editarAbastecimento(a)}>✏️ Refazer / Trocar Carro</button>
                      <button type="button" className="btn-secondary" style={{ color: "#b91c1c", borderColor: "#fecaca", background: "#fef2f2" }} onClick={() => excluirAbastecimento(a)}>🗑️ Excluir</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    );
  };

  const renderPainelTrocaOleo = () => {
    const kmAtualAlvo = mapaVeiculos[Number(veiculoIdLancamento || veiculoSelecionado?.id)]?.kmAtual ?? 0;
    return (
      <section className="panel" style={{ marginBottom: 18 }}>
        <div className="dash-card-header">
          <div>
            <h2 style={{ margin: 0 }}>Troca de Óleo {veiculoSelecionado ? `— ${veiculoSelecionado.placa}` : ""}</h2>
            <p className="muted">Alerta automático de vencimento por <strong>data</strong> e por <strong>KM rodado</strong>.</p>
          </div>
          {podeRelatorios && (
            <button type="button" className="btn-outline-sm" onClick={() => handleAbrirRelatorioDoDashboard("R09")}>Abrir R09</button>
          )}
        </div>
        {alertasOleoEmpresa.length > 0 && (
          <div style={{ marginBottom: 14, padding: 12, borderRadius: 10, background: "#fef2f2", border: "1px solid #fecaca", color: "#991b1b" }}>
            <strong>Alertas ativos de óleo ({alertasOleoEmpresa.length}):</strong>{" "}
            {alertasOleoEmpresa.map((a) => `${a.placa} — ${a.resumo}`).join(" | ")}
          </div>
        )}
        {renderBarraFiltroVeiculos()}
        <form onSubmit={lancarTrocaOleo} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12, marginBottom: 16 }}>
          {renderSeletorVeiculoLancamento()}
          <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Data da Troca<input type="date" value={dataOleo} onChange={(e) => setDataOleo(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
          <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>KM da Troca (atual: {Number(kmAtualAlvo).toLocaleString("pt-BR")})<input type="number" value={kmOleo} onChange={(e) => setKmOleo(e.target.value)} placeholder={String(kmAtualAlvo)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
          <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Validade (dias)<input type="number" min="1" value={intervaloDiasOleo} onChange={(e) => setIntervaloDiasOleo(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
          <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Validade (KM)<input type="number" min="100" value={intervaloKmOleo} onChange={(e) => setIntervaloKmOleo(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
          <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Tipo de Óleo<input type="text" value={tipoOleo} onChange={(e) => setTipoOleo(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
          <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Valor<input type="number" step="0.01" value={valorOleo} onChange={(e) => setValorOleo(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
          <div style={{ display: "flex", alignItems: "end", gap: 6 }}>
            <button type="submit" className="btn-primary" style={{ flex: 1 }}>{oleoEditandoId ? "Atualizar" : "Salvar"}</button>
            {oleoEditandoId && <button type="button" className="btn-secondary" onClick={() => setOleoEditandoId(null)}>Cancelar</button>}
          </div>
        </form>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Veículo</th><th>Óleo</th><th>Venc. Data</th><th>Venc. KM</th><th>Alerta</th><th>Valor</th><th>Ações</th></tr></thead>
            <tbody>
              {trocasOleoFiltradas.map((t) => {
                const v = mapaVeiculos[Number(t.veiculoId)];
                const alerta = avaliarAlertaOleo(t, v?.kmAtual);
                const cor = alerta.nivel === "VENCIDO" ? { bg: "#fee2e2", fg: "#991b1b" } : alerta.nivel === "PROXIMO" ? { bg: "#fef9c3", fg: "#854d0e" } : { bg: "#dcfce7", fg: "#166534" };
                return (
                  <tr key={t.id}>
                    <td><strong>{nomeDoVeiculo(t.veiculoId)}</strong></td>
                    <td>{t.oleo}</td>
                    <td>{alerta.dataVenc}</td>
                    <td>{Number(alerta.kmVenc).toLocaleString("pt-BR")} km</td>
                    <td><span className="status-pill" style={{ background: cor.bg, color: cor.fg }}>{alerta.resumo}</span></td>
                    <td>{formatarMoeda(t.valorTotal, moeda, taxaEur)}</td>
                    <td>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <button type="button" className="btn-secondary" onClick={() => editarTrocaOleo(t)}>✏️ Refazer / Trocar Carro</button>
                        <button type="button" className="btn-secondary" style={{ color: "#b91c1c", borderColor: "#fecaca", background: "#fef2f2" }} onClick={() => excluirTrocaOleo(t)}>🗑️ Excluir</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    );
  };

  const renderPainelDepreciacao = () => {
    const valorBem = Number(valorBemDep || 0);
    const residual = Number(valorResidualDep || 0);
    const vida = Math.max(1, Number(vidaUtilAnosDep || 1));
    const anos = Math.max(0, Number(anosDecorridosDep || 0));
    const anual = Math.max(0, (valorBem - residual) / vida);
    const acumulada = Math.min(Math.max(0, valorBem - residual), anual * anos);
    const contabil = Math.max(residual, valorBem - acumulada);

    return (
      <section className="panel" style={{ marginBottom: 18 }}>
        <div className="dash-card-header">
          <div>
            <h2 style={{ margin: 0 }}>Depreciação da Frota {veiculoSelecionado ? `— ${veiculoSelecionado.placa}` : ""}</h2>
            <p className="muted">Cálculo linear por vida útil, edição, exclusão e histórico salvo por veículo.</p>
          </div>
          {podeRelatorios && (
            <button type="button" className="btn-outline-sm" onClick={() => handleAbrirRelatorioDoDashboard("R12")}>Abrir R12</button>
          )}
        </div>
        <form onSubmit={lancarDepreciacaoVeiculo} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12, marginBottom: 16 }}>
          {renderSeletorVeiculoLancamento()}
          <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Valor do Bem<input type="number" step="0.01" value={valorBemDep} onChange={(e) => setValorBemDep(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
          <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Valor Residual<input type="number" step="0.01" value={valorResidualDep} onChange={(e) => setValorResidualDep(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
          <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Vida Útil (anos)<input type="number" min="1" value={vidaUtilAnosDep} onChange={(e) => setVidaUtilAnosDep(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
          <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Anos Decorridos<input type="number" min="0" value={anosDecorridosDep} onChange={(e) => setAnosDecorridosDep(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
          <div style={{ display: "flex", alignItems: "end", gap: 6 }}>
            <button type="submit" className="btn-primary" style={{ flex: 1 }}>{depEditandoId ? "Atualizar" : "Registrar"}</button>
            {depEditandoId && <button type="button" className="btn-secondary" onClick={() => setDepEditandoId(null)}>Cancelar</button>}
          </div>
        </form>
        <div className="metrics-grid" style={{ marginBottom: 16 }}>
          <div className="metric-card"><h3>Depreciação Anual</h3><div className="big-value">{formatarMoeda(anual, moeda, taxaEur)}</div></div>
          <div className="metric-card"><h3>Depreciação Acumulada</h3><div className="big-value">{formatarMoeda(acumulada, moeda, taxaEur)}</div></div>
          <div className="metric-card"><h3>Valor Contábil Atual</h3><div className="big-value">{formatarMoeda(contabil, moeda, taxaEur)}</div></div>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Veículo</th><th>Data</th><th>Anual</th><th>Acumulada</th><th>Valor Contábil</th><th>Ações</th></tr></thead>
            <tbody>
              {depreciacoesFiltradas.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: "center", color: "var(--muted)" }}>Nenhuma depreciação registrada para o filtro.</td></tr>
              ) : (
                depreciacoesFiltradas.map((d) => (
                  <tr key={d.id}>
                    <td><strong>{nomeDoVeiculo(d.veiculoId)}</strong></td><td>{d.data}</td><td>{formatarMoeda(d.anual, moeda, taxaEur)}</td><td>{formatarMoeda(d.acumulada, moeda, taxaEur)}</td><td>{formatarMoeda(d.contabil, moeda, taxaEur)}</td>
                    <td>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <button type="button" className="btn-secondary" onClick={() => editarDepreciacao(d)}>✏️ Editar / Trocar Carro</button>
                        <button type="button" className="btn-secondary" style={{ color: "#b91c1c", borderColor: "#fecaca", background: "#fef2f2" }} onClick={() => excluirDepreciacao(d)}>🗑️ Excluir</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    );
  };

  const renderPainelDespesas = () => {
    const soma = (lista) => lista.reduce((s, i) => s + Number(i.valorTotal || 0), 0);
    const totalComb = soma(abastecimentosFiltrados);
    const totalOleo = soma(trocasOleoFiltradas);
    const totalManut = soma(manutencoesFiltradas);
    const totalPneus = soma(pneusFiltrados);
    const totalBat = soma(bateriasFiltradas);
    const totalEnc = soma(encargosFiltrados);
    const totalMultas = soma(multasFiltradas);
    const totalGeral = totalComb + totalOleo + totalManut + totalPneus + totalBat + totalEnc + totalMultas;

    const linhasPorVeiculo = veiculosEmpresa.map((v) => {
      const id = Number(v.id);
      const daEmpresa = (lista) => lista.filter((x) => Number(x.empresaId) === Number(empresaEfetivaId) && Number(x.veiculoId) === id);
      const comb = soma(daEmpresa(frotaBase.abastecimentos));
      const oleo = soma(daEmpresa(frotaBase.trocasOleo || []));
      const manut = soma(daEmpresa(frotaBase.manutencoes));
      const pneu = soma(daEmpresa(frotaBase.pneus || []));
      const bat = soma(daEmpresa(frotaBase.baterias || []));
      const enc = soma(daEmpresa(frotaBase.encargosVeiculo || []));
      const multa = soma(daEmpresa(frotaBase.multas || []));
      const total = comb + oleo + manut + pneu + bat + enc + multa;
      return { id, placa: v.placa, modelo: v.modelo, comb, oleo, manut, pneu, bat, enc, multa, total };
    });

    return (
      <section className="panel" style={{ marginBottom: 18 }}>
        <div className="dash-card-header">
          <div>
            <h2 style={{ margin: 0 }}>Despesas da Frota {veiculoSelecionado ? `— ${veiculoSelecionado.placa}` : ""}</h2>
            <p className="muted">Consolidado total e detalhamento por veículo.</p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" className="btn-secondary" onClick={() => setModuloAtivo("manutencao")}>Ir para Manutenção</button>
            {podeRelatorios && (
              <button type="button" className="btn-outline-sm" onClick={() => handleAbrirRelatorioDoDashboard("R10")}>Abrir R10</button>
            )}
          </div>
        </div>
        {renderBarraFiltroVeiculos()}
        <div className="metrics-grid" style={{ marginBottom: 16 }}>
          <div className="metric-card"><h3>Total Geral</h3><div className="big-value">{formatarMoeda(totalGeral, moeda, taxaEur)}</div></div>
          <div className="metric-card"><h3>Abastecimento</h3><div className="big-value">{formatarMoeda(totalComb, moeda, taxaEur)}</div></div>
          <div className="metric-card"><h3>Óleo, Manut. &amp; Pneus</h3><div className="big-value">{formatarMoeda(totalOleo + totalManut + totalPneus, moeda, taxaEur)}</div></div>
          <div className="metric-card"><h3>Baterias, Enc. &amp; Multas</h3><div className="big-value">{formatarMoeda(totalBat + totalEnc + totalMultas, moeda, taxaEur)}</div></div>
        </div>
        <h3 style={{ color: "var(--azul-marinho)", fontSize: "1rem", marginBottom: 8 }}>Detalhamento por Veículo</h3>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Veículo</th><th>Combustível</th><th>Óleo</th><th>Manutenção</th><th>Pneus</th><th>Baterias</th><th>Encargos</th><th>Multas</th><th>Total</th></tr></thead>
            <tbody>
              {linhasPorVeiculo.map((r) => (
                <tr key={r.id}>
                  <td><strong>{r.placa}</strong> — {r.modelo}</td>
                  <td>{formatarMoeda(r.comb, moeda, taxaEur)}</td>
                  <td>{formatarMoeda(r.oleo, moeda, taxaEur)}</td>
                  <td>{formatarMoeda(r.manut, moeda, taxaEur)}</td>
                  <td>{formatarMoeda(r.pneu, moeda, taxaEur)}</td>
                  <td>{formatarMoeda(r.bat, moeda, taxaEur)}</td>
                  <td>{formatarMoeda(r.enc, moeda, taxaEur)}</td>
                  <td>{formatarMoeda(r.multa, moeda, taxaEur)}</td>
                  <td><strong>{formatarMoeda(r.total, moeda, taxaEur)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    );
  };

  const renderPainelMultas = () => {
    const total = multasFiltradas.reduce((s, m) => s + Number(m.valorTotal || 0), 0);
    return (
      <section className="panel" style={{ marginBottom: 18 }}>
        <div className="dash-card-header">
          <div>
            <h2 style={{ margin: 0 }}>Multas da Frota {veiculoSelecionado ? `— ${veiculoSelecionado.placa}` : ""}</h2>
            <p className="muted">Selecione o veículo para lançar, editar ou excluir infrações.</p>
          </div>
          {podeRelatorios && (
            <button type="button" className="btn-outline-sm" onClick={() => handleAbrirRelatorioDoDashboard("R11")}>Abrir R11</button>
          )}
        </div>
        {renderBarraFiltroVeiculos()}
        <form onSubmit={lancarMultaVeiculo} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12, marginBottom: 16 }}>
          {renderSeletorVeiculoLancamento()}
          <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Data<input type="date" value={dataMulta} onChange={(e) => setDataMulta(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
          <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Auto / AIT<input type="text" value={autoMulta} onChange={(e) => setAutoMulta(e.target.value)} placeholder="Ex.: AIT-9021" style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
          <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Descrição<input type="text" value={descricaoMulta} onChange={(e) => setDescricaoMulta(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
          <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Pontos<input type="number" min="0" value={pontosMulta} onChange={(e) => setPontosMulta(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
          <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Valor<input type="number" step="0.01" value={valorMulta} onChange={(e) => setValorMulta(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
          <div style={{ display: "flex", alignItems: "end", gap: 6 }}>
            <button type="submit" className="btn-primary" style={{ flex: 1 }}>{multaEditandoId ? "Atualizar" : "Lançar Multa"}</button>
            {multaEditandoId && <button type="button" className="btn-secondary" onClick={() => setMultaEditandoId(null)}>Cancelar</button>}
          </div>
        </form>
        <p className="muted" style={{ marginBottom: 10 }}><strong>{multasFiltradas.length}</strong> multa(s) · Total: <strong>{formatarMoeda(total, moeda, taxaEur)}</strong></p>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Veículo</th><th>Data</th><th>Auto</th><th>Descrição</th><th>Pontos</th><th>Valor</th><th>Ações</th></tr></thead>
            <tbody>
              {multasFiltradas.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: "center", color: "var(--muted)" }}>Nenhuma multa lançada para o filtro.</td></tr>
              ) : (
                multasFiltradas.map((m) => (
                  <tr key={m.id}>
                    <td><strong>{nomeDoVeiculo(m.veiculoId)}</strong></td><td>{m.data}</td><td>{m.auto}</td><td>{m.descricao}</td><td>{m.pontos} pts</td><td>{formatarMoeda(m.valorTotal, moeda, taxaEur)}</td>
                    <td>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <button type="button" className="btn-secondary" onClick={() => editarMulta(m)}>✏️ Editar / Trocar Carro</button>
                        <button type="button" className="btn-secondary" style={{ color: "#b91c1c", borderColor: "#fecaca", background: "#fef2f2" }} onClick={() => excluirMulta(m)}>🗑️ Excluir</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    );
  };

  const renderPainelCalendario = () => {
    const eventos = [];
    (frotaBase.trocasOleo || [])
      .filter((t) => Number(t.empresaId) === Number(empresaEfetivaId))
      .forEach((t) => {
        const v = mapaVeiculos[Number(t.veiculoId)];
        const alerta = avaliarAlertaOleo(t, v?.kmAtual);
        eventos.push({ id: `oleo-${t.id}`, veiculoId: t.veiculoId, data: alerta.dataVenc, tipo: "Troca de Óleo", detalhe: `${t.oleo} (${alerta.resumo})` });
      });
    (frotaBase.encargosVeiculo || [])
      .filter((e) => Number(e.empresaId) === Number(empresaEfetivaId))
      .forEach((e) => {
        eventos.push({ id: `enc-${e.id}`, veiculoId: e.veiculoId, data: e.vencimento || e.data, tipo: e.tipo, detalhe: e.provedor || "Vencimento" });
      });
    (frotaBase.solicitacoesViagem || [])
      .filter((s) => Number(s.empresaId) === Number(empresaEfetivaId))
      .forEach((s) => {
        eventos.push({ id: `sol-${s.id}`, veiculoId: s.veiculoId, data: s.dataSaida, tipo: `Solicitação (${s.status})`, detalhe: `${s.codigo} — ${s.destino}` });
      });
    const filtrados = eventos
      .filter((ev) => (!veiculoSelecionadoId ? true : Number(ev.veiculoId) === Number(veiculoSelecionadoId)))
      .sort((a, b) => String(a.data || "").localeCompare(String(b.data || "")));

    return (
      <section className="panel" style={{ marginBottom: 18 }}>
        <div className="dash-card-header">
          <div>
            <h2 style={{ margin: 0 }}>Calendário de Revisões e Vistorias</h2>
            <p className="muted">Agenda consolidada de vencimentos de óleo, encargos e saídas/vistorias.</p>
          </div>
          {podeRelatorios && (
            <button type="button" className="btn-outline-sm" onClick={() => handleAbrirRelatorioDoDashboard("R09")}>Abrir R09</button>
          )}
        </div>
        {renderBarraFiltroVeiculos()}
        <div className="table-wrap">
          <table>
            <thead><tr><th>Data</th><th>Veículo</th><th>Evento</th><th>Detalhes</th></tr></thead>
            <tbody>
              {filtrados.length === 0 ? (
                <tr><td colSpan={4} style={{ textAlign: "center", color: "var(--muted)" }}>Nenhum evento agendado para o filtro.</td></tr>
              ) : (
                filtrados.map((ev) => (
                  <tr key={ev.id}>
                    <td><strong>{ev.data || "—"}</strong></td><td>{nomeDoVeiculo(ev.veiculoId)}</td><td>{ev.tipo}</td><td>{ev.detalhe}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    );
  };

  const renderPainelMotoristasESolicitacoes = () => (
    <section className="panel" style={{ marginBottom: 18 }}>
      <div className="dash-card-header">
        <div>
          <h2 style={{ margin: 0 }}>Motoristas e Solicitações de Viagem</h2>
          <p className="muted">Cadastro, atualização (refazer), exclusão de motoristas, validade da CNH e vínculo com veículo.</p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button type="button" className="btn-secondary" onClick={abrirCadastroMotorista}>Cadastrar Motorista</button>
          <button type="button" className="btn-primary" onClick={() => abrirModalSolicitacao(veiculoSelecionado?.id)}>Vincular Motorista / Solicitação</button>
        </div>
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 12, flexWrap: "wrap" }}>
        <input
          type="text"
          value={buscaMotoristaConsulta}
          onChange={(e) => setBuscaMotoristaConsulta(e.target.value)}
          placeholder="Buscar motorista por nome, CNH, categoria ou telefone..."
          style={{ flex: "1 1 280px", padding: "9px 12px", borderRadius: 8, border: "1px solid var(--borda)", background: "#fff" }}
        />
        {buscaMotoristaConsulta && (
          <button type="button" className="btn-secondary" onClick={() => setBuscaMotoristaConsulta("")}>Limpar busca</button>
        )}
      </div>

      <h3 style={{ color: "var(--azul-marinho)", fontSize: "1rem", marginBottom: 8 }}>Motoristas Cadastrados ({motoristasConsultaFiltrados.length})</h3>
      <div className="table-wrap" style={{ marginBottom: 18 }}>
        <table>
          <thead><tr><th>Nome</th><th>CNH</th><th>Modalidade</th><th>Validade CNH</th><th>Status</th><th>Telefone</th><th>Ações</th></tr></thead>
          <tbody>
            {motoristasConsultaFiltrados.length === 0 ? (
              <tr><td colSpan={7} style={{ textAlign: "center", color: "var(--muted)" }}>Nenhum motorista encontrado.</td></tr>
            ) : (
              motoristasConsultaFiltrados.map((m) => {
                const st = statusCnh(m.validadeCnh);
                return (
                  <tr key={m.id}>
                    <td><strong>{m.nome}</strong></td><td>{m.cnh}</td><td>Categoria {m.modalidadeCnh}</td><td>{m.validadeCnh}</td>
                    <td><span className="status-pill" style={{ background: st.vencida ? "#fee2e2" : "#dcfce7", color: st.vencida ? "#991b1b" : "#166534" }}>{st.texto}</span></td>
                    <td>{m.telefone}</td>
                    <td>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <button type="button" className="btn-secondary" onClick={() => abrirEditarMotorista(m)}>✏️ Refazer / Atualizar</button>
                        <button type="button" className="btn-secondary" style={{ color: "#b91c1c", borderColor: "#fecaca", background: "#fef2f2" }} onClick={() => excluirMotorista(m)}>🗑️ Excluir</button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      <h3 style={{ color: "var(--azul-marinho)", fontSize: "1rem", marginBottom: 8 }}>Solicitações Vinculadas ({solicitacoesEmpresa.length})</h3>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Solicitação</th><th>Motorista</th><th>Veículo</th><th>KM Saída</th><th>KM Retorno</th><th>Status</th><th>Ação</th></tr></thead>
          <tbody>
            {solicitacoesEmpresa.map((s) => (
              <tr key={s.id}>
                <td><strong>{s.codigo}</strong></td><td>{nomeDoMotorista(s.motoristaId)}</td><td>{nomeDoVeiculo(s.veiculoId)}</td>
                <td>{Number(s.kmSaida || 0).toLocaleString("pt-BR")} km</td>
                <td>{s.kmRetorno != null ? `${Number(s.kmRetorno).toLocaleString("pt-BR")} km` : "Pendente"}</td>
                <td>{s.status}</td>
                <td>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <button type="button" className="btn-secondary" onClick={() => abrirDevolucaoSolicitacao(s)}>Devolução / Vistoria</button>
                    <button type="button" className="btn-secondary" onClick={() => abrirEditarSolicitacao(s)}>✏️ Refazer / Trocar Carro</button>
                    <button type="button" className="btn-secondary" style={{ color: "#b91c1c", borderColor: "#fecaca", background: "#fef2f2" }} onClick={() => excluirSolicitacao(s)}>🗑️ Excluir</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );

  const renderPainelDevolucaoEVistoria = () => {
    const solAtual = solicitacoesEmpresa.find((s) => Number(s.id) === Number(solicitacaoDevolucaoId)) || null;
    return (
      <section className="panel folha-vistoria-print" style={{ marginBottom: 18 }}>
        <div className="dash-card-header">
          <div>
            <h2 style={{ margin: 0 }}>Folha de Vistoria e Devolução {solAtual ? `— ${solAtual.codigo}` : ""}</h2>
            <p className="muted no-print">Se o veículo não foi usado, clique em <strong>Cancelar / Não Usado</strong> para liberar o carro.</p>
          </div>
          <div className="no-print" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" className="btn-secondary" onClick={() => window.print()}>Imprimir Folha</button>
            <button type="button" className="btn-secondary" onClick={() => abrirModalSolicitacao(veiculoSelecionado?.id)}>Nova Solicitação</button>
          </div>
        </div>
        <form onSubmit={confirmarDevolucaoEVistoria}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12, marginBottom: 14 }}>
            <label style={{ display: "grid", gap: 4, fontSize: "0.88rem", fontWeight: 600 }}>Solicitação vinculada<select value={solAtual ? solAtual.id : ""} onChange={(e) => { const escolhida = solicitacoesEmpresa.find((s) => Number(s.id) === Number(e.target.value)); if (escolhida) abrirDevolucaoSolicitacao(escolhida); }} style={{ padding: 9, borderRadius: 8, border: "1px solid var(--borda)" }}><option value="">Preenchimento avulso</option>{solicitacoesEmpresa.map((s) => <option key={s.id} value={s.id}>{s.codigo} ({s.status})</option>)}</select></label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.88rem", fontWeight: 600 }}>Motorista<select required value={vistoriaMotoristaId} onChange={(e) => setVistoriaMotoristaId(Number(e.target.value))} style={{ padding: 9, borderRadius: 8, border: "1px solid var(--borda)" }}>{motoristasEmpresa.map((m) => <option key={m.id} value={m.id}>{m.nome} — CNH {m.modalidadeCnh}</option>)}</select></label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.88rem", fontWeight: 600 }}>Veículo<select required value={vistoriaVeiculoId} onChange={(e) => setVistoriaVeiculoId(Number(e.target.value))} style={{ padding: 9, borderRadius: 8, border: "1px solid var(--borda)" }}>{veiculosEmpresa.map((v) => <option key={v.id} value={v.id}>{v.placa} — {v.modelo}</option>)}</select></label>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginBottom: 14 }}>
            <label style={{ display: "grid", gap: 4, fontSize: "0.88rem", fontWeight: 600 }}>KM de saída<input type="number" required value={kmSaidaForm} onChange={(e) => setKmSaidaForm(e.target.value)} style={{ padding: 9, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.88rem", fontWeight: 600 }}>KM de retorno<input type="number" value={kmRetornoForm} onChange={(e) => setKmRetornoForm(e.target.value)} style={{ padding: 9, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.88rem", fontWeight: 600 }}>KM percorrido<input type="number" value={kmPercorridosForm} onChange={(e) => setKmPercorridosForm(e.target.value)} style={{ padding: 9, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
          </div>
          <label style={{ display: "grid", gap: 4, fontSize: "0.88rem", fontWeight: 600, marginBottom: 14 }}>Ocorrências do trajeto<textarea rows={3} value={ocorrenciasForm} onChange={(e) => setOcorrenciasForm(e.target.value)} placeholder="Descreva avarias, atrasos, multas, cancelamento ou intercorrências..." style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)", fontFamily: "inherit" }} /></label>
          <h3 style={{ color: "var(--azul-marinho)", fontSize: "1rem", marginBottom: 8 }}>Checklist de Vistoria — Saída e Retorno</h3>
          <div className="table-wrap" style={{ marginBottom: 16 }}>
            <table>
              <thead><tr><th>Item de Vistoria</th><th style={{ width: 120, textAlign: "center" }}>Saída</th><th style={{ width: 120, textAlign: "center" }}>Retorno</th></tr></thead>
              <tbody>
                {CHECKLIST_ITENS.map((item) => (
                  <tr key={item.id}>
                    <td>{item.label}</td>
                    <td style={{ textAlign: "center" }}><input type="checkbox" checked={Boolean(checklistSaidaForm[item.id])} onChange={(e) => setChecklistSaidaForm((prev) => ({ ...prev, [item.id]: e.target.checked }))} /></td>
                    <td style={{ textAlign: "center" }}><input type="checkbox" checked={Boolean(checklistRetornoForm[item.id])} onChange={(e) => setChecklistRetornoForm((prev) => ({ ...prev, [item.id]: e.target.checked }))} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, flexWrap: "wrap" }}>
            <button type="button" className="btn-secondary" onClick={cancelarSolicitacaoSemUso}>Cancelar / Não Usado</button>
            {solAtual && (
              <button type="button" className="btn-secondary" style={{ color: "#b91c1c", borderColor: "#fecaca", background: "#fef2f2" }} onClick={() => excluirSolicitacao(solAtual)}>🗑️ Excluir</button>
            )}
            <button type="submit" className="btn-primary">Confirmar Devolução e Vistoria</button>
          </div>
        </form>
      </section>
    );
  };

  const renderPainelManutencaoCompleto = () => {
    const alvo = veiculoSelecionado || veiculosEmpresa[0];
    const resumoSelecao = idsAlvoLancamento.length > 1 ? `${idsAlvoLancamento.length} veículos marcados para lançamento` : alvo ? `${alvo.placa} — ${alvo.modelo}` : "Nenhum veículo";
    return (
      <section className="panel" style={{ marginBottom: 18 }}>
        <div className="dash-card-header">
          <div>
            <h2 style={{ margin: 0 }}>Manutenção e Lançamentos — {resumoSelecao}</h2>
            <p className="muted">Bateria, pneus, revisão com mão de obra, seguro, IPVA, licenciamento e pedágio — com troca de veículo e exclusão confirmada.</p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" className="btn-secondary" onClick={abrirCadastroVeiculo}>Cadastrar Veículo</button>
            {alvo && <button type="button" className="btn-secondary" style={{ color: "#b91c1c", borderColor: "#fecaca", background: "#fef2f2" }} onClick={() => abrirModalBaixaVeiculo(alvo)}>🗑️ Excluir / Baixa</button>}
            {podeRelatorios && (
              <button type="button" className="btn-outline-sm" onClick={() => handleAbrirRelatorioDoDashboard("R10")}>Abrir R10</button>
            )}
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
          <button type="button" className={abaManutencao === "lancamentos" ? "btn-primary" : "btn-secondary"} onClick={() => setAbaManutencao("lancamentos")}>Lançamentos</button>
          <button type="button" className={abaManutencao === "selecionar-veiculos" ? "btn-primary" : "btn-secondary"} onClick={() => setAbaManutencao("selecionar-veiculos")}>Selecionar Veículos ({veiculosMarcadosIds.length}/{veiculosEmpresa.length})</button>
        </div>

        {abaManutencao === "selecionar-veiculos" ? (
          <div style={{ marginBottom: 18, border: "1px solid var(--borda)", borderRadius: 12, padding: 14, background: "#f8fafc" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
              <input type="text" value={buscaVeiculoManutencao} onChange={(e) => setBuscaVeiculoManutencao(e.target.value)} placeholder="Buscar por placa, modelo ou status..." style={{ flex: "1 1 240px", padding: "9px 12px", borderRadius: 8, border: "1px solid var(--borda)", background: "#fff" }} />
              <button type="button" className="btn-secondary" onClick={marcarTodosFiltrados}>Marcar filtrados</button>
              <button type="button" className="btn-secondary" onClick={limparMarcacaoVeiculos}>Limpar</button>
              <button type="button" className="btn-primary" onClick={() => setAbaManutencao("lancamentos")}>Ir para Lançamentos</button>
            </div>
            <div className="table-wrap" style={{ maxHeight: 300, overflowY: "auto" }}>
              <table>
                <thead><tr><th>Marcar</th><th>Placa</th><th>Modelo</th><th>Status</th><th>KM Atual</th></tr></thead>
                <tbody>
                  {veiculosFiltradosBusca.map((v) => {
                    const marcado = veiculosMarcadosIds.includes(Number(v.id));
                    return (
                      <tr key={v.id} style={{ cursor: "pointer", background: marcado ? "#e8f1fb" : undefined }} onClick={() => alternarMarcacaoVeiculo(v.id)}>
                        <td><input type="checkbox" checked={marcado} onChange={() => {}} /></td>
                        <td><strong>{v.placa}</strong></td><td>{v.modelo}</td><td>{v.status}</td><td>{Number(v.kmAtual || 0).toLocaleString("pt-BR")} km</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
              {[
                { id: "revisao", label: "Revisão / Mão de Obra" },
                { id: "bateria", label: "Bateria" },
                { id: "pneus", label: "Pneus" },
                { id: "seguro", label: "Seguro" },
                { id: "ipva", label: "IPVA" },
                { id: "licenciamento", label: "Licenciamento" },
                { id: "pedagio", label: "Pedágio" },
              ].map((aba) => (
                <button key={aba.id} type="button" className={abaLancamentoManutencao === aba.id ? "btn-primary" : "btn-secondary"} onClick={() => {
                  setAbaLancamentoManutencao(aba.id);
                  if (aba.id === "seguro") { setTipoEncargo("SEGURO"); setSeguradoraOuOrgao("Porto Seguro"); }
                  else if (aba.id === "ipva") { setTipoEncargo("IPVA"); setSeguradoraOuOrgao("SEFAZ / DETRAN"); }
                  else if (aba.id === "licenciamento") { setTipoEncargo("LICENCIAMENTO"); setSeguradoraOuOrgao("DETRAN / CRLV"); }
                  else if (aba.id === "pedagio") { setTipoEncargo("PEDAGIO"); setSeguradoraOuOrgao("Concessionária / Tag"); }
                }}>{aba.label}</button>
              ))}
            </div>

            {abaLancamentoManutencao === "bateria" && (
              <form onSubmit={lancarBateriaVeiculo} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 12, marginBottom: 18 }}>
                {renderSeletorVeiculoLancamento()}
                <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Data<input type="date" value={dataLancamento} onChange={(e) => setDataLancamento(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
                <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Marca<input type="text" value={marcaBateria} onChange={(e) => setMarcaBateria(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
                <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Capacidade<input type="text" value={amperagemBateria} onChange={(e) => setAmperagemBateria(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
                <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Valor<input type="number" step="0.01" value={valorBateria} onChange={(e) => setValorBateria(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
                <div style={{ display: "flex", alignItems: "end", gap: 6 }}>
                  <button type="submit" className="btn-primary" style={{ flex: 1 }}>{bateriaEditandoId ? "Atualizar" : "Salvar Bateria"}</button>
                  {bateriaEditandoId && <button type="button" className="btn-secondary" onClick={() => setBateriaEditandoId(null)}>Cancelar</button>}
                </div>
              </form>
            )}
            {abaLancamentoManutencao === "pneus" && (
              <form onSubmit={lancarPneuVeiculo} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12, marginBottom: 18 }}>
                {renderSeletorVeiculoLancamento()}
                <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Marca<input type="text" value={marcaPneu} onChange={(e) => setMarcaPneu(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
                <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Medida<input type="text" value={medidaPneu} onChange={(e) => setMedidaPneu(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
                <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Posição<input type="text" value={posicaoPneu} onChange={(e) => setPosicaoPneu(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
                <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Valor<input type="number" step="0.01" value={valorPneu} onChange={(e) => setValorPneu(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
                <div style={{ display: "flex", alignItems: "end", gap: 6 }}>
                  <button type="submit" className="btn-primary" style={{ flex: 1 }}>{pneuEditandoId ? "Atualizar" : "Salvar Pneu"}</button>
                  {pneuEditandoId && <button type="button" className="btn-secondary" onClick={() => setPneuEditandoId(null)}>Cancelar</button>}
                </div>
              </form>
            )}
            {abaLancamentoManutencao === "revisao" && (
              <form onSubmit={lancarRevisaoMaoObra} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 12, marginBottom: 18 }}>
                {renderSeletorVeiculoLancamento()}
                <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Descrição<input type="text" value={descricaoRevisao} onChange={(e) => setDescricaoRevisao(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
                <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Mão de Obra<input type="number" step="0.01" value={valorMaoObra} onChange={(e) => setValorMaoObra(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
                <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Peças<input type="number" step="0.01" value={valorPecasRevisao} onChange={(e) => setValorPecasRevisao(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
                <div style={{ display: "flex", alignItems: "end", gap: 6 }}>
                  <button type="submit" className="btn-primary" style={{ flex: 1 }}>{revisaoEditandoId ? "Atualizar" : "Salvar Revisão"}</button>
                  {revisaoEditandoId && <button type="button" className="btn-secondary" onClick={() => setRevisaoEditandoId(null)}>Cancelar</button>}
                </div>
              </form>
            )}
            {["seguro", "ipva", "licenciamento", "pedagio"].includes(abaLancamentoManutencao) && (
              <form onSubmit={lancarEncargoVeiculo} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 12, marginBottom: 18 }}>
                {renderSeletorVeiculoLancamento()}
                <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Seguradora / Órgão<input type="text" value={seguradoraOuOrgao} onChange={(e) => setSeguradoraOuOrgao(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
                <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Vencimento<input type="date" value={vencimentoEncargo} onChange={(e) => setVencimentoEncargo(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
                <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Valor<input type="number" step="0.01" value={valorEncargo} onChange={(e) => setValorEncargo(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
                <div style={{ display: "flex", alignItems: "end", gap: 6 }}>
                  <button type="submit" className="btn-primary" style={{ flex: 1 }}>{encargoEditandoId ? "Atualizar" : `Salvar ${tipoEncargo}`}</button>
                  {encargoEditandoId && <button type="button" className="btn-secondary" onClick={() => setEncargoEditandoId(null)}>Cancelar</button>}
                </div>
              </form>
            )}
          </>
        )}

        <div className="table-wrap">
          <table>
            <thead><tr><th>Tipo</th><th>Carro</th><th>Data / Vencimento</th><th>Detalhe</th><th>Valor</th><th>Ações</th></tr></thead>
            <tbody>
              {manutencoesFiltradas.map((m) => (
                <tr key={`man-${m.id}`}>
                  <td><strong>Manutenção</strong></td><td>{nomeDoVeiculo(m.veiculoId)}</td><td>{m.data}</td><td>{m.descricao}</td><td>{formatarMoeda(m.valorTotal, moeda, taxaEur)}</td>
                  <td><div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}><button type="button" className="btn-secondary" onClick={() => editarRevisao(m)}>✏️ Refazer / Trocar Carro</button><button type="button" className="btn-secondary" style={{ color: "#b91c1c", borderColor: "#fecaca", background: "#fef2f2" }} onClick={() => excluirRevisao(m)}>🗑️ Excluir</button></div></td>
                </tr>
              ))}
              {pneusFiltrados.map((p) => (
                <tr key={`pne-${p.id}`}>
                  <td><strong>Pneus</strong></td><td>{nomeDoVeiculo(p.veiculoId)}</td><td>{p.data}</td><td>{p.marca} · {p.medida} · {p.posicao}</td><td>{formatarMoeda(p.valorTotal, moeda, taxaEur)}</td>
                  <td><div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}><button type="button" className="btn-secondary" onClick={() => editarPneu(p)}>✏️ Refazer / Trocar Carro</button><button type="button" className="btn-secondary" style={{ color: "#b91c1c", borderColor: "#fecaca", background: "#fef2f2" }} onClick={() => excluirPneu(p)}>🗑️ Excluir</button></div></td>
                </tr>
              ))}
              {bateriasFiltradas.map((b) => (
                <tr key={`bat-${b.id}`}>
                  <td><strong>Bateria</strong></td><td>{nomeDoVeiculo(b.veiculoId)}</td><td>{b.data}</td><td>{b.marca} · {b.amperagem}</td><td>{formatarMoeda(b.valorTotal, moeda, taxaEur)}</td>
                  <td><div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}><button type="button" className="btn-secondary" onClick={() => editarBateria(b)}>✏️ Refazer / Trocar Carro</button><button type="button" className="btn-secondary" style={{ color: "#b91c1c", borderColor: "#fecaca", background: "#fef2f2" }} onClick={() => excluirBateria(b)}>🗑️ Excluir</button></div></td>
                </tr>
              ))}
              {encargosFiltrados.map((enc) => (
                <tr key={`enc-${enc.id}`}>
                  <td><strong>{enc.tipo}</strong></td><td>{nomeDoVeiculo(enc.veiculoId)}</td><td>{enc.vencimento || enc.data}</td><td>{enc.provedor}</td><td>{formatarMoeda(enc.valorTotal, moeda, taxaEur)}</td>
                  <td><div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}><button type="button" className="btn-secondary" onClick={() => editarEncargo(enc)}>✏️ Refazer / Trocar Carro</button><button type="button" className="btn-secondary" style={{ color: "#b91c1c", borderColor: "#fecaca", background: "#fef2f2" }} onClick={() => excluirEncargo(enc)}>🗑️ Excluir</button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    );
  };

  const renderConteudoModulo = () => {
    if (moduloAtivo === "bi" && podeRelatorios) {
      return (
        <DashboardBIInterativo
          dadosFrota={frotaBase}
          empresaId={empresaAtual.id}
          empresaNome={empresaAtual.nome}
          moeda={moeda}
          taxaEur={taxaEur}
          veiculoSelecionadoId={veiculoSelecionadoId}
          onSelecionarVeiculo={(id) => setVeiculoSelecionadoId(id)}
          onVoltarOperacao={() => setModuloAtivo("veiculos")}
        />
      );
    }
    if (moduloAtivo === "combustivel") return renderPainelAbastecimento();
    if (moduloAtivo === "troca-oleo") return renderPainelTrocaOleo();
    if (moduloAtivo === "motoristas" || moduloAtivo === "solicitacoes") return renderPainelMotoristasESolicitacoes();
    if (moduloAtivo === "devolucao") return renderPainelDevolucaoEVistoria();
    if (moduloAtivo === "manutencao") return renderPainelManutencaoCompleto();
    if (moduloAtivo === "despesas") return renderPainelDespesas();
    if (moduloAtivo === "depreciacao") return renderPainelDepreciacao();
    if (moduloAtivo === "multas") return renderPainelMultas();
    if (moduloAtivo === "calendario") return renderPainelCalendario();

    if (moduloAtivo === "pneus") {
      const total = pneusFiltrados.reduce((s, p) => s + Number(p.valorTotal || 0), 0);
      return (
        <section className="panel" style={{ marginBottom: 18 }}>
          <div className="dash-card-header">
            <h2>Pneus Trocados {veiculoSelecionado ? `— ${veiculoSelecionado.placa}` : ""}</h2>
            {podeRelatorios && <button type="button" className="btn-outline-sm" onClick={() => handleAbrirRelatorioDoDashboard("R09")}>Abrir R09</button>}
          </div>
          {renderBarraFiltroVeiculos()}
          <p className="muted" style={{ marginBottom: 10 }}><strong>{pneusFiltrados.length}</strong> troca(s) · Total: <strong>{formatarMoeda(total, moeda, taxaEur)}</strong></p>
          <div className="table-wrap"><table><thead><tr><th>Carro / Placa</th><th>Data</th><th>Posição</th><th>Marca / Medida</th><th>KM</th><th>Valor</th><th>Ações</th></tr></thead><tbody>{pneusFiltrados.map((p) => <tr key={p.id}><td><strong>{nomeDoVeiculo(p.veiculoId)}</strong></td><td>{p.data}</td><td>{p.posicao}</td><td>{p.marca} · {p.medida}</td><td>{Number(p.kmTroca || 0).toLocaleString("pt-BR")} km</td><td>{formatarMoeda(p.valorTotal, moeda, taxaEur)}</td><td><div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}><button type="button" className="btn-secondary" onClick={() => { editarPneu(p); setModuloAtivo("manutencao"); }}>✏️ Refazer / Trocar Carro</button><button type="button" className="btn-secondary" style={{ color: "#b91c1c", borderColor: "#fecaca", background: "#fef2f2" }} onClick={() => excluirPneu(p)}>🗑️ Excluir</button></div></td></tr>)}</tbody></table></div>
        </section>
      );
    }

    if (moduloAtivo === "veiculos" || moduloAtivo === "consultar-veiculo" || moduloAtivo === "disponibilidade") {
      return (
        <section className="panel" style={{ marginBottom: 18 }}>
          <div className="dash-card-header">
            <div>
              <h2 style={{ margin: 0 }}>Consultar Veículo — {moduloAtivo === "consultar-veiculo" ? "Consulta Completa" : moduloMeta.label}</h2>
              <p className="muted">
                Nível: <strong>{planoEmpresaAtual.nome}</strong> · Frota:{" "}
                <strong>
                  {planoEmpresaAtual.limiteVeiculos === null
                    ? `${veiculosEmpresa.length} / Ilimitado`
                    : `${veiculosEmpresa.length} / ${planoEmpresaAtual.limiteVeiculos} veículos`}
                </strong>
              </p>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button type="button" className="btn-secondary" onClick={abrirCadastroVeiculo}>Cadastrar Veículo</button>
              <button type="button" className="btn-secondary" onClick={() => abrirModalSolicitacao(veiculoSelecionado?.id)}>Vincular Motorista</button>
              <button type="button" className="btn-outline-sm" onClick={() => { setModuloAtivo("manutencao"); setAbaManutencao("lancamentos"); }}>Manutenção / Lançamentos</button>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
            <input
              type="text"
              autoFocus={moduloAtivo === "consultar-veiculo"}
              value={buscaVeiculoConsulta}
              onChange={(e) => setBuscaVeiculoConsulta(e.target.value)}
              placeholder="Buscar veículo por placa, modelo ou status..."
              style={{ flex: "1 1 280px", padding: "9px 12px", borderRadius: 8, border: "1px solid var(--borda)", background: "#fff" }}
            />
            {buscaVeiculoConsulta && (
              <button type="button" className="btn-secondary" onClick={() => setBuscaVeiculoConsulta("")}>Limpar busca</button>
            )}
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Placa</th><th>Modelo</th><th>Status</th><th>KM Atual</th><th>Revisão</th><th>Ações</th></tr></thead>
              <tbody>
                {veiculosConsultaFiltrados.length === 0 ? (
                  <tr><td colSpan={6} style={{ textAlign: "center", color: "var(--muted)" }}>Nenhum veículo encontrado.</td></tr>
                ) : (
                  veiculosConsultaFiltrados.map((v) => (
                    <tr key={v.id} style={{ cursor: "pointer", background: Number(veiculoSelecionadoId) === Number(v.id) ? "#e8f1fb" : undefined }} onClick={() => setVeiculoSelecionadoId(v.id)}>
                      <td><strong>{v.placa}</strong></td><td>{v.modelo}</td><td>{v.status}</td>
                      <td>{Number(v.kmAtual || 0).toLocaleString("pt-BR")} km</td><td>{v.revisaoPendente ? "Pendente" : "Em dia"}</td>
                      <td>
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                          <button type="button" className="btn-secondary" onClick={(e) => { e.stopPropagation(); abrirEditarVeiculo(v); }}>✏️ Refazer / Atualizar</button>
                          <button type="button" className="btn-secondary" onClick={(e) => { e.stopPropagation(); abrirModalSolicitacao(v.id); }}>Solicitação</button>
                          <button type="button" className="btn-secondary" style={{ color: "#b91c1c", borderColor: "#fecaca", background: "#fef2f2" }} onClick={(e) => { e.stopPropagation(); abrirModalBaixaVeiculo(v); }}>🗑️ Excluir / Baixa</button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {baixasEmpresa.length > 0 && (
            <div style={{ marginTop: 18 }}>
              <h3 style={{ color: "var(--azul-marinho)", marginBottom: 8, fontSize: "1rem" }}>Histórico de Baixas / Exclusões ({baixasEmpresa.length})</h3>
              <div className="table-wrap"><table><thead><tr><th>Placa</th><th>Modelo</th><th>Motivo</th><th>Data</th><th>Observação</th></tr></thead><tbody>{baixasEmpresa.map((b) => <tr key={b.id}><td><strong>{b.placa}</strong></td><td>{b.modelo}</td><td>{labelMotivoBaixa(b.motivo)}</td><td>{b.data}</td><td>{b.observacao || "—"}</td></tr>)}</tbody></table></div>
            </div>
          )}
        </section>
      );
    }

    return (
      <section className="panel" style={{ marginBottom: 18 }}>
        <div className="dash-card-header">
          <h2>{moduloMeta.label} {veiculoSelecionado ? `— ${veiculoSelecionado.placa}` : ""}</h2>
          {podeRelatorios && <button type="button" className="btn-outline-sm" onClick={() => handleAbrirRelatorioDoDashboard(moduloMeta.relatorio)}>Abrir {moduloMeta.relatorio}</button>}
        </div>
        <p className="muted" style={{ marginBottom: 12 }}>{moduloMeta.resumo}</p>
        {renderBarraFiltroVeiculos()}
      </section>
    );
  };

  if (!logado) {
    const demoAtual = DEMO_MODULOS[abaDemo] || DEMO_MODULOS.visao;
    return (
      <div className="app-shell">
        <header>
          <div className="logo"><div className="logo-icon">M</div><div>MARGATTO&apos;S<span>FROTAS</span></div></div>
          <nav aria-label="Navegação do site">
            <button type="button" className="active" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>Início</button>
            <button type="button" onClick={() => document.getElementById("demonstracao-bi")?.scrollIntoView({ behavior: "smooth" })}>Recursos</button>
            <button type="button" onClick={() => document.getElementById("rodape-institucional")?.scrollIntoView({ behavior: "smooth" })}>Sobre</button>
          </nav>
          <div className="header-actions">
            <button type="button" className="btn-outline-sm" onClick={() => solicitarAcessoSistema("veiculos", "operacao")}>Entrar no Sistema</button>
          </div>
        </header>

        <main>
          <section className="hero">
            <div>
              <h1>Gestão completa de frotas, custos e indicadores BI</h1>
              <p>Controle veículos, abastecimentos, troca de óleo, manutenções preventivas, pneus e relatórios gerenciais R01–R18 em uma única plataforma empresarial.</p>
              <div className="hero-buttons">
                <button type="button" className="btn-primary" onClick={() => document.getElementById("demonstracao-bi")?.scrollIntoView({ behavior: "smooth" })}>Ver Demonstração</button>
                <button type="button" className="btn-secondary" onClick={() => solicitarAcessoSistema("veiculos", "relatorios")}>Catálogo R01–R18</button>
              </div>
            </div>
            <div className="hero-visual">
              <img src="https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=900&q=80" alt="Frota de veículos comerciais" />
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
                <button type="button" className={`dash-side-btn ${abaDemo === "visao" ? "active" : ""}`} onClick={() => setAbaDemo("visao")}><span>Visão Geral &amp; Custos</span><span>›</span></button>
                <button type="button" className={`dash-side-btn ${abaDemo === "pneus" ? "active" : ""}`} onClick={() => setAbaDemo("pneus")}><span>Controle de Pneus</span><span>›</span></button>
                <button type="button" className={`dash-side-btn ${abaDemo === "combustivel" ? "active" : ""}`} onClick={() => setAbaDemo("combustivel")}><span>Combustível &amp; Consumo</span><span>›</span></button>
                <button type="button" className={`dash-side-btn ${abaDemo === "relatorios" ? "active" : ""}`} onClick={() => setAbaDemo("relatorios")}><span>Relatórios R01–R18</span><span>›</span></button>
              </div>
              <div className="dash-main">
                <div className="dash-card">
                  <div className="dash-card-header">
                    <h4>{demoAtual.titulo}</h4>
                    <button type="button" className="btn-secondary" onClick={() => solicitarAcessoSistema("veiculos", abaDemo === "relatorios" ? "relatorios" : "operacao")}>Abrir no Painel</button>
                  </div>
                  <p className="muted">{demoAtual.descricao}</p>
                  <div className="dash-demo-chips">
                    {demoAtual.destaques.map((item) => (
                      <div key={item.titulo} className="dash-demo-chip">
                        <strong>{item.titulo}</strong>
                        <span>{item.detalhe}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>

        <footer id="rodape-institucional" className="site-footer">
          <div className="footer-grid">
            <div className="footer-brand">
              <div className="logo" style={{ color: "#ffffff" }}><div className="logo-icon">M</div><div>MARGATTO&apos;S<span>FROTAS</span></div></div>
              <p>Plataforma operacional e analítica para gestão de veículos, custos, manutenção preventiva e relatórios gerenciais.</p>
            </div>
            <div className="footer-col">
              <h4>Navegação</h4>
              <ul>
                <li><a href="#demonstracao-bi">Recursos &amp; Demonstração</a></li>
                <li><a href="#rodape-institucional">Sobre a Plataforma</a></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>Módulos</h4>
              <ul>
                <li><a href="#demonstracao-bi" onClick={() => setAbaDemo("visao")}>Visão Geral &amp; Custos</a></li>
                <li><a href="#demonstracao-bi" onClick={() => setAbaDemo("pneus")}>Pneus &amp; Óleo</a></li>
                <li><a href="#demonstracao-bi" onClick={() => setAbaDemo("combustivel")}>Abastecimento</a></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>Conformidade</h4>
              <ul>
                <li><a href="#demonstracao-bi" onClick={() => setAbaDemo("relatorios")}>Catálogo R01–R18</a></li>
                <li><a href="#rodape-institucional">Auditoria e Vistorias</a></li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© 2026 Margatto&apos;s Frotas. Todos os direitos reservados.</span>
            <span>Uberaba — MG · React + Vite</span>
          </div>
        </footer>

        {modalLoginAberto && (
          <div role="dialog" aria-modal="true" style={{ position: "fixed", inset: 0, background: "rgba(13, 27, 42, 0.65)", display: "grid", placeItems: "center", padding: 16, zIndex: 999 }} onClick={() => setModalLoginAberto(false)}>
            <form className="panel" style={{ width: "100%", maxWidth: 440 }} onSubmit={confirmarLogin} onClick={(e) => e.stopPropagation()}>
              <div className="dash-card-header"><h2 style={{ margin: 0 }}>Entrar no Painel</h2><button type="button" className="btn-secondary" onClick={() => setModalLoginAberto(false)}>Fechar</button></div>
              <div style={{ display: "grid", gap: 12, marginBottom: 16 }}>
                <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>
                  Perfil de Acesso
                  <select
                    value={perfilLogado}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPerfilLogado(val);
                      if (val === "super_admin") setUsuarioLogin("gestor@margatto.com.br");
                      else if (val === "diretor") setUsuarioLogin("diretor@margatto.com.br");
                      else if (val === "gerente") setUsuarioLogin("gerente@margatto.com.br");
                      else setUsuarioLogin("executor@margatto.com.br");
                    }}
                    style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }}
                  >
                    <option value="super_admin">Gestor do Sistema (SUPER_ADMIN)</option>
                    {PERFIS_USUARIO.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
                  </select>
                </label>
                {perfilLogado !== "super_admin" && (
                  <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>
                    Empresa
                    <select value={empresaId} onChange={(e) => setEmpresaId(Number(e.target.value))} style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }}>
                      {empresasDisponiveis.map((emp) => (
                        <option key={emp.id} value={emp.id}>
                          #{emp.id} — {emp.nome} (Nível {emp.nivel} · {emp.nivelAtivo ? "Ligado" : "Desligado"})
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>E-mail<input type="text" value={usuarioLogin} onChange={(e) => setUsuarioLogin(e.target.value)} style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
                <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>Senha<input type="password" value={senhaLogin} onChange={(e) => setSenhaLogin(e.target.value)} style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
              </div>
              {erroLogin && <p style={{ color: "#b91c1c", fontSize: "0.88rem" }}>{erroLogin}</p>}
              <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}><button type="button" className="btn-secondary" onClick={() => setModalLoginAberto(false)}>Cancelar</button><button type="submit" className="btn-primary">Confirmar Login</button></div>
            </form>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="app-shell app-shell--logado">
      <header className="topbar no-print">
        <div className="brand" style={{ cursor: "pointer" }} onClick={sairParaHome} title="Voltar para a página principal"><strong>MARGATTO&apos;S FROTAS</strong><span>Gestão Operacional e BI</span></div>
        <nav className="nav-acoes" aria-label="Navegação principal">
          <button type="button" className={abaAtiva === "operacao" ? "ativo" : ""} onClick={() => setAbaAtiva("operacao")}>Operação</button>
          {podeRelatorios && (
            <>
              <button type="button" className={abaAtiva === "dashboard" ? "ativo" : ""} onClick={() => setAbaAtiva("dashboard")}>Dashboard</button>
              <button type="button" className={abaAtiva === "relatorios" ? "ativo" : ""} onClick={() => setAbaAtiva("relatorios")}>Relatórios (R01–R18)</button>
            </>
          )}
          {podeEquipe && (
            <button type="button" className={abaAtiva === "equipe" ? "ativo" : ""} onClick={() => setAbaAtiva("equipe")}>Equipe</button>
          )}
          {isSuperAdmin && (
            <button type="button" className={abaAtiva === "saas" ? "ativo" : ""} onClick={() => setAbaAtiva("saas")}>Gestor do Sistema</button>
          )}
          {podeEquipe && <button type="button" className="btn-outline-sm" onClick={abrirCadastroUsuario}>Cadastrar Usuário</button>}
          {isSuperAdmin ? (
            <select aria-label="Selecionar empresa" value={empresaEfetivaId} onChange={(e) => { setEmpresaId(Number(e.target.value)); setVeiculoSelecionadoId(null); }}>
              {empresasDisponiveis.map((emp) => <option key={emp.id} value={emp.id}>#{emp.id} — {emp.nome}</option>)}
            </select>
          ) : (
            <span className="tenant-badge">Empresa #{empresaEfetivaId}</span>
          )}
          <button type="button" onClick={() => setMoeda((prev) => (prev === "BRL" ? "EUR" : "BRL"))}>{moeda}</button>
          <span className="tenant-badge">{isSuperAdmin ? "SUPER_ADMIN" : labelPerfil(perfilLogado)}</span>
          <button type="button" className="btn-outline-sm" onClick={sairParaHome}>Sair</button>
        </nav>
      </header>
      <main className="conteudo-principal">
        {mensagemToast && <p className="aviso-carregando no-print">{mensagemToast}</p>}
        {carregando && <p className="aviso-carregando no-print">Carregando base da frota...</p>}
        {abaAtiva === "saas" && isSuperAdmin && (
          <PainelGestorSistema
            empresas={empresasDisponiveis}
            onCadastrarEmpresa={handleCadastrarEmpresaSistema}
            onLigarNivelEmpresa={handleLigarNivelEmpresaSistema}
            onEnviarAcessoEmail={handleEnviarAcessoEmailSistema}
          />
        )}
        {abaAtiva === "equipe" && podeEquipe && (
          <GestaoFuncionariosEmpresaPanel
            empresa={empresaAtual}
            funcionarios={saasState.funcionarios || []}
            totalVeiculosAtivos={veiculosEmpresa.filter((v) => v.status !== "BAIXADO").length}
            onAdicionarFuncionario={handleAdicionarFuncionarioSaas}
            onAlternarAtivo={handleAlternarAtivoFuncionarioSaas}
          />
        )}
        {abaAtiva === "operacao" && (
          <>
            <section className="operacao-strip no-print" aria-label="Ações da operação">
              <div className="operacao-header">
                <strong>Operação — {empresaAtual.nome}</strong>
                <span>
                  Perfil: {isSuperAdmin ? "SUPER_ADMIN" : labelPerfil(perfilLogado)} · Nível {empresaAtual.nivel} ({empresaAtual.nivelAtivo ? "Ligado" : "Desligado"}) · Módulo ativo: {moduloMeta.label}
                  {veiculoSelecionado ? ` · Carro: ${veiculoSelecionado.placa}` : ""}
                </span>
              </div>
              <div className="operacao-botoes">
                {acoesOperacaoVisiveis.map((acao) => (
                  <button key={acao.id} type="button" className={moduloAtivo === acao.id ? "ativo" : ""} onClick={(e) => handleAcaoOperacao(acao, e)}>
                    {acao.label}
                  </button>
                ))}
                {podeEquipe && <button type="button" onClick={abrirCadastroUsuario}>Cadastrar Usuário</button>}
              </div>
            </section>
            <div className="workspace-grid">
              <aside className="painel-lateral no-print" aria-label="Painel da Empresa">
                <div className="painel-lateral-titulo">Painel da Empresa</div>
                <ul>
                  {menuLateralVisivel.map((item) => (
                    <li key={item.id}>
                      <button type="button" className={moduloAtivo === item.id ? "ativo" : ""} onClick={(e) => handleMenuLateral(item, e)}>
                        <span>{item.label}</span><span>›</span>
                      </button>
                    </li>
                  ))}
                </ul>
                {podeRelatorios && (
                  <button type="button" className="abrir-relatorio-lateral" onClick={() => handleAbrirRelatorioDoDashboard(moduloMeta.relatorio)}>
                    Abrir {moduloMeta.relatorio} em Relatórios
                  </button>
                )}
              </aside>
              <div className="workspace-conteudo">{renderConteudoModulo()}</div>
            </div>
          </>
        )}
        {abaAtiva === "dashboard" && podeRelatorios && (
          <DashboardBIInterativo
            dadosFrota={frotaBase}
            empresaId={empresaAtual.id}
            empresaNome={empresaAtual.nome}
            moeda={moeda}
            taxaEur={taxaEur}
            veiculoSelecionadoId={veiculoSelecionadoId}
            onSelecionarVeiculo={(id) => setVeiculoSelecionadoId(id)}
            onVoltarOperacao={() => setAbaAtiva("operacao")}
          />
        )}
        {abaAtiva === "relatorios" && podeRelatorios && (
          <RelatoriosCatalogoPanel
            codigoInicial={relatorioAtivo}
            moeda={moeda}
            empresaId={empresaAtual.id}
            empresas={empresasDisponiveis}
            dadosFrota={frotaBase}
          />
        )}
      </main>

      {confirmacaoExclusao && (
        <div role="dialog" aria-modal="true" style={{ position: "fixed", inset: 0, background: "rgba(13, 27, 42, 0.72)", display: "grid", placeItems: "center", padding: 16, zIndex: 1100 }} onClick={() => setConfirmacaoExclusao(null)}>
          <div className="panel" style={{ width: "100%", maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ margin: "0 0 8px", color: "#b91c1c" }}>{confirmacaoExclusao.titulo}</h2>
            <p className="muted" style={{ marginBottom: 18 }}>{confirmacaoExclusao.descricao}</p>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button type="button" className="btn-secondary" onClick={() => setConfirmacaoExclusao(null)}>Não, manter</button>
              <button type="button" className="btn-primary" style={{ background: "#b91c1c", borderColor: "#991b1b" }} onClick={executarConfirmacaoExclusao}>Sim, excluir</button>
            </div>
          </div>
        </div>
      )}

      {modalUsuarioAberto && podeEquipe && (
        <div role="dialog" aria-modal="true" style={{ position: "fixed", inset: 0, background: "rgba(13, 27, 42, 0.65)", display: "grid", placeItems: "center", padding: 16, zIndex: 999 }} onClick={() => setModalUsuarioAberto(false)}>
          <form className="panel" style={{ width: "100%", maxWidth: 480 }} onSubmit={salvarNovoUsuario} onClick={(e) => e.stopPropagation()}>
            <div className="dash-card-header"><h2 style={{ margin: 0 }}>{usuarioEditandoId ? "Refazer / Atualizar Usuário" : "Cadastrar Usuário"}</h2><button type="button" className="btn-secondary" onClick={() => setModalUsuarioAberto(false)}>Fechar</button></div>
            <div style={{ display: "grid", gap: 12, marginBottom: 16 }}>
              <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>Nome<input type="text" value={novoUsuarioNome} onChange={(e) => setNovoUsuarioNome(e.target.value)} style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
              <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>E-mail<input type="email" value={novoUsuarioEmail} onChange={(e) => setNovoUsuarioEmail(e.target.value)} style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
              <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>Perfil<select value={novoUsuarioPerfil} onChange={(e) => setNovoUsuarioPerfil(e.target.value)} style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }}>{PERFIS_USUARIO.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</select></label>
            </div>
            <div className="table-wrap" style={{ marginBottom: 14 }}>
              <table>
                <thead><tr><th>Usuário</th><th>Perfil</th><th>Ações</th></tr></thead>
                <tbody>
                  {usuariosEmpresa.map((u) => (
                    <tr key={u.id}>
                      <td>{u.nome}</td><td>{labelPerfil(u.perfil)}</td>
                      <td><div style={{ display: "flex", gap: 6 }}><button type="button" className="btn-secondary" onClick={() => abrirEditarUsuario(u)}>✏️ Atualizar</button><button type="button" className="btn-secondary" style={{ color: "#b91c1c", borderColor: "#fecaca", background: "#fef2f2" }} onClick={() => excluirUsuario(u)}>🗑️ Excluir</button></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}><button type="button" className="btn-secondary" onClick={() => setModalUsuarioAberto(false)}>Cancelar</button><button type="submit" className="btn-primary">{usuarioEditandoId ? "Salvar Alterações" : "Salvar Usuário"}</button></div>
          </form>
        </div>
      )}

      {modalCadastroVeiculoAberto && (
        <div role="dialog" aria-modal="true" style={{ position: "fixed", inset: 0, background: "rgba(13, 27, 42, 0.65)", display: "grid", placeItems: "center", padding: 16, zIndex: 999 }} onClick={() => setModalCadastroVeiculoAberto(false)}>
          <form className="panel" style={{ width: "100%", maxWidth: 460 }} onSubmit={salvarNovoVeiculo} onClick={(e) => e.stopPropagation()}>
            <div className="dash-card-header"><h2 style={{ margin: 0 }}>{veiculoEditandoId ? "Refazer / Atualizar Veículo" : "Cadastrar Veículo"}</h2><button type="button" className="btn-secondary" onClick={() => setModalCadastroVeiculoAberto(false)}>Fechar</button></div>
            <div style={{ display: "grid", gap: 12, marginBottom: 16 }}>
              <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>Placa<input type="text" value={novaPlaca} onChange={(e) => setNovaPlaca(e.target.value)} style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
              <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>Modelo<input type="text" value={novoModelo} onChange={(e) => setNovoModelo(e.target.value)} style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
              <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>Status<select value={novoStatus} onChange={(e) => setNovoStatus(e.target.value)} style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }}><option value="Ativo">Ativo</option><option value="Em rota">Em rota</option><option value="Em manutenção">Em manutenção</option></select></label>
              <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>KM Atual<input type="number" value={novoKmAtual} onChange={(e) => setNovoKmAtual(e.target.value)} style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
              <label style={{ display: "flex", gap: 8, alignItems: "center" }}><input type="checkbox" checked={novaRevisaoPendente} onChange={(e) => setNovaRevisaoPendente(e.target.checked)} />Revisão pendente</label>
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}><button type="button" className="btn-secondary" onClick={() => setModalCadastroVeiculoAberto(false)}>Cancelar</button><button type="submit" className="btn-primary">{veiculoEditandoId ? "Salvar Alterações" : "Salvar Veículo"}</button></div>
          </form>
        </div>
      )}

      {modalMotoristaAberto && (
        <div role="dialog" aria-modal="true" style={{ position: "fixed", inset: 0, background: "rgba(13, 27, 42, 0.65)", display: "grid", placeItems: "center", padding: 16, zIndex: 999 }} onClick={() => setModalMotoristaAberto(false)}>
          <form className="panel" style={{ width: "100%", maxWidth: 460 }} onSubmit={salvarNovoMotorista} onClick={(e) => e.stopPropagation()}>
            <div className="dash-card-header"><h2 style={{ margin: 0 }}>{motoristaEditandoId ? "Refazer / Atualizar Motorista" : "Cadastrar Motorista"}</h2><button type="button" className="btn-secondary" onClick={() => setModalMotoristaAberto(false)}>Fechar</button></div>
            <div style={{ display: "grid", gap: 12, marginBottom: 16 }}>
              <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>Nome<input type="text" value={nomeMotorista} onChange={(e) => setNomeMotorista(e.target.value)} style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
              <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>CNH<input type="text" value={cnhMotorista} onChange={(e) => setCnhMotorista(e.target.value)} style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
              <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>Categoria<select value={modalidadeCnh} onChange={(e) => setModalidadeCnh(e.target.value)} style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }}>{CATEGORIAS_CNH.map((cat) => <option key={cat} value={cat}>Categoria {cat}</option>)}</select></label>
              <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>Validade CNH<input type="date" value={validadeCnh} onChange={(e) => setValidadeCnh(e.target.value)} style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
              <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>Telefone<input type="text" value={telefoneMotorista} onChange={(e) => setTelefoneMotorista(e.target.value)} style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}><button type="button" className="btn-secondary" onClick={() => setModalMotoristaAberto(false)}>Cancelar</button><button type="submit" className="btn-primary">{motoristaEditandoId ? "Salvar Alterações" : "Salvar Motorista"}</button></div>
          </form>
        </div>
      )}

      {modalSolicitacaoAberto && (
        <div role="dialog" aria-modal="true" style={{ position: "fixed", inset: 0, background: "rgba(13, 27, 42, 0.65)", display: "grid", placeItems: "center", padding: 16, zIndex: 999 }} onClick={() => setModalSolicitacaoAberto(false)}>
          <form className="panel" style={{ width: "100%", maxWidth: 480 }} onSubmit={criarSolicitacaoVinculo} onClick={(e) => e.stopPropagation()}>
            <div className="dash-card-header"><h2 style={{ margin: 0 }}>{solicitacaoEditandoId ? "Refazer / Atualizar Solicitação" : "Vincular Motorista / Solicitação"}</h2><button type="button" className="btn-secondary" onClick={() => setModalSolicitacaoAberto(false)}>Fechar</button></div>
            <div style={{ display: "grid", gap: 12, marginBottom: 16 }}>
              <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>Motorista<select value={solMotoristaId} onChange={(e) => setSolMotoristaId(Number(e.target.value))} style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }}>{motoristasEmpresa.map((m) => <option key={m.id} value={m.id}>{m.nome} — CNH {m.modalidadeCnh}</option>)}</select></label>
              <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>Veículo<select value={solVeiculoId} onChange={(e) => { const vId = Number(e.target.value); setSolVeiculoId(vId); const v = mapaVeiculos[vId]; if (v) setSolKmSaida(String(v.kmAtual || 0)); }} style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }}>{veiculosEmpresa.map((v) => <option key={v.id} value={v.id}>{v.placa} — {v.modelo}</option>)}</select></label>
              <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>Destino<input type="text" value={solDestino} onChange={(e) => setSolDestino(e.target.value)} style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>Data de saída<input type="date" value={solDataSaida} onChange={(e) => setSolDataSaida(e.target.value)} style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
                <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>KM de saída<input type="number" value={solKmSaida} onChange={(e) => setSolKmSaida(e.target.value)} style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}><button type="button" className="btn-secondary" onClick={() => setModalSolicitacaoAberto(false)}>Cancelar</button><button type="submit" className="btn-primary">{solicitacaoEditandoId ? "Salvar Alterações" : "Gerar Solicitação"}</button></div>
          </form>
        </div>
      )}

      {veiculoParaBaixa && (
        <div role="dialog" aria-modal="true" style={{ position: "fixed", inset: 0, background: "rgba(13, 27, 42, 0.65)", display: "grid", placeItems: "center", padding: 16, zIndex: 999 }} onClick={() => setVeiculoParaBaixa(null)}>
          <form className="panel" style={{ width: "100%", maxWidth: 460 }} onSubmit={confirmarBaixaVeiculo} onClick={(e) => e.stopPropagation()}>
            <div className="dash-card-header"><h2 style={{ margin: 0, color: "#b91c1c" }}>Excluir / Dar Baixa</h2><button type="button" className="btn-secondary" onClick={() => setVeiculoParaBaixa(null)}>Fechar</button></div>
            <p className="muted" style={{ marginBottom: 14 }}>Veículo: <strong>{veiculoParaBaixa.placa} — {veiculoParaBaixa.modelo}</strong></p>
            <div style={{ display: "grid", gap: 12, marginBottom: 16 }}>
              <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>Motivo<select value={motivoBaixa} onChange={(e) => setMotivoBaixa(e.target.value)} style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }}>{MOTIVOS_BAIXA.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}</select></label>
              <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>Data<input type="date" value={dataBaixa} onChange={(e) => setDataBaixa(e.target.value)} style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
              <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>Observação<input type="text" value={observacaoBaixa} onChange={(e) => setObservacaoBaixa(e.target.value)} style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}><button type="button" className="btn-secondary" onClick={() => setVeiculoParaBaixa(null)}>Cancelar</button><button type="submit" className="btn-primary" style={{ background: "#b91c1c", borderColor: "#991b1b" }}>Confirmar Exclusão</button></div>
          </form>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <SessaoProvider usuarioInicial={null}>
      <AppConteudo />
    </SessaoProvider>
  );
}