import { describe, expect, it } from "vitest";
import { can, rotaPermitida, somenteLeitura, type Action } from "./use-auth";

const ESCRITA: Action[] = [
  "createMovement", "manageProducts", "createRequisicao", "liberateRequisicao",
  "manageUsers", "resetSystem", "manageSettings", "createAvaria", "manageAvarias",
  "createAjuste", "approveAjuste", "requestProduto", "viewAprovacoes", "approveProduto",
];

describe("perfil Assistente IA", () => {
  it("não pode cadastrar, editar, aprovar, cancelar nem movimentar", () => {
    for (const a of ESCRITA) expect(can("assistente_ia", a)).toBe(false);
  });
  it("consulta relatórios, indicadores, custos e avarias", () => {
    for (const a of ["viewRelatorios", "viewIndicadores", "viewIndicadoresFinanceiros", "viewAvarias"] as Action[])
      expect(can("assistente_ia", a)).toBe(true);
  });
  it("não abre usuários, configurações, entradas nem aprovações", () => {
    for (const p of ["/usuarios", "/configuracoes", "/entradas", "/aprovacoes", "/scan", "/reunioes"])
      expect(rotaPermitida("assistente_ia", p)).toBe(false);
    expect(rotaPermitida("assistente_ia", "/produtos")).toBe(true);
    expect(rotaPermitida("assistente_ia", "/requisicoes/abc")).toBe(true);
  });
  it("não muda os demais perfis", () => {
    expect(somenteLeitura("mestre")).toBe(false);
    expect(rotaPermitida("estoquista", "/entradas")).toBe(true);
    expect(can("requisitante", "createRequisicao")).toBe(true);
  });
});
