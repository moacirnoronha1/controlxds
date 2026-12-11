import { createFileRoute, Link } from "@tanstack/react-router";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Plus, Trash2, FileText, Loader2 } from "lucide-react";
import { useProdutos, type Produto } from "@/lib/estoque";
import {
  useCriarRequisicao, useRequisicoes, useSetores,
} from "@/lib/requisicoes";
import { toast } from "sonner";
import { useAuth, somenteLeitura } from "@/hooks/use-auth";

export const Route = createFileRoute("/requisicoes")({
  component: RequisicoesPage,
  head: () => ({
    meta: [
      { title: "Requisições de Material | GX Control" },
      {
        name: "description",
        content: "Crie e acompanhe requisições de materiais do estoque com segurança.",
      },
      { property: "og:title", content: "Requisições de Material | GX Control" },
      {
        property: "og:description",
        content: "Criação e acompanhamento de requisições de materiais no GX Control.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

type ItemDraft = { id: string; produto_id: string; quantidade: string };

function novoItem(): ItemDraft {
  return {
    id: typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random()}`,
    produto_id: "",
    quantidade: "",
  };
}

const ItemRequisicao = memo(function ItemRequisicao({
  item,
  produtos,
  produtosSelecionados,
  onChange,
  onRemove,
}: {
  item: ItemDraft;
  produtos: Produto[];
  produtosSelecionados: Set<string>;
  onChange: (id: string, patch: Partial<Omit<ItemDraft, "id">>) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <div className="flex gap-2 items-start">
      <div className="flex-1 min-w-0">
        <Select
          value={item.produto_id}
          onValueChange={(produto_id) => onChange(item.id, { produto_id })}
        >
          <SelectTrigger><SelectValue placeholder="Produto" /></SelectTrigger>
          <SelectContent>
            {produtos.map((produto) => (
              <SelectItem
                key={produto.id}
                value={produto.id}
                disabled={produto.id !== item.produto_id && produtosSelecionados.has(produto.id)}
              >
                {produto.nome} ({produto.estoque_atual} {produto.unidade_medida})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Input
        type="number"
        min="0"
        step="any"
        className="w-24 shrink-0"
        placeholder="Qtd"
        value={item.quantidade}
        onChange={(event) => onChange(item.id, { quantidade: event.target.value })}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="shrink-0"
        aria-label="Remover item"
        onClick={() => onRemove(item.id)}
      >
        <Trash2 className="h-4 w-4 text-destructive" />
      </Button>
    </div>
  );
});

const STATUS_VARIANT: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  pendente: "secondary",
  liberada: "default",
  cancelada: "destructive",
};

function RequisicoesPage() {
  const { user, role } = useAuth();
  const isRequisitante = role === "requisitante";
  const [arquivadas, setArquivadas] = useState(false);
  const reqs = useRequisicoes(arquivadas);
  const setores = useSetores();
  const produtos = useProdutos();
  const criar = useCriarRequisicao();

  const DRAFT_KEY = "gx:requisicao-rascunho";

  const [open, setOpen] = useState(false);
  const [requisitante, setRequisitante] = useState(user?.nome ?? "");
  const [setor, setSetor] = useState(user?.setor ?? "");
  const [observacao, setObservacao] = useState("");
  const [extra, setExtra] = useState(false);
  const [soExtras, setSoExtras] = useState(false);
  const [itens, setItens] = useState<ItemDraft[]>([{ id: "inicial", produto_id: "", quantidade: "" }]);
  const [draftCarregado, setDraftCarregado] = useState(false);
  const salvandoRef = useRef(false);

  // Mantém o nome do requisitante em dia sem apagar o que já foi preenchido
  useEffect(() => {
    if (user?.nome) setRequisitante((prev) => prev || user.nome);
    if (user?.setor) setSetor((prev) => prev || user.setor!);
  }, [user?.nome, user?.setor]);

  // Carrega rascunho salvo localmente (uma vez)
  useEffect(() => {
    if (draftCarregado) return;
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const d = JSON.parse(raw) as {
          setor?: string;
          observacao?: string;
          extra?: boolean;
          itens?: Array<Partial<ItemDraft> & Pick<ItemDraft, "produto_id" | "quantidade">>;
        };
        if (d.itens?.length) {
          setItens(d.itens.map((item) => ({
            id: item.id || novoItem().id,
            produto_id: item.produto_id,
            quantidade: item.quantidade,
          })));
          if (d.setor) setSetor(d.setor);
          if (d.observacao) setObservacao(d.observacao);
          setExtra(!!d.extra);
        }
      }
    } catch { /* rascunho inválido, ignora */ }
    setDraftCarregado(true);
  }, [draftCarregado]);

  // Salva rascunho enquanto o usuário preenche
  useEffect(() => {
    if (!draftCarregado) return;
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ setor, observacao, extra, itens }));
      } catch { /* storage cheio, ignora */ }
    }, 200);
    return () => window.clearTimeout(timer);
  }, [draftCarregado, setor, observacao, extra, itens]);

  const setoresAtivos = useMemo(
    () => (setores.data ?? []).filter((s) => s.ativo),
    [setores.data],
  );

  const { totalItens, totalUnidades } = useMemo(() => {
    const validos = itens.filter((i) => i.produto_id && Number(i.quantidade) > 0);
    return {
      totalItens: validos.length,
      totalUnidades: validos.reduce((acc, i) => acc + Number(i.quantidade), 0),
    };
  }, [itens]);

  const produtosPorId = useMemo(
    () => new Map((produtos.data ?? []).map((produto) => [produto.id, produto])),
    [produtos.data],
  );

  const produtosSelecionados = useMemo(
    () => new Set(itens.map((item) => item.produto_id).filter(Boolean)),
    [itens],
  );

  const atualizarItem = useCallback((id: string, patch: Partial<Omit<ItemDraft, "id">>) => {
    setItens((atuais) => atuais.map((item) => item.id === id ? { ...item, ...patch } : item));
  }, []);

  const removerItem = useCallback((id: string) => {
    setItens((atuais) => atuais.length === 1 ? [novoItem()] : atuais.filter((item) => item.id !== id));
  }, []);

  function reset() {
    setRequisitante(user?.nome ?? ""); setSetor(user?.setor ?? ""); setObservacao(""); setExtra(false);
    setItens([novoItem()]);
    try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignora */ }
  }

  const listaFiltrada = useMemo(() => {
    let all = reqs.data ?? [];
    if (isRequisitante && user) {
      all = all.filter((r) => r.requisitante.trim().toLowerCase() === user.nome.trim().toLowerCase());
    }
    if (soExtras) all = all.filter((r) => r.extra);
    return all;
  }, [reqs.data, isRequisitante, user, soExtras]);

  async function salvar() {
    if (salvandoRef.current || criar.isPending) return;

    const validos = itens
      .filter((i) => i.produto_id && Number(i.quantidade) > 0)
      .map((i) => {
        const p = produtosPorId.get(i.produto_id);
        return {
          produto_id: i.produto_id,
          quantidade_solicitada: Number(i.quantidade),
          codigo: p?.codigo_barras ?? null,
        };
      });
    if (!user?.nome) { toast.error("Usuário não identificado. Faça login novamente."); return; }
    if (!requisitante.trim()) { toast.error("Requisitante não identificado."); return; }
    if (!setor) { toast.error("Selecione o destino / setor."); return; }
    if (validos.length === 0) { toast.error("Adicione ao menos um item com quantidade."); return; }
    if (new Set(validos.map((item) => item.produto_id)).size !== validos.length) {
      toast.error("O mesmo produto não pode aparecer duas vezes na requisição.");
      return;
    }

    salvandoRef.current = true;
    try {
      const requisicao = await criar.mutateAsync({
        requisitante: requisitante.trim(),
        setor,
        observacao: observacao.trim() || undefined,
        extra,
        itens: validos,
      });
      toast.success(`Requisição #${String(requisicao.numero).padStart(5, "0")} criada com ${validos.length} ${validos.length === 1 ? "item" : "itens"}.`);
    } catch {
      // erro já exibido pelo hook; mantém todos os dados preenchidos
      return;
    } finally {
      salvandoRef.current = false;
    }
    // só limpa após sucesso
    setOpen(false);
    reset();
  }


  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Requisições de Material</h1>
          <p className="text-sm text-muted-foreground">
            Pedidos de retirada do estoque. Ao liberar, gera saída automática.
          </p>
        </div>
        <Dialog open={open} onOpenChange={(nextOpen) => {
          if (!criar.isPending) setOpen(nextOpen);
        }}>
          {!somenteLeitura(role) && (
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-1" /> Nova requisição</Button>
            </DialogTrigger>
          )}
          <DialogContent
            className="max-w-2xl flex flex-col max-h-[90dvh] p-0"
            onInteractOutside={(e) => e.preventDefault()}
            onEscapeKeyDown={(e) => e.preventDefault()}
          >
            <DialogHeader className="px-6 pt-6 pb-2 shrink-0">
              <DialogTitle>Nova requisição</DialogTitle>
            </DialogHeader>

            <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
              <div className="px-6 py-2 shrink-0 grid gap-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="grid gap-2">
                    <Label>Requisitante (usuário logado)</Label>
                    <Input value={requisitante} readOnly disabled />
                  </div>
                  <div className="grid gap-2">
                    <Label>Destino / Setor</Label>
                    <Select value={setor} onValueChange={setSetor}>
                      <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                      <SelectContent>
                        {setoresAtivos.length === 0 && (
                          <div className="px-2 py-3 text-xs text-muted-foreground">
                            Cadastre setores em Configurações
                          </div>
                        )}
                        {setoresAtivos.map((s) => (
                          <SelectItem key={s.id} value={s.nome}>{s.nome}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto px-6 py-2">
                <div className="space-y-2">
                  <Label>Itens</Label>
                  <div className="space-y-2">
                    {itens.map((it) => (
                      <ItemRequisicao
                        key={it.id}
                        item={it}
                        produtos={produtos.data ?? []}
                        produtosSelecionados={produtosSelecionados}
                        onChange={atualizarItem}
                        onRemove={removerItem}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="px-6 py-2 shrink-0 grid gap-4">
                <label className="flex items-start gap-3 rounded-md border p-3 cursor-pointer">
                  <Checkbox checked={extra} onCheckedChange={(v) => setExtra(v === true)} />
                  <span className="grid gap-0.5">
                    <span className="text-sm font-medium">Requisição extra / fora do horário</span>
                    <span className="text-xs text-muted-foreground">
                      Marque quando o pedido for feito fora do horário padrão de requisição.
                    </span>
                  </span>
                </label>

                <div className="grid gap-2">
                  <Label>Observação</Label>
                  <Textarea rows={2} value={observacao} onChange={(e) => setObservacao(e.target.value)} />
                </div>
              </div>
            </div>

            <div className="border-t px-6 py-4 shrink-0 bg-background">
              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="text-sm text-muted-foreground">
                  {totalItens} {totalItens === 1 ? "item" : "itens"} · Total: {totalUnidades} unidades
                </div>
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <Button type="button" variant="outline" size="sm" disabled={criar.isPending} onClick={() => setItens((atuais) => [...atuais, novoItem()])}>
                    <Plus className="h-4 w-4 mr-1" /> Adicionar item
                  </Button>
                  <Button type="button" variant="ghost" disabled={criar.isPending} onClick={() => setOpen(false)}>Cancelar</Button>
                  <Button type="button" onClick={salvar} disabled={criar.isPending} aria-busy={criar.isPending}>
                    {criar.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    {criar.isPending ? "Criando..." : "Criar requisição"}
                  </Button>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <label className="flex items-center gap-2 text-sm cursor-pointer w-fit">
        <Checkbox checked={soExtras} onCheckedChange={(v) => setSoExtras(v === true)} />
        Mostrar apenas requisições extras / fora do horário
      </label>

      <div className="flex items-center gap-2">
        <Button variant={!arquivadas ? "secondary" : "ghost"} size="sm" onClick={() => setArquivadas(false)}>Ativas</Button>
        <Button variant={arquivadas ? "secondary" : "ghost"} size="sm" onClick={() => setArquivadas(true)}>Arquivadas</Button>
      </div>

      <Card className="p-0 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-20">Nº</TableHead>
              <TableHead>Data</TableHead>
              <TableHead>Requisitante</TableHead>
              <TableHead>Setor</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-24" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {reqs.isLoading && (
              <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">Carregando...</TableCell></TableRow>
            )}
            {!reqs.isLoading && listaFiltrada.length === 0 && (
              <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">Nenhuma requisição.</TableCell></TableRow>
            )}
            {listaFiltrada.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-mono">#{String(r.numero).padStart(5, "0")}</TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {new Date(r.data).toLocaleString("pt-BR")}
                </TableCell>
                <TableCell>{r.requisitante}</TableCell>
                <TableCell>{r.setor}</TableCell>
                <TableCell>
                  <div className="flex flex-wrap items-center gap-1">
                    <Badge variant={STATUS_VARIANT[r.status]} className="capitalize">{r.status}</Badge>
                    {r.extra && <Badge variant="outline">Extra / fora do horário</Badge>}
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <Button asChild size="sm" variant="ghost">
                    <Link to="/requisicoes/$id" params={{ id: r.id }}>
                      <FileText className="h-4 w-4 mr-1" /> Abrir
                    </Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
