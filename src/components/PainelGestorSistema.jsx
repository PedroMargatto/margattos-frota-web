import React, { useState } from "react";
import { gerarCodigoEmpresa, NIVEIS_ACESSO_EMPRESA } from "../auth/acessoRegras";

export default function PainelGestorSistema({
  empresas = [],
  onCadastrarEmpresa,
  onLigarNivelEmpresa,
  onEnviarAcessoEmail,
  onMigrarCodigoEmpresa,
}) {
  const [modalAberto, setModalAberto] = useState(false);
  const [nome, setNome] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [email, setEmail] = useState("");
  const [nivel, setNivel] = useState(1);

  const proximoCodigoPreview = gerarCodigoEmpresa(empresas);

  const submeter = (e) => {
    e.preventDefault();
    if (!nome.trim() || !email.trim()) return;
    const codigoId = gerarCodigoEmpresa(empresas);

    onCadastrarEmpresa?.({
      id: codigoId,
      codigoId,
      nome: nome.trim(),
      cnpj: cnpj.trim(),
      email: email.trim().toLowerCase(),
      nivel: Number(nivel),
      nivelAtivo: false,
      status: "ATIVA",
      convite: null,
    });

    setNome("");
    setCnpj("");
    setEmail("");
    setNivel(1);
    setModalAberto(false);
  };

  return (
    <section className="panel" style={{ marginBottom: 18 }}>
      <div className="dash-card-header">
        <div>
          <h2 style={{ margin: 0 }}>Gestor do Sistema — Empresas e Acessos</h2>
          <p className="muted">
            Cadastre a empresa (ID automático ex.: <strong>{proximoCodigoPreview}</strong>), ligue o nível 1, 2 ou 3 e envie o acesso para o e-mail cadastrado.
          </p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setModalAberto(true)}>
          Cadastrar Empresa
        </button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID / Empresa</th>
              <th>Empresa</th>
              <th>E-mail</th>
              <th>Nível</th>
              <th>Status Nível</th>
              <th>Convite</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {empresas.map((emp) => {
              const codigoAtual = String(emp.codigoId || emp.id);
              const idAntigoGigante = /^\d{10,}$/.test(codigoAtual);

              return (
                <tr key={codigoAtual}>
                  <td>
                    <strong>{codigoAtual}</strong>
                    {idAntigoGigante && onMigrarCodigoEmpresa && (
                      <div style={{ marginTop: 4 }}>
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={() => onMigrarCodigoEmpresa(emp.id)}
                        >
                          Gerar ID Curto
                        </button>
                      </div>
                    )}
                  </td>
                  <td><strong>{emp.nome}</strong></td>
                  <td>{emp.email}</td>
                  <td>Nível {emp.nivel} ({NIVEIS_ACESSO_EMPRESA[emp.nivel]?.limiteVeiculos ?? "—"} veíc.)</td>
                  <td>{emp.nivelAtivo ? "Ligado" : "Desligado"}</td>
                  <td>{emp.convite?.token ? `${emp.convite.statusEnvio} (${emp.convite.token})` : "Pendente"}</td>
                  <td>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      <select
                        value={emp.nivel}
                        onChange={(e) => onLigarNivelEmpresa?.(emp.id, Number(e.target.value), emp.nivelAtivo)}
                      >
                        <option value={1}>Nível 1</option>
                        <option value={2}>Nível 2</option>
                        <option value={3}>Nível 3</option>
                      </select>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => onLigarNivelEmpresa?.(emp.id, emp.nivel, !emp.nivelAtivo)}
                      >
                        {emp.nivelAtivo ? "Desligar Nível" : "Ligar Nível de Acesso"}
                      </button>
                      <button
                        type="button"
                        className="btn-primary"
                        disabled={!emp.nivelAtivo}
                        onClick={() => onEnviarAcessoEmail?.(emp)}
                      >
                        Enviar Acesso por E-mail
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {modalAberto && (
        <div role="dialog" aria-modal="true" className="modal-backdrop" onClick={() => setModalAberto(false)}>
          <form className="panel" style={{ maxWidth: 460, width: "100%" }} onSubmit={submeter} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>Cadastrar Empresa</h3>
            <p className="muted" style={{ marginTop: 0 }}>
              ID gerado automaticamente ao salvar: <strong>{proximoCodigoPreview}</strong>
            </p>
            <div style={{ display: "grid", gap: 10, marginBottom: 14 }}>
              <label>Nome da empresa<input required value={nome} onChange={(e) => setNome(e.target.value)} /></label>
              <label>CNPJ<input value={cnpj} onChange={(e) => setCnpj(e.target.value)} /></label>
              <label>E-mail da empresa<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
              <label>
                Nível de acesso
                <select value={nivel} onChange={(e) => setNivel(Number(e.target.value))}>
                  <option value={1}>Nível 1</option>
                  <option value={2}>Nível 2</option>
                  <option value={3}>Nível 3</option>
                </select>
              </label>
            </div>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button type="button" className="btn-secondary" onClick={() => setModalAberto(false)}>Cancelar</button>
              <button type="submit" className="btn-primary">Salvar Empresa</button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}