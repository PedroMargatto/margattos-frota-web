import React, { useMemo, useState } from "react";

const STORAGE_PREFIX = "margatto_frotas_fornecedores_v1";

function carregarFornecedores(empresaId) {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}_${empresaId}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function salvarFornecedores(empresaId, lista) {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}_${empresaId}`, JSON.stringify(lista));
  } catch {
    // evita falha em quota de storage
  }
}

export default function ModuloFornecedores({ empresaId = "10" }) {
  const [lista, setLista] = useState(() => carregarFornecedores(empresaId));
  const [categoriaFiltro, setCategoriaFiltro] = useState("TODOS");
  const [form, setForm] = useState({
    nome: "",
    cnpjCpf: "",
    categoria: "Oficina Mecânica",
    telefone: "",
    email: "",
    contratoVigencia: "",
    avaliacao: "5",
    status: "Ativo",
    observacoes: "",
  });

  const filtrados = useMemo(() => {
    if (categoriaFiltro === "TODOS") return lista;
    return lista.filter((f) => f.categoria === categoriaFiltro);
  }, [lista, categoriaFiltro]);

  function persistir(nova) {
    setLista(nova);
    salvarFornecedores(empresaId, nova);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const novo = {
      id: `FOR-${Date.now()}`,
      empresaId: String(empresaId),
      nome: form.nome.trim(),
      cnpjCpf: form.cnpjCpf.trim(),
      categoria: form.categoria,
      telefone: form.telefone.trim(),
      email: form.email.trim(),
      contratoVigencia: form.contratoVigencia,
      avaliacao: Number(form.avaliacao || 5),
      status: form.status,
      observacoes: form.observacoes.trim(),
    };
    persistir([novo, ...lista]);
    setForm({
      nome: "",
      cnpjCpf: "",
      categoria: "Oficina Mecânica",
      telefone: "",
      email: "",
      contratoVigencia: "",
      avaliacao: "5",
      status: "Ativo",
      observacoes: "",
    });
  }

  function alternarStatus(id) {
    persistir(
      lista.map((f) => (f.id === id ? { ...f, status: f.status === "Ativo" ? "Suspenso" : "Ativo" } : f))
    );
  }

  function remover(id) {
    persistir(lista.filter((f) => f.id !== id));
  }

  return (
    <section className="panel" style={{ padding: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <div>
          <h2 style={{ margin: 0 }}>Fornecedores e Contratos</h2>
          <p className="muted" style={{ margin: "4px 0 0" }}>
            Oficinas, postos, lojas de peças, borracharias e vigência de contratos (ID {empresaId}).
          </p>
        </div>
        <select value={categoriaFiltro} onChange={(e) => setCategoriaFiltro(e.target.value)} style={{ padding: "8px 10px" }}>
          <option value="TODOS">Todas as categorias ({lista.length})</option>
          <option value="Oficina Mecânica">Oficina Mecânica</option>
          <option value="Posto de Combustível">Posto de Combustível</option>
          <option value="Autopeças">Autopeças</option>
          <option value="Pneus / Recapagem">Pneus / Recapagem</option>
          <option value="Seguradora / Corretora">Seguradora / Corretora</option>
        </select>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 10, margin: "16px 0 18px" }}>
        <div>
          <label>Razão social / Nome</label>
          <input type="text" placeholder="Ex.: Auto Center Triângulo" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} required style={{ width: "100%" }} />
        </div>
        <div>
          <label>CNPJ / CPF</label>
          <input type="text" placeholder="00.000.000/0001-00" value={form.cnpjCpf} onChange={(e) => setForm({ ...form, cnpjCpf: e.target.value })} style={{ width: "100%" }} />
        </div>
        <div>
          <label>Categoria</label>
          <select value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })} style={{ width: "100%" }}>
            <option value="Oficina Mecânica">Oficina Mecânica</option>
            <option value="Posto de Combustível">Posto de Combustível</option>
            <option value="Autopeças">Autopeças</option>
            <option value="Pneus / Recapagem">Pneus / Recapagem</option>
            <option value="Seguradora / Corretora">Seguradora / Corretora</option>
          </select>
        </div>
        <div>
          <label>Telefone</label>
          <input type="text" placeholder="(34) 99999-9999" value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} style={{ width: "100%" }} />
        </div>
        <div>
          <label>E-mail</label>
          <input type="email" placeholder="contato@fornecedor.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} style={{ width: "100%" }} />
        </div>
        <div>
          <label>Fim do contrato</label>
          <input type="date" value={form.contratoVigencia} onChange={(e) => setForm({ ...form, contratoVigencia: e.target.value })} style={{ width: "100%" }} />
        </div>
        <div>
          <label>Avaliação (1 a 5)</label>
          <select value={form.avaliacao} onChange={(e) => setForm({ ...form, avaliacao: e.target.value })} style={{ width: "100%" }}>
            <option value="5">5 - Excelente</option>
            <option value="4">4 - Bom</option>
            <option value="3">3 - Regular</option>
            <option value="2">2 - Atenção</option>
            <option value="1">1 - Crítico</option>
          </select>
        </div>
        <div style={{ gridColumn: "1 / -1" }}>
          <label>Observações / Condições</label>
          <input type="text" placeholder="Prazo de pagamento, desconto em lote, cobertura..." value={form.observacoes} onChange={(e) => setForm({ ...form, observacoes: e.target.value })} style={{ width: "100%" }} />
        </div>
        <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end" }}>
          <button type="submit" className="btn-primary">Cadastrar Fornecedor</button>
        </div>
      </form>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ textAlign: "left", padding: 8 }}>Fornecedor</th>
              <th style={{ textAlign: "left", padding: 8 }}>Categoria</th>
              <th style={{ textAlign: "left", padding: 8 }}>Contato</th>
              <th style={{ textAlign: "left", padding: 8 }}>Contrato</th>
              <th style={{ textAlign: "left", padding: 8 }}>Nota</th>
              <th style={{ textAlign: "left", padding: 8 }}>Status</th>
              <th style={{ textAlign: "left", padding: 8 }}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {filtrados.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: 12 }} className="muted">
                  Nenhum fornecedor cadastrado nesta categoria.
                </td>
              </tr>
            ) : (
              filtrados.map((f) => (
                <tr key={f.id}>
                  <td style={{ padding: 8 }}>
                    <strong>{f.nome}</strong>
                    {f.cnpjCpf ? <div className="muted" style={{ fontSize: 12 }}>{f.cnpjCpf}</div> : null}
                  </td>
                  <td style={{ padding: 8 }}>{f.categoria}</td>
                  <td style={{ padding: 8 }}>{f.telefone || f.email || "-"}</td>
                  <td style={{ padding: 8 }}>{f.contratoVigencia || "Sem data"}</td>
                  <td style={{ padding: 8 }}>{f.avaliacao}/5</td>
                  <td style={{ padding: 8 }}>{f.status}</td>
                  <td style={{ padding: 8, display: "flex", gap: 6 }}>
                    <button type="button" onClick={() => alternarStatus(f.id)}>
                      {f.status === "Ativo" ? "Suspender" : "Ativar"}
                    </button>
                    <button type="button" onClick={() => remover(f.id)}>Excluir</button>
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