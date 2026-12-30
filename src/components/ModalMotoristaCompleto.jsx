import React, { useEffect, useState } from "react";

const CATEGORIAS_CNH = ["A", "B", "C", "D", "E", "AB", "AE"];

const ESTADO_INICIAL = {
  situacao: "Ativo",
  tipoVinculo: "Funcionário",
  nome: "",
  cpf: "",
  rg: "",
  telefone: "",
  telefoneAlternativo: "",
  email: "",
  endereco: "",
  estadoCivil: "",
  tipoSanguineo: "",
  cnh: "",
  modalidadeCnh: "D",
  validadeCnh: "2028-12-31",
  cnhAnexoNome: "",
  cnhAnexoDataUrl: "",
  perfis: ["Motorista"],
};

export default function ModalMotoristaCompleto({
  aberto,
  motoristaInicial = null,
  onFechar,
  onSalvar,
}) {
  const [aba, setAba] = useState("identificacao");
  const [form, setForm] = useState(ESTADO_INICIAL);

  useEffect(() => {
    if (!aberto) return;
    setAba("identificacao");
    setForm({
      ...ESTADO_INICIAL,
      ...(motoristaInicial || {}),
      perfis: Array.isArray(motoristaInicial?.perfis)
        ? motoristaInicial.perfis
        : ["Motorista"],
    });
  }, [aberto, motoristaInicial]);

  if (!aberto) return null;

  const setCampo = (campo, valor) => setForm((prev) => ({ ...prev, [campo]: valor }));

  const handleUploadCnh = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        cnhAnexoNome: file.name,
        cnhAnexoDataUrl: String(reader.result || ""),
      }));
    };
    reader.readAsDataURL(file);
  };

  const togglePerfil = (perfil) => {
    setForm((prev) => {
      const existe = prev.perfis.includes(perfil);
      return {
        ...prev,
        perfis: existe
          ? prev.perfis.filter((p) => p !== perfil)
          : [...prev.perfis, perfil],
      };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSalvar?.({
      ...form,
      nome: form.nome.trim(),
      cnh: form.cnh.trim(),
      ativo: form.situacao === "Ativo",
      atualizadoEm: new Date().toISOString(),
    });
    onFechar?.();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cadastro completo de motorista"
      onClick={onFechar}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15, 23, 42, 0.72)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        zIndex: 9999,
      }}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 760,
          maxHeight: "90vh",
          overflowY: "auto",
          background: "#fff",
          color: "#0f172a",
          borderRadius: 14,
          padding: 24,
          boxShadow: "0 20px 50px rgba(0,0,0,0.35)",
          display: "grid",
          gap: 16,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h2 style={{ margin: 0, fontSize: "1.2rem" }}>
              {motoristaInicial ? "Editar Motorista" : "Cadastrar Motorista"}
            </h2>
            <p style={{ margin: "4px 0 0", fontSize: "0.85rem", color: "#475569" }}>
              Dados pessoais, habilitação (CNH) com cópia digital e perfis operacionais.
            </p>
          </div>
          <button type="button" className="btn-secondary" onClick={onFechar}>
            Fechar
          </button>
        </div>

        <div style={{ display: "flex", gap: 8, borderBottom: "1px solid #e2e8f0", paddingBottom: 8 }}>
          {[
            { id: "identificacao", label: "Identificação & Contato" },
            { id: "cnh", label: "CNH & Cópia Digital" },
            { id: "perfis", label: "Perfis no Sistema" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setAba(item.id)}
              style={{
                padding: "8px 14px",
                borderRadius: 8,
                border: "1px solid",
                borderColor: aba === item.id ? "#1d4ed8" : "#cbd5e1",
                background: aba === item.id ? "#eff6ff" : "#fff",
                color: aba === item.id ? "#1d4ed8" : "#334155",
                fontWeight: aba === item.id ? 600 : 500,
                cursor: "pointer",
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        {aba === "identificacao" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 12 }}>
            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Nome Completo *
              <input required value={form.nome} onChange={(e) => setCampo("nome", e.target.value)} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Situação
              <select value={form.situacao} onChange={(e) => setCampo("situacao", e.target.value)}>
                <option value="Ativo">Ativo</option>
                <option value="Inativo">Inativo</option>
                <option value="Afastado">Afastado</option>
              </select>
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Vínculo
              <select value={form.tipoVinculo} onChange={(e) => setCampo("tipoVinculo", e.target.value)}>
                <option value="Funcionário">Funcionário</option>
                <option value="Motorista Terceiro">Motorista Terceiro</option>
                <option value="Agregado">Agregado</option>
              </select>
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              CPF
              <input value={form.cpf} onChange={(e) => setCampo("cpf", e.target.value)} placeholder="000.000.000-00" />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              RG
              <input value={form.rg} onChange={(e) => setCampo("rg", e.target.value)} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Telefone Principal
              <input value={form.telefone} onChange={(e) => setCampo("telefone", e.target.value)} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Telefone Alternativo
              <input value={form.telefoneAlternativo} onChange={(e) => setCampo("telefoneAlternativo", e.target.value)} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              E-mail
              <input type="email" value={form.email} onChange={(e) => setCampo("email", e.target.value)} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Tipo Sanguíneo
              <input value={form.tipoSanguineo} onChange={(e) => setCampo("tipoSanguineo", e.target.value)} placeholder="Ex.: O+" />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem", gridColumn: "1 / -1" }}>
              Endereço
              <input value={form.endereco} onChange={(e) => setCampo("endereco", e.target.value)} />
            </label>
          </div>
        )}

        {aba === "cnh" && (
          <div style={{ display: "grid", gap: 14 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
              <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
                Número da CNH *
                <input required value={form.cnh} onChange={(e) => setCampo("cnh", e.target.value)} />
              </label>
              <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
                Categoria
                <select value={form.modalidadeCnh} onChange={(e) => setCampo("modalidadeCnh", e.target.value)}>
                  {CATEGORIAS_CNH.map((cat) => (
                    <option key={cat} value={cat}>
                      Categoria {cat}
                    </option>
                  ))}
                </select>
              </label>
              <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
                Validade da CNH *
                <input required type="date" value={form.validadeCnh} onChange={(e) => setCampo("validadeCnh", e.target.value)} />
              </label>
            </div>

            <div style={{ padding: 14, borderRadius: 10, border: "1px dashed #94a3b8", background: "#f8fafc" }}>
              <label style={{ display: "grid", gap: 6, fontSize: "0.875rem", fontWeight: 600 }}>
                Cópia da Habilitação (CNH — imagem ou PDF)
                <input type="file" accept="image/*,.pdf" onChange={handleUploadCnh} />
              </label>
              {form.cnhAnexoNome && (
                <div style={{ marginTop: 10, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                  <span style={{ fontSize: "0.85rem", color: "#15803d" }}>
                    Arquivo anexado: <strong>{form.cnhAnexoNome}</strong>
                  </span>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setForm((prev) => ({ ...prev, cnhAnexoNome: "", cnhAnexoDataUrl: "" }))}
                  >
                    Remover
                  </button>
                </div>
              )}
              {form.cnhAnexoDataUrl && form.cnhAnexoDataUrl.startsWith("data:image/") && (
                <img
                  src={form.cnhAnexoDataUrl}
                  alt="Pré-visualização da CNH"
                  style={{ marginTop: 10, maxHeight: 180, borderRadius: 8, border: "1px solid #cbd5e1" }}
                />
              )}
            </div>
          </div>
        )}

        {aba === "perfis" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10 }}>
            {["Motorista", "Funcionário", "Motorista Terceiro", "Aprovador", "Mecânico", "Operador"].map((perfil) => (
              <label key={perfil} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.9rem" }}>
                <input
                  type="checkbox"
                  checked={form.perfis.includes(perfil)}
                  onChange={() => togglePerfil(perfil)}
                />
                {perfil}
              </label>
            ))}
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, paddingTop: 8, borderTop: "1px solid #e2e8f0" }}>
          <button type="button" className="btn-secondary" onClick={onFechar}>
            Cancelar
          </button>
          <button type="submit" className="btn-primary">
            Salvar Motorista
          </button>
        </div>
      </form>
    </div>
  );
}