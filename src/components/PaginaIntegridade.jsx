import { useState } from "react";
import { DOCS_POR_ID, INTEGRIDADE_DOCS } from "../data/integridadeDocs";

function DocumentoModal({ doc, onClose }) {
  if (!doc) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="doc-code">{doc.codigo}</span>
            <h3>{doc.titulo}</h3>
          </div>
          <button type="button" onClick={onClose}>
            Fechar
          </button>
        </div>

        <p>{doc.resumo}</p>

        <div className="modal-footer">
          <span>Regras completas formatadas para impressão ou PDF.</span>
          <a
            href={doc.pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
          >
            PDF — Regras completas
          </a>
        </div>
      </div>
    </div>
  );
}

export default function PaginaIntegridade() {
  const [docAtivo, setDocAtivo] = useState(null);

  const governanca = INTEGRIDADE_DOCS.filter((d) => d.categoria === "governanca");
  const controles = INTEGRIDADE_DOCS.filter((d) => d.categoria === "controles");
  const documentos = INTEGRIDADE_DOCS.filter((d) => d.categoria === "documentos");
  const ouvidoriaDoc = DOCS_POR_ID.ouvidoria;

  const renderGrid = (items) => (
    <div className="cards-grid">
      {items.map((item) => (
        <article
          key={item.id}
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

  return (
    <section className="integridade-page">
      <h2>Governança Corporativa</h2>
      {renderGrid(governanca)}

      <h2>Controles Técnicos do Sistema</h2>
      {renderGrid(controles)}

      <h2>Documentos e Políticas de Integridade</h2>
      {renderGrid(documentos)}

      <div className="ouvidoria-box">
        <div>
          <h3>{ouvidoriaDoc.titulo}</h3>
          <p>{ouvidoriaDoc.resumo}</p>
        </div>
        <div className="ouvidoria-actions">
          <a
            href={ouvidoriaDoc.pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary"
          >
            PDF da Ouvidoria
          </a>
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