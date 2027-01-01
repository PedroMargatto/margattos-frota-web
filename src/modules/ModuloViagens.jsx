import React, { useMemo, useState } from "react";

const STORAGE_PREFIX = "margatto_frotas_viagens_v1";

function carregarViagens(empresaId) {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}_${empresaId}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function salvarViagens(empresaId, lista) {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}_${empresaId}`, JSON.stringify(lista));
  } catch {
    // evita falha em quota de storage
  }
}

export default function ModuloViagens({
  empresaId = "10",
  veiculos = [],
  motoristas = [],
  onAtualizarOdometro,
}) {
  const [viagens, setViagens] = useState(() => carregarViagens(empresaId));
  const [form, setForm] = useState({
    veiculoId: "",
    motoristaId: "",
    destino: "",
    finalidade: "Entrega / Rota",
    dataSaida: new Date().toISOString().slice(0, 10),
    kmInicial: "",
    kmFinal: "",
    litrosAbastecidos: "",
    status: "Em rota",
  });

  const resumo = useMemo(() => {
    const kmTotal = viagens.reduce((acc, v) => acc + Math.max(0, Number(v.kmRodados || 0)), 0);
    const litrosTotal = viagens.reduce((acc, v) => acc + Math.max(0, Number(v.litrosAbastecidos || 0)), 0);
    const mediaGeral = litrosTotal > 0 ? kmTotal / litrosTotal : 0;
    const emRota = viagens.filter((v) => v.status === "Em rota").length;
    return { total: viagens.length, emRota, kmTotal, mediaGeral };
  }, [viagens]);

  function persistir(nova) {
    setViagens(nova);
    salvarViagens(empresaId, nova);
  }

  function handleRegistrar(e) {
    e.preventDefault();
    const kmIni = Number(String(form.kmInicial).replace(",", ".")) || 0;
    const kmFim = form.kmFinal === "" ? null : Number(String(form.kmFinal).replace(",", ".")) || 0;
    const litros = Number(String(form.litrosAbastecidos).replace(",", ".")) || 0;

    const kmRodados = kmFim !== null && kmFim >= kmIni ? kmFim - kmIni : 0;
    const mediaKmL = litros > 0 && kmRodados > 0 ? kmRodados / litros : null;

    const veiculo = veiculos.find((v) => String(v.id || v.placa) === String(form.veiculoId));
    const motorista = motoristas.find((m) => String(m.id || m.nome) === String(form.motoristaId));

    const registro = {
      id: `VIA-${Date.now()}`,
      empresaId: String(empresaId),
      veiculoId: form.veiculoId,
      veiculoLabel: veiculo ? `${veiculo.placa || veiculo.id} ${veiculo.modelo || ""}`.trim() : form.veiculoId || "Não informado",
      motoristaId: form.motoristaId,
      motoristaLabel: motorista ? motorista.nome : form.motoristaId || "Não informado",
      destino: form.destino.trim(),
      finalidade: form.finalidade,
      dataSaida: form.dataSaida,
      kmInicial: kmIni,
      kmFinal: kmFim,
      kmRodados,
      litrosAbastecidos: litros,
      mediaKmL,
      status: kmFim !== null ? "Concluída" : form.status,
    };

    persistir([registro, ...viagens]);

    if (kmFim !== null && kmFim > 0 && typeof onAtualizarOdometro === "function") {
      onAtualizarOdometro({ veiculoId: form.veiculoId, kmAtual: kmFim });
    }

    setForm((prev) => ({ ...prev, destino: "", kmFinal: "", litrosAbastecidos: "" }));
  }

  function concluirViagem(id) {
    const kmInformado = window.prompt("Informe o KM final de retorno:");
    if (kmInformado === null) return;
    const kmFim = Number(String(kmInformado).replace(",", "."));
    if (Number.isNaN(kmFim)) return;

    const atualizada = viagens.map((v) => {
      if (v.id !== id) return v;
      const kmRodados = Math.max(0, kmFim - Number(v.kmInicial || 0));
      const mediaKmL = Number(v.litrosAbastecidos || 0) > 0 ? kmRodados / Number(v.litrosAbastecidos) : v.mediaKmL;
      if (typeof onAtualizarOdometro === "function") {
        onAtualizarOdometro({ veiculoId: v.veiculoId, kmAtual: kmFim });
      }
      return { ...v, kmFinal: kmFim, kmRodados, mediaKmL, status: "Concluída" };
    });

    persistir(atualizada);
  }

  function remover(id) {
    persistir(viagens.filter((v) => v.id !== id));
  }

  return (
    <section className="panel" style={{ padding: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <div>
          <h2 style={{ margin: 0 }}>Viagens e Utilização</h2>
          <p className="muted" style={{ margin: "4px 0 0" }}>
            Controle de saída/retorno, odômetro e média km/l por deslocamento (ID {empresaId}).
          </p>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12, margin: "16px 0" }}>
        <div className="card" style={{ padding: 12 }}>
          <small className="muted">Viagens</small>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{resumo.total}</div>
        </div>
        <div className="card" style={{ padding: 12 }}>
          <small className="muted">Em rota</small>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{resumo.emRota}</div>
        </div>
        <div className="card" style={{ padding: 12 }}>
          <small className="muted">KM percorridos</small>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{resumo.kmTotal.toLocaleString("pt-BR")} km</div>
        </div>
        <div className="card" style={{ padding: 12 }}>
          <small className="muted">Média geral</small>
          <div style={{ fontSize: 22, fontWeight: 700 }}>
            {resumo.mediaGeral > 0 ? `${resumo.mediaGeral.toFixed(2)} km/l` : "—"}
          </div>
        </div>
      </div>

      <form onSubmit={handleRegistrar} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10, marginBottom: 18 }}>
        <div>
          <label>Veículo</label>
          <select value={form.veiculoId} onChange={(e) => setForm({ ...form, veiculoId: e.target.value })} required style={{ width: "100%" }}>
            <option value="">Selecione...</option>
            {veiculos.map((v, idx) => {
              const id = String(v.id || v.placa || idx);
              return (
                <option key={id} value={id}>
                  {v.placa || id} {v.modelo ? `- ${v.modelo}` : ""}
                </option>
              );
            })}
          </select>
        </div>
        <div>
          <label>Motorista</label>
          <select value={form.motoristaId} onChange={(e) => setForm({ ...form, motoristaId: e.target.value })} style={{ width: "100%" }}>
            <option value="">Selecione...</option>
            {motoristas.map((m, idx) => {
              const id = String(m.id || m.nome || idx);
              return (
                <option key={id} value={id}>
                  {m.nome || id}
                </option>
              );
            })}
          </select>
        </div>
        <div>
          <label>Destino</label>
          <input type="text" placeholder="Ex.: Uberaba → Belo Horizonte" value={form.destino} onChange={(e) => setForm({ ...form, destino: e.target.value })} required style={{ width: "100%" }} />
        </div>
        <div>
          <label>Data saída</label>
          <input type="date" value={form.dataSaida} onChange={(e) => setForm({ ...form, dataSaida: e.target.value })} required style={{ width: "100%" }} />
        </div>
        <div>
          <label>KM inicial</label>
          <input type="number" step="0.1" min="0" value={form.kmInicial} onChange={(e) => setForm({ ...form, kmInicial: e.target.value })} required style={{ width: "100%" }} />
        </div>
        <div>
          <label>KM final (opcional)</label>
          <input type="number" step="0.1" min="0" value={form.kmFinal} onChange={(e) => setForm({ ...form, kmFinal: e.target.value })} style={{ width: "100%" }} />
        </div>
        <div>
          <label>Litros (opcional)</label>
          <input type="number" step="0.01" min="0" value={form.litrosAbastecidos} onChange={(e) => setForm({ ...form, litrosAbastecidos: e.target.value })} style={{ width: "100%" }} />
        </div>
        <div style={{ display: "flex", alignItems: "flex-end" }}>
          <button type="submit" className="btn-primary" style={{ width: "100%" }}>Registrar Viagem</button>
        </div>
      </form>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ textAlign: "left", padding: 8 }}>Data</th>
              <th style={{ textAlign: "left", padding: 8 }}>Veículo / Motorista</th>
              <th style={{ textAlign: "left", padding: 8 }}>Destino</th>
              <th style={{ textAlign: "left", padding: 8 }}>KM (Ini → Fim)</th>
              <th style={{ textAlign: "left", padding: 8 }}>Rodados</th>
              <th style={{ textAlign: "left", padding: 8 }}>Média</th>
              <th style={{ textAlign: "left", padding: 8 }}>Status</th>
              <th style={{ textAlign: "left", padding: 8 }}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {viagens.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ padding: 12 }} className="muted">
                  Nenhuma viagem registrada até o momento.
                </td>
              </tr>
            ) : (
              viagens.map((v) => (
                <tr key={v.id}>
                  <td style={{ padding: 8 }}>{v.dataSaida}</td>
                  <td style={{ padding: 8 }}>
                    {v.veiculoLabel}
                    <div className="muted" style={{ fontSize: 12 }}>{v.motoristaLabel}</div>
                  </td>
                  <td style={{ padding: 8 }}>{v.destino}</td>
                  <td style={{ padding: 8 }}>
                    {v.kmInicial} → {v.kmFinal !== null ? v.kmFinal : "Em aberto"}
                  </td>
                  <td style={{ padding: 8 }}>{v.kmRodados} km</td>
                  <td style={{ padding: 8 }}>{v.mediaKmL ? `${v.mediaKmL.toFixed(2)} km/l` : "—"}</td>
                  <td style={{ padding: 8 }}>{v.status}</td>
                  <td style={{ padding: 8, display: "flex", gap: 6 }}>
                    {v.status !== "Concluída" && (
                      <button type="button" onClick={() => concluirViagem(v.id)}>Concluir</button>
                    )}
                    <button type="button" onClick={() => remover(v.id)}>Excluir</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}