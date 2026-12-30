import React, { useEffect, useState } from "react";

const ESTADO_INICIAL = {
  veiculoId: "",
  tipo: "Preventiva",
  situacao: "Planejada",
  descricao: "",
  oficina: "",
  controlePor: "km",
  dataPlanejada: "",
  odometroPlanejado: "",
  dataExecucao: new Date().toISOString().slice(0, 10),
  odometroExecucao: "",
  centroCusto: "Administrativo",
  natureza: "Corretiva externa",
  tipoDocumento: "Nota Fiscal",
  numeroDocumento: "",
  dataEmissaoDoc: "",
  servicos: [{ descricao: "", valor: "" }],
  valorPecas: "0",
};

export default function ModalManutencaoCompleto({
  aberto,
  veiculos = [],
  registroInicial = null,
  onFechar,
  onSalvar,
}) {
  const [aba, setAba] = useState("escopo");
  const [form, setForm] = useState(ESTADO_INICIAL);

  useEffect(() => {
    if (!aberto) return;
    setAba("escopo");
    if (registroInicial) {
      setForm({
        ...ESTADO_INICIAL,
        ...registroInicial,
        veiculoId: String(registroInicial.veiculoId ?? ""),
        servicos:
          Array.isArray(registroInicial.servicos) && registroInicial.servicos.length > 0
            ? registroInicial.servicos
            : [{ descricao: registroInicial.descricao || "", valor: String(registroInicial.valorMaoObra ?? "") }],
      });
    } else {
      setForm({
        ...ESTADO_INICIAL,
        veiculoId: veiculos[0] ? String(veiculos[0].id) : "",
      });
    }
  }, [aberto, registroInicial, veiculos]);

  if (!aberto) return null;

  const setCampo = (campo, valor) => setForm((prev) => ({ ...prev, [campo]: valor }));

  const atualizarServico = (idx, campo, valor) => {
    setForm((prev) => ({
      ...prev,
      servicos: prev.servicos.map((s, i) => (i === idx ? { ...s, [campo]: valor } : s)),
    }));
  };

  const adicionarServico = () => {
    setForm((prev) => ({
      ...prev,
      servicos: [...prev.servicos, { descricao: "", valor: "" }],
    }));
  };

  const removerServico = (idx) => {
    setForm((prev) => ({
      ...prev,
      servicos: prev.servicos.filter((_, i) => i !== idx),
    }));
  };

  const totalServicos = form.servicos.reduce((acc, s) => acc + (Number(s.valor) || 0), 0);
  const totalPecas = Number(form.valorPecas || 0);
  const totalGeral = totalServicos + totalPecas;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSalvar?.({
      ...form,
      veiculoId: Number(form.veiculoId || 0),
      data: form.dataExecucao || form.dataPlanejada || new Date().toISOString().slice(0, 10),
      categoria: form.tipo.toUpperCase(),
      valorMaoObra: totalServicos,
      valorTotal: totalGeral,
      atualizadoEm: new Date().toISOString(),
    });
    onFechar?.();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Registro de manutenção"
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
          maxWidth: 780,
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
              {registroInicial ? "Editar Manutenção" : "Nova Manutenção"}
            </h2>
            <p style={{ margin: "4px 0 0", fontSize: "0.85rem", color: "#475569" }}>
              Planejamento, execução, oficina, documento fiscal e mão de obra + peças.
            </p>
          </div>
          <button type="button" className="btn-secondary" onClick={onFechar}>
            Fechar
          </button>
        </div>

        <div style={{ display: "flex", gap: 8, borderBottom: "1px solid #e2e8f0", paddingBottom: 8 }}>
          {[
            { id: "escopo", label: "Escopo & Prazo" },
            { id: "financeiro", label: "Oficina & Financeiro" },
            { id: "itens", label: "Serviços & Peças" },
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

        {aba === "escopo" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 12 }}>
            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Veículo *
              <select required value={form.veiculoId} onChange={(e) => setCampo("veiculoId", e.target.value)}>
                {veiculos.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.placa} — {v.modelo}
                  </option>
                ))}
              </select>
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Tipo de Manutenção
              <select value={form.tipo} onChange={(e) => setCampo("tipo", e.target.value)}>
                <option value="Preventiva">Preventiva</option>
                <option value="Corretiva">Corretiva</option>
                <option value="Preditiva">Preditiva</option>
              </select>
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Situação
              <select value={form.situacao} onChange={(e) => setCampo("situacao", e.target.value)}>
                <option value="Planejada">Planejada</option>
                <option value="Em execução">Em execução</option>
                <option value="Concluída">Concluída</option>
              </select>
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Data Planejada
              <input type="date" value={form.dataPlanejada} onChange={(e) => setCampo("dataPlanejada", e.target.value)} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Odômetro Planejado (KM)
              <input type="number" value={form.odometroPlanejado} onChange={(e) => setCampo("odometroPlanejado", e.target.value)} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Data Execução
              <input type="date" value={form.dataExecucao} onChange={(e) => setCampo("dataExecucao", e.target.value)} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Odômetro Execução (KM)
              <input type="number" value={form.odometroExecucao} onChange={(e) => setCampo("odometroExecucao", e.target.value)} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem", gridColumn: "1 / -1" }}>
              Descrição *
              <textarea
                required
                rows={2}
                value={form.descricao}
                onChange={(e) => setCampo("descricao", e.target.value)}
                placeholder="Ex.: Troca de correia dentada"
              />
            </label>
          </div>
        )}

        {aba === "financeiro" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 12 }}>
            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Oficina / Fornecedor
              <input value={form.oficina} onChange={(e) => setCampo("oficina", e.target.value)} placeholder="Ex.: WM Cars" />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Centro de Custo
              <input value={form.centroCusto} onChange={(e) => setCampo("centroCusto", e.target.value)} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Natureza
              <input value={form.natureza} onChange={(e) => setCampo("natureza", e.target.value)} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Tipo de Documento
              <select value={form.tipoDocumento} onChange={(e) => setCampo("tipoDocumento", e.target.value)}>
                <option value="Nota Fiscal">Nota Fiscal</option>
                <option value="Ordem de Serviço">Ordem de Serviço</option>
                <option value="Recibo">Recibo</option>
              </select>
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Nº do Documento
              <input value={form.numeroDocumento} onChange={(e) => setCampo("numeroDocumento", e.target.value)} />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Data de Emissão
              <input type="date" value={form.dataEmissaoDoc} onChange={(e) => setCampo("dataEmissaoDoc", e.target.value)} />
            </label>
          </div>
        )}

        {aba === "itens" && (
          <div style={{ display: "grid", gap: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <strong>Serviços (Mão de Obra)</strong>
              <button type="button" className="btn-secondary" onClick={adicionarServico}>
                + Incluir serviço
              </button>
            </div>
            {form.servicos.map((s, idx) => (
              <div key={idx} style={{ display: "grid", gridTemplateColumns: "1fr 140px auto", gap: 8 }}>
                <input
                  placeholder="Descrição do serviço"
                  value={s.descricao}
                  onChange={(e) => atualizarServico(idx, "descricao", e.target.value)}
                />
                <input
                  type="number"
                  step="0.01"
                  placeholder="R$ Valor"
                  value={s.valor}
                  onChange={(e) => atualizarServico(idx, "valor", e.target.value)}
                />
                {form.servicos.length > 1 && (
                  <button type="button" className="btn-secondary" onClick={() => removerServico(idx)}>
                    Remover
                  </button>
                )}
              </div>
            ))}

            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem", maxWidth: 240 }}>
              Total Itens (Peças / Consumíveis) (R$)
              <input
                type="number"
                step="0.01"
                value={form.valorPecas}
                onChange={(e) => setCampo("valorPecas", e.target.value)}
              />
            </label>

            <div style={{ padding: 12, borderRadius: 8, background: "#f8fafc", border: "1px solid #e2e8f0" }}>
              <strong>Total Serviços:</strong> R$ {totalServicos.toFixed(2)} ·{" "}
              <strong>Total Peças:</strong> R$ {totalPecas.toFixed(2)} ·{" "}
              <strong>Total Geral:</strong> R$ {totalGeral.toFixed(2)}
            </div>
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, paddingTop: 8, borderTop: "1px solid #e2e8f0" }}>
          <button type="button" className="btn-secondary" onClick={onFechar}>
            Cancelar
          </button>
          <button type="submit" className="btn-primary">
            Salvar Manutenção
          </button>
        </div>
      </form>
    </div>
  );
}