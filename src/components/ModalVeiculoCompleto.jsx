import React, { useEffect, useState } from "react";

const ABAS = ["principais", "documentos", "capacidade"];

const ESTADO_INICIAL = {
  situacao: "Garagem",
  numeracao: "",
  placa: "",
  classificacao: "",
  tipo: "Utilitário",
  implemento: "",
  marca: "",
  modelo: "",
  combustivel: "Flex",
  cor: "",
  anoFabricacao: "",
  anoModelo: "",
  renavam: "",
  chassi: "",
  motorizacao: "",
  diagramaPneus: "4 rodas (Passeio/Leve)",
  regime: "Próprio",
  valorLocacao: "",
  capacidadeValor: "",
  capacidadeUnidade: "kg",
  kmAtual: "0",
  revisaoPendente: false,
};

export default function ModalVeiculoCompleto({
  aberto,
  veiculoInicial = null,
  onFechar,
  onSalvar,
}) {
  const [aba, setAba] = useState("principais");
  const [form, setForm] = useState(ESTADO_INICIAL);
  const [erro, setErro] = useState("");

  useEffect(() => {
    if (!aberto) return;
    setAba("principais");
    setErro("");
    setForm({
      ...ESTADO_INICIAL,
      ...(veiculoInicial || {}),
      placa: (veiculoInicial?.placa || "").toUpperCase(),
      kmAtual: String(veiculoInicial?.kmAtual ?? "0"),
      valorLocacao:
        veiculoInicial?.valorLocacao !== undefined
          ? String(veiculoInicial.valorLocacao)
          : "",
      capacidadeValor:
        veiculoInicial?.capacidadeValor !== undefined
          ? String(veiculoInicial.capacidadeValor)
          : "",
    });
  }, [aberto, veiculoInicial]);

  if (!aberto) return null;

  const setCampo = (campo, valor) => {
    setForm((prev) => ({ ...prev, [campo]: valor }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const placaLimpa = form.placa.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
    const renavamLimpo = form.renavam.replace(/\D/g, "");

    if (placaLimpa.length < 7) {
      setErro("Informe uma placa válida (padrão antigo ou Mercosul).");
      setAba("principais");
      return;
    }

    if (renavamLimpo && renavamLimpo.length !== 11) {
      setErro("O RENAVAM deve conter exatamente 11 dígitos.");
      setAba("documentos");
      return;
    }

    const payload = {
      ...form,
      placa: placaLimpa,
      chassi: form.chassi.trim().toUpperCase(),
      renavam: renavamLimpo,
      kmAtual: Number(form.kmAtual) || 0,
      valorLocacao: form.valorLocacao === "" ? 0 : Number(form.valorLocacao),
      capacidade: form.capacidadeValor
        ? `${form.capacidadeValor} ${form.capacidadeUnidade}`
        : "",
      atualizadoEm: new Date().toISOString(),
    };

    onSalvar?.(payload);
    onFechar?.();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cadastro completo de veículo"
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
          background: "#ffffff",
          color: "#0f172a",
          borderRadius: 14,
          padding: 24,
          boxShadow: "0 20px 50px rgba(0, 0, 0, 0.35)",
          display: "grid",
          gap: 16,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: "1.25rem" }}>
              {veiculoInicial ? "Editar Veículo" : "Cadastrar Veículo"}
            </h2>
            <p style={{ margin: "4px 0 0", fontSize: "0.875rem", color: "#475569" }}>
              Ficha operacional, documentação e capacidade da frota.
            </p>
          </div>
          <button
            type="button"
            className="botao-ref"
            onClick={onFechar}
            style={{ height: 36, padding: "0 14px" }}
          >
            Fechar
          </button>
        </div>

        <div style={{ display: "flex", gap: 8, borderBottom: "1px solid #e2e8f0", paddingBottom: 8 }}>
          {ABAS.map((chave) => {
            const rotulo =
              chave === "principais"
                ? "Dados Principais"
                : chave === "documentos"
                ? "Documentação & Eixos"
                : "Capacidade & Custos";
            const ativa = aba === chave;
            return (
              <button
                key={chave}
                type="button"
                onClick={() => setAba(chave)}
                style={{
                  padding: "8px 14px",
                  borderRadius: 8,
                  border: "1px solid",
                  borderColor: ativa ? "#1d4ed8" : "#cbd5e1",
                  background: ativa ? "#eff6ff" : "#fff",
                  color: ativa ? "#1d4ed8" : "#334155",
                  fontWeight: ativa ? 600 : 500,
                  cursor: "pointer",
                }}
              >
                {rotulo}
              </button>
            );
          })}
        </div>

        {erro && (
          <div
            role="alert"
            style={{
              background: "#fef2f2",
              border: "1px solid #fecaca",
              color: "#991b1b",
              padding: "10px 12px",
              borderRadius: 8,
              fontSize: "0.875rem",
            }}
          >
            {erro}
          </div>
        )}

        {aba === "principais" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Situação
              <select value={form.situacao} onChange={(e) => setCampo("situacao", e.target.value)}>
                <option value="Garagem">Garagem</option>
                <option value="Em Uso">Em Uso</option>
                <option value="Em Manutenção">Em Manutenção</option>
                <option value="Inativo">Inativo</option>
              </select>
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Numeração / Prefixo
              <input value={form.numeracao} onChange={(e) => setCampo("numeracao", e.target.value)} placeholder="Ex.: 001" />
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Placa *
              <input
                required
                value={form.placa}
                onChange={(e) => setCampo("placa", e.target.value.toUpperCase())}
                placeholder="ABC1D23 ou ABC-1234"
                maxLength={8}
              />
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Classificação / Centro de Custo
              <input value={form.classificacao} onChange={(e) => setCampo("classificacao", e.target.value)} placeholder="Ex.: Dep. Administrativo" />
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Tipo
              <select value={form.tipo} onChange={(e) => setCampo("tipo", e.target.value)}>
                <option value="Carro">Carro</option>
                <option value="Utilitário">Utilitário</option>
                <option value="Caminhão">Caminhão</option>
                <option value="Moto">Moto</option>
              </select>
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Implemento
              <input value={form.implemento} onChange={(e) => setCampo("implemento", e.target.value)} placeholder="Baú, Munck, Carroceria..." />
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Marca
              <input value={form.marca} onChange={(e) => setCampo("marca", e.target.value)} placeholder="Chevrolet, VW, Fiat..." />
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Modelo e Versão *
              <input required value={form.modelo} onChange={(e) => setCampo("modelo", e.target.value)} placeholder="Ex.: Onix LT, Gol 1.0" />
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Combustível
              <select value={form.combustivel} onChange={(e) => setCampo("combustivel", e.target.value)}>
                <option value="Flex">Flex</option>
                <option value="Gasolina">Gasolina</option>
                <option value="Diesel">Diesel</option>
                <option value="Elétrico">Elétrico</option>
                <option value="Híbrido">Híbrido</option>
              </select>
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Cor
              <input value={form.cor} onChange={(e) => setCampo("cor", e.target.value)} placeholder="Branca, Prata..." />
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Ano Fabricação
              <input type="number" min="1950" max="2030" value={form.anoFabricacao} onChange={(e) => setCampo("anoFabricacao", e.target.value)} />
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Ano Modelo
              <input type="number" min="1950" max="2030" value={form.anoModelo} onChange={(e) => setCampo("anoModelo", e.target.value)} />
            </label>
          </div>
        )}

        {aba === "documentos" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              RENAVAM (11 dígitos)
              <input
                value={form.renavam}
                onChange={(e) => setCampo("renavam", e.target.value.replace(/\D/g, "").slice(0, 11))}
                placeholder="00000000000"
              />
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Chassi (VIN)
              <input
                value={form.chassi}
                onChange={(e) => setCampo("chassi", e.target.value.toUpperCase())}
                maxLength={17}
                placeholder="17 caracteres"
              />
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Motorização
              <input value={form.motorizacao} onChange={(e) => setCampo("motorizacao", e.target.value)} placeholder="Ex.: 1.4, 2.0 TDI" />
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Diagrama de Pneus
              <select value={form.diagramaPneus} onChange={(e) => setCampo("diagramaPneus", e.target.value)}>
                <option value="2 rodas (Moto)">2 rodas (Moto)</option>
                <option value="4 rodas (Passeio/Leve)">4 rodas (Passeio/Leve)</option>
                <option value="Toco (6 rodas)">Toco (6 rodas)</option>
                <option value="Truck (10 rodas)">Truck (10 rodas)</option>
                <option value="Carreta / Cavalo">Carreta / Cavalo</option>
              </select>
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              KM Atual
              <input type="number" min="0" value={form.kmAtual} onChange={(e) => setCampo("kmAtual", e.target.value)} />
            </label>

            <label style={{ display: "flex", alignItems: "center", gap: 8, paddingTop: 22, fontSize: "0.875rem" }}>
              <input
                type="checkbox"
                checked={form.revisaoPendente}
                onChange={(e) => setCampo("revisaoPendente", e.target.checked)}
              />
              Revisão pendente
            </label>
          </div>
        )}

        {aba === "capacidade" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Regime do Veículo
              <select value={form.regime} onChange={(e) => setCampo("regime", e.target.value)}>
                <option value="Próprio">Próprio</option>
                <option value="Locado">Locado</option>
                <option value="Comodato">Comodato</option>
              </select>
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Valor de Locação Mensal
              <input
                type="number"
                step="0.01"
                min="0"
                disabled={form.regime !== "Locado"}
                value={form.valorLocacao}
                onChange={(e) => setCampo("valorLocacao", e.target.value)}
                placeholder="0,00"
              />
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Capacidade (Valor)
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.capacidadeValor}
                onChange={(e) => setCampo("capacidadeValor", e.target.value)}
                placeholder="Ex.: 500, 1000, 5"
              />
            </label>

            <label style={{ display: "grid", gap: 4, fontSize: "0.875rem" }}>
              Unidade de Capacidade
              <select value={form.capacidadeUnidade} onChange={(e) => setCampo("capacidadeUnidade", e.target.value)}>
                <option value="kg">kg</option>
                <option value="L">litros (L)</option>
                <option value="lugares">lugares</option>
                <option value="m³">m³</option>
              </select>
            </label>
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, paddingTop: 8, borderTop: "1px solid #e2e8f0" }}>
          <button type="button" className="botao-ref" onClick={onFechar} style={{ padding: "10px 16px" }}>
            Cancelar
          </button>
          <button type="submit" className="botao-ref botao-ref--primario" style={{ padding: "10px 18px" }}>
            Salvar Veículo
          </button>
        </div>
      </form>
    </div>
  );
}