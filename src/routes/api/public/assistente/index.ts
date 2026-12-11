import { createFileRoute } from "@tanstack/react-router";
import { consultarAssistente, somenteLeitura } from "@/lib/assistente.server";

// Índice da API do Xica Assistente: lista as consultas disponíveis (exige a mesma chave).
export const Route = createFileRoute("/api/public/assistente/")({
  server: {
    handlers: {
      GET: ({ request }) => consultarAssistente(request, "indice"),
      POST: somenteLeitura,
      PUT: somenteLeitura,
      PATCH: somenteLeitura,
      DELETE: somenteLeitura,
    },
  },
});
