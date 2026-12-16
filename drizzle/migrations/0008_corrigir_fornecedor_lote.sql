CREATE OR REPLACE FUNCTION public.editar_fornecedor_lote(_lote_id uuid, _fornecedor text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_usuario record;
  v_lote public.lotes%ROWTYPE;
  v_fornecedor text;
BEGIN
  SELECT u.nome, u.cargo INTO v_usuario
  FROM public.usuarios u
  WHERE u.auth_user_id = auth.uid() AND u.ativo = true;

  IF v_usuario IS NULL OR v_usuario.cargo NOT IN ('mestre', 'lider', 'estoquista') THEN
    RAISE EXCEPTION 'Seu perfil não permite alterar o fornecedor da entrada';
  END IF;

  v_fornecedor := NULLIF(btrim(_fornecedor), '');
  IF v_fornecedor IS NULL THEN
    RAISE EXCEPTION 'Selecione o novo fornecedor';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM (
      SELECT fornecedor FROM public.lotes
      UNION
      SELECT fornecedor FROM public.movimentacoes
    ) cadastrados
    WHERE fornecedor IS NOT NULL
      AND btrim(fornecedor) <> ''
      AND upper(btrim(fornecedor)) = upper(v_fornecedor)
  ) THEN
    RAISE EXCEPTION 'Selecione um fornecedor já cadastrado nas entradas';
  END IF;

  SELECT * INTO v_lote FROM public.lotes WHERE id = _lote_id FOR UPDATE;
  IF v_lote.id IS NULL THEN
    RAISE EXCEPTION 'Entrada não encontrada';
  END IF;

  IF upper(btrim(COALESCE(v_lote.fornecedor, ''))) = upper(v_fornecedor) THEN
    RAISE EXCEPTION 'Selecione um fornecedor diferente do atual';
  END IF;

  INSERT INTO public.entrada_alteracoes (
    lote_id, dados_antes, dados_depois, alterado_por, cargo
  ) VALUES (
    _lote_id,
    jsonb_build_object(
      'quantidade', v_lote.quantidade_inicial,
      'validade', v_lote.validade,
      'custo_unitario', v_lote.custo_unitario,
      'fornecedor', v_lote.fornecedor,
      'observacao', v_lote.observacao
    ),
    jsonb_build_object(
      'quantidade', v_lote.quantidade_inicial,
      'validade', v_lote.validade,
      'custo_unitario', v_lote.custo_unitario,
      'fornecedor', v_fornecedor,
      'observacao', v_lote.observacao
    ),
    v_usuario.nome,
    v_usuario.cargo
  );

  UPDATE public.lotes
  SET fornecedor = v_fornecedor,
      updated_at = now()
  WHERE id = _lote_id;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.editar_fornecedor_lote(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.editar_fornecedor_lote(uuid, text) TO authenticated, service_role;