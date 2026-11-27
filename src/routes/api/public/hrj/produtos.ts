import { createFileRoute } from "@tanstack/react-router";

const HEADERS = { "Content-Type": "application/json", "Cache-Control": "no-store" };

function igual(a: string, b: string) {
  const ea = new TextEncoder().encode(a);
  const eb = new TextEncoder().encode(b);
  let diff = ea.length ^ eb.length;
  for (let i = 0; i < Math.max(ea.length, eb.length); i++) diff |= (ea[i] ?? 0) ^ (eb[i] ?? 0);
  return diff === 0;
}

// Integração somente leitura para a HRJ Distribuidora: apenas produtos marcados como fornecidos pela HRJ.
export const Route = createFileRoute("/api/public/hrj/produtos")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const chave = process.env["HRJ_API_KEY"];
        const auth = request.headers.get("authorization") ?? "";
        const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
        if (!chave || chave.length < 24 || !token || !igual(token, chave)) {
          return new Response(JSON.stringify({ erro: "Não autorizado" }), { status: 401, headers: HEADERS });
        }
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin.rpc("hrj_produtos");
        if (error) {
          console.error("hrj_produtos", error.message);
          return new Response(JSON.stringify({ erro: "Falha ao consultar estoque" }), { status: 500, headers: HEADERS });
        }
        return new Response(
          JSON.stringify({ gerado_em: new Date().toISOString(), produtos: data ?? [] }),
          { status: 200, headers: HEADERS },
        );
      },
    },
  },
});
