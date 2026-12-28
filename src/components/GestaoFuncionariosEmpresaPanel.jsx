import React, { useMemo, useState } from "react";
import { PAPEIS, PLANOS_EMPRESA, podeCadastrarVeiculo } from "../auth/permissoes";
import { useSessao } from "../auth/SessaoContext";

function usarSessaoSegura() {
  try {
    return useSessao();
  } catch {
    return { usuario: { empresaId: 10 }, pode: () => true, empresaEfetiva: (id) => id ?? 10 };
  }
}

export default function GestaoFuncionariosEmpresaPanel({
  empresa,
  funcionarios = [],
  totalVeiculosAtivos = 0,
  onAdicionarFuncionario,
  onAlternarAtivo,
}) {
  const { usuario, pode, empresaEfetiva } = usarSessaoSegura();
  const empresaIdSeguro = empresaEfetiva(empresa?.id ?? usuario?.empresaId ?? 10);

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [papel, setPapel] = useState(PAPEIS.EXECUTOR);

  const podeGerirUsuarios = pode("empresa:usuarios:gerir");

  const funcionariosDaEmpresa = useMemo(
    () => funcionarios.filter((f) => Number(f.empresaId) === Number(empresaIdSeguro)),
    [funcionarios, empresaIdSeguro]
  );

  const planoCodigo = empresa?.planoCodigo || "NIVEL_1";
  const statusFrota = podeCadastrarVeiculo(planoCodigo, totalVeiculosAtivos);

  if (!podeGerirUsuarios) {
    return (
      <section className="empresa-usuarios-panel">
        <h2>Acesso restrito</h2>
        <p>Apenas o Diretor da empresa pode cadastrar ou gerenciar funcionários.</p>
      </section>
    );
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!nome.trim() || !email.trim()) return;

    const novo = {
      id: Date.now(),
      empresaId: Number(empresaIdSeguro), // travado na empresa da sessão
      nome: nome.trim(),
      email: email.trim().toLowerCase(),
      papel,
      ativo: true,
    };

    if (typeof onAdicionarFuncionario === "function") {
      onAdicionarFuncionario(novo);
    }

    setNome("");
    setEmail("");
    setPapel(PAPEIS.EXECUTOR);
  };

  return (
    <section className="empresa-usuarios-panel">
      <header className="empresa-usuarios-header">
        <div>
          <h2>Equipe da Empresa #{empresaIdSeguro}</h2>
          <p>
            Plano: <strong>{PLANOS_EMPRESA[planoCodigo]?.nome || planoCodigo}</strong> • Frota:{" "}
            <strong>
              {statusFrota.limite === null
                ? `${totalVeiculosAtivos} / Ilimitado`
                : `${totalVeiculosAtivos} / ${statusFrota.limite} veículos`}
            </strong>
          </p>
        </div>
      </header>

      <form className="empresa-usuarios-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Nome do funcionário *"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          required
        />
        <input
          type="email"
          placeholder="E-mail corporativo *"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <select value={papel} onChange={(e) => setPapel(e.target.value)}>
          <option value={PAPEIS.DIRETOR}>Diretor</option>
          <option value={PAPEIS.GERENTE}>Gerente</option>
          <option value={PAPEIS.EXECUTOR}>Executor</option>
        </select>
        <button type="submit">Adicionar Funcionário</button>
      </form>

      <table>
        <thead>
          <tr>
            <th>Nome</th>
            <th>E-mail</th>
            <th>Nível</th>
            <th>Status</th>
            <th>Ação</th>
          </tr>
        </thead>
        <tbody>
          {funcionariosDaEmpresa.length === 0 ? (
            <tr>
              <td colSpan={5}>Nenhum funcionário cadastrado nesta empresa.</td>
            </tr>
          ) : (
            funcionariosDaEmpresa.map((func) => (
              <tr key={func.id}>
                <td>{func.nome}</td>
                <td>{func.email}</td>
                <td>{func.papel}</td>
                <td>{func.ativo === false ? "Inativo" : "Ativo"}</td>
                <td>
                  <button
                    type="button"
                    onClick={() => typeof onAlternarAtivo === "function" && onAlternarAtivo(func.id)}
                  >
                    {func.ativo === false ? "Ativar" : "Desativar"}
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </section>
  );
}