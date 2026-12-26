import { useMemo, useState } from "react";

export default function OperacaoCampoPanel({ dao, onAtualizar }) {
  const veiculos = useMemo(() => dao?.listarVeiculos?.() ?? [], [dao]);
  const estadoAtual = dao?.obterEstado?.() ?? {};
  const conformidade = estadoAtual.conformidade ?? [];

  const [aba, setAba] = useState("retirada");
  const [form, setForm] = useState({
    veiculoId: veiculos[0]?.id ?? "VEI-01",
    motoristaId: "MOT-07",
    tipoEvento: "retirada",
    odometroInicial: "",
    odometroFinal: "",
    nivelEnergiaPct: "85",
    statusItem: "OK",
    termoAceito: true,
    vencimentoData: "",
    prazoNicDias: "",
    observacao: ""
  });
  const [feedback, setFeedback] = useState(null);

  function selecionarAba(novaAba) {
    setAba(novaAba);
    setFeedback(null);
    setForm((prev) => ({
      ...prev,
      tipoEvento: novaAba === "retirada" ? "retirada" : novaAba === "checklist" ? "checklist" : "cnh",
      statusItem: novaAba === "checklist" ? "BLOQUEANTE" : "OK"
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!dao?.registrarEventoCampo) return;

    if (aba === "retirada" && !form.termoAceito) {
      setFeedback({ tipo: "erro", texto: "É obrigatório confirmar o termo de responsabilidade." });
      return;
    }

    const resultado = dao.registrarEventoCampo({
      ...form,
      odometroInicial: Number(form.odometroInicial || 0),
      odometroFinal: form.odometroFinal === "" ? null : Number(form.odometroFinal),
      nivelEnergiaPct: Number(form.nivelEnergiaPct || 0),
      prazoNicDias: form.prazoNicDias === "" ? null : Number(form.prazoNicDias)
    });

    if (!resultado.ok) {
      setFeedback({ tipo: "erro", texto: resultado.motivo });
      return;
    }

    if (resultado.bloqueado) {
      setFeedback({
        tipo: "alerta",
        texto: `Saída BLOQUEADA. OS automática aberta: ${resultado.osGerada?.id}.`
      });
    } else {
      setFeedback({
        tipo: "sucesso",
        texto: `Evento ${resultado.registro.id} salvo com sucesso.`
      });
    }

    setForm((prev) => ({ ...prev, observacao: "", odometroFinal: "" }));
    onAtualizar?.();
  }

  return (
    <section className="campo-panel">
      <header className="campo-header">
        <h2>Operação de Campo (R18 & Conformidade)</h2>
        <div className="campo-abas">
          <button type="button" onClick={() => selecionarAba("retirada")}>
            Retirada / Devolução
          </button>
          <button type="button" onClick={() => selecionarAba("checklist")}>
            Checklist Avarias
          </button>
          <button type="button" onClick={() => selecionarAba("legal")}>
            CNH / Toxicológico / NIC
          </button>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="campo-form">
        <label>
          Veículo
          <select
            value={form.veiculoId}
            onChange={(e) => setForm((p) => ({ ...p, veiculoId: e.target.value }))}
          >
            {veiculos.map((v) => (
              <option key={v.id} value={v.id}>
                {v.placa} ({v.tipo})
              </option>
            ))}
          </select>
        </label>

        <label>
          Motorista ID
          <input
            type="text"
            value={form.motoristaId}
            onChange={(e) => setForm((p) => ({ ...p, motoristaId: e.target.value }))}
          />
        </label>

        <label>
          Odômetro inicial (km)
          <input
            type="number"
            min="0"
            value={form.odometroInicial}
            onChange={(e) => setForm((p) => ({ ...p, odometroInicial: e.target.value }))}
          />
        </label>

        <label>
          Odômetro final (km)
          <input
            type="number"
            min="0"
            value={form.odometroFinal}
            onChange={(e) => setForm((p) => ({ ...p, odometroFinal: e.target.value }))}
          />
        </label>

        {aba === "checklist" && (
          <label>
            Severidade do checklist
            <select
              value={form.statusItem}
              onChange={(e) => setForm((p) => ({ ...p, statusItem: e.target.value }))}
            >
              <option value="OK">OK</option>
              <option value="ATENCAO">Atenção</option>
              <option value="BLOQUEANTE">Bloqueante (abre OS)</option>
            </select>
          </label>
        )}

        {aba === "legal" && (
          <>
            <label>
              Documento
              <select
                value={form.tipoEvento}
                onChange={(e) => setForm((p) => ({ ...p, tipoEvento: e.target.value }))}
              >
                <option value="cnh">CNH</option>
                <option value="toxicologico">Exame Toxicológico</option>
                <option value="nic">Prazo Indicação Condutor (NIC)</option>
              </select>
            </label>
            <label>
              Vencimento
              <input
                type="date"
                value={form.vencimentoData}
                onChange={(e) => setForm((p) => ({ ...p, vencimentoData: e.target.value }))}
              />
            </label>
            <label>
              Prazo NIC (dias restantes)
              <input
                type="number"
                min="0"
                value={form.prazoNicDias}
                onChange={(e) => setForm((p) => ({ ...p, prazoNicDias: e.target.value }))}
              />
            </label>
          </>
        )}

        {aba === "retirada" && (
          <label className="checkbox-linha">
            <input
              type="checkbox"
              checked={form.termoAceito}
              onChange={(e) => setForm((p) => ({ ...p, termoAceito: e.target.checked }))}
            />
            Confirmo termo de responsabilidade na retirada/devolução
          </label>
        )}

        <label className="campo-obs">
          Observação / avaria
          <input
            type="text"
            value={form.observacao}
            onChange={(e) => setForm((p) => ({ ...p, observacao: e.target.value }))}
            placeholder="Ex.: trinca no para-brisa ou conferência de pneus"
          />
        </label>

        <button type="submit">Registrar evento</button>
      </form>

      {feedback && (
        <div className={`campo-feedback campo-${feedback.tipo}`}>{feedback.texto}</div>
      )}

      <div className="campo-historico">
        <h3>Últimos registros ({conformidade.length})</h3>
        <ul>
          {conformidade.slice(0, 5).map((item) => (
            <li key={item.id}>
              <strong>{item.data}</strong> • {item.tipo.toUpperCase()} • {item.veiculoId} •{" "}
              <span>{item.status}</span>
              {item.observacao ? ` — ${item.observacao}` : ""}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}