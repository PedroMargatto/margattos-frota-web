import React, { useEffect, useMemo, useState } from "react";
import {
  CATALOGO_RELATORIOS,
  construirRelatorio,
} from "./relatorios/relatoriosBuilders";

function escaparCsv(valor) {
  const texto = String(valor ?? "");
  const escapado = texto.replace(/"/g, '""');
  return `"${escapado}"`;
}

export default function RelatoriosCatalogoPanel({
  codigoInicial = "R01",
  moeda = "BRL",
  taxaEur = 0.16,
  empresaId = 10,
  dadosFrota = {},
  onFechar,
}) {
  const [codigoAtivo, setCodigoAtivo] = useState(codigoInicial || "R01");
  const [busca, setBusca] = useState("");
  const [exportarApenasFiltro, setExportarApenasFiltro] = useState(true);

  useEffect(() => {
    if (codigoInicial) {
      setCodigoAtivo(String(codigoInicial).toUpperCase());
    }
  }, [codigoInicial]);

  const metaRelatorio = useMemo(
    () =>
      CATALOGO_RELATORIOS.find((item) => item.codigo === codigoAtivo) ||
      CATALOGO_RELATORIOS[0],
    [codigoAtivo]
  );

  const relatorioBase = useMemo(
    () =>
      construirRelatorio(codigoAtivo, {
        dadosFrota,
        empresaId,
        moeda,
        taxaEur,
      }),
    [codigoAtivo, dadosFrota, empresaId, moeda, taxaEur]
  );

  const linhasFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    const linhas = relatorioBase.linhas || [];
    if (!termo) return linhas;
    return linhas.filter((linha) =>
      Object.values(linha).some((valor) =>
        String(valor ?? "").toLowerCase().includes(termo)
      )
    );
  }, [relatorioBase.linhas, busca]);

  const exportarCsv = () => {
    const colunas = relatorioBase.colunas || [];
    const linhasParaExportar = exportarApenasFiltro
      ? linhasFiltradas
      : relatorioBase.linhas || [];

    const cabecalho = colunas.map(escaparCsv).join(";");
    const corpo = linhasParaExportar.map((linha) =>
      colunas.map((col) => escaparCsv(linha[col])).join(";")
    );
    const conteudo = [cabecalho, ...corpo].join("\n");

    const blob = new Blob(["\uFEFF" + conteudo], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${codigoAtivo.toLowerCase()}-empresa-${empresaId}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const totalBase = (relatorioBase.linhas || []).length;

  return (
    <section className="panel" style={{ display: "grid", gap: 16 }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))",
          gap: 10,
        }}
      >
        {CATALOGO_RELATORIOS.map((item) => {
          const ativo = item.codigo === codigoAtivo;
          return (
            <button
              key={item.codigo}
              type="button"
              onClick={() => setCodigoAtivo(item.codigo)}
              style={{
                textAlign: "left",
                padding: "12px 14px",
                borderRadius: 10,
                cursor: "pointer",
                border: ativo ? "2px solid #2563eb" : "1px solid var(--borda)",
                background: ativo ? "#eff6ff" : "#ffffff",
                color: "#0f172a",
                display: "grid",
                gap: 4,
              }}
            >
              <strong style={{ fontSize: "0.95rem" }}>{item.codigo}</strong>
              <span style={{ fontSize: "0.85rem", color: "#475569" }}>
                {item.titulo}
              </span>
            </button>
          );
        })}
      </div>

      <div
        className="panel"
        style={{
          background: "#f8fafc",
          border: "1px solid var(--borda)",
          display: "grid",
          gap: 14,
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: "1.15rem" }}>
              {metaRelatorio.codigo} — {metaRelatorio.titulo}
            </h2>
            <p className="muted" style={{ margin: "4px 0 0" }}>
              Empresa #{empresaId} · Moeda {moeda} · Exibindo{" "}
              <strong>{linhasFiltradas.length}</strong> de{" "}
              <strong>{totalBase}</strong> linha(s)
            </p>
          </div>

          <div
            className="no-print"
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 8,
            }}
          >
            <input
              type="text"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Filtrar placa, status, valor..."
              style={{
                padding: "8px 12px",
                borderRadius: 8,
                border: "1px solid var(--borda)",
                background: "#ffffff",
                minWidth: 210,
              }}
            />

            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: "0.85rem",
                cursor: "pointer",
              }}
            >
              <input
                type="checkbox"
                checked={exportarApenasFiltro}
                onChange={(e) => setExportarApenasFiltro(e.target.checked)}
              />
              Exportar filtro
            </label>

            <button type="button" className="btn-primary" onClick={exportarCsv}>
              Exportar CSV
            </button>

            <button
              type="button"
              className="btn-secondary"
              onClick={() => window.print()}
            >
              Imprimir / PDF
            </button>

            {onFechar && (
              <button type="button" className="btn-secondary" onClick={onFechar}>
                Fechar
              </button>
            )}
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {(relatorioBase.colunas || []).map((coluna) => (
                  <th key={coluna}>{coluna}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {linhasFiltradas.length === 0 ? (
                <tr>
                  <td
                    colSpan={Math.max(1, (relatorioBase.colunas || []).length)}
                    style={{ textAlign: "center", color: "var(--muted)" }}
                  >
                    Nenhum registro encontrado para o filtro atual.
                  </td>
                </tr>
              ) : (
                linhasFiltradas.map((linha, idx) => (
                  <tr key={`${codigoAtivo}-${idx}`}>
                    {(relatorioBase.colunas || []).map((coluna, cIdx) => (
                      <td key={`${coluna}-${cIdx}`}>
                        {cIdx === 0 ? (
                          <strong>{linha[coluna]}</strong>
                        ) : (
                          linha[coluna]
                        )}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}