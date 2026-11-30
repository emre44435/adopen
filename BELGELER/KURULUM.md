# Adopen Lider Yapı · Yeni web sitesi

## Durum

13 statik HTML sayfası hazırdır. Ana sayfa adresi ve gerçek Darende işletme bilgileri korunmuştur. Elbistan ve hizmet ayrıntıları yeni sayfalara ayrılmıştır. Node, PHP ve veritabanı gerekmez.

Google Ads dönüşüm kimliği, dönüşüm etiketleri ve GA4 ölçüm kimliği kaynak dosyada bulunmadığı ve ilgili hesaptan alınamadığı için boş bırakılmıştır. Ölçüm olayları kodda hazırdır; Google Ads hesabına canlı veri gönderimi henüz etkin değildir. Kurulum tamamlanmadan “bütün dönüşümler açık” kabul edilmemelidir.

## Mevcut siteye yükleme

1. Mevcut sunucu dosyalarının yedeğini alın.
2. `YAYINA_YUKLE` klasörünün **içindekileri** darendeadopen.com alan adının yayın köküne (`public_html` veya GitHub Pages yayın dizini) yükleyin. Klasörün kendisini alt klasör olarak yüklemeyin.
3. Ana sayfa, `/elbistan-pimapen.html`, `/sineklik.html`, telefon, WhatsApp ve `/sitemap.xml` adreslerini kontrol edin.
4. Başka alan adı kullanılacaksa tüm canonical / OG / şema / sitemap adreslerini ve `assets/config.js` dosyasındaki `productionHosts` değerlerini değiştirin. Kaynak üreticide DOMAIN sabiti bulunur.
5. Search Console mülkünde `https://darendeadopen.com/sitemap.xml` dosyasını gönderin; ana sayfa ve Elbistan sayfasını URL denetimiyle inceleyin. Dizin ekleme talebi sıralama garantisi vermez.

Önizleme sürümü işletmenin asıl alan adını değiştirmez. Statik dosyalar cPanel ve GitHub Pages ile kullanılabilir. GitHub Pages için `.nojekyll` dahildir. 404.html dahildir; sunucuya göre 404 yanıt ayarı ayrıca yapılmalıdır.

## İçerik ve görseller

- Gerçek işletme: Adopen Lider Yapı; İbrahim Paşa Mahallesi, Uzunok Caddesi, Darende / Malatya; 0542 321 62 73.
- Elbistan’da şube uydurulmadı. Çevre ilçelerde keşif ve uygulama koşulları randevuda netleştirilir.
- Pencere fotoğrafları temsilidir. Kapı ve sineklik görselleri temsili ürün çizimleridir. Bunları “yaptığımız işler” gibi yayınlamayın.
- Doğrulanmamış müşteri yorumu, sahte puan, tamamlanan iş sayısı ve garanti süresi eklenmedi.
- Asıl logo dosyası `assets/images/adopen-logo-original.png` içinde korunmuştur. Tasarımda sade bir yazı ve pencere simgesi kullanılır.

## Düzenleme

Yayındaki HTML dosyaları doğrudan düzenlenebilir. Bütün sayfaları ortak şablondan yeniden üretmek için `KAYNAK/scripts/build.py` çalıştırılır. Bunun için Python 3 yeterlidir; ilave paket kurulumu gerekmez. Çıktı `dist` dizinine yazılır. Stil, uygulama ve ölçüm dosyaları `dist/assets` içinde korunur.
