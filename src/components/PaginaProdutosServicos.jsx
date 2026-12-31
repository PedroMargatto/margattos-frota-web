import React, { useState } from "react";
import SimuladorHomeFrota from "./SimuladorHomeFrota";

const DEMO_MODULOS = {
  visao: {
    titulo: "Visão Geral & Custos Operacionais",
    descricao:
      "Acompanhe KM rodado, status da frota, vencimentos de CNH, depreciação e rateio por veículo.",
    destaques: [
      { titulo: "Controle de Frota", detalhe: "Disponível, em rota e manutenção" },
      { titulo: "Checklist Digital", detalhe: "Saída, retorno e ocorrências" },
      { titulo: "Rateio Contábil", detalhe: "BRL / EUR com histórico" },
    ],
  },
  pneus: {
    titulo: "Controle de Pneus & Troca de Óleo",
    descricao:
      "Registre posições, medidas, marcas e alertas automáticos de troca de óleo por data e KM.",
    destaques: [
      { titulo: "Alertas Preventivos", detalhe: "Dias e KM restantes" },
      { titulo: "Mão de Obra + Peças", detalhe: "Revisões detalhadas" },
      { titulo: "Encargos Anuais", detalhe: "IPVA, seguro e CRLV" },
    ],
  },
  combustivel: {
    titulo: "Combustível & Consumo",
    descricao:
      "Módulo próprio para abastecimentos em diesel, gasolina ou elétrica, separado da manutenção.",
    destaques: [
      { titulo: "Litros / kWh", detalhe: "Lançamento por veículo" },
      { titulo: "Custo por Rota", detalhe: "Base para BI e metas" },
      { titulo: "Auditoria", detalhe: "Histórico exportável" },
    ],
  },
  relatorios: {
    titulo: "Catálogo Gerencial R01–R18",
    descricao:
      "Relatórios operacionais, financeiros, fiscais e de conformidade prontos para consulta.",
    destaques: [
      { titulo: "R01–R08", detalhe: "Cadastro, rotas e vistorias" },
      { titulo: "R09–R14", detalhe: "Preventivas, custos e depreciação" },
      { titulo: "R15–R18", detalhe: "Consumo e indicadores BI" },
    ],
  },
};

export default function PaginaProdutosServicos({ onVoltarInicio }) {
  const [abaDemo, setAbaDemo] = useState("visao");
  const demoAtual = DEMO_MODULOS[abaDemo] || DEMO_MODULOS.visao;

  return (
    <div style={{ maxWidth: 1120, margin: "0 auto", padding: "24px 16px" }}>
      <div
        className="dash-card-header"
        style={{ marginBottom: 20, flexWrap: "wrap", gap: 12 }}
      >
        <div>
          <h2 style={{ margin: 0 }}>Produtos e Serviços</h2>
          <p className="muted" style={{ margin: "4px 0 0" }}>
            Conheça as soluções do Margatto&apos;s Frotas para sua operação.
          </p>
        </div>
        {typeof onVoltarInicio === "function" && (
          <button type="button" className="btn-secondary" onClick={onVoltarInicio}>
            Voltar ao início
          </button>
        )}
      </div>

      {/* Dois cards lado a lado */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: 18,
          marginBottom: 28,
        }}
      >
        <article className="panel" style={{ margin: 0 }}>
          <h3 style={{ marginTop: 0 }}>Gestão de Frota</h3>
          <p className="muted" style={{ lineHeight: 1.6, marginBottom: 0 }}>
            Gerenciar veículos não precisa ser complicado. Com um sistema integrado que
            centraliza o controle, o monitoramento e a análise de desempenho, você
            acompanha cada etapa da operação em tempo real. Tenha relatórios estratégicos
            sempre à mão e ganhe segurança para planejar e otimizar sua frota,
            independentemente do porte da sua empresa.
          </p>
        </article>

        <article className="panel" style={{ margin: 0 }}>
          <h3 style={{ marginTop: 0 }}>Gestão Manutenção</h3>
          <p className="muted" style={{ lineHeight: 1.6, marginBottom: 0 }}>
            Evite imprevistos e gastos desnecessários com uma gestão inteligente de
            oficinas e revisões. Acompanhe de perto cada manutenção preventiva ou
            corretiva e tenha em mãos relatórios detalhados sobre estoque, compras e
            orçamentos. Uma visão clara para você planejar revisões no prazo certo e
            manter sua frota rodando com máxima performance.
          </p>
        </article>
      </div>

      {/* Demonstração dos módulos */}
      <section id="demonstracao-bi" className="dashboard-showcase">
        <div className="dashboard-showcase-header">
          <h2>O que existe dentro da plataforma</h2>
          <span className="demo-badge">Visão demonstrativa</span>
        </div>
        <div className="dash-shell">
          <div className="dash-sidebar">
            <div className="dash-sidebar-title">Módulos do Software</div>
            {Object.entries(DEMO_MODULOS).map(([key, mod]) => (
              <button
                key={key}
                type="button"
                className={`dash-side-btn ${abaDemo === key ? "active" : ""}`}
                onClick={() => setAbaDemo(key)}
              >
                <span>{mod.titulo}</span>
                <span>›</span>
              </button>
            ))}
          </div>
          <div className="dash-main">
            <div className="dash-card">
              <div className="dash-card-header">
                <h4>{demoAtual.titulo}</h4>
              </div>
              <p className="muted">{demoAtual.descricao}</p>
              <div className="dash-demo-chips">
                {demoAtual.destaques.map((item) => (
                  <div key={item.titulo} className="dash-demo-chip">
                    <strong>{item.titulo}</strong>
                    <span>{item.detalhe}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Simulador rápido */}
      <SimuladorHomeFrota />
    </div>
  );
}