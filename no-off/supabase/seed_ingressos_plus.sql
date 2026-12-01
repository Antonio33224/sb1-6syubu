-- Ingressos+: estabelecimentos e eventos da vitrine (modelo da Home).
-- Nomes fictícios; fotos do próprio site (/images). Pode rodar de novo: usa slug.
begin;

insert into public.venues (name, slug, description, category, city, state, neighborhood, address, cover_image, gallery, music_styles, opening_days, price_range, capacity)
values
 ('Arena Horizonte', 'arena-horizonte', 'Parque de festivais a céu aberto, com três palcos e área de camping. Casa do Horizonte Festival.', 'festival', 'Itu', 'SP', 'Zona Rural', 'Rod. Castello Branco, km 72', '/images/festival-lights.jpg', '{/images/festival-stage.jpg,/images/confetti-arena.jpg}', '{eletrônica,house,techno}', '{sex,sáb,dom}', 4, 60000),
 ('Parque das Luzes', 'parque-das-luzes', 'Grande área de shows na zona sul de São Paulo, palco principal com iluminação 360°.', 'festival', 'São Paulo', 'SP', 'Interlagos', 'Av. Senador Teotônio Vilela, 261', '/images/concert-red.jpg', '{/images/confetti-crowd.jpg,/images/crowd-hearts.jpg}', '{pop,rock,indie}', '{sáb,dom}', 3, 45000),
 ('Casa Noir', 'casa-noir', 'Clube intimista em Pinheiros, cabine no centro da pista e som de alta fidelidade.', 'boate', 'São Paulo', 'SP', 'Pinheiros', 'R. dos Pinheiros, 1200', '/images/dj-booth.jpg', '{/images/dj-hands.jpg,/images/vinyl.jpg}', '{house,deep house}', '{qui,sex,sáb}', 3, 900),
 ('Galpão Aurora', 'galpao-aurora', 'Galpão industrial na Barra Funda para shows e noites de R&B e soul.', 'boate', 'São Paulo', 'SP', 'Barra Funda', 'R. Mário de Andrade, 400', '/images/performer-smoke.jpg', '{/images/stage-haze.jpg,/images/warehouse-party.jpg}', '{r&b,soul,pop}', '{sex,sáb}', 3, 3500),
 ('Club Púrpura', 'club-purpura', 'Pista com lasers e telão de LED na Vila Olímpia, noites de groove e eletrônica.', 'boate', 'São Paulo', 'SP', 'Vila Olímpia', 'R. Olimpíadas, 66', '/images/lasers.jpg', '{/images/laser-red.jpg,/images/dance-floor.jpg}', '{groove,eletrônica,funk}', '{qua,sex,sáb}', 2, 1500)
on conflict (slug) do update set
  name = excluded.name, description = excluded.description, category = excluded.category, city = excluded.city,
  state = excluded.state, neighborhood = excluded.neighborhood, address = excluded.address, cover_image = excluded.cover_image,
  gallery = excluded.gallery, music_styles = excluded.music_styles, opening_days = excluded.opening_days,
  price_range = excluded.price_range, capacity = excluded.capacity;

insert into public.events (venue_id, name, slug, description, cover_image, gallery, event_date, start_time, ticket_price, dj_names, music_styles, category, location_name, city, state, status, visibility, featured, featured_order)
select v.id, x.name, x.slug, x.descr, x.img, x.gal::text[], x.d::date, x.t, x.price, x.djs::text[], x.styles::text[], x.cat, v.name, v.city, v.state, 'published', 'visible', x.feat, x.ord
from (values
 ('arena-horizonte', 'Horizonte Festival 2027', 'horizonte-festival-2027', 'Três dias de música eletrônica em Itu, de 12 a 14 de abril: palcos cenográficos, fogos e os maiores DJs da cena.', '/images/confetti-arena.jpg', '{/images/festival-lights.jpg,/images/festival-stage.jpg}', '2027-04-12', '14:00', 899.00, '{Line-up a anunciar}', '{eletrônica,techno,house}', 'festival', false, 0),
 ('casa-noir', 'Sessão Analógica', 'sessao-analogica', 'Noite de house e melodic techno só em vinil, com set estendido até o amanhecer.', '/images/dj-booth.jpg', '{/images/dj-hands.jpg,/images/vinyl.jpg}', '2026-12-15', '23:00', 120.00, '{DJ Marcos Veil}', '{house,melodic techno}', 'festa', false, 0),
 ('parque-das-luzes', 'Festival Aurora', 'festival-aurora', 'Um dia inteiro de pop, rock e indie em quatro palcos no Parque das Luzes.', '/images/concert-red.jpg', '{/images/confetti-crowd.jpg,/images/crowd-hearts.jpg}', '2026-12-22', '12:00', 549.00, '{Vários artistas}', '{pop,rock,indie}', 'festival', false, 0),
 ('galpao-aurora', 'Midnight Soul', 'midnight-soul', 'Show de R&B e soul com banda ao vivo e after com DJs convidados.', '/images/performer-smoke.jpg', '{/images/stage-haze.jpg,/images/microphone.jpg}', '2026-12-29', '22:00', 399.00, '{Banda Noturna}', '{r&b,soul}', 'festa', false, 0),
 ('club-purpura', 'Purple Beats', 'purple-beats', 'Groove, house e eletrônica na pista de lasers do Club Púrpura.', '/images/lasers.jpg', '{/images/laser-red.jpg,/images/dance-floor.jpg}', '2027-01-06', '23:00', 199.00, '{Lia Ramos,DJ Kôr}', '{groove,house}', 'festa', false, 0)
) as x(venue_slug, name, slug, descr, img, gal, d, t, price, djs, styles, cat, feat, ord)
join public.venues v on v.slug = x.venue_slug
on conflict (slug) do update set
  venue_id = excluded.venue_id, name = excluded.name, description = excluded.description, cover_image = excluded.cover_image,
  gallery = excluded.gallery, event_date = excluded.event_date, start_time = excluded.start_time, ticket_price = excluded.ticket_price,
  dj_names = excluded.dj_names, music_styles = excluded.music_styles, category = excluded.category, location_name = excluded.location_name,
  city = excluded.city, state = excluded.state, status = 'published', visibility = 'visible',
  hide_name = false, hide_price = false, hide_location = false, hide_capacity = false;

commit;

select (select count(*) from public.venues) as estabelecimentos,
       (select count(*) from public.public_events) as eventos_na_vitrine;

-- Capas coloridas (tons roxos), enviadas ao Storage, bucket event-images:
update public.events e set cover_image = 'https://rjapwkyptvcuamnsvocp.supabase.co/storage/v1/object/public/event-images/' || x.f || '.jpg'
  from (values ('horizonte-festival-2027','ip-confetti-arena'),('sessao-analogica','ip-dj-booth'),('festival-aurora','ip-concert-red'),('midnight-soul','ip-performer-smoke'),('purple-beats','ip-lasers')) x(s,f) where e.slug = x.s;
update public.venues v set cover_image = 'https://rjapwkyptvcuamnsvocp.supabase.co/storage/v1/object/public/event-images/' || x.f || '.jpg'
  from (values ('arena-horizonte','ip-festival-lights'),('parque-das-luzes','ip-concert-red'),('casa-noir','ip-dj-booth'),('galpao-aurora','ip-performer-smoke'),('club-purpura','ip-lasers')) x(s,f) where v.slug = x.s;
-- Destaque da Home: feito pelo painel (Eventos e destaques), só o Horizonte Festival 2027.
