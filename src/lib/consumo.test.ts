import { describe, it, expect } from "vitest";
import { consumoDiario, mediaDe } from "./consumo";
import type { Movimentacao } from "./estoque";

const mov = (tipo: string, obs: string, q: number, d: Date) =>
  ({ produto_id: "p", tipo, observacao: obs, quantidade: q, data_movimentacao: d.toISOString() }) as unknown as Movimentacao;
const hoje = new Date(2026, 10, 27, 12);
const dia = (n: number) => new Date(2026, 10, 27 - n, 10);

describe("consumo", () => {
  it("conta só requisições liberadas e divide pelos dias, com zero nos dias sem consumo", () => {
    const movs = [
      mov("saida", "Requisição Liberada #10", 6, dia(0)),
      mov("saida", "Requisição Liberada #11 (sem lote)", 4, dia(3)),
      mov("saida", "Ajuste aprovado - AJUSTE", 100, dia(1)),
      mov("saida", "AVARIA x", 50, dia(1)),
      mov("emprestimo_saida", "Requisição Liberada #12", 50, dia(1)),
      mov("saida", "Requisição Liberada #13", 9, dia(5)),
    ];
    const d5 = consumoDiario(movs, "p", 5, hoje);
    expect(d5.map((d) => d.quantidade)).toEqual([6, 0, 0, 4, 0]);
    expect(mediaDe(d5)).toBe(2);
  });
});
