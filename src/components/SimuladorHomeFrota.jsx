import React, { useMemo, useState } from "react";

const SEGMENTOS = [
  {
    id: "transportadoras",
    rotulo: "Transportadoras",
    kmPadrao: "620",
    consumoPadrao: "2.4",
    precoPadrao: "6.19",
    pedagioPadrao: "210",
    destaque: "Controle de diesel por viagem, pedágio e margem por frete.",
  },
  {
    id: "corporativa",
    rotulo: "Frotas Corporativas",
    kmPadrao: "180",
    consumoPadrao: "11.5",
    precoPadrao: "6.05",
    pedagioPadrao: "38",
    destaque: "Acompanhamento de deslocamentos, checklists e alertas de revisão.",
  },
  {
    id: "logistica",
    rotulo: "Distribuição / Logística",
    kmPadrao: "340",
    consumoPadrao: "4.2",
    precoPadrao: "6.12",
    pedagioPadrao: "95",
    destaque: "Comparativo de custo por km, pneus, óleo e relatórios R01–R18.",
  },
  {
    id: "publico-contabil",
    rotulo: "Gestão Pública / Contábil",
    kmPadrao: "260",
    consumoPadrao: "8.0",
    precoPadrao: "5.98",
    pedagioPadrao: "45",
    destaque: "Rastreabilidade, prestação de contas e auditoria de abastecimentos.",
  },
];

export default function SimuladorHomeFrota({ onSolicitarAcesso }) {
  const [segmentoAtivo, setSegmentoAtivo] = useState(SEGMENTOS[0]);
  const [kmRota, setKmRota] = useState(SEGMENTOS[0].kmPadrao);
  const [consumo, setConsumo] = useState(SEGMENTOS[0].consumoPadrao);
  const [precoCombustivel, setPrecoCombustivel] = useState(SEGMENTOS[0].precoPadrao);
  const [pedagio, setPedagio] = useState(SEGMENTOS[0].pedagioPadrao);

  const selecionarSegmento = (seg) => {
    setSegmentoAtivo(seg);
    setKmRota(seg.kmPadrao);
    setConsumo(seg.consumoPadrao);
    setPrecoCombustivel(seg.precoPadrao);
    setPedagio(seg.pedagioPadrao);
  };

  const calculo = useMemo(() => {
    const km = Math.max(0, Number(kmRota) || 0);
    const media = Math.max(0.1, Number(consumo) || 0.1);
    const preco = Math.max(0, Number(precoCombustivel) || 0);
    const pedagioNum = Math.max(0, Number(pedagio) || 0);
    const litros = km / media;
    const custoCombustivel = litros * preco;
    const total = custoCombustivel + pedagioNum;
    const custoPorKm = km > 0 ? total / km : 0;
    return { litros, custoCombustivel, total, custoPorKm };
  }, [kmRota, consumo, precoCombustivel, pedagio]);

  const fmt = (valor) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(valor);

  return (
    <section className="panel" style={{ margin: "24px auto", maxWidth: 1120 }}>
      <div className="dash-card-header" style={{ marginBottom: 14, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h3 style={{ margin: 0 }}>Simulador rápido de viagem (sem login)</h3>
          <p className="muted" style={{ margin: "4px 0 0" }}>
            {segmentoAtivo.destaque}
          </p>
        </div>
        {typeof onSolicitarAcesso === "function" && (
          <button type="button" className="btn-outline-sm" onClick={onSolicitarAcesso}>
            Entrar no sistema
          </button>
        )}
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        {SEGMENTOS.map((seg) => {
          const ativo = seg.id === segmentoAtivo.id;
          return (
            <button
              key={seg.id}
              type="button"
              className={ativo ? "btn-primary" : "btn-secondary"}
              onClick={() => selecionarSegmento(seg)}
              style={{ padding: "8px 12px", fontSize: "0.88rem" }}
            >
              {seg.rotulo}
            </button>
          );
        })}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
          gap: 12,
        }}
      >
        <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
          Distância (km)
          <input
            type="number"
            min="0"
            value={kmRota}
            onChange={(e) => setKmRota(e.target.value)}
            style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }}
          />
        </label>

        <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
          Média (km/L)
          <input
            type="number"
            step="0.1"
            min="0.1"
            value={consumo}
            onChange={(e) => setConsumo(e.target.value)}
            style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }}
          />
        </label>

        <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
          Combustível (R$/L)
          <input
            type="number"
            step="0.01"
            min="0"
            value={precoCombustivel}
            onChange={(e) => setPrecoCombustivel(e.target.value)}
            style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }}
          />
        </label>

        <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
          Pedágio (R$)
          <input
            type="number"
            step="0.01"
            min="0"
            value={pedagio}
            onChange={(e) => setPedagio(e.target.value)}
            style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }}
          />
        </label>
      </div>

      <div className="metrics-grid" style={{ marginTop: 16 }}>
        <div className="metric-card">
          <h3>Litros estimados</h3>
          <div className="big-value">{calculo.litros.toFixed(1)} L</div>
        </div>
        <div className="metric-card">
          <h3>Combustível</h3>
          <div className="big-value">{fmt(calculo.custoCombustivel)}</div>
        </div>
        <div className="metric-card">
          <h3>Custo total</h3>
          <div className="big-value">{fmt(calculo.total)}</div>
        </div>
        <div className="metric-card">
          <h3>Custo / km</h3>
          <div className="big-value">{fmt(calculo.custoPorKm)}</div>
        </div>
      </div>
    </section>
  );
}