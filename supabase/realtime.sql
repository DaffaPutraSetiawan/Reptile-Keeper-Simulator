-- v79 (web): Realtime lewat Broadcast dari database, menggantikan Postgres Changes.
-- Postgres Changes membuat Realtime terus memanggil realtime.list_changes (query terberat di database, ±1,8 juta panggilan)
-- dan memakan banyak memori; pada 22 Des 2026 00.20 WIB memori database penuh (swap) sampai semua permintaan timeout.
-- Sekarang trigger mengirim kabar sekali per perubahan ke topik pribadi:
--   'u:<id pemain>'  event 'msg'   = pesan pribadi baru / berubah (dihapus, kutipan jadi "pesan dihapus"), isi {op, row}
--                    event 'soc'   = pertemanan / trade yang ditujukan ke pemain berubah (browser memuat ulang get_social)
--                    event 'claim' = ada kiriman baru (hasil trade, Pasar Pemain, kontes) untuk diklaim
--   'global'         event 'g'     = chat Global baru / berubah / dihapus, isi {op, row} atau {op:'DELETE', id}
-- Topik bersifat private: pemain hanya bisa mendengar topiknya sendiri + 'global' (kebijakan di realtime.messages),
-- dan tidak ada kebijakan insert, jadi browser tidak bisa mengirim broadcast palsu.
-- Pesan yang hanya ditandai sudah dibaca (read_at) tidak dikirim (browser tidak memakainya).

