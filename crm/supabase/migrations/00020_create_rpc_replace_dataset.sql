-- RC-002: substituição atômica de dataset de vendas/adimplência.
-- A troca (DELETE + INSERT) ocorre DENTRO da transação implícita da função,
-- garantindo que o dataset anterior NUNCA fica parcial:
-- ou o novo dataset inteiro é gravado (ok=true) ou a transação reverte e o
-- dataset anterior permanece intacto.
-- As datas (data_baixa, data_filiacao) já devem chegar como ISO "YYYY-MM-DD".

CREATE OR REPLACE FUNCTION public.replace_dataset_vendas(p_registros jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  v_total BIGINT;
BEGIN
  IF p_registros IS NULL OR jsonb_array_length(p_registros) = 0 THEN
    RETURN jsonb_build_object('ok', false, 'message', 'dataset_vazio', 'importadas', 0);
  END IF;

  DELETE FROM public.vendas WHERE true;

  INSERT INTO public.vendas (
    promotor_vendas, prospeccoes, refiliacoes, vendas,
    media_vendas_por_dia, qualidade_cadastral, app_baixados, perc_app_baixado,
    homologados_m1, homologados_m2, homologados_totais, nao_homologados
  )
  SELECT
    NULLIF(r->>'promotor_vendas', ''),
    NULLIF(r->>'prospeccoes', '')::integer,
    NULLIF(r->>'refiliacoes', '')::integer,
    NULLIF(r->>'vendas', '')::integer,
    NULLIF(r->>'media_vendas_por_dia', '')::numeric,
    NULLIF(r->>'qualidade_cadastral', '')::numeric,
    NULLIF(r->>'app_baixados', '')::integer,
    NULLIF(r->>'perc_app_baixado', '')::numeric,
    NULLIF(r->>'homologados_m1', '')::integer,
    NULLIF(r->>'homologados_m2', '')::integer,
    NULLIF(r->>'homologados_totais', '')::integer,
    NULLIF(r->>'nao_homologados', '')::integer
  FROM jsonb_array_elements(p_registros) AS r;

  GET DIAGNOSTICS v_total = ROW_COUNT;
  RETURN jsonb_build_object('ok', true, 'importadas', v_total);
END;
$$;

CREATE OR REPLACE FUNCTION public.replace_dataset_adimplencia(p_registros jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  v_total BIGINT;
BEGIN
  IF p_registros IS NULL OR jsonb_array_length(p_registros) = 0 THEN
    RETURN jsonb_build_object('ok', false, 'message', 'dataset_vazio', 'importadas', 0);
  END IF;

  DELETE FROM public.adimplencia WHERE true;

  INSERT INTO public.adimplencia (
    referencia, data_baixa, regional, franquia, matricula, data_filiacao,
    email, celular, homologado, forma_pagamento, alterou_contrato,
    mensalidades, valor_gerado, promotor_vendas, usuario_baixa, recorrencia,
    link_conciliador, frequencia_baixa, prev_desf_massa, grupo
  )
  SELECT
    NULLIF(r->>'referencia', ''),
    NULLIF(r->>'data_baixa', '')::date,
    NULLIF(r->>'regional', ''),
    NULLIF(r->>'franquia', ''),
    NULLIF(r->>'matricula', ''),
    NULLIF(r->>'data_filiacao', '')::date,
    NULLIF(r->>'email', ''),
    NULLIF(r->>'celular', ''),
    NULLIF(r->>'homologado', ''),
    NULLIF(r->>'forma_pagamento', ''),
    NULLIF(r->>'alterou_contrato', ''),
    NULLIF(r->>'mensalidades', '')::integer,
    NULLIF(r->>'valor_gerado', '')::numeric,
    NULLIF(r->>'promotor_vendas', ''),
    NULLIF(r->>'usuario_baixa', ''),
    NULLIF(r->>'recorrencia', ''),
    NULLIF(r->>'link_conciliador', ''),
    NULLIF(r->>'frequencia_baixa', ''),
    NULLIF(r->>'prev_desf_massa', ''),
    NULLIF(r->>'grupo', '')
  FROM jsonb_array_elements(p_registros) AS r;

  GET DIAGNOSTICS v_total = ROW_COUNT;
  RETURN jsonb_build_object('ok', true, 'importadas', v_total);
END;
$$;