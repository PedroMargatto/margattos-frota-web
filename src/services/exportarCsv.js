export function normalizarRelatorioResponse(payload, fallback = {}) {
  if (!payload || typeof payload !== "object") {
    return {
      codigo: fallback.codigo ?? null,
      titulo: fallback.titulo ?? "Relatório",
      empresaId: fallback.empresaId ?? null,
      geradoEm: fallback.geradoEm ?? new Date().toLocaleString("pt-BR"),
      colunas: Array.isArray(fallback.colunas) ? fallback.colunas : [],
      linhas: Array.isArray(fallback.linhas) ? fallback.linhas : [],
      metadados:
        fallback.metadados && typeof fallback.metadados === "object"
          ? fallback.metadados
          : {},
    };
  }

  const raiz =
    payload.dados && typeof payload.dados === "object"
      ? payload.dados
      : payload.data && typeof payload.data === "object"
        ? payload.data
        : payload;

  const linhasBrutas = Array.isArray(raiz.linhas)
    ? raiz.linhas
    : Array.isArray(raiz.itens)
      ? raiz.itens
      : Array.isArray(raiz.registros)
        ? raiz.registros
        : Array.isArray(fallback.linhas)
          ? fallback.linhas
          : [];

  const colunas =
    Array.isArray(raiz.colunas) && raiz.colunas.length > 0
      ? raiz.colunas
      : Array.isArray(fallback.colunas) && fallback.colunas.length > 0
        ? fallback.colunas
        : linhasBrutas.length > 0 && typeof linhasBrutas[0] === "object" && !Array.isArray(linhasBrutas[0])
          ? Object.keys(linhasBrutas[0])
          : ["Registro"];

  const linhas = linhasBrutas.map((linha) => {
    if (Array.isArray(linha)) {
      return colunas.map((_, idx) => linha[idx] ?? "");
    }
    if (linha && typeof linha === "object") {
      return colunas.map((col) => linha[col] ?? "");
    }
    return [linha ?? ""];
  });

  const metadados = {
    ...(fallback.metadados && typeof fallback.metadados === "object"
      ? fallback.metadados
      : {}),
    ...(raiz.metadados && typeof raiz.metadados === "object"
      ? raiz.metadados
      : {}),
  };

  return {
    codigo: raiz.codigo ?? payload.codigo ?? fallback.codigo ?? null,
    titulo: raiz.titulo ?? payload.titulo ?? fallback.titulo ?? "Relatório",
    empresaId:
      raiz.empresaId ??
      raiz.empresa_id ??
      payload.empresaId ??
      fallback.empresaId ??
      null,
    geradoEm:
      raiz.geradoEm ??
      raiz.gerado_em ??
      payload.geradoEm ??
      fallback.geradoEm ??
      new Date().toLocaleString("pt-BR"),
    colunas,
    linhas,
    metadados,
  };
}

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

  return normalizarRelatorioResponse(
    {
      codigo: item.codigo || codigo,
      titulo: item.titulo || `Relatório ${codigo}`,
      empresaId: empresaId ?? null,
      geradoEm: new Date().toLocaleString("pt-BR"),
      colunas,
      linhas,
    },
    { codigo, empresaId }
  );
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