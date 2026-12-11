CREATE INDEX IF NOT EXISTS usuarios_auth_user_id_idx ON public.usuarios (auth_user_id);

CREATE OR REPLACE FUNCTION public.usuario_somente_leitura()
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.usuarios u
    WHERE u.auth_user_id = auth.uid() AND u.cargo = 'assistente_ia'
  );
$$;
REVOKE EXECUTE ON FUNCTION public.usuario_somente_leitura() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.usuario_somente_leitura() TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.bloquear_escrita_somente_leitura()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.usuario_somente_leitura() THEN
    RAISE EXCEPTION 'O perfil Assistente IA é somente leitura: esta operação não é permitida.'
      USING ERRCODE = '42501';
  END IF;
  RETURN NULL;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.bloquear_escrita_somente_leitura() FROM PUBLIC, anon, authenticated;

DO $$
DECLARE t record;
BEGIN
  FOR t IN
    SELECT c.relname AS nome
    FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relkind = 'r'
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS a_bloqueio_somente_leitura ON public.%I', t.nome);
    EXECUTE format(
      'CREATE TRIGGER a_bloqueio_somente_leitura BEFORE INSERT OR UPDATE OR DELETE ON public.%I
       FOR EACH STATEMENT EXECUTE FUNCTION public.bloquear_escrita_somente_leitura()', t.nome);

    EXECUTE format('DROP POLICY IF EXISTS somente_leitura_bloqueia_insert ON public.%I', t.nome);
    EXECUTE format('DROP POLICY IF EXISTS somente_leitura_bloqueia_update ON public.%I', t.nome);
    EXECUTE format('DROP POLICY IF EXISTS somente_leitura_bloqueia_delete ON public.%I', t.nome);
    EXECUTE format(
      'CREATE POLICY somente_leitura_bloqueia_insert ON public.%I AS RESTRICTIVE FOR INSERT TO authenticated
       WITH CHECK (NOT (SELECT public.usuario_somente_leitura()))', t.nome);
    EXECUTE format(
      'CREATE POLICY somente_leitura_bloqueia_update ON public.%I AS RESTRICTIVE FOR UPDATE TO authenticated
       USING (NOT (SELECT public.usuario_somente_leitura()))
       WITH CHECK (NOT (SELECT public.usuario_somente_leitura()))', t.nome);
    EXECUTE format(
      'CREATE POLICY somente_leitura_bloqueia_delete ON public.%I AS RESTRICTIVE FOR DELETE TO authenticated
       USING (NOT (SELECT public.usuario_somente_leitura()))', t.nome);
  END LOOP;
END $$;