CREATE TABLE public.api_chaves (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL DEFAULT 'Xica Assistente',
  prefixo text NOT NULL,
  chave_hash text NOT NULL UNIQUE,
  criada_por text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  ultimo_uso timestamptz,
  revogada_em timestamptz,
  revogada_por text
);
CREATE TABLE public.api_acessos (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  chave_id uuid REFERENCES public.api_chaves(id),
  recurso text NOT NULL,
  parametros jsonb NOT NULL DEFAULT '{}'::jsonb,
  status int NOT NULL,
  linhas int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX api_acessos_created_idx ON public.api_acessos (created_at DESC);
CREATE INDEX api_acessos_chave_idx ON public.api_acessos (chave_id);
GRANT ALL ON public.api_chaves, public.api_acessos TO service_role;
ALTER TABLE public.api_chaves ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.api_acessos ENABLE ROW LEVEL SECURITY;
-- Sem policies de propósito: acesso apenas pelas funções abaixo.

CREATE FUNCTION public.assistente_mestre() RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT nome FROM public.usuarios WHERE auth_user_id = auth.uid() AND ativo AND cargo = 'mestre' LIMIT 1
$$;

CREATE FUNCTION public.assistente_gerar_chave() RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_nome text := public.assistente_mestre(); v_chave text;
BEGIN
  IF v_nome IS NULL THEN RAISE EXCEPTION 'Somente o Mestre pode gerar a chave da API'; END IF;
  UPDATE public.api_chaves SET revogada_em = now(), revogada_por = v_nome WHERE revogada_em IS NULL;
  v_chave := 'xica_' || replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  INSERT INTO public.api_chaves (prefixo, chave_hash, criada_por)
  VALUES (left(v_chave, 9), encode(sha256(convert_to(v_chave, 'UTF8')), 'hex'), v_nome);
  RETURN v_chave;
END $$;

CREATE FUNCTION public.assistente_revogar_chave() RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_nome text := public.assistente_mestre();
BEGIN
  IF v_nome IS NULL THEN RAISE EXCEPTION 'Somente o Mestre pode revogar a chave da API'; END IF;
  UPDATE public.api_chaves SET revogada_em = now(), revogada_por = v_nome WHERE revogada_em IS NULL;
END $$;

CREATE FUNCTION public.assistente_status() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF public.assistente_mestre() IS NULL THEN RAISE EXCEPTION 'Somente o Mestre pode ver a API'; END IF;
  RETURN jsonb_build_object(
    'chave', (SELECT jsonb_build_object('prefixo', prefixo, 'criada_por', criada_por, 'created_at', created_at, 'ultimo_uso', ultimo_uso)
              FROM public.api_chaves WHERE revogada_em IS NULL ORDER BY created_at DESC LIMIT 1),
    'acessos_24h', (SELECT count(*) FROM public.api_acessos WHERE created_at > now() - interval '24 hours'),
    'acessos', COALESCE((SELECT jsonb_agg(to_jsonb(a)) FROM (
      SELECT recurso, parametros, status, linhas, created_at FROM public.api_acessos ORDER BY created_at DESC LIMIT 30) a), '[]'::jsonb)
  );
END $$;

CREATE FUNCTION public.assistente_teto(v numeric, unidade text) RETURNS numeric
LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT CASE WHEN lower(trim(unidade)) IN ('kg','l')
    THEN ceil(round(v * 10, 6)) / 10 ELSE ceil(round(v, 6)) END
$$;

CREATE FUNCTION public.assistente_produtos(_produto text, _categoria text) RETURNS SETOF public.produtos
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT p.* FROM public.produtos p
  WHERE (_produto IS NULL OR p.id::text = _produto OR p.codigo_barras = _produto OR p.nome ILIKE '%' || _produto || '%')
    AND (_categoria IS NULL OR p.categoria ILIKE _categoria)
$$;

CREATE FUNCTION public.assistente_dados(_recurso text, _produto text, _categoria text, _de date, _ate date, _limite int, _offset int)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  tz constant text := 'America/Fortaleza';
  hoje date := (now() AT TIME ZONE tz)::date;
  d_de date := COALESCE(_de, hoje - 29);
  d_ate date := COALESCE(_ate, hoje);
  t_de timestamptz := d_de::timestamp AT TIME ZONE tz;
  t_ate timestamptz := (d_ate + 1)::timestamp AT TIME ZONE tz;
  r jsonb;
BEGIN
  CASE _recurso
  WHEN 'produtos' THEN
    SELECT jsonb_agg(to_jsonb(x)) INTO r FROM (
      SELECT p.id AS produto_id, p.codigo_barras, p.nome, p.categoria, p.unidade_medida, p.estoque_atual AS saldo_atual,
             p.estoque_minimo AS estoque_minimo_manual, p.unidades_por_caixa, l.nome AS local_padrao, p.ativo, p.updated_at AS atualizado_em
      FROM assistente_produtos(_produto, _categoria) p LEFT JOIN locais_estoque l ON l.id = p.local_padrao_id
      ORDER BY p.nome LIMIT _limite OFFSET _offset) x;

  WHEN 'saldos' THEN
    SELECT jsonb_agg(to_jsonb(x)) INTO r FROM (
      SELECT p.id AS produto_id, p.nome, p.categoria, p.unidade_medida, p.estoque_atual AS saldo_atual,
        COALESCE((SELECT jsonb_agg(jsonb_build_object('local', s.local_nome, 'saldo', s.saldo)) FROM (
          SELECT COALESCE(le.nome, 'Sem local') AS local_nome, SUM(lo.saldo) AS saldo
          FROM lotes lo LEFT JOIN locais_estoque le ON le.id = lo.local_id
          WHERE lo.produto_id = p.id AND lo.saldo > 0 GROUP BY 1) s), '[]'::jsonb) AS saldo_por_local,
        p.updated_at AS atualizado_em
      FROM assistente_produtos(_produto, _categoria) p WHERE p.ativo
      ORDER BY p.nome LIMIT _limite OFFSET _offset) x;

  WHEN 'entradas' THEN
    SELECT jsonb_agg(to_jsonb(x)) INTO r FROM (
      SELECT m.id, m.data_movimentacao AS data, p.id AS produto_id, p.nome AS produto, p.categoria, p.unidade_medida, m.quantidade,
             lo.custo_unitario, round(m.quantidade * lo.custo_unitario, 2) AS custo_total, lo.validade,
             COALESCE(NULLIF(m.fornecedor, ''), lo.fornecedor) AS fornecedor, le.nome AS local, m.responsavel, m.observacao
      FROM movimentacoes m JOIN assistente_produtos(_produto, _categoria) p ON p.id = m.produto_id
      LEFT JOIN lotes lo ON lo.id = m.lote_id LEFT JOIN locais_estoque le ON le.id = COALESCE(m.local_id, lo.local_id)
      WHERE m.tipo = 'entrada' AND m.data_movimentacao >= t_de AND m.data_movimentacao < t_ate
      ORDER BY m.data_movimentacao DESC LIMIT _limite OFFSET _offset) x;

  WHEN 'saidas' THEN
    SELECT jsonb_agg(to_jsonb(x)) INTO r FROM (
      SELECT m.id, m.data_movimentacao AS data, p.id AS produto_id, p.nome AS produto, p.categoria, p.unidade_medida, m.quantidade,
             (m.observacao ILIKE 'requisi__o liberada #%') AS consumo_real,
             le.nome AS local, lo.validade, m.responsavel, m.observacao
      FROM movimentacoes m JOIN assistente_produtos(_produto, _categoria) p ON p.id = m.produto_id
      LEFT JOIN lotes lo ON lo.id = m.lote_id LEFT JOIN locais_estoque le ON le.id = COALESCE(m.local_id, lo.local_id)
      WHERE m.tipo = 'saida' AND m.data_movimentacao >= t_de AND m.data_movimentacao < t_ate
      ORDER BY m.data_movimentacao DESC LIMIT _limite OFFSET _offset) x;

  WHEN 'requisicoes' THEN
    SELECT jsonb_agg(to_jsonb(x)) INTO r FROM (
      SELECT rq.numero, rq.data, rq.status, rq.setor, rq.requisitante, rq.responsavel_liberacao, rq.liberada_em, rq.extra,
             p.id AS produto_id, p.nome AS produto, p.categoria, p.unidade_medida, i.quantidade_solicitada, i.quantidade_liberada
      FROM requisicoes rq JOIN requisicao_itens i ON i.requisicao_id = rq.id
      JOIN assistente_produtos(_produto, _categoria) p ON p.id = i.produto_id
      WHERE NOT rq.dado_teste AND rq.data >= t_de AND rq.data < t_ate
      ORDER BY rq.data DESC, p.nome LIMIT _limite OFFSET _offset) x;

  WHEN 'inventarios' THEN
    SELECT jsonb_agg(to_jsonb(x)) INTO r FROM (
      SELECT iv.id AS inventario_id, iv.titulo, iv.tipo, iv.status, iv.referencia, iv.fechado_em,
             p.id AS produto_id, p.nome AS produto, p.categoria, p.unidade_medida,
             i.estoque_sistema, i.contagem_fisica, i.diferenca, i.observacao
      FROM inventarios iv JOIN inventario_itens i ON i.inventario_id = iv.id
      JOIN assistente_produtos(_produto, _categoria) p ON p.id = i.produto_id
      WHERE NOT iv.dado_teste AND iv.referencia BETWEEN d_de AND d_ate
      ORDER BY iv.referencia DESC, iv.created_at DESC, p.nome LIMIT _limite OFFSET _offset) x;

  WHEN 'custos' THEN
    SELECT jsonb_agg(to_jsonb(x)) INTO r FROM (
      SELECT p.id AS produto_id, p.nome, p.categoria, p.unidade_medida, c.entradas, c.ultimo_custo, c.custo_anterior,
             c.custo_medio_ponderado, c.menor_custo, c.maior_custo,
             CASE WHEN c.custo_anterior > 0 THEN round((c.ultimo_custo - c.custo_anterior) / c.custo_anterior * 100, 1) END AS variacao_percentual,
             c.ultima_entrada,
             (SELECT round(SUM(lo.saldo * lo.custo_unitario), 2) FROM lotes lo WHERE lo.produto_id = p.id AND lo.saldo > 0 AND lo.custo_unitario > 0) AS valor_em_estoque
      FROM assistente_produtos(_produto, _categoria) p JOIN LATERAL (
        SELECT count(*) AS entradas,
               (array_agg(lo.custo_unitario ORDER BY lo.created_at DESC))[1] AS ultimo_custo,
               (array_agg(lo.custo_unitario ORDER BY lo.created_at DESC))[2] AS custo_anterior,
               round(SUM(lo.custo_unitario * lo.quantidade_inicial) / NULLIF(SUM(lo.quantidade_inicial), 0), 4) AS custo_medio_ponderado,
               MIN(lo.custo_unitario) AS menor_custo, MAX(lo.custo_unitario) AS maior_custo, MAX(lo.created_at) AS ultima_entrada
        FROM lotes lo
        WHERE lo.produto_id = p.id AND lo.custo_unitario > 0
          AND EXISTS (SELECT 1 FROM movimentacoes m WHERE m.lote_id = lo.id AND m.tipo = 'entrada')
          AND (_de IS NULL OR lo.created_at >= t_de) AND (_ate IS NULL OR lo.created_at < t_ate)) c ON c.entradas > 0
      ORDER BY p.nome LIMIT _limite OFFSET _offset) x;

  WHEN 'consumo', 'cobertura' THEN
    SELECT jsonb_agg(CASE WHEN _recurso = 'consumo' THEN jsonb_build_object(
        'produto_id', y.id, 'nome', y.nome, 'categoria', y.categoria, 'unidade_medida', y.unidade_medida,
        'consumo_7d', y.c7, 'consumo_15d', y.c15, 'consumo_30d', y.c30,
        'media_diaria_10d', y.media, 'consumo_periodo', y.cp, 'periodo_dias', (d_ate - d_de + 1),
        'media_diaria_periodo', round(y.cp / (d_ate - d_de + 1), 3))
      ELSE jsonb_build_object(
        'produto_id', y.id, 'nome', y.nome, 'categoria', y.categoria, 'unidade_medida', y.unidade_medida,
        'saldo_atual', y.estoque_atual, 'media_diaria_10d', y.media,
        'cobertura_dias', CASE WHEN y.media > 0 THEN round(y.estoque_atual / y.media, 1) END,
        'minimo_automatico', y.min_auto, 'minimo_manual', y.estoque_minimo, 'minimo_vigente', y.min_vig,
        'abaixo_do_minimo', (y.min_vig IS NOT NULL AND y.estoque_atual <= y.min_vig),
        'repor', CASE WHEN y.min_vig IS NOT NULL AND y.estoque_atual < y.min_vig THEN assistente_teto(y.min_vig - y.estoque_atual, y.unidade_medida) ELSE 0 END)
      END ORDER BY y.nome) INTO r
    FROM (
      SELECT z.*, CASE WHEN z.min_auto IS NULL AND z.estoque_minimo <= 0 THEN NULL ELSE GREATEST(z.estoque_minimo, COALESCE(z.min_auto, 0)) END AS min_vig
      FROM (
        SELECT p.id, p.nome, p.categoria, p.unidade_medida, p.estoque_atual, COALESCE(p.estoque_minimo, 0) AS estoque_minimo,
               c.c7, c.c15, c.c30, c.cp,
               CASE WHEN c.c10 > 0 THEN round(c.c10 / 10, 3) END AS media,
               CASE WHEN c.c10 > 0 THEN assistente_teto(c.c10 / 10 * (10 + COALESCE(p.dias_seguranca, 0)), p.unidade_medida) END AS min_auto
        FROM assistente_produtos(_produto, _categoria) p
        LEFT JOIN LATERAL (
          SELECT COALESCE(SUM(s.q) FILTER (WHERE s.d >= hoje - 6), 0) AS c7,
                 COALESCE(SUM(s.q) FILTER (WHERE s.d >= hoje - 9), 0) AS c10,
                 COALESCE(SUM(s.q) FILTER (WHERE s.d >= hoje - 14), 0) AS c15,
                 COALESCE(SUM(s.q) FILTER (WHERE s.d >= hoje - 29), 0) AS c30,
                 COALESCE(SUM(s.q) FILTER (WHERE s.d BETWEEN d_de AND d_ate), 0) AS cp
          FROM (SELECT m.quantidade AS q, (m.data_movimentacao AT TIME ZONE tz)::date AS d
                FROM movimentacoes m
                WHERE m.produto_id = p.id AND m.tipo = 'saida' AND m.observacao ILIKE 'requisi__o liberada #%'
                  AND m.data_movimentacao >= LEAST(t_de, (hoje - 29)::timestamp AT TIME ZONE tz)) s
        ) c ON true
        WHERE p.ativo ORDER BY p.nome LIMIT _limite OFFSET _offset) z) y;

  WHEN 'validades' THEN
    SELECT jsonb_agg(to_jsonb(x)) INTO r FROM (
      SELECT lo.id AS lote_id, p.id AS produto_id, p.nome AS produto, p.categoria, p.unidade_medida, le.nome AS local,
             lo.validade, (lo.validade - hoje) AS dias_para_vencer, lo.saldo,
             CASE WHEN lo.validade < hoje THEN 'vencido' WHEN lo.validade <= hoje + 7 THEN 'vence_em_7_dias'
                  WHEN lo.validade <= hoje + 30 THEN 'vence_em_30_dias' ELSE 'ok' END AS situacao
      FROM lotes lo JOIN assistente_produtos(_produto, _categoria) p ON p.id = lo.produto_id
      LEFT JOIN locais_estoque le ON le.id = lo.local_id
      WHERE lo.saldo > 0 AND lo.validade IS NOT NULL
        AND (_de IS NULL OR lo.validade >= _de) AND (_ate IS NULL OR lo.validade <= _ate)
      ORDER BY lo.validade, p.nome LIMIT _limite OFFSET _offset) x;

  WHEN 'emprestimos' THEN
    SELECT jsonb_agg(to_jsonb(x)) INTO r FROM (
      SELECT e.id, e.tipo, e.status, e.produto_id, COALESCE(p.nome, e.produto_nome) AS produto, p.categoria, e.quantidade, e.unidade_medida,
             e.origem, e.destino, e.data_emprestimo, e.previsao_devolucao, e.data_devolucao, le.nome AS local, e.responsavel, e.observacao
      FROM emprestimos e LEFT JOIN produtos p ON p.id = e.produto_id LEFT JOIN locais_estoque le ON le.id = e.local_id
      WHERE NOT e.dado_teste
        AND ((_produto IS NULL AND _categoria IS NULL) OR e.produto_id IN (SELECT id FROM assistente_produtos(_produto, _categoria)))
        AND (_de IS NULL OR e.data_emprestimo >= _de) AND (_ate IS NULL OR e.data_emprestimo <= _ate)
      ORDER BY e.data_emprestimo DESC, e.created_at DESC LIMIT _limite OFFSET _offset) x;

  WHEN 'avarias' THEN
    SELECT jsonb_agg(to_jsonb(x)) INTO r FROM (
      SELECT a.id, a.data, p.id AS produto_id, p.nome AS produto, p.categoria, p.unidade_medida, a.momento, a.tipo, a.motivo,
             a.quantidade, a.quantidade_avariada, a.valor_estimado, a.status, le.nome AS local, a.responsavel, a.observacao
      FROM avarias a JOIN assistente_produtos(_produto, _categoria) p ON p.id = a.produto_id
      LEFT JOIN locais_estoque le ON le.id = a.local_id
      WHERE NOT a.dado_teste AND a.data BETWEEN d_de AND d_ate
      ORDER BY a.data DESC, a.created_at DESC LIMIT _limite OFFSET _offset) x;

  WHEN 'ajustes' THEN
    SELECT jsonb_agg(to_jsonb(x)) INTO r FROM (
      SELECT a.id, a.created_at AS data, p.id AS produto_id, p.nome AS produto, p.categoria, p.unidade_medida, a.tipo, a.status,
             a.quantidade, a.saldo_antes, a.saldo_depois, a.motivo, le.nome AS local, a.solicitado_por, a.decidido_por, a.decidido_em, a.decisao_motivo
      FROM ajustes_estoque a JOIN assistente_produtos(_produto, _categoria) p ON p.id = a.produto_id
      LEFT JOIN locais_estoque le ON le.id = a.local_id
      WHERE a.created_at >= t_de AND a.created_at < t_ate
      ORDER BY a.created_at DESC LIMIT _limite OFFSET _offset) x;

  ELSE
    r := '[]'::jsonb;
  END CASE;
  RETURN COALESCE(r, '[]'::jsonb);
END $$;

CREATE FUNCTION public.assistente_consulta(_hash text, _recurso text, _produto text, _categoria text, _de date, _ate date, _limite int, _pagina int)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_id uuid;
  v_lim int := LEAST(GREATEST(COALESCE(_limite, 100), 1), 500);
  v_pag int := GREATEST(COALESCE(_pagina, 1), 1);
  v_hoje date := (now() AT TIME ZONE 'America/Fortaleza')::date;
  v_padrao boolean := _recurso IN ('entradas','saidas','requisicoes','inventarios','consumo','avarias','ajustes');
  v_params jsonb := jsonb_strip_nulls(jsonb_build_object('produto', _produto, 'categoria', _categoria, 'de', _de, 'ate', _ate, 'limite', _limite, 'pagina', _pagina));
  v_dados jsonb;
BEGIN
  SELECT id INTO v_id FROM api_chaves WHERE chave_hash = _hash AND revogada_em IS NULL;
  IF v_id IS NULL THEN
    IF (SELECT count(*) FROM api_acessos WHERE status = 401 AND created_at > now() - interval '1 hour') < 100 THEN
      INSERT INTO api_acessos (recurso, parametros, status) VALUES (left(_recurso, 40), '{}'::jsonb, 401);
    END IF;
    RETURN jsonb_build_object('status', 401);
  END IF;
  UPDATE api_chaves SET ultimo_uso = now() WHERE id = v_id;
  DELETE FROM api_acessos WHERE created_at < now() - interval '90 days';
  IF _recurso NOT IN ('indice','produtos','saldos','entradas','saidas','requisicoes','inventarios','custos','consumo','cobertura','validades','emprestimos','avarias','ajustes') THEN
    INSERT INTO api_acessos (chave_id, recurso, parametros, status) VALUES (v_id, left(_recurso, 40), v_params, 404);
    RETURN jsonb_build_object('status', 404);
  END IF;
  IF _de IS NOT NULL AND _ate IS NOT NULL AND _de > _ate THEN
    INSERT INTO api_acessos (chave_id, recurso, parametros, status) VALUES (v_id, _recurso, v_params, 400);
    RETURN jsonb_build_object('status', 400);
  END IF;
  v_dados := assistente_dados(_recurso, _produto, _categoria, _de, _ate, v_lim, (v_pag - 1) * v_lim);
  INSERT INTO api_acessos (chave_id, recurso, parametros, status, linhas) VALUES (v_id, _recurso, v_params, 200, jsonb_array_length(v_dados));
  RETURN jsonb_build_object('status', 200, 'dados', v_dados, 'limite', v_lim, 'pagina', v_pag,
    'de', CASE WHEN v_padrao THEN COALESCE(_de, v_hoje - 29) ELSE _de END,
    'ate', CASE WHEN v_padrao THEN COALESCE(_ate, v_hoje) ELSE _ate END);
END $$;

REVOKE ALL ON FUNCTION public.assistente_mestre(), public.assistente_gerar_chave(), public.assistente_revogar_chave(), public.assistente_status(),
  public.assistente_teto(numeric, text), public.assistente_produtos(text, text),
  public.assistente_dados(text, text, text, date, date, int, int),
  public.assistente_consulta(text, text, text, text, date, date, int, int) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.assistente_gerar_chave(), public.assistente_revogar_chave(), public.assistente_status() TO authenticated;
GRANT EXECUTE ON FUNCTION public.assistente_teto(numeric, text), public.assistente_produtos(text, text),
  public.assistente_dados(text, text, text, date, date, int, int),
  public.assistente_consulta(text, text, text, text, date, date, int, int) TO service_role;