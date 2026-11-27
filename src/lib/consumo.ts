import type { Movimentacao } from "@/lib/estoque";
import { isSaidaRequisicao } from "@/lib/estoque-minimo";

const chaveDia = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Consumo diário (somente requisições liberadas) dos últimos `dias` dias corridos, incluindo hoje; dias sem consumo = 0. */
export function consumoDiario(movs: Movimentacao[], produtoId: string, dias: number, hoje = new Date()) {
  const porDia = new Map<string, number>();
  for (const m of movs) {
    if (m.produto_id !== produtoId || !isSaidaRequisicao(m)) continue;
    const k = chaveDia(new Date(m.data_movimentacao));
    porDia.set(k, (porDia.get(k) ?? 0) + Number(m.quantidade));
  }
  const out: { dia: string; quantidade: number }[] = [];
  for (let i = 0; i < dias; i++) {
    const d = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - i);
    const k = chaveDia(d);
    out.push({ dia: k, quantidade: porDia.get(k) ?? 0 });
  }
  return out;
}

export const mediaDe = (dias: { quantidade: number }[]) =>
  dias.length ? dias.reduce((s, d) => s + d.quantidade, 0) / dias.length : 0;

/** Média do mês atual: consumo do dia 1 até hoje ÷ dias decorridos. */
export const diasMesAtual = (hoje = new Date()) => hoje.getDate();
