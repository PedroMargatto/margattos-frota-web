export const PAPEIS = {
  SUPER_ADMIN: "SUPER_ADMIN",
  DIRETOR: "DIRETOR",
  GERENTE: "GERENTE",
  EXECUTOR: "EXECUTOR",
};

export const PLANOS_EMPRESA = {
  NIVEL_1: { codigo: "NIVEL_1", nome: "Nível 1", limiteVeiculos: 3 },
  NIVEL_2: { codigo: "NIVEL_2", nome: "Nível 2", limiteVeiculos: 15 },
  NIVEL_3: { codigo: "NIVEL_3", nome: "Nível 3", limiteVeiculos: 100 },
  NIVEL_4: { codigo: "NIVEL_4", nome: "Nível 4", limiteVeiculos: null }, // sem limite
};

export const PERMISSOES = {
  SUPER_ADMIN: [
    "saas:empresas:criar",
    "saas:empresas:editar",
    "saas:planos:alterar",
    "saas:auditoria:ver",
  ],
  DIRETOR: [
    "empresa:usuarios:gerir",
    "frota:ver",
    "frota:criar",
    "frota:editar",
    "operacao:lancar",
    "relatorios:ver",
    "relatorios:exportar",
  ],
  GERENTE: [
    "frota:ver",
    "frota:criar",
    "frota:editar",
    "operacao:lancar",
    "relatorios:ver",
  ],
  EXECUTOR: [
    "frota:ver",
    "operacao:lancar",
  ],
};

export function podeExecutar(papel, permissao) {
  return (PERMISSOES[papel] || []).includes(permissao);
}

export function podeCadastrarVeiculo(planoCodigo, totalVeiculosAtivosEmpresa) {
  const plano = PLANOS_EMPRESA[planoCodigo] || PLANOS_EMPRESA.NIVEL_1;
  if (plano.limiteVeiculos === null) {
    return { permitido: true, limite: null, atual: totalVeiculosAtivosEmpresa };
  }
  const permitido = Number(totalVeiculosAtivosEmpresa) < plano.limiteVeiculos;
  return {
    permitido,
    limite: plano.limiteVeiculos,
    atual: Number(totalVeiculosAtivosEmpresa),
    motivo: permitido ? null : `Limite do ${plano.nome} (${plano.limiteVeiculos} veículos) atingido.`,
  };
}

export function resolverEmpresaEscopo(usuarioLogado, empresaSolicitadaId = null) {
  if (!usuarioLogado) return null;
  if (usuarioLogado.papel === PAPEIS.SUPER_ADMIN) {
    return empresaSolicitadaId ?? null;
  }
  // Usuários de empresa ficam sempre presos ao próprio empresaId
  return usuarioLogado.empresaId;
}