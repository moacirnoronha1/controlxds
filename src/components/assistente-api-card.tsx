import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bot, Copy, KeyRound, Loader2, ShieldOff } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { mensagemErro } from "@/lib/rede";

const URL_API = "https://controlxds.lovable.app/api/public/assistente";

type Status = {
  chave: { prefixo: string; criada_por: string; created_at: string; ultimo_uso: string | null } | null;
  acessos_24h: number;
  acessos: { recurso: string; parametros: Record<string, unknown>; status: number; linhas: number; created_at: string }[];
};

const dataHora = (s: string) => new Date(s).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });

async function copiar(texto: string) {
  try {
    await navigator.clipboard.writeText(texto);
    toast.success("Copiado");
  } catch {
    toast.error("Não foi possível copiar. Selecione o texto e copie manualmente.");
  }
}

/** Gestão da chave da API somente leitura do Xica Assistente — visível apenas para o Mestre. */
export function AssistenteApiCard() {
  const qc = useQueryClient();
  const [novaChave, setNovaChave] = useState<string | null>(null);
  const status = useQuery({
    queryKey: ["assistente-api"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("assistente_status");
      if (error) throw error;
      return data as unknown as Status;
    },
  });
  const gerar = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc("assistente_gerar_chave");
      if (error) throw error;
      return data;
    },
    onSuccess: (chave) => {
      setNovaChave(chave);
      toast.success("Nova chave gerada. Copie agora: ela não será exibida de novo.");
      void qc.invalidateQueries({ queryKey: ["assistente-api"] });
    },
    onError: (e) => toast.error(mensagemErro(e)),
  });
  const revogar = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.rpc("assistente_revogar_chave");
      if (error) throw error;
    },
    onSuccess: () => {
      setNovaChave(null);
      toast.success("Chave revogada. O assistente não consegue mais consultar.");
      void qc.invalidateQueries({ queryKey: ["assistente-api"] });
    },
    onError: (e) => toast.error(mensagemErro(e)),
  });

  const chave = status.data?.chave ?? null;
  const ocupado = gerar.isPending || revogar.isPending;

  return (
    <Card className="p-5 space-y-4">
      <div className="flex items-center gap-2">
        <Bot className="h-4 w-4 text-primary" />
        <h2 className="font-semibold">API do Xica Assistente</h2>
        {status.data && (
          <Badge variant={chave ? "default" : "secondary"}>{chave ? "Chave ativa" : "Sem chave ativa"}</Badge>
        )}
      </div>
      <p className="text-sm text-muted-foreground">
        Acesso somente de consulta para o assistente, sem login e senha. A chave não permite incluir, editar,
        excluir, aprovar nem movimentar estoque.
      </p>

      <div className="space-y-1">
        <div className="text-xs text-muted-foreground">Endereço da API</div>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
          <code className="truncate rounded-md border bg-muted/40 px-3 py-2 text-xs">{URL_API}</code>
          <Button size="icon" variant="outline" aria-label="Copiar endereço" onClick={() => copiar(URL_API)}>
            <Copy className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {status.isError && <p className="text-sm text-destructive">{mensagemErro(status.error)}</p>}
      {chave && (
        <p className="text-sm">
          Chave <code className="text-xs">{chave.prefixo}…</code> gerada por {chave.criada_por} em {dataHora(chave.created_at)}.{" "}
          {chave.ultimo_uso ? `Último uso: ${dataHora(chave.ultimo_uso)}.` : "Ainda não foi usada."}
        </p>
      )}

      {novaChave && (
        <div className="space-y-2 rounded-md border border-primary/40 bg-primary/5 p-3">
          <div className="text-sm font-medium">Copie a chave agora — ela não será exibida novamente</div>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
            <code data-testid="nova-chave" className="break-all rounded-md border bg-background px-3 py-2 text-xs">{novaChave}</code>
            <Button size="icon" variant="outline" aria-label="Copiar chave" onClick={() => copiar(novaChave)}>
              <Copy className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button size="sm" disabled={ocupado || !status.data}>
              {gerar.isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <KeyRound className="h-4 w-4 mr-1" />}
              {chave ? "Gerar nova chave" : "Gerar chave"}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Gerar chave de acesso?</AlertDialogTitle>
              <AlertDialogDescription>
                {chave
                  ? "A chave atual deixa de funcionar imediatamente. Você precisará colar a nova chave no Xica Assistente."
                  : "A chave será exibida uma única vez. Copie e cole no Xica Assistente."}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={() => gerar.mutate()}>Gerar</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {chave && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button size="sm" variant="outline" disabled={ocupado}>
                <ShieldOff className="h-4 w-4 mr-1" /> Revogar chave
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Revogar a chave?</AlertDialogTitle>
                <AlertDialogDescription>
                  O Xica Assistente perde o acesso imediatamente, até você gerar uma nova chave.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={() => revogar.mutate()}>Revogar</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      {status.data && (
        <div className="space-y-2">
          <div className="text-xs text-muted-foreground">
            Últimos acessos ({status.data.acessos_24h} nas últimas 24h; registros guardados por 90 dias)
          </div>
          {status.data.acessos.length === 0 ? (
            <p className="text-xs text-muted-foreground">Nenhum acesso registrado.</p>
          ) : (
            <div className="max-h-56 space-y-1 overflow-y-auto">
              {status.data.acessos.map((a, i) => (
                <div key={i} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 rounded-md border px-3 py-1.5 text-xs">
                  <div className="min-w-0 truncate">
                    <span className="font-medium">{a.recurso}</span>{" "}
                    <span className="text-muted-foreground">
                      {Object.entries(a.parametros).map(([k, v]) => `${k}=${String(v)}`).join(" · ")}
                    </span>
                  </div>
                  <div className="shrink-0 text-muted-foreground">
                    {a.status === 200 ? `${a.linhas} linhas` : a.status === 401 ? "Recusado" : `Erro ${a.status}`} · {dataHora(a.created_at)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
