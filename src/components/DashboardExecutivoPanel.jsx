import React, { useMemo } from "react";
import {
  calcularMetricasDashboard,
  formatarMoeda,
} from "../services/dashboardMetrics";
import "../styles/dashboard-executivo.css";

function GraficoBarrasMensal({ serie = [], moeda = "BRL" }) {
  if (!serie.length) {
    return (
      <p className="dash-vazio">
        Sem lançamentos mensais suficientes para montar o gráfico.
      </p>
    );
  }

  const maxValor = Math.max(
    1,
    ...serie.map((item) => Math.max(item.combustivel, item.manutencao))
  );

  return (
    <div className="dash-grafico" role="img" aria-label="Gasto mensal">
      <div className="dash-legenda">
        <span><i className="dot dot-comb" /> Combustível</span>
        <span><i className="dot dot-manut" /> Manutenção</span>
      </div>
      <div className="dash-barras">
        {serie.map((item) => {
          const pctComb = Math.round((item.combustivel / maxValor) * 100);
          const pctManut = Math.round((item.manutencao / maxValor) * 100);
          return (
            <div className="dash-barra-grupo" key={item.mes}>
              <div className="dash-barra-par">
                <div
                  className="barra barra-comb"
                  style={{ height: `${pctComb}%` }}
                  title={`Combustível (${item.mes}): ${formatarMoeda(item.combustivel, moeda)}`}
                />
                <div
                  className="barra barra-manut"
                  style={{ height: `${pctManut}%` }}
                  title={`Manutenção (${item.mes}): ${formatarMoeda(item.manutencao, moeda)}`}
                />
              </div>
              <span className="dash-mes">{item.mes}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function DashboardExecutivoPanel({
  dadosFrota = {},
  empresaId = null,
  empresaNome = "Empresa ativa",
  moeda = "BRL",
  taxaEur = 0.16,
  periodoMes = "TODOS",
  onChangePeriodo,
  onAbrirRelatorio,
  dtoResumo = null,
}) {
  const metricas = useMemo(
    () =>
      calcularMetricasDashboard(dadosFrota, {
        empresaId,
        moeda,
        taxaEur,
        periodoMes,
      }),
    [dadosFrota, empresaId, moeda, taxaEur, periodoMes]
  );

  const statusEntries = Object.entries(metricas.porStatus || {});

  return (
    <section className="dash-executivo" aria-label="Dashboard Executivo">
      <header className="dash-header">
        <div>
          <h2>Dashboard Executivo — {empresaNome}</h2>
          <p className="dash-subtitulo">
            Consolidado sincronizado com o catálogo R01–R18 ({moeda})
            {dtoResumo?.origem ? ` · Fonte: ${dtoResumo.origem}` : ""}
          </p>
        </div>

        <div className="dash-acoes no-print">
          <label className="dash-filtro">
            <span>Competência</span>
            <select
              value={periodoMes}
              onChange={(e) => onChangePeriodo?.(e.target.value)}
            >
              <option value="TODOS">Geral (todos os meses)</option>
              {metricas.mesesDisponiveis.map((mes) => (
                <option key={mes} value={mes}>
                  {mes}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className="btn-secundario"
            onClick={() => window.print()}
          >
            Imprimir / PDF
          </button>
        </div>
      </header>

      <div className="dash-kpis">
        <article className="kpi-card">
          <span>Veículos na frota</span>
          <strong>{metricas.totalVeiculos}</strong>
          <small>{metricas.kmTotal.toLocaleString("pt-PT")} km acumulados</small>
        </article>

        <article className="kpi-card">
          <span>Combustível</span>
          <strong>{formatarMoeda(metricas.totalCombustivel, moeda)}</strong>
          <small>{metricas.totalLitros.toLocaleString("pt-PT")} L / kWh</small>
        </article>

        <article className="kpi-card">
          <span>Manutenção</span>
          <strong>{formatarMoeda(metricas.totalManutencao, moeda)}</strong>
          <small>Custo total: {formatarMoeda(metricas.custoTotal, moeda)}</small>
        </article>

        <article className="kpi-card">
          <span>Custo médio / km</span>
          <strong>{formatarMoeda(metricas.custoPorKm, moeda)}</strong>
          <small>Base: frota ativa</small>
        </article>
      </div>

      <div className="dash-grid-principal">
        <article className="dash-card">
          <h3>Combustível vs. Manutenção por mês</h3>
          <GraficoBarrasMensal serie={metricas.serieMensal} moeda={moeda} />
        </article>

        <article className="dash-card">
          <h3>Status da frota</h3>
          {statusEntries.length === 0 ? (
            <p className="dash-vazio">Nenhum veículo cadastrado para o filtro.</p>
          ) : (
            <ul className="dash-lista-status">
              {statusEntries.map(([status, qtd]) => (
                <li key={status}>
                  <span>{status}</span>
                  <strong>{qtd}</strong>
                </li>
              ))}
            </ul>
          )}

          <h3 className="dash-mt">Atalhos R01–R18</h3>
          <div className="dash-atalhos no-print">
            {metricas.alertas.length === 0 ? (
              <button
                type="button"
                className="btn-atalho"
                onClick={() => onAbrirRelatorio?.("R01")}
              >
                R01 — Visão geral da frota
              </button>
            ) : (
              metricas.alertas.map((alerta) => (
                <button
                  key={alerta.codigo}
                  type="button"
                  className={`btn-atalho is-${alerta.severidade}`}
                  onClick={() => onAbrirRelatorio?.(alerta.codigo)}
                >
                  {alerta.codigo} — {alerta.titulo}
                </button>
              ))
            )}
          </div>
        </article>
      </div>

      <article className="dash-card dash-mt">
        <h3>Top veículos por custo acumulado</h3>
        {metricas.topVeiculosCusto.length === 0 ? (
          <p className="dash-vazio">Sem custos registrados por veículo.</p>
        ) : (
          <div className="dash-tabela-wrap">
            <table className="dash-tabela">
              <thead>
                <tr>
                  <th>Placa</th>
                  <th>Modelo</th>
                  <th>Status</th>
                  <th>Km atual</th>
                  <th>Custo / km</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {metricas.topVeiculosCusto.map((v) => (
                  <tr key={v.id}>
                    <td><strong>{v.placa}</strong></td>
                    <td>{v.modelo}</td>
                    <td>{v.status}</td>
                    <td>{v.kmAtual.toLocaleString("pt-PT")}</td>
                    <td>{formatarMoeda(v.custoPorKm, moeda)}</td>
                    <td><strong>{formatarMoeda(v.custoTotal, moeda)}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </article>
    </section>
  );
}