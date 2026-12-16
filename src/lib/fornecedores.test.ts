import { describe, expect, it } from "vitest";
import { fornecedoresCadastrados, podeCorrigirFornecedor } from "./fornecedores";

const cadastrados = ["HRJ DISTRIBUIDORA", "O PICO"];

describe("correção de fornecedor da entrada", () => {
  it("permite trocar por outro fornecedor já cadastrado", () => {
    expect(podeCorrigirFornecedor("O PICO", "HRJ DISTRIBUIDORA", cadastrados)).toBe(true);
  });

  it("não permite manter o mesmo fornecedor", () => {
    expect(podeCorrigirFornecedor("O PICO", " o pico ", cadastrados)).toBe(false);
  });

  it("não permite um fornecedor fora do cadastro de entradas", () => {
    expect(podeCorrigirFornecedor("O PICO", "FORNECEDOR NOVO", cadastrados)).toBe(false);
  });

  it("lista fornecedores sem duplicar nem incluir vazios", () => {
    expect(fornecedoresCadastrados([
      { fornecedor: "O PICO" },
      { fornecedor: " o pico " },
      { fornecedor: "HRJ DISTRIBUIDORA" },
      { fornecedor: null },
      { fornecedor: " " },
    ])).toEqual(["HRJ DISTRIBUIDORA", "O PICO"]);
  });
});
