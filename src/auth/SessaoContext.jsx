import React, { createContext, useContext, useMemo, useState } from "react";
import { PAPEIS, podeExecutar, resolverEmpresaEscopo } from "./permissoes";

const SessaoContext = createContext(null);

export function SessaoProvider({ usuarioInicial = null, children }) {
  const [usuario, setUsuario] = useState(usuarioInicial);

  const valor = useMemo(() => {
    const papel = usuario?.papel || null;
    const isSuperAdmin = papel === PAPEIS.SUPER_ADMIN;

    return {
      usuario,
      papel,
      isSuperAdmin,
      empresaFixaId: isSuperAdmin ? null : (usuario?.empresaId ?? null),
      entrar: (dadosUsuario) => setUsuario(dadosUsuario),
      sair: () => setUsuario(null),
      pode: (permissao) => podeExecutar(papel, permissao),
      empresaEfetiva: (empresaSolicitadaId = null) =>
        resolverEmpresaEscopo(usuario, empresaSolicitadaId),
    };
  }, [usuario]);

  return <SessaoContext.Provider value={valor}>{children}</SessaoContext.Provider>;
}

export function useSessao() {
  const ctx = useContext(SessaoContext);
  if (!ctx) {
    throw new Error("useSessao deve ser usado dentro de SessaoProvider.");
  }
  return ctx;
}