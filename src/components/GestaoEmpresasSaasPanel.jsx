import React, { useMemo, useState } from "react";
import { PLANOS_EMPRESA } from "../auth/permissoes";
import { useSessao } from "../auth/SessaoContext";

function usarSessaoSegura() {
  try {
    return useSessao();
  } catch {
    return { isSuperAdmin: true, pode: () => true };
  }
}

export default function GestaoEmpresasSaasPanel({
  empresas = [],
  onCriarEmpresa,
  onAlterarPlano,
  onAlternarStatus,
}) {
  const { isSuperAdmin, pode } = usarSessaoSegura();

  const [nome, setNome] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [emailDiretor, setEmailDiretor] = useState("");
  const [planoCodigo, setPlanoCodigo] = useState("NIVEL_1");
  const [busca, setBusca] = useState("");

  const podeGerir = isSuperAdmin || pode("saas:empresas:criar");

  const empresasFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return empresas;
    return empresas.filter(
      (emp) =>
        String(emp.nome || "").toLowerCase().includes(termo) ||
        String(emp.cnpj || "").toLowerCase().includes(termo) ||
        String(emp.id || "").includes(termo)
    );
  }, [empresas, busca]);

  if (!podeGerir) {
    return (
      <section className="saas-panel saas-bloqueado">
        <h2>Acesso restrito</h2>
        <p>Apenas o gestor do software (Super Admin) pode cadastrar empresas ou alterar planos.</p>
      </section>
    );
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!nome.trim()) return;

    const plano = PLANOS_EMPRESA[planoCodigo] || PLANOS_EMPRESA.NIVEL_1;
    const novaEmpresa = {
      id: Date.now(),
      nome: nome.trim(),
      cnpj: cnpj.trim(),
      emailDiretor: emailDiretor.trim(),
      planoCodigo: plano.codigo,
      limiteVeiculos: plano.limiteVeiculos,
      status: "ATIVA",
      criadaEm: new Date().toISOString().slice(0, 10),
    };

    if (typeof onCriarEmpresa === "function") {
      onCriarEmpresa(novaEmpresa);
    }

    setNome("");
    setCnpj("");
    setEmailDiretor("");
    setPlanoCodigo("NIVEL_1");
  };

  return (
    <section className="saas-panel">
      <header className="saas-header">
        <div>
          <h2>Gestão SaaS — Empresas Clientes</h2>
          <p>Acesso exclusivo do gestor do software para cadastrar empresas e definir planos N1–N4.</p>
        </div>
        <input
          type="text"
          placeholder="Buscar por ID, nome ou CNPJ..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
      </header>

      <form className="saas-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Nome da empresa *"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="CNPJ / Identificação"
          value={cnpj}
          onChange={(e) => setCnpj(e.target.value)}
        />
        <input
          type="email"
          placeholder="E-mail do Diretor inicial"
          value={emailDiretor}
          onChange={(e) => setEmailDiretor(e.target.value)}
        />
        <select value={planoCodigo} onChange={(e) => setPlanoCodigo(e.target.value)}>
          {Object.values(PLANOS_EMPRESA).map((plano) => (
            <option key={plano.codigo} value={plano.codigo}>
              {plano.nome} (
              {plano.limiteVeiculos === null
                ? "Sem limite"
                : `Até ${plano.limiteVeiculos} veículos`}
              )
            </option>
          ))}
        </select>
        <button type="submit">Cadastrar Empresa</button>
      </form>

      <div className="saas-tabela-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Empresa</th>
              <th>Diretor</th>
              <th>Plano</th>
              <th>Limite</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {empresasFiltradas.length === 0 ? (
              <tr>
                <td colSpan={7}>Nenhuma empresa cadastrada ainda.</td>
              </tr>
            ) : (
              empresasFiltradas.map((emp) => {
                const planoAtual = emp.planoCodigo || "NIVEL_1";
                const limiteLabel =
                  emp.limiteVeiculos === null || planoAtual === "NIVEL_4"
                    ? "Ilimitado"
                    : `${emp.limiteVeiculos ?? PLANOS_EMPRESA[planoAtual]?.limiteVeiculos ?? 3} veículos`;
                return (
                  <tr key={emp.id}>
                    <td>#{emp.id}</td>
                    <td>{emp.nome}</td>
                    <td>{emp.emailDiretor || "—"}</td>
                    <td>
                      <select
                        value={planoAtual}
                        onChange={(e) => {
                          const novoPlano = e.target.value;
                          if (typeof onAlterarPlano === "function") {
                            onAlterarPlano(emp.id, novoPlano, PLANOS_EMPRESA[novoPlano]?.limiteVeiculos ?? null);
                          }
                        }}
                      >
                        {Object.values(PLANOS_EMPRESA).map((p) => (
                          <option key={p.codigo} value={p.codigo}>
                            {p.nome}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>{limiteLabel}</td>
                    <td>{emp.status || "ATIVA"}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => typeof onAlternarStatus === "function" && onAlternarStatus(emp.id)}
                      >
                        {emp.status === "SUSPENSA" ? "Reativar" : "Suspender"}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}