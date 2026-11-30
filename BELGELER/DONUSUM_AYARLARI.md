# Google Ads ve GA4 dönüşüm kurulumu

## Henüz tamamlanmayan hesap bağlantısı

Mevcut kaynakta Google Ads / GA4 etiketi bulunmadı. Bu iş sırasında Google Ads arayüzü reklam engelleyici uyarısında kaldığı için işletmenin hesabı ve dönüşüm kimlikleri doğrulanamadı. Site altyapısı hazır; gerçek Ads ID, etiketler ve isteğe bağlı GA4 ID girilmeden etiket yüklenmez. Herhangi bir kampanya bütçesi veya hesabın hedef ayarı değiştirilmedi.

`assets/config.js` tek ayar dosyasıdır. Boş alanları yalnız ilgili işletmenin hesabındaki değerlerle doldurun:

- `googleAdsId`: Google Ads’in verdiği `AW-` ile başlayan etiket kimliği. Müşteri hesap numarası bunun yerine geçmez.
- `ga4Id`: İlgili web veri akışının `G-` ile başlayan ölçüm kimliği. GA4 yoksa boş kalabilir.
- `conversions`: Her olay için Google Ads’in verdiği dönüşüm etiketinin yalnız label bölümü. AW kimliğini label alanına tekrar yazmayın.
- `trackingMode`: Varsayılan `direct`. Bu modda tek global Google etiketi yüklenir, site olayları doğrudan ilgili hedeflere gönderir.

## Olayların anlamı

| Site olayı | Gerçekte neyi ölçer? | Ads kullanımı |
| --- | --- | --- |
| `phone_click` | Telefon bağlantısına tıklama | Arama niyeti; gerçek görüşme değildir. İşletme hedefi uygunsa birincil mikro dönüşüm olabilir. |
| `whatsapp_click` | Doğrudan WhatsApp bağlantısına tıklama | Mesajlaşma niyeti; gönderilmiş mesaj değildir. |
| `quote_whatsapp_open` | Geçerli form sonrasında WhatsApp mesajının hazırlanması/açılması | Teklif niyeti; kesin gönderilmiş başvuru veya satış değildir. |
| `directions_click` | Google Haritalar yol tarifi bağlantısına tıklama | İkincil gözlem hedefi olarak tutun. |

Bunların hepsi “satış” kategorisinde veya yüksek değerli potansiyel müşteri diye tanımlanmamalıdır. Sonuçları birlikte değerlendirip işletmeye uygun mikro dönüşümleri seçin. Aynı aksiyonu hem doğrudan Google Ads etiketiyle hem GA4’ten içe aktararak birincil hedef yapmayın; mükerrer sayım oluşabilir.

## Ads tarafında yapılacaklar

1. İlgili Google Ads hesabında web sitesi dönüşüm aksiyonlarını oluşturun veya mevcut aksiyonları doğrulayın. Olay adlarıyla anlamları eşleşsin.
2. Her aksiyon için “Google etiketini kullan” yolundan AW kimliği ve dönüşüm label değerini alın; `config.js` içine yazın.
3. Potansiyel müşteri/iletişim olaylarında sayım tercihini genellikle “Bir” seçin. İşletmenin gerçek müşteri kazanımıyla eşleştirin.
4. Telefon tıklaması ile gerçek arama ölçümünü ayırın. Gerçek görüşme ve süre için, hesap/ülke ve ürün uygunluğuna göre Google arama raporlaması veya bir çağrı izleme sistemi gerekir. Bu pakette gerçek arama ya da WhatsApp mesaj teslimi doğrulanmaz.
5. Otomatik etiketlemeyi ve kampanyanın seçtiği dönüşüm hedeflerini hesap içinde kontrol edin. Bu adımlar bu paketle hesapta otomatik uygulanmış değildir.
6. GA4 kullanılacaksa doğru veri akışı ve Google Ads bağlantısını doğrulayın. Olayları GA4 raporunda görebilirsiniz; içe aktarma gerekiyorsa tek ölçüm yöntemini birincil seçin.

## GTM kullanılıyorsa

`trackingMode: 'gtm'` ve gerçek `gtmId` girin. Bu modda site, olayları `dataLayer` içine bırakır; doğrudan GA4/Ads dönüşümü göndermez. GTM’de aynı olay adlarına “Custom Event” tetikleyicileri, Google etiketi, Conversion Linker ve ilgili Ads dönüşüm etiketleri oluşturulmalıdır. GTM etiketleri için gerekli izin kontrollerini etkinleştirin. Hem direct mod hem GTM ile aynı dönüşümü tetiklemeyin.

GTM’nin kurulumu / yayınlanması bu pakette yapılmadı; boş bir GTM kimliği eklemek tek başına tamamlanmış kurulum değildir.

## İzin ve veri

Kimlikler doğru girildikten sonra yalnız asıl alan adında, ziyaretçi izin verince Google etiketleri yüklenir. İzin reddinde ve kimliklerin boş olduğu durumda Google’a ölçüm isteği gönderilmez. Reklam kişiselleştirmesi kapalıdır. Ad, form telefonu, mesaj metni ve WhatsApp bağlantısı analiz olaylarına konmaz. Formu tamamlayan kişinin yazdıkları yalnız WhatsApp mesajını hazırlamak için kullanılır.

## Kontrol

1. Siteyi gerçek alan adına yükleyin ve config değerlerini doğrulayın.
2. Çerez izni verin. Tag Assistant ile asıl alan adına bağlanın.
3. Telefon, doğrudan WhatsApp, teklif formu ve yol tarifi aksiyonlarını ayrı ayrı kontrol edin. Form tek bir `quote_whatsapp_open` üretmelidir; ayrıca `whatsapp_click` üretmemelidir.
4. Formu boş/eksik gönderirken teklif olayı oluşmamalıdır.
5. Aynı aksiyona çok hızlı çift tıklama mükerrer ölçülmemelidir (1,8 saniyelik bastırma).
6. Çerezleri reddederek ağ isteklerinin durduğunu kontrol edin. Tercih değiştirmek için altbilgideki bağlantıyı kullanın.
7. `?tracking_debug=1` parametresi konsol tanılamasını açar; testte üretilen olayları gözlemlemeyi kolaylaştırır. Bu parametre sahte dönüşüm etiketi oluşturmaz.
8. Google Ads etiket tanılamasında alımı doğrulayın. Gerçek dönüşüm raporlaması için reklam etkileşimi, ilişkilendirme ve veri işleme süresi gerektiğini unutmayın. Düğmeye test tıklaması anında raporlanmış reklam dönüşümü garantisi değildir.

## Başvuru kaynakları

- https://support.google.com/google-ads/answer/6331304
- https://developers.google.com/tag-platform/security/guides/consent
- https://developers.google.com/tag-platform/gtagjs/reference/events#conversion
