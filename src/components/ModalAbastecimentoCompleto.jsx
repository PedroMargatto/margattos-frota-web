import React, { useEffect, useState } from "react";

const ESTADO_INICIAL = {
  veiculoId: "",
  motoristaId: "",
  data: new Date().toISOString().slice(0, 10),
  postoOuTanque: "",
  combustivel: "DIESEL",
  odometro: "",
  volume: "",
  valorLitro: "",
  valorTotal: "",
  centroCusto: "",
  notaFiscal: "",
  tanqueCheio: true,
  observacao: "",
  anexoNome: "",
  anexoDataUrl: "",
};

export default function ModalAbastecimentoCompleto({
  aberto,
  veiculos = [],
  motoristas = [],
  registroInicial = null,
  onFechar,
  onSalvar,
}) {
  const [aba, setAba] = useState("lancamento");
  const [form, setForm] = useState(ESTADO_INICIAL);

  useEffect(() => {
    if (!aberto) return;
    setAba("lancamento");
    if (registroInicial) {
      setForm({
        ...ESTADO_INICIAL,
        ...registroInicial,
        veiculoId: String(registroInicial.veiculoId ?? ""),
        motoristaId: String(registroInicial.motoristaId ?? ""),
        combustivel: registroInicial.combustivel || registroInicial.tipo || "DIESEL",
        volume: String(registroInicial.volume ?? registroInicial.quantidade ?? ""),
        valorTotal: String(registroInicial.valorTotal ?? ""),
        tanqueCheio:
          registroInicial.tanqueCheio !== undefined
            ? Boolean(registroInicial.tanqueCheio)
            : true,
      });
    } else {
      setForm({
        ...ESTADO_INICIAL,
        veiculoId: veiculos[0] ? String(veiculos[0].id) : "",
        motoristaId: motoristas[0] ? String(motoristas[0].id) : "",
      });
    }
  }, [aberto, registroInicial, veiculos, motoristas]);

  if (!aberto) return null;

  const setCampo = (campo, valor) => {
    setForm((prev) => {
      const novo = { ...prev, [campo]: valor };
      if (campo === "volume" || campo === "valorLitro") {
        const vol = parseFloat(campo === "volume" ? valor : prev.volume);
        const unit = parseFloat(campo === "valorLitro" ? valor : prev.valorLitro);
        if (!Number.isNaN(vol) && !Number.isNaN(unit)) {
          novo.valorTotal = (vol * unit).toFixed(2);
        }
      }
      return novo;
    });
  };

  const handleAnexo = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        anexoNome: file.name,
        anexoDataUrl: String(reader.result || ""),
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const volumeNum = Number(form.volume || 0);
    const totalNum = Number(form.valorTotal || 0);
    onSalvar?.({
      ...form,
      veiculoId: Number(form.veiculoId || 0),
      motoristaId: form.motoristaId ? Number(form.motoristaId) : null,
      odometro: Number(form.odometro || 0),
      volume: volumeNum,
      quantidade: volumeNum, // compatibilidade com tabela/relatórios antigos
      tipo: form.combustivel, // compatibilidade
      valorLitro: Number(form.valorLitro || 0),
      valorTotal: totalNum,
      atualizadoEm: new Date().toISOString(),
    });
    onFechar?.();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Registro de Abastecimento"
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
          maxWidth: 740,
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
              {registroInicial ? "Editar Abastecimento" : "Novo Abastecimento"}
            </h2>
            <p style={{ margin: "4px 0 0", fontSize: "0.85rem", color: "#475569" }}>
              Controle de consumo, odômetro, centro de custo e comprovante.
            </p>
          </div>
          <button type="button" className="btn-secondary" onClick={onFechar}>
            Fechar
          </button>
        </div>

        <div style={{ display: "flex", gap: 8, borderBottom: "1px solid #e2e8f0", paddingBottom: 8 }}>
          {[
            { id: "lancamento", label: "Dados do Abastecimento" },
            { id: "fiscal", label: "Rateio & Comprovante" },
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

        {aba === "lancamento" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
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
              Motorista
              <select value={form.motoristaId} onChange={(e) => setCampo("motoristaId", e.target.value)}>
                <option value="">— Não informado —</option>
                {motoristas.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nome}
                  </option>
                ))}
              </select>
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Data *
              <input required type="date" value={form.data} onChange={(e) => setCampo("data", e.target.value)} />
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Posto / Tanque Próprio
              <input
                value={form.postoOuTanque}
                onChange={(e) => setCampo("postoOuTanque", e.target.value)}
                placeholder="Ex.: Posto do Trevo"
              />
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Combustível
              <select value={form.combustivel} onChange={(e) => setCampo("combustivel", e.target.value)}>
                <option value="DIESEL">Diesel</option>
                <option value="GASOLINA">Gasolina</option>
                <option value="ETANOL">Etanol</option>
                <option value="GNV">GNV</option>
                <option value="ELETRICA">Elétrica (kWh)</option>
              </select>
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Odômetro (KM)
              <input
                type="number"
                min="0"
                value={form.odometro}
                onChange={(e) => setCampo("odometro", e.target.value)}
                placeholder="Ex.: 99450"
              />
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Volume (L / kWh) *
              <input
                required
                type="number"
                step="0.01"
                min="0"
                value={form.volume}
                onChange={(e) => setCampo("volume", e.target.value)}
              />
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Valor por Litro (R$)
              <input
                type="number"
                step="0.001"
                min="0"
                value={form.valorLitro}
                onChange={(e) => setCampo("valorLitro", e.target.value)}
              />
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Valor Total (R$) *
              <input
                required
                type="number"
                step="0.01"
                min="0"
                value={form.valorTotal}
                onChange={(e) => setCampo("valorTotal", e.target.value)}
              />
            </label>

            <label style={{ display: "flex", alignItems: "center", gap: 8, paddingTop: 20, fontSize: "0.875rem" }}>
              <input
                type="checkbox"
                checked={form.tanqueCheio}
                onChange={(e) => setCampo("tanqueCheio", e.target.checked)}
              />
              Encheu o tanque? (Sim)
            </label>
          </div>
        )}

        {aba === "fiscal" && (
          <div style={{ display: "grid", gap: 12 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
              <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
                Centro de Custo
                <input
                  value={form.centroCusto}
                  onChange={(e) => setCampo("centroCusto", e.target.value)}
                  placeholder="Ex.: Entregas, Administrativo"
                />
              </label>

              <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
                Número da Nota Fiscal / Cupom
                <input
                  value={form.notaFiscal}
                  onChange={(e) => setCampo("notaFiscal", e.target.value)}
                  placeholder="Ex.: 3435"
                />
              </label>
            </div>

            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Observações
              <textarea
                rows={3}
                value={form.observacao}
                onChange={(e) => setCampo("observacao", e.target.value)}
                placeholder="Divergências, observações de rota..."
              />
            </label>

            <label style={{ display: "grid", gap: 6, fontSize: "0.875rem" }}>
              Anexar Comprovante / NF (Imagem ou PDF)
              <input type="file" accept="image/*,.pdf" onChange={handleAnexo} />
            </label>
            {form.anexoNome && (
              <p style={{ margin: 0, fontSize: "0.82rem", color: "#15803d" }}>
                Anexo carregado: <strong>{form.anexoNome}</strong>
              </p>
            )}
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, paddingTop: 8, borderTop: "1px solid #e2e8f0" }}>
          <button type="button" className="btn-secondary" onClick={onFechar}>
            Cancelar
          </button>
          <button type="submit" className="btn-primary">
            Salvar Abastecimento
          </button>
        </div>
      </form>
    </div>
  );
}