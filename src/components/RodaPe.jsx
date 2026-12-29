import React from "react";

export default function RodaPe({
  onNavegarSecao,
  onAbrirIntegridade,
  onSolicitarAcesso,
}) {
  const irParaSecao = (e, id) => {
    e.preventDefault();
    if (typeof onNavegarSecao === "function") {
      onNavegarSecao(id);
      return;
    }
    const alvo = document.getElementById(id);
    if (alvo) alvo.scrollIntoView({ behavior: "smooth" });
  };

  const abrirIntegridade = (e) => {
    e.preventDefault();
    if (typeof onAbrirIntegridade === "function") {
      onAbrirIntegridade();
    }
  };

  const abrirAcesso = (e, modulo = "veiculos", perfil = "operacao") => {
    e.preventDefault();
    if (typeof onSolicitarAcesso === "function") {
      onSolicitarAcesso(modulo, perfil);
    }
  };

  return (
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
              <li><a href="#demonstracao-bi" onClick={(e) => irParaSecao(e, "demonstracao-bi")}>Dashboard BI</a></li>
              <li><a href="#simulador-home" onClick={(e) => irParaSecao(e, "simulador-home")}>Simulador de Custos</a></li>
              <li><a href="#catalogo-r01-r18" onClick={(e) => abrirAcesso(e, "relatorios", "gestor")}>Catálogo R01–R18</a></li>
              <li><a href="#manutencao" onClick={(e) => abrirAcesso(e, "manutencoes", "operacao")}>Manutenção &amp; Óleo</a></li>
              <li><a href="#pneus" onClick={(e) => abrirAcesso(e, "pneus", "operacao")}>Gestão de Pneus</a></li>
              <li><a href="#rateio" onClick={(e) => abrirAcesso(e, "rateio", "contador")}>Rateio BRL / EUR</a></li>
            </ul>
          </div>

          <div className="rodape-coluna">
            <h4>Empresa</h4>
            <ul>
              <li><a href="#sobre" onClick={(e) => irParaSecao(e, "demonstracao-bi")}>Quem somos</a></li>
              <li><a href="#multi-empresa" onClick={(e) => abrirAcesso(e, "empresas", "admin")}>Multi-empresa</a></li>
              <li><a href="#parceiros" onClick={(e) => abrirAcesso(e, "veiculos", "operacao")}>Seja parceiro</a></li>
              <li><a href="#demonstracao" onClick={(e) => abrirAcesso(e, "veiculos", "operacao")}>Solicitar demo</a></li>
            </ul>
          </div>

          <div className="rodape-coluna">
            <h4>Recursos</h4>
            <ul>
              <li><a href="#guias" onClick={(e) => irParaSecao(e, "demonstracao-bi")}>Boas práticas</a></li>
              <li><a href="#indicadores" onClick={(e) => irParaSecao(e, "demonstracao-bi")}>Indicadores</a></li>
              <li><a href="#ouvidoria" onClick={abrirIntegridade}>Ouvidoria</a></li>
              <li><a href="#contato" onClick={(e) => abrirAcesso(e, "veiculos", "operacao")}>Contato</a></li>
            </ul>
          </div>

          <div className="rodape-coluna">
            <h4>Legal</h4>
            <ul>
              <li><a href="#integridade" onClick={abrirIntegridade}>Integridade &amp; Governança</a></li>
              <li><a href="#privacidade" onClick={abrirIntegridade}>Política de Privacidade</a></li>
              <li><a href="#termos" onClick={abrirIntegridade}>Termos de Uso</a></li>
            </ul>
          </div>
        </div>

        <div className="rodape-base">
          <span>© 2026 Margatto&apos;s Frotas. Todos os direitos reservados.</span>
          <a href="#privacidade" onClick={abrirIntegridade}>Privacidade</a>
        </div>
      </div>
    </footer>
  );
}