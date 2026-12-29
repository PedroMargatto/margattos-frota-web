import React from "react";

export default function PaginaIntegridade({ onVoltarInicio }) {
  const pilares = [
    {
      titulo: "Isolamento Multi-Tenant",
      detalhe: "Separação lógica por ID de empresa, evitando mistura de frotas, utilizadores e lançamentos.",
      icone: "M12 2l7 4v6c0 5-3 8-7 10-4-2-7-5-7-10V6l7-4z",
    },
    {
      titulo: "Rastreabilidade e Auditoria",
      detalhe: "Histórico de vistorias, baixas de veículos, abastecimentos e cópias de segurança verificáveis.",
      icone: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
    },
    {
      titulo: "Controlo de Perfis",
      detalhe: "Permissões distintas para Executor, Gerente, Diretor e Gestor do Sistema.",
      icone: "M16 11c1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 3-1.34 3-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5C15 14.17 10.33 13 8 13z",
    },
  ];

  return (
    <section className="panel" style={{ maxWidth: 1040, margin: "2rem auto", padding: "2rem" }}>
      <div className="dash-card-header" style={{ marginBottom: 20 }}>
        <div>
          <h1 style={{ margin: 0 }}>Integridade e Governança</h1>
          <p className="muted" style={{ margin: "6px 0 0" }}>
            Conformidade operacional, controlo de acessos e transparência na gestão da frota.
          </p>
        </div>
        {typeof onVoltarInicio === "function" && (
          <button type="button" className="btn-secondary" onClick={onVoltarInicio}>
            Voltar ao início
          </button>
        )}
      </div>

      <div className="metrics-grid">
        {pilares.map((item) => (
          <div key={item.titulo} className="metric-card" style={{ display: "grid", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d={item.icone} />
              </svg>
              <h3 style={{ margin: 0 }}>{item.titulo}</h3>
            </div>
            <p className="muted" style={{ margin: 0 }}>{item.detalhe}</p>
          </div>
        ))}
      </div>
    </section>
  );
}