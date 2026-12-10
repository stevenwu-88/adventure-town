/* 上架時只要改這個檔案：貼上 Supabase 的網址和金鑰。
   兩個都空白時是「試玩模式」：資料只存在這支手機。
   這把金鑰本來就是公開用的（anon / publishable key），安全靠資料庫的權限設定保護。
   千萬不要貼 service_role 或 secret 那一把。 */
window.TRIP_CONFIG = {
  supabaseUrl: 'https://ogqrtvrwgspkrmatqhtg.supabase.co',
  supabaseKey: 'sb_publishable_JwWSc2t_vgpjDo2F_m5B6Q_rDTnLj4l'
};
