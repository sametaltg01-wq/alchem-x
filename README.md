# ALCHEMIX — Digital Fragrance Archive

Durum: **Aşama 8 tamamlandı** (ziyaretçi istatistikleri).
Sıradaki: Aşama 9 (SEO, sitemap, robots.txt, güvenlik ve performans testleri).

## Çalıştırma
```bash
npm install
cp .env.example .env.local   # Supabase değerlerini doldurun (aşağıya bakın)
npm run dev                  # http://localhost:3000
npm run build && npm start   # üretim
```
Supabase değişkenleri yoksa geliştirme modunda site örnek veriyle açılır ve ekranın köşesinde
"Önizleme verisi: Supabase bağlı değil" bandı görünür. Üretim derlemesi değişkenler olmadan **hata verir**
(bağlantı eksikse başarılıymış gibi davranılmaz). Yerel deneme için `ALCHEMIX_ALLOW_SEED=true` ile aşılabilir.

## Supabase kurulumu (adım adım)
1. [supabase.com](https://supabase.com) → **New project**. Bölgeyi size yakın seçin, güçlü bir veritabanı şifresi belirleyin.
2. **Project Settings → API** sayfasından şunları kopyalayıp `.env.local` dosyasına yazın:
   - `NEXT_PUBLIC_SUPABASE_URL` ← Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` ← `anon` `public` anahtarı
   - `SUPABASE_SERVICE_ROLE_KEY` ← `service_role` anahtarı (**gizli**: yalnızca sunucuda kullanılır, asla `NEXT_PUBLIC_` ile başlatmayın, kimseyle paylaşmayın)
3. **SQL Editor**'de sırayla çalıştırın (her dosyanın içeriğini yapıştırıp Run):
   1. `supabase/migrations/001_schema.sql`
   2. `supabase/migrations/002_rls.sql`
   3. `supabase/migrations/003_storage.sql`
   4. `supabase/migrations/004_admin.sql`
   5. `supabase/migrations/005_analytics.sql`
   6. `supabase/seed.sql` (başlangıç verisi: koleksiyonlar, 8 parfümün adı/fotoğrafı, rehber başlıkları, iletişim bilgisi)
4. **Authentication → Sign In / Providers** altında **"Allow new users to sign up"** seçeneğini **kapatın** (herkese açık kayıt olmamalı).
5. **Authentication → Users → Add user → Create new user** ile yönetici hesabını (e-posta + güçlü şifre) oluşturun.
6. Bu kullanıcıyı yönetici yapmak için SQL Editor'de çalıştırın (e-postayı kendinizinkiyle değiştirin):
   ```sql
   insert into public.admin_profiles (user_id, email)
   select id, email from auth.users where email = 'siz@ornek.com';
   ```
   Yönetici yetkisi yalnızca bu tabloyla verilir ve API üzerinden eklenemez.

## Yönetim paneli (/admin)
Giriş: `/admin/giris` (e-posta + şifre, Supabase Authentication). Kayıt ekranı yoktur; yalnızca `admin_profiles` tablosundaki
kullanıcılar girebilir. Yetki hem sayfada/işlemde hem veritabanında (RLS) doğrulanır.
- **Genel bakış:** parfüm/koleksiyon/yazı sayıları, son güncellenenler
- **Parfümler:** ekle, düzenle, sil (onaylı), taslak/yayın, öne çıkar, koleksiyon atama, notalar (üst/kalp/dip) ve akorlar, puanlar, mevsim, fotoğraflar. Zorunlu alanlar eksikse yayınlanmaz.
- **Koleksiyonlar:** ekle, düzenle, sil, kapak, sıralama, koleksiyona parfüm ekleme/çıkarma/sıralama
- **Journal yazıları:** taslak/yayın/zamanlanmış yayın, kategori, kapak, SEO başlığı ve açıklaması
- **Koku rehberi:** başlık ve bölümler
- **Medya:** JPG/PNG/WebP yükle (otomatik 2400 px'e küçültülüp WebP'ye çevrilir, 5 MB sınırı), listele, adresi kopyala, sil ("Kullanımda" uyarısıyla)
- **Site ayarları:** logo, motto, açılış görseli, Hakkımızda, iletişim, footer, SEO varsayılanları
Panelden yapılan değişiklikler sitede anında (önbellek geçersiz kılınarak) görünür.
Not: Next.js görsel optimizasyonu için Supabase adresiniz `next.config.mjs` içinde otomatik izinlenir (NEXT_PUBLIC_SUPABASE_URL'den).

## Ziyaretçi istatistikleri
Olaylar: sayfa, parfüm, koleksiyon ve blog görüntüleme; favoriye ve karşılaştırmaya ekleme. Panelde **İstatistikler**
sayfasında günlük (30 gün), haftalık (12 hafta) ve aylık (12 ay) grafikler, en çok ziyaret edilen sayfalar, en çok
incelenen parfümler, popüler koleksiyonlar ve yazılar görünür; genel bakışta son 30 günün özeti vardır.
- **Kişisel veri yok:** IP, çerez, kullanıcı ajanı ve kimlik saklanmaz. Yalnızca olay türü, sayfa yolu, içerik adresi ve
  tarayıcı sekmesine özgü rastgele bir oturum kodu tutulur (sekme kapanınca kaybolur).
- **Süzgeçler:** botlar ve otomasyon, "Do Not Track" / Global Privacy Control gönderenler, yabancı kaynaklı istekler ve yönetici
  gezintisi sayılmaz. Aynı oturumun aynı olayı 30 dakika içinde tek sayılır. Olmayan içerik adresleri, panel/API yolları ve
  sorgu dizeleri reddedilir. Veritabanında genel ve oturum başına saatlik üst sınır vardır (sel koruması).
- Tablo doğrudan yazılamaz; yalnızca `track_event` fonksiyonu yazar. Okuma yalnızca yöneticiye açıktır.
- Eski verileri temizlemek için `005_analytics.sql` sonundaki (yorum satırındaki) silme komutunu SQL Editor'de çalıştırabilirsiniz.

## Güvenlik özeti (veritabanı seviyesinde)
- Tüm tablolarda RLS açık. Ziyaretçiler yalnızca **yayınlanmış** parfüm, yazı ve rehber içeriğini okur.
- Yazma/silme yalnızca `public.is_admin()` doğrulayan kullanıcıya açık (arayüz kontrolüne bağlı değil).
- `analytics_events` tablosuna doğrudan yazılamaz (Aşama 8'de kontrollü fonksiyonla yazılacak); yalnızca yönetici okur.
- Görseller `media` kovasında: herkes okur, yalnızca yönetici yükler/siler. Kova JPG/PNG/WebP ve 5 MB ile sınırlıdır.
- Yayınlama kuralları veritabanında: koleksiyonu olmayan parfüm, kategorisiz/içeriksiz/tarihsiz yazı yayınlanamaz;
  puanlar 0–10, mevsim ve gündüz/gece değerleri sabit listeyle sınırlı.

## Veri kaynağı
`lib/queries.ts` tek veri kapısıdır. Supabase varken oradan okur (60 sn önbellek, `content` etiketi ile
panelden anında geçersiz kılınacak). `lib/data/*` yalnızca örnek veri ve seed üretimi içindir:
`npm run seed:generate` → `supabase/seed.sql`.

## Şu an çalışanlar
- Tasarım sistemi, ana sayfa, galeri + filtreler + arama, parfüm detay ve koku piramidi
- Kalıcı favoriler, üçlü karşılaştırma, koku rehberi
- Journal (liste, kategori, yazı), koleksiyonlar, Hakkımızda, İletişim
- Supabase şeması, RLS, Storage kovası, seed ve Supabase'den okuma
- Yönetici girişi ve tam yönetim paneli
- Ziyaretçi istatistikleri (gizlilik dostu, botlar ve yinelenen olaylar süzülür)

## Henüz yapılmadı
- Sitemap, robots.txt, taslakların indekslenmesinin engellenmesi, performans/güvenlik testleri (Aşama 9)
- Notalar, puanlar, Journal yazıları, Hakkımızda metni, e-posta: bilerek boş
