export const INTEGRIDADE_DOCS = [
  // Governança Corporativa
  {
    id: "transparencia",
    codigo: "DOC-INT-01",
    titulo: "Transparência",
    resumo:
      "Informação clara, objetiva e acessível sobre operações, custos e regras da plataforma.",
    categoria: "governanca",
    pdfUrl: "/integridade/01_Transparencia.pdf",
  },
  {
    id: "equidade",
    codigo: "DOC-INT-02",
    titulo: "Equidade",
    resumo:
      "Tratamento justo e critérios objetivos entre colaboradores, motoristas, fornecedores e clientes.",
    categoria: "governanca",
    pdfUrl: "/integridade/02_Equidade.pdf",
  },
  {
    id: "prestacao-de-contas",
    codigo: "DOC-INT-03",
    titulo: "Prestação de Contas",
    resumo:
      "Responsabilidade verificável de quem lança, aprova, opera e audita cada decisão.",
    categoria: "governanca",
    pdfUrl: "/integridade/03_Prestacao_de_Contas.pdf",
  },
  {
    id: "responsabilidade-corporativa",
    codigo: "DOC-INT-04",
    titulo: "Responsabilidade Corporativa",
    resumo:
      "Gestão de riscos, segurança viária, conformidade legal e sustentabilidade (ESG).",
    categoria: "governanca",
    pdfUrl: "/integridade/04_Responsabilidade_Corporativa.pdf",
  },

  // Controles Técnicos do Sistema
  {
    id: "isolamento-multi-tenant",
    codigo: "DOC-INT-05",
    titulo: "Isolamento Multi-Tenant",
    resumo:
      "Separação lógica por ID de empresa, evitando mistura de frotas, usuários e lançamentos.",
    categoria: "controles",
    pdfUrl: "/integridade/05_Isolamento_Multi_Tenant.pdf",
  },
  {
    id: "rastreabilidade-e-auditoria",
    codigo: "DOC-INT-06",
    titulo: "Rastreabilidade e Auditoria",
    resumo:
      "Histórico de vistorias, baixas de veículos, abastecimentos e cópias de segurança verificáveis.",
    categoria: "controles",
    pdfUrl: "/integridade/06_Rastreabilidade_e_Auditoria.pdf",
  },
  {
    id: "controle-de-perfis",
    codigo: "DOC-INT-07",
    titulo: "Controle de Perfis",
    resumo:
      "Permissões distintas para Executor, Gerente, Diretor e Gestor do Sistema.",
    categoria: "controles",
    pdfUrl: "/integridade/07_Controle_de_Perfil_e_Acessos.pdf",
  },

  // Documentos e Políticas de Integridade
  {
    id: "manual-do-colaborador",
    codigo: "DOC-INT-08",
    titulo: "Manual do Colaborador",
    resumo:
      "Regras do dia a dia, rotinas de operação e deveres da equipe.",
    categoria: "documentos",
    pdfUrl: "/integridade/08_Manual_do_Colaborador.pdf",
  },
  {
    id: "codigo-de-etica",
    codigo: "DOC-INT-09",
    titulo: "Código de Ética e de Conduta",
    resumo:
      "Padrões de respeito, honestidade e prevenção a conflitos de interesse.",
    categoria: "documentos",
    pdfUrl: "/integridade/09_Codigo_de_Etica_e_Conduta.pdf",
  },
  {
    id: "programa-de-integridade",
    codigo: "DOC-INT-10",
    titulo: "Programa de Integridade",
    resumo:
      "Controles internos para prevenir, detectar e corrigir desvios.",
    categoria: "documentos",
    pdfUrl: "/integridade/10_Programa_de_Integridade.pdf",
  },
  {
    id: "politicas-de-boas-praticas",
    codigo: "DOC-INT-11",
    titulo: "Políticas de Boas Práticas",
    resumo:
      "Diretrizes de uso correto de veículos, dados e recursos da empresa.",
    categoria: "documentos",
    pdfUrl: "/integridade/11_Politicas_de_Boas_Praticas.pdf",
  },
  {
    id: "termos-de-uso",
    codigo: "DOC-INT-12",
    titulo: "Termos de Uso",
    resumo:
      "Condições gerais de utilização da plataforma e responsabilidades.",
    categoria: "documentos",
    pdfUrl: "/integridade/12_Termos_de_Uso.pdf",
  },
  {
    id: "canal-de-denuncias",
    codigo: "DOC-INT-13",
    titulo: "Canal de Denúncias",
    resumo:
      "Meio seguro e confidencial para relatar irregularidades.",
    categoria: "documentos",
    pdfUrl: "/integridade/13_Canal_de_Denuncias.pdf",
  },
  {
    id: "protecao-de-dados",
    codigo: "DOC-INT-14",
    titulo: "Política de Proteção de Dados Pessoais",
    resumo:
      "Tratamento de dados conforme a LGPD e privacidade.",
    categoria: "documentos",
    pdfUrl: "/integridade/14_Politica_de_Protecao_de_Dados.pdf",
  },
  {
    id: "politica-de-cookies",
    codigo: "DOC-INT-15",
    titulo: "Política de Cookies",
    resumo:
      "Uso de cookies essenciais, preferências e medição no navegador.",
    categoria: "documentos",
    pdfUrl: "/integridade/15_Politica_de_Cookies.pdf",
  },

  // Ouvidoria
  {
    id: "ouvidoria",
    codigo: "DOC-INT-16",
    titulo: "Ouvidoria",
    resumo:
      "Espaço reservado para envio de manifestações, dúvidas e relatos de integridade.",
    categoria: "ouvidoria",
    pdfUrl: "/integridade/16_Ouvidoria.pdf",
  },
];

export const DOCS_POR_ID = Object.fromEntries(
  INTEGRIDADE_DOCS.map((doc) => [doc.id, doc])
);