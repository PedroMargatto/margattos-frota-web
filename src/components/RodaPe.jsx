import React, { useState } from "react";

const TEXTOS_INFO = {
  catalogoR01R18: {
    titulo: "Catálogo R01–R18 (Modelo Estático)",
    texto:
      "Prévia estática de referência dos grupos operacionais R01–R18 utilizados para padronização e consulta rápida de custos e indicadores da frota.",
  },
  manutencaoOleo: {
    titulo: "Manutenção & Óleo",
    texto:
      "Conjunto de rotinas preventivas e corretivas focadas na troca periódica de lubrificantes, filtros e inspeções para evitar quebras e paradas não programadas.",
  },
  gestaoPneus: {
    titulo: "Gestão de Pneus",
    texto:
      "A finalidade da gestão de pneus é reduzir custos operacionais, aumentar a vida útil dos pneus e garantir a segurança da frota por meio do controle rigoroso de desgaste, calibragem, rodízio e recapagem.",
  },
  rateioBrlEur: {
    titulo: "Rateio BRL / EUR",
    texto:
      "O rateio BRL/EUR é o cálculo usado para converter e dividir valores ou despesas originalmente em Real (BRL) para Euro (EUR), ou vice-versa, aplicando uma taxa de câmbio específica.",
  },
  quemSomos: {
    titulo: "Quem somos",
    texto:
      "A Margatto's Frotas é uma plataforma de gestão de frotas, controle de custos operacionais, indicadores de BI e governança com rastreabilidade ponta a ponta.",
  },
  multiEmpresa: {
    titulo: "Multi-empresa",
    texto:
      "É a capacidade de um único sistema gerenciar as operações de várias empresas, filiais ou clientes diferentes de forma centralizada, mas com dados totalmente isolados.",
  },
  boasPraticas: {
    titulo: "Boas práticas",
    texto:
      "Recomendações de registro diário, conferência de abastecimentos, manutenção preventiva e auditoria de custos por veículo.",
  },
  integridadeGovernanca: {
    titulo: "Integridade & Governança",
    texto:
      "A finalidade da integridade e governança é garantir transparência, conformidade legal e rastreabilidade nas decisões por meio de regras claras, auditoria, prevenção a fraudes e responsabilidade na gestão.",
  },
  privacidade: {
    titulo: "Política de Privacidade",
    texto:
      "Os dados inseridos na plataforma são tratados com foco em segurança, isolamento multi-empresa e uso estritamente operacional e de contato comercial solicitado.",
  },
  termos: {
    titulo: "Termos de Uso",
    texto:
      "Condições gerais de acesso, uso dos módulos operacionais, responsabilidade pelas credenciais e integridade dos registros lançados.",
  },
};

