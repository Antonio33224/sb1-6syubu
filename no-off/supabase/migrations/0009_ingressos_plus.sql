-- =====================================================================
-- 0009 — Ingressos+ (redesign): destaques, estado de venda e contador público
--
-- Migração ADITIVA e idempotente. Não remove tabelas, colunas ou dados.
--
-- 1. events.featured / events.featured_order — evento em destaque na Home,
--    definido SOMENTE pelo super admin (RPC auditada). Produtores não alteram.
-- 2. public_events ganha 3 colunas no FINAL (create or replace view só permite
--    acrescentar): featured, featured_order e sales_state, calculado a partir
--    dos lotes reais (batch_stock) e da capacidade da festa.
--      on_sale  — há lote à venda agora
--      upcoming — vendas ainda não abertas (lote com início futuro / aguardando)
--      paused   — vendas pausadas pelo produtor
--      sold_out — todos os lotes esgotados (ou capacidade atingida)
--      ended    — vendas encerradas (prazo dos lotes / festa já aconteceu)
--      none     — sem venda de ingressos pela plataforma
-- 3. public_buyers_count() — número agregado de compradores distintos com
--    pedido pago. Não expõe nenhum dado pessoal.
-- 4. admin_events_overview() devolve também featured/featured_order.
-- =====================================================================

alter table public.events add column if not exists featured       boolean not null default false;
alter table public.events add column if not exists featured_order int     not null default 0
  check (featured_order between 0 and 999);
create index if not exists events_featured_idx on public.events (featured, featured_order) where featured;

-- ---------------------------------------------------------------------
-- Produtor não altera destaque (mesma função da 0006 + featured/featured_order).
-- ---------------------------------------------------------------------
create or replace function public.protect_event_fields()
returns trigger language plpgsql security definer set search_path = public as $$
declare v public.venues;
begin
  if auth.uid() is not null and not public.is_admin() then
    if tg_op = 'INSERT' then
      new.producer_id := auth.uid();
      new.visibility := 'visible';
      new.hide_price := false; new.hide_location := false; new.hide_name := false; new.hide_capacity := false;
      new.is_demo := false;
      new.featured := false; new.featured_order := 0;
      if new.status = 'suspended' then new.status := 'draft'; end if;
    else
      new.producer_id := old.producer_id;
      new.visibility := old.visibility;
      new.hide_price := old.hide_price; new.hide_location := old.hide_location;
      new.hide_name := old.hide_name; new.hide_capacity := old.hide_capacity;
      new.is_demo := old.is_demo;
      new.featured := old.featured; new.featured_order := old.featured_order;
      new.created_at := old.created_at;
      -- Produtor não suspende nem reativa uma festa suspensa.
      if old.status = 'suspended' or new.status = 'suspended' then new.status := old.status; end if;
    end if;
  end if;
  -- Cidade/UF herdadas da casa quando não informadas.
  if new.venue_id is not null and (new.city is null or new.state is null) then
    select * into v from public.venues where id = new.venue_id;
    new.city := coalesce(new.city, v.city);
    new.state := coalesce(new.state, v.state);
  end if;
  new.updated_at := now();
  return new;
end $$;

-- ---------------------------------------------------------------------
-- Estado de venda agregado de uma festa (usado pela view pública).
-- ---------------------------------------------------------------------
create or replace function public.event_sales_state(p_event uuid)
returns text language plpgsql stable security definer set search_path = public as $$
declare
  e public.events;
  t record;
  n_total int; n_on int; n_up int; n_paused int; n_sold int;
begin
  select * into e from public.events where id = p_event;
  if not found then return 'none'; end if;

  select count(*)::int,
         count(*) filter (where s.state = 'on_sale')::int,
         count(*) filter (where s.state in ('upcoming', 'waiting'))::int,
         count(*) filter (where s.state = 'paused')::int,
         count(*) filter (where s.state in ('sold_out', 'reserved_out'))::int
    into n_total, n_on, n_up, n_paused, n_sold
    from public.batch_stock(p_event) s
   where s.status <> 'closed';

  if n_total = 0 then return 'none'; end if;
  if e.event_date < (now() at time zone 'America/Sao_Paulo')::date then return 'ended'; end if;

  if e.capacity is not null then
    select * into t from public.event_ticket_totals(p_event);
    if coalesce(t.sold, 0) + coalesce(t.reserved, 0) >= e.capacity then return 'sold_out'; end if;
  end if;

  if n_on > 0 then return 'on_sale'; end if;
  if n_up > 0 then return 'upcoming'; end if;
  if n_paused > 0 then return 'paused'; end if;
  if n_sold > 0 then return 'sold_out'; end if;
  return 'ended';
