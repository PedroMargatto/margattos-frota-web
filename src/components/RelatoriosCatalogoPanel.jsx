import { useMemo, useState } from "react";
import { CATALOGO_RELATORIOS } from "../data/relatoriosCatalogo.js";
import { exportarRelatorioCsv } from "../services/exportarCsv.js";

export default function RelatoriosCatalogoPanel({ dao }) {
  const [frente, setFrente] = useState("TODAS");
  const [codigoSelecionado, setCodigoSelecionado] = useState("R09");
  const [filtros, setFiltros] = useState({
    tipoVeiculo: "TODOS",
    motoristaId: "TODOS",
    origem: "TODOS"
  });

  const frentes = useMemo(
    () => ["TODAS", ...new Set(CATALOGO_RELATORIOS.map((r) => r.frente))],
    []
  );

  const relatoriosFiltrados = useMemo(() => {
    if (frente === "TODAS") return CATALOGO_RELATORIOS;
    return CATALOGO_RELATORIOS.filter((r) => r.frente === frente);
  }, [frente]);

  const metaAtual =
    CATALOGO_RELATORIOS.find((r) => r.codigo === codigoSelecionado) ?? CATALOGO_RELATORIOS[0];

  const linhas = useMemo(() => {
    if (!dao) return [];
    return dao.gerarLinhasRelatorio(metaAtual.codigo, filtros) ?? [];
  }, [dao, metaAtual.codigo, filtros]);

  const colunas = linhas.length > 0 ? Object.keys(linhas[0]) : [];

  return (
    <section className="relatorios-panel">
      <header className="relatorios-header">
        <div>
          <h2>Central de Relatórios (R01–R18)</h2>
          <p>
            {metaAtual.codigo} — {metaAtual.titulo} • Frequência: {metaAtual.freq} • Fonte:{" "}
            {metaAtual.fonte}
          </p>
        </div>
        <button
          type="button"
          disabled={linhas.length === 0}
          onClick={() => exportarRelatorioCsv(metaAtual.codigo, linhas)}
        >
          Exportar CSV
        </button>
      </header>

      <div className="relatorios-filtros">
        <label>
          Frente
          <select value={frente} onChange={(e) => setFrente(e.target.value)}>
            {frentes.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label>
          Relatório
          <select
            value={metaAtual.codigo}
            onChange={(e) => setCodigoSelecionado(e.target.value)}
          >
            {relatoriosFiltrados.map((r) => (
              <option key={r.codigo} value={r.codigo}>
                {r.codigo} — {r.titulo}
              </option>
            ))}
          </select>
        </label>

        <label>
          Origem do dado
          <select
            value={filtros.origem}
            onChange={(e) => setFiltros((prev) => ({ ...prev, origem: e.target.value }))}
          >
            <option value="TODOS">Todas</option>
            <option value="manual">Manual</option>
            <option value="importado">Importado</option>
            <option value="telemetria">Telemetria</option>
          </select>
        </label>
      </div>

      <div className="tabela-responsiva">
        {linhas.length === 0 ? (
          <p>Sem registos para o filtro selecionado.</p>
        ) : (
          <table>
            <thead>
              <tr>
                {colunas.map((col) => (
                  <th key={col}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {linhas.map((linha, idx) => (
                <tr key={linha.id ?? idx}>
                  {colunas.map((col) => (
                    <td key={col}>{String(linha[col] ?? "")}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}