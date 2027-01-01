import React, { Component, useEffect, useMemo, useState } from "react";
import DashboardBIInterativo from "./components/DashboardBIInterativo";
import RelatoriosCatalogoPanel from "./components/RelatoriosCatalogoPanel";
import GestaoFuncionariosEmpresaPanel from "./components/GestaoFuncionariosEmpresaPanel";
import PainelGestorSistema from "./components/PainelGestorSistema";
import { SessaoProvider, useSessao } from "./auth/SessaoContext";
import PaginaIntegridade from "./components/PaginaIntegridade";
import PaginaProdutosServicos from "./components/PaginaProdutosServicos";
import SimuladorHomeFrota from "./components/SimuladorHomeFrota";
import ModuloPneusGestao from "./components/ModuloPneusGestao";
import ModuloManutencaoOleo from "./components/ModuloManutencaoOleo";
import RodaPe from "./components/RodaPe";
import ModalVeiculoCompleto from "./components/ModalVeiculoCompleto";
import ModalAbastecimentoCompleto from "./components/ModalAbastecimentoCompleto";
import ModalMotoristaCompleto from "./components/ModalMotoristaCompleto";
import ModalManutencaoCompleto from "./components/ModalManutencaoCompleto";
import ModuloSinistros from "./modules/ModuloSinistros";
import ModuloEstoque from "./modules/ModuloEstoque";
import ModuloFornecedores from "./modules/ModuloFornecedores";
import ModuloViagens from "./modules/ModuloViagens";
import "./styles/BotonRef.css";
import { PAPEIS, PLANOS_EMPRESA } from "./auth/permissoes";
import {
  buscarEmpresaPorCodigo,
  enviarConviteAcessoEmpresa,
  gerarCodigoEmpresa,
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
const STORAGE_KEY_BACKUPS = "margatto_frotas_backups_v1";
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
  { id: 1, empresaId: "012026", nome: "Carlos Eduardo Mendes", cnh: "04128977310", modalidadeCnh: "E", validadeCnh: "2028-09-15", telefone: "(34) 99911-2233", ativo: true },
  { id: 2, empresaId: "012026", nome: "Roberto Alves Souza", cnh: "08834112095", modalidadeCnh: "D", validadeCnh: "2026-11-30", telefone: "(34) 99844-5566", ativo: true },
];

const USUARIOS_INICIAIS = [
  { id: 1, empresaId: "012026", nome: "Pedro Margatto", email: "diretor@margatto.com.br", telefone: "(34) 99900-1000", perfil: "diretor", ativo: true },
  { id: 2, empresaId: "012026", nome: "Coordenação Operacional", email: "gerente@margatto.com.br", telefone: "(34) 99900-2000", perfil: "gerente", ativo: true },
  { id: 3, empresaId: "012026", nome: "Operador de Pátio", email: "executor@margatto.com.br", telefone: "(34) 99900-3000", perfil: "executor", ativo: true },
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
  { id: "pneus", label: "Gestão de Pneus", relatorio: "R09", destaque: true },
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
  { id: "manutencao", label: "Manutenção & Óleo", relatorio: "R10", resumo: "Troca de óleo, filtros, preventiva, corretiva, OS e plano por veículo." },
  { id: "despesas", label: "Despesas", relatorio: "R10", resumo: "Consolidado de despesas totais e por veículo." },
  { id: "pneus", label: "Gestão de Pneus", relatorio: "R09", resumo: "Vida útil, posições, rodízio, recapagem e CPK integrados aos custos." },
  { id: "depreciacao", label: "Depreciação", relatorio: "R12", resumo: "Cálculo, edição, exclusão e histórico de depreciação da frota." },
  { id: "checklist", label: "Checklist", relatorio: "R08", resumo: "Inspeções pré-viagem e pendências de segurança." },
  { id: "documentacao", label: "Documentação", relatorio: "R06", resumo: "Licenciamento, seguros, CRLV e vencimentos." },
  { id: "multas", label: "Multas", relatorio: "R11", resumo: "Infrações por veículo, edição, exclusão e rateio." },
  { id: "calendario", label: "Calendário", relatorio: "R09", resumo: "Agenda de revisões, vencimentos de óleo, encargos e vistorias." },
  { id: "disponibilidade", label: "Disponibilidade", relatorio: "R02", resumo: "Veículos ativos, em rota ou em manutenção." },
  { id: "viagens", label: "Viagens", relatorio: "R02", resumo: "Saída, retorno, KM percorrido e média km/l." },
  { id: "sinistros", label: "Sinistros", relatorio: "R10", resumo: "Ocorrências, seguradora e custos vinculados." },
  { id: "estoque", label: "Estoque", relatorio: "R09", resumo: "Óleos, filtros, peças, entradas/saídas e mínimo." },
  { id: "fornecedores", label: "Fornecedores", relatorio: "R06", resumo: "Oficinas, postos, contratos e avaliação." },
];

const FROTA_FALLBACK = {
  veiculos: [
    { id: 1, empresaId: "012026", placa: "ABC-1D23", modelo: "Volvo FH 540", status: "Ativo", kmAtual: 99430, revisaoPendente: true },
    { id: 2, empresaId: "012026", placa: "DEF-4G56", modelo: "Scania R 450", status: "Em rota", kmAtual: 62340, revisaoPendente: false },
  ],
  abastecimentos: [
    { id: 1, empresaId: "012026", veiculoId: 1, data: "2026-12-18", tipo: "GASOLINA", quantidade: 42.5, valorTotal: 255.0 },
    { id: 2, empresaId: "012026", veiculoId: 2, data: "2026-12-20", tipo: "DIESEL", quantidade: 65.0, valorTotal: 396.5 },
    { id: 3, empresaId: "012026", veiculoId: 1, data: "2026-12-22", tipo: "ELETRICA", quantidade: 98.0, valorTotal: 88.2 },
  ],
  trocasOleo: [
    { id: 1, empresaId: "012026", veiculoId: 1, dataTroca: "2026-07-01", kmTroca: 88000, intervaloDias: 180, intervaloKm: 15000, oleo: "15W40 Sintético", valorTotal: 890.0 },
    { id: 2, empresaId: "012026", veiculoId: 2, dataTroca: "2026-11-15", kmTroca: 52000, intervaloDias: 180, intervaloKm: 15000, oleo: "15W40 Semi-Sintético", valorTotal: 760.0 },
  ],
  manutencoes: [
    { id: 1, empresaId: "012026", veiculoId: 1, data: "2026-12-10", categoria: "REVISAO_MAO_DE_OBRA", descricao: "Revisão de freios e pneus", valorMaoObra: 450.0, valorTotal: 1450.0 },
  ],
  pneus: [
    { id: 1, empresaId: "012026", veiculoId: 1, data: "2026-12-05", posicao: "Dianteiro Esquerdo", medida: "295/80 R22.5", marca: "Michelin", kmTroca: 98000, valorTotal: 2450.0 },
    { id: 2, empresaId: "012026", veiculoId: 2, data: "2026-12-12", posicao: "Tração Direita Interna", medida: "295/80 R22.5", marca: "Pirelli", kmTroca: 61500, valorTotal: 2190.0 },
  ],
  baterias: [],
  encargosVeiculo: [],
  depreciacoes: [],
  multas: [],
  baixasVeiculos: [],
  motoristas: MOTORISTAS_INICIAIS,
  solicitacoesViagem: [
    {
      id: 101, empresaId: "012026", codigo: "SOL-101", motoristaId: 1, veiculoId: 1,
      destino: "Uberaba -> Belo Horizonte", dataSaida: "2026-12-26", kmSaida: 99430,
      kmRetorno: null, kmPercorridos: null, ocorrencias: "", checklistSaida: {},
      checklistRetorno: {}, status: "EM_CURSO", dataDevolucao: null,
    },
  ],
};

