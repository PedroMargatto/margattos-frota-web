import React, { useState } from "react";

// Altere este destino quando a rota, formulário ou e-mail da Ouvidoria estiver pronto.
const DESTINO_OUVIDORIA = "#ouvidoria";

const PRINCIPIOS_GOVERNANCA = [
  {
    id: "transparencia",
    codigoDoc: "GOV-P01",
    titulo: "Transparência",
    resumo: "Informação clara, objetiva e acessível sobre operações, custos e regras da plataforma.",
    regras: [
      "Indicadores, rateios e relatórios devem refletir a realidade operacional sem omissões relevantes.",
      "Critérios de cobrança, planos, limites de frota e alterações de regras devem ser comunicados com clareza.",
      "A documentação institucional deve permanecer atualizada e disponível para consulta.",
      "Dúvidas sobre lançamentos ou políticas devem ter resposta rastreável.",
    ],
    icone: "M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zm0 12.5a5 5 0 110-10 5 5 0 010 10z",
  },
  {
    id: "equidade",
    codigoDoc: "GOV-P02",
    titulo: "Equidade",
    resumo: "Tratamento justo e critérios objetivos entre colaboradores, motoristas, fornecedores e clientes.",
    regras: [
      "Decisões de contratação, escalas, homologação e compras seguem critérios técnicos e documentados.",
      "É vedado favorecimento pessoal, discriminação ou retaliação por motivo legítimo.",
      "Regras de conformidade e segurança aplicam-se de forma consistente a todas as unidades.",
      "Conflitos de interesse devem ser declarados previamente para evitar decisões enviesadas.",
    ],
    icone: "M12 3l2.5 5 5.5.8-4 3.9.9 5.3-4.9-2.6-4.9 2.6.9-5.3-4-3.9 5.5-.8L12 3z",
  },
  {
    id: "prestacao-contas",
    codigoDoc: "GOV-P03",
    titulo: "Prestação de Contas",
    resumo: "Responsabilidade verificável de quem lança, aprova, opera e audita cada decisão.",
    regras: [
      "Cada perfil possui atribuições definidas para evitar acúmulo indevido de funções críticas.",
      "Baixas de veículos, estornos, ajustes relevantes e backups devem ter justificativa registrada.",
      "A gestão deve responder periodicamente por desvios de consumo, multas e prazos vencidos.",
      "Trilhas de auditoria apoiam conferências contábeis, fiscais e de diretoria.",
    ],
    icone: "M9 11l3 3L22 4l-1.4-1.4L12 11.2 10.4 9.6 9 11zM4 6h10V4H4v2zm0 7h7v-2H4v2zm0 7h16v-2H4v2z",
  },
  {
    id: "responsabilidade-corporativa",
    codigoDoc: "GOV-P04",
    titulo: "Responsabilidade Corporativa",
    resumo: "Gestão de riscos, segurança viária, conformidade legal e sustentabilidade (ESG).",
    regras: [
      "Monitoramento preventivo de CNH, CRLV, seguro, revisões e alertas de troca de óleo.",
      "Incentivo ao descarte ambientalmente correto de óleo, pneus, baterias e peças.",
      "Redução de desperdícios, rotas ineficientes e sinistros por meio de checklist e BI.",
      "Alinhamento contínuo às normas trabalhistas, fiscais e de proteção de dados.",
    ],
    icone: "M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8z",
  },
];

const CONTROLES_TECNICOS = [
  {
    id: "isolamento",
    codigoDoc: "GOV-T01",
    titulo: "Isolamento Multi-Tenant",
    resumo: "Separação lógica por ID de empresa, evitando mistura de frotas, usuários e lançamentos.",
    regras: [
      "Cada empresa opera em seu próprio escopo de dados, com validação de tenant em consultas, cadastros e backups.",
      "Operações sensíveis exigem confirmação explícita e respeitam o identificador ativo da sessão.",
      "Dados de uma empresa nunca devem aparecer em telas ou relatórios de outra organização.",
      "Migrações de código de empresa preservam o histórico vinculado aos identificadores anteriores.",
    ],
    icone: "M12 2l7 4v6c0 5-3 8-7 10-4-2-7-5-7-10V6l7-4z",
  },
  {
    id: "auditoria",
    codigoDoc: "GOV-T02",
    titulo: "Rastreabilidade e Auditoria",
    resumo: "Histórico de vistorias, baixas de veículos, abastecimentos e cópias de segurança verificáveis.",
    regras: [
      "Lançamentos mantêm vínculo com veículo, data, valores e operação para conferência contábil e gerencial.",
      "Baixas e exclusões de frota devem registrar motivo, data e observação para auditoria posterior.",
      "Backups por empresa permitem restauração controlada e conferência de integridade.",
      "Divergências de KM, consumo ou comprovantes devem ser investigadas pela gestão.",
    ],
    icone: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
  },
  {
    id: "perfis",
    codigoDoc: "GOV-T03",
    titulo: "Controle de Perfis",
    resumo: "Permissões distintas para Executor, Gerente, Diretor e Gestor do Sistema.",
    regras: [
      "O acesso a relatórios, BI, equipe, configurações SaaS e exclusões segue o papel autenticado.",
      "Funções operacionais ficam restritas ao escopo necessário para a execução diária.",
      "Alterações de nível de acesso, pausa de empresa ou gestão global pertencem à administração autorizada.",
      "Revisões periódicas de usuários ativos evitam permissões excessivas ou obsoletas.",
    ],
    icone: "M16 11c1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 3-1.34 3-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5C15 14.17 10.33 13 8 13z",
  },
];

