import { describe, it, expect } from "vitest";
import { calcularMinimos } from "./estoque-minimo";

const hoje = new Date(2026, 11, 3, 12);
const dia = (n: number) => new Date(2026, 11, 3 - n, 10).toISOString();
const prod = (atual: number, manual = 0, un = "kg") => ({
  id: "p", unidade_medida: un, estoque_atual: atual, estoque_minimo: manual, dias_seguranca: 0,
});
const req = (q: number, n: number) => ({
  produto_id: "p", tipo: "saida", quantidade: q, data_movimentacao: dia(n), observacao: "Requisição Liberada #1",
});
const info = (p: ReturnType<typeof prod>, movs: object[]) =>
  calcularMinimos([p], movs as never, hoje).get("p")!;

describe("estoque mínimo automático", () => {
  it("média 1,5 kg/dia × lead time 10 dias = mínimo 15 kg; estoque 10 kg pede reposição de 5 kg", () => {
    const i = info(prod(10), [req(9, 0), req(6, 9)]);
    expect(i.mediaDiaria).toBe(1.5);
    expect(i.minimoAuto).toBe(15);
    expect(i.baixo).toBe(true);
    expect(i.reposicao).toBe(5);
  });

  it("ignora ajustes, avarias, empréstimos e consumo fora dos 10 dias", () => {
    const i = info(prod(100), [
      req(15, 1),
      req(50, 10),
      { ...req(99, 1), observacao: "Ajuste aprovado - AJUSTE" },
      { ...req(99, 1), observacao: "AVARIA x" },
      { ...req(99, 1), tipo: "emprestimo_saida" },
      { ...req(99, 1), tipo: "ajuste_inventario" },
    ]);
    expect(i.minimoAuto).toBe(15);
    expect(i.baixo).toBe(false);
  });

  it("arredonda para cima conforme a unidade", () => {
    expect(info(prod(0, 0, "un"), [req(12, 1)]).minimoAuto).toBe(12);
    expect(info(prod(0, 0, "un"), [req(13, 1), req(0.5, 2)]).minimoAuto).toBe(14);
    expect(info(prod(0, 0, "kg"), [req(1.23, 1)]).minimoAuto).toBe(1.3);
  });

  it("sem histórico: média indisponível, sem mínimo zero automático e sem alerta", () => {
    const i = info(prod(0), []);
    expect(i.mediaDiaria).toBeNull();
    expect(i.minimoAuto).toBeNull();
    expect(i.minimoEfetivo).toBeNull();
    expect(i.baixo).toBe(false);
  });

  it("mínimo manual vale quando não há histórico ou quando é maior que o automático", () => {
    expect(info(prod(3, 5), []).minimoEfetivo).toBe(5);
    expect(info(prod(3, 5), []).reposicao).toBe(2);
    expect(info(prod(3, 20), [req(15, 1)]).minimoEfetivo).toBe(20);
  });
});
