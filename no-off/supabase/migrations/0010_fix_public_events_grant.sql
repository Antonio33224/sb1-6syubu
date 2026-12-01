-- 0010 — Corrige a 0009: a view public_events chama event_sales_state(), mas a 0009
-- revogou EXECUTE dessa função de anon/authenticated. Sem a permissão, qualquer
-- leitura da view falha com "permission denied" (HTTP 403) e a Home não carrega eventos.
-- A função é STABLE/SECURITY DEFINER e só devolve o estado de venda (texto), sem dados pessoais.
grant execute on function public.event_sales_state(uuid) to anon, authenticated;
