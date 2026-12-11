import { z } from "zod";

const HEADERS = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };

export const RECURSOS: Record<string, string> = {
  produtos: "Cadastro de produtos: nome, categoria, unidade, saldo e mínimo manual.",
  saldos: "Saldo atual por produto e por local de estoque.",
  entradas: "Entradas no período, com custo, validade, fornecedor e local.",
  saidas: "Saídas no período; consumo_real=true indica requisição liberada.",
  requisicoes: "Itens de requisições no período, com quantidades solicitada e liberada.",
  inventarios: "Itens de inventários no período: sistema, contagem e diferença.",
  custos: "Último custo, anterior, médio ponderado, menor, maior, variação e valor em estoque.",
  consumo: "Consumo real (requisições liberadas) em 7, 15 e 30 dias, média diária e consumo do período.",
  cobertura: "Dias de cobertura, mínimo automático/manual/vigente e quantidade a repor.",
  validades: "Lotes com saldo e validade, dias para vencer e situação.",
  emprestimos: "Empréstimos concedidos e recebidos, com status e devolução.",
  avarias: "Avarias registradas no período.",
  ajustes: "Ajustes de estoque solicitados no período, com status e saldos antes/depois.",
};

const dia = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((s) => !Number.isNaN(Date.parse(s)));
const Filtros = z.object({
  produto: z.string().trim().min(1).max(120).optional(),
  categoria: z.string().trim().min(1).max(80).optional(),
  de: dia.optional(),
  ate: dia.optional(),
  limite: z.coerce.number().int().min(1).max(500).optional(),
  pagina: z.coerce.number().int().min(1).max(10000).optional(),
});

const json = (corpo: unknown, status: number, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...HEADERS, ...extra } });

/** A API é somente leitura: qualquer método diferente de GET é recusado. */
export const somenteLeitura = () =>
  json({ erro: "API somente leitura: apenas consultas (GET) são permitidas." }, 405, { Allow: "GET" });

async function sha256(texto: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function consultarAssistente(request: Request, recurso: string) {
  const auth = request.headers.get("authorization") ?? "";
  const chave = (auth.startsWith("Bearer ") ? auth.slice(7) : request.headers.get("x-api-key") ?? "").trim();
  if (chave.length < 32 || chave.length > 200) return json({ erro: "Não autorizado" }, 401);

  const url = new URL(request.url);
  const bruto: Record<string, string> = {};
  for (const k of ["produto", "categoria", "de", "ate", "limite", "pagina"]) {
    const v = url.searchParams.get(k);
    if (v !== null && v !== "") bruto[k] = v;
  }
  const filtros = Filtros.safeParse(bruto);
  const invalido = !filtros.success || !/^[a-z]{1,20}$/.test(recurso);
  const f = filtros.success ? filtros.data : {};

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.rpc("assistente_consulta", {
    _hash: await sha256(chave),
    // Pedido inválido ainda passa pela validação da chave (e pelo log), mas sem consultar dados.
    _recurso: invalido ? "invalido" : recurso,
    _produto: (f.produto ?? null) as unknown as string,
    _categoria: (f.categoria ?? null) as unknown as string,
    _de: (f.de ?? null) as unknown as string,
    _ate: (f.ate ?? null) as unknown as string,
    _limite: (f.limite ?? null) as unknown as number,
    _pagina: (f.pagina ?? null) as unknown as number,
  });
  if (error) {
    console.error("assistente_consulta", error.message);
    return json({ erro: "Falha ao consultar o estoque" }, 500);
  }
  const r = data as { status: number; dados?: unknown[]; limite?: number; pagina?: number; de?: string | null; ate?: string | null };
  if (r.status === 401) return json({ erro: "Não autorizado" }, 401);
  if (!filtros.success) {
    return json({ erro: "Filtros inválidos. Use de/ate no formato AAAA-MM-DD, limite de 1 a 500 e pagina a partir de 1." }, 400);
  }
  if (r.status === 404 || invalido) return json({ erro: "Consulta inexistente", consultas_disponiveis: Object.keys(RECURSOS) }, 404);
  if (r.status === 400) return json({ erro: "Período inválido: 'de' deve ser anterior ou igual a 'ate'." }, 400);

  const base = { consultado_em: new Date().toISOString(), fuso_horario_das_datas: "America/Fortaleza (UTC-3)", somente_leitura: true };
  if (recurso === "indice") {
    return json({
      api: "StockXica — Xica Assistente",
      ...base,
      consultas: Object.entries(RECURSOS).map(([nome, descricao]) => ({ nome, caminho: `/api/public/assistente/${nome}`, descricao })),
      filtros: {
        produto: "Parte do nome, código de barras ou produto_id",
        categoria: "Nome exato da categoria (sem diferenciar maiúsculas)",
        de: "Data inicial AAAA-MM-DD",
        ate: "Data final AAAA-MM-DD",
        limite: "Linhas por página (padrão 100, máximo 500)",
        pagina: "Página (padrão 1)",
      },
    }, 200);
  }
  const dados = r.dados ?? [];
  return json({
    consulta: recurso,
    ...base,
    filtros: { produto: f.produto ?? null, categoria: f.categoria ?? null, de: r.de ?? null, ate: r.ate ?? null },
    pagina: r.pagina,
    limite: r.limite,
    linhas: dados.length,
    tem_mais: dados.length === r.limite,
    dados,
  }, 200);
}
