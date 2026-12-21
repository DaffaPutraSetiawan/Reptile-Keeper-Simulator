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
    perform public._rt_send(jsonb_build_object('op', tg_op, 'row', to_jsonb(new)), 'g', 'global');
  end if;
  return null;
end $$;

create or replace function public._rt_friend() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then perform public._rt_send('{}'::jsonb, 'soc', 'u:' || old.addressee::text);
  else perform public._rt_send('{}'::jsonb, 'soc', 'u:' || new.addressee::text); end if;
  return null;
end $$;

create or replace function public._rt_trade() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then perform public._rt_send('{}'::jsonb, 'soc', 'u:' || old.to_user::text);
  else perform public._rt_send('{}'::jsonb, 'soc', 'u:' || new.to_user::text); end if;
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

-- siapa boleh mendengar topik private: pemain yang login, hanya topiknya sendiri dan 'global'
drop policy if exists morph_rt_read on realtime.messages;
create policy morph_rt_read on realtime.messages for select to authenticated
  using (realtime.messages.extension = 'broadcast'
         and (realtime.topic() = 'u:' || (select auth.uid())::text or realtime.topic() = 'global'));

-- Langkah terakhir (dijalankan setelah web baru tayang): tabel dikeluarkan dari publikasi Postgres Changes.
-- alter publication supabase_realtime drop table public.messages, public.global_messages, public.friendships,
--   public.trades, public.deliveries, public.chat_mutes;