create or replace function public._rt_send(p_payload jsonb, p_event text, p_topic text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform realtime.send(p_payload, p_event, p_topic, true);
exception when others then
  raise warning '_rt_send % %: %', p_topic, p_event, sqlerrm;   -- kabar realtime gagal tidak boleh membatalkan perubahan data
end $$;

create or replace function public._rt_messages() returns trigger
language plpgsql security definer set search_path = '' as $$
declare p jsonb := jsonb_build_object('op', tg_op, 'row', to_jsonb(new));
begin
  perform public._rt_send(p, 'msg', 'u:' || new.recipient::text);
  if new.sender is distinct from new.recipient then
    perform public._rt_send(p, 'msg', 'u:' || new.sender::text);
  end if;
  return null;
end $$;

create or replace function public._rt_global() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    perform public._rt_send(jsonb_build_object('op', 'DELETE', 'id', old.id), 'g', 'global');
  else
    perform public._rt_send(jsonb_build_object('op', tg_op, 'row', to_jsonb(new),
      'b', case when tg_op = 'INSERT' then (select s.rank ->> 'b' from public.saves s where s.user_id = new.sender) end), 'g', 'global');   -- v92: b = lencana pengirim
  end if;
  return null;
end $$;

-- v79 (web, tahap 2): kedua pihak dikabari, jadi status permintaan/tawaran yang saya kirim juga langsung berubah
create or replace function public._rt_friend() returns trigger
language plpgsql security definer set search_path = '' as $$
declare r record;
begin
  if tg_op = 'DELETE' then r := old; else r := new; end if;
  perform public._rt_send('{}'::jsonb, 'soc', 'u:' || r.addressee::text);
  perform public._rt_send('{}'::jsonb, 'soc', 'u:' || r.requester::text);
  return null;
end $$;

create or replace function public._rt_trade() returns trigger
language plpgsql security definer set search_path = '' as $$
declare r record;
begin
  if tg_op = 'DELETE' then r := old; else r := new; end if;
  perform public._rt_send('{}'::jsonb, 'soc', 'u:' || r.to_user::text);
  perform public._rt_send('{}'::jsonb, 'soc', 'u:' || r.from_user::text);
  return null;
end $$;

create or replace function public._rt_delivery() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform public._rt_send('{}'::jsonb, 'claim', 'u:' || new.user_id::text);
  return null;
end $$;

revoke all on function public._rt_send(jsonb, text, text) from public, anon, authenticated;
revoke all on function public._rt_messages(), public._rt_global(), public._rt_friend(), public._rt_trade(), public._rt_delivery() from public, anon, authenticated;

drop trigger if exists rt_messages_ins on public.messages;
drop trigger if exists rt_messages_upd on public.messages;
create trigger rt_messages_ins after insert on public.messages for each row execute function public._rt_messages();
create trigger rt_messages_upd after update on public.messages for each row
  when (old.deleted_at is distinct from new.deleted_at or old.reply_body is distinct from new.reply_body)
  execute function public._rt_messages();

drop trigger if exists rt_global_ins on public.global_messages;
drop trigger if exists rt_global_upd on public.global_messages;
drop trigger if exists rt_global_del on public.global_messages;
create trigger rt_global_ins after insert on public.global_messages for each row execute function public._rt_global();
create trigger rt_global_upd after update on public.global_messages for each row
  when (old.deleted_at is distinct from new.deleted_at or old.reply_body is distinct from new.reply_body or old.body is distinct from new.body)
  execute function public._rt_global();
create trigger rt_global_del after delete on public.global_messages for each row execute function public._rt_global();

drop trigger if exists rt_friendships on public.friendships;
create trigger rt_friendships after insert or update or delete on public.friendships for each row execute function public._rt_friend();
drop trigger if exists rt_trades on public.trades;
create trigger rt_trades after insert or update or delete on public.trades for each row execute function public._rt_trade();
drop trigger if exists rt_deliveries on public.deliveries;
create trigger rt_deliveries after insert on public.deliveries for each row execute function public._rt_delivery();

-- v79 (web, tahap 2): mute chat, kabar masukan (feedback) & laporan chat untuk admin juga lewat broadcast
--   'u:<id>' event 'mute' = status bisu saya berubah (browser memuat ulang get_chat_mute)
--            event 'fb'   = laporan/saran saya dibalas atau dikomentari, atau saran yang saya dukung berubah status
--   'admin'  event 'rep'  = laporan chat baru / diselesaikan (hanya admin yang boleh mendengar)
create or replace function public._rt_mute() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then perform public._rt_send('{}'::jsonb, 'mute', 'u:' || old.user_id::text);
  else perform public._rt_send('{}'::jsonb, 'mute', 'u:' || new.user_id::text); end if;
  return null;
end $$;

create or replace function public._rt_bug() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v uuid;
begin
  if new.user_id is not null then perform public._rt_send('{}'::jsonb, 'fb', 'u:' || new.user_id::text); end if;
  if new.kind = 'idea' then
    for v in select user_id from public.idea_votes where report_id = new.id loop
      perform public._rt_send('{}'::jsonb, 'fb', 'u:' || v::text);
    end loop;
  end if;
  return null;
end $$;

create or replace function public._rt_bug_comment() returns trigger
language plpgsql security definer set search_path = '' as $$
declare o uuid;
begin
  select user_id into o from public.bug_reports where id = new.report_id;
  if o is not null and o is distinct from new.user_id then perform public._rt_send('{}'::jsonb, 'fb', 'u:' || o::text); end if;
  return null;
end $$;

create or replace function public._rt_chat_report() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform public._rt_send('{}'::jsonb, 'rep', 'admin');
  return null;
end $$;

revoke all on function public._rt_mute(), public._rt_bug(), public._rt_bug_comment(), public._rt_chat_report() from public, anon, authenticated;

drop trigger if exists rt_mutes on public.chat_mutes;
create trigger rt_mutes after insert or update or delete on public.chat_mutes for each row execute function public._rt_mute();
drop trigger if exists rt_bugs on public.bug_reports;
create trigger rt_bugs after update on public.bug_reports for each row
  when (old.admin_at is distinct from new.admin_at) execute function public._rt_bug();
drop trigger if exists rt_bug_comments on public.bug_comments;
create trigger rt_bug_comments after insert on public.bug_comments for each row execute function public._rt_bug_comment();
drop trigger if exists rt_chat_reports on public.chat_reports;
create trigger rt_chat_reports after insert or update of status on public.chat_reports for each row execute function public._rt_chat_report();

-- siapa boleh mendengar topik private: pemain yang login, hanya topiknya sendiri dan 'global'; 'admin' khusus admin
drop policy if exists morph_rt_read on realtime.messages;
create policy morph_rt_read on realtime.messages for select to authenticated
  using (realtime.messages.extension = 'broadcast'
         and (realtime.topic() = 'u:' || (select auth.uid())::text or realtime.topic() = 'global'
              or (realtime.topic() = 'admin' and (select public.is_admin()))));

-- Dijalankan 22 Des 2026 setelah web baru tayang: tabel dikeluarkan dari publikasi Postgres Changes.
do $$ declare tb text; begin
  foreach tb in array array['messages','global_messages','friendships','trades','deliveries','chat_mutes'] loop
    if exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = tb) then
      execute format('alter publication supabase_realtime drop table public.%I', tb);
    end if;
  end loop;
end $$;
