import React, { useMemo, useState } from "react";
import { gerarCodigoEmpresa, NIVEIS_ACESSO_EMPRESA } from "../auth/acessoRegras";

const CHAVE_STORAGE_BACKUPS = "margattos_frota_backups_v1";

function normalizarListaContatos(empresa, usuarios = [], funcionarios = []) {
  const aliases = new Set(
    [
      empresa?.id,
      empresa?.codigoId,
      ...(Array.isArray(empresa?.idsAnteriores) ? empresa.idsAnteriores : []),
    ]
      .filter(Boolean)
      .map((v) => String(v).trim())
  );

  const contatos = [];
  const chaveVista = new Set();

  const adicionar = (item) => {
    const nome = String(item?.nome || "").trim();
    const email = String(item?.email || "").trim().toLowerCase();
    const telefone = String(item?.telefone || "").trim();
    const cargo = String(item?.cargo || item?.perfil || item?.papel || "").trim();
    if (!nome && !email && !telefone) return;
    const chave = `${nome}|${email}|${telefone}`;
    if (chaveVista.has(chave)) return;
    chaveVista.add(chave);
    contatos.push({ nome: nome || "Responsável", email, telefone, cargo });
  };

  if (Array.isArray(empresa?.responsaveis)) {
    empresa.responsaveis.forEach(adicionar);
  }

  if (empresa?.responsavelNome || empresa?.telefone || empresa?.email) {
    adicionar({
      nome: empresa.responsavelNome || empresa.nome,
      email: empresa.email,
      telefone: empresa.telefone,
      cargo: empresa.cargoResponsavel || "Responsável principal",
    });
  }

  (usuarios || []).forEach((u) => {
    if (aliases.has(String(u?.empresaId || "").trim())) {
      adicionar({
        nome: u.nome,
        email: u.email,
        telefone: u.telefone,
        cargo: u.perfil || "Usuário",
      });
    }
  });

  (funcionarios || []).forEach((f) => {
    if (aliases.has(String(f?.empresaId || "").trim())) {
      adicionar({
        nome: f.nome,
        email: f.email,
        telefone: f.telefone,
        cargo: f.papel || "Equipe",
      });
    }
  });

  return contatos;
}