const DOCUMENTOS_INTEGRIDADE = [
  {
    id: "manual-colaborador",
    codigoDoc: "DOC-INT-01",
    titulo: "Manual do Colaborador",
    resumo: "Regras do dia a dia, rotinas de operação e deveres da equipe.",
    regras: [
      "Cumprir horários, escalas, checklists de saída/retorno e registros de KM com fidelidade.",
      "Comunicar imediatamente avarias, multas, acidentes ou desvios de rota à coordenação.",
      "Manter credenciais de acesso pessoais e intransferíveis, bloqueando a sessão ao sair.",
      "Tratar colegas, motoristas, clientes e fornecedores com respeito e urbanidade.",
    ],
    icone: "M4 6a2 2 0 012-2h11v16H6a2 2 0 01-2-2V6zm4 2v2h7V8H8zm0 4v2h7v-2H8z",
  },
  {
    id: "codigo-etica",
    codigoDoc: "DOC-INT-02",
    titulo: "Código de Ética e de Conduta",
    resumo: "Padrões de respeito, honestidade e prevenção a conflitos de interesse.",
    regras: [
      "Proibição de aceitar brindes de valor relevante, comissões ocultas ou favores de fornecedores.",
      "Declarar qualquer vínculo familiar ou societário com oficinas, postos ou prestadores.",
      "Respeitar a legislação vigente, contratos públicos/privados e normas de trânsito.",
      "Decisões operacionais e compras devem seguir critérios técnicos e documentados.",
    ],
    icone: "M12 3l8 4v5c0 5.25-3.4 9.74-8 11-4.6-1.26-8-5.75-8-11V7l8-4z",
  },
  {
    id: "programa-integridade",
    codigoDoc: "DOC-INT-03",
    titulo: "Programa de Integridade",
    resumo: "Controles internos para prevenir, detectar e corrigir desvios.",
    regras: [
      "Segregação de funções entre lançamento operacional, aprovação e auditoria gerencial.",
      "Revisão periódica de abastecimentos, manutenções, baixas de frota e backups por empresa.",
      "Registro de planos de ação corretiva com responsável e prazo para não conformidades.",
      "Atualização contínua das políticas conforme mudanças legais ou operacionais.",
    ],
    icone: "M19 3H5c-1.1 0-2 .9-2 2v14l4-4h12c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 9H7v-2h5v2zm5-3H7V7h10v2z",
  },
  {
    id: "boas-praticas",
    codigoDoc: "DOC-INT-04",
    titulo: "Políticas de Boas Práticas",
    resumo: "Diretrizes de uso correto de veículos, dados e recursos da empresa.",
    regras: [
      "Utilizar veículos exclusivamente para fins autorizados e dentro da capacidade técnica.",
      "Anexar comprovantes legíveis de combustível, pedágio, revisão e troca de óleo.",
      "Respeitar alertas preventivos de CNH, CRLV, seguro, pneus e troca de óleo.",
      "Evitar exportações indevidas de planilhas ou bases sensíveis fora do ambiente autorizado.",
    ],
    icone: "M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z",
  },
  {
    id: "termos-uso",
    codigoDoc: "DOC-INT-05",
    titulo: "Termos de Uso",
    resumo: "Condições gerais de utilização da plataforma e responsabilidades.",
    regras: [
      "O acesso ao sistema é vinculado ao ID da empresa e ao perfil ativo (Executor, Gerente, Diretor ou Gestor).",
      "A empresa contratante responde pela veracidade dos dados cadastrados e pela gestão de sua equipe.",
      "Manutenções programadas, limites de plano e pausas administrativas seguem as regras contratuais.",
      "É vedado tentar burlar permissões multi-tenant, automações abusivas ou engenharia reversa.",
    ],
    icone: "M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z",
  },
  {
    id: "canal-denuncias",
    codigoDoc: "DOC-INT-06",
    titulo: "Canal de Denúncias",
    resumo: "Meio seguro e confidencial para relatar irregularidades.",
    regras: [
      "Permite relatar fraudes, desvios de combustível, assédio, corrupção ou falhas graves de segurança.",
      "Garantia de sigilo da identidade e proibição expressa de retaliação contra denunciantes de boa-fé.",
      "Relatos devem incluir data, placa/unidade envolvida, descrição objetiva e evidências quando houver.",
      "Encaminhamento para apuração independente conforme gravidade e escopo da ocorrência.",
    ],
    icone: "M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-9 11v-2h2v2h-2zm0-4V5h2v4h-2z",
  },
  {
    id: "protecao-dados",
    codigoDoc: "DOC-INT-07",
    titulo: "Política de Proteção de Dados Pessoais",
    resumo: "Tratamento de dados conforme a LGPD e privacidade.",
    regras: [
      "Coleta restrita ao necessário para operação da frota, validação de CNH, faturamento e suporte.",
      "Isolamento lógico entre tenants e controle de acesso baseado no menor privilégio.",
      "Retenção alinhada a obrigações legais, fiscais, trabalhistas e defesa regular de direitos.",
      "Atendimento a solicitações de confirmação, correção ou eliminação nos termos da LGPD.",
    ],
    icone: "M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 6a2 2 0 110 4 2 2 0 010-4zm3 8H9v-1c0-1 2-1.5 3-1.5s3 .5 3 1.5v1z",
  },
  {
    id: "politica-cookies",
    codigoDoc: "DOC-INT-08",
    titulo: "Política de Cookies",
    resumo: "Uso de cookies essenciais, preferências e medição no navegador.",
    regras: [
      "Armazenamento estritamente necessário mantém sessão, estado de navegação e preferências (ex.: moeda).",
      "Dados locais no navegador podem ser limpos a qualquer momento nas configurações do Chrome/Edge.",
      "Recursos opcionais de diagnóstico ou desempenho seguem o consentimento aplicável.",
      "Bloquear armazenamento local pode exigir novo login ou redefinir filtros da tela.",
    ],
    icone: "M12 2a10 10 0 1010 10 1.5 1.5 0 01-1.5-1.5A1.5 1.5 0 0019 9a1.5 1.5 0 01-1.5-1.5A1.5 1.5 0 0016 6a1.5 1.5 0 01-1.5-1.5A1.5 1.5 0 0013 3 10 10 0 0012 2zm-3 8a1.5 1.5 0 110 3 1.5 1.5 0 010-3zm6 5a1.5 1.5 0 110 3 1.5 1.5 0 010-3z",
  },
];

