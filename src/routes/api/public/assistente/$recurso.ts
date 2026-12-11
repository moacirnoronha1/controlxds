import { createFileRoute } from "@tanstack/react-router";
import { consultarAssistente, somenteLeitura } from "@/lib/assistente.server";

// API somente leitura do Xica Assistente: chave revogável, consultas registradas, nenhum método de escrita.
export const Route = createFileRoute("/api/public/assistente/$recurso")({
  server: {
    handlers: {
      GET: ({ request, params }) => consultarAssistente(request, params.recurso),
      POST: somenteLeitura,
      PUT: somenteLeitura,
      PATCH: somenteLeitura,
      DELETE: somenteLeitura,
    },
  },
});
