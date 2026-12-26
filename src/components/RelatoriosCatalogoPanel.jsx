import React, { useMemo, useState } from "react";
import { CATALOGO_R01_R18, gerarRelatorio } from "../services/geradorRelatorios";
import { exportarRelatorioCsv } from "../services/exportarCsv";
import "./relatoriosPreview.css";

export default function RelatoriosCatalogoPanel({
  dao,
  empresaId,
  versaoDados,
  moeda = "BRL",
}) {
  const [codigoSelecionado, setCodigoSelecionado] = useState(null);
  const [filtro, setFiltro] = useState("");
  const [apenasFiltrados, setApenasFiltrados] = useState(true);

  const moedaAtiva = moeda === "EUR" ? "EUR" : "BRL";

  const relatorios = useMemo(() => {
    void versaoDados;
    const doDao =
      dao?.getCatalogoRelatorios?.(empresaId) ||
      dao?.listarCatalogoRelatorios?.(empresaId);
    return Array.isArray(doDao) && doDao.length > 0 ? doDao : CATALOGO_R01_R18;
  }, [dao, empresaId, versaoDados]);

  const preview = useMemo(() => {
    void versaoDados;
    if (!codigoSelecionado) return null;
    return gerarRelatorio(codigoSelecionado, dao, {
      empresaId,
      moeda: moedaAtiva,
    });
  }, [codigoSelecionado, dao, empresaId, moedaAtiva, versaoDados]);

  const linhasFiltradas = useMemo(() => {
    if (!preview) return [];
    const termo = filtro.trim().toLowerCase();
    if (!termo) return preview.linhas;

    return preview.linhas.filter((linha) =>
      linha.some((celula) =>
        String(celula ?? "").toLowerCase().includes(termo)
      )
    );
  }, [preview, filtro]);

  const linhasParaExportar = useMemo(() => {
    if (!preview) return [];
    return apenasFiltrados ? linhasFiltradas : preview.linhas;
  }, [preview, apenasFiltrados, linhasFiltradas]);

  function handleAbrirRelatorio(codigo) {
    setFiltro("");
    setApenasFiltrados(true);
    setCodigoSelecionado(codigo);
  }

  function handleExportarCsv() {
    if (!preview) return;
    exportarRelatorioCsv({
      codigo: preview.codigo,
      titulo: preview.titulo,
      colunas: preview.colunas,
      linhas: linhasParaExportar,
      empresaId: preview.empresaId,
    });
  }

  return (
    <section className="relatorios-panel" aria-label="Catálogo de relatórios">
      <div className="relatorios-grid">
        {relatorios.map((rel) => {
          const ativo = rel.codigo === codigoSelecionado;
          return (
            <button
              key={rel.codigo}
              type="button"
              className={`relatorio-card-btn ${ativo ? "is-active" : ""}`}
              onClick={() => handleAbrirRelatorio(rel.codigo)}
            >
              <strong>{rel.codigo}</strong>
              <span>{rel.titulo}</span>
            </button>
          );
        })}
      </div>

      {preview && (
        <div className="relatorio-preview" role="region" aria-live="polite">
          <header className="relatorio-preview-header">
            <div className="relatorio-preview-meta">
              <h3>
                {preview.codigo} — {preview.titulo}
              </h3>
              <small>
                Empresa #{preview.empresaId ?? "-"} • Moeda {preview.moeda || moedaAtiva} •
                Exibindo {linhasFiltradas.length} de {preview.linhas.length} linha(s)
              </small>
            </div>

            <div className="relatorio-acoes no-print">
              <input
                type="search"
                className="relatorio-filtro"
                placeholder="Filtrar placa, status, valor..."
                value={filtro}
                onChange={(e) => setFiltro(e.target.value)}
              />

              <label className="relatorio-check">
                <input
                  type="checkbox"
                  checked={apenasFiltrados}
                  onChange={(e) => setApenasFiltrados(e.target.checked)}
                />
                <span>Exportar filtro</span>
              </label>

              <button
                type="button"
                className="btn-exportar-csv"
                onClick={handleExportarCsv}
              >
                Exportar CSV
              </button>

              <button
                type="button"
                className="btn-imprimir"
                onClick={() => window.print()}
              >
                Imprimir / PDF
              </button>

              <button
                type="button"
                className="btn-fechar"
                onClick={() => setCodigoSelecionado(null)}
              >
                Fechar
              </button>
            </div>
          </header>

          <div className="relatorio-tabela-wrap">
            <table className="relatorio-tabela">
              <thead>
                <tr>
                  {preview.colunas.map((col, i) => (
                    <th key={`${col}-${i}`}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {linhasFiltradas.length === 0 ? (
                  <tr>
                    <td
                      colSpan={preview.colunas.length}
                      className="relatorio-vazio"
                    >
                      Nenhum registro encontrado para o filtro atual.
                    </td>
                  </tr>
                ) : (
                  linhasFiltradas.map((linha, idx) => (
                    <tr key={idx}>
                      {linha.map((celula, cIdx) => (
                        <td key={cIdx}>{String(celula ?? "")}</td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}