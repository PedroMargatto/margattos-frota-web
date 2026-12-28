import React from "react";
import { useSessao } from "./SessaoContext";

export function RotaProtegida({ permissao, apenasSuperAdmin = false, children }) {
  const { usuario, isSuperAdmin, pode } = useSessao();

  if (!usuario) {
    return <div>Sessão não iniciada. Faça login para continuar.</div>;
  }

  if (apenasSuperAdmin && !isSuperAdmin) {
    return <div>Acesso restrito ao gestor do software.</div>;
  }

  if (permissao && !pode(permissao)) {
    return <div>Seu perfil não tem permissão para acessar este módulo.</div>;
  }

  return children;
}