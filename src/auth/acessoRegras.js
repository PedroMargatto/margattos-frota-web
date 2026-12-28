export const NIVEIS_ACESSO_EMPRESA = {
  1: { codigo: "NIVEL_1", nome: "Nível 1", limiteVeiculos: 3 },
  2: { codigo: "NIVEL_2", nome: "Nível 2", limiteVeiculos: 15 },
  3: { codigo: "NIVEL_3", nome: "Nível 3", limiteVeiculos: 100 },
};

export function podeVerRelatorios(papel) {
  return papel === "SUPER_ADMIN" || papel === "DIRETOR" || papel === "GERENTE";
}

export function podeGerenciarEquipe(papel) {
  return papel === "SUPER_ADMIN" || papel === "DIRETOR" || papel === "GERENTE";
}

export function podeAcessarGestaoSistema(papel) {
  return papel === "SUPER_ADMIN";
}

export function gerarCodigoEmpresa(empresasExistentes = [], ano = new Date().getFullYear()) {
  const sufixoAno = String(ano);
  let maiorSeq = 0;

  for (const emp of empresasExistentes) {
    const codigo = String(emp?.codigoId ?? emp?.id ?? "").trim();
    if (codigo.endsWith(sufixoAno) && codigo.length > 4) {
      const seq = Number(codigo.slice(0, -4));
      if (!Number.isNaN(seq) && seq > maiorSeq) {
        maiorSeq = seq;
      }
    }
  }

  const proximoSeq = String(maiorSeq + 1).padStart(2, "0");
  return `${proximoSeq}${sufixoAno}`;
}

export function buscarEmpresaPorCodigo(empresas = [], codigoDigitado = "") {
  const alvo = String(codigoDigitado || "").trim().toUpperCase();
  if (!alvo) return null;

  return (
    empresas.find(
      (emp) =>
        String(emp?.codigoId || "").trim().toUpperCase() === alvo ||
        String(emp?.id || "").trim().toUpperCase() === alvo
    ) || null
  );
}

export function validarAcessoEmpresa(empresa) {
  if (!empresa) return { ok: false, motivo: "Empresa não encontrada para o ID informado." };
  if (empresa.status === "SUSPENSA") {
    return { ok: false, motivo: "Empresa suspensa pelo Gestor do Sistema." };
  }
  if (!empresa.nivelAtivo || ![1, 2, 3].includes(Number(empresa.nivel))) {
    return {
      ok: false,
      motivo: "Nível de acesso (1, 2 ou 3) ainda não foi ligado para esta empresa.",
    };
  }
  return { ok: true, motivo: "" };
}

export async function enviarConviteAcessoEmpresa({ empresa, endpointEmail }) {
  const codigoId = empresa.codigoId || empresa.id;
  const token = `CONV-${codigoId}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  const payload = {
    empresaId: codigoId,
    codigoId,
    empresaNome: empresa.nome,
    emailDestino: empresa.email,
    nivel: empresa.nivel,
    token,
    criadoEm: new Date().toISOString(),
  };

  if (endpointEmail) {
    const resp = await fetch(endpointEmail, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!resp.ok) {
      throw new Error("Falha ao disparar e-mail no serviço configurado.");
    }
  }

  return { ...payload, statusEnvio: endpointEmail ? "ENVIADO" : "GERADO_LOCAL" };
}