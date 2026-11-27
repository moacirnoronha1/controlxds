ALTER TABLE public.produtos ADD COLUMN IF NOT EXISTS fornecido_hrj boolean NOT NULL DEFAULT false;

CREATE OR REPLACE FUNCTION public.hrj_produtos()
RETURNS TABLE(codigo uuid, codigo_barras text, nome text, unidade_medida text, saldo_atual numeric, consumo_7d numeric, consumo_15d numeric, consumo_30d numeric, estoque_minimo numeric, atualizado_em timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT p.id, p.codigo_barras, p.nome, p.unidade_medida, p.estoque_atual,
    COALESCE(SUM(m.quantidade) FILTER (WHERE m.data_movimentacao >= now() - interval '7 days'),0),
    COALESCE(SUM(m.quantidade) FILTER (WHERE m.data_movimentacao >= now() - interval '15 days'),0),
    COALESCE(SUM(m.quantidade),0),
    p.estoque_minimo,
    GREATEST(p.updated_at, (SELECT max(mm.created_at) FROM movimentacoes mm WHERE mm.produto_id = p.id))
  FROM produtos p
  LEFT JOIN movimentacoes m ON m.produto_id = p.id AND m.tipo = 'saida'
    AND COALESCE(m.observacao,'') NOT ILIKE '%avaria%'
    AND m.data_movimentacao >= now() - interval '30 days'
  WHERE p.fornecido_hrj AND p.ativo
  GROUP BY p.id
  ORDER BY p.nome;
$$;
REVOKE ALL ON FUNCTION public.hrj_produtos() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.hrj_produtos() TO service_role;