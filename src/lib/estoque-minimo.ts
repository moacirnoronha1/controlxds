import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Movimentacao, Produto } from "@/lib/estoque";

export const LEAD_TIME_DIAS = 10;
export const JANELA_MEDIA_DIAS = 10;

type MovConsumo = Pick<Movimentacao, "produto_id" | "tipo" | "quantidade" | "data_movimentacao" | "observacao">;
type ProdutoMinimo = Pick<Produto, "id" | "unidade_medida" | "estoque_atual" | "estoque_minimo" | "dias_seguranca">;

/** Saída gerada por requisição liberada (observação criada pela RPC liberar_requisicao). */
export function isSaidaRequisicao(m: Pick<Movimentacao, "tipo" | "observacao">) {
  return m.tipo === "saida" && /^REQUISIÇÃO LIBERADA #/.test((m.observacao ?? "").toUpperCase());
}

/** Arredonda para cima respeitando a unidade: peso/volume em 0,1; demais em unidades inteiras. */
export function arredondarParaCima(valor: number, unidade: string) {
  const casas = ["kg", "l"].includes(unidade.trim().toLowerCase()) ? 1 : 0;
  const f = 10 ** casas;
  return Math.ceil(Math.round(valor * f * 1e6) / 1e6) / f;
}

/** Primeiro instante da janela: 10 dias corridos incluindo hoje (mesma janela da "Média 10d"). */
export function inicioJanela(hoje = new Date()) {
  return new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - (JANELA_MEDIA_DIAS - 1));
}

export type MinimoInfo = {
  /** null = sem consumo em requisições liberadas na janela ("Média indisponível"). */
  mediaDiaria: number | null;
  diasSeguranca: number;
  /** null quando não há histórico suficiente — nunca vira zero automático. */
  minimoAuto: number | null;
  minimoManual: number;
  /** Mínimo usado nos alertas: o maior entre o manual e o automático; null se nenhum existir. */
  minimoEfetivo: number | null;
  /** Quanto falta para voltar ao mínimo. */
  reposicao: number;
  baixo: boolean;
};

/**
 * Estoque mínimo automático =
 *   média diária de consumo (requisições liberadas, últimos 10 dias)
 *   × (lead time 10 dias + dias de segurança opcionais do produto)
 */
export function calcularMinimos(
  produtos: ProdutoMinimo[],
  movs: MovConsumo[],
  hoje = new Date(),
): Map<string, MinimoInfo> {
  const cutoff = inicioJanela(hoje).getTime();

  const totalPorProduto = new Map<string, number>();
  for (const m of movs) {
    if (!isSaidaRequisicao(m)) continue;
    if (new Date(m.data_movimentacao).getTime() < cutoff) continue;
    totalPorProduto.set(
      m.produto_id,
      (totalPorProduto.get(m.produto_id) ?? 0) + Number(m.quantidade),
    );
  }

  const out = new Map<string, MinimoInfo>();
  for (const p of produtos) {
    const total = totalPorProduto.get(p.id) ?? 0;
    const mediaDiaria = total > 0 ? total / JANELA_MEDIA_DIAS : null;
    const diasSeguranca = Number(p.dias_seguranca ?? 0) || 0;
    const minimoAuto =
      mediaDiaria === null
        ? null
        : arredondarParaCima(mediaDiaria * (LEAD_TIME_DIAS + diasSeguranca), p.unidade_medida);
    const minimoManual = Number(p.estoque_minimo) || 0;
    const minimoEfetivo =
      minimoAuto === null && minimoManual <= 0 ? null : Math.max(minimoManual, minimoAuto ?? 0);
    const atual = Number(p.estoque_atual) || 0;
    const baixo = minimoEfetivo !== null && atual <= minimoEfetivo;
    out.set(p.id, {
      mediaDiaria,
      diasSeguranca,
      minimoAuto,
      minimoManual,
      minimoEfetivo,
      reposicao:
        minimoEfetivo !== null && atual < minimoEfetivo
          ? arredondarParaCima(minimoEfetivo - atual, p.unidade_medida)
          : 0,
      baixo,
    });
  }
  return out;
}

/** Texto do mínimo para telas e relatórios. */
export function textoMinimoAuto(info: MinimoInfo | undefined, unidade = "") {
  if (!info || info.minimoAuto === null) return "Média indisponível";
  return `${info.minimoAuto.toLocaleString("pt-BR")} ${unidade}`.trim();
}

/**
 * Mínimos de todos os produtos, lendo todo o consumo da janela direto do banco
 * (não depende do limite de linhas das telas de histórico).
 */
export function useMinimos(produtos: Produto[]) {
  const { data: movs = [] } = useQuery({
    queryKey: ["movimentacoes", "consumo-minimo"],
    queryFn: async () => {
      const desde = inicioJanela().toISOString();
      const BLOCO = 1000;
      const todas: MovConsumo[] = [];
      for (let inicio = 0; ; inicio += BLOCO) {
        const { data, error } = await supabase
          .from("movimentacoes")
          .select("id, produto_id, tipo, quantidade, data_movimentacao, observacao")
          .eq("tipo", "saida")
          .gte("data_movimentacao", desde)
          .order("id")
          .range(inicio, inicio + BLOCO - 1);
        if (error) throw error;
        todas.push(...((data ?? []) as MovConsumo[]));
        if (!data || data.length < BLOCO) break;
      }
      return todas;
    },
  });
  return useMemo(() => calcularMinimos(produtos, movs), [produtos, movs]);
}
