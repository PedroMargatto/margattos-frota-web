import React, { useMemo, useState } from "react";
import { DOCS_POR_ID, INTEGRIDADE_DOCS } from "../data/integridadeDocs";

const DOCS_SEGuros = Array.isArray(INTEGRIDADE_DOCS) ? INTEGRIDADE_DOCS : [];

function DocumentoModal({ doc, onClose }) {
  if (!doc) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="doc-code">{doc.codigo || "DOC-INT"}</span>
            <h3>{doc.titulo || "Documento"}</h3>
          </div>
          <button type="button" onClick={onClose}>
            Fechar
          </button>
        </div>

        <p>{doc.resumo || "Documento institucional de governança e integridade."}</p>

        <div className="modal-footer">
          <span>Regras completas formatadas para impressão ou PDF.</span>
          {doc.pdfUrl ? (
            <a
              href={doc.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              PDF — Regras completas
            </a>
          ) : (
            <span className="muted">PDF não configurado</span>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PaginaIntegridade({ onVoltarInicio }) {
  const [docAtivo, setDocAtivo] = useState(null);

  const { governanca, controles, documentos, ouvidoriaDoc } = useMemo(() => {
    const gov = DOCS_SEGuros.filter((d) => d.categoria === "governanca");
    const ctrl = DOCS_SEGuros.filter((d) => d.categoria === "controles");
    const docs = DOCS_SEGuros.filter((d) => d.categoria === "documentos");
    const ouvidoria =
      (DOCS_POR_ID && DOCS_POR_ID.ouvidoria) ||
      DOCS_SEGuros.find((d) => d.id === "ouvidoria" || d.categoria === "ouvidoria") || {
        id: "ouvidoria",
        codigo: "DOC-INT-16",
        titulo: "Ouvidoria",
        resumo: "Canal para manifestações, dúvidas e relatos de integridade.",
        pdfUrl: "/integridade/16_Ouvidoria.pdf",
      };

    return { governanca: gov, controles: ctrl, documentos: docs, ouvidoriaDoc: ouvidoria };
  }, []);

  const renderGrid = (items) => {
    if (!items.length) {
      return <p className="muted">Nenhum documento listado nesta secção.</p>;
    }

    return (
      <div className="cards-grid">
        {items.map((item, idx) => (
          <article
            key={item.id || item.codigo || idx}
            className="doc-card"
            role="button"
            tabIndex={0}
            onClick={() => setDocAtivo(item)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setDocAtivo(item);
              }
            }}
          >
            <h4>{item.titulo}</h4>
            <p>{item.resumo}</p>
          </article>
        ))}
      </div>
    );
  };

  return (
    <section className="integridade-page">
      <div className="dash-card-header" style={{ marginBottom: 16 }}>
        <div>
          <h2 style={{ margin: 0 }}>Integridade e Governança</h2>
          <p className="muted">Documentos oficiais em PDF servidos em /integridade/.</p>
        </div>
        {typeof onVoltarInicio === "function" && (
          <button type="button" className="btn-secondary" onClick={onVoltarInicio}>
            Voltar ao início
          </button>
        )}
      </div>

      <h3>Governança Corporativa</h3>
      {renderGrid(governanca)}

      <h3>Controles Técnicos do Sistema</h3>
      {renderGrid(controles)}

      <h3>Documentos e Políticas de Integridade</h3>
      {renderGrid(documentos)}

      <div className="ouvidoria-box">
        <div>
          <h3>{ouvidoriaDoc.titulo}</h3>
          <p>{ouvidoriaDoc.resumo}</p>
        </div>
        <div className="ouvidoria-actions">
          {ouvidoriaDoc.pdfUrl && (
            <a
              href={ouvidoriaDoc.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              PDF da Ouvidoria
            </a>
          )}
          <button
            type="button"
            className="btn-primary"
            onClick={() => setDocAtivo(ouvidoriaDoc)}
          >
            Abrir Ouvidoria
          </button>
        </div>
      </div>

      <DocumentoModal doc={docAtivo} onClose={() => setDocAtivo(null)} />
    </section>
  );
}