function normalizarEmpresasSaas(lista) {
  const base = Array.isArray(lista) && lista.length > 0
    ? lista
    : [{ id: "012026", codigoId: "012026", nome: "Margatto's Transportes", planoCodigo: "NIVEL_3", status: "ATIVA" }];

  return base.map((emp) => {
    const codigoId = String(emp.codigoId || emp.id || "012026").trim();
    const nivelInferido =
      Number(emp.nivel) ||
      (emp.planoCodigo === "NIVEL_1" ? 1 : emp.planoCodigo === "NIVEL_2" ? 2 : 3);
    const idsAnteriores = Array.from(
      new Set(
        [
          ...(Array.isArray(emp.idsAnteriores) ? emp.idsAnteriores : []),
          emp.id && String(emp.id) !== codigoId ? String(emp.id) : null,
        ].filter(Boolean)
      )
    );
    const acessoPausado = Boolean(emp.acessoPausado) || emp.status === "PAUSADA";
    return {
      ...emp,
      id: codigoId,
      codigoId,
      idsAnteriores,
      email: emp.email || "diretor@margatto.com.br",
      responsavelNome: emp.responsavelNome || "",
      cargoResponsavel: emp.cargoResponsavel || "Diretor",
      telefone: emp.telefone || "",
      responsaveis: Array.isArray(emp.responsaveis) ? emp.responsaveis : [],
      nivel: [1, 2, 3].includes(nivelInferido) ? nivelInferido : 3,
      nivelAtivo: emp.nivelAtivo !== undefined ? Boolean(emp.nivelAtivo) : emp.status !== "SUSPENSA",
      acessoPausado,
      status: acessoPausado ? "PAUSADA" : emp.status || "ATIVA",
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

function hojeIso() {
  return new Date().toISOString().slice(0, 10);
}

function somarDiasIso(dataIso, dias) {
  const base = new Date(`${dataIso}T12:00:00`);
  if (Number.isNaN(base.getTime())) return dataIso;
  base.setDate(base.getDate() + Number(dias || 0));
  return base.toISOString().slice(0, 10);
}

function avaliarAlertaOleo(troca, kmAtualVeiculo) {
  const hojeStr = new Date().toISOString().slice(0, 10);
  const dataVenc = somarDiasIso(troca.dataTroca || hojeStr, troca.intervaloDias || 180);
  const kmVenc = Number(troca.kmTroca || 0) + Number(troca.intervaloKm || 15000);
  const kmAtual = Number(kmAtualVeiculo || 0);
  const diasRestantes = Math.ceil((new Date(`${dataVenc}T12:00:00`) - new Date(`${hojeStr}T12:00:00`)) / 86400000);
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

function statusCnh(validade) {
  if (!validade) return { texto: "Sem data", vencida: false };
  const hoje = new Date().toISOString().slice(0, 10);
  return validade < hoje ? { texto: "Vencida", vencida: true } : { texto: "Válida", vencida: false };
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
  const [backupsPorEmpresa, setBackupsPorEmpresa] = useState(() => {
    try {
      const salvo = localStorage.getItem(STORAGE_KEY_BACKUPS);
      if (salvo) {
        const parsed = JSON.parse(salvo);
        if (parsed && typeof parsed === "object") return parsed;
      }
    } catch {
      // Ignora erro de localStorage
    }
    return {};
  });

  const [modalVeiculoAberto, setModalVeiculoAberto] = useState(false);
  const [veiculoEmEdicao, setVeiculoEmEdicao] = useState(null);

  const [modalAbastecimentoAberto, setModalAbastecimentoAberto] = useState(false);
  const [abastecimentoEditando, setAbastecimentoEditando] = useState(null);

  const [modalMotoristaAberto, setModalMotoristaAberto] = useState(false);
  const [motoristaEditando, setMotoristaEditando] = useState(null);

  const [modalManutencaoAberto, setModalManutencaoAberto] = useState(false);
  const [manutencaoEditando, setManutencaoEditando] = useState(null);

  const [logado, setLogado] = useState(false);
  const [modalLoginAberto, setModalLoginAberto] = useState(false);
  const [destinoPosLogin, setDestinoPosLogin] = useState({ modulo: "veiculos", aba: "operacao" });
  const [idEmpresaLogin, setIdEmpresaLogin] = useState("");
  const [usuarioLogin, setUsuarioLogin] = useState("");
  const [senhaLogin, setSenhaLogin] = useState("");
  const [perfilLogado, setPerfilLogado] = useState("super_admin");
  const [erroLogin, setErroLogin] = useState("");
  const [abaDemo, setAbaDemo] = useState("visao");
  const [paginaPublica, setPaginaPublica] = useState("home");

  const empresasDisponiveis = useMemo(
    () => normalizarEmpresasSaas(saasState.empresas),
    [saasState.empresas]
  );

  const [empresaId, setEmpresaId] = useState(empresasDisponiveis[0]?.id ?? "012026");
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
  const [novoUsuarioTelefone, setNovoUsuarioTelefone] = useState("");
  const [novoUsuarioPerfil, setNovoUsuarioPerfil] = useState("executor");

  const [modalSolicitacaoAberto, setModalSolicitacaoAberto] = useState(false);
  const [solicitacaoEditandoId, setSolicitacaoEditandoId] = useState(null);
  const [solMotoristaId, setSolMotoristaId] = useState(1);
  const [solVeiculoId, setSolVeiculoId] = useState(1);
  const [solDestino, setSolDestino] = useState("");
  const [solDataSaida, setSolDataSaida] = useState(() => hojeIso());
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
  const [dataBaixa, setDataBaixa] = useState(() => hojeIso());
  const [observacaoBaixa, setObservacaoBaixa] = useState("");

  const [oleoEditandoId, setOleoEditandoId] = useState(null);
  const [dataOleo, setDataOleo] = useState(() => hojeIso());
  const [kmOleo, setKmOleo] = useState("");
  const [intervaloDiasOleo, setIntervaloDiasOleo] = useState("180");
  const [intervaloKmOleo, setIntervaloKmOleo] = useState("15000");
  const [tipoOleo, setTipoOleo] = useState("15W40 Sintético");
  const [valorOleo, setValorOleo] = useState("890");

  const [abaManutencao, setAbaManutencao] = useState("lancamentos");
  const [buscaVeiculoManutencao, setBuscaVeiculoManutencao] = useState("");
  const [veiculosMarcadosIds, setVeiculosMarcadosIds] = useState([1]);
  const [abaLancamentoManutencao, setAbaLancamentoManutencao] = useState("revisao");
  const [dataLancamento] = useState(() => hojeIso());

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
  const [dataMulta, setDataMulta] = useState(() => hojeIso());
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

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_BACKUPS, JSON.stringify(backupsPorEmpresa));
    } catch {
      // Ignora erro de cota
    }
  }, [backupsPorEmpresa]);

  const empresaEfetivaId = useMemo(() => {
    const fallbackId = empresasDisponiveis[0]?.id ?? "012026";
    const resolvida = empresaEfetiva(empresaId);
    return String(resolvida ?? fallbackId);
  }, [empresaEfetiva, empresaId, empresasDisponiveis]);

  useEffect(() => {
    if (!isSuperAdmin && usuario?.empresaId && String(empresaId) !== String(usuario.empresaId)) {
      setEmpresaId(String(usuario.empresaId));
    }
  }, [isSuperAdmin, usuario, empresaId]);

  useEffect(() => {
    if (!podeRelatorios) {
      if (abaAtiva === "dashboard" || abaAtiva === "relatorios") setAbaAtiva("operacao");
      if (moduloAtivo === "bi" || moduloAtivo === "relatorios") setModuloAtivo("veiculos");
    }
    if (!podeEquipe && abaAtiva === "equipe") setAbaAtiva("operacao");
    if (!isSuperAdmin && abaAtiva === "saas") setAbaAtiva("operacao");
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
      empresasDisponiveis.find((e) => String(e.id) === String(empresaEfetivaId)) || {
        id: empresaEfetivaId,
        codigoId: empresaEfetivaId,
        idsAnteriores: [],
        nome: `Empresa ${empresaEfetivaId}`,
        email: "diretor@margatto.com.br",
        responsavelNome: "",
        telefone: "",
        responsaveis: [],
        nivel: 1,
        nivelAtivo: true,
        acessoPausado: false,
        planoCodigo: "NIVEL_1",
        status: "ATIVA",
      },
    [empresasDisponiveis, empresaEfetivaId]
  );

  const aliasesEmpresaAtual = useMemo(() => {
    const set = new Set([
      String(empresaAtual.id),
      String(empresaAtual.codigoId || ""),
      ...(Array.isArray(empresaAtual.idsAnteriores) ? empresaAtual.idsAnteriores.map(String) : []),
    ]);
    set.delete("");
    return set;
  }, [empresaAtual]);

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
    () => frotaBase.veiculos.filter((v) => aliasesEmpresaAtual.has(String(v.empresaId))),
    [frotaBase.veiculos, aliasesEmpresaAtual]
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
    () => (frotaBase.motoristas || []).filter((m) => aliasesEmpresaAtual.has(String(m.empresaId))),
    [frotaBase.motoristas, aliasesEmpresaAtual]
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
    () => (frotaBase.solicitacoesViagem || []).filter((s) => aliasesEmpresaAtual.has(String(s.empresaId))),
    [frotaBase.solicitacoesViagem, aliasesEmpresaAtual]
  );

  const baixasEmpresa = useMemo(
    () => (frotaBase.baixasVeiculos || []).filter((b) => aliasesEmpresaAtual.has(String(b.empresaId))),
    [frotaBase.baixasVeiculos, aliasesEmpresaAtual]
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

  const registrarDespesaModulo = ({
    veiculoId,
    data,
    categoria = "MANUTENCAO",
    descricao = "Lançamento operacional",
    valorMaoObra = 0,
    valorTotal = 0,
    origemModulo = "MODULO",
    origemId = null,
  }) => {
    const valorNum = Number(valorTotal || 0);
    if (valorNum <= 0) return null;
    const vId = Number(veiculoId || veiculoSelecionado?.id || veiculosEmpresa[0]?.id || 1);
    const idNovo = Date.now() + Math.floor(Math.random() * 999);
    const registro = {
      id: idNovo,
      origemId: origemId ?? idNovo,
      origemModulo,
      empresaId: empresaEfetivaId,
      veiculoId: vId,
      data: data || hojeIso(),
      tipo: categoria,
      categoria,
      descricao,
      valorMaoObra: Number(valorMaoObra || 0),
      valorTotal: valorNum,
    };
    setFrotaBase((prev) => ({
      ...prev,
      manutencoes: [registro, ...(prev.manutencoes || [])],
    }));
    return idNovo;
  };

  const atualizarOdometroModulo = (veiculoId, novoKm, novoStatus) => {
    const vId = Number(veiculoId);
    const kmNum = Number(novoKm);
    if (!vId || Number.isNaN(kmNum)) return;
    setFrotaBase((prev) => ({
      ...prev,
      veiculos: (prev.veiculos || []).map((v) =>
        Number(v.id) === vId
          ? {
              ...v,
              kmAtual: Math.max(Number(v.kmAtual || 0), kmNum),
              ...(novoStatus ? { status: novoStatus } : {}),
            }
          : v
      ),
    }));
  };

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
    const daEmpresa = lista.filter((item) => aliasesEmpresaAtual.has(String(item.empresaId)));
    if (!veiculoSelecionadoId) return daEmpresa;
    return daEmpresa.filter((item) => Number(item.veiculoId) === Number(veiculoSelecionadoId));
  };

  const abastecimentosFiltrados = useMemo(() => filtrarPorVeiculo(frotaBase.abastecimentos), [frotaBase.abastecimentos, aliasesEmpresaAtual, veiculoSelecionadoId]);
  const trocasOleoFiltradas = useMemo(() => filtrarPorVeiculo(frotaBase.trocasOleo || []), [frotaBase.trocasOleo, aliasesEmpresaAtual, veiculoSelecionadoId]);
  const manutencoesFiltradas = useMemo(() => filtrarPorVeiculo(frotaBase.manutencoes), [frotaBase.manutencoes, aliasesEmpresaAtual, veiculoSelecionadoId]);
  const pneusFiltrados = useMemo(() => filtrarPorVeiculo(frotaBase.pneus || []), [frotaBase.pneus, aliasesEmpresaAtual, veiculoSelecionadoId]);
  const bateriasFiltradas = useMemo(() => filtrarPorVeiculo(frotaBase.baterias || []), [frotaBase.baterias, aliasesEmpresaAtual, veiculoSelecionadoId]);
  const encargosFiltrados = useMemo(() => filtrarPorVeiculo(frotaBase.encargosVeiculo || []), [frotaBase.encargosVeiculo, aliasesEmpresaAtual, veiculoSelecionadoId]);
  const depreciacoesFiltradas = useMemo(() => filtrarPorVeiculo(frotaBase.depreciacoes || []), [frotaBase.depreciacoes, aliasesEmpresaAtual, veiculoSelecionadoId]);
  const multasFiltradas = useMemo(() => filtrarPorVeiculo(frotaBase.multas || []), [frotaBase.multas, aliasesEmpresaAtual, veiculoSelecionadoId]);
  const usuariosEmpresa = useMemo(() => usuarios.filter((u) => aliasesEmpresaAtual.has(String(u.empresaId))), [usuarios, aliasesEmpresaAtual]);

  const alertasOleoEmpresa = useMemo(() => {
    return (frotaBase.trocasOleo || [])
      .filter((t) => aliasesEmpresaAtual.has(String(t.empresaId)))
      .map((t) => {
        const v = mapaVeiculos[Number(t.veiculoId)];
        const alerta = avaliarAlertaOleo(t, v?.kmAtual);
        return { ...t, placa: v?.placa || `#${t.veiculoId}`, ...alerta };
      })
      .filter((item) => item.nivel !== "OK");
  }, [frotaBase.trocasOleo, aliasesEmpresaAtual, mapaVeiculos]);

  const solicitarAcessoSistema = (moduloInicial = "veiculos", abaInicial = "operacao") => {
    setDestinoPosLogin({ modulo: moduloInicial, aba: abaInicial });
    setIdEmpresaLogin("");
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
      const empAlvo = buscarEmpresaPorCodigo(empresasDisponiveis, idEmpresaLogin);
      if (empAlvo && (empAlvo.acessoPausado || empAlvo.status === "PAUSADA")) {
        setErroLogin("Acesso da empresa pausado. Contacte o Gestor do Sistema para regularização.");
        return;
      }
      const validacao = validarAcessoEmpresa(empAlvo);
      if (!validacao.ok) {
        setErroLogin(empAlvo ? validacao.motivo : "ID / EMPRESA inválido ou não encontrado.");
        return;
      }

      const empId = String(empAlvo.id);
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
        : `Sessão iniciada como ${labelPerfil(perfilLogado)} na empresa ${idEmpresaLogin.trim()}.`
    );
  };

  const sairParaHome = () => {
    sair();
    setLogado(false);
    setPaginaPublica("home");
    setModalLoginAberto(false);
    setModalUsuarioAberto(false);
    setModalVeiculoAberto(false);
    setVeiculoEmEdicao(null);
    setModalAbastecimentoAberto(false);
    setAbastecimentoEditando(null);
    setModalMotoristaAberto(false);
    setMotoristaEditando(null);
    setModalManutencaoAberto(false);
    setManutencaoEditando(null);
    setModalSolicitacaoAberto(false);
    setConfirmacaoExclusao(null);
    setVeiculoParaBaixa(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const montarSnapshotEmpresa = (emp) => {
    const aliases = new Set(
      [emp.id, emp.codigoId, ...(Array.isArray(emp.idsAnteriores) ? emp.idsAnteriores : [])]
        .filter(Boolean)
        .map(String)
    );
    const filtrar = (lista) => (lista || []).filter((item) => aliases.has(String(item.empresaId)));

    const dadosEmpresa = {
      veiculos: filtrar(frotaBase.veiculos),
      abastecimentos: filtrar(frotaBase.abastecimentos),
      trocasOleo: filtrar(frotaBase.trocasOleo),
      manutencoes: filtrar(frotaBase.manutencoes),
      pneus: filtrar(frotaBase.pneus),
      baterias: filtrar(frotaBase.baterias),
      encargosVeiculo: filtrar(frotaBase.encargosVeiculo),
      depreciacoes: filtrar(frotaBase.depreciacoes),
      multas: filtrar(frotaBase.multas),
      baixasVeiculos: filtrar(frotaBase.baixasVeiculos),
      motoristas: filtrar(frotaBase.motoristas),
      solicitacoesViagem: filtrar(frotaBase.solicitacoesViagem),
    };

    const usuariosEmpresaSnap = filtrar(usuarios);
    const funcionariosEmpresaSnap = filtrar(saasState.funcionarios || []);
    const totalLancamentos =
      dadosEmpresa.abastecimentos.length +
      dadosEmpresa.trocasOleo.length +
      dadosEmpresa.manutencoes.length +
      dadosEmpresa.pneus.length +
      dadosEmpresa.baterias.length +
      dadosEmpresa.encargosVeiculo.length +
      dadosEmpresa.depreciacoes.length +
      dadosEmpresa.multas.length;

    return {
      id: `bkp-${emp.id}-${Date.now()}`,
      versao: "1.0",
      criadoEm: new Date().toISOString(),
      empresaId: String(emp.id),
      empresa: emp,
      dadosEmpresa,
      usuarios: usuariosEmpresaSnap,
      funcionarios: funcionariosEmpresaSnap,
      resumo: { veiculos: dadosEmpresa.veiculos.length, lancamentos: totalLancamentos },
    };
  };

  const baixarArquivoSnapshot = (snap) => {
    const blob = new Blob([JSON.stringify(snap, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const codigo = snap.empresa?.codigoId || snap.empresaId;
    a.href = url;
    a.download = `backup-empresa-${codigo}-${snap.criadoEm.slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFazerBackupEmpresa = (idEmp) => {
    if (!isSuperAdmin) return;
    const emp = empresasDisponiveis.find((e) => String(e.id) === String(idEmp));
    if (!emp) return;
    const snap = montarSnapshotEmpresa(emp);
    const chave = String(emp.codigoId || emp.id);
    setBackupsPorEmpresa((prev) => ({ ...prev, [chave]: [snap, ...(prev[chave] || [])].slice(0, 15) }));
    baixarArquivoSnapshot(snap);
    notificar(`Backup gerado e baixado para ${emp.nome} (ID ${chave}).`);
  };

  const handleRestaurarBackupEmpresa = (snap) => {
    if (!isSuperAdmin || !snap?.empresa) return;
    const empSnap = snap.empresa;
    const codigoAlvo = String(empSnap.codigoId || empSnap.id || snap.empresaId);
    const aliases = new Set(
      [empSnap.id, empSnap.codigoId, ...(Array.isArray(empSnap.idsAnteriores) ? empSnap.idsAnteriores : [])]
        .filter(Boolean)
        .map(String)
    );
    setSaasState((prev) => {
      const atuais = normalizarEmpresasSaas(prev.empresas);
      const existe = atuais.some((e) => aliases.has(String(e.id)) || aliases.has(String(e.codigoId)));
      const empresaRestaurada = { ...empSnap, id: codigoAlvo, codigoId: codigoAlvo, acessoPausado: false, status: "ATIVA" };
      const empresasAtualizadas = existe
        ? atuais.map((e) => (aliases.has(String(e.id)) || aliases.has(String(e.codigoId)) ? empresaRestaurada : e))
        : [empresaRestaurada, ...atuais];
      const funcsSemAlvo = (prev.funcionarios || []).filter((f) => !aliases.has(String(f.empresaId)));
      const funcsRestaurados = (snap.funcionarios || []).map((f) => ({ ...f, empresaId: codigoAlvo }));
      return { ...prev, empresas: empresasAtualizadas, funcionarios: [...funcsRestaurados, ...funcsSemAlvo] };
    });
    const removerAliases = (lista) => (lista || []).filter((i) => !aliases.has(String(i.empresaId)));
    const remapear = (lista) => (lista || []).map((i) => ({ ...i, empresaId: codigoAlvo }));
    const d = snap.dadosEmpresa || {};
    setFrotaBase((prev) => ({
      veiculos: [...remapear(d.veiculos), ...removerAliases(prev.veiculos)],
      abastecimentos: [...remapear(d.abastecimentos), ...removerAliases(prev.abastecimentos)],
      trocasOleo: [...remapear(d.trocasOleo), ...removerAliases(prev.trocasOleo)],
      manutencoes: [...remapear(d.manutencoes), ...removerAliases(prev.manutencoes)],
      pneus: [...remapear(d.pneus), ...removerAliases(prev.pneus)],
      baterias: [...remapear(d.baterias), ...removerAliases(prev.baterias)],
      encargosVeiculo: [...remapear(d.encargosVeiculo), ...removerAliases(prev.encargosVeiculo)],
      depreciacoes: [...remapear(d.depreciacoes), ...removerAliases(prev.depreciacoes)],
      multas: [...remapear(d.multas), ...removerAliases(prev.multas)],
      baixasVeiculos: [...remapear(d.baixasVeiculos), ...removerAliases(prev.baixasVeiculos)],
      motoristas: [...remapear(d.motoristas), ...removerAliases(prev.motoristas)],
      solicitacoesViagem: [...remapear(d.solicitacoesViagem), ...removerAliases(prev.solicitacoesViagem)],
    }));
    setUsuarios((prev) => [...remapear(snap.usuarios), ...removerAliases(prev)]);
    setEmpresaId(codigoAlvo);
    notificar(`Empresa ${empSnap.nome} (ID ${codigoAlvo}) restaurada com sucesso.`);
  };

  const handleImportarBackupJson = (parsed) => {
    if (!isSuperAdmin) return;
    if (!parsed || !parsed.empresa || !parsed.dadosEmpresa) return notificar("Ficheiro JSON inválido para restauro de empresa.");
    handleRestaurarBackupEmpresa(parsed);
  };

  const handlePausarAcessoEmpresa = (idEmp, pausar) => {
    if (!isSuperAdmin) return;
    setSaasState((prev) => ({
      ...prev,
      empresas: normalizarEmpresasSaas(prev.empresas).map((emp) =>
        String(emp.id) === String(idEmp)
          ? { ...emp, acessoPausado: Boolean(pausar), status: pausar ? "PAUSADA" : "ATIVA", pausadoEm: pausar ? new Date().toISOString() : null }
          : emp
      ),
    }));
    notificar(pausar ? `Acesso da empresa ${idEmp} pausado.` : `Acesso da empresa ${idEmp} reativado.`);
  };

  const handleExcluirEmpresaSistema = (emp, { baixarBackup = true } = {}) => {
    if (!isSuperAdmin || !emp) return;
    if (baixarBackup) baixarArquivoSnapshot(montarSnapshotEmpresa(emp));
    const aliases = new Set([emp.id, emp.codigoId, ...(Array.isArray(emp.idsAnteriores) ? emp.idsAnteriores : [])].filter(Boolean).map(String));
    setSaasState((prev) => ({
      ...prev,
      empresas: normalizarEmpresasSaas(prev.empresas).filter((e) => !aliases.has(String(e.id)) && !aliases.has(String(e.codigoId))),
      funcionarios: (prev.funcionarios || []).filter((f) => !aliases.has(String(f.empresaId))),
    }));
    const limpar = (lista) => (lista || []).filter((i) => !aliases.has(String(i.empresaId)));
    setFrotaBase((prev) => ({
      veiculos: limpar(prev.veiculos), abastecimentos: limpar(prev.abastecimentos), trocasOleo: limpar(prev.trocasOleo),
      manutencoes: limpar(prev.manutencoes), pneus: limpar(prev.pneus), baterias: limpar(prev.baterias),
      encargosVeiculo: limpar(prev.encargosVeiculo), depreciacoes: limpar(prev.depreciacoes), multas: limpar(prev.multas),
      baixasVeiculos: limpar(prev.baixasVeiculos), motoristas: limpar(prev.motoristas), solicitacoesViagem: limpar(prev.solicitacoesViagem),
    }));
    setUsuarios((prev) => limpar(prev));
    notificar(`Empresa ${emp.nome} excluída.`);
  };

  const handleCadastrarEmpresaSistema = (novaEmpresa) => {
    if (!isSuperAdmin) return;
    const nivel = [1, 2, 3].includes(Number(novaEmpresa.nivel)) ? Number(novaEmpresa.nivel) : 1;
    const codigoId = String(novaEmpresa.codigoId || gerarCodigoEmpresa(saasState.empresas)).trim();
    const registro = {
      ...novaEmpresa, id: codigoId, codigoId,
      idsAnteriores: Array.isArray(novaEmpresa.idsAnteriores) ? novaEmpresa.idsAnteriores : [],
      nivel, planoCodigo: `NIVEL_${nivel}`, limiteVeiculos: NIVEIS_ACESSO_EMPRESA[nivel].limiteVeiculos,
      nivelAtivo: false, acessoPausado: false, status: "ATIVA", convite: null,
    };
    setSaasState((prev) => ({ ...prev, empresas: [registro, ...normalizarEmpresasSaas(prev.empresas)] }));
    setEmpresaId(codigoId);
    notificar(`Empresa "${registro.nome}" cadastrada com ID ${codigoId}.`);
  };

  const handleAdicionarResponsavelEmpresa = (idEmp, novoResponsavel) => {
    if (!isSuperAdmin) return;
    setSaasState((prev) => ({
      ...prev,
      empresas: normalizarEmpresasSaas(prev.empresas).map((emp) =>
        String(emp.id) === String(idEmp)
          ? { ...emp, responsavelNome: emp.responsavelNome || novoResponsavel.nome, telefone: emp.telefone || novoResponsavel.telefone, responsaveis: [novoResponsavel, ...(emp.responsaveis || [])] }
          : emp
      ),
    }));
    notificar(`Responsável ${novoResponsavel.nome} adicionado à empresa ${idEmp}.`);
  };

  const handleMigrarCodigoEmpresa = (idAntigo) => {
    if (!isSuperAdmin) return;
    const empresasAtuais = normalizarEmpresasSaas(saasState.empresas);
    const alvo = empresasAtuais.find((e) => String(e.id) === String(idAntigo));
    if (!alvo) return;
    const novoCodigo = gerarCodigoEmpresa(empresasAtuais);
    const idsAnteriores = Array.from(new Set([...(alvo.idsAnteriores || []), String(idAntigo)]));
    setSaasState((prev) => ({
      ...prev,
      empresas: normalizarEmpresasSaas(prev.empresas).map((emp) => (String(emp.id) === String(idAntigo) ? { ...emp, id: novoCodigo, codigoId: novoCodigo, idsAnteriores } : emp)),
      funcionarios: (prev.funcionarios || []).map((f) => (String(f.empresaId) === String(idAntigo) ? { ...f, empresaId: novoCodigo } : f)),
    }));
    const migrarLista = (lista) => (lista || []).map((item) => (String(item.empresaId) === String(idAntigo) ? { ...item, empresaId: novoCodigo } : item));
    setFrotaBase((prev) => ({
      veiculos: migrarLista(prev.veiculos), abastecimentos: migrarLista(prev.abastecimentos), trocasOleo: migrarLista(prev.trocasOleo),
      manutencoes: migrarLista(prev.manutencoes), pneus: migrarLista(prev.pneus), baterias: migrarLista(prev.baterias),
      encargosVeiculo: migrarLista(prev.encargosVeiculo), depreciacoes: migrarLista(prev.depreciacoes), multas: migrarLista(prev.multas),
      baixasVeiculos: migrarLista(prev.baixasVeiculos), motoristas: migrarLista(prev.motoristas), solicitacoesViagem: migrarLista(prev.solicitacoesViagem),
    }));
    setUsuarios((prev) => migrarLista(prev));
    if (String(empresaId) === String(idAntigo)) setEmpresaId(novoCodigo);
    notificar(`Empresa "${alvo.nome}" migrada para o ID ${novoCodigo}.`);
  };

  const handleLigarNivelEmpresaSistema = (idEmp, novoNivel, nivelAtivo) => {
    if (!isSuperAdmin) return;
    const nivel = [1, 2, 3].includes(Number(novoNivel)) ? Number(novoNivel) : 1;
    setSaasState((prev) => ({
      ...prev,
      empresas: normalizarEmpresasSaas(prev.empresas).map((emp) =>
        String(emp.id) === String(idEmp)
          ? { ...emp, nivel, planoCodigo: `NIVEL_${nivel}`, limiteVeiculos: NIVEIS_ACESSO_EMPRESA[nivel].limiteVeiculos, nivelAtivo: Boolean(nivelAtivo), ativadoEm: nivelAtivo ? new Date().toISOString() : emp.ativadoEm }
          : emp
      ),
    }));
    notificar(nivelAtivo ? `Nível ${nivel} LIGADO para a empresa ${idEmp}.` : `Nível de acesso DESLIGADO para a empresa ${idEmp}.`);
  };

  const handleEnviarAcessoEmailSistema = async (empresaAlvo) => {
    if (!isSuperAdmin || !empresaAlvo) return;
    if (!empresaAlvo.nivelAtivo) return notificar("Ligue o nível de acesso (1, 2 ou 3) antes de enviar o acesso por e-mail.");
    try {
      const convite = await enviarConviteAcessoEmpresa({ empresa: empresaAlvo, endpointEmail: ENDPOINT_CONVITE_EMAIL });
      setSaasState((prev) => ({
        ...prev,
        empresas: normalizarEmpresasSaas(prev.empresas).map((emp) => (String(emp.id) === String(empresaAlvo.id) ? { ...emp, convite } : emp)),
      }));
      notificar(`Convite ${convite.token} gerado para ${empresaAlvo.email}.`);
    } catch (err) {
      notificar(err?.message || "Falha ao enviar acesso por e-mail.");
    }
  };

  const handleAdicionarFuncionarioSaas = (novoFunc) => {
    if (!podeEquipe) return;
    const papelFunc = novoFunc.papel === "GERENTE" ? "GERENTE" : "EXECUTOR";
    setSaasState((prev) => ({ ...prev, funcionarios: [{ ...novoFunc, papel: papelFunc, empresaId: String(empresaEfetivaId) }, ...(prev.funcionarios || [])] }));
    notificar(`${novoFunc.nome} (${papelFunc}) adicionado à empresa ${empresaEfetivaId}.`);
  };

  const handleAlternarAtivoFuncionarioSaas = (funcId) => {
    if (!podeEquipe) return;
    setSaasState((prev) => ({
      ...prev,
      funcionarios: (prev.funcionarios || []).map((f) =>
        Number(f.id) === Number(funcId) && aliasesEmpresaAtual.has(String(f.empresaId))
          ? { ...f, ativo: f.ativo === false ? true : false }
          : f
      ),
    }));
  };

  const abrirCadastroUsuario = () => {
    if (!podeEquipe) return notificar("Apenas Gerente e Diretor podem cadastrar ou alterar usuários.");
    setUsuarioEditandoId(null); setNovoUsuarioNome(""); setNovoUsuarioEmail(""); setNovoUsuarioTelefone(""); setNovoUsuarioPerfil("executor");
    setModalUsuarioAberto(true);
  };

  const abrirEditarUsuario = (u) => {
    if (!podeEquipe) return notificar("Apenas Gerente e Diretor podem atualizar usuários.");
    setUsuarioEditandoId(u.id); setNovoUsuarioNome(u.nome || ""); setNovoUsuarioEmail(u.email || ""); setNovoUsuarioTelefone(u.telefone || ""); setNovoUsuarioPerfil(u.perfil || "executor");
    setModalUsuarioAberto(true);
  };

  const excluirUsuario = (u) => {
    if (!podeEquipe) return notificar("Apenas Gerente e Diretor podem excluir usuários.");
    if (usuarios.length <= 1) return notificar("Mantenha ao menos um usuário ativo no sistema.");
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
      setUsuarios((prev) => prev.map((u) => Number(u.id) === Number(usuarioEditandoId) ? { ...u, nome: novoUsuarioNome.trim(), email: novoUsuarioEmail.trim(), telefone: novoUsuarioTelefone.trim(), perfil: novoUsuarioPerfil } : u));
      setModalUsuarioAberto(false); setUsuarioEditandoId(null);
      return notificar(`Usuário ${novoUsuarioNome.trim()} atualizado.`);
    }
    const novo = { id: Date.now(), empresaId: empresaEfetivaId, nome: novoUsuarioNome.trim(), email: novoUsuarioEmail.trim(), telefone: novoUsuarioTelefone.trim(), perfil: novoUsuarioPerfil, ativo: true };
    setUsuarios((prev) => [novo, ...prev]);
    setModalUsuarioAberto(false);
    notificar(`Usuário ${novo.nome} (${labelPerfil(novo.perfil)}) cadastrado.`);
  };

  const abrirCadastroVeiculo = () => {
    const checagem = validarCadastroVeiculoDaEmpresa({ empresa: empresaAtual, veiculos: veiculosEmpresa, empresaId: empresaEfetivaId });
    if (!checagem.permitido) return notificar(checagem.motivo);
    setVeiculoEmEdicao(null);
    setModalVeiculoAberto(true);
  };

  const abrirEditarVeiculo = (v) => {
    setVeiculoEmEdicao(v);
    setModalVeiculoAberto(true);
  };

  const handleSalvarVeiculoCompleto = (dadosVeiculo) => {
    const idAlvo = veiculoEmEdicao?.id ?? Date.now();
    const statusNormalizado = dadosVeiculo.situacao || dadosVeiculo.status || "Garagem";
    const registro = {
      ...veiculoEmEdicao,
      ...dadosVeiculo,
      id: idAlvo,
      empresaId: veiculoEmEdicao?.empresaId || empresaEfetivaId,
      status: statusNormalizado,
      kmAtual: Number(dadosVeiculo.kmAtual ?? 0),
      revisaoPendente: Boolean(dadosVeiculo.revisaoPendente),
    };
    if (!veiculoEmEdicao) {
      const checagem = validarCadastroVeiculoDaEmpresa({ empresa: empresaAtual, veiculos: veiculosEmpresa, empresaId: empresaEfetivaId });
      if (!checagem.permitido) return notificar(checagem.motivo);
    }
    setFrotaBase((prev) => {
      const lista = Array.isArray(prev.veiculos) ? prev.veiculos : [];
      const existe = lista.some((v) => Number(v.id) === Number(idAlvo));
      return { ...prev, veiculos: existe ? lista.map((v) => (Number(v.id) === Number(idAlvo) ? registro : v)) : [...lista, registro] };
    });
    setVeiculoSelecionadoId(idAlvo); setVeiculoIdLancamento(idAlvo); setVeiculosMarcadosIds([idAlvo]); setSolVeiculoId(idAlvo);
    setModalVeiculoAberto(false); setVeiculoEmEdicao(null);
    setModuloAtivo("veiculos"); setAbaAtiva("operacao");
    notificar(`Veículo ${registro.placa} — ${registro.modelo || ""} guardado.`);
  };

  const abrirNovoAbastecimento = (veiculoInicialId) => {
    const vId = veiculoInicialId || veiculoSelecionado?.id || veiculosEmpresa[0]?.id || "";
    setAbastecimentoEditando(vId ? { veiculoId: vId } : null);
    setModalAbastecimentoAberto(true);
  };

  const editarAbastecimento = (a) => {
    setAbastecimentoEditando(a);
    setModalAbastecimentoAberto(true);
  };

  const handleSalvarAbastecimentoCompleto = (dados) => {
    const idAlvo = abastecimentoEditando?.id ?? Date.now();
    const registro = {
      ...abastecimentoEditando,
      ...dados,
      id: idAlvo,
      empresaId: abastecimentoEditando?.empresaId || empresaEfetivaId,
      veiculoId: Number(dados.veiculoId || veiculoSelecionado?.id || veiculosEmpresa[0]?.id || 1),
    };
    setFrotaBase((prev) => {
      const lista = Array.isArray(prev.abastecimentos) ? prev.abastecimentos : [];
      const existe = lista.some((item) => Number(item.id) === Number(idAlvo));
      return {
        ...prev,
        abastecimentos: existe
          ? lista.map((item) => (Number(item.id) === Number(idAlvo) ? registro : item))
          : [registro, ...lista],
        veiculos: registro.odometro
          ? prev.veiculos.map((v) =>
              Number(v.id) === Number(registro.veiculoId)
                ? { ...v, kmAtual: Math.max(Number(v.kmAtual || 0), Number(registro.odometro)) }
                : v
            )
          : prev.veiculos,
      };
    });
    setAbastecimentoEditando(null);
    setModalAbastecimentoAberto(false);
    notificar("Abastecimento guardado.");
  };

  const excluirAbastecimento = (a) => solicitarConfirmacaoExclusao({
    titulo: "Confirmar exclusão de abastecimento",
    descricao: `Deseja excluir o abastecimento de ${nomeDoVeiculo(a.veiculoId)} em ${a.data}?`,
    aoConfirmar: () => {
      setFrotaBase((prev) => ({ ...prev, abastecimentos: prev.abastecimentos.filter((item) => Number(item.id) !== Number(a.id)) }));
      notificar("Abastecimento excluído.");
    },
  });

  const abrirCadastroMotorista = () => {
    setMotoristaEditando(null);
    setModalMotoristaAberto(true);
  };

  const abrirEditarMotorista = (m) => {
    setMotoristaEditando(m);
    setModalMotoristaAberto(true);
  };

  const handleSalvarMotoristaCompleto = (dados) => {
    const idAlvo = motoristaEditando?.id ?? Date.now();
    const registro = {
      ...motoristaEditando,
      ...dados,
      id: idAlvo,
      empresaId: motoristaEditando?.empresaId || empresaEfetivaId,
      ativo: dados.situacao ? dados.situacao === "Ativo" : true,
    };
    setFrotaBase((prev) => {
      const lista = Array.isArray(prev.motoristas) ? prev.motoristas : [];
      const existe = lista.some((item) => Number(item.id) === Number(idAlvo));
      return {
        ...prev,
        motoristas: existe
          ? lista.map((item) => (Number(item.id) === Number(idAlvo) ? registro : item))
          : [registro, ...lista],
      };
    });
    setSolMotoristaId(idAlvo);
    setMotoristaEditando(null);
    setModalMotoristaAberto(false);
    setModuloAtivo("motoristas");
    setAbaAtiva("operacao");
    notificar(`Motorista ${registro.nome} guardado.`);
  };

  const excluirMotorista = (m) => {
    solicitarConfirmacaoExclusao({
      titulo: "Confirmar exclusão de motorista",
      descricao: `Deseja realmente excluir o motorista "${m.nome}"?`,
      aoConfirmar: () => {
        setFrotaBase((prev) => ({ ...prev, motoristas: (prev.motoristas || []).filter((item) => Number(item.id) !== Number(m.id)) }));
        notificar(`Motorista ${m.nome} excluído do sistema.`);
      },
    });
  };

  const abrirNovaManutencao = (veiculoInicialId) => {
    const vId = veiculoInicialId || veiculoSelecionado?.id || veiculosEmpresa[0]?.id || "";
    setManutencaoEditando(vId ? { veiculoId: vId } : null);
    setModalManutencaoAberto(true);
  };

  const editarManutencao = (m) => {
    setManutencaoEditando(m);
    setModalManutencaoAberto(true);
  };

  const handleSalvarManutencaoCompleto = (dados) => {
    const idAlvo = manutencaoEditando?.id ?? Date.now();
    const registro = {
      ...manutencaoEditando,
      ...dados,
      id: idAlvo,
      empresaId: manutencaoEditando?.empresaId || empresaEfetivaId,
      veiculoId: Number(dados.veiculoId || veiculoSelecionado?.id || veiculosEmpresa[0]?.id || 1),
    };
    setFrotaBase((prev) => {
      const lista = Array.isArray(prev.manutencoes) ? prev.manutencoes : [];
      const existe = lista.some((item) => Number(item.id) === Number(idAlvo));
      return {
        ...prev,
        manutencoes: existe
          ? lista.map((item) => (Number(item.id) === Number(idAlvo) ? registro : item))
          : [registro, ...lista],
      };
    });
    setManutencaoEditando(null);
    setModalManutencaoAberto(false);
    notificar("Manutenção guardada.");
  };

  const excluirManutencao = (m) => solicitarConfirmacaoExclusao({
    titulo: "Confirmar exclusão de manutenção",
    descricao: `Deseja excluir a manutenção de ${nomeDoVeiculo(m.veiculoId)}?`,
    aoConfirmar: () => {
      setFrotaBase((prev) => ({ ...prev, manutencoes: prev.manutencoes.filter((item) => Number(item.id) !== Number(m.id)) }));
      notificar("Manutenção excluída.");
    },
  });

  const abrirModalSolicitacao = (veiculoInicialId) => {
    const vId = veiculoInicialId || (veiculoSelecionado ? veiculoSelecionado.id : veiculosEmpresa[0]?.id || 1);
    const v = mapaVeiculos[Number(vId)];
    setSolicitacaoEditandoId(null); setSolMotoristaId(motoristasEmpresa[0]?.id || 1); setSolVeiculoId(vId);
    setSolDestino(""); setSolDataSaida(hojeIso()); setSolKmSaida(String(v?.kmAtual ?? 0));
    setModalSolicitacaoAberto(true);
  };

  const abrirEditarSolicitacao = (s) => {
    setSolicitacaoEditandoId(s.id); setSolMotoristaId(Number(s.motoristaId || 1)); setSolVeiculoId(Number(s.veiculoId || 1));
    setSolDestino(s.destino || ""); setSolDataSaida(s.dataSaida || hojeIso()); setSolKmSaida(String(s.kmSaida ?? 0));
    setModalSolicitacaoAberto(true);
  };

  const excluirSolicitacao = (s) => solicitarConfirmacaoExclusao({
    titulo: "Confirmar exclusão de solicitação",
    descricao: `Deseja realmente excluir a solicitação ${s.codigo}?`,
    aoConfirmar: () => {
      setFrotaBase((prev) => ({ ...prev, solicitacoesViagem: (prev.solicitacoesViagem || []).filter((item) => Number(item.id) !== Number(s.id)) }));
      notificar(`Solicitação ${s.codigo} excluída.`);
    },
  });

  const criarSolicitacaoVinculo = (e) => {
    e.preventDefault();
    const vId = Number(solVeiculoId); const mId = Number(solMotoristaId); const kmSaidaNum = Number(solKmSaida || 0);
    if (solicitacaoEditandoId !== null) {
      setFrotaBase((prev) => ({ ...prev, solicitacoesViagem: (prev.solicitacoesViagem || []).map((s) => Number(s.id) === Number(solicitacaoEditandoId) ? { ...s, motoristaId: mId, veiculoId: vId, destino: solDestino.trim() || "Rota operacional", dataSaida: solDataSaida, kmSaida: kmSaidaNum } : s) }));
      setModalSolicitacaoAberto(false); setSolicitacaoEditandoId(null);
      return notificar("Solicitação atualizada.");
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
      veiculos: prev.veiculos.map((v) => (Number(v.id) === vId ? { ...v, status: "Em rota", kmAtual: Math.max(Number(v.kmAtual || 0), kmSaidaNum) } : v)),
    }));
    setSolicitacaoDevolucaoId(nova.id); setVistoriaMotoristaId(mId); setVistoriaVeiculoId(vId);
    setKmSaidaForm(String(nova.kmSaida)); setKmRetornoForm(""); setKmPercorridosForm(""); setOcorrenciasForm("");
    setChecklistSaidaForm(criarChecklistVazio()); setChecklistRetornoForm(criarChecklistVazio());
    setModalSolicitacaoAberto(false); setModuloAtivo("devolucao"); setAbaAtiva("operacao");
    notificar(`Solicitação ${nova.codigo} gerada.`);
  };

  const abrirDevolucaoSolicitacao = (sol) => {
    if (!sol) return;
    setSolicitacaoDevolucaoId(sol.id); setVistoriaMotoristaId(Number(sol.motoristaId || motoristasEmpresa[0]?.id || 1));
    setVistoriaVeiculoId(Number(sol.veiculoId || veiculosEmpresa[0]?.id || 1));
    setKmSaidaForm(sol.kmSaida != null ? String(sol.kmSaida) : ""); setKmRetornoForm(sol.kmRetorno != null ? String(sol.kmRetorno) : "");
    setKmPercorridosForm(sol.kmPercorridos != null ? String(sol.kmPercorridos) : ""); setOcorrenciasForm(sol.ocorrencias || "");
    setChecklistSaidaForm({ ...criarChecklistVazio(), ...(sol.checklistSaida || {}) });
    setChecklistRetornoForm({ ...criarChecklistVazio(), ...(sol.checklistRetorno || {}) });
    setModuloAtivo("devolucao"); setAbaAtiva("operacao");
  };

  const cancelarSolicitacaoSemUso = () => {
    const solAlvo = solicitacoesEmpresa.find((s) => Number(s.id) === Number(solicitacaoDevolucaoId));
    const vId = Number(vistoriaVeiculoId || solAlvo?.veiculoId || 0);
    setFrotaBase((prev) => ({
      ...prev,
      solicitacoesViagem: (prev.solicitacoesViagem || []).map((s) => solAlvo && Number(s.id) === Number(solAlvo.id) ? { ...s, status: "CANCELADA", ocorrencias: ocorrenciasForm.trim() || "Cancelada — veículo não utilizado." } : s),
      veiculos: prev.veiculos.map((v) => (Number(v.id) === vId ? { ...v, status: "Ativo" } : v)),
    }));
    notificar("Solicitação cancelada e veículo devolvido a Ativo.");
  };

  const confirmarDevolucaoEVistoria = (e) => {
    e.preventDefault();
    const solAlvo = solicitacoesEmpresa.find((s) => Number(s.id) === Number(solicitacaoDevolucaoId));
    const vId = Number(vistoriaVeiculoId || solAlvo?.veiculoId || 0); const mId = Number(vistoriaMotoristaId || solAlvo?.motoristaId || 0);
    const saidaNum = kmSaidaForm === "" ? 0 : Number(kmSaidaForm);
    const retornoNum = kmRetornoForm === "" ? null : Number(kmRetornoForm);
    const percorridosNum = kmPercorridosForm === "" ? null : Number(kmPercorridosForm);
    if (retornoNum !== null && retornoNum < saidaNum) return notificar("O KM de retorno não pode ser menor que o KM de saída.");
    const hoje = new Date().toISOString().slice(0, 10);
    setFrotaBase((prev) => {
      const listaAtual = prev.solicitacoesViagem || [];
      const existe = solAlvo && listaAtual.some((s) => Number(s.id) === Number(solAlvo.id));
      const atualizada = {
        id: solAlvo?.id || Date.now(), empresaId: empresaEfetivaId, codigo: solAlvo?.codigo || `SOL-${String(Date.now()).slice(-4)}`,
        motoristaId: mId, veiculoId: vId, destino: solAlvo?.destino || "Vistoria e devolução",
        dataSaida: solAlvo?.dataSaida || hoje, kmSaida: saidaNum, kmRetorno: retornoNum, kmPercorridos: percorridosNum,
        ocorrencias: ocorrenciasForm.trim(), checklistSaida: { ...checklistSaidaForm }, checklistRetorno: { ...checklistRetornoForm },
        status: "DEVOLVIDA", dataDevolucao: hoje,
      };
      return {
        ...prev,
        solicitacoesViagem: existe ? listaAtual.map((s) => (Number(s.id) === Number(solAlvo.id) ? atualizada : s)) : [atualizada, ...listaAtual],
        veiculos: prev.veiculos.map((v) => (Number(v.id) === vId ? { ...v, kmAtual: retornoNum === null ? v.kmAtual : retornoNum, status: "Ativo" } : v)),
      };
    });
    notificar("Devolução e vistoria registradas.");
  };

  const abrirModalBaixaVeiculo = (veiculo) => {
    if (!veiculo) return;
    setVeiculoParaBaixa(veiculo); setMotivoBaixa("VENDA"); setDataBaixa(hojeIso()); setObservacaoBaixa("");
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
        const registroBaixa = { id: Date.now(), empresaId: alvo.empresaId, veiculoId: idAlvo, placa: alvo.placa, modelo: alvo.modelo, kmFinal: Number(alvo.kmAtual || 0), motivo: motivoBaixa, data: dataBaixa, observacao: observacaoBaixa.trim(), responsavel: labelPerfil(perfilLogado) };
        const restantes = frotaBase.veiculos.filter((v) => Number(v.id) !== idAlvo);
        setFrotaBase((prev) => ({ ...prev, veiculos: restantes, baixasVeiculos: [registroBaixa, ...(prev.baixasVeiculos || [])] }));
        setVeiculosMarcadosIds((prev) => prev.filter((id) => Number(id) !== idAlvo));
        if (Number(veiculoSelecionadoId) === idAlvo) {
          const proximo = restantes.find((v) => aliasesEmpresaAtual.has(String(v.empresaId)));
          setVeiculoSelecionadoId(proximo ? proximo.id : null); setVeiculoIdLancamento(proximo ? proximo.id : null);
        }
        setVeiculoParaBaixa(null);
        notificar(`Veículo ${registroBaixa.placa} excluído.`);
      },
    });
  };

  const handleAbrirRelatorioDoDashboard = (codigo) => {
    if (!podeRelatorios) return notificar("Acesso a relatórios bloqueado para o perfil Executor.");
    setRelatorioAtivo(codigo || "R01");
    setAbaAtiva("relatorios");
  };

  const handleAcaoOperacao = (acao, event) => {
    event?.currentTarget?.blur?.();
    if (acao.exigeRelatorios && !podeRelatorios) return notificar("Acesso a relatórios bloqueado para o perfil Executor.");
    if (acao.id === "veiculos") return abrirCadastroVeiculo();
    if (acao.id === "motoristas") return abrirCadastroMotorista();
    if (acao.id === "consultar-motoristas") return (setModuloAtivo("motoristas"), setAbaAtiva("operacao"));
    if (acao.id === "vincular-motorista") return abrirModalSolicitacao(veiculoSelecionado?.id);
    if (acao.id === "consultar-veiculo") return (setModuloAtivo("consultar-veiculo"), setAbaAtiva("operacao"));
    setModuloAtivo(acao.id);
    setRelatorioAtivo(acao.relatorio || "R01");
    setAbaAtiva(acao.id === "relatorios" ? "relatorios" : "operacao");
  };

  const handleMenuLateral = (item, event) => {
    event?.currentTarget?.blur?.();
    if (item.exigeRelatorios && !podeRelatorios) return notificar("Acesso a BI e relatórios bloqueado para o perfil Executor.");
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
      <select value={veiculoIdLancamento ?? veiculoSelecionado?.id ?? ""} onChange={(e) => setVeiculoIdLancamento(Number(e.target.value))} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }}>
        {veiculosEmpresa.map((v) => <option key={v.id} value={v.id}>{v.placa} — {v.modelo}</option>)}
      </select>
    </label>
  );

  const selecionarAbaManutencao = (aba) => {
    setAbaLancamentoManutencao(aba);
    if (["seguro", "ipva", "licenciamento", "pedagio"].includes(aba)) {
      const tipoUpper = aba.toUpperCase();
      setTipoEncargo(tipoUpper);
      if (tipoUpper === "IPVA") setSeguradoraOuOrgao("DETRAN / IPVA");
      else if (tipoUpper === "LICENCIAMENTO") setSeguradoraOuOrgao("DETRAN / CRLV");
      else if (tipoUpper === "SEGURO") setSeguradoraOuOrgao("Seguradora");
      else if (tipoUpper === "PEDAGIO") setSeguradoraOuOrgao("Concessionária / Tag");
    }
  };

  const lancarTrocaOleo = (e) => {
    e.preventDefault();
    const alvoId = Number(veiculoIdLancamento || veiculoSelecionado?.id || veiculosEmpresa[0]?.id);
    if (!alvoId) return;
    const kmBase = kmOleo === "" ? Number(mapaVeiculos[alvoId]?.kmAtual || 0) : Number(kmOleo);
    const payload = { veiculoId: alvoId, dataTroca: dataOleo, kmTroca: kmBase, intervaloDias: Math.max(1, Number(intervaloDiasOleo || 180)), intervaloKm: Math.max(100, Number(intervaloKmOleo || 15000)), oleo: tipoOleo.trim() || "15W40", valorTotal: Number(valorOleo || 0) };
    if (oleoEditandoId !== null) {
      setFrotaBase((prev) => ({ ...prev, trocasOleo: (prev.trocasOleo || []).map((t) => Number(t.id) === Number(oleoEditandoId) ? { ...t, ...payload } : t) }));
      setOleoEditandoId(null); setKmOleo(""); setVeiculoSelecionadoId(alvoId);
      return notificar("Troca de óleo atualizada.");
    }
    setFrotaBase((prev) => ({ ...prev, trocasOleo: [{ id: Date.now(), empresaId: empresaEfetivaId, ...payload }, ...(prev.trocasOleo || [])] }));
    setKmOleo("");
    notificar("Troca de óleo registrada.");
  };

  const editarTrocaOleo = (t) => {
    setOleoEditandoId(t.id); prepararVeiculoEdicao(t); setDataOleo(t.dataTroca || hojeIso()); setKmOleo(String(t.kmTroca ?? 0));
    setIntervaloDiasOleo(String(t.intervaloDias ?? 180)); setIntervaloKmOleo(String(t.intervaloKm ?? 15000)); setTipoOleo(t.oleo || "15W40"); setValorOleo(String(t.valorTotal ?? 0));
  };

  const excluirTrocaOleo = (t) => solicitarConfirmacaoExclusao({
    titulo: "Confirmar exclusão de troca de óleo",
    descricao: `Deseja excluir a troca de óleo de ${nomeDoVeiculo(t.veiculoId)}?`,
    aoConfirmar: () => {
      setFrotaBase((prev) => ({ ...prev, trocasOleo: (prev.trocasOleo || []).filter((item) => Number(item.id) !== Number(t.id)) }));
      if (Number(oleoEditandoId) === Number(t.id)) setOleoEditandoId(null);
      notificar("Troca de óleo excluída.");
    },
  });

  const lancarBateriaVeiculo = (e) => {
    e.preventDefault();
    const alvoEdicaoId = Number(veiculoIdLancamento || veiculoSelecionado?.id || veiculosEmpresa[0]?.id);
    const valorNum = Number(valorBateria || 0);
    const marcaLimpa = marcaBateria.trim() || "Bateria";
    const ampLimpa = amperagemBateria.trim() || "—";
    const dataRef = dataLancamento || new Date().toISOString().slice(0, 10);

    if (bateriaEditandoId !== null) {
      setFrotaBase((prev) => ({
        ...prev,
        baterias: (prev.baterias || []).map((b) =>
          Number(b.id) === Number(bateriaEditandoId)
            ? { ...b, veiculoId: alvoEdicaoId, data: dataRef, marca: marcaLimpa, amperagem: ampLimpa, valorTotal: valorNum }
            : b
        ),
        manutencoes: prev.manutencoes.map((m) =>
          Number(m.origemId) === Number(bateriaEditandoId) && m.categoria === "BATERIA"
            ? { ...m, veiculoId: alvoEdicaoId, data: dataRef, descricao: `${marcaLimpa} ${ampLimpa}`, valorTotal: valorNum }
            : m
        ),
      }));
      setBateriaEditandoId(null);
      setVeiculoSelecionadoId(alvoEdicaoId);
      setValorBateria("");
      return notificar("Bateria atualizada.");
    }

    const destinos = idsAlvoLancamento.length > 0 ? idsAlvoLancamento : alvoEdicaoId ? [alvoEdicaoId] : [];
    const baseTime = Date.now();
    const novasBaterias = destinos.map((vId, idx) => ({
      id: baseTime + idx,
      empresaId: empresaEfetivaId,
      veiculoId: vId,
      data: dataRef,
      marca: marcaLimpa,
      amperagem: ampLimpa,
      valorTotal: valorNum,
    }));
    const novasManutencoes = novasBaterias.map((b, idx) => ({
      id: baseTime + 1000 + idx,
      origemId: b.id,
      empresaId: empresaEfetivaId,
      veiculoId: b.veiculoId,
      data: dataRef,
      tipo: "BATERIA",
      categoria: "BATERIA",
      descricao: `${marcaLimpa} ${ampLimpa}`,
      valorMaoObra: 0,
      valorTotal: valorNum,
    }));

    setFrotaBase((prev) => ({
      ...prev,
      baterias: [...novasBaterias, ...(prev.baterias || [])],
      manutencoes: [...novasManutencoes, ...prev.manutencoes],
    }));
    setValorBateria("");
    notificar(`Troca de bateria lançada para ${novasBaterias.length} veículo(s).`);
  };

  const lancarPneuVeiculo = (e) => {
    e.preventDefault();
    const alvoEdicaoId = Number(veiculoIdLancamento || veiculoSelecionado?.id || veiculosEmpresa[0]?.id);
    const valorNum = Number(valorPneu || 0);
    const marcaLimpa = marcaPneu.trim() || "Pneu";
    const medidaLimpa = medidaPneu.trim() || "—";
    const posLimpa = posicaoPneu.trim() || "Eixo";
    const dataRef = dataLancamento || new Date().toISOString().slice(0, 10);

    if (pneuEditandoId !== null) {
      setFrotaBase((prev) => ({
        ...prev,
        pneus: (prev.pneus || []).map((p) =>
          Number(p.id) === Number(pneuEditandoId)
            ? { ...p, veiculoId: alvoEdicaoId, data: dataRef, marca: marcaLimpa, medida: medidaLimpa, posicao: posLimpa, valorTotal: valorNum }
            : p
        ),
        manutencoes: prev.manutencoes.map((m) =>
          Number(m.origemId) === Number(pneuEditandoId) && m.categoria === "PNEUS"
            ? { ...m, veiculoId: alvoEdicaoId, data: dataRef, descricao: `${marcaLimpa} ${medidaLimpa} (${posLimpa})`, valorTotal: valorNum }
            : m
        ),
      }));
      setPneuEditandoId(null);
      setVeiculoSelecionadoId(alvoEdicaoId);
      setValorPneu("");
      return notificar("Registro de pneu atualizado.");
    }

    const destinos = idsAlvoLancamento.length > 0 ? idsAlvoLancamento : alvoEdicaoId ? [alvoEdicaoId] : [];
    const baseTime = Date.now();
    const novosPneus = destinos.map((vId, idx) => ({
      id: baseTime + idx,
      empresaId: empresaEfetivaId,
      veiculoId: vId,
      data: dataRef,
      marca: marcaLimpa,
      medida: medidaLimpa,
      posicao: posLimpa,
      kmTroca: Number(mapaVeiculos[vId]?.kmAtual || 0),
      valorTotal: valorNum,
    }));
    const novasManutencoes = novosPneus.map((p, idx) => ({
      id: baseTime + 2000 + idx,
      origemId: p.id,
      empresaId: empresaEfetivaId,
      veiculoId: p.veiculoId,
      data: dataRef,
      tipo: "PNEUS",
      categoria: "PNEUS",
      descricao: `${marcaLimpa} ${medidaLimpa} (${posLimpa})`,
      valorMaoObra: 0,
      valorTotal: valorNum,
    }));

    setFrotaBase((prev) => ({
      ...prev,
      pneus: [...novosPneus, ...(prev.pneus || [])],
      manutencoes: [...novasManutencoes, ...prev.manutencoes],
    }));
    setValorPneu("");
    notificar(`Pneu lançado para ${novosPneus.length} veículo(s).`);
  };

  const lancarRevisaoMaoObra = (e) => {
    e.preventDefault();
    const maoObra = Number(valorMaoObra || 0);
    const pecas = Number(valorPecasRevisao || 0);
    const alvoEdicaoId = Number(veiculoIdLancamento || veiculoSelecionado?.id || veiculosEmpresa[0]?.id);
    const descLimpa = descricaoRevisao.trim() || "Revisão programada";
    const dataRef = dataLancamento || new Date().toISOString().slice(0, 10);

    if (revisaoEditandoId !== null) {
      setFrotaBase((prev) => ({
        ...prev,
        manutencoes: prev.manutencoes.map((m) =>
          Number(m.id) === Number(revisaoEditandoId)
            ? {
                ...m,
                veiculoId: alvoEdicaoId,
                data: dataRef,
                tipo: "REVISAO_MAO_DE_OBRA",
                categoria: "REVISAO_MAO_DE_OBRA",
                descricao: `${descLimpa} (Mão de obra: ${formatarMoeda(maoObra, moeda, taxaEur)})`,
                valorMaoObra: maoObra,
                valorTotal: maoObra + pecas,
              }
            : m
        ),
      }));
      setRevisaoEditandoId(null);
      setVeiculoSelecionadoId(alvoEdicaoId);
      setValorMaoObra("");
      setValorPecasRevisao("");
      return notificar("Revisão atualizada.");
    }

    const destinos = idsAlvoLancamento.length > 0 ? idsAlvoLancamento : alvoEdicaoId ? [alvoEdicaoId] : [];
    const baseTime = Date.now();
    const novos = destinos.map((vId, idx) => ({
      id: baseTime + idx,
      empresaId: empresaEfetivaId,
      veiculoId: vId,
      data: dataRef,
      tipo: "REVISAO_MAO_DE_OBRA",
      categoria: "REVISAO_MAO_DE_OBRA",
      descricao: `${descLimpa} (Mão de obra: ${formatarMoeda(maoObra, moeda, taxaEur)})`,
      valorMaoObra: maoObra,
      valorTotal: maoObra + pecas,
    }));
    setFrotaBase((prev) => ({ ...prev, manutencoes: [...novos, ...prev.manutencoes] }));
    setValorMaoObra("");
    setValorPecasRevisao("");
    notificar(`Revisão lançada para ${novos.length} veículo(s).`);
  };

  const lancarEncargoVeiculo = (e) => {
    e.preventDefault();
    const alvoEdicaoId = Number(veiculoIdLancamento || veiculoSelecionado?.id || veiculosEmpresa[0]?.id);
    const tipoEfetivo = ["seguro", "ipva", "licenciamento", "pedagio"].includes(abaLancamentoManutencao)
      ? abaLancamentoManutencao.toUpperCase()
      : String(tipoEncargo || "LICENCIAMENTO").toUpperCase();
    const valorNum = Number(valorEncargo || 0);
    const provedorLimpo = seguradoraOuOrgao.trim() || tipoEfetivo;
    const vencLimpo = vencimentoEncargo || "";
    const dataRef = dataLancamento || new Date().toISOString().slice(0, 10);

    if (encargoEditandoId !== null) {
      setFrotaBase((prev) => ({
        ...prev,
        encargosVeiculo: (prev.encargosVeiculo || []).map((enc) =>
          Number(enc.id) === Number(encargoEditandoId)
            ? { ...enc, veiculoId: alvoEdicaoId, data: dataRef, tipo: tipoEfetivo, provedor: provedorLimpo, vencimento: vencLimpo, valorTotal: valorNum }
            : enc
        ),
        manutencoes: prev.manutencoes.map((m) =>
          Number(m.origemId) === Number(encargoEditandoId) && m.categoria === tipoEfetivo
            ? { ...m, veiculoId: alvoEdicaoId, data: dataRef, tipo: tipoEfetivo, descricao: `${provedorLimpo}${vencLimpo ? ` (Venc.: ${vencLimpo})` : ""}`, valorTotal: valorNum }
            : m
        ),
      }));
      setEncargoEditandoId(null);
      setVeiculoSelecionadoId(alvoEdicaoId);
      setValorEncargo("");
      return notificar("Encargo atualizado.");
    }

    const destinos = idsAlvoLancamento.length > 0 ? idsAlvoLancamento : alvoEdicaoId ? [alvoEdicaoId] : [];
    const baseTime = Date.now();
    const novosEncargos = destinos.map((vId, idx) => ({
      id: baseTime + idx,
      empresaId: empresaEfetivaId,
      veiculoId: vId,
      data: dataRef,
      tipo: tipoEfetivo,
      provedor: provedorLimpo,
      vencimento: vencLimpo,
      valorTotal: valorNum,
    }));
    const novasManutencoes = novosEncargos.map((enc, idx) => ({
      id: baseTime + 3000 + idx,
      origemId: enc.id,
      empresaId: empresaEfetivaId,
      veiculoId: enc.veiculoId,
      data: dataRef,
      tipo: tipoEfetivo,
      categoria: tipoEfetivo,
      descricao: `${provedorLimpo}${vencLimpo ? ` (Venc.: ${vencLimpo})` : ""}`,
      valorMaoObra: 0,
      valorTotal: valorNum,
    }));

    setFrotaBase((prev) => ({
      ...prev,
      encargosVeiculo: [...novosEncargos, ...(prev.encargosVeiculo || [])],
      manutencoes: [...novasManutencoes, ...prev.manutencoes],
    }));
    setValorEncargo("");
    notificar(`${tipoEfetivo} lançado para ${novosEncargos.length} veículo(s).`);
  };

  const lancarDepreciacaoVeiculo = (e) => {
    e.preventDefault();
    const valorBem = Number(valorBemDep || 0); const residual = Number(valorResidualDep || 0);
    const vida = Math.max(1, Number(vidaUtilAnosDep || 1)); const anos = Math.max(0, Number(anosDecorridosDep || 0));
    const anual = Math.max(0, (valorBem - residual) / vida);
    const acumulada = Math.min(Math.max(0, valorBem - residual), anual * anos);
    const contabil = Math.max(residual, valorBem - acumulada);
    const alvoEdicaoId = Number(veiculoIdLancamento || veiculoSelecionado?.id || veiculosEmpresa[0]?.id);
    if (depEditandoId !== null) {
      setFrotaBase((prev) => ({ ...prev, depreciacoes: (prev.depreciacoes || []).map((d) => Number(d.id) === Number(depEditandoId) ? { ...d, veiculoId: alvoEdicaoId, data: dataLancamento, valorBem, residual, vida, anos, anual, acumulada, contabil } : d) }));
      setDepEditandoId(null); setVeiculoSelecionadoId(alvoEdicaoId);
      return notificar("Depreciação atualizada.");
    }
    const destinos = idsAlvoLancamento.length > 0 ? idsAlvoLancamento : alvoEdicaoId ? [alvoEdicaoId] : [];
    const baseTime = Date.now();
    const novos = destinos.map((vId, idx) => ({ id: baseTime + idx, empresaId: empresaEfetivaId, veiculoId: vId, data: dataLancamento, valorBem, residual, vida, anos, anual, acumulada, contabil }));
    setFrotaBase((prev) => ({ ...prev, depreciacoes: [...novos, ...(prev.depreciacoes || [])] }));
    notificar(`Depreciação registrada para ${novos.length} veículo(s).`);
  };

  const editarDepreciacao = (d) => { setDepEditandoId(d.id); prepararVeiculoEdicao(d); setValorBemDep(String(d.valorBem ?? 0)); setValorResidualDep(String(d.residual ?? 0)); setVidaUtilAnosDep(String(d.vida ?? 5)); setAnosDecorridosDep(String(d.anos ?? 1)); };
  const excluirDepreciacao = (d) => solicitarConfirmacaoExclusao({ titulo: "Confirmar exclusão de depreciação", descricao: `Deseja excluir a depreciação de ${nomeDoVeiculo(d.veiculoId)}?`, aoConfirmar: () => setFrotaBase((prev) => ({ ...prev, depreciacoes: (prev.depreciacoes || []).filter((item) => Number(item.id) !== Number(d.id)) })) });

  const lancarMultaVeiculo = (e) => {
    e.preventDefault();
    const alvoId = Number(veiculoIdLancamento || veiculoSelecionado?.id || veiculosEmpresa[0]?.id);
    if (!alvoId) return;
    if (multaEditandoId !== null) {
      setFrotaBase((prev) => ({ ...prev, multas: (prev.multas || []).map((m) => Number(m.id) === Number(multaEditandoId) ? { ...m, veiculoId: alvoId, data: dataMulta, auto: autoMulta.trim() || "—", descricao: descricaoMulta.trim() || "Infração de trânsito", pontos: Number(pontosMulta || 0), valorTotal: Number(valorMulta || 0) } : m) }));
      setMultaEditandoId(null); setVeiculoSelecionadoId(alvoId);
      return notificar("Multa atualizada.");
    }
    setFrotaBase((prev) => ({ ...prev, multas: [{ id: Date.now(), empresaId: empresaEfetivaId, veiculoId: alvoId, data: dataMulta, auto: autoMulta.trim() || `AIT-${String(Date.now()).slice(-5)}`, descricao: descricaoMulta.trim() || "Infração de trânsito", pontos: Number(pontosMulta || 0), valorTotal: Number(valorMulta || 0) }, ...(prev.multas || [])] }));
    setAutoMulta("");
    notificar("Multa lançada.");
  };

  const editarMulta = (m) => { setMultaEditandoId(m.id); prepararVeiculoEdicao(m); setDataMulta(m.data || hojeIso()); setAutoMulta(m.auto || ""); setDescricaoMulta(m.descricao || ""); setPontosMulta(String(m.pontos ?? 0)); setValorMulta(String(m.valorTotal ?? 0)); };
  const excluirMulta = (m) => solicitarConfirmacaoExclusao({ titulo: "Confirmar exclusão de multa", descricao: `Deseja excluir a multa ${m.auto} de ${nomeDoVeiculo(m.veiculoId)}?`, aoConfirmar: () => setFrotaBase((prev) => ({ ...prev, multas: (prev.multas || []).filter((item) => Number(item.id) !== Number(m.id)) })) });

  const renderBarraFiltroVeiculos = () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 14, alignItems: "center" }}>
      <select aria-label="Filtrar veículos" value={veiculoSelecionadoId || ""} onChange={(e) => { const val = e.target.value ? Number(e.target.value) : null; setVeiculoSelecionadoId(val); if (val) { setVeiculoIdLancamento(val); setVeiculosMarcadosIds([val]); } }} style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid var(--borda)", minWidth: 260 }}>
        <option value="">Todos os veículos ({veiculosEmpresa.length})</option>
        {veiculosEmpresa.map((v) => <option key={v.id} value={v.id}>{v.placa} — {v.modelo}</option>)}
      </select>
      {veiculoSelecionadoId && <button type="button" className="btn-secondary" onClick={() => setVeiculoSelecionadoId(null)}>Limpar filtro</button>}
    </div>
  );

  const renderPainelAbastecimento = () => {
    const total = abastecimentosFiltrados.reduce((s, a) => s + Number(a.valorTotal || 0), 0);
    return (
      <section className="panel" style={{ marginBottom: 18 }}>
        <div className="dash-card-header">
          <div><h2 style={{ margin: 0 }}>Abastecimento {veiculoSelecionado ? `— ${veiculoSelecionado.placa}` : ""}</h2><p className="muted">Módulo independente de manutenção.</p></div>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" className="btn-primary" onClick={() => abrirNovoAbastecimento(veiculoSelecionado?.id)}>Novo Abastecimento</button>
            {podeRelatorios && <button type="button" className="btn-outline-sm" onClick={() => handleAbrirRelatorioDoDashboard("R15")}>Abrir R15</button>}
          </div>
        </div>
        {renderBarraFiltroVeiculos()}
        <p className="muted" style={{ marginBottom: 10 }}><strong>{abastecimentosFiltrados.length}</strong> registro(s) · Total: <strong>{formatarMoeda(total, moeda, taxaEur)}</strong></p>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Carro</th><th>Data</th><th>Tipo</th><th>Quantidade</th><th>NF / Anexo</th><th>Valor Total</th><th>Ações</th></tr></thead>
            <tbody>
              {abastecimentosFiltrados.map((a) => (
                <tr key={a.id}>
                  <td><strong>{nomeDoVeiculo(a.veiculoId)}</strong></td>
                  <td>{a.data}</td>
                  <td>{a.combustivel || a.tipo}</td>
                  <td>{a.volume ?? a.quantidade}</td>
                  <td>{a.notaFiscal || a.anexoNome || "—"}</td>
                  <td>{formatarMoeda(a.valorTotal, moeda, taxaEur)}</td>
                  <td>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      <button type="button" className="btn-secondary" onClick={() => editarAbastecimento(a)}>✏️ Editar</button>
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
          <div><h2 style={{ margin: 0 }}>Troca de Óleo {veiculoSelecionado ? `— ${veiculoSelecionado.placa}` : ""}</h2><p className="muted">Alerta automático por data e KM.</p></div>
          {podeRelatorios && <button type="button" className="btn-outline-sm" onClick={() => handleAbrirRelatorioDoDashboard("R09")}>Abrir R09</button>}
        </div>
        {alertasOleoEmpresa.length > 0 && <div style={{ marginBottom: 14, padding: 12, borderRadius: 10, background: "#fef2f2", border: "1px solid #fecaca", color: "#991b1b" }}><strong>Alertas ativos ({alertasOleoEmpresa.length}):</strong> {alertasOleoEmpresa.map((a) => `${a.placa} — ${a.resumo}`).join(" | ")}</div>}
        {renderBarraFiltroVeiculos()}
        <form onSubmit={lancarTrocaOleo} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12, marginBottom: 16 }}>
          {renderSeletorVeiculoLancamento()}
          <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Data<input type="date" value={dataOleo} onChange={(e) => setDataOleo(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
          <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>KM ({Number(kmAtualAlvo).toLocaleString("pt-BR")})<input type="number" value={kmOleo} onChange={(e) => setKmOleo(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
          <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Validade (dias)<input type="number" min="1" value={intervaloDiasOleo} onChange={(e) => setIntervaloDiasOleo(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
          <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Validade (KM)<input type="number" min="100" value={intervaloKmOleo} onChange={(e) => setIntervaloKmOleo(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
          <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Óleo<input type="text" value={tipoOleo} onChange={(e) => setTipoOleo(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
          <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Valor<input type="number" step="0.01" value={valorOleo} onChange={(e) => setValorOleo(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
          <div style={{ display: "flex", alignItems: "end", gap: 6 }}><button type="submit" className="btn-primary" style={{ flex: 1 }}>{oleoEditandoId ? "Atualizar" : "Salvar"}</button>{oleoEditandoId && <button type="button" className="btn-secondary" onClick={() => setOleoEditandoId(null)}>Cancelar</button>}</div>
        </form>
        <div className="table-wrap"><table><thead><tr><th>Veículo</th><th>Óleo</th><th>Venc. Data</th><th>Venc. KM</th><th>Alerta</th><th>Valor</th><th>Ações</th></tr></thead><tbody>{trocasOleoFiltradas.map((t) => { const v = mapaVeiculos[Number(t.veiculoId)]; const alerta = avaliarAlertaOleo(t, v?.kmAtual); const cor = alerta.nivel === "VENCIDO" ? { bg: "#fee2e2", fg: "#991b1b" } : alerta.nivel === "PROXIMO" ? { bg: "#fef9c3", fg: "#854d0e" } : { bg: "#dcfce7", fg: "#166534" }; return <tr key={t.id}><td><strong>{nomeDoVeiculo(t.veiculoId)}</strong></td><td>{t.oleo}</td><td>{alerta.dataVenc}</td><td>{Number(alerta.kmVenc).toLocaleString("pt-BR")} km</td><td><span className="status-pill" style={{ background: cor.bg, color: cor.fg }}>{alerta.resumo}</span></td><td>{formatarMoeda(t.valorTotal, moeda, taxaEur)}</td><td><div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}><button type="button" className="btn-secondary" onClick={() => editarTrocaOleo(t)}>✏️ Refazer</button><button type="button" className="btn-secondary" style={{ color: "#b91c1c", borderColor: "#fecaca", background: "#fef2f2" }} onClick={() => excluirTrocaOleo(t)}>🗑️ Excluir</button></div></td></tr>; })}</tbody></table></div>
      </section>
    );
  };

  const renderPainelDepreciacao = () => {
    const valorBem = Number(valorBemDep || 0); const residual = Number(valorResidualDep || 0);
    const vida = Math.max(1, Number(vidaUtilAnosDep || 1)); const anos = Math.max(0, Number(anosDecorridosDep || 0));
    const anual = Math.max(0, (valorBem - residual) / vida);
    const acumulada = Math.min(Math.max(0, valorBem - residual), anual * anos);
    const contabil = Math.max(residual, valorBem - acumulada);
    return (
      <section className="panel" style={{ marginBottom: 18 }}>
        <div className="dash-card-header"><div><h2 style={{ margin: 0 }}>Depreciação da Frota</h2></div>{podeRelatorios && <button type="button" className="btn-outline-sm" onClick={() => handleAbrirRelatorioDoDashboard("R12")}>Abrir R12</button>}</div>
        <form onSubmit={lancarDepreciacaoVeiculo} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12, marginBottom: 16 }}>
          {renderSeletorVeiculoLancamento()}
          <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Valor do Bem<input type="number" step="0.01" value={valorBemDep} onChange={(e) => setValorBemDep(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
          <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Valor Residual<input type="number" step="0.01" value={valorResidualDep} onChange={(e) => setValorResidualDep(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
          <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Vida Útil<input type="number" min="1" value={vidaUtilAnosDep} onChange={(e) => setVidaUtilAnosDep(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
          <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Anos<input type="number" min="0" value={anosDecorridosDep} onChange={(e) => setAnosDecorridosDep(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
          <div style={{ display: "flex", alignItems: "end", gap: 6 }}><button type="submit" className="btn-primary" style={{ flex: 1 }}>{depEditandoId ? "Atualizar" : "Registrar"}</button>{depEditandoId && <button type="button" className="btn-secondary" onClick={() => setDepEditandoId(null)}>Cancelar</button>}</div>
        </form>
        <div className="metrics-grid" style={{ marginBottom: 16 }}>
          <div className="metric-card"><h3>Anual</h3><div className="big-value">{formatarMoeda(anual, moeda, taxaEur)}</div></div>
          <div className="metric-card"><h3>Acumulada</h3><div className="big-value">{formatarMoeda(acumulada, moeda, taxaEur)}</div></div>
          <div className="metric-card"><h3>Contábil</h3><div className="big-value">{formatarMoeda(contabil, moeda, taxaEur)}</div></div>
        </div>
        <div className="table-wrap"><table><thead><tr><th>Veículo</th><th>Data</th><th>Anual</th><th>Acumulada</th><th>Contábil</th><th>Ações</th></tr></thead><tbody>{depreciacoesFiltradas.map((d) => <tr key={d.id}><td><strong>{nomeDoVeiculo(d.veiculoId)}</strong></td><td>{d.data}</td><td>{formatarMoeda(d.anual, moeda, taxaEur)}</td><td>{formatarMoeda(d.acumulada, moeda, taxaEur)}</td><td>{formatarMoeda(d.contabil, moeda, taxaEur)}</td><td><div style={{ display: "flex", gap: 6 }}><button type="button" className="btn-secondary" onClick={() => editarDepreciacao(d)}>✏️ Editar</button><button type="button" className="btn-secondary" style={{ color: "#b91c1c", borderColor: "#fecaca", background: "#fef2f2" }} onClick={() => excluirDepreciacao(d)}>🗑️ Excluir</button></div></td></tr>)}</tbody></table></div>
      </section>
    );
  };

  const renderPainelDespesas = () => {
    const soma = (lista) => lista.reduce((s, i) => s + Number(i.valorTotal || 0), 0);
    const totalGeral = soma(abastecimentosFiltrados) + soma(trocasOleoFiltradas) + soma(manutencoesFiltradas) + soma(pneusFiltrados) + soma(bateriasFiltradas) + soma(encargosFiltrados) + soma(multasFiltradas);
    return (
      <section className="panel" style={{ marginBottom: 18 }}>
        <div className="dash-card-header"><div><h2 style={{ margin: 0 }}>Despesas da Frota</h2></div>{podeRelatorios && <button type="button" className="btn-outline-sm" onClick={() => handleAbrirRelatorioDoDashboard("R10")}>Abrir R10</button>}</div>
        {renderBarraFiltroVeiculos()}
        <div className="metrics-grid"><div className="metric-card"><h3>Total Geral</h3><div className="big-value">{formatarMoeda(totalGeral, moeda, taxaEur)}</div></div></div>
      </section>
    );
  };

  const renderPainelMultas = () => (
    <section className="panel" style={{ marginBottom: 18 }}>
      <div className="dash-card-header"><div><h2 style={{ margin: 0 }}>Multas da Frota</h2></div>{podeRelatorios && <button type="button" className="btn-outline-sm" onClick={() => handleAbrirRelatorioDoDashboard("R11")}>Abrir R11</button>}</div>
      {renderBarraFiltroVeiculos()}
      <form onSubmit={lancarMultaVeiculo} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12, marginBottom: 16 }}>
        {renderSeletorVeiculoLancamento()}
        <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Data<input type="date" value={dataMulta} onChange={(e) => setDataMulta(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
        <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Auto<input type="text" value={autoMulta} onChange={(e) => setAutoMulta(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
        <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Descrição<input type="text" value={descricaoMulta} onChange={(e) => setDescricaoMulta(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
        <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Pontos<input type="number" value={pontosMulta} onChange={(e) => setPontosMulta(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
        <label style={{ display: "grid", gap: 4, fontSize: "0.86rem", fontWeight: 600 }}>Valor<input type="number" step="0.01" value={valorMulta} onChange={(e) => setValorMulta(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
        <div style={{ display: "flex", alignItems: "end", gap: 6 }}><button type="submit" className="btn-primary" style={{ flex: 1 }}>{multaEditandoId ? "Atualizar" : "Lançar"}</button>{multaEditandoId && <button type="button" className="btn-secondary" onClick={() => setMultaEditandoId(null)}>Cancelar</button>}</div>
      </form>
      <div className="table-wrap"><table><thead><tr><th>Veículo</th><th>Data</th><th>Auto</th><th>Descrição</th><th>Pontos</th><th>Valor</th><th>Ações</th></tr></thead><tbody>{multasFiltradas.map((m) => <tr key={m.id}><td><strong>{nomeDoVeiculo(m.veiculoId)}</strong></td><td>{m.data}</td><td>{m.auto}</td><td>{m.descricao}</td><td>{m.pontos} pts</td><td>{formatarMoeda(m.valorTotal, moeda, taxaEur)}</td><td><div style={{ display: "flex", gap: 6 }}><button type="button" className="btn-secondary" onClick={() => editarMulta(m)}>✏️ Editar</button><button type="button" className="btn-secondary" style={{ color: "#b91c1c", borderColor: "#fecaca", background: "#fef2f2" }} onClick={() => excluirMulta(m)}>🗑️ Excluir</button></div></td></tr>)}</tbody></table></div>
    </section>
  );

  const renderPainelCalendario = () => (
    <section className="panel" style={{ marginBottom: 18 }}>
      <div className="dash-card-header"><div><h2 style={{ margin: 0 }}>Calendário</h2></div></div>
      {renderBarraFiltroVeiculos()}
    </section>
  );

  const renderPainelMotoristasESolicitacoes = () => (
    <section className="panel" style={{ marginBottom: 18 }}>
      <div className="dash-card-header">
        <div><h2 style={{ margin: 0 }}>Motoristas e Solicitações</h2></div>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" className="btn-secondary" onClick={abrirCadastroMotorista}>Cadastrar Motorista</button>
          <button type="button" className="btn-primary" onClick={() => abrirModalSolicitacao(veiculoSelecionado?.id)}>Vincular Motorista</button>
        </div>
      </div>
      <input type="text" value={buscaMotoristaConsulta} onChange={(e) => setBuscaMotoristaConsulta(e.target.value)} placeholder="Buscar motorista..." style={{ width: "100%", padding: 9, borderRadius: 8, border: "1px solid var(--borda)", marginBottom: 12 }} />
      <div className="table-wrap" style={{ marginBottom: 16 }}>
        <table>
          <thead><tr><th>Nome</th><th>CNH</th><th>Categoria</th><th>Validade</th><th>Anexo CNH</th><th>Status</th><th>Ações</th></tr></thead>
          <tbody>
            {motoristasConsultaFiltrados.map((m) => {
              const st = statusCnh(m.validadeCnh);
              return (
                <tr key={m.id}>
                  <td><strong>{m.nome}</strong></td>
                  <td>{m.cnh}</td>
                  <td>{m.modalidadeCnh}</td>
                  <td>{m.validadeCnh}</td>
                  <td>{m.cnhAnexoNome || "—"}</td>
                  <td>{st.texto}</td>
                  <td>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button type="button" className="btn-secondary" onClick={() => abrirEditarMotorista(m)}>✏️ Editar</button>
                      <button type="button" className="btn-secondary" style={{ color: "#b91c1c", borderColor: "#fecaca", background: "#fef2f2" }} onClick={() => excluirMotorista(m)}>🗑️ Excluir</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Código</th><th>Motorista</th><th>Veículo</th><th>KM Saída</th><th>Status</th><th>Ação</th></tr></thead>
          <tbody>
            {solicitacoesEmpresa.map((s) => (
              <tr key={s.id}>
                <td><strong>{s.codigo}</strong></td>
                <td>{nomeDoMotorista(s.motoristaId)}</td>
                <td>{nomeDoVeiculo(s.veiculoId)}</td>
                <td>{s.kmSaida} km</td>
                <td>{s.status}</td>
                <td>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button type="button" className="btn-secondary" onClick={() => abrirDevolucaoSolicitacao(s)}>Devolução</button>
                    <button type="button" className="btn-secondary" onClick={() => abrirEditarSolicitacao(s)}>✏️ Editar</button>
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

  const renderPainelDevolucaoEVistoria = () => (
    <section className="panel" style={{ marginBottom: 18 }}>
      <div className="dash-card-header"><div><h2 style={{ margin: 0 }}>Devolução e Vistoria</h2></div><button type="button" className="btn-secondary" onClick={cancelarSolicitacaoSemUso}>Cancelar / Não Usado</button></div>
      <form onSubmit={confirmarDevolucaoEVistoria}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginBottom: 14 }}>
          <label style={{ display: "grid", gap: 4 }}>KM Saída<input type="number" required value={kmSaidaForm} onChange={(e) => setKmSaidaForm(e.target.value)} style={{ padding: 9, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
          <label style={{ display: "grid", gap: 4 }}>KM Retorno<input type="number" value={kmRetornoForm} onChange={(e) => setKmRetornoForm(e.target.value)} style={{ padding: 9, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
          <label style={{ display: "grid", gap: 4 }}>KM Percorrido<input type="number" value={kmPercorridosForm} onChange={(e) => setKmPercorridosForm(e.target.value)} style={{ padding: 9, borderRadius: 8, border: "1px solid var(--borda)" }} /></label>
        </div>
        <textarea rows={3} value={ocorrenciasForm} onChange={(e) => setOcorrenciasForm(e.target.value)} placeholder="Ocorrências..." style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid var(--borda)", marginBottom: 14 }} />
        <div className="table-wrap" style={{ marginBottom: 14 }}><table><thead><tr><th>Item</th><th>Saída</th><th>Retorno</th></tr></thead><tbody>{CHECKLIST_ITENS.map((item) => <tr key={item.id}><td>{item.label}</td><td><input type="checkbox" checked={Boolean(checklistSaidaForm[item.id])} onChange={(e) => setChecklistSaidaForm((prev) => ({ ...prev, [item.id]: e.target.checked }))} /></td><td><input type="checkbox" checked={Boolean(checklistRetornoForm[item.id])} onChange={(e) => setChecklistRetornoForm((prev) => ({ ...prev, [item.id]: e.target.checked }))} /></td></tr>)}</tbody></table></div>
        <button type="submit" className="btn-primary">Confirmar Devolução e Vistoria</button>
      </form>
    </section>
  );

  const renderPainelManutencaoCompleto = () => (
    <section className="panel" style={{ marginBottom: 18 }}>
      <div className="dash-card-header">
        <div><h2 style={{ margin: 0 }}>Manutenção</h2></div>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" className="btn-primary" onClick={() => abrirNovaManutencao(veiculoSelecionado?.id)}>Nova Manutenção Completa</button>
          <button type="button" className="btn-secondary" onClick={() => setAbaManutencao(abaManutencao === "lancamentos" ? "selecionar-veiculos" : "lancamentos")}>{abaManutencao === "lancamentos" ? "Selecionar Veículos" : "Voltar a Lançamentos"}</button>
        </div>
      </div>

      <div className="table-wrap" style={{ marginBottom: 16 }}>
        <table>
          <thead><tr><th>Veículo</th><th>Data</th><th>Tipo</th><th>Descrição</th><th>Oficina / Doc</th><th>Total</th><th>Ações</th></tr></thead>
          <tbody>
            {manutencoesFiltradas.map((m) => (
              <tr key={m.id}>
                <td><strong>{nomeDoVeiculo(m.veiculoId)}</strong></td>
                <td>{m.data}</td>
                <td>{m.tipo || m.categoria || "Manutenção"}</td>
                <td>{m.descricao}</td>
                <td>{m.oficina || m.numeroDocumento || "—"}</td>
                <td>{formatarMoeda(m.valorTotal, moeda, taxaEur)}</td>
                <td>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button type="button" className="btn-secondary" onClick={() => editarManutencao(m)}>✏️ Editar</button>
                    <button type="button" className="btn-secondary" style={{ color: "#b91c1c", borderColor: "#fecaca", background: "#fef2f2" }} onClick={() => excluirManutencao(m)}>🗑️ Excluir</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {abaManutencao === "selecionar-veiculos" && (
        <div style={{ marginBottom: 14 }}>
          <input type="text" value={buscaVeiculoManutencao} onChange={(e) => setBuscaVeiculoManutencao(e.target.value)} placeholder="Buscar veículo..." style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid var(--borda)", marginBottom: 8 }} />
          <div style={{ display: "flex", gap: 8, marginBottom: 8, flexWrap: "wrap" }}>
            <button type="button" className="btn-secondary" onClick={marcarTodosFiltrados}>Marcar filtrados</button>
            <button type="button" className="btn-secondary" onClick={limparMarcacaoVeiculos}>Limpar</button>
            {veiculosFiltradosBusca.map((v) => (
              <button key={v.id} type="button" className={veiculosMarcadosIds.includes(Number(v.id)) ? "btn-primary" : "btn-secondary"} onClick={() => alternarMarcacaoVeiculo(v.id)}>
                {v.placa}
              </button>
            ))}
          </div>
        </div>
      )}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
        {["revisao", "bateria", "pneus", "seguro", "ipva", "licenciamento", "pedagio"].map((aba) => (
          <button key={aba} type="button" className={abaLancamentoManutencao === aba ? "btn-primary" : "btn-secondary"} onClick={() => selecionarAbaManutencao(aba)}>
            {aba.toUpperCase()}
          </button>
        ))}
      </div>
      {abaLancamentoManutencao === "revisao" && (
        <form onSubmit={lancarRevisaoMaoObra} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}>
          {renderSeletorVeiculoLancamento()}
          <input value={descricaoRevisao} onChange={(e) => setDescricaoRevisao(e.target.value)} placeholder="Descrição da revisão" />
          <input type="number" step="0.01" value={valorMaoObra} onChange={(e) => setValorMaoObra(e.target.value)} placeholder="Mão de obra" />
          <input type="number" step="0.01" value={valorPecasRevisao} onChange={(e) => setValorPecasRevisao(e.target.value)} placeholder="Peças" />
          <button type="submit" className="btn-primary">Salvar</button>
        </form>
      )}
      {abaLancamentoManutencao === "bateria" && (
        <form onSubmit={lancarBateriaVeiculo} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}>
          {renderSeletorVeiculoLancamento()}
          <input value={marcaBateria} onChange={(e) => setMarcaBateria(e.target.value)} placeholder="Marca" />
          <input value={amperagemBateria} onChange={(e) => setAmperagemBateria(e.target.value)} placeholder="Amperagem" />
          <input type="number" step="0.01" value={valorBateria} onChange={(e) => setValorBateria(e.target.value)} placeholder="Valor" />
          <button type="submit" className="btn-primary">Salvar</button>
        </form>
      )}
      {abaLancamentoManutencao === "pneus" && (
        <form onSubmit={lancarPneuVeiculo} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}>
          {renderSeletorVeiculoLancamento()}
          <input value={marcaPneu} onChange={(e) => setMarcaPneu(e.target.value)} placeholder="Marca" />
          <input value={medidaPneu} onChange={(e) => setMedidaPneu(e.target.value)} placeholder="Medida" />
          <input type="number" step="0.01" value={valorPneu} onChange={(e) => setValorPneu(e.target.value)} placeholder="Valor" />
          <button type="submit" className="btn-primary">Salvar</button>
        </form>
      )}
      {["seguro", "ipva", "licenciamento", "pedagio"].includes(abaLancamentoManutencao) && (
        <form onSubmit={lancarEncargoVeiculo} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}>
          {renderSeletorVeiculoLancamento()}
          <input value={seguradoraOuOrgao} onChange={(e) => setSeguradoraOuOrgao(e.target.value)} placeholder="Órgão / Seguradora" />
          <input type="date" value={vencimentoEncargo} onChange={(e) => setVencimentoEncargo(e.target.value)} />
          <input type="number" step="0.01" value={valorEncargo} onChange={(e) => setValorEncargo(e.target.value)} placeholder="Valor" />
          <button type="submit" className="btn-primary">Salvar</button>
        </form>
      )}
    </section>
  );

  const renderConteudoModulo = () => {
    if (moduloAtivo === "bi" && podeRelatorios) {
      return <DashboardBIInterativo dadosFrota={frotaBase} empresaId={empresaAtual.id} empresaNome={empresaAtual.nome} moeda={moeda} taxaEur={taxaEur} veiculoSelecionadoId={veiculoSelecionadoId} onSelecionarVeiculo={setVeiculoSelecionadoId} onVoltarOperacao={() => setModuloAtivo("veiculos")} />;
    }
    if (moduloAtivo === "viagens") {
      return (
        <ModuloViagens
          veiculos={veiculosEmpresa}
          motoristas={motoristasEmpresa}
          empresaId={empresaEfetivaId}
          moeda={moeda}
          taxaEur={taxaEur}
          onNotificar={notificar}
          onAtualizarOdometro={atualizarOdometroModulo}
          onRegistrarDespesa={registrarDespesaModulo}
        />
      );
    }
    if (moduloAtivo === "sinistros") {
      return (
        <ModuloSinistros
          veiculos={veiculosEmpresa}
          motoristas={motoristasEmpresa}
          empresaId={empresaEfetivaId}
          moeda={moeda}
          taxaEur={taxaEur}
          onNotificar={notificar}
          onRegistrarDespesa={registrarDespesaModulo}
        />
      );
    }
    if (moduloAtivo === "estoque") {
      return (
        <ModuloEstoque
          veiculos={veiculosEmpresa}
          empresaId={empresaEfetivaId}
          moeda={moeda}
          taxaEur={taxaEur}
          onNotificar={notificar}
          onRegistrarDespesa={registrarDespesaModulo}
        />
      );
    }
    if (moduloAtivo === "fornecedores") {
      return (
        <ModuloFornecedores
          empresaId={empresaEfetivaId}
          moeda={moeda}
          taxaEur={taxaEur}
          onNotificar={notificar}
        />
      );
    }
    if (moduloAtivo === "pneus") {
      return (
        <ModuloPneusGestao
          veiculos={veiculosEmpresa}
          pneusFinanceiro={pneusFiltrados}
          empresaId={empresaEfetivaId}
          moeda={moeda}
          taxaEur={taxaEur}
          onNotificar={notificar}
          onRegistrarCompraFinanceira={({ veiculoId, data, marca, medida, posicao, valorTotal }) => {
            const idCompra = Date.now();
            const vId = Number(veiculoId || veiculosEmpresa[0]?.id || 1);
            setFrotaBase((prev) => ({
              ...prev,
              pneus: [
                {
                  id: idCompra,
                  origemId: idCompra,
                  empresaId: empresaEfetivaId,
                  veiculoId: vId,
                  data,
                  marca,
                  medida,
                  posicao,
                  kmTroca: Number(mapaVeiculos[vId]?.kmAtual || 0),
                  valorTotal: Number(valorTotal || 0),
                },
                ...(prev.pneus || []),
              ],
            }));
            return idCompra;
          }}
        />
      );
    }
    if (moduloAtivo === "combustivel") return renderPainelAbastecimento();
    if (moduloAtivo === "manutencao" || moduloAtivo === "troca-oleo") {
      return (
        <>
          <ModuloManutencaoOleo
            veiculos={veiculosEmpresa}
            trocasOleo={(frotaBase.trocasOleo || []).filter((t) => aliasesEmpresaAtual.has(String(t.empresaId)))}
            manutencoes={frotaBase.manutencoes.filter((m) => aliasesEmpresaAtual.has(String(m.empresaId)))}
            empresaId={empresaEfetivaId}
            moeda={moeda}
            taxaEur={taxaEur}
            onNotificar={notificar}
            onRegistrarTrocaOleo={(reg) => {
              const id = Date.now();
              setFrotaBase((prev) => ({
                ...prev,
                trocasOleo: [{ id, empresaId: empresaEfetivaId, ...reg }, ...(prev.trocasOleo || [])],
                manutencoes: [
                  {
                    id: id + 1,
                    origemId: id,
                    empresaId: empresaEfetivaId,
                    veiculoId: reg.veiculoId,
                    data: reg.dataTroca,
                    tipo: "TROCA_OLEO",
                    categoria: "TROCA_OLEO",
                    descricao: `Troca de óleo ${reg.oleo}${reg.filtro ? ` + ${reg.filtro}` : ""}`,
                    valorMaoObra: Number(reg.valorMaoObra || 0),
                    valorTotal: Number(reg.valorTotal || 0),
                  },
                  ...prev.manutencoes,
                ],
              }));
            }}
            onRegistrarCustoManutencao={(reg) => {
              const id = Date.now();
              setFrotaBase((prev) => ({
                ...prev,
                manutencoes: [
                  {
                    id,
                    origemId: id,
                    empresaId: empresaEfetivaId,
                    veiculoId: reg.veiculoId,
                    data: reg.data,
                    tipo: reg.categoria,
                    categoria: reg.categoria,
                    descricao: reg.descricao,
                    valorMaoObra: Number(reg.valorMaoObra || 0),
                    valorTotal: Number(reg.valorTotal || 0),
                  },
                  ...prev.manutencoes,
                ],
              }));
            }}
          />
          {renderPainelManutencaoCompleto()}
        </>
      );
    }
    if (moduloAtivo === "motoristas" || moduloAtivo === "solicitacoes") return renderPainelMotoristasESolicitacoes();
    if (moduloAtivo === "devolucao") return renderPainelDevolucaoEVistoria();
    if (moduloAtivo === "despesas") return renderPainelDespesas();
    if (moduloAtivo === "depreciacao") return renderPainelDepreciacao();
    if (moduloAtivo === "multas") return renderPainelMultas();
    if (moduloAtivo === "calendario") return renderPainelCalendario();

    return (
      <section className="panel" style={{ marginBottom: 18 }}>
        <div className="dash-card-header">
          <div>
            <h2 style={{ margin: 0 }}>Consultar Veículo — {moduloMeta.label}</h2>
            <p className="muted">
              ID: <strong>{empresaAtual.codigoId || empresaAtual.id}</strong> · Nível: <strong>{planoEmpresaAtual.nome}</strong> · Frota:{" "}
              <strong>{planoEmpresaAtual.limiteVeiculos === null ? `${veiculosEmpresa.length} / Ilimitado` : `${veiculosEmpresa.length} / ${planoEmpresaAtual.limiteVeiculos} veículos`}</strong>
            </p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" className="btn-secondary" onClick={abrirCadastroVeiculo}>Cadastrar Veículo</button>
            <button type="button" className="btn-secondary" onClick={() => abrirModalSolicitacao(veiculoSelecionado?.id)}>Vincular Motorista</button>
          </div>
        </div>
        <input type="text" value={buscaVeiculoConsulta} onChange={(e) => setBuscaVeiculoConsulta(e.target.value)} placeholder="Buscar veículo por placa ou modelo..." style={{ width: "100%", padding: 9, borderRadius: 8, border: "1px solid var(--borda)", marginBottom: 14 }} />
        <div className="table-wrap">
          <table>
            <thead><tr><th>Placa</th><th>Modelo</th><th>Status</th><th>KM Atual</th><th>Revisão</th><th>Ações</th></tr></thead>
            <tbody>
              {veiculosConsultaFiltrados.map((v) => (
                <tr key={v.id} onClick={() => setVeiculoSelecionadoId(v.id)} style={{ cursor: "pointer" }}>
                  <td><strong>{v.placa}</strong></td><td>{v.modelo}</td><td>{v.status}</td><td>{Number(v.kmAtual || 0).toLocaleString("pt-BR")} km</td><td>{v.revisaoPendente ? "Pendente" : "Em dia"}</td>
                  <td><div style={{ display: "flex", gap: 6 }}><button type="button" className="btn-secondary" onClick={(e) => { e.stopPropagation(); abrirEditarVeiculo(v); }}>✏️ Editar</button><button type="button" className="btn-secondary" style={{ color: "#b91c1c", borderColor: "#fecaca", background: "#fef2f2" }} onClick={(e) => { e.stopPropagation(); abrirModalBaixaVeiculo(v); }}>🗑️ Excluir</button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    );
  };

  if (!logado) {
    const demoAtual = DEMO_MODULOS[abaDemo] || DEMO_MODULOS.visao;
    return (
      <div className="app-shell">
        <header>
          <div className="logo" style={{ cursor: "pointer" }} onClick={() => { setPaginaPublica("home"); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
            <div className="logo-icon">M</div><div>MARGATTO&apos;S<span>FROTAS</span></div>
          </div>
          <nav aria-label="Navegação do site">
            <button type="button" className={paginaPublica === "home" ? "active" : ""} onClick={() => { setPaginaPublica("home"); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Início</button>
            <button type="button" onClick={() => { setPaginaPublica("home"); setTimeout(() => document.getElementById("demonstracao-bi")?.scrollIntoView({ behavior: "smooth" }), 0); }}>Recursos</button>
            <button type="button" className={paginaPublica === "produtos" ? "active" : ""} onClick={() => { setPaginaPublica("produtos"); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Produtos e Serviços</button>
            <button type="button" className={paginaPublica === "integridade" ? "active" : ""} onClick={() => { setPaginaPublica("integridade"); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Integridade</button>
          </nav>
          <div className="header-actions">
            <button type="button" className="btn-outline-sm" onClick={() => solicitarAcessoSistema("veiculos", "operacao")}>Entrar no Sistema</button>
          </div>
        </header>

        {paginaPublica === "integridade" ? (
          <main>
            <IntegridadeErrorBoundary onVoltar={() => setPaginaPublica("home")}>
              <PaginaIntegridade onVoltarInicio={() => setPaginaPublica("home")} />
            </IntegridadeErrorBoundary>
          </main>
        ) : paginaPublica === "produtos" ? (
          <main>
            <IntegridadeErrorBoundary onVoltar={() => setPaginaPublica("home")}>
              <PaginaProdutosServicos onVoltarInicio={() => setPaginaPublica("home")} />
            </IntegridadeErrorBoundary>
          </main>
        ) : (
          <main>
            <section className="hero">
              <div>
                <h1>Gestão completa de frotas, custos e indicadores BI</h1>
                <p>Controle veículos, abastecimentos, troca de óleo, manutenções preventivas, pneus e relatórios gerenciais R01–R18 em uma única plataforma empresarial.</p>
                <div className="hero-buttons">
                  <button type="button" className="btn-primary" onClick={() => document.getElementById("demonstracao-bi")?.scrollIntoView({ behavior: "smooth" })}>Ver Demonstração</button>
                </div>
              </div>
              <div className="hero-visual">
                <img src="/oficina-hero.jpg" alt="Oficina e frota empresarial" />
              </div>
            </section>

            <section id="demonstracao-bi" className="dashboard-showcase">
              <div className="dashboard-showcase-header"><h2>O que existe dentro da plataforma</h2><span className="demo-badge">Visão demonstrativa</span></div>
              <div className="dash-shell">
                <div className="dash-sidebar">
                  <div className="dash-sidebar-title">Módulos do Software</div>
                  {Object.entries(DEMO_MODULOS).map(([key, mod]) => (
                    <button key={key} type="button" className={`dash-side-btn ${abaDemo === key ? "active" : ""}`} onClick={() => setAbaDemo(key)}><span>{mod.titulo}</span><span>›</span></button>
                  ))}
                </div>
                <div className="dash-main">
                  <div className="dash-card">
                    <div className="dash-card-header"><h4>{demoAtual.titulo}</h4></div>
                    <p className="muted">{demoAtual.descricao}</p>
                    <div className="dash-demo-chips">{demoAtual.destaques.map((item) => <div key={item.titulo} className="dash-demo-chip"><strong>{item.titulo}</strong><span>{item.detalhe}</span></div>)}</div>
                  </div>
                </div>
              </div>
            </section>
            <SimuladorHomeFrota />
          </main>
        )}
        <RodaPe onSolicitarAcesso={(modulo, perfil) => solicitarAcessoSistema(modulo, perfil)} />
        {modalLoginAberto && (
          <div role="dialog" aria-modal="true" style={{ position: "fixed", inset: 0, background: "rgba(13, 27, 42, 0.65)", display: "grid", placeItems: "center", padding: 16, zIndex: 999 }} onClick={() => setModalLoginAberto(false)}>
            <form className="panel" style={{ width: "100%", maxWidth: 440 }} onSubmit={confirmarLogin} onClick={(e) => e.stopPropagation()}>
              <div className="dash-card-header"><h2 style={{ margin: 0 }}>Entrar no Painel</h2><button type="button" className="btn-secondary" onClick={() => setModalLoginAberto(false)}>Fechar</button></div>
              <div style={{ display: "grid", gap: 12, marginBottom: 16 }}>
                <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>
                  Perfil de Acesso
                  <select value={perfilLogado} onChange={(e) => { setPerfilLogado(e.target.value); setErroLogin(""); }} style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }}>
                    <option value="super_admin">Gestor do Sistema (SUPER_ADMIN)</option>
                    {PERFIS_USUARIO.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
                  </select>
                </label>
                {perfilLogado !== "super_admin" && (
                  <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>
                    ID / EMPRESA
                    <input type="text" required autoComplete="off" value={idEmpresaLogin} onChange={(e) => setIdEmpresaLogin(e.target.value)} placeholder="Ex.: 012026" style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }} />
                  </label>
                )}
                <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>
                  E-mail
                  <input type="text" required value={usuarioLogin} onChange={(e) => setUsuarioLogin(e.target.value)} placeholder="seu@email.com" style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }} />
                </label>
                <label style={{ display: "grid", gap: 4, fontSize: "0.9rem", fontWeight: 600 }}>
                  Senha
                  <input type="password" required value={senhaLogin} onChange={(e) => setSenhaLogin(e.target.value)} placeholder="Digite sua senha" style={{ padding: 10, borderRadius: 8, border: "1px solid var(--borda)" }} />
                </label>
              </div>
              {erroLogin && <p style={{ color: "#b91c1c", fontSize: "0.88rem", marginTop: 0 }}>{erroLogin}</p>}
              <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                <button type="button" className="btn-secondary" onClick={() => setModalLoginAberto(false)}>Cancelar</button>
                <button type="submit" className="btn-primary">Confirmar Login</button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="app-shell app-shell--logado">
      <header className="topbar no-print">
        <div className="brand" style={{ cursor: "pointer" }} onClick={sairParaHome}><strong>MARGATTO&apos;S FROTAS</strong><span>Gestão Operacional e BI</span></div>
        <nav className="nav-acoes" aria-label="Navegação principal">
          <button type="button" className={abaAtiva === "operacao" ? "ativo" : ""} onClick={() => setAbaAtiva("operacao")}>Operação</button>
          {podeRelatorios && (
            <>
              <button type="button" className={abaAtiva === "dashboard" ? "ativo" : ""} onClick={() => setAbaAtiva("dashboard")}>Dashboard</button>
              <button type="button" className={abaAtiva === "relatorios" ? "ativo" : ""} onClick={() => setAbaAtiva("relatorios")}>Relatórios (R01–R18)</button>
            </>
          )}
          {podeEquipe && <button type="button" className={abaAtiva === "equipe" ? "ativo" : ""} onClick={() => setAbaAtiva("equipe")}>Equipe</button>}
          {isSuperAdmin && <button type="button" className={abaAtiva === "saas" ? "ativo" : ""} onClick={() => setAbaAtiva("saas")}>Gestor do Sistema</button>}
          {podeEquipe && <button type="button" className="btn-outline-sm" onClick={abrirCadastroUsuario}>Cadastrar Usuário</button>}
          {isSuperAdmin ? (
            <select aria-label="Selecionar empresa" value={empresaEfetivaId} onChange={(e) => { setEmpresaId(e.target.value); setVeiculoSelecionadoId(null); }}>
              {empresasDisponiveis.map((emp) => <option key={emp.id} value={emp.id}>{emp.codigoId || emp.id} — {emp.nome}</option>)}
            </select>
          ) : (
            <span className="tenant-badge">ID {empresaEfetivaId}</span>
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
            usuarios={usuarios}
            funcionarios={saasState.funcionarios || []}
            backupsPorEmpresa={backupsPorEmpresa}
            empresaAtivaId={empresaEfetivaId}
            onCadastrarEmpresa={handleCadastrarEmpresaSistema}
            onLigarNivelEmpresa={handleLigarNivelEmpresaSistema}
            onPausarAcessoEmpresa={handlePausarAcessoEmpresa}
            onFazerBackupEmpresa={handleFazerBackupEmpresa}
            onRestaurarBackupEmpresa={handleRestaurarBackupEmpresa}
            onImportarBackupJson={handleImportarBackupJson}
            onExcluirEmpresa={handleExcluirEmpresaSistema}
            onEnviarAcessoEmail={handleEnviarAcessoEmailSistema}
            onMigrarCodigoEmpresa={handleMigrarCodigoEmpresa}
            onAdicionarResponsavelEmpresa={handleAdicionarResponsavelEmpresa}
            onAcessarEmpresa={(emp) => {
              setEmpresaId(String(emp.id));
              setVeiculoSelecionadoId(null);
              setAbaAtiva("operacao");
              notificar(`Acessando empresa ${emp.nome} (ID ${emp.codigoId || emp.id}).`);
            }}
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
            <section className="operacao-strip no-print">
              <div className="operacao-header">
                <strong>Operação — {empresaAtual.nome} (ID {empresaAtual.codigoId || empresaAtual.id})</strong>
                <span>Perfil: {isSuperAdmin ? "SUPER_ADMIN" : labelPerfil(perfilLogado)} · Nível {empresaAtual.nivel} ({empresaAtual.nivelAtivo ? "Ligado" : "Desligado"})</span>
              </div>
              <div className="operacao-botoes">
                {acoesOperacaoVisiveis.map((acao) => (
                  <button
                    key={acao.id}
                    type="button"
                    className={`${moduloAtivo === acao.id ? "ativo" : ""} ${acao.destaque ? "destaque-pneus" : ""}`.trim()}
                    onClick={(e) => handleAcaoOperacao(acao, e)}
                  >
                    {acao.label}
                  </button>
                ))}
              </div>
            </section>
            <div className="workspace-grid">
              <aside className="painel-lateral no-print">
                <div className="painel-lateral-titulo">Painel da Empresa</div>
                <ul>
                  {menuLateralVisivel.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        className={`${moduloAtivo === item.id ? "ativo" : ""} ${item.id === "pneus" ? "destaque-pneus" : ""}`.trim()}
                        onClick={(e) => handleMenuLateral(item, e)}
                      >
                        <span>{item.label}</span><span>›</span>
                      </button>
                    </li>
                  ))}
                </ul>
                {podeRelatorios && <button type="button" className="abrir-relatorio-lateral" onClick={() => handleAbrirRelatorioDoDashboard(moduloMeta.relatorio)}>Abrir {moduloMeta.relatorio} em Relatórios</button>}
              </aside>
              <div className="workspace-conteudo">{renderConteudoModulo()}</div>
            </div>
          </>
        )}
        {abaAtiva === "dashboard" && podeRelatorios && <DashboardBIInterativo dadosFrota={frotaBase} empresaId={empresaAtual.id} empresaNome={empresaAtual.nome} moeda={moeda} taxaEur={taxaEur} veiculoSelecionadoId={veiculoSelecionadoId} onSelecionarVeiculo={setVeiculoSelecionadoId} onVoltarOperacao={() => setAbaAtiva("operacao")} />}
        {abaAtiva === "relatorios" && podeRelatorios && <RelatoriosCatalogoPanel codigoInicial={relatorioAtivo} moeda={moeda} empresaId={empresaAtual.id} empresas={empresasDisponiveis} dadosFrota={frotaBase} />}
      </main>

      {confirmacaoExclusao && (
        <div role="dialog" aria-modal="true" style={{ position: "fixed", inset: 0, background: "rgba(13, 27, 42, 0.72)", display: "grid", placeItems: "center", padding: 16, zIndex: 1100 }} onClick={() => setConfirmacaoExclusao(null)}>
          <div className="panel" style={{ width: "100%", maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ margin: "0 0 8px", color: "#b91c1c" }}>{confirmacaoExclusao.titulo}</h2>
            <p className="muted" style={{ marginBottom: 18 }}>{confirmacaoExclusao.descricao}</p>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button type="button" className="btn-secondary" onClick={() => setConfirmacaoExclusao(null)}>Não, manter</button>
              <button type="button" className="btn-primary" style={{ background: "#b91c1c", borderColor: "#991b1c" }} onClick={executarConfirmacaoExclusao}>Sim, excluir</button>
            </div>
          </div>
        </div>
      )}

      {modalUsuarioAberto && podeEquipe && (
        <div role="dialog" aria-modal="true" style={{ position: "fixed", inset: 0, background: "rgba(13, 27, 42, 0.65)", display: "grid", placeItems: "center", padding: 16, zIndex: 999 }} onClick={() => setModalUsuarioAberto(false)}>
          <form className="panel" style={{ width: "100%", maxWidth: 480 }} onSubmit={salvarNovoUsuario} onClick={(e) => e.stopPropagation()}>
            <div className="dash-card-header"><h2 style={{ margin: 0 }}>{usuarioEditandoId ? "Atualizar Usuário" : "Cadastrar Usuário"}</h2><button type="button" className="btn-secondary" onClick={() => setModalUsuarioAberto(false)}>Fechar</button></div>
            <div style={{ display: "grid", gap: 12, marginBottom: 16 }}>
              <label>Nome<input value={novoUsuarioNome} onChange={(e) => setNovoUsuarioNome(e.target.value)} /></label>
              <label>E-mail<input type="email" value={novoUsuarioEmail} onChange={(e) => setNovoUsuarioEmail(e.target.value)} /></label>
              <label>Telefone<input type="tel" value={novoUsuarioTelefone} onChange={(e) => setNovoUsuarioTelefone(e.target.value)} /></label>
              <label>Perfil<select value={novoUsuarioPerfil} onChange={(e) => setNovoUsuarioPerfil(e.target.value)}>{PERFIS_USUARIO.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</select></label>
            </div>
            <div className="table-wrap" style={{ marginBottom: 14 }}><table><thead><tr><th>Usuário</th><th>Perfil</th><th>Ações</th></tr></thead><tbody>{usuariosEmpresa.map((u) => <tr key={u.id}><td>{u.nome}</td><td>{labelPerfil(u.perfil)}</td><td><div style={{ display: "flex", gap: 6 }}><button type="button" className="btn-secondary" onClick={() => abrirEditarUsuario(u)}>✏️</button><button type="button" className="btn-secondary" onClick={() => excluirUsuario(u)}>🗑️</button></div></td></tr>)}</tbody></table></div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}><button type="button" className="btn-secondary" onClick={() => setModalUsuarioAberto(false)}>Cancelar</button><button type="submit" className="btn-primary">Salvar</button></div>
          </form>
        </div>
      )}

      <ModalVeiculoCompleto
        aberto={modalVeiculoAberto}
        veiculoInicial={veiculoEmEdicao}
        onFechar={() => { setModalVeiculoAberto(false); setVeiculoEmEdicao(null); }}
        onSalvar={handleSalvarVeiculoCompleto}
      />

      <ModalAbastecimentoCompleto
        aberto={modalAbastecimentoAberto}
        veiculos={veiculosEmpresa}
        motoristas={motoristasEmpresa}
        registroInicial={abastecimentoEditando}
        onFechar={() => { setModalAbastecimentoAberto(false); setAbastecimentoEditando(null); }}
        onSalvar={handleSalvarAbastecimentoCompleto}
      />

      <ModalMotoristaCompleto
        aberto={modalMotoristaAberto}
        motoristaInicial={motoristaEditando}
        onFechar={() => { setModalMotoristaAberto(false); setMotoristaEditando(null); }}
        onSalvar={handleSalvarMotoristaCompleto}
      />

      <ModalManutencaoCompleto
        aberto={modalManutencaoAberto}
        veiculos={veiculosEmpresa}
        registroInicial={manutencaoEditando}
        onFechar={() => { setModalManutencaoAberto(false); setManutencaoEditando(null); }}
        onSalvar={handleSalvarManutencaoCompleto}
      />

      {modalSolicitacaoAberto && (
        <div role="dialog" aria-modal="true" style={{ position: "fixed", inset: 0, background: "rgba(13, 27, 42, 0.65)", display: "grid", placeItems: "center", padding: 16, zIndex: 999 }} onClick={() => setModalSolicitacaoAberto(false)}>
          <form className="panel" style={{ width: "100%", maxWidth: 480 }} onSubmit={criarSolicitacaoVinculo} onClick={(e) => e.stopPropagation()}>
            <div className="dash-card-header"><h2 style={{ margin: 0 }}>{solicitacaoEditandoId ? "Atualizar Solicitação" : "Vincular Motorista"}</h2><button type="button" className="btn-secondary" onClick={() => setModalSolicitacaoAberto(false)}>Fechar</button></div>
            <div style={{ display: "grid", gap: 12, marginBottom: 16 }}>
              <label>Motorista<select value={solMotoristaId} onChange={(e) => setSolMotoristaId(Number(e.target.value))}>{motoristasEmpresa.map((m) => <option key={m.id} value={m.id}>{m.nome}</option>)}</select></label>
              <label>Veículo<select value={solVeiculoId} onChange={(e) => setSolVeiculoId(Number(e.target.value))}>{veiculosEmpresa.map((v) => <option key={v.id} value={v.id}>{v.placa} — {v.modelo}</option>)}</select></label>
              <label>Destino<input value={solDestino} onChange={(e) => setSolDestino(e.target.value)} /></label>
              <label>Data Saída<input type="date" value={solDataSaida} onChange={(e) => setSolDataSaida(e.target.value)} /></label>
              <label>KM Saída<input type="number" value={solKmSaida} onChange={(e) => setSolKmSaida(e.target.value)} /></label>
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}><button type="button" className="btn-secondary" onClick={() => setModalSolicitacaoAberto(false)}>Cancelar</button><button type="submit" className="btn-primary">Salvar</button></div>
          </form>
        </div>
      )}

      {veiculoParaBaixa && (
        <div role="dialog" aria-modal="true" style={{ position: "fixed", inset: 0, background: "rgba(13, 27, 42, 0.65)", display: "grid", placeItems: "center", padding: 16, zIndex: 999 }} onClick={() => setVeiculoParaBaixa(null)}>
          <form className="panel" style={{ width: "100%", maxWidth: 460 }} onSubmit={confirmarBaixaVeiculo} onClick={(e) => e.stopPropagation()}>
            <div className="dash-card-header"><h2 style={{ margin: 0, color: "#b91c1c" }}>Excluir / Baixa</h2><button type="button" className="btn-secondary" onClick={() => setVeiculoParaBaixa(null)}>Fechar</button></div>
            <p className="muted">{veiculoParaBaixa.placa} — {veiculoParaBaixa.modelo}</p>
            <div style={{ display: "grid", gap: 12, marginBottom: 16 }}>
              <label>Motivo<select value={motivoBaixa} onChange={(e) => setMotivoBaixa(e.target.value)}>{MOTIVOS_BAIXA.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}</select></label>
              <label>Data<input type="date" value={dataBaixa} onChange={(e) => setDataBaixa(e.target.value)} /></label>
              <label>Observação<input value={observacaoBaixa} onChange={(e) => setObservacaoBaixa(e.target.value)} /></label>
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}><button type="button" className="btn-secondary" onClick={() => setVeiculoParaBaixa(null)}>Cancelar</button><button type="submit" className="btn-primary" style={{ background: "#b91c1c", borderColor: "#991b1c" }}>Confirmar</button></div>
          </form>
        </div>
      )}
    </div>
  );
}

class IntegridadeErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { erro: null };
  }
  static getDerivedStateFromError(error) {
    return { erro: error };
  }
  render() {
    if (this.state.erro) {
      return (
        <section className="panel" style={{ margin: 24 }}>
          <h2 style={{ color: "#b91c1c", marginTop: 0 }}>Falha ao carregar Integridade</h2>
          <p className="muted">{String(this.state.erro?.message || this.state.erro)}</p>
          <button type="button" className="btn-primary" onClick={this.props.onVoltar}>
            Voltar ao início
          </button>
        </section>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <SessaoProvider usuarioInicial={null}>
      <AppConteudo />
    </SessaoProvider>
  );
}