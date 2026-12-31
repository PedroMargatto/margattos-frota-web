import React, { useMemo, useState } from "react";
import { CATALOGO_RELATORIOS, construirRelatorio } from "./relatorios/relatoriosBuilders";
import { useSessao } from "../auth/SessaoContext";
import "./relatoriosPreview.css";

function usarSessaoSegura() {
  try {
    return useSessao();
  } catch {
    return {
      usuario: null,
      papel: "SUPER_ADMIN",
      isSuperAdmin: true,
      empresaFixaId: null,
      pode: () => true,
      empresaEfetiva: (empresaSolicitadaId = null) => empresaSolicitadaId ?? 10,
    };
  }
}

export default function RelatoriosCatalogoPanel({
  dadosFrota = {},
  empresas = [],
  empresaIdInicial = 10,
  moeda = "BRL",
  taxaEur = 0.16,
  onExportarRelatorio,
}) {
  const { usuario, isSuperAdmin, pode, empresaEfetiva } = usarSessaoSegura();

  const [codigoSelecionado, setCodigoSelecionado] = useState("R01");
  const [grupoFiltro, setGrupoFiltro] = useState("TODOS");
  const [busca, setBusca] = useState("");
  const [empresaSelecionada, setEmpresaSelecionada] = useState(Number(empresaIdInicial || 10));

  const empresaIdSeguro = useMemo(() => {
    const resolvida = empresaEfetiva(empresaSelecionada);
    return resolvida ?? Number(empresaIdInicial || 10);
  }, [empresaEfetiva, empresaSelecionada, empresaIdInicial]);

  const podeVerRelatorios = pode("relatorios:ver");
  const podeExportarRelatorios = pode("relatorios:exportar");

  const grupos = useMemo(() => {
    const setGrupos = new Set(CATALOGO_RELATORIOS.map((item) => item.grupo));
    return ["TODOS", ...Array.from(setGrupos)];
  }, []);

  const catalogoFiltrado = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return CATALOGO_RELATORIOS.filter((item) => {
      const bateGrupo = grupoFiltro === "TODOS" || item.grupo === grupoFiltro;
      const bateBusca =
        !termo ||
        item.codigo.toLowerCase().includes(termo) ||
        item.titulo.toLowerCase().includes(termo) ||
        item.grupo.toLowerCase().includes(termo);
      return bateGrupo && bateBusca;
    });
  }, [grupoFiltro, busca]);

  const relatorioAtual = useMemo(() => {
    return construirRelatorio(codigoSelecionado, {
      dadosFrota,
      empresaId: empresaIdSeguro,
      moeda,
      taxaEur,
    });
  }, [codigoSelecionado, dadosFrota, empresaIdSeguro, moeda, taxaEur]);

  const colunas = relatorioAtual?.colunas || [];
  const linhas = relatorioAtual?.linhas || [];

  const handleExportar = (formato) => {
    if (!podeExportarRelatorios) return;
    if (typeof onExportarRelatorio === "function") {
      onExportarRelatorio({
        formato,
        codigo: codigoSelecionado,
        empresaId: empresaIdSeguro,
        colunas,
        linhas,
      });
      return;
    }

    if (formato === "CSV") {
      const escapar = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
      const cabecalho = colunas.map(escapar).join(";");
      const corpo = linhas
        .map((linha) => colunas.map((col) => escapar(linha[col])).join(";"))
        .join("\n");
      const blob = new Blob([`\uFEFF${cabecalho}\n${corpo}`], {
        type: "text/csv;charset=utf-8;",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${codigoSelecionado}_empresa_${empresaIdSeguro}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  if (!podeVerRelatorios) {
    return (
      <section className="relatorios-panel relatorios-bloqueado">
        <h2>Acesso restrito</h2>
        <p>Seu perfil não tem permissão para visualizar os relatórios R01–R18.</p>
      </section>
    );
  }

  return (
    <section className="relatorios-panel">
      <header className="relatorios-header">
        <div>
          <h2>Catálogo de Relatórios (R01–R18)</h2>
          <p>
            Escopo isolado: <strong>Empresa #{empresaIdSeguro}</strong>
            {usuario?.papel ? ` • Perfil: ${usuario.papel}` : ""}
          </p>
        </div>

        <div className="relatorios-acoes">
          {isSuperAdmin ? (
            <label>
              Empresa (Gestor SaaS):{" "}
              <select
                value={empresaSelecionada}
                onChange={(e) => setEmpresaSelecionada(Number(e.target.value))}
              >
                {empresas.length > 0 ? (
                  empresas.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      #{emp.id} — {emp.nome}
                    </option>
                  ))
                ) : (
                  <option value={empresaIdSeguro}>Empresa #{empresaIdSeguro}</option>
                )}
              </select>
            </label>
          ) : (
            <span className="badge-empresa-fixa">
              Empresa vinculada: #{empresaIdSeguro}
            </span>
          )}

          {podeExportarRelatorios && (
            <>
              <button type="button" onClick={() => handleExportar("CSV")}>
                Exportar CSV
              </button>
              <button type="button" onClick={() => window.print()}>
                Imprimir / PDF
              </button>
            </>
          )}
        </div>
      </header>

      <div className="relatorios-filtros">
        <input
          type="text"
          placeholder="Buscar por código (R01) ou título..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />

        <select value={grupoFiltro} onChange={(e) => setGrupoFiltro(e.target.value)}>
          {grupos.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </div>

      <div className="relatorios-catalogo-grid">
        {catalogoFiltrado.map((item) => {
          const ativo = item.codigo === codigoSelecionado;
          return (
            <button
              key={item.codigo}
              type="button"
              onClick={() => setCodigoSelecionado(item.codigo)}
              className={ativo ? "ativo" : ""}
            >
              <strong>{item.codigo}</strong>
              <span>{item.titulo}</span>
              <small>{item.grupo}</small>
            </button>
          );
        })}
      </div>

      <div className="relatorios-resultado">
        <div className="relatorios-meta">
          <strong>{codigoSelecionado}</strong>
          <span>
            {linhas.length} de {linhas.length} linha(s)
          </span>
        </div>

        <div className="relatorios-tabela-wrap">
          <table>
            <thead>
              <tr>
                {colunas.map((col) => (
                  <th key={col}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {linhas.length === 0 ? (
                <tr>
                  <td colSpan={Math.max(colunas.length, 1)}>
                    Nenhum registro encontrado para a empresa #{empresaIdSeguro}.
                  </td>
                </tr>
              ) : (
                linhas.map((linha, idx) => (
                  <tr key={idx}>
                    {colunas.map((col) => (
                      <td key={col}>{linha[col] ?? "—"}</td>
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