export default function PainelGestorSistema({
  empresas = [],
  usuarios = [],
  funcionarios = [],
  backupsPorEmpresa = {},
  empresaAtivaId = "",
  onCadastrarEmpresa,
  onLigarNivelEmpresa,
  onPausarAcessoEmpresa,
  onFazerBackupEmpresa,
  onRestaurarBackupEmpresa,
  onExcluirBackupEmpresa,
  onImportarBackupJson,
  onExcluirEmpresa,
  onEnviarAcessoEmail,
  onMigrarCodigoEmpresa,
  onAcessarEmpresa,
  onAdicionarResponsavelEmpresa,
}) {
  const [buscaEmpresa, setBuscaEmpresa] = useState("");
  const [modalCadastroAberto, setModalCadastroAberto] = useState(false);
  const [nome, setNome] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [email, setEmail] = useState("");
  const [responsavelNome, setResponsavelNome] = useState("");
  const [cargoResponsavel, setCargoResponsavel] = useState("Diretor");
  const [telefone, setTelefone] = useState("");
  const [nivel, setNivel] = useState(1);

  const [empresaResponsavelModal, setEmpresaResponsavelModal] = useState(null);
  const [respNome, setRespNome] = useState("");
  const [respCargo, setRespCargo] = useState("Gerente");
  const [respEmail, setRespEmail] = useState("");
  const [respTelefone, setRespTelefone] = useState("");

  const [empresaBackupModal, setEmpresaBackupModal] = useState(null);
  const [backupsLocaisOverride, setBackupsLocaisOverride] = useState({});
  const [empresaExcluirModal, setEmpresaExcluirModal] = useState(null);
  const [textoConfirmacaoExclusao, setTextoConfirmacaoExclusao] = useState("");
  const [baixarBackupAntesExcluir, setBaixarBackupAntesExcluir] = useState(true);

  const proximoCodigoPreview = useMemo(() => gerarCodigoEmpresa(empresas), [empresas]);

  const empresasFiltradas = useMemo(() => {
    const termo = buscaEmpresa.trim().toLowerCase();
    if (!termo) return empresas;
    return empresas.filter((emp) => {
      const contatos = normalizarListaContatos(emp, usuarios, funcionarios);
      const textoContatos = contatos
        .map((c) => `${c.nome} ${c.email} ${c.telefone} ${c.cargo}`)
        .join(" ")
        .toLowerCase();
      return (
        String(emp.codigoId || emp.id || "").toLowerCase().includes(termo) ||
        String(emp.nome || "").toLowerCase().includes(termo) ||
        String(emp.email || "").toLowerCase().includes(termo) ||
        textoContatos.includes(termo)
      );
    });
  }, [empresas, usuarios, funcionarios, buscaEmpresa]);

  const submeterCadastro = (e) => {
    e.preventDefault();
    if (!nome.trim() || !email.trim()) return;

    const codigoId = gerarCodigoEmpresa(empresas);
    const emailLimpo = email.trim().toLowerCase();
    const nomeRespLimpo = responsavelNome.trim() || "Responsável Principal";
    const telLimpo = telefone.trim();
    const cargoLimpo = cargoResponsavel.trim() || "Diretor";

    onCadastrarEmpresa?.({
      id: codigoId,
      codigoId,
      idsAnteriores: [],
      nome: nome.trim(),
      cnpj: cnpj.trim(),
      email: emailLimpo,
      responsavelNome: nomeRespLimpo,
      cargoResponsavel: cargoLimpo,
      telefone: telLimpo,
      responsaveis: [
        {
          id: `resp-${Date.now()}`,
          nome: nomeRespLimpo,
          cargo: cargoLimpo,
          email: emailLimpo,
          telefone: telLimpo,
        },
      ],
      nivel: Number(nivel),
      nivelAtivo: false,
      status: "ATIVA",
      acessoPausado: false,
      convite: null,
    });

    setNome("");
    setCnpj("");
    setEmail("");
    setResponsavelNome("");
    setCargoResponsavel("Diretor");
    setTelefone("");
    setNivel(1);
    setModalCadastroAberto(false);
  };

  const abrirModalResponsavel = (emp) => {
    setEmpresaResponsavelModal(emp);
    setRespNome("");
    setRespCargo("Gerente");
    setRespEmail(emp?.email || "");
    setRespTelefone("");
  };

  const submeterResponsavel = (e) => {
    e.preventDefault();
    if (!empresaResponsavelModal || !respNome.trim()) return;
    onAdicionarResponsavelEmpresa?.(empresaResponsavelModal.id, {
      id: `resp-${Date.now()}`,
      nome: respNome.trim(),
      cargo: respCargo.trim() || "Responsável",
      email: respEmail.trim().toLowerCase(),
      telefone: respTelefone.trim(),
    });
    setEmpresaResponsavelModal(null);
  };

  const abrirModalExclusao = (emp) => {
    setEmpresaExcluirModal(emp);
    setTextoConfirmacaoExclusao("");
    setBaixarBackupAntesExcluir(true);
  };

  const confirmarExclusaoEmpresa = (e) => {
    e.preventDefault();
    if (!empresaExcluirModal) return;
    const codigoEsperado = String(empresaExcluirModal.codigoId || empresaExcluirModal.id || "").trim();
    if (textoConfirmacaoExclusao.trim() !== codigoEsperado) return;

    onExcluirEmpresa?.(empresaExcluirModal, { baixarBackup: baixarBackupAntesExcluir });
    setEmpresaExcluirModal(null);
    setTextoConfirmacaoExclusao("");
  };

  const lidarComArquivoJson = async (event) => {
    const ficheiro = event.target.files?.[0];
    if (!ficheiro) return;
    try {
      const conteudo = await ficheiro.text();
      const parsed = JSON.parse(conteudo);
      onImportarBackupJson?.(parsed, empresaBackupModal?.id || null);
    } catch {
      onImportarBackupJson?.(null, empresaBackupModal?.id || null);
    } finally {
      event.target.value = "";
    }
  };

  const obterListaBackupsEmpresa = (emp) => {
    if (!emp) return [];
    const chaves = [emp.id, emp.codigoId].filter(Boolean).map(String);
    for (const chave of chaves) {
      if (Object.prototype.hasOwnProperty.call(backupsLocaisOverride, chave)) {
        return backupsLocaisOverride[chave];
      }
      if (Array.isArray(backupsPorEmpresa[chave]) && backupsPorEmpresa[chave].length > 0) {
        return backupsPorEmpresa[chave];
      }
    }
    return [];
  };

  const excluirSnapshotLocal = (emp, snapIdsParaRemover) => {
    const idsSet = new Set(snapIdsParaRemover);
    const chaves = [emp?.id, emp?.codigoId].filter(Boolean).map(String);
    const chavePrincipal = chaves[0] || "";
    const baseLista = obterListaBackupsEmpresa(emp);
    const filtrada = baseLista.filter((snap) => !idsSet.has(snap.id));

    setBackupsLocaisOverride((prev) => {
      const next = { ...prev };
      chaves.forEach((k) => {
        next[k] = filtrada;
      });
      return next;
    });

    try {
      const raw = window.localStorage.getItem(CHAVE_STORAGE_BACKUPS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          chaves.forEach((k) => {
            if (Array.isArray(parsed[k])) {
              parsed[k] = parsed[k].filter((snap) => !idsSet.has(snap.id));
            }
          });
          window.localStorage.setItem(CHAVE_STORAGE_BACKUPS, JSON.stringify(parsed));
        }
      }
    } catch {
      // Ignora falhas de acesso ao localStorage
    }

    if (onExcluirBackupEmpresa && chavePrincipal) {
      snapIdsParaRemover.forEach((id) => onExcluirBackupEmpresa(chavePrincipal, id));
    }
  };

  const empresasAtivasCount = empresas.filter((e) => !e.acessoPausado && e.status !== "SUSPENSA").length;
  const empresasPausadasCount = empresas.filter((e) => Boolean(e.acessoPausado) || e.status === "PAUSADA").length;

  const backupsModal = useMemo(() => obterListaBackupsEmpresa(empresaBackupModal), [
    empresaBackupModal,
    backupsPorEmpresa,
    backupsLocaisOverride,
  ]);

  const manterApenasUltimoBackup = () => {
    if (!empresaBackupModal || backupsModal.length <= 1) return;
    const ordenados = [...backupsModal].sort(
      (a, b) => new Date(b.criadoEm || 0).getTime() - new Date(a.criadoEm || 0).getTime()
    );
    const idsAntigos = ordenados.slice(1).map((snap) => snap.id);
    excluirSnapshotLocal(empresaBackupModal, idsAntigos);
  };

  return (
    <section className="panel" style={{ marginBottom: 18 }}>
      <div className="dash-card-header">
        <div>
          <h2 style={{ margin: 0 }}>Gestor do Sistema — Empresas e Acessos</h2>
          <p className="muted">
            Próximo ID automático: <strong>{proximoCodigoPreview}</strong> · Empresas: <strong>{empresas.length}</strong> (
            {empresasAtivasCount} ativas · {empresasPausadasCount} pausadas)
          </p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setModalCadastroAberto(true)}>
          Cadastrar Empresa
        </button>
      </div>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14, alignItems: "center" }}>
        <input
          type="search"
          value={buscaEmpresa}
          onChange={(e) => setBuscaEmpresa(e.target.value)}
          placeholder="Buscar por ID (ex.: 012026), empresa, responsável, e-mail ou telefone..."
          style={{ flex: 1, minWidth: 260, padding: "9px 12px", borderRadius: 8, border: "1px solid var(--borda)" }}
        />
        {buscaEmpresa && (
          <button type="button" className="btn-secondary" onClick={() => setBuscaEmpresa("")}>
            Limpar busca
          </button>
        )}
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID / Empresa</th>
              <th>Empresa</th>
              <th>Responsáveis e Contato</th>
              <th>Nível</th>
              <th>Status Acesso</th>
              <th>Convite</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {empresasFiltradas.length === 0 ? (
              <tr>
                <td colSpan={7} className="muted" style={{ textAlign: "center", padding: 18 }}>
                  Nenhuma empresa encontrada para o filtro informado.
                </td>
              </tr>
            ) : (
              empresasFiltradas.map((emp) => {
                const codigoAtual = String(emp.codigoId || emp.id || "");
                const idAntigoGigante = /^\d{10,}$/.test(codigoAtual);
                const contatos = normalizarListaContatos(emp, usuarios, funcionarios);
                const ehAtiva = String(emp.id) === String(empresaAtivaId);
                const pausada = Boolean(emp.acessoPausado) || emp.status === "PAUSADA";
                const listaBackupsEmp = obterListaBackupsEmpresa(emp);
                const qtdBackups = listaBackupsEmp.length;

                return (
                  <tr key={codigoAtual || emp.nome}>
                    <td>
                      <strong>{codigoAtual || "—"}</strong>
                      {ehAtiva && (
                        <div style={{ marginTop: 4 }}>
                          <span className="status-pill" style={{ background: "#dbeafe", color: "#1d4ed8" }}>
                            Em uso
                          </span>
                        </div>
                      )}
                      {idAntigoGigante && onMigrarCodigoEmpresa && (
                        <div style={{ marginTop: 6 }}>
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

                    <td>
                      <strong>{emp.nome}</strong>
                      {emp.cnpj && <div className="muted" style={{ fontSize: "0.82rem" }}>CNPJ: {emp.cnpj}</div>}
                      <div className="muted" style={{ fontSize: "0.82rem" }}>{emp.email || "Sem e-mail"}</div>
                    </td>

                    <td>
                      {contatos.length === 0 ? (
                        <span className="muted">Sem responsável cadastrado</span>
                      ) : (
                        <div style={{ display: "grid", gap: 6 }}>
                          {contatos.map((c, idx) => (
                            <div key={`${c.email}-${idx}`} style={{ fontSize: "0.84rem", lineHeight: 1.35 }}>
                              <strong>{c.nome}</strong>
                              {c.cargo && <span className="muted"> · {c.cargo}</span>}
                              <div className="muted">
                                {c.email || "sem e-mail"}
                                {c.telefone ? ` · ${c.telefone}` : " · sem telefone"}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                      {onAdicionarResponsavelEmpresa && (
                        <button
                          type="button"
                          className="btn-outline-sm"
                          style={{ marginTop: 6 }}
                          onClick={() => abrirModalResponsavel(emp)}
                        >
                          + Responsável
                        </button>
                      )}
                    </td>

                    <td>
                      Nível {emp.nivel} ({NIVEIS_ACESSO_EMPRESA[emp.nivel]?.limiteVeiculos ?? "—"} veíc.)
                    </td>

                    <td>
                      {pausada ? (
                        <span className="status-pill" style={{ background: "#fef9c3", color: "#854d0e" }}>
                          Pausado
                        </span>
                      ) : emp.nivelAtivo ? (
                        <span className="status-pill" style={{ background: "#dcfce7", color: "#166534" }}>
                          Ligado
                        </span>
                      ) : (
                        <span className="status-pill" style={{ background: "#f1f5f9", color: "#475569" }}>
                          Desligado
                        </span>
                      )}
                    </td>

                    <td>
                      {emp.convite?.token
                        ? `${emp.convite.statusEnvio} (${emp.convite.token})`
                        : "Pendente"}
                    </td>

                    <td>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <button
                          type="button"
                          className="btn-primary"
                          disabled={pausada}
                          onClick={() => onAcessarEmpresa?.(emp)}
                        >
                          Acessar Empresa
                        </button>

                        <select
                          aria-label={`Nível da empresa ${emp.nome}`}
                          value={emp.nivel}
                          onChange={(e) =>
                            onLigarNivelEmpresa?.(emp.id, Number(e.target.value), emp.nivelAtivo)
                          }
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
                          className="btn-secondary"
                          disabled={!emp.nivelAtivo || pausada}
                          onClick={() => onEnviarAcessoEmail?.(emp)}
                        >
                          Enviar Acesso por E-mail
                        </button>

                        <button
                          type="button"
                          onClick={() => onPausarAcessoEmpresa?.(emp.id, !pausada)}
                          style={{
                            background: pausada ? "#16a34a" : "#eab308",
                            color: pausada ? "#ffffff" : "#111827",
                            border: "1px solid rgba(0,0,0,0.12)",
                            borderRadius: 8,
                            padding: "7px 11px",
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          {pausada ? "Reativar Acesso" : "Pausar Acesso"}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            onFazerBackupEmpresa?.(emp.id);
                            setEmpresaBackupModal(emp);
                          }}
                          style={{
                            background: "#111827",
                            color: "#ffffff",
                            border: "1px solid #030712",
                            borderRadius: 8,
                            padding: "7px 11px",
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          Fazer Backup{qtdBackups > 0 ? ` (${qtdBackups})` : ""}
                        </button>

                        <button
                          type="button"
                          onClick={() => abrirModalExclusao(emp)}
                          style={{
                            background: "#dc2626",
                            color: "#ffffff",
                            border: "1px solid #991b1b",
                            borderRadius: 8,
                            padding: "7px 11px",
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          Excluir Empresa
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {modalCadastroAberto && (
        <div
          role="dialog"
          aria-modal="true"
          className="modal-backdrop"
          onClick={() => setModalCadastroAberto(false)}
        >
          <form
            className="panel"
            style={{ maxWidth: 500, width: "100%" }}
            onSubmit={submeterCadastro}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ marginTop: 0 }}>Cadastrar Empresa</h3>
            <p className="muted" style={{ marginTop: 0 }}>
              ID gerado automaticamente ao salvar: <strong>{proximoCodigoPreview}</strong>
            </p>
            <div style={{ display: "grid", gap: 10, marginBottom: 14 }}>
              <label>
                Nome da empresa
                <input required value={nome} onChange={(e) => setNome(e.target.value)} />
              </label>
              <label>
                CNPJ
                <input value={cnpj} onChange={(e) => setCnpj(e.target.value)} />
              </label>
              <label>
                E-mail da empresa / contato
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </label>
              <label>
                Responsável principal
                <input
                  required
                  value={responsavelNome}
                  onChange={(e) => setResponsavelNome(e.target.value)}
                  placeholder="Ex.: João Silva"
                />
              </label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <label>
                  Cargo / Função
                  <input
                    value={cargoResponsavel}
                    onChange={(e) => setCargoResponsavel(e.target.value)}
                    placeholder="Diretor / Gerente"
                  />
                </label>
                <label>
                  Telefone de contato
                  <input
                    type="tel"
                    required
                    value={telefone}
                    onChange={(e) => setTelefone(e.target.value)}
                    placeholder="(34) 99999-9999"
                  />
                </label>
              </div>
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
              <button type="button" className="btn-secondary" onClick={() => setModalCadastroAberto(false)}>
                Cancelar
              </button>
              <button type="submit" className="btn-primary">
                Salvar Empresa
              </button>
            </div>
          </form>
        </div>
      )}

      {empresaResponsavelModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="modal-backdrop"
          onClick={() => setEmpresaResponsavelModal(null)}
        >
          <form
            className="panel"
            style={{ maxWidth: 460, width: "100%" }}
            onSubmit={submeterResponsavel}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ marginTop: 0 }}>
              Adicionar Responsável — {empresaResponsavelModal.nome}
            </h3>
            <div style={{ display: "grid", gap: 10, marginBottom: 14 }}>
              <label>
                Nome
                <input required value={respNome} onChange={(e) => setRespNome(e.target.value)} />
              </label>
              <label>
                Cargo / Função
                <input value={respCargo} onChange={(e) => setRespCargo(e.target.value)} />
              </label>
              <label>
                E-mail
                <input type="email" value={respEmail} onChange={(e) => setRespEmail(e.target.value)} />
              </label>
              <label>
                Telefone
                <input type="tel" value={respTelefone} onChange={(e) => setRespTelefone(e.target.value)} />
              </label>
            </div>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button type="button" className="btn-secondary" onClick={() => setEmpresaResponsavelModal(null)}>
                Cancelar
              </button>
              <button type="submit" className="btn-primary">
                Salvar Responsável
              </button>
            </div>
          </form>
        </div>
      )}

      {empresaBackupModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="modal-backdrop"
          onClick={() => setEmpresaBackupModal(null)}
        >
          <div
            className="panel"
            style={{ maxWidth: 660, width: "100%" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="dash-card-header">
              <div>
                <h3 style={{ margin: 0 }}>Backups e Restauro — {empresaBackupModal.nome}</h3>
                <p className="muted" style={{ margin: 0 }}>
                  ID: <strong>{empresaBackupModal.codigoId || empresaBackupModal.id}</strong> · Guarda o ficheiro `.json` fora do navegador para restaurar depois de meses.
                </p>
              </div>
              <button type="button" className="btn-secondary" onClick={() => setEmpresaBackupModal(null)}>
                Fechar
              </button>
            </div>

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
              <button
                type="button"
                className="btn-primary"
                onClick={() => onFazerBackupEmpresa?.(empresaBackupModal.id)}
              >
                Gerar Novo Backup (.json)
              </button>
              <label className="btn-secondary" style={{ cursor: "pointer", display: "inline-flex", alignItems: "center" }}>
                Importar / Restaurar .json
                <input type="file" accept="application/json,.json" onChange={lidarComArquivoJson} style={{ display: "none" }} />
              </label>
              {backupsModal.length > 1 && (
                <button
                  type="button"
                  onClick={manterApenasUltimoBackup}
                  style={{
                    background: "#dc2626",
                    color: "#ffffff",
                    border: "1px solid #991b1b",
                    borderRadius: 8,
                    padding: "8px 12px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Manter só o último
                </button>
              )}
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Data / Hora</th>
                    <th>Veículos</th>
                    <th>Lançamentos</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {backupsModal.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="muted" style={{ textAlign: "center", padding: 14 }}>
                        Nenhum snapshot registado ainda para esta empresa.
                      </td>
                    </tr>
                  ) : (
                    backupsModal.map((snap) => (
                      <tr key={snap.id}>
                        <td>{new Date(snap.criadoEm).toLocaleString("pt-PT")}</td>
                        <td>{snap.resumo?.veiculos ?? 0}</td>
                        <td>{snap.resumo?.lancamentos ?? 0}</td>
                        <td>
                          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                            <button
                              type="button"
                              className="btn-secondary"
                              onClick={() => {
                                onRestaurarBackupEmpresa?.(snap);
                                setEmpresaBackupModal(null);
                              }}
                            >
                              Restaurar
                            </button>
                            <button
                              type="button"
                              onClick={() => excluirSnapshotLocal(empresaBackupModal, [snap.id])}
                              style={{
                                background: "#dc2626",
                                color: "#ffffff",
                                border: "1px solid #991b1b",
                                borderRadius: 8,
                                padding: "6px 10px",
                                fontWeight: 600,
                                cursor: "pointer",
                              }}
                            >
                              Excluir
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {empresaExcluirModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="modal-backdrop"
          onClick={() => setEmpresaExcluirModal(null)}
        >
          <form
            className="panel"
            style={{ maxWidth: 480, width: "100%" }}
            onSubmit={confirmarExclusaoEmpresa}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ marginTop: 0, color: "#b91c1c" }}>Confirmar Exclusão de Empresa</h3>
            <p className="muted">
              Vai remover a empresa <strong>{empresaExcluirModal.nome}</strong> (ID{" "}
              <strong>{empresaExcluirModal.codigoId || empresaExcluirModal.id}</strong>) e os registos associados.
            </p>

            <label style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 14 }}>
              <input
                type="checkbox"
                checked={baixarBackupAntesExcluir}
                onChange={(e) => setBaixarBackupAntesExcluir(e.target.checked)}
              />
              <span>Baixar backup `.json` automaticamente antes de excluir</span>
            </label>

            <label style={{ display: "grid", gap: 6, marginBottom: 16 }}>
              <span>
                Digite <strong>{empresaExcluirModal.codigoId || empresaExcluirModal.id}</strong> para confirmar:
              </span>
              <input
                required
                value={textoConfirmacaoExclusao}
                onChange={(e) => setTextoConfirmacaoExclusao(e.target.value)}
                placeholder={String(empresaExcluirModal.codigoId || empresaExcluirModal.id)}
              />
            </label>

            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button type="button" className="btn-secondary" onClick={() => setEmpresaExcluirModal(null)}>
                Cancelar
              </button>
              <button
                type="submit"
                disabled={
                  textoConfirmacaoExclusao.trim() !==
                  String(empresaExcluirModal.codigoId || empresaExcluirModal.id || "").trim()
                }
                style={{
                  background: "#dc2626",
                  color: "#ffffff",
                  border: "1px solid #991b1b",
                  borderRadius: 8,
                  padding: "8px 14px",
                  fontWeight: 600,
                  cursor: "pointer",
                  opacity:
                    textoConfirmacaoExclusao.trim() !==
                    String(empresaExcluirModal.codigoId || empresaExcluirModal.id || "").trim()
                      ? 0.5
                      : 1,
                }}
              >
                Confirmar Exclusão
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}