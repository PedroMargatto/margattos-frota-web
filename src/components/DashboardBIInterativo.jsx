import React, { useMemo, useState } from "react";

function normalizarData(valor) {
  if (!valor) return null;
  const texto = String(valor).trim();
  const matchIso = texto.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (matchIso) {
    return {
      iso: `${matchIso[1]}-${matchIso[2]}-${matchIso[3]}`,
      ano: matchIso[1],
      mes: matchIso[2],
      dia: matchIso[3],
    };
  }
  const matchBr = texto.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (matchBr) {
    return {
      iso: `${matchBr[3]}-${matchBr[2]}-${matchBr[1]}`,
      ano: matchBr[3],
      mes: matchBr[2],
      dia: matchBr[1],
    };
  }
  return null;
}

function formatarMoeda(valor, moeda = "BRL", taxaEur = 0.16) {
  const num = Number(valor || 0);
  if (moeda === "EUR") {
    return new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" }).format(num * taxaEur);
  }
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(num);
}

export default function DashboardBIInterativo({
  dadosFrota,
  empresaId = 10,
  empresaNome = "Margatto's Transportes (#10)",
  moeda = "BRL",
  taxaEur = 0.16,
  veiculoSelecionadoId = null,
  onSelecionarVeiculo,
  onVoltarOperacao,
}) {
  const [dataRef, setDataRef] = useState("");
  const [modoData, setModoData] = useState("dia"); // "dia" | "mes" | "ano"
  const [placaFiltro, setPlacaFiltro] = useState("Tudo");
  const [motoristaFiltro, setMotoristaFiltro] = useState("Tudo");

  const veiculos = useMemo(
    () => (dadosFrota?.veiculos || []).filter((v) => Number(v.empresaId) === Number(empresaId)),
    [dadosFrota, empresaId]
  );

  const motoristas = useMemo(
    () => (dadosFrota?.motoristas || []).filter((m) => Number(m.empresaId) === Number(empresaId)),
    [dadosFrota, empresaId]
  );

  const mapaVeiculos = useMemo(() => {
    const mapa = {};
    veiculos.forEach((v) => {
      mapa[Number(v.id)] = v;
    });
    return mapa;
  }, [veiculos]);

  const mapaMotoristas = useMemo(() => {
    const mapa = {};
    motoristas.forEach((m) => {
      mapa[Number(m.id)] = m;
    });
    return mapa;
  }, [motoristas]);

  const placaAtiva = useMemo(() => {
    if (placaFiltro !== "Tudo") return placaFiltro;
    if (veiculoSelecionadoId && mapaVeiculos[Number(veiculoSelecionadoId)]) {
      return mapaVeiculos[Number(veiculoSelecionadoId)].placa;
    }
    return "Tudo";
  }, [placaFiltro, veiculoSelecionadoId, mapaVeiculos]);

  const eventos = useMemo(() => {
    const lista = [];

    const pushEvento = (categoria, registro, campoData, valor) => {
      if (Number(registro.empresaId) !== Number(empresaId)) return;
      const v = mapaVeiculos[Number(registro.veiculoId)];
      const dt = normalizarData(registro[campoData]);
      lista.push({
        id: `${categoria}-${registro.id}`,
        categoria,
        veiculoId: Number(registro.veiculoId),
        placa: v?.placa || `VEIC-${registro.veiculoId}`,
        modelo: v?.modelo || "",
        motoristaId: registro.motoristaId ? Number(registro.motoristaId) : null,
        motoristaNome: registro.motoristaId
          ? mapaMotoristas[Number(registro.motoristaId)]?.nome || `Motorista #${registro.motoristaId}`
          : "Sem vínculo",
        dataIso: dt?.iso || "",
        ano: dt?.ano || "",
        mes: dt?.mes || "",
        dia: dt?.dia || "",
        valor: Number(valor || 0),
      });
    };

    (dadosFrota?.abastecimentos || []).forEach((r) => pushEvento("combustivel", r, "data", r.valorTotal));
    (dadosFrota?.trocasOleo || []).forEach((r) => pushEvento("manutencao", r, "dataTroca", r.valorTotal));
    (dadosFrota?.manutencoes || []).forEach((r) => pushEvento("manutencao", r, "data", r.valorTotal));
    (dadosFrota?.pneus || []).forEach((r) => pushEvento("manutencao", r, "data", r.valorTotal));
    (dadosFrota?.baterias || []).forEach((r) => pushEvento("manutencao", r, "data", r.valorTotal));
    (dadosFrota?.encargosVeiculo || []).forEach((r) => pushEvento("manutencao", r, "data", r.valorTotal));
    (dadosFrota?.multas || []).forEach((r) => pushEvento("manutencao", r, "data", r.valorTotal));

    return lista;
  }, [dadosFrota, empresaId, mapaVeiculos, mapaMotoristas]);

  const dataPartes = useMemo(() => normalizarData(dataRef), [dataRef]);

  const eventosFiltrados = useMemo(() => {
    return eventos.filter((ev) => {
      if (placaAtiva !== "Tudo" && ev.placa !== placaAtiva) return false;
      if (motoristaFiltro !== "Tudo" && ev.motoristaNome !== motoristaFiltro) return false;
      if (dataPartes) {
        if (modoData === "dia" && ev.dataIso !== dataPartes.iso) return false;
        if (modoData === "mes" && `${ev.ano}-${ev.mes}` !== `${dataPartes.ano}-${dataPartes.mes}`) return false;
        if (modoData === "ano" && ev.ano !== dataPartes.ano) return false;
      }
      return true;
    });
  }, [eventos, placaAtiva, motoristaFiltro, dataPartes, modoData]);

  const viagensFiltradas = useMemo(() => {
    return (dadosFrota?.solicitacoesViagem || []).filter((s) => {
      if (Number(s.empresaId) !== Number(empresaId)) return false;
      const v = mapaVeiculos[Number(s.veiculoId)];
      if (placaAtiva !== "Tudo" && v?.placa !== placaAtiva) return false;
      const m = mapaMotoristas[Number(s.motoristaId)];
      if (motoristaFiltro !== "Tudo" && m?.nome !== motoristaFiltro) return false;
      if (dataPartes) {
        const dt = normalizarData(s.dataSaida);
        if (!dt) return false;
        if (modoData === "dia" && dt.iso !== dataPartes.iso) return false;
        if (modoData === "mes" && `${dt.ano}-${dt.mes}` !== `${dataPartes.ano}-${dataPartes.mes}`) return false;
        if (modoData === "ano" && dt.ano !== dataPartes.ano) return false;
      }
      return true;
    });
  }, [dadosFrota, empresaId, mapaVeiculos, mapaMotoristas, placaAtiva, motoristaFiltro, dataPartes, modoData]);

  const resumo = useMemo(() => {
    let combustivel = 0;
    let manutencao = 0;
    const porPlaca = {};
    const porPeriodo = {};
    const porMotoristaViagens = {};

    veiculos.forEach((v) => {
      porPlaca[v.placa] = 0;
    });

    eventosFiltrados.forEach((ev) => {
      if (ev.categoria === "combustivel") combustivel += ev.valor;
      else manutencao += ev.valor;
      porPlaca[ev.placa] = (porPlaca[ev.placa] || 0) + ev.valor;
      const chavePeriodo = ev.dataIso ? `${ev.ano}-${ev.mes}` : "Sem data";
      porPeriodo[chavePeriodo] = (porPeriodo[chavePeriodo] || 0) + ev.valor;
    });

    viagensFiltradas.forEach((s) => {
      const nome = mapaMotoristas[Number(s.motoristaId)]?.nome || "Sem vínculo";
      const km =
        s.kmPercorridos != null
          ? Number(s.kmPercorridos)
          : s.kmRetorno != null
          ? Math.max(0, Number(s.kmRetorno) - Number(s.kmSaida || 0))
          : 0;
      if (!porMotoristaViagens[nome]) porMotoristaViagens[nome] = { viagens: 0, km: 0 };
      porMotoristaViagens[nome].viagens += 1;
      porMotoristaViagens[nome].km += km;
    });

    const total = combustivel + manutencao;
    const entradasPlaca = Object.entries(porPlaca).sort((a, b) => b[1] - a[1]);
    const maiorDespesa = entradasPlaca[0] || ["—", 0];
    const menorDespesa = entradasPlaca[entradasPlaca.length - 1] || ["—", 0];

    const entradasMotorista = Object.entries(porMotoristaViagens).sort((a, b) => b[1].km - a[1].km);
    const motoristaMaisRodou = entradasMotorista[0] || ["—", { viagens: 0, km: 0 }];
    const maisViagens = [...entradasMotorista].sort((a, b) => b[1].viagens - a[1].viagens)[0] || [
      "—",
      { viagens: 0, km: 0 },
    ];

    const veiculosOrdenadosKm = [...veiculos].sort((a, b) => Number(b.kmAtual || 0) - Number(a.kmAtual || 0));
    const veiculoMaisRodou = veiculosOrdenadosKm[0] || null;

    const pctCombustivel = total > 0 ? Math.round((combustivel / total) * 100) : 0;

    return {
      total,
      combustivel,
      manutencao,
      maiorDespesa,
      menorDespesa,
      motoristaMaisRodou,
      maisViagens,
      veiculoMaisRodou,
      pctCombustivel,
      porPeriodo: Object.entries(porPeriodo).sort((a, b) => a[0].localeCompare(b[0])),
    };
  }, [eventosFiltrados, viagensFiltradas, veiculos, mapaMotoristas]);

  const limparFiltros = () => {
    setDataRef("");
    setModoData("dia");
    setPlacaFiltro("Tudo");
    setMotoristaFiltro("Tudo");
    onSelecionarVeiculo?.(null);
  };

  const handlePlacaChange = (valor) => {
    setPlacaFiltro(valor);
    if (valor === "Tudo") {
      onSelecionarVeiculo?.(null);
      return;
    }
    const encontrado = veiculos.find((v) => v.placa === valor);
    if (encontrado) onSelecionarVeiculo?.(encontrado.id);
  };

  const maxPeriodo = useMemo(
    () => Math.max(1, ...resumo.porPeriodo.map(([, v]) => v)),
    [resumo.porPeriodo]
  );

  return (
    <section
      style={{
        background: "#0d1b2a",
        color: "#f8fafc",
        borderRadius: 16,
        padding: 20,
        border: "1px solid #1e293b",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 12,
          marginBottom: 16,
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: "1.25rem", letterSpacing: "0.02em" }}>
            GESTÃO DE FROTA — CUSTOS &amp; DESEMPENHO ({empresaNome})
          </h2>
          <p style={{ margin: "4px 0 0", color: "#94a3b8", fontSize: "0.9rem" }}>
            Data única ligada a ano, mês e dia — cruze com placa e motorista em tempo real.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button type="button" className="btn-secondary" onClick={limparFiltros}>
            Limpar Filtros
          </button>
          {onVoltarOperacao && (
            <button type="button" className="btn-primary" onClick={onVoltarOperacao}>
              Voltar para Operação
            </button>
          )}
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(230px, 280px) 1fr",
          gap: 16,
          alignItems: "start",
        }}
      >
        <aside
          style={{
            background: "#112236",
            borderRadius: 12,
            padding: 14,
            border: "1px solid #1e3a5f",
            display: "grid",
            gap: 14,
          }}
        >
          <div style={{ display: "grid", gap: 6 }}>
            <label htmlFor="bi-data-unica" style={{ fontSize: "0.85rem", fontWeight: 700, color: "#e2e8f0" }}>
              Data (Ano / Mês / Dia)
            </label>
            <div style={{ display: "flex", gap: 6 }}>
              <input
                id="bi-data-unica"
                type="date"
                value={dataRef}
                onChange={(e) => setDataRef(e.target.value)}
                style={{
                  flex: 1,
                  padding: "8px 10px",
                  borderRadius: 8,
                  border: "1px solid #334155",
                  background: "#0f172a",
                  color: "#f8fafc",
                }}
              />
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setDataRef("")}
                title="Mostrar todas as datas"
              >
                Tudo
              </button>
            </div>
            <div style={{ display: "flex", gap: 4, marginTop: 2 }}>
              {[
                { id: "dia", label: "Dia exato" },
                { id: "mes", label: "Mês" },
                { id: "ano", label: "Ano" },
              ].map((op) => (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => setModoData(op.id)}
                  style={{
                    flex: 1,
                    padding: "5px 6px",
                    borderRadius: 6,
                    fontSize: "0.78rem",
                    fontWeight: 600,
                    cursor: "pointer",
                    border: "1px solid #334155",
                    background: modoData === op.id ? "#2563eb" : "#0f172a",
                    color: "#f8fafc",
                  }}
                >
                  {op.label}
                </button>
              ))}
            </div>
          </div>

          <label style={{ display: "grid", gap: 6, fontSize: "0.85rem", fontWeight: 700, color: "#e2e8f0" }}>
            Placa / Veículo
            <select
              value={placaAtiva}
              onChange={(e) => handlePlacaChange(e.target.value)}
              style={{
                padding: "8px 10px",
                borderRadius: 8,
                border: "1px solid #334155",
                background: "#0f172a",
                color: "#f8fafc",
              }}
            >
              <option value="Tudo">Tudo</option>
              {veiculos.map((v) => (
                <option key={v.id} value={v.placa}>
                  {v.placa} — {v.modelo}
                </option>
              ))}
            </select>
          </label>

          <label style={{ display: "grid", gap: 6, fontSize: "0.85rem", fontWeight: 700, color: "#e2e8f0" }}>
            Motorista
            <select
              value={motoristaFiltro}
              onChange={(e) => setMotoristaFiltro(e.target.value)}
              style={{
                padding: "8px 10px",
                borderRadius: 8,
                border: "1px solid #334155",
                background: "#0f172a",
                color: "#f8fafc",
              }}
            >
              <option value="Tudo">Tudo</option>
              {motoristas.map((m) => (
                <option key={m.id} value={m.nome}>
                  {m.nome}
                </option>
              ))}
            </select>
          </label>
        </aside>

        <div style={{ display: "grid", gap: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))", gap: 10 }}>
            <div style={{ background: "#16263b", borderRadius: 12, padding: 14 }}>
              <div style={{ fontSize: "0.8rem", color: "#94a3b8" }}>Custos Total</div>
              <div style={{ fontSize: "1.3rem", fontWeight: 700, marginTop: 4 }}>
                {formatarMoeda(resumo.total, moeda, taxaEur)}
              </div>
            </div>
            <div style={{ background: "#16263b", borderRadius: 12, padding: 14 }}>
              <div style={{ fontSize: "0.8rem", color: "#94a3b8" }}>Combustível</div>
              <div style={{ fontSize: "1.3rem", fontWeight: 700, color: "#4ade80", marginTop: 4 }}>
                {formatarMoeda(resumo.combustivel, moeda, taxaEur)}
              </div>
            </div>
            <div style={{ background: "#16263b", borderRadius: 12, padding: 14 }}>
              <div style={{ fontSize: "0.8rem", color: "#94a3b8" }}>Manutenção</div>
              <div style={{ fontSize: "1.3rem", fontWeight: 700, color: "#60a5fa", marginTop: 4 }}>
                {formatarMoeda(resumo.manutencao, moeda, taxaEur)}
              </div>
            </div>
            <div style={{ background: "#16263b", borderRadius: 12, padding: 14 }}>
              <div style={{ fontSize: "0.8rem", color: "#94a3b8" }}>Maior Despesa</div>
              <div style={{ fontSize: "1.05rem", fontWeight: 700, color: "#fbbf24", marginTop: 4 }}>
                {resumo.maiorDespesa[0]} ({formatarMoeda(resumo.maiorDespesa[1], moeda, taxaEur)})
              </div>
            </div>
            <div style={{ background: "#16263b", borderRadius: 12, padding: 14 }}>
              <div style={{ fontSize: "0.8rem", color: "#94a3b8" }}>Menor Despesa</div>
              <div style={{ fontSize: "1.05rem", fontWeight: 700, color: "#93c5fd", marginTop: 4 }}>
                {resumo.menorDespesa[0]} ({formatarMoeda(resumo.menorDespesa[1], moeda, taxaEur)})
              </div>
            </div>
            <div style={{ background: "#16263b", borderRadius: 12, padding: 14 }}>
              <div style={{ fontSize: "0.8rem", color: "#94a3b8" }}>Motorista que Mais Rodou</div>
              <div style={{ fontSize: "1rem", fontWeight: 700, marginTop: 4 }}>
                {resumo.motoristaMaisRodou[0]} ({resumo.motoristaMaisRodou[1].km.toLocaleString("pt-BR")} km)
              </div>
            </div>
            <div style={{ background: "#16263b", borderRadius: 12, padding: 14 }}>
              <div style={{ fontSize: "0.8rem", color: "#94a3b8" }}>Mais Viagens</div>
              <div style={{ fontSize: "1rem", fontWeight: 700, marginTop: 4 }}>
                {resumo.maisViagens[0]} ({resumo.maisViagens[1].viagens})
              </div>
            </div>
            <div style={{ background: "#16263b", borderRadius: 12, padding: 14 }}>
              <div style={{ fontSize: "0.8rem", color: "#94a3b8" }}>Veículo que Mais Rodou</div>
              <div style={{ fontSize: "1rem", fontWeight: 700, marginTop: 4 }}>
                {resumo.veiculoMaisRodou
                  ? `${resumo.veiculoMaisRodou.placa} (${Number(resumo.veiculoMaisRodou.kmAtual || 0).toLocaleString("pt-BR")} km)`
                  : "—"}
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 12 }}>
            <div style={{ background: "#16263b", borderRadius: 12, padding: 16 }}>
              <h3 style={{ margin: "0 0 12px", fontSize: "0.98rem" }}>Custos por Mês / Ano</h3>
              {resumo.porPeriodo.length === 0 ? (
                <p style={{ color: "#94a3b8", margin: 0 }}>Sem lançamentos para o filtro atual.</p>
              ) : (
                <div style={{ display: "flex", alignItems: "flex-end", gap: 16, minHeight: 150, paddingTop: 12 }}>
                  {resumo.porPeriodo.map(([periodo, valor]) => {
                    const altura = Math.max(12, Math.round((valor / maxPeriodo) * 120));
                    return (
                      <div key={periodo} style={{ display: "grid", justifyItems: "center", gap: 6 }}>
                        <span style={{ fontSize: "0.78rem", color: "#e2e8f0" }}>
                          {formatarMoeda(valor, moeda, taxaEur)}
                        </span>
                        <div
                          style={{
                            width: 48,
                            height: altura,
                            borderRadius: "8px 8px 0 0",
                            background: "#ef4444",
                          }}
                        />
                        <span style={{ fontSize: "0.78rem", color: "#94a3b8" }}>{periodo}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div
              style={{
                background: "#16263b",
                borderRadius: 12,
                padding: 16,
                display: "grid",
                placeItems: "center",
                textAlign: "center",
              }}
            >
              <div>
                <div
                  style={{
                    width: 112,
                    height: 112,
                    borderRadius: "50%",
                    margin: "0 auto 10px",
                    display: "grid",
                    placeItems: "center",
                    background: `conic-gradient(#22c55e ${resumo.pctCombustivel}%, #2563eb 0)`,
                  }}
                >
                  <div
                    style={{
                      width: 84,
                      height: 84,
                      borderRadius: "50%",
                      background: "#16263b",
                      display: "grid",
                      placeItems: "center",
                      fontWeight: 700,
                      fontSize: "1.1rem",
                    }}
                  >
                    {resumo.pctCombustivel}%
                  </div>
                </div>
                <div style={{ fontSize: "0.85rem", color: "#cbd5e1" }}>Combustível vs. Manutenção</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}