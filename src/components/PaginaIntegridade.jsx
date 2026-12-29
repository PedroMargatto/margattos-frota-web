import React, { useState } from "react";

const GOVERNANCA_BASE = [
  {
    id: "isolamento",
    titulo: "Isolamento Multi-Tenant",
    resumo: "Separação lógica por ID de empresa, evitando mistura de frotas, usuários e lançamentos.",
    detalhe: "Cada empresa opera em seu próprio escopo de dados, com validação de tenant em consultas, cadastros e backups.",
    icone: "M12 2l7 4v6c0 5-3 8-7 10-4-2-7-5-7-10V6l7-4z",
  },
  {
    id: "auditoria",
    titulo: "Rastreabilidade e Auditoria",
    resumo: "Histórico de vistorias, baixas de veículos, abastecimentos e cópias de segurança verificáveis.",
    detalhe: "Registros mantêm vínculo com veículo, data e operação para conferência contábil, fiscal e gerencial.",
    icone: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
  },
  {
    id: "perfis",
    titulo: "Controle de Perfis",
    resumo: "Permissões distintas para Executor, Gerente, Diretor e Gestor do Sistema.",
    detalhe: "O acesso a relatórios, equipe, configurações SaaS e exclusões respeita o papel autenticado na sessão.",
    icone: "M16 11c1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 3-1.34 3-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5C15 14.17 10.33 13 8 13z",
  },
];

const ITENS_INTEGRIDADE = [
  {
    id: "manual-colaborador",
    titulo: "Manual do Colaborador",
    resumo: "Regras do dia a dia, rotinas de operação e deveres da equipe.",
    detalhe: "Orienta condutas operacionais, checklists de saída/retorno, comunicação de ocorrências e uso responsável dos recursos.",
    icone: "M4 6a2 2 0 012-2h11v16H6a2 2 0 01-2-2V6zm4 2v2h7V8H8zm0 4v2h7v-2H8z",
  },
  {
    id: "codigo-etica",
    titulo: "Código de Ética e de Conduta",
    resumo: "Padrões de respeito, honestidade e prevenção a conflitos de interesse.",
    detalhe: "Define limites claros no relacionamento com fornecedores, oficinas, motoristas e órgãos públicos, vedando vantagens indevidas.",
    icone: "M12 3l8 4v5c0 5.25-3.4 9.74-8 11-4.6-1.26-8-5.75-8-11V7l8-4z",
  },
  {
    id: "programa-integridade",
    titulo: "Programa de Integridade",
    resumo: "Controles internos para prevenir, detectar e corrigir desvios.",
    detalhe: "Reúne segregação de funções, revisão periódica de lançamentos, trilhas de auditoria e planos de ação corretiva.",
    icone: "M19 3H5c-1.1 0-2 .9-2 2v14l4-4h12c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 9H7v-2h5v2zm5-3H7V7h10v2z",
  },
  {
    id: "boas-praticas",
    titulo: "Políticas de Boas Práticas",
    resumo: "Diretrizes de uso correto de veículos, dados e recursos da empresa.",
    detalhe: "Estabelece conferência de quilometragem, comprovantes de abastecimento e manutenção preventiva dentro dos prazos.",
    icone: "M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z",
  },
  {
    id: "termos-uso",
    titulo: "Termos de Uso",
    resumo: "Condições gerais de utilização da plataforma e responsabilidades.",
    detalhe: "Delimita responsabilidades da conta, guarda de credenciais, integridade das informações inseridas e disponibilidade do serviço.",
    icone: "M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z",
  },
  {
    id: "canal-denuncias",
    titulo: "Canal de Denúncias",
    resumo: "Meio seguro e confidencial para relatar irregularidades.",
    detalhe: "Permite registrar suspeitas de fraude, assédio ou descumprimento de normas com proteção contra retaliação.",
    icone: "M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-9 11v-2h2v2h-2zm0-4V5h2v4h-2z",
  },
  {
    id: "protecao-dados",
    titulo: "Política de Proteção de Dados Pessoais",
    resumo: "Tratamento de dados conforme a LGPD e privacidade.",
    detalhe: "Adota minimização de dados, finalidade específica, controle de acesso e canais para atendimento aos titulares.",
    icone: "M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 6a2 2 0 110 4 2 2 0 010-4zm3 8H9v-1c0-1 2-1.5 3-1.5s3 .5 3 1.5v1z",
  },
  {
    id: "politica-cookies",
    titulo: "Política de Cookies",
    resumo: "Uso de cookies essenciais, preferências e medição no navegador.",
    detalhe: "Explica quais identificadores locais são necessários para sessão, idioma/moeda e como gerenciar preferências no navegador.",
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

export default function PaginaIntegridade({ onVoltarInicio }) {
  const [itemSelecionado, setItemSelecionado] = useState(null);

  return (
    <section className="panel" style={{ maxWidth: 1080, margin: "2rem auto", padding: "2rem" }}>
      <div className="dash-card-header" style={{ marginBottom: 20 }}>
        <div>
          <h1 style={{ margin: 0 }}>Integridade e Governança</h1>
          <p className="muted" style={{ margin: "6px 0 0" }}>
            Conformidade operacional, controle de acessos, transparência e documentos institucionais.
          </p>
        </div>
        {typeof onVoltarInicio === "function" && (
          <button type="button" className="btn-secondary" onClick={onVoltarInicio}>
            Voltar ao início
          </button>
        )}
      </div>

      <h2 style={{ fontSize: "1.05rem", margin: "0 0 12px" }}>Pilares de Governança do Sistema</h2>
      <div className="metrics-grid" style={{ marginBottom: 24 }}>
        {GOVERNANCA_BASE.map((item) => (
          <div key={item.id} className="metric-card" style={{ display: "grid", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <IconeSvg d={item.icone} />
              <h3 style={{ margin: 0 }}>{item.titulo}</h3>
            </div>
            <p className="muted" style={{ margin: 0 }}>{item.resumo}</p>
          </div>
        ))}
      </div>

      <h2 style={{ fontSize: "1.05rem", margin: "0 0 12px" }}>Documentos e Políticas de Integridade</h2>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: 14,
        }}
      >
        {ITENS_INTEGRIDADE.map((item) => (
          <button
            key={item.id}
            type="button"
            className="metric-card"
            onClick={() => setItemSelecionado(item)}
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
          <div className="panel" style={{ width: "100%", maxWidth: 520 }} onClick={(e) => e.stopPropagation()}>
            <div className="dash-card-header" style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <IconeSvg d={itemSelecionado.icone} />
                <h2 style={{ margin: 0, fontSize: "1.15rem" }}>{itemSelecionado.titulo}</h2>
              </div>
              <button type="button" className="btn-secondary" onClick={() => setItemSelecionado(null)}>
                Fechar
              </button>
            </div>
            <p style={{ marginTop: 0, fontWeight: 600 }}>{itemSelecionado.resumo}</p>
            <p className="muted" style={{ marginBottom: 0, lineHeight: 1.55 }}>{itemSelecionado.detalhe}</p>
          </div>
        </div>
      )}
    </section>
  );
}