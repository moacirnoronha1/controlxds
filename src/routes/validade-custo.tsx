import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { CalendarClock, History, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import { useSolicitarValidade, useValidadeSolicitacoes } from "@/lib/validade-solicitacoes";
import {
  useLotes,
  useProdutos,
  useLocais,
  useEditarFornecedorLote,
  useEntradaAlteracoes,
  CATEGORIAS,
} from "@/lib/estoque";
import { fornecedoresCadastrados, podeCorrigirFornecedor } from "@/lib/fornecedores";

export const Route = createFileRoute("/validade-custo")({
  component: ValidadeCustoPage,
  head: () => ({
    meta: [
      { title: "Validade e Custo | GX Control" },
      { name: "description", content: "Consulte validades, custos e fornecedores dos lotes e corrija o fornecedor de uma entrada no GX Control." },
      { property: "og:title", content: "Validade e Custo | GX Control" },
      { property: "og:description", content: "Validades, custos e correção de fornecedor por entrada." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

type StatusValidade = "vencido" | "proximo" | "ok" | "sem_validade";

function classifyValidade(v: string | null): StatusValidade {
  if (!v) return "sem_validade";
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const val = new Date(v);
  const diffDias = Math.round((val.getTime() - hoje.getTime()) / 86400000);
  if (diffDias < 0) return "vencido";
  if (diffDias <= 30) return "proximo";
  return "ok";
}

const STATUS_BADGE: Record<StatusValidade, { label: string; cls: string }> = {
  vencido: { label: "Vencido", cls: "bg-red-500/15 text-red-500 border-red-500/30" },
  proximo: { label: "Vence em breve", cls: "bg-amber-500/15 text-amber-500 border-amber-500/30" },
  ok: { label: "OK", cls: "bg-emerald-500/15 text-emerald-500 border-emerald-500/30" },
  sem_validade: { label: "Sem validade", cls: "bg-muted text-muted-foreground border" },
};

type Row = {
  lote: ReturnType<typeof useLotes>["data"] extends (infer T)[] | undefined ? T : never;
  produto: { nome: string; unidade_medida: string } | undefined;
  local: string;
  saldo: number;
};

function ValidadeCustoPage() {
  const { data: lotes = [], isLoading } = useLotes();
  const { data: produtos = [] } = useProdutos();
  const { data: locais = [] } = useLocais();
  const [busca, setBusca] = useState("");
  const [cat, setCat] = useState<string>("all");
  const [local, setLocal] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");
  const { role } = useAuth();
  const podeSolicitar = role === "mestre" || role === "lider" || role === "estoquista";
  const { data: solicitacoes = [] } = useValidadeSolicitacoes();
  const pendentes = useMemo(
    () => new Set(solicitacoes.filter((s) => s.status === "pendente").map((s) => s.lote_id)),
    [solicitacoes],
  );
  const solicitar = useSolicitarValidade();
  const [editando, setEditando] = useState<Row | null>(null);
  const [novaValidade, setNovaValidade] = useState("");
  const [motivo, setMotivo] = useState("");
  const editarFornecedor = useEditarFornecedorLote();
  const [editandoFornecedor, setEditandoFornecedor] = useState<Row | null>(null);
  const [novoFornecedor, setNovoFornecedor] = useState("");
  const alteracoesEntrada = useEntradaAlteracoes(editandoFornecedor?.lote.id);

  const fornecedores = useMemo(() => fornecedoresCadastrados(lotes), [lotes]);
  const historicoFornecedor = useMemo(
    () => (alteracoesEntrada.data ?? []).filter(
      (alteracao) => (alteracao.dados_antes.fornecedor ?? null) !== (alteracao.dados_depois.fornecedor ?? null),
    ),
    [alteracoesEntrada.data],
  );

  const produtoById = useMemo(
    () => new Map(produtos.map((p) => [p.id, p])),
    [produtos],
  );

  const rows = useMemo(() => {
    return lotes
      .filter((l) => Number(l.saldo) > 0)
      .map((l) => {
        const p = produtoById.get(l.produto_id);
        const st = classifyValidade(l.validade);
        const custo = l.custo_unitario == null ? null : Number(l.custo_unitario);
        const saldo = Number(l.saldo);
        return {
          lote: l,
          produto: p,
          categoria: p?.categoria ?? "—",
          local: l.locais_estoque?.nome ?? "—",
          status: st,
          custo,
          saldo,
          custoTotal: custo == null ? null : custo * saldo,
        };
      })
      .filter((r) => {
        if (busca && !(r.produto?.nome ?? "").toLowerCase().includes(busca.toLowerCase())) return false;
        if (cat !== "all" && r.categoria !== cat) return false;
        if (local !== "all" && r.lote.local_id !== local) return false;
        if (status !== "all" && r.status !== status && !(status === "sem_custo" && r.custo == null)) return false;
        return true;
      });
  }, [lotes, produtoById, busca, cat, local, status]);

  const totais = useMemo(() => {
    let vencidos = 0, proximos = 0, semVal = 0, semCusto = 0, custoTotal = 0;
    for (const r of rows) {
      if (r.status === "vencido") vencidos++;
      else if (r.status === "proximo") proximos++;
      else if (r.status === "sem_validade") semVal++;
      if (r.custo == null) semCusto++;
      else custoTotal += r.custoTotal ?? 0;
    }
    return { vencidos, proximos, semVal, semCusto, custoTotal };
  }, [rows]);

  const fmtMoney = (n: number | null) =>
    n == null ? "—" : n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight flex items-center gap-2">
          <CalendarClock className="h-6 w-6 text-primary" />
          Validade e Custo
        </h1>
        <p className="text-sm text-muted-foreground">
          Lotes disponíveis com validade, custo unitário e status.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <StatCard label="Vencidos" value={totais.vencidos} tone="danger" />
        <StatCard label="Próximos (30d)" value={totais.proximos} tone="warn" />
        <StatCard label="Sem validade" value={totais.semVal} />
        <StatCard label="Sem custo" value={totais.semCusto} />
        <StatCard label="Custo total" value={fmtMoney(totais.custoTotal)} tone="ok" />
      </div>

      <div className="flex flex-col md:flex-row gap-2">
        <Input placeholder="Buscar produto…" value={busca} onChange={(e) => setBusca(e.target.value)} className="md:max-w-xs" />
        <Select value={cat} onValueChange={setCat}>
          <SelectTrigger className="md:w-[200px]"><SelectValue placeholder="Categoria" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas categorias</SelectItem>
            {CATEGORIAS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={local} onValueChange={setLocal}>
          <SelectTrigger className="md:w-[200px]"><SelectValue placeholder="Local" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos locais</SelectItem>
            {locais.map((l) => <SelectItem key={l.id} value={l.id}>{l.nome}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="md:w-[200px]"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos status</SelectItem>
            <SelectItem value="vencido">Vencidos</SelectItem>
            <SelectItem value="proximo">Próximos do vencimento</SelectItem>
            <SelectItem value="sem_validade">Sem validade</SelectItem>
            <SelectItem value="sem_custo">Sem custo</SelectItem>
            <SelectItem value="ok">OK</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card className="p-0 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Produto</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Local</TableHead>
              <TableHead>Validade</TableHead>
              <TableHead className="text-right">Saldo</TableHead>
              <TableHead className="text-right">Custo un.</TableHead>
              <TableHead className="text-right">Custo total</TableHead>
              <TableHead>Fornecedor</TableHead>
              <TableHead>Status</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow><TableCell colSpan={10} className="text-center py-8 text-muted-foreground">Carregando…</TableCell></TableRow>
            )}
            {!isLoading && rows.length === 0 && (
              <TableRow><TableCell colSpan={10} className="text-center py-8 text-muted-foreground">Nenhum lote encontrado</TableCell></TableRow>
            )}
            {rows.map((r) => {
              const badge = STATUS_BADGE[r.status];
              return (
                <TableRow key={r.lote.id}>
                  <TableCell className="font-medium">{r.produto?.nome ?? "—"}</TableCell>
                  <TableCell><Badge variant="outline">{r.categoria}</Badge></TableCell>
                  <TableCell>{r.local}</TableCell>
                  <TableCell className="tabular-nums">
                    {r.lote.validade
                      ? new Date(r.lote.validade).toLocaleDateString("pt-BR")
                      : <span className="text-muted-foreground">—</span>}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {r.saldo} {r.produto?.unidade_medida}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {r.custo == null ? <span className="text-muted-foreground">—</span> : fmtMoney(r.custo)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {r.custoTotal == null ? <span className="text-muted-foreground">—</span> : fmtMoney(r.custoTotal)}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{r.lote.fornecedor ?? "—"}</TableCell>
                  <TableCell className="space-x-1">
                    <Badge variant="outline" className={badge.cls}>{badge.label}</Badge>
                    {r.custo == null && (
                      <Badge variant="outline" className="bg-muted text-muted-foreground border">Sem custo</Badge>
                    )}
                    {pendentes.has(r.lote.id) && (
                      <Badge variant="secondary">Alteração pendente</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col items-start gap-2">
                      {podeSolicitar && !pendentes.has(r.lote.id) && (
                        <Button size="sm" variant="outline" onClick={() => { setEditando(r); setNovaValidade(r.lote.validade ?? ""); setMotivo(""); }}>
                          <CalendarClock className="h-4 w-4 mr-1" /> Alterar validade
                        </Button>
                      )}
                      {podeSolicitar && (
                        <Button size="sm" variant="outline" onClick={() => {
                          setEditandoFornecedor(r);
                          setNovoFornecedor("");
                        }}>
                          <Pencil className="h-4 w-4 mr-1" /> Alterar fornecedor
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={!!editando} onOpenChange={(o) => { if (!o && !solicitar.isPending) setEditando(null); }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Solicitar alteração de validade</DialogTitle></DialogHeader>
          {editando && (
            <div className="grid gap-3">
              <div className="rounded-md border p-3 text-sm">
                <p className="font-medium">{editando.produto?.nome}</p>
                <p className="text-muted-foreground">
                  {editando.local} · saldo {editando.saldo} · validade atual{" "}
                  {editando.lote.validade ? new Date(editando.lote.validade + "T00:00:00").toLocaleDateString("pt-BR") : "sem validade"}
                </p>
              </div>
              <div className="grid gap-2">
                <Label>Nova validade</Label>
                <Input type="date" value={novaValidade} onChange={(e) => setNovaValidade(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label>Motivo</Label>
                <Textarea rows={2} value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Ex.: data digitada errada na entrada" />
              </div>
              <p className="text-xs text-muted-foreground">A alteração só será aplicada após aprovação do Mestre.</p>
            </div>
          )}
          <DialogFooter>
            <Button variant="ghost" onClick={() => setEditando(null)}>Cancelar</Button>
            <Button disabled={solicitar.isPending} onClick={async () => {
              if (!editando) return;
              if (!novaValidade) return toast.error("Informe a nova validade");
              if (!motivo.trim()) return toast.error("Informe o motivo");
              await solicitar.mutateAsync({ lote_id: editando.lote.id, validade_nova: novaValidade, motivo: motivo.trim() });
              setEditando(null);
            }}>Enviar para aprovação</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editandoFornecedor} onOpenChange={(open) => {
        if (!open && !editarFornecedor.isPending) setEditandoFornecedor(null);
      }}>
        <DialogContent className="max-w-xl max-h-[90dvh] overflow-y-auto">
          <DialogHeader><DialogTitle>Alterar fornecedor da entrada</DialogTitle></DialogHeader>
          {editandoFornecedor && (
            <div className="grid gap-4">
              <div className="rounded-md border p-3 text-sm">
                <p className="font-medium">{editandoFornecedor.produto?.nome}</p>
                <p className="text-muted-foreground">
                  {editandoFornecedor.local} · fornecedor atual: {editandoFornecedor.lote.fornecedor ?? "não informado"}
                </p>
              </div>
              <div className="grid gap-2">
                <Label>Novo fornecedor</Label>
                <Select value={novoFornecedor} onValueChange={setNovoFornecedor}>
                  <SelectTrigger><SelectValue placeholder="Selecione um fornecedor cadastrado" /></SelectTrigger>
                  <SelectContent>
                    {fornecedores
                      .filter((fornecedor) => fornecedor.trim().toLocaleUpperCase("pt-BR") !== (editandoFornecedor.lote.fornecedor ?? "").trim().toLocaleUpperCase("pt-BR"))
                      .map((fornecedor) => (
                        <SelectItem key={fornecedor} value={fornecedor}>{fornecedor}</SelectItem>
                      ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Somente o fornecedor desta entrada será alterado. Quantidade, custo, saldo e movimentações não serão modificados.
                </p>
              </div>
              <div className="rounded-md border">
                <div className="px-3 py-2 border-b text-sm font-medium flex items-center gap-2">
                  <History className="h-4 w-4" /> Histórico do fornecedor
                </div>
                {historicoFornecedor.map((alteracao) => (
                  <div key={alteracao.id} className="p-3 border-b last:border-b-0 text-xs space-y-1">
                    <p>{alteracao.alterado_por} · {new Date(alteracao.created_at).toLocaleString("pt-BR")}</p>
                    <p className="text-muted-foreground">
                      {String(alteracao.dados_antes.fornecedor ?? "Não informado")} → {String(alteracao.dados_depois.fornecedor ?? "Não informado")}
                    </p>
                  </div>
                ))}
                {historicoFornecedor.length === 0 && (
                  <p className="p-3 text-xs text-muted-foreground">Nenhuma alteração de fornecedor registrada.</p>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="ghost" disabled={editarFornecedor.isPending} onClick={() => setEditandoFornecedor(null)}>Cancelar</Button>
            <Button
              disabled={editarFornecedor.isPending || !editandoFornecedor || !podeCorrigirFornecedor(editandoFornecedor.lote.fornecedor, novoFornecedor, fornecedores)}
              onClick={async () => {
                if (!editandoFornecedor || !podeCorrigirFornecedor(editandoFornecedor.lote.fornecedor, novoFornecedor, fornecedores)) {
                  toast.error("Selecione outro fornecedor cadastrado");
                  return;
                }
                try {
                  await editarFornecedor.mutateAsync({ lote_id: editandoFornecedor.lote.id, fornecedor: novoFornecedor });
                  setEditandoFornecedor(null);
                } catch {
                  // A mensagem já foi exibida; a seleção permanece para nova tentativa.
                }
              }}
            >
              {editarFornecedor.isPending ? "Salvando..." : "Salvar fornecedor"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StatCard({ label, value, tone }: { label: string; value: string | number; tone?: "ok" | "warn" | "danger" }) {
  return (
    <div className="rounded-md border bg-card p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className={
        "text-lg font-semibold font-mono " +
        (tone === "ok" ? "text-emerald-500" : tone === "warn" ? "text-amber-500" : tone === "danger" ? "text-destructive" : "")
      }>{value}</div>
    </div>
  );
}