end $$;
revoke execute on function public.event_sales_state(uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- VIEW PÚBLICA — idêntica à 0006, com 3 colunas novas no final.
-- ---------------------------------------------------------------------
create or replace view public.public_events with (security_barrier = true) as
select
  e.id,
  case when h.name then e.id::text else e.slug end                              as slug,
  case when h.name then null else e.name end                                   as name,
  e.description,
  e.cover_image,
  e.gallery,
  e.event_date,
  e.start_time,
  e.category,
  case when h.price then null else coalesce(mp.min_price, e.ticket_price) end  as ticket_price,
  case when h.location then null else e.ticket_url end                         as ticket_url,
  case when h.location then null else e.venue_id end                           as venue_id,
  case when h.location then null else coalesce(e.location_name, v.name) end    as location_name,
  case when h.location then null else coalesce(e.address, v.address) end       as address,
  coalesce(e.city, v.city)                                                     as city,
  coalesce(e.state, v.state)                                                   as state,
  case when h.capacity then null else e.capacity end                           as capacity,
  case when h.capacity then null else coalesce(st.sold, 0) end                 as tickets_sold,
  e.dj_names,
  e.music_styles,
  e.is_demo,
  e.created_at,
  h.name     as name_hidden,
  h.price    as price_hidden,
  h.location as location_hidden,
  h.capacity as capacity_hidden,
  exists (select 1 from public.ticket_batches b where b.event_id = e.id and b.status <> 'closed') as has_tickets,
  e.featured,
  e.featured_order,
  public.event_sales_state(e.id) as sales_state
from public.events e
left join public.venues v on v.id = e.venue_id
left join public.profiles p on p.id = e.producer_id
cross join lateral (
  select e.visibility = 'partial' and e.hide_name     as name,
         e.visibility = 'partial' and e.hide_price    as price,
         e.visibility = 'partial' and e.hide_location as location,
         e.visibility = 'partial' and e.hide_capacity as capacity
) h
left join lateral (
  select min(b.price) as min_price from public.ticket_batches b where b.event_id = e.id and b.status = 'active'
) mp on true
left join lateral (
  select sum(oi.quantity)::int as sold
    from public.order_items oi join public.orders o on o.id = oi.order_id
   where o.event_id = e.id and o.status = 'paid'
) st on true
where e.status = 'published'
  and e.visibility <> 'hidden'
  and (e.producer_id is null or p.suspended_at is null);

revoke all on public.public_events from public;
grant select on public.public_events to anon, authenticated, service_role;

-- ---------------------------------------------------------------------
-- Contador público (somente o número agregado).
-- ---------------------------------------------------------------------
create or replace function public.public_buyers_count()
returns int language sql stable security definer set search_path = public as $$
  select count(distinct o.user_id)::int from public.orders o where o.status = 'paid';
$$;
revoke execute on function public.public_buyers_count() from public;
grant execute on function public.public_buyers_count() to anon, authenticated;

-- ---------------------------------------------------------------------
-- Super admin: marcar / desmarcar destaque (auditado).
-- ---------------------------------------------------------------------
create or replace function public.admin_set_event_featured(p_event uuid, p_featured boolean, p_order int default 0)
returns void language plpgsql volatile security definer set search_path = public as $$
declare old_e public.events;
begin
  if not public.is_admin() then raise exception 'Acesso restrito ao super admin.'; end if;
  if p_order is null or p_order < 0 or p_order > 999 then raise exception 'Ordem inválida.'; end if;
  select * into old_e from public.events where id = p_event for update;
  if not found then raise exception 'Festa não encontrada.'; end if;
  update public.events set featured = coalesce(p_featured, false),
         featured_order = case when coalesce(p_featured, false) then p_order else 0 end
   where id = p_event;
  perform public.audit('event.featured_changed', 'event', p_event::text, jsonb_build_object(
    'from', old_e.featured, 'to', coalesce(p_featured, false), 'order', p_order), 'info');
end $$;
revoke execute on function public.admin_set_event_featured(uuid, boolean, int) from public, anon;
grant execute on function public.admin_set_event_featured(uuid, boolean, int) to authenticated;

-- ---------------------------------------------------------------------
-- Visão geral do super admin com o destaque (assinatura muda → drop + create).
-- ---------------------------------------------------------------------
drop function if exists public.admin_events_overview();
create function public.admin_events_overview()
returns table (event_id uuid, name text, slug text, event_date date, city text, status text, visibility text,
               hide_price boolean, hide_location boolean, hide_name boolean, hide_capacity boolean,
               producer_id uuid, producer_username text, producer_suspended boolean, capacity int, sold int, gross numeric,
               featured boolean, featured_order int)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Acesso restrito ao super admin.'; end if;
  return query
    select e.id, e.name, e.slug, e.event_date, coalesce(e.city, v.city), e.status, e.visibility,
           e.hide_price, e.hide_location, e.hide_name, e.hide_capacity,
           e.producer_id, p.username, p.suspended_at is not null, e.capacity,
           coalesce((select sum(oi.quantity) from public.order_items oi join public.orders o on o.id = oi.order_id where o.event_id = e.id and o.status = 'paid'), 0)::int,
           coalesce((select sum(o.total) from public.orders o where o.event_id = e.id and o.status = 'paid'), 0),
           e.featured, e.featured_order
      from public.events e
      left join public.venues v on v.id = e.venue_id
      left join public.profiles p on p.id = e.producer_id
     order by e.event_date desc;
end $$;
revoke execute on function public.admin_events_overview() from public, anon;
grant execute on function public.admin_events_overview() to authenticated;
