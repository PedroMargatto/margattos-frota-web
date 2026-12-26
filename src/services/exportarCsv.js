export function montarDadosRelatorio(codigo, dao, empresaId) {
  const catalogo =
    dao?.getCatalogoRelatorios?.() ||
    dao?.listarCatalogoRelatorios?.() ||
    [];

  const item = catalogo.find((r) => r.codigo === codigo) || {
    codigo,
    titulo: `Relatório ${codigo}`,
    colunas: ["Chave", "Valor"],
    linhas: [],
  };

  const colunas =
    Array.isArray(item.colunas) && item.colunas.length > 0
      ? item.colunas
      : ["Registro"];

  const linhas = Array.isArray(item.linhas)
    ? item.linhas.map((linha) => {
        if (Array.isArray(linha)) {
          return colunas.map((_, idx) => linha[idx] ?? "");
        }
        if (linha && typeof linha === "object") {
          return colunas.map((col) => linha[col] ?? "");
        }
        return [linha ?? ""];
      })
    : [];

  return {
    codigo: item.codigo || codigo,
    titulo: item.titulo || `Relatório ${codigo}`,
    empresaId: empresaId ?? null,
    geradoEm: new Date().toLocaleString("pt-BR"),
    colunas,
    linhas,
  };
}

export function exportarRelatorioCsv({
  codigo,
  titulo,
  colunas = [],
  linhas = [],
  empresaId,
}) {
  const escapar = (valor) => {
    const texto = String(valor ?? "").replaceAll('"', '""');
    return `"${texto}"`;
  };

  const cabecalho = colunas.map(escapar).join(";");
  const corpo = linhas
    .map((linha) => linha.map(escapar).join(";"))
    .join("\r\n");

  const conteudo = `\uFEFF${cabecalho}\r\n${corpo}`;
  const blob = new Blob([conteudo], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  const sufixoEmpresa = empresaId ? `_empresa_${empresaId}` : "";
  const slugTitulo = titulo
    ? `_${String(titulo)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_|_$/g, "")
        .slice(0, 32)}`
    : "";

  link.href = url;
  link.download = `relatorio_${codigo}${sufixoEmpresa}${slugTitulo}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}