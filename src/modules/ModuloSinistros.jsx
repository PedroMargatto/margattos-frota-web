import React, { useMemo, useState } from "react";

const STORAGE_PREFIX = "margatto_frotas_sinistros_v1";

function carregarSinistros(empresaId) {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}_${empresaId}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function salvarSinistros(empresaId, lista) {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}_${empresaId}`, JSON.stringify(lista));
  } catch {
    // evita quebra caso localStorage esteja cheio
  }
}

function moedaBR(valor) {
  return Number(valor || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export default function ModuloSinistros({
  empresaId = "10",
  veiculos = [],
  motoristas = [],
  onRegistrarDespesa,
}) {
  const [sinistros, setSinistros] = useState(() => carregarSinistros(empresaId));
  const [filtroStatus, setFiltroStatus] = useState("TODOS");
  const [form, setForm] = useState({
    veiculoId: "",
    motoristaId: "",
    data: new Date().toISOString().slice(0, 10),
    tipo: "Colisão",
    gravidade: "Média",
    status: "Aberto",
    envolvidos: "",
    seguradoraAcionada: "Não",
    protocoloSeguro: "",
    custoEstimado: "",
    descricao: "",
    lancarNaDespesa: true,
  });

  const filtrados = useMemo(() => {
    if (filtroStatus === "TODOS") return sinistros;
    return sinistros.filter((s) => s.status === filtroStatus);
  }, [sinistros, filtroStatus]);

  const resumo = useMemo(() => {
    const abertos = sinistros.filter((s) => s.status === "Aberto").length;
    const emSeguro = sinistros.filter((s) => s.seguradoraAcionada === "Sim").length;
    const custoTotal = sinistros.reduce((acc, s) => acc + Number(s.custoEstimado || 0), 0);
    return { total: sinistros.length, abertos, emSeguro, custoTotal };
  }, [sinistros]);

  function atualizarLista(novaLista) {
    setSinistros(novaLista);
    salvarSinistros(empresaId, novaLista);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const valorNum = Number(String(form.custoEstimado).replace(",", ".")) || 0;
    const veiculo = veiculos.find((v) => String(v.id || v.placa) === String(form.veiculoId));
    const motorista = motoristas.find((m) => String(m.id || m.nome) === String(form.motoristaId));

    const novo = {
      id: `SIN-${Date.now()}`,
      empresaId: String(empresaId),
      data: form.data,
      veiculoId: form.veiculoId,
      veiculoLabel: veiculo ? `${veiculo.placa || veiculo.id} ${veiculo.modelo || ""}`.trim() : form.veiculoId || "Não informado",
      motoristaId: form.motoristaId,
      motoristaLabel: motorista ? motorista.nome : form.motoristaId || "Não informado",
      tipo: form.tipo,
      gravidade: form.gravidade,
      status: form.status,
      envolvidos: form.envolvidos.trim(),
      seguradoraAcionada: form.seguradoraAcionada,
      protocoloSeguro: form.protocoloSeguro.trim(),
      custoEstimado: valorNum,
      descricao: form.descricao.trim(),
      criadoEm: new Date().toISOString(),
    };

    const atualizada = [novo, ...sinistros];
    atualizarLista(atualizada);

    if (form.lancarNaDespesa && valorNum > 0 && typeof onRegistrarDespesa === "function") {
      onRegistrarDespesa({
        origemId: novo.id,
        categoria: "sinistro",
        data: novo.data,
        veiculoId: novo.veiculoId,
        motoristaId: novo.motoristaId,
        descricao: `Sinistro (${novo.tipo}): ${novo.descricao || novo.veiculoLabel}`,
        valor: valorNum,
      });
    }

    setForm((prev) => ({
      ...prev,
      envolvidos: "",
      protocoloSeguro: "",
      custoEstimado: "",
      descricao: "",
    }));
  }

  function alternarStatus(id, novoStatus) {
    atualizarLista(sinistros.map((s) => (s.id === id ? { ...s, status: novoStatus } : s)));
  }

  function remover(id) {
    atualizarLista(sinistros.filter((s) => s.id !== id));
  }

  return (
    <section className="panel" style={{ padding: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <div>
          <h2 style={{ margin: 0 }}>Sinistros e Ocorrências</h2>
          <p className="muted" style={{ margin: "4px 0 0" }}>
            Registro de acidentes, avarias, acionamento de seguradora e custos vinculados à frota (ID {empresaId}).
          </p>
        </div>
        <select value={filtroStatus} onChange={(e) => setFiltroStatus(e.target.value)} style={{ padding: "8px 10px" }}>
          <option value="TODOS">Todos os status ({resumo.total})</option>
          <option value="Aberto">Aberto</option>
          <option value="Em análise">Em análise</option>
          <option value="Concluído">Concluído</option>
        </select>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12, margin: "16px 0" }}>
        <div className="card" style={{ padding: 12 }}>
          <small className="muted">Ocorrências</small>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{resumo.total}</div>
        </div>
        <div className="card" style={{ padding: 12 }}>
          <small className="muted">Em aberto</small>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{resumo.abertos}</div>
        </div>
        <div className="card" style={{ padding: 12 }}>
          <small className="muted">Com seguradora</small>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{resumo.emSeguro}</div>
        </div>
        <div className="card" style={{ padding: 12 }}>
          <small className="muted">Custo estimado</small>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{moedaBR(resumo.custoTotal)}</div>
        </div>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 10, marginBottom: 18 }}>
        <div>
          <label>Veículo</label>
          <select value={form.veiculoId} onChange={(e) => setForm({ ...form, veiculoId: e.target.value })} style={{ width: "100%" }}>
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
          <label>Data</label>
          <input type="date" value={form.data} onChange={(e) => setForm({ ...form, data: e.target.value })} required style={{ width: "100%" }} />
        </div>

        <div>
          <label>Tipo</label>
          <select value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })} style={{ width: "100%" }}>
            <option value="Colisão">Colisão</option>
            <option value="Avaria">Avaria</option>
            <option value="Roubo / Furto">Roubo / Furto</option>
            <option value="Vidro / Farol">Vidro / Farol</option>
            <option value="Pane / Reboque">Pane / Reboque</option>
          </select>
        </div>

        <div>
          <label>Gravidade</label>
          <select value={form.gravidade} onChange={(e) => setForm({ ...form, gravidade: e.target.value })} style={{ width: "100%" }}>
            <option value="Baixa">Baixa</option>
            <option value="Média">Média</option>
            <option value="Alta">Alta</option>
          </select>
        </div>

        <div>
          <label>Seguradora acionada?</label>
          <select value={form.seguradoraAcionada} onChange={(e) => setForm({ ...form, seguradoraAcionada: e.target.value })} style={{ width: "100%" }}>
            <option value="Não">Não</option>
            <option value="Sim">Sim</option>
          </select>
        </div>

        <div>
          <label>Protocolo seguro</label>
          <input type="text" placeholder="Ex.: SEG-2027-01" value={form.protocoloSeguro} onChange={(e) => setForm({ ...form, protocoloSeguro: e.target.value })} style={{ width: "100%" }} />
        </div>

        <div>
          <label>Custo estimado (R$)</label>
          <input type="number" step="0.01" min="0" placeholder="0,00" value={form.custoEstimado} onChange={(e) => setForm({ ...form, custoEstimado: e.target.value })} style={{ width: "100%" }} />
        </div>

        <div style={{ gridColumn: "1 / -1" }}>
          <label>Envolvidos / Terceiros</label>
          <input type="text" placeholder="Nome, placa ou contato de terceiros (opcional)" value={form.envolvidos} onChange={(e) => setForm({ ...form, envolvidos: e.target.value })} style={{ width: "100%" }} />
        </div>

        <div style={{ gridColumn: "1 / -1" }}>
          <label>Descrição da ocorrência</label>
          <input type="text" placeholder="Resumo do ocorrido, local e danos observados..." value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} required style={{ width: "100%" }} />
        </div>

        <div style={{ gridColumn: "1 / -1", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
          <label style={{ display: "flex", alignItems: "center", gap: 8, margin: 0 }}>
            <input
              type="checkbox"
              checked={form.lancarNaDespesa}
              onChange={(e) => setForm({ ...form, lancarNaDespesa: e.target.checked })}
            />
            Enviar custo estimado para o módulo de despesas (quando integrado)
          </label>
          <button type="submit" className="btn-primary">Registrar Ocorrência</button>
        </div>
      </form>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ textAlign: "left", padding: 8 }}>Data</th>
              <th style={{ textAlign: "left", padding: 8 }}>Veículo</th>
              <th style={{ textAlign: "left", padding: 8 }}>Motorista</th>
              <th style={{ textAlign: "left", padding: 8 }}>Tipo / Gravidade</th>
              <th style={{ textAlign: "left", padding: 8 }}>Seguradora</th>
              <th style={{ textAlign: "left", padding: 8 }}>Custo</th>
              <th style={{ textAlign: "left", padding: 8 }}>Status</th>
              <th style={{ textAlign: "left", padding: 8 }}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {filtrados.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ padding: 12 }} className="muted">
                  Nenhum sinistro ou ocorrência registrada para este filtro.
                </td>
              </tr>
            ) : (
              filtrados.map((item) => (
                <tr key={item.id}>
                  <td style={{ padding: 8 }}>{item.data}</td>
                  <td style={{ padding: 8 }}>{item.veiculoLabel}</td>
                  <td style={{ padding: 8 }}>{item.motoristaLabel}</td>
                  <td style={{ padding: 8 }}>{item.tipo} ({item.gravidade})</td>
                  <td style={{ padding: 8 }}>
                    {item.seguradoraAcionada}
                    {item.protocoloSeguro ? ` · ${item.protocoloSeguro}` : ""}
                  </td>
                  <td style={{ padding: 8 }}>{moedaBR(item.custoEstimado)}</td>
                  <td style={{ padding: 8 }}>
                    <select value={item.status} onChange={(e) => alternarStatus(item.id, e.target.value)}>
                      <option value="Aberto">Aberto</option>
                      <option value="Em análise">Em análise</option>
                      <option value="Concluído">Concluído</option>
                    </select>
                  </td>
                  <td style={{ padding: 8 }}>
                    <button type="button" onClick={() => remover(item.id)}>Excluir</button>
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