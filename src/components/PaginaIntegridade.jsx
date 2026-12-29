import React from "react";

export default function PaginaIntegridade({ onVoltarInicio }) {
  return (
    <section style={{ padding: "2rem" }}>
      <h1>Integridade</h1>
      <p>Página de integridade e governança da frota.</p>
      {onVoltarInicio && (
        <button type="button" onClick={onVoltarInicio}>
          Voltar ao início
        </button>
      )}
    </section>
  );
}