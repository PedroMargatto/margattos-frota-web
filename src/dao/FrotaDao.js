// src/dao/FrotaDao.js
import baseData from "../data/frota-base.json";
import {
  calcularCpk,
  calcularUptimePercent,
  calcularCo2Kg,
  calcularSweetSpot,
  auditarAbastecimento
} from "../services/calculosFrota.js";

const STORAGE_KEY = "margattos_frota_estado_v1";

export class FrotaDao {
  constructor() {
    this.dados = this.#carregarEstado();
  }

  #carregarEstado() {
    try {
      const salvo = localStorage.getItem(STORAGE_KEY);
      if (!salvo) return structuredClone(baseData);
      return { ...structuredClone(baseData), ...JSON.parse(salvo) };
    } catch {
      return structuredClone(baseData);
    }
  }

  obterEstado() {
    return this.dados;
  }

  salvarEstado(novoEstado) {
    this.dados = novoEstado;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(novoEstado));
  }

  resetarEstado() {
    const padrao = structuredClone(baseData);
    this.salvarEstado(padrao);
    return padrao;
  }

  listarVeiculos({ tipo = "TODOS" } = {}) {
    const lista = this.dados.veiculos ?? [];
    if (tipo === "TODOS") return lista;
    return lista.filter((v) => v.tipo === tipo);
  }

  registrarEventoCampo(evento = {}) {
    const tipoEvento = evento.tipoEvento || "checklist";
    const statusItem = evento.statusItem || "OK";
    const veiculoId = evento.veiculoId || "VEI-01";
    const motoristaId = evento.motoristaId || "MOT-07";
    const dataIso = evento.data || new Date().toISOString().slice(0, 10);

    const odometroInicial = Number(evento.odometroInicial ?? 0);
    const odometroFinal =
      evento.odometroFinal === "" || evento.odometroFinal == null
        ? null
        : Number(evento.odometroFinal);

    if (
      odometroFinal !== null &&
      Number.isFinite(odometroFinal) &&
      odometroFinal < odometroInicial
    ) {
      return {
        ok: false,
        bloqueado: true,
        motivo: "Odômetro final menor que o odômetro inicial."
      };
    }

    const bloqueante = statusItem === "BLOQUEANTE";

    const registroConformidade = {
      id: `CONF-${Date.now()}`,
      data: dataIso,
      empresaId: this.dados.empresaId ?? "EMP-01",
      veiculoId,
      motoristaId,
      tipo: tipoEvento,
      status: bloqueante ? "critico" : statusItem === "ATENCAO" ? "atencao" : "ok",
      odometroInicial,
      odometroFinal,
      nivelEnergiaPct: Number(evento.nivelEnergiaPct ?? 100),
      termoAceito: Boolean(evento.termoAceito),
      vencimentoData: evento.vencimentoData || null,
      prazoNicDias: evento.prazoNicDias ? Number(evento.prazoNicDias) : null,
      observacao: String(evento.observacao || "").trim(),
      origem: "manual"
    };

    const manutencoesAtuais = Array.isArray(this.dados.manutencoes)
      ? this.dados.manutencoes
      : [];
    let osGerada = null;

    if (bloqueante) {
      osGerada = {
        id: `OS-AUTO-${Date.now()}`,
        data: dataIso,
        veiculoId,
        tipo: "corretiva",
        origem: "checklist_bloqueante",
        custoBrl: 0,
        horasParadas: 4,
        dtc: ["CHECKLIST_BLOQUEANTE"],
        descricao:
          registroConformidade.observacao || "Falha bloqueante na vistoria de campo"
      };
    }

    const novoEstado = {
      ...this.dados,
      conformidade: [registroConformidade, ...(this.dados.conformidade ?? [])],
      manutencoes: osGerada ? [osGerada, ...manutencoesAtuais] : manutencoesAtuais
    };

    this.salvarEstado(novoEstado);

    return {
      ok: true,
      bloqueado: bloqueante,
      registro: registroConformidade,
      osGerada
    };
  }

  obterResumoExecutivo({ origem = "TODOS", motoristaId = "TODOS" } = {}) {
    const lancamentos = (this.dados.lancamentos ?? []).filter((l) => {
      const okOrigem = origem === "TODOS" || l.origem === origem;
      const okMotorista = motoristaId === "TODOS" || l.motoristaId === motoristaId;
      return okOrigem && okMotorista;
    });

    const totalCombustivel = lancamentos
      .filter((l) => l.categoria === "combustivel")
      .reduce((acc, item) => acc + Number(item.valorBrl || 0), 0);

    const manutencoes = this.dados.manutencoes ?? [];
    const preventivaBrl = manutencoes
      .filter((m) => m.tipo === "preventiva")
      .reduce((acc, m) => acc + Number(m.custoBrl || 0), 0);
    const corretivaBrl = manutencoes
      .filter((m) => m.tipo === "corretiva")
      .reduce((acc, m) => acc + Number(m.custoBrl || 0), 0);
    const horasParadas = manutencoes.reduce(
      (acc, m) => acc + Number(m.horasParadas || 0),
      0
    );

    const kmTotal = lancamentos.reduce((acc, l) => acc + Number(l.kmRodados || 0), 0);
    const depreciacaoTotal = (this.dados.veiculos ?? []).reduce(
      (acc, v) => acc + Number(v.depreciacaoPeriodo || 0),
      0
    );

    const cpk = calcularCpk({
      custosDiretosBrl: totalCombustivel + preventivaBrl + corretivaBrl,
      depreciacaoBrl: depreciacaoTotal,
      kmRodados: kmTotal
    });

    const uptimePercent = calcularUptimePercent({
      horasJanela: Math.max(1, (this.dados.veiculos?.length || 1) * 720),
      horasParadas
    });

    return {
      totalCombustivel,
      preventivaBrl,
      corretivaBrl,
      cpk,
      uptimePercent,
      totalLancamentos: lancamentos.length
    };
  }

  gerarLinhasRelatorio(codigoRelatorio, filtros = {}) {
    const veiculosMap = new Map((this.dados.veiculos ?? []).map((v) => [v.id, v]));

    switch (codigoRelatorio) {
      case "R09":
        return (this.dados.lancamentos ?? [])
          .filter((l) => l.categoria === "combustivel")
          .map((l) => {
            const veiculo = veiculosMap.get(l.veiculoId) ?? {};
            const auditoria = auditarAbastecimento({
              litrosAbastecidos: Number(l.litros || 0),
              capacidadeTanqueL: Number(veiculo.capacidadeTanqueL || 0),
              distanciaMetros: Number(l.distanciaPostoMetros || 0)
            });
            return {
              id: l.id,
              data: l.data,
              placa: veiculo.placa ?? l.veiculoId,
              origem: l.origem,
              litros: l.litros,
              valor_brl: l.valorBrl,
              auditoria_status: auditoria.status
            };
          });

      case "R12":
        return (this.dados.veiculos ?? []).map((v) => {
          const manutAcum = (this.dados.manutencoes ?? [])
            .filter((m) => m.veiculoId === v.id)
            .reduce((acc, m) => acc + Number(m.custoBrl || 0), 0);
          return {
            placa: v.placa,
            tipo: v.tipo,
            valor_aquisicao: v.valorAquisicao,
            valor_fipe: v.valorFipe ?? v.valorResidual,
            manutencao_acumulada: manutAcum,
            recomendacao: calcularSweetSpot({
              valorFipeAtual: Number(v.valorFipe ?? v.valorResidual ?? 0),
              custoManutencaoAcumulado: manutAcum,
              valorAquisicao: Number(v.valorAquisicao || 0)
            })
          };
        });

      case "R17":
        return (this.dados.lancamentos ?? []).map((l) => {
          const veiculo = veiculosMap.get(l.veiculoId) ?? {};
          const propulsao = veiculo.propulsao ?? "diesel";
          return {
            id: l.id,
            data: l.data,
            placa: veiculo.placa ?? l.veiculoId,
            propulsao,
            co2_kg: Number(
              calcularCo2Kg({
                propulsao,
                litros: Number(l.litros || 0),
                kwh: Number(l.kwh || 0)
              }).toFixed(2)
            )
          };
        });

      default:
        return (this.dados.conformidade ?? []).map((c) => ({
          relatorio: codigoRelatorio,
          ...c,
          filtro_origem: filtros.origem ?? "TODOS"
        }));
    }
  }
}