function IconeSvg({ d }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={{ flexShrink: 0 }}>
      <path d={d} />
    </svg>
  );
}

function escaparHtml(texto) {
  return String(texto || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function exportarPdfDocumento(item) {
  const janela = window.open("", "_blank", "width=840,height=720");
  if (!janela) return;

  const regrasHtml = (item.regras || [])
    .map((regra, idx) => `<li><strong>Regra ${idx + 1}:</strong> ${escaparHtml(regra)}</li>`)
    .join("");

  janela.document.write(`<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <title>${escaparHtml(item.titulo)} - Margatto's Frotas</title>
  <style>
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 36px; line-height: 1.55; }
    .topo { border-bottom: 2px solid #14365d; padding-bottom: 12px; margin-bottom: 20px; }
    .codigo { font-size: 12px; font-weight: 700; color: #1d5fa7; text-transform: uppercase; }
    h1 { margin: 4px 0 6px; font-size: 24px; }
    .resumo { color: #475569; margin: 0; }
    ul { padding-left: 20px; margin-top: 16px; }
    li { margin-bottom: 10px; }
    .rodape { margin-top: 28px; font-size: 12px; color: #64748b; border-top: 1px solid #cbd5e1; padding-top: 12px; }
  </style>
</head>
<body>
  <div class="topo">
    <div class="codigo">Margatto's Frotas · ${escaparHtml(item.codigoDoc)}</div>
    <h1>${escaparHtml(item.titulo)}</h1>
    <p class="resumo">${escaparHtml(item.resumo)}</p>
  </div>
  <h2>Regras e Diretrizes Completas</h2>
  <ul>${regrasHtml}</ul>
  <div class="rodape">Documento gerado para visualização e salvamento em PDF (Salvar como PDF na janela de impressão).</div>
  <script>window.onload = function () { window.print(); };</script>
</body>
</html>`);
  janela.document.close();
}

function GradeCards({ itens, aoAbrir }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
        gap: 14,
      }}
    >
      {itens.map((item) => (
        <button
          key={item.id}
          type="button"
          className="metric-card"
          onClick={() => aoAbrir(item)}
          style={{
            textAlign: "left",
            display: "grid",
            gap: 8,
            cursor: "pointer",
            border: "1px solid var(--borda)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <IconeSvg d={item.icone} />
            <strong style={{ fontSize: "0.98rem" }}>{item.titulo}</strong>
          </div>
          <span className="muted" style={{ fontSize: "0.9rem", lineHeight: 1.45 }}>
            {item.resumo}
          </span>
        </button>
      ))}
    </div>
  );
}

export default function PaginaIntegridade({ onVoltarInicio, onAbrirOuvidoria }) {
  const [itemSelecionado, setItemSelecionado] = useState(null);
  const [avisoOuvidoria, setAvisoOuvidoria] = useState("");

  const handleOuvidoria = () => {
    if (typeof onAbrirOuvidoria === "function") {
      onAbrirOuvidoria();
      return;
    }
    if (DESTINO_OUVIDORIA.startsWith("http") || DESTINO_OUVIDORIA.startsWith("mailto:")) {
      window.open(DESTINO_OUVIDORIA, "_blank", "noopener,noreferrer");
      return;
    }
    setAvisoOuvidoria(
      `Canal da Ouvidoria reservado (${DESTINO_OUVIDORIA}). Altere DESTINO_OUVIDORIA quando o envio estiver pronto.`
    );
  };

  return (
    <section className="panel" style={{ maxWidth: 1120, margin: "2rem auto", padding: "2rem" }}>
      <div className="dash-card-header" style={{ marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: 0 }}>Integridade e Governança</h1>
          <p className="muted" style={{ margin: "6px 0 0" }}>
            Princípios corporativos, controles técnicos do sistema, políticas institucionais e canal de escuta.
          </p>
        </div>
        {typeof onVoltarInicio === "function" && (
          <button type="button" className="btn-secondary" onClick={onVoltarInicio}>
            Voltar ao início
          </button>
        )}
      </div>

      <h2 style={{ fontSize: "1.05rem", margin: "0 0 12px" }}>Governança Corporativa</h2>
      <div style={{ marginBottom: 24 }}>
        <GradeCards itens={PRINCIPIOS_GOVERNANCA} aoAbrir={setItemSelecionado} />
      </div>

      <h2 style={{ fontSize: "1.05rem", margin: "0 0 12px" }}>Controles Técnicos do Sistema</h2>
      <div style={{ marginBottom: 24 }}>
        <GradeCards itens={CONTROLES_TECNICOS} aoAbrir={setItemSelecionado} />
      </div>

      <h2 style={{ fontSize: "1.05rem", margin: "0 0 12px" }}>Documentos e Políticas de Integridade</h2>
      <GradeCards itens={DOCUMENTOS_INTEGRIDADE} aoAbrir={setItemSelecionado} />

      <div
        className="metric-card"
        style={{
          marginTop: 24,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 16,
          flexWrap: "wrap",
        }}
      >
        <div>
          <h2 style={{ fontSize: "1.05rem", margin: "0 0 4px" }}>Ouvidoria</h2>
          <p className="muted" style={{ margin: 0 }}>
            Espaço reservado para envio de manifestações, dúvidas e relatos de integridade.
          </p>
          {avisoOuvidoria && (
            <p className="muted" style={{ margin: "6px 0 0", fontSize: "0.85rem" }}>
              {avisoOuvidoria}
            </p>
          )}
        </div>
        <button type="button" className="btn-primary" onClick={handleOuvidoria}>
          Abrir Ouvidoria
        </button>
      </div>

      {itemSelecionado && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setItemSelecionado(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(13, 27, 42, 0.65)",
            display: "grid",
            placeItems: "center",
            padding: 16,
            zIndex: 999,
          }}
        >
          <div className="panel" style={{ width: "100%", maxWidth: 620 }} onClick={(e) => e.stopPropagation()}>
            <div className="dash-card-header" style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <IconeSvg d={itemSelecionado.icone} />
                <div>
                  <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--azul-acao)" }}>
                    {itemSelecionado.codigoDoc}
                  </div>
                  <h2 style={{ margin: 0, fontSize: "1.2rem" }}>{itemSelecionado.titulo}</h2>
                </div>
              </div>
              <button type="button" className="btn-secondary" onClick={() => setItemSelecionado(null)}>
                Fechar
              </button>
            </div>

            <p style={{ marginTop: 0, fontWeight: 600 }}>{itemSelecionado.resumo}</p>

            <ul style={{ margin: "0 0 18px", paddingLeft: 20, display: "grid", gap: 8, lineHeight: 1.5 }}>
              {(itemSelecionado.regras || []).map((regra, i) => (
                <li key={i}>{regra}</li>
              ))}
            </ul>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <span className="muted" style={{ fontSize: "0.85rem" }}>
                Regras completas formatadas para impressão ou PDF.
              </span>
              <button type="button" className="btn-primary" onClick={() => exportarPdfDocumento(itemSelecionado)}>
                PDF — Regras completas
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}