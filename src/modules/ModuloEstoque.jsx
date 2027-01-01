import React, { useMemo, useState } from "react";

const STORAGE_PREFIX = "margatto_frotas_estoque_v1";

function carregarEstoque(empresaId) {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}_${empresaId}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function salvarEstoque(empresaId, lista) {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}_${empresaId}`, JSON.stringify(lista));
  } catch {
    // evita falha em quota de storage
  }
}

function moedaBR(valor) {
  return Number(valor || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export default function ModuloEstoque({
  empresaId = "10",
  veiculos = [],
  onRegistrarDespesa,
}) {
  const [itens, setItens] = useState(() => carregarEstoque(empresaId));
  const [busca, setBusca] = useState("");
  const [apenasBaixo, setApenasBaixo] = useState(false);

  const [itemForm, setItemForm] = useState({
    codigo: "",
    nome: "",
    categoria: "Lubrificantes",
    unidade: "L",
    quantidade: "0",
    estoqueMinimo: "5",
    custoUnitario: "",
    fornecedor: "",
  });

  const [movForm, setMovForm] = useState({
    itemId: "",
    tipo: "SAIDA",
    quantidade: "1",
    veiculoId: "",
    observacao: "",
    lancarNaDespesa: true,
  });

  const itensFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return itens.filter((item) => {
      const baixo = Number(item.quantidade || 0) <= Number(item.estoqueMinimo || 0);
      if (apenasBaixo && !baixo) return false;
      if (!termo) return true;
      return (
        String(item.nome || "").toLowerCase().includes(termo) ||
        String(item.codigo || "").toLowerCase().includes(termo) ||
        String(item.categoria || "").toLowerCase().includes(termo)
      );
    });
  }, [itens, busca, apenasBaixo]);

  const resumo = useMemo(() => {
    const baixoEstoque = itens.filter(
      (i) => Number(i.quantidade || 0) <= Number(i.estoqueMinimo || 0)
    ).length;
    const valorPatrimonial = itens.reduce(
      (acc, i) => acc + Number(i.quantidade || 0) * Number(i.custoUnitario || 0),
      0
    );
    return { totalItens: itens.length, baixoEstoque, valorPatrimonial };
  }, [itens]);

  function persistir(novaLista) {
    setItens(novaLista);
    salvarEstoque(empresaId, novaLista);
  }

  function handleCriarItem(e) {
    e.preventDefault();
    const qtd = Number(String(itemForm.quantidade).replace(",", ".")) || 0;
    const min = Number(String(itemForm.estoqueMinimo).replace(",", ".")) || 0;
    const custo = Number(String(itemForm.custoUnitario).replace(",", ".")) || 0;

    const novo = {
      id: `EST-${Date.now()}`,
      empresaId: String(empresaId),
      codigo: itemForm.codigo.trim() || `SKU-${String(Date.now()).slice(-4)}`,
      nome: itemForm.nome.trim(),
      categoria: itemForm.categoria,
      unidade: itemForm.unidade,
      quantidade: qtd,
      estoqueMinimo: min,
      custoUnitario: custo,
      fornecedor: itemForm.fornecedor.trim(),
      historico: [
        {
          id: `MOV-${Date.now()}`,
          data: new Date().toISOString().slice(0, 10),
          tipo: "ENTRADA",
          quantidade: qtd,
          observacao: "Cadastro inicial",
        },
      ],
    };

    const atualizada = [novo, ...itens];
    persistir(atualizada);
    setMovForm((prev) => ({ ...prev, itemId: prev.itemId || novo.id }));
    setItemForm({
      codigo: "",
      nome: "",
      categoria: "Lubrificantes",
      unidade: "L",
      quantidade: "0",
      estoqueMinimo: "5",
      custoUnitario: "",
      fornecedor: "",
    });
  }

  function handleMovimentar(e) {
    e.preventDefault();
    const qtdMov = Number(String(movForm.quantidade).replace(",", ".")) || 0;
    if (!movForm.itemId || qtdMov <= 0) return;

    const alvo = itens.find((i) => i.id === movForm.itemId);
    if (!alvo) return;

    const delta = movForm.tipo === "ENTRADA" ? qtdMov : -qtdMov;
    const novaQtd = Math.max(0, Number(alvo.quantidade || 0) + delta);

    const movimento = {
      id: `MOV-${Date.now()}`,
      data: new Date().toISOString().slice(0, 10),
      tipo: movForm.tipo,
      quantidade: qtdMov,
      veiculoId: movForm.veiculoId || "",
      observacao: movForm.observacao.trim() || (movForm.tipo === "ENTRADA" ? "Reposição" : "Consumo"),
    };

    const atualizada = itens.map((i) =>
      i.id === alvo.id
        ? { ...i, quantidade: novaQtd, historico: [movimento, ...(i.historico || [])].slice(0, 20) }
        : i
    );
    persistir(atualizada);

    const custoOperacao = qtdMov * Number(alvo.custoUnitario || 0);
    if (movForm.lancarNaDespesa && custoOperacao > 0 && typeof onRegistrarDespesa === "function") {
      onRegistrarDespesa({
        origemId: movimento.id,
        categoria: movForm.tipo === "ENTRADA" ? "estoque_compra" : "pecas_estoque",
        data: movimento.data,
        veiculoId: movForm.veiculoId || "",
        descricao: `${movForm.tipo === "ENTRADA" ? "Entrada" : "Saída"} estoque: ${alvo.nome} (${qtdMov} ${alvo.unidade})`,
        valor: custoOperacao,
      });
    }

    setMovForm((prev) => ({ ...prev, quantidade: "1", observacao: "" }));
  }

  function removerItem(id) {
    persistir(itens.filter((i) => i.id !== id));
  }

  return (
    <section className="panel" style={{ padding: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <div>
          <h2 style={{ margin: 0 }}>Estoque e Almoxarifado</h2>
          <p className="muted" style={{ margin: "4px 0 0" }}>
            Óleos, filtros, peças e pneus com controle de estoque mínimo (ID {empresaId}).
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input
            type="text"
            placeholder="Buscar SKU, nome ou categoria..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            style={{ padding: "8px 10px" }}
          />
          <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <input type="checkbox" checked={apenasBaixo} onChange={(e) => setApenasBaixo(e.target.checked)} />
            Apenas estoque mínimo
          </label>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 12, margin: "16px 0" }}>
        <div className="card" style={{ padding: 12 }}>
          <small className="muted">Itens cadastrados</small>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{resumo.totalItens}</div>
        </div>
        <div className="card" style={{ padding: 12 }}>
          <small className="muted">Alertas de mínimo</small>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{resumo.baixoEstoque}</div>
        </div>
        <div className="card" style={{ padding: 12 }}>
          <small className="muted">Valor em estoque</small>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{moedaBR(resumo.valorPatrimonial)}</div>
        </div>
      </div>

      <form onSubmit={handleCriarItem} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10, marginBottom: 18 }}>
        <div>
          <label>Código / SKU</label>
          <input type="text" placeholder="Ex.: OLE-5W30" value={itemForm.codigo} onChange={(e) => setItemForm({ ...itemForm, codigo: e.target.value })} style={{ width: "100%" }} />
        </div>
        <div>
          <label>Item</label>
          <input type="text" placeholder="Ex.: Óleo 5W30 Sintético" value={itemForm.nome} onChange={(e) => setItemForm({ ...itemForm, nome: e.target.value })} required style={{ width: "100%" }} />
        </div>
        <div>
          <label>Categoria</label>
          <select value={itemForm.categoria} onChange={(e) => setItemForm({ ...itemForm, categoria: e.target.value })} style={{ width: "100%" }}>
            <option value="Lubrificantes">Lubrificantes</option>
            <option value="Filtros">Filtros</option>
            <option value="Peças">Peças</option>
            <option value="Pneus">Pneus</option>
            <option value="Acessórios">Acessórios</option>
          </select>
        </div>
        <div>
          <label>Unidade</label>
          <select value={itemForm.unidade} onChange={(e) => setItemForm({ ...itemForm, unidade: e.target.value })} style={{ width: "100%" }}>
            <option value="L">L (Litros)</option>
            <option value="UN">UN (Unidade)</option>
            <option value="JG">JG (Jogo)</option>
          </select>
        </div>
        <div>
          <label>Saldo inicial</label>
          <input type="number" step="0.01" min="0" value={itemForm.quantidade} onChange={(e) => setItemForm({ ...itemForm, quantidade: e.target.value })} style={{ width: "100%" }} />
        </div>
        <div>
          <label>Estoque mínimo</label>
          <input type="number" step="0.01" min="0" value={itemForm.estoqueMinimo} onChange={(e) => setItemForm({ ...itemForm, estoqueMinimo: e.target.value })} style={{ width: "100%" }} />
        </div>
        <div>
          <label>Custo unitário (R$)</label>
          <input type="number" step="0.01" min="0" value={itemForm.custoUnitario} onChange={(e) => setItemForm({ ...itemForm, custoUnitario: e.target.value })} style={{ width: "100%" }} />
        </div>
        <div>
          <label>Fornecedor</label>
          <input type="text" placeholder="Opcional" value={itemForm.fornecedor} onChange={(e) => setItemForm({ ...itemForm, fornecedor: e.target.value })} style={{ width: "100%" }} />
        </div>
        <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end" }}>
          <button type="submit" className="btn-primary">Cadastrar Item</button>
        </div>
      </form>

      <form onSubmit={handleMovimentar} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10, marginBottom: 18, padding: 12, borderRadius: 8, border: "1px solid var(--borda, #d1d5db)" }}>
        <div>
          <label>Item para movimentar</label>
          <select value={movForm.itemId} onChange={(e) => setMovForm({ ...movForm, itemId: e.target.value })} style={{ width: "100%" }}>
            <option value="">Selecione...</option>
            {itens.map((i) => (
              <option key={i.id} value={i.id}>
                {i.codigo} - {i.nome} ({i.quantidade} {i.unidade})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label>Tipo</label>
          <select value={movForm.tipo} onChange={(e) => setMovForm({ ...movForm, tipo: e.target.value })} style={{ width: "100%" }}>
            <option value="SAIDA">Saída / Consumo</option>
            <option value="ENTRADA">Entrada / Compra</option>
          </select>
        </div>
        <div>
          <label>Quantidade</label>
          <input type="number" step="0.01" min="0.01" value={movForm.quantidade} onChange={(e) => setMovForm({ ...movForm, quantidade: e.target.value })} style={{ width: "100%" }} />
        </div>
        <div>
          <label>Veículo (se saída)</label>
          <select value={movForm.veiculoId} onChange={(e) => setMovForm({ ...movForm, veiculoId: e.target.value })} style={{ width: "100%" }}>
            <option value="">Almoxarifado / Geral</option>
            {veiculos.map((v, idx) => {
              const id = String(v.id || v.placa || idx);
              return (
                <option key={id} value={id}>
                  {v.placa || id}
                </option>
              );
            })}
          </select>
        </div>
        <div>
          <label>Observação</label>
          <input type="text" placeholder="OS, NF ou motivo" value={movForm.observacao} onChange={(e) => setMovForm({ ...movForm, observacao: e.target.value })} style={{ width: "100%" }} />
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
          <label style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12 }}>
            <input type="checkbox" checked={movForm.lancarNaDespesa} onChange={(e) => setMovForm({ ...movForm, lancarNaDespesa: e.target.checked })} />
            Custo
          </label>
          <button type="submit" className="btn-secondary">Lançar</button>
        </div>
      </form>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ textAlign: "left", padding: 8 }}>SKU</th>
              <th style={{ textAlign: "left", padding: 8 }}>Item</th>
              <th style={{ textAlign: "left", padding: 8 }}>Categoria</th>
              <th style={{ textAlign: "left", padding: 8 }}>Saldo</th>
              <th style={{ textAlign: "left", padding: 8 }}>Mínimo</th>
              <th style={{ textAlign: "left", padding: 8 }}>Custo Unit.</th>
              <th style={{ textAlign: "left", padding: 8 }}>Status</th>
              <th style={{ textAlign: "left", padding: 8 }}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {itensFiltrados.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ padding: 12 }} className="muted">
                  Nenhum item encontrado no almoxarifado.
                </td>
              </tr>
            ) : (
              itensFiltrados.map((item) => {
                const baixo = Number(item.quantidade || 0) <= Number(item.estoqueMinimo || 0);
                return (
                  <tr key={item.id}>
                    <td style={{ padding: 8 }}>{item.codigo}</td>
                    <td style={{ padding: 8 }}>{item.nome}</td>
                    <td style={{ padding: 8 }}>{item.categoria}</td>
                    <td style={{ padding: 8 }}>{item.quantidade} {item.unidade}</td>
                    <td style={{ padding: 8 }}>{item.estoqueMinimo} {item.unidade}</td>
                    <td style={{ padding: 8 }}>{moedaBR(item.custoUnitario)}</td>
                    <td style={{ padding: 8 }}>{baixo ? "Abaixo do mínimo" : "OK"}</td>
                    <td style={{ padding: 8 }}>
                      <button type="button" onClick={() => removerItem(item.id)}>Excluir</button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}