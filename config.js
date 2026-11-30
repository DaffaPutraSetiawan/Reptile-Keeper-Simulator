// Konfigurasi MorphLab.
// Isi dua nilai di bawah dari Supabase Dashboard → Project Settings → API Keys.
// Publishable key (sb_publishable_...) memang aman untuk ditaruh di kode publik;
// yang melindungi data adalah Row Level Security di supabase/schema.sql.
// JANGAN PERNAH menaruh secret key (sb_secret_...) atau service_role key di sini.
// Kalau dibiarkan kosong, game tetap jalan dalam mode offline (save lokal saja).
window.MORPHLAB_CONFIG = {
  supabaseUrl: 'https://cpmzgrxnxkznnkkdgbgs.supabase.co',
  supabasePublishableKey: 'sb_publishable_Jox0f2l9PqEJGKT5naGZLQ_3keV8rmj',
  // v68 (web): Site Key Cloudflare Turnstile (verifikasi keamanan di form akun). Kunci ini publik; Secret Key-nya
  // hanya diisi di Supabase Dashboard → Authentication → Attack Protection, JANGAN di sini.
  turnstileSiteKey: '0x4AAAAAAGaN6aVpJRW17u_C'
};
