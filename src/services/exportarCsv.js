// src/services/exportarCsv.js
export function exportarRelatorioCsv(codigoRelatorio, linhas = []) {
  if (!Array.isArray(linhas) || linhas.length === 0) return;

  const colunas = Object.keys(linhas[0]);
  const escapar = (valor) => {
    const texto = String(valor ?? "").replaceAll('"', '""');
    return `"${texto}"`;
  };

  const cabecalho = colunas.map(escapar).join(";");
  const corpo = linhas.map((linha) => colunas.map((col) => escapar(linha[col])).join(";"));
  const conteudo = "\uFEFF" + [cabecalho, ...corpo].join("\r\n");

  const blob = new Blob([conteudo], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `margattos-frota-${codigoRelatorio.toLowerCase()}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}