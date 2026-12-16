function normalizar(valor: string | null | undefined): string {
  return (valor ?? "").trim().toLocaleUpperCase("pt-BR");
}

/** Fornecedores já usados em entradas, sem repetição e em ordem alfabética. */
export function fornecedoresCadastrados(
  lotes: Array<{ fornecedor: string | null }>,
): string[] {
  const nomes = new Map<string, string>();
  for (const lote of lotes) {
    const nome = lote.fornecedor?.trim();
    if (nome && !nomes.has(normalizar(nome))) nomes.set(normalizar(nome), nome);
  }
  return [...nomes.values()].sort((a, b) => a.localeCompare(b, "pt-BR"));
}

/** A correção exige um fornecedor cadastrado e diferente do atual. */
export function podeCorrigirFornecedor(
  atual: string | null,
  novo: string,
  cadastrados: string[],
): boolean {
  return cadastrados.some((item) => normalizar(item) === normalizar(novo))
    && normalizar(atual) !== normalizar(novo);
}
