import React, { useEffect, useMemo, useState } from "react";

const POSICOES_PADRAO = [
    "Dianteiro Esquerdo",
    "Dianteiro Direito",
    "Traseiro Esquerdo",
    "Traseiro Direito",
    "Traseiro Interno E",
    "Traseiro Interno D",
    "Eixo Auxiliar E",
    "Eixo Auxiliar D",
];

function fmtMoeda(valor, moeda = "BRL", taxaEur = 0.16) {
    const n = Number(valor || 0);
    if (moeda === "EUR") {
        return new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" }).format(n * taxaEur);
    }
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(n);
}

export default function ModuloPneusGestao({
    veiculos = [],
    pneusFinanceiro = [],
    empresaId = "012026",
    moeda = "BRL",
    taxaEur = 0.16,
    onRegistrarCompraFinanceira,
    onNotificar,
}) {
    const storageKey = `margatto_pneus_inventario_v1_${empresaId}`;

    const [pneus, setPneus] = useState(() => {
        try {
            const salvo = localStorage.getItem(storageKey);
            if (salvo) {
                const parsed = JSON.parse(salvo);
                if (Array.isArray(parsed)) return parsed;
            }
        } catch {
            // Ignora erro de localStorage
        }
        return [
            {
                id: 1,
                codigo: "P001",
                marca: "Michelin",
                modelo: "XZE2+",
                medida: "295/80 R22.5",
                serie: "SN-9001",
                dot: "2425",
                valorCompra: 2450,
                vidaUtilEstimadaKm: 140000,
                status: "INSTALADO",
                veiculoId: veiculos[0]?.id ?? 1,
                posicao: "Dianteiro Esquerdo",
                kmInstalacao: Number(veiculos[0]?.kmAtual || 85000),
                sulcoMm: 8.0,
                calibragemPsi: 115,
                qtdRecapagens: 0,
                custoRecapagens: 0,
                historico: [{ data: "2026-12-05", tipo: "COMPRA_INSTALACAO", detalhe: "Instalado na compra" }],
            },
        ];
    });

    useEffect(() => {
        try {
            localStorage.setItem(storageKey, JSON.stringify(pneus));
        } catch {
            // Ignora erro de cota
        }
    }, [storageKey, pneus]);

    const [aba, setAba] = useState("cadastro");
    const [filtroStatus, setFiltroStatus] = useState("TODOS");
    const [busca, setBusca] = useState("");

    // Form Cadastro
    const [codigo, setCodigo] = useState("");
    const [marca, setMarca] = useState("Michelin");
    const [modelo, setModelo] = useState("X Multi");
    const [medida, setMedida] = useState("295/80 R22.5");
    const [serie, setSerie] = useState("");
    const [dot, setDot] = useState("");
    const [valorCompra, setValorCompra] = useState("1200");
    const [vidaUtilKm, setVidaUtilKm] = useState("120000");
    const [vincularFinanceiro, setVincularFinanceiro] = useState(true);
    const [veiculoCompraId, setVeiculoCompraId] = useState(veiculos[0]?.id ?? "");

    // Form Movimentação / Instalação
    const [pneuMovId, setPneuMovId] = useState("");
    const [veiculoDestinoId, setVeiculoDestinoId] = useState(veiculos[0]?.id ?? "");
    const [posicaoDestino, setPosicaoDestino] = useState(POSICOES_PADRAO[0]);
    const [kmMov, setKmMov] = useState("");
    const [acaoMov, setAcaoMov] = useState("INSTALAR");
    const [motivoDescarte, setMotivoDescarte] = useState("Sulco no limite legal");

    const mapaVeiculos = useMemo(() => {
        const m = {};
        veiculos.forEach((v) => {
            m[Number(v.id)] = v;
        });
        return m;
    }, [veiculos]);

    const kpis = useMemo(() => {
        const total = pneus.length;
        const emUso = pneus.filter((p) => p.status === "INSTALADO").length;
        const emEstoque = pneus.filter((p) => p.status === "ESTOQUE").length;
        const paraInspecao = pneus.filter(
            (p) => p.status !== "DESCARTADO" && (Number(p.sulcoMm) <= 4 || Number(p.calibragemPsi) < 95)
        ).length;
        const descartados = pneus.filter((p) => p.status === "DESCARTADO").length;
        return { total, emUso, emEstoque, paraInspecao, descartados };
    }, [pneus]);

    const pneusFiltrados = useMemo(() => {
        const termo = busca.trim().toLowerCase();
        return pneus.filter((p) => {
            if (filtroStatus !== "TODOS" && p.status !== filtroStatus) return false;
            if (!termo) return true;
            return (
                String(p.codigo || "").toLowerCase().includes(termo) ||
                String(p.marca || "").toLowerCase().includes(termo) ||
                String(p.medida || "").toLowerCase().includes(termo) ||
                String(p.serie || "").toLowerCase().includes(termo)
            );
        });
    }, [pneus, filtroStatus, busca]);

    const calcularCpk = (p) => {
        const v = p.veiculoId ? mapaVeiculos[Number(p.veiculoId)] : null;
        const kmAtualRef = Number(v?.kmAtual ?? p.kmInstalacao ?? 0);
        const kmRodado =
            p.status === "INSTALADO" && p.kmInstalacao != null
                ? Math.max(0, kmAtualRef - Number(p.kmInstalacao))
                : Number(p.kmAcumulado || 0);
        const custoTotal = Number(p.valorCompra || 0) + Number(p.custoRecapagens || 0);
        const cpk = kmRodado > 0 ? custoTotal / kmRodado : null;
        return { kmRodado, custoTotal, cpk };
    };

    const salvarPneu = (e) => {
        e.preventDefault();
        const valorNum = Math.max(0, Number(valorCompra || 0));
        const codLimpo = codigo.trim() || `P${String(pneus.length + 1).padStart(3, "0")}`;
        const hoje = new Date().toISOString().slice(0, 10);

        let lancamentoFinanceiroId = null;
        if (vincularFinanceiro && typeof onRegistrarCompraFinanceira === "function" && valorNum > 0) {
            lancamentoFinanceiroId = onRegistrarCompraFinanceira({
                veiculoId: veiculoCompraId ? Number(veiculoCompraId) : veiculos[0]?.id ?? null,
                data: hoje,
                marca: marca.trim() || "Pneu",
                medida: medida.trim() || "—",
                posicao: "Estoque / Inventário",
                valorTotal: valorNum,
                codigoPneu: codLimpo,
            });
        }

        const novo = {
            id: Date.now(),
            codigo: codLimpo,
            marca: marca.trim() || "Sem marca",
            modelo: modelo.trim() || "—",
            medida: medida.trim() || "—",
            serie: serie.trim() || "—",
            dot: dot.trim() || "—",
            valorCompra: valorNum,
            vidaUtilEstimadaKm: Math.max(1000, Number(vidaUtilKm || 120000)),
            status: "ESTOQUE",
            veiculoId: null,
            posicao: "",
            kmInstalacao: null,
            kmAcumulado: 0,
            sulcoMm: 14.0,
            calibragemPsi: 115,
            qtdRecapagens: 0,
            custoRecapagens: 0,
            lancamentoFinanceiroId,
            historico: [{ data: hoje, tipo: "CADASTRO", detalhe: `Cadastrado (${fmtMoeda(valorNum, moeda, taxaEur)})` }],
        };

        setPneus((prev) => [novo, ...prev]);
        setPneuMovId(String(novo.id));
        setCodigo("");
        setSerie("");
        setDot("");
        onNotificar?.(
            vincularFinanceiro
                ? `Pneu ${novo.codigo} cadastrado e integrado aos custos (sem duplicar).`
                : `Pneu ${novo.codigo} adicionado ao estoque.`
        );
    };

    const aplicarMovimentacao = (e) => {
        e.preventDefault();
        const alvoId = Number(pneuMovId || pneus[0]?.id);
        if (!alvoId) return;
        const hoje = new Date().toISOString().slice(0, 10);
        const vId = Number(veiculoDestinoId || veiculos[0]?.id || 0);
        const kmInformado = kmMov === "" ? Number(mapaVeiculos[vId]?.kmAtual || 0) : Number(kmMov);

        if (acaoMov === "INSTALAR" || acaoMov === "RODIZIO") {
            const conflito = pneus.find(
                (p) =>
                    Number(p.id) !== alvoId &&
                    p.status === "INSTALADO" &&
                    Number(p.veiculoId) === vId &&
                    p.posicao === posicaoDestino
            );
            if (conflito) {
                onNotificar?.(`Posição ${posicaoDestino} já ocupada pelo pneu ${conflito.codigo}.`);
                return;
            }
        }

        setPneus((prev) =>
            prev.map((p) => {
                if (Number(p.id) !== alvoId) return p;
                const trechoAnterior =
                    p.status === "INSTALADO" && p.kmInstalacao != null
                        ? Math.max(0, kmInformado - Number(p.kmInstalacao))
                        : 0;
                const kmAcumuladoNovo = Number(p.kmAcumulado || 0) + trechoAnterior;

                if (acaoMov === "DESCARTAR") {
                    return {
                        ...p,
                        status: "DESCARTADO",
                        veiculoId: null,
                        posicao: "",
                        kmInstalacao: null,
                        kmAcumulado: kmAcumuladoNovo,
                        historico: [{ data: hoje, tipo: "DESCARTE", detalhe: motivoDescarte }, ...(p.historico || [])],
                    };
                }

                if (acaoMov === "RECAPAGEM") {
                    const custoRec = 650;
                    return {
                        ...p,
                        status: "RECAPAGEM",
                        veiculoId: null,
                        posicao: "",
                        kmInstalacao: null,
                        kmAcumulado: kmAcumuladoNovo,
                        qtdRecapagens: Number(p.qtdRecapagens || 0) + 1,
                        custoRecapagens: Number(p.custoRecapagens || 0) + custoRec,
                        historico: [{ data: hoje, tipo: "RECAPAGEM", detalhe: "Enviado para recapagem" }, ...(p.historico || [])],
                    };
                }

                const placa = mapaVeiculos[vId]?.placa || `#${vId}`;
                return {
                    ...p,
                    status: "INSTALADO",
                    veiculoId: vId,
                    posicao: posicaoDestino,
                    kmInstalacao: kmInformado,
                    kmAcumulado: kmAcumuladoNovo,
                    historico: [
                        { data: hoje, tipo: acaoMov, detalhe: `${placa} · ${posicaoDestino} @ ${kmInformado} km` },
                        ...(p.historico || []),
                    ],
                };
            })
        );
        onNotificar?.("Movimentação de pneu registrada.");
    };

    return (
        <section className="panel" style={{ marginBottom: 18 }}>
            <div className="dash-card-header" style={{ flexWrap: "wrap", gap: 12 }}>
                <div>
                    <h2 style={{ margin: 0 }}>Gestão e Monitoramento de Pneus</h2>
                    <p className="muted" style={{ margin: "4px 0 0" }}>
                        Vida útil, posições, rodízio, recapagem e CPK integrados aos custos da frota ({pneusFinanceiro.length} lançamento(s) financeiros no filtro).
                    </p>
                </div>
            </div>

            <div className="metrics-grid" style={{ marginBottom: 16 }}>
                <div className="metric-card">
                    <h3>Pneus cadastrados</h3>
                    <div className="big-value">{kpis.total}</div>
                </div>
                <div className="metric-card">
                    <h3>Em utilização</h3>
                    <div className="big-value">{kpis.emUso}</div>
                </div>
                <div className="metric-card">
                    <h3>Em estoque</h3>
                    <div className="big-value">{kpis.emEstoque}</div>
                </div>
                <div className="metric-card">
                    <h3>Para inspeção</h3>
                    <div className="big-value" style={{ color: kpis.paraInspecao > 0 ? "#b91c1c" : "inherit" }}>
                        {kpis.paraInspecao}
                    </div>
                </div>
            </div>

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
                {[
                    { id: "cadastro", label: "Cadastrar pneu" },
                    { id: "movimentacao", label: "Instalação / Rodízio / Descarte" },
                    { id: "inventario", label: "Inventário & CPK" },
                ].map((item) => (
                    <button
                        key={item.id}
                        type="button"
                        className={aba === item.id ? "btn-primary" : "btn-secondary"}
                        onClick={() => setAba(item.id)}
                    >
                        {item.label}
                    </button>
                ))}
            </div>

            {aba === "cadastro" && (
                <form
                    onSubmit={salvarPneu}
                    style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 10, marginBottom: 18 }}
                >
                    <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
                        Código
                        <input value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="Ex.: P002" />
                    </label>
                    <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
                        Marca
                        <input value={marca} onChange={(e) => setMarca(e.target.value)} />
                    </label>
                    <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
                        Modelo
                        <input value={modelo} onChange={(e) => setModelo(e.target.value)} />
                    </label>
                    <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
                        Medida
                        <input value={medida} onChange={(e) => setMedida(e.target.value)} />
                    </label>
                    <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
                        Nº Série
                        <input value={serie} onChange={(e) => setSerie(e.target.value)} />
                    </label>
                    <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
                        DOT
                        <input value={dot} onChange={(e) => setDot(e.target.value)} />
                    </label>
                    <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
                        Valor compra
                        <input type="number" step="0.01" value={valorCompra} onChange={(e) => setValorCompra(e.target.value)} />
                    </label>
                    <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
                        Vida útil (km)
                        <input type="number" value={vidaUtilKm} onChange={(e) => setVidaUtilKm(e.target.value)} />
                    </label>
                    {typeof onRegistrarCompraFinanceira === "function" && (
                        <>
                            <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
                                Veículo rateio
                                <select value={veiculoCompraId} onChange={(e) => setVeiculoCompraId(e.target.value)}>
                                    {veiculos.map((v) => (
                                        <option key={v.id} value={v.id}>
                                            {v.placa} — {v.modelo}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.85rem", paddingTop: 18 }}>
                                <input
                                    type="checkbox"
                                    checked={vincularFinanceiro}
                                    onChange={(e) => setVincularFinanceiro(e.target.checked)}
                                />
                                Integrar custo na planilha
                            </label>
                        </>
                    )}
                    <div style={{ display: "flex", alignItems: "end" }}>
                        <button type="submit" className="btn-primary" style={{ width: "100%" }}>
                            Salvar Pneu
                        </button>
                    </div>
                </form>
            )}

            {aba === "movimentacao" && (
                <form
                    onSubmit={aplicarMovimentacao}
                    style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 10, marginBottom: 18 }}
                >
                    <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
                        Pneu
                        <select value={pneuMovId || pneus[0]?.id || ""} onChange={(e) => setPneuMovId(e.target.value)}>
                            {pneus.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.codigo} — {p.marca} ({p.status})
                                </option>
                            ))}
                        </select>
                    </label>
                    <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
                        Ação
                        <select value={acaoMov} onChange={(e) => setAcaoMov(e.target.value)}>
                            <option value="INSTALAR">Instalar / Transferir</option>
                            <option value="RODIZIO">Rodízio de posição</option>
                            <option value="RECAPAGEM">Enviar para recapagem</option>
                            <option value="DESCARTAR">Descartar (mantém histórico)</option>
                        </select>
                    </label>
                    <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
                        Veículo
                        <select value={veiculoDestinoId} onChange={(e) => setVeiculoDestinoId(e.target.value)}>
                            {veiculos.map((v) => (
                                <option key={v.id} value={v.id}>
                                    {v.placa} — {v.modelo}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
                        Posição
                        <select value={posicaoDestino} onChange={(e) => setPosicaoDestino(e.target.value)}>
                            {POSICOES_PADRAO.map((pos) => (
                                <option key={pos} value={pos}>
                                    {pos}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
                        KM veículo
                        <input type="number" value={kmMov} onChange={(e) => setKmMov(e.target.value)} placeholder="Auto" />
                    </label>
                    {acaoMov === "DESCARTAR" && (
                        <label style={{ display: "grid", gap: 4, fontSize: "0.85rem", fontWeight: 600 }}>
                            Motivo descarte
                            <input value={motivoDescarte} onChange={(e) => setMotivoDescarte(e.target.value)} />
                        </label>
                    )}
                    <div style={{ display: "flex", alignItems: "end" }}>
                        <button type="submit" className="btn-primary" style={{ width: "100%" }}>
                            Registrar Movimentação
                        </button>
                    </div>
                </form>
            )}

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
                <input
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                    placeholder="Buscar código, marca, medida ou série..."
                    style={{ flex: 1, minWidth: 220, padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }}
                />
                <select value={filtroStatus} onChange={(e) => setFiltroStatus(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid var(--borda)" }}>
                    <option value="TODOS">Todos ({pneus.length})</option>
                    <option value="INSTALADO">Em utilização</option>
                    <option value="ESTOQUE">Em estoque</option>
                    <option value="RECAPAGEM">Recapagem</option>
                    <option value="DESCARTADO">Descartados ({kpis.descartados})</option>
                </select>
            </div>

            <div className="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>Código</th>
                            <th>Marca / Medida</th>
                            <th>Status</th>
                            <th>Veículo / Posição</th>
                            <th>Sulco</th>
                            <th>Recap.</th>
                            <th>Custo acum.</th>
                            <th>CPK</th>
                        </tr>
                    </thead>
                    <tbody>
                        {pneusFiltrados.map((p) => {
                            const v = p.veiculoId ? mapaVeiculos[Number(p.veiculoId)] : null;
                            const { custoTotal, cpk } = calcularCpk(p);
                            return (
                                <tr key={p.id}>
                                    <td><strong>{p.codigo}</strong></td>
                                    <td>{p.marca} · {p.medida}</td>
                                    <td>{p.status}</td>
                                    <td>{v ? `${v.placa} (${p.posicao})` : "—"}</td>
                                    <td>{Number(p.sulcoMm || 0).toFixed(1)} mm</td>
                                    <td>{p.qtdRecapagens || 0}</td>
                                    <td>{fmtMoeda(custoTotal, moeda, taxaEur)}</td>
                                    <td>{cpk !== null ? fmtMoeda(cpk, moeda, taxaEur) : "—"}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </section>
    );
}