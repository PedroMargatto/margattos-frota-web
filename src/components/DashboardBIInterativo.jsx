import React, { useMemo, useState } from "react";

function formatarMoeda(valor, moeda = "BRL", taxaEur = 0.16) {
  const num = Number(valor || 0);
  if (moeda === "EUR") {
    return new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" }).format(num * taxaEur);
  }
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(num);
}

function extrairAnoMesDia(dataStr) {
  if (!dataStr || typeof dataStr !== "string") return { ano: "", mes: "", dia: "" };
  const partes = dataStr.slice(0, 10).split("-");
  return {
    ano: partes[0] || "",
    mes: partes[1] || "",
    dia: partes[2] || "",
  };
}

export default function DashboardBIInterativo({
  dadosFrota,
  empresaId,
  empresaNome,
  moeda = "BRL",
  taxaEur = 0.16,
  veiculoSelecionadoId,
  onSelecionarVeiculo,
  onVoltarOperacao,
}) {
  const [anoFiltro, setAnoFiltro] = useState("TODOS");
  const [mesFiltro, setMesFiltro] = useState("TODOS");
  const [diaFiltro, setDiaFiltro] = useState("TODOS");
  const [motoristaFiltro, setMotoristaFiltro] = useState("TODOS");

  const veiculos = useMemo(
    () => (dadosFrota?.veiculos || []).filter((v) => Number(v.empresaId) === Number(empresaId)),
    [dadosFrota, empresaId]
  );

  const motoristas = useMemo(
    () => (dadosFrota?.motoristas || []).filter((m) => Number(m.empresaId) === Number(empresaId)),
    [dadosFrota, empresaId]
  );

  const solicitacoesBase = useMemo(
    () => (dadosFrota?.solicitacoesViagem || []).filter((s) => Number(s.empresaId) === Number(empresaId)),
    [dadosFrota, empresaId]
  );

  const eventosCustos = useMemo(() => {
    const lista = [];
    const pushItem = (categoria, item, valorKey = "valorTotal") => {
      const { ano, mes, dia } = extrairAnoMesDia(item.data || item.vencimento);
      lista.push({
        id: `${categoria}-${item.id}`,
        categoria,
        veiculoId: Number(item.veiculoId),
        motoristaId: item.motoristaId ? Number(item.motoristaId) : null,
        data: item.data || item.vencimento || "",
        ano,
        mes,
        dia,
        valor: Number(item[valorKey] || 0),
      });
    };

    (dadosFrota?.abastecimentos || [])
      .filter((i) => Number(i.empresaId) === Number(empresaId))
      .forEach((i) => pushItem("Combustível", i));

    (dadosFrota?.manutencoes || [])
      .filter((i) => Number(i.empresaId) === Number(empresaId))
      .forEach((i) => pushItem("Manutenção", i));

    (dadosFrota?.pneus || [])
      .filter((i) => Number(i.empresaId) === Number(empresaId))
      .forEach((i) => pushItem("Pneus", i));

    (dadosFrota?.baterias || [])
      .filter((i) => Number(i.empresaId) === Number(empresaId))
      .forEach((i) => pushItem("Baterias", i));

    (dadosFrota?.encargosVeiculo || [])
      .filter((i) => Number(i.empresaId) === Number(empresaId))
      .forEach((i) => pushItem(i.tipo || "Encargos", i));

    return lista;
  }, [dadosFrota, empresaId]);

  const opcoesPeriodo = useMemo(() => {
    const anos = new Set();
    const meses = new Set();
    const dias = new Set();
    eventosCustos.forEach((e) => {
      if (e.ano) anos.add(e.ano);
      if (e.mes) meses.add(e.mes);
      if (e.dia) dias.add(e.dia);
    });
    solicitacoesBase.forEach((s) => {
      const p = extrairAnoMesDia(s.dataSaida || s.dataDevolucao);
      if (p.ano) anos.add(p.ano);
      if (p.mes) meses.add(p.mes);
      if (p.dia) dias.add(p.dia);
    });
    return {
      anos: Array.from(anos).sort(),
      meses: Array.from(meses).sort(),
      dias: Array.from(dias).sort(),
    };
  }, [eventosCustos, solicitacoesBase]);

  const placaAtiva = veiculoSelecionadoId ? Number(veiculoSelecionadoId) : null;

  const custosFiltrados = useMemo(() => {
    return eventosCustos.filter((e) => {
      if (anoFiltro !== "TODOS" && e.ano !== anoFiltro) return false;
      if (mesFiltro !== "TODOS" && e.mes !== mesFiltro) return false;
      if (diaFiltro !== "TODOS" && e.dia !== diaFiltro) return false;
      if (placaAtiva && e.veiculoId !== placaAtiva) return false;
      if (motoristaFiltro !== "TODOS" && e.motoristaId !== Number(motoristaFiltro)) return false;
      return true;
    });
  }, [eventosCustos, anoFiltro, mesFiltro, diaFiltro, placaAtiva, motoristaFiltro]);

  const viagensFiltradas = useMemo(() => {
    return solicitacoesBase.filter((s) => {
      const p = extrairAnoMesDia(s.dataSaida || s.dataDevolucao);
      if (anoFiltro !== "TODOS" && p.ano !== anoFiltro) return false;
      if (mesFiltro !== "TODOS" && p.mes !== mesFiltro) return false;
      if (diaFiltro !== "TODOS" && p.dia !== diaFiltro) return false;
      if (placaAtiva && Number(s.veiculoId) !== placaAtiva) return false;
      if (motoristaFiltro !== "TODOS" && Number(s.motoristaId) !== Number(motoristaFiltro)) return false;
      return true;
    });
  }, [solicitacoesBase, anoFiltro, mesFiltro, diaFiltro, placaAtiva, motoristaFiltro]);

  const resumo = useMemo(() => {
    const somaCat = (nome) =>
      custosFiltrados.filter((c) => c.categoria === nome).reduce((acc, c) => acc + c.valor, 0);

    const combustivel = somaCat("Combustível");
    const manutencao = somaCat("Manutenção");
    const pneus = somaCat("Pneus");
    const baterias = somaCat("Baterias");
    const encargos = custosFiltrados
      .filter((c) => !["Combustível", "Manutenção", "Pneus", "Baterias"].includes(c.categoria))
      .reduce((acc, c) => acc + c.valor, 0);
    const total = combustivel + manutencao + pneus + baterias + encargos;

    // Série temporal: por dia se mês/dia selecionado, senão por mês
    const mapaTempo = new Map();
    custosFiltrados.forEach((c) => {
      const chave = mesFiltro !== "TODOS" ? `${c.dia || "--"}/${c.mes || "--"}` : `${c.mes || "--"}/${c.ano || ""}`;
      mapaTempo.set(chave, (mapaTempo.get(chave) || 0) + c.valor);
    });
    const serieTempo = Array.from(mapaTempo.entries()).map(([label, valor]) => ({ label, valor }));
    const maxTempo = Math.max(...serieTempo.map((s) => s.valor), 1);

    // Gasto e KM por veículo
    const porVeiculo = veiculos.map((v) => {
      const gasto = custosFiltrados
        .filter((c) => c.veiculoId === Number(v.id))
        .reduce((acc, c) => acc + c.valor, 0);
      const viagensV = viagensFiltradas.filter((s) => Number(s.veiculoId) === Number(v.id));
      const kmViagens = viagensV.reduce((acc, s) => {
        if (s.kmPercorridos != null) return acc + Number(s.kmPercorridos);
        if (s.kmRetorno != null && s.kmSaida != null) return acc + Math.max(0, Number(s.kmRetorno) - Number(s.kmSaida));
        return acc;
      }, 0);
      const kmRodado = kmViagens > 0 ? kmViagens : Number(v.kmAtual || 0);
      return { id: v.id, placa: v.placa, modelo: v.modelo, gasto, viagens: viagensV.length, kmRodado };
    });

    const ordenadoGasto = [...porVeiculo].sort((a, b) => b.gasto - a.gasto);
    const maiorDespesa = ordenadoGasto[0] || null;
    const menorDespesa =
      ordenadoGasto.length > 0 ? ordenadoGasto[ordenadoGasto.length - 1] : null;
    const maisRodouVeiculo = [...porVeiculo].sort((a, b) => b.kmRodado - a.kmRodado)[0] || null;
    const maxGastoVeiculo = Math.max(...porVeiculo.map((v) => v.gasto), 1);

    // Desempenho por motorista
    const porMotorista = motoristas.map((m) => {
      const viagensM = viagensFiltradas.filter((s) => Number(s.motoristaId) === Number(m.id));
      const km = viagensM.reduce((acc, s) => {
        if (s.kmPercorridos != null) return acc + Number(s.kmPercorridos);
        if (s.kmRetorno != null && s.kmSaida != null) return acc + Math.max(0, Number(s.kmRetorno) - Number(s.kmSaida));
        return acc;
      }, 0);
      return { id: m.id, nome: m.nome, viagens: viagensM.length, km };
    });
    const quemRodouMais = [...porMotorista].sort((a, b) => b.km - a.km)[0] || null;
    const quemFezMaisViagens = [...porMotorista].sort((a, b) => b.viagens - a.viagens)[0] || null;
    const maxKmMotorista = Math.max(...porMotorista.map((m) => m.km), 1);

    const pctComb = total > 0 ? Math.round((combustivel / total) * 100) : 0;

    return {
      total,
      combustivel,
      manutencao,
      pneus,
      baterias,
      encargos,
      pctComb,
      serieTempo,
      maxTempo,
      porVeiculo,
      maxGastoVeiculo,
      maiorDespesa,
      menorDespesa,
      maisRodouVeiculo,
      porMotorista,
      maxKmMotorista,
      quemRodouMais,
      quemFezMaisViagens,
    };
  }, [custosFiltrados, viagensFiltradas, veiculos, motoristas, mesFiltro]);

  const limparFiltros = () => {
    setAnoFiltro("TODOS");
    setMesFiltro("TODOS");
    setDiaFiltro("TODOS");
    setMotoristaFiltro("TODOS");
    onSelecionarVeiculo?.(null);
  };

  return (
    <section
      style={{
        background: "#0f172a",
        color: "#e2e8f0",
        borderRadius: 16,
        padding: 18,
        border: "1px solid #1e293b",
      }}
    >
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 12, marginBottom: 16 }}>
        <div>
          <h2 style={{ margin: 0, color: "#fff", letterSpacing: 0.4 }}>
            GESTÃO DE FROTA — CUSTOS &amp; DESEMPENHO ({empresaNome})
          </h2>
          <small style={{ color: "#94a3b8" }}>
            Clique nos filtros laterais ou nas barras para cruzar dia, mês, ano, placa e motorista.
          </small>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" className="btn-secondary" onClick={limparFiltros}>
            Limpar Filtros
          </button>
          <button type="button" className="btn-primary" onClick={onVoltarOperacao}>
            Voltar para Operação
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: 16, alignItems: "start" }}>
        {/* Coluna de Filtros estilo BI */}
        <aside
          style={{
            background: "#111c33",
            border: "1px solid #1e293b",
            borderRadius: 12,
            padding: 12,
            display: "grid",
            gap: 10,
          }}
        >
          <label style={{ display: "grid", gap: 4, fontSize: "0.82rem" }}>
            Ano
            <select value={anoFiltro} onChange={(e) => setAnoFiltro(e.target.value)} style={{ padding: 7, borderRadius: 6 }}>
              <option value="TODOS">Tudo</option>
              {opcoesPeriodo.anos.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </label>

          <label style={{ display: "grid", gap: 4, fontSize: "0.82rem" }}>
            Mês
            <select value={mesFiltro} onChange={(e) => setMesFiltro(e.target.value)} style={{ padding: 7, borderRadius: 6 }}>
              <option value="TODOS">Tudo</option>
              {opcoesPeriodo.meses.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </label>

          <label style={{ display: "grid", gap: 4, fontSize: "0.82rem" }}>
            Dia
            <select value={diaFiltro} onChange={(e) => setDiaFiltro(e.target.value)} style={{ padding: 7, borderRadius: 6 }}>
              <option value="TODOS">Tudo</option>
              {opcoesPeriodo.dias.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </label>

          <label style={{ display: "grid", gap: 4, fontSize: "0.82rem" }}>
            Placa / Veículo
            <select
              value={placaAtiva || ""}
              onChange={(e) => onSelecionarVeiculo?.(e.target.value ? Number(e.target.value) : null)}
              style={{ padding: 7, borderRadius: 6 }}
            >
              <option value="">Tudo</option>
              {veiculos.map((v) => <option key={v.id} value={v.id}>{v.placa} — {v.modelo}</option>)}
            </select>
          </label>

          <label style={{ display: "grid", gap: 4, fontSize: "0.82rem" }}>
            Motorista
            <select value={motoristaFiltro} onChange={(e) => setMotoristaFiltro(e.target.value)} style={{ padding: 7, borderRadius: 6 }}>
              <option value="TODOS">Tudo</option>
              {motoristas.map((m) => <option key={m.id} value={m.id}>{m.nome}</option>)}
            </select>
          </label>
        </aside>

        {/* Área principal de KPIs e Gráficos */}
        <div style={{ display: "grid", gap: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))", gap: 10 }}>
            <div style={{ background: "#1e293b", padding: 12, borderRadius: 10 }}>
              <div style={{ fontSize: "0.78rem", color: "#94a3b8" }}>Custos Total</div>
              <strong style={{ fontSize: "1.15rem", color: "#fff" }}>{formatarMoeda(resumo.total, moeda, taxaEur)}</strong>
            </div>
            <div style={{ background: "#1e293b", padding: 12, borderRadius: 10 }}>
              <div style={{ fontSize: "0.78rem", color: "#94a3b8" }}>Combustível</div>
              <strong style={{ fontSize: "1.15rem", color: "#34d399" }}>{formatarMoeda(resumo.combustivel, moeda, taxaEur)}</strong>
            </div>
            <div style={{ background: "#1e293b", padding: 12, borderRadius: 10 }}>
              <div style={{ fontSize: "0.78rem", color: "#94a3b8" }}>Manutenção</div>
              <strong style={{ fontSize: "1.15rem", color: "#60a5fa" }}>{formatarMoeda(resumo.manutencao, moeda, taxaEur)}</strong>
            </div>
            <div style={{ background: "#1e293b", padding: 12, borderRadius: 10 }}>
              <div style={{ fontSize: "0.78rem", color: "#94a3b8" }}>Maior Despesa</div>
              <strong style={{ fontSize: "1rem", color: "#fbbf24" }}>
                {resumo.maiorDespesa ? `${resumo.maiorDespesa.placa} (${formatarMoeda(resumo.maiorDespesa.gasto, moeda, taxaEur)})` : "—"}
              </strong>
            </div>
            <div style={{ background: "#1e293b", padding: 12, borderRadius: 10 }}>
              <div style={{ fontSize: "0.78rem", color: "#94a3b8" }}>Menor Despesa</div>
              <strong style={{ fontSize: "1rem", color: "#93c5fd" }}>
                {resumo.menorDespesa ? `${resumo.menorDespesa.placa} (${formatarMoeda(resumo.menorDespesa.gasto, moeda, taxaEur)})` : "—"}
              </strong>
            </div>
            <div style={{ background: "#1e293b", padding: 12, borderRadius: 10 }}>
              <div style={{ fontSize: "0.78rem", color: "#94a3b8" }}>Motorista que Mais Rodou</div>
              <strong style={{ fontSize: "1rem", color: "#fff" }}>
                {resumo.quemRodouMais ? `${resumo.quemRodouMais.nome} (${resumo.quemRodouMais.km.toLocaleString("pt-BR")} km)` : "—"}
              </strong>
            </div>
            <div style={{ background: "#1e293b", padding: 12, borderRadius: 10 }}>
              <div style={{ fontSize: "0.78rem", color: "#94a3b8" }}>Mais Viagens</div>
              <strong style={{ fontSize: "1rem", color: "#fff" }}>
                {resumo.quemFezMaisViagens ? `${resumo.quemFezMaisViagens.nome} (${resumo.quemFezMaisViagens.viagens})` : "—"}
              </strong>
            </div>
            <div style={{ background: "#1e293b", padding: 12, borderRadius: 10 }}>
              <div style={{ fontSize: "0.78rem", color: "#94a3b8" }}>Veículo que Mais Rodou</div>
              <strong style={{ fontSize: "1rem", color: "#fff" }}>
                {resumo.maisRodouVeiculo ? `${resumo.maisRodouVeiculo.placa} (${resumo.maisRodouVeiculo.kmRodado.toLocaleString("pt-BR")} km)` : "—"}
              </strong>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 12 }}>
            <div style={{ background: "#111c33", border: "1px solid #1e293b", borderRadius: 12, padding: 14 }}>
              <h3 style={{ margin: "0 0 12px", fontSize: "0.95rem", color: "#fff" }}>
                Custos por {mesFiltro !== "TODOS" ? "Dia" : "Mês / Ano"}
              </h3>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 150, paddingTop: 12 }}>
                {resumo.serieTempo.length === 0 ? (
                  <span style={{ color: "#94a3b8" }}>Sem lançamentos no filtro atual.</span>
                ) : (
                  resumo.serieTempo.map((p) => {
                    const altura = Math.max(8, Math.round((p.valor / resumo.maxTempo) * 120));
                    return (
                      <div key={p.label} style={{ flex: 1, display: "grid", justifyItems: "center", gap: 4 }}>
                        <span style={{ fontSize: "0.72rem", color: "#cbd5e1" }}>{formatarMoeda(p.valor, moeda, taxaEur)}</span>
                        <div style={{ width: "100%", maxWidth: 44, height: altura, background: "#ef4444", borderRadius: "6px 6px 0 0" }} />
                        <span style={{ fontSize: "0.75rem", color: "#94a3b8" }}>{p.label}</span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div style={{ background: "#111c33", border: "1px solid #1e293b", borderRadius: 12, padding: 14, display: "grid", placeItems: "center" }}>
              <div
                style={{
                  width: 120,
                  height: 120,
                  borderRadius: "50%",
                  background: `conic-gradient(#22c55e ${resumo.pctComb}%, #3b82f6 0)`,
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <div style={{ width: 78, height: 78, borderRadius: "50%", background: "#111c33", display: "grid", placeItems: "center", textAlign: "center", fontSize: "0.8rem" }}>
                  <strong>{resumo.pctComb}%</strong>
                  <span style={{ color: "#94a3b8", fontSize: "0.7rem" }}>Combust.</span>
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 12 }}>
            <div style={{ background: "#111c33", border: "1px solid #1e293b", borderRadius: 12, padding: 14 }}>
              <h3 style={{ margin: "0 0 10px", fontSize: "0.95rem", color: "#fff" }}>Gasto e KM por Veículo (clique para filtrar)</h3>
              <div style={{ display: "grid", gap: 8 }}>
                {resumo.porVeiculo.map((v) => {
                  const pct = Math.max(4, Math.round((v.gasto / resumo.maxGastoVeiculo) * 100));
                  const ativo = placaAtiva === Number(v.id);
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => onSelecionarVeiculo?.(ativo ? null : Number(v.id))}
                      style={{
                        textAlign: "left",
                        background: ativo ? "#1e3a5f" : "transparent",
                        border: "1px solid #26354d",
                        borderRadius: 8,
                        padding: 8,
                        color: "#e2e8f0",
                        cursor: "pointer",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.84rem" }}>
                        <strong>{v.placa} — {v.modelo}</strong>
                        <span>{formatarMoeda(v.gasto, moeda, taxaEur)}</span>
                      </div>
                      <div style={{ fontSize: "0.76rem", color: "#94a3b8", marginBottom: 4 }}>
                        {v.kmRodado.toLocaleString("pt-BR")} km · {v.viagens} viagem(ns)
                      </div>
                      <div style={{ height: 6, background: "#0f172a", borderRadius: 999, overflow: "hidden" }}>
                        <div style={{ width: `${pct}%`, height: "100%", background: "#eab308" }} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ background: "#111c33", border: "1px solid #1e293b", borderRadius: 12, padding: 14 }}>
              <h3 style={{ margin: "0 0 10px", fontSize: "0.95rem", color: "#fff" }}>Desempenho por Motorista (clique para filtrar)</h3>
              <div style={{ display: "grid", gap: 8 }}>
                {resumo.porMotorista.map((m) => {
                  const pct = Math.max(4, Math.round((m.km / resumo.maxKmMotorista) * 100));
                  const ativo = motoristaFiltro !== "TODOS" && Number(motoristaFiltro) === Number(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMotoristaFiltro(ativo ? "TODOS" : String(m.id))}
                      style={{
                        textAlign: "left",
                        background: ativo ? "#1e3a5f" : "transparent",
                        border: "1px solid #26354d",
                        borderRadius: 8,
                        padding: 8,
                        color: "#e2e8f0",
                        cursor: "pointer",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.84rem" }}>
                        <strong>{m.nome}</strong>
                        <span>{m.km.toLocaleString("pt-BR")} km</span>
                      </div>
                      <div style={{ fontSize: "0.76rem", color: "#94a3b8", marginBottom: 4 }}>
                        {m.viagens} viagem(ns)
                      </div>
                      <div style={{ height: 6, background: "#0f172a", borderRadius: 999, overflow: "hidden" }}>
                        <div style={{ width: `${pct}%`, height: "100%", background: "#38bdf8" }} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}