export default function RodaPe({
  onNavegarSecao,
  onAbrirIntegridade,
  onSolicitarAcesso,
}) {
  const [infoModal, setInfoModal] = useState(null);
  const [leadModo, setLeadModo] = useState(null); // "parceria" | "demo" | "contato" | "ouvidoria"
  const [enviado, setEnviado] = useState(false);
  const [form, setForm] = useState({
    nome: "",
    cargo: "",
    email: "",
    telefone: "",
    empresa: "",
    cidadeUf: "",
  });

  const irParaSecao = (e, id) => {
    e.preventDefault();
    if (typeof onNavegarSecao === "function") {
      onNavegarSecao(id);
      return;
    }
    const alvo = document.getElementById(id);
    if (alvo) alvo.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const abrirInfo = (e, chave) => {
    e.preventDefault();
    setInfoModal(TEXTOS_INFO[chave] || null);
  };

  const abrirLead = (e, modo) => {
    e.preventDefault();
    setEnviado(false);
    setLeadModo(modo);
  };

  const enviarFormulario = (e) => {
    e.preventDefault();
    setEnviado(true);
  };

  const fecharLead = () => {
    setLeadModo(null);
    setEnviado(false);
    setForm({
      nome: "",
      cargo: "",
      email: "",
      telefone: "",
      empresa: "",
      cidadeUf: "",
    });
  };

  const titulosLead = {
    parceria: {
      titulo: "Seja parceiro",
      subtitulo: "Triagem rápida para avaliar parceria comercial.",
      botao: "Enviar solicitação",
    },
    demo: {
      titulo: "Solicitar demonstração",
      subtitulo: "Preencha o essencial para agendarmos uma apresentação.",
      botao: "Pedir demo",
    },
    contato: {
      titulo: "Contato",
      subtitulo: "Envie seus dados para retornarmos o contato.",
      botao: "Enviar mensagem",
    },
    ouvidoria: {
      titulo: "Ouvidoria",
      subtitulo: "Canal direto para sugestões, relatos ou solicitações.",
      botao: "Registrar contato",
    },
  };

  return (
    <>
      <footer id="rodape-institucional" className="site-footer rodape-colunas">
        <div className="rodape-container">
          <div className="rodape-grid">
            <div className="rodape-marca">
              <div className="rodape-logo">Margatto&apos;s Frotas</div>
              <p className="rodape-descricao">
                Plataforma de gestão de frotas, custos operacionais, indicadores BI
                e governança com rastreabilidade ponta a ponta.
              </p>
              <div className="rodape-sociais" aria-label="Redes sociais">
                <button type="button" className="rodape-social-btn" aria-label="LinkedIn" disabled>
                  in
                </button>
                <button type="button" className="rodape-social-btn" aria-label="YouTube" disabled>
                  YT
                </button>
                <button type="button" className="rodape-social-btn" aria-label="Instagram" disabled>
                  IG
                </button>
              </div>
            </div>

            <div className="rodape-coluna">
              <h4>Produto</h4>
              <ul>
                <li>
                  <button type="button" className="botao-ref botao-ref--link" onClick={(e) => irParaSecao(e, "demonstracao-bi")}>
                    Dashboard BI
                  </button>
                </li>
                <li>
                  <button type="button" className="botao-ref botao-ref--link" onClick={(e) => irParaSecao(e, "simulador-home")}>
                    Simulador de Custos
                  </button>
                </li>
                <li>
                  <button type="button" className="botao-ref botao-ref--link" onClick={(e) => abrirInfo(e, "catalogoR01R18")}>
                    Catálogo R01–R18
                  </button>
                </li>
                <li>
                  <button type="button" className="botao-ref botao-ref--link" onClick={(e) => abrirInfo(e, "manutencaoOleo")}>
                    Manutenção &amp; Óleo
                  </button>
                </li>
                <li>
                  <button type="button" className="botao-ref botao-ref--link" onClick={(e) => abrirInfo(e, "gestaoPneus")}>
                    Gestão de Pneus
                  </button>
                </li>
                <li>
                  <button type="button" className="botao-ref botao-ref--link" onClick={(e) => abrirInfo(e, "rateioBrlEur")}>
                    Rateio BRL / EUR
                  </button>
                </li>
              </ul>
            </div>

            <div className="rodape-coluna">
              <h4>Empresa</h4>
              <ul>
                <li>
                  <button type="button" className="botao-ref botao-ref--link" onClick={(e) => abrirInfo(e, "quemSomos")}>
                    Quem somos
                  </button>
                </li>
                <li>
                  <button type="button" className="botao-ref botao-ref--link" onClick={(e) => abrirInfo(e, "multiEmpresa")}>
                    Multi-empresa
                  </button>
                </li>
                <li>
                  <button type="button" className="botao-ref botao-ref--link" onClick={(e) => abrirLead(e, "parceria")}>
                    Seja parceiro
                  </button>
                </li>
                <li>
                  <button type="button" className="botao-ref botao-ref--link" onClick={(e) => abrirLead(e, "demo")}>
                    Solicitar demo
                  </button>
                </li>
              </ul>
            </div>

            <div className="rodape-coluna">
              <h4>Recursos</h4>
              <ul>
                <li>
                  <button type="button" className="botao-ref botao-ref--link" onClick={(e) => abrirInfo(e, "boasPraticas")}>
                    Boas práticas
                  </button>
                </li>
                <li>
                  <button type="button" className="botao-ref botao-ref--link" onClick={(e) => irParaSecao(e, "demonstracao-bi")}>
                    Indicadores
                  </button>
                </li>
                <li>
                  <button type="button" className="botao-ref botao-ref--link" onClick={(e) => abrirLead(e, "ouvidoria")}>
                    Ouvidoria
                  </button>
                </li>
                <li>
                  <button type="button" className="botao-ref botao-ref--link" onClick={(e) => abrirLead(e, "contato")}>
                    Contato
                  </button>
                </li>
              </ul>
            </div>

            <div className="rodape-coluna">
              <h4>Legal</h4>
              <ul>
                <li>
                  <button type="button" className="botao-ref botao-ref--link" onClick={(e) => abrirInfo(e, "integridadeGovernanca")}>
                    Integridade &amp; Governança
                  </button>
                </li>
                <li>
                  <button type="button" className="botao-ref botao-ref--link" onClick={(e) => abrirInfo(e, "privacidade")}>
                    Política de Privacidade
                  </button>
                </li>
                <li>
                  <button type="button" className="botao-ref botao-ref--link" onClick={(e) => abrirInfo(e, "termos")}>
                    Termos de Uso
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="rodape-base">
            <span>© 2026 Margatto&apos;s Frotas. Todos os direitos reservados.</span>
            <button type="button" className="botao-ref botao-ref--link" onClick={(e) => abrirInfo(e, "privacidade")}>
              Privacidade
            </button>
          </div>
        </div>
      </footer>

      {/* Modal informativo (Produto, Empresa, Recursos, Legal) */}
      {infoModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setInfoModal(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(13, 27, 42, 0.72)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            zIndex: 9999,
          }}
        >
          <div
            className="panel"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: 480,
              background: "#fff",
              color: "#0d1b2a",
              borderRadius: 12,
              padding: 24,
            }}
          >
            <h3 style={{ marginTop: 0 }}>{infoModal.titulo}</h3>
            <p style={{ lineHeight: 1.5, marginBottom: 20 }}>{infoModal.texto}</p>
            <button
              type="button"
              className="botao-ref botao-ref--primario"
              onClick={() => setInfoModal(null)}
            >
              Fechar
            </button>
          </div>
        </div>
      )}

      {/* Modal de formulário rápido (Seja parceiro, Solicitar demo, Contato, Ouvidoria) */}
      {leadModo && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={fecharLead}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(13, 27, 42, 0.72)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            zIndex: 9999,
          }}
        >
          <form
            className="panel"
            onSubmit={enviarFormulario}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: 460,
              background: "#fff",
              color: "#0d1b2a",
              borderRadius: 12,
              padding: 24,
              display: "grid",
              gap: 12,
            }}
          >
            <h3 style={{ margin: 0 }}>{titulosLead[leadModo].titulo}</h3>
            <p style={{ margin: 0, fontSize: "0.9rem", opacity: 0.8 }}>
              {titulosLead[leadModo].subtitulo}
            </p>

            {enviado ? (
              <div style={{ display: "grid", gap: 12 }}>
                <p style={{ margin: 0, fontWeight: 600 }}>
                  Solicitação registrada! Em breve entraremos em contato.
                </p>
                <button
                  type="button"
                  className="botao-ref botao-ref--primario"
                  onClick={fecharLead}
                >
                  Fechar
                </button>
              </div>
            ) : (
              <>
                <input
                  required
                  placeholder="Nome completo"
                  value={form.nome}
                  onChange={(e) => setForm({ ...form, nome: e.target.value })}
                  style={{ padding: 10, borderRadius: 8, border: "1px solid #cbd5e1" }}
                />
                <input
                  placeholder="Cargo / Função (ex.: Proprietário, Sócio)"
                  value={form.cargo}
                  onChange={(e) => setForm({ ...form, cargo: e.target.value })}
                  style={{ padding: 10, borderRadius: 8, border: "1px solid #cbd5e1" }}
                />
                <input
                  required
                  type="email"
                  placeholder="E-mail corporativo"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  style={{ padding: 10, borderRadius: 8, border: "1px solid #cbd5e1" }}
                />
                <input
                  required
                  placeholder="Telefone / WhatsApp"
                  value={form.telefone}
                  onChange={(e) => setForm({ ...form, telefone: e.target.value })}
                  style={{ padding: 10, borderRadius: 8, border: "1px solid #cbd5e1" }}
                />
                <input
                  required
                  placeholder="Nome da empresa"
                  value={form.empresa}
                  onChange={(e) => setForm({ ...form, empresa: e.target.value })}
                  style={{ padding: 10, borderRadius: 8, border: "1px solid #cbd5e1" }}
                />
                <input
                  placeholder="Cidade / UF"
                  value={form.cidadeUf}
                  onChange={(e) => setForm({ ...form, cidadeUf: e.target.value })}
                  style={{ padding: 10, borderRadius: 8, border: "1px solid #cbd5e1" }}
                />

                <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 4 }}>
                  <button
                    type="button"
                    className="botao-ref"
                    onClick={fecharLead}
                    style={{ padding: "10px 14px" }}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="botao-ref botao-ref--primario">
                    {titulosLead[leadModo].botao}
                  </button>
                </div>
              </>
            )}
          </form>
        </div>
      )}
    </>
  );
}
```[cite: 4, 6]

Depois de colar em `src/components/RodaPe.jsx`, corre no terminal:

```cmd
npm run build && git add src\components\RodaPe.jsx && git commit -m "feat: modal de Integridade e Governanca no RodaPe" && git push origin main