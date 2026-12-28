import React, { useMemo, useState } from "react";
import { PAPEIS, PLANOS_EMPRESA, podeCadastrarVeiculo } from "./permissoes";
import { useSessao } from "./SessaoContext";

const CHAVE_STORAGE = "margattos_frota_saas_v1";

export function carregarEstadoSaasInicial() {
  try {
    const bruto = localStorage.getItem(CHAVE_STORAGE);
    if (bruto) {
      const parsed = JSON.parse(bruto);
      if (parsed && Array.isArray(parsed.empresas)) {
        return parsed;
      }
    }
  } catch {
    // ignora erro de leitura
  }

  return {
    empresas: [
      {
        id: 10,
        nome: "Margatto Consultoria & Frota",
        cnpj: "",
        emailDiretor: "diretor@margatto.local",
        planoCodigo: "NIVEL_4",
        limiteVeiculos: null,
        status: "ATIVA",
        criadaEm: "2026-12-28",
      },
    ],
    funcionarios: [
      {
        id: 1,
        empresaId: 10,
        nome: "Diretor Padrão",
        email: "diretor@margatto.local",
        papel: PAPEIS.DIRETOR,
        ativo: true,
      },
    ],
  };
}

export function salvarEstadoSaas(estado) {
  try {
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(estado));
  } catch {
    // ignora erro de escrita
  }
}

export function SeletorSessaoDemo({ empresas = [], funcionarios = [] }) {
  const { usuario, entrar, sair } = useSessao();
  const [papelEscolha, setPapelEscolha] = useState(usuario?.papel || PAPEIS.SUPER_ADMIN);
  const [empresaEscolha, setEmpresaEscolha] = useState(
    usuario?.empresaId || empresas[0]?.id || 10
  );

  const aplicarSessao = () => {
    if (papelEscolha === PAPEIS.SUPER_ADMIN) {
      entrar({
        id: "super-admin",
        nome: "Gestor do Software",
        papel: PAPEIS.SUPER_ADMIN,
        empresaId: null,
      });
      return;
    }

    const empId = Number(empresaEscolha);
    const funcMatch = funcionarios.find(
      (f) => Number(f.empresaId) === empId && f.papel === papelEscolha && f.ativo !== false
    );

    entrar({
      id: funcMatch?.id || `user-${papelEscolha.toLowerCase()}`,
      nome: funcMatch?.nome || `Usuário ${papelEscolha}`,
      papel: papelEscolha,
      empresaId: empId,
    });
  };

  return (
    <div className="barra-sessao-saas">
      <span>
        Sessão ativa: <strong>{usuario?.papel || "SEM SESSÃO"}</strong>
        {usuario?.empresaId ? ` • Empresa #${usuario.empresaId}` : " • Escopo Global SaaS"}
      </span>

      <select value={papelEscolha} onChange={(e) => setPapelEscolha(e.target.value)}>
        <option value={PAPEIS.SUPER_ADMIN}>SUPER_ADMIN (Gestor)</option>
        <option value={PAPEIS.DIRETOR}>DIRETOR (Empresa)</option>
        <option value={PAPEIS.GERENTE}>GERENTE (Operação)</option>
        <option value={PAPEIS.EXECUTOR}>EXECUTOR (Campo)</option>
      </select>

      {papelEscolha !== PAPEIS.SUPER_ADMIN && (
        <select
          value={empresaEscolha}
          onChange={(e) => setEmpresaEscolha(Number(e.target.value))}
        >
          {empresas.map((emp) => (
            <option key={emp.id} value={emp.id}>
              #{emp.id} — {emp.nome}
            </option>
          ))}
        </select>
      )}

      <button type="button" onClick={aplicarSessao}>
        Trocar Perfil
      </button>
      {usuario && (
        <button type="button" onClick={sair}>
          Sair
        </button>
      )}
    </div>
  );
}

export function validarCadastroVeiculoDaEmpresa({
  empresa,
  veiculos = [],
  empresaId,
}) {
  const emp = empresa || { planoCodigo: "NIVEL_1", status: "ATIVA" };
  if (emp.status === "SUSPENSA") {
    return {
      permitido: false,
      motivo: "Empresa suspensa. Entre em contato com o gestor do software.",
    };
  }

  const ativosEmpresa = (veiculos || []).filter(
    (v) => Number(v.empresaId) === Number(empresaId) && v.status !== "BAIXADO"
  ).length;

  const planoCodigo = emp.planoCodigo || "NIVEL_1";
  const checagem = podeCadastrarVeiculo(planoCodigo, ativosEmpresa);
  const nomePlano = PLANOS_EMPRESA[planoCodigo]?.nome || planoCodigo;

  return {
    ...checagem,
    planoNome: nomePlano,
  };
}

export function useResumoPlanoEmpresa(empresas, veiculos, empresaId) {
  return useMemo(() => {
    const emp = empresas.find((e) => Number(e.id) === Number(empresaId)) || {
      id: empresaId,
      planoCodigo: "NIVEL_1",
      status: "ATIVA",
    };
    const validacao = validarCadastroVeiculoDaEmpresa({
      empresa: emp,
      veiculos,
      empresaId,
    });
    return { empresa: emp, ...validacao };
  }, [empresas, veiculos, empresaId]);
}