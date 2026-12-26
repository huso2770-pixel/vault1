# CETVEL v0.2 — deneme
Bu paket resmî kullanım için onaylanmış değildir. 2–128 sporcu, birden fazla sıklet, manuel/otomatik kura, Nordic (2–5 tek grup, 6–7 iki grup), standart eleme, repesaj, sonuç düzeltme, pozitif puan, geçici/ferdi klasman, yerel kayıt, JSON yedek ve CSV çıktı içerir. CSV gerçek XLSX değildir. Yazdır/PDF tarayıcı üzerinden çalışır.

## Açma
- Bilgisayarda bağımsız `gures-cetvel-v02-demo.html` dosyasını aç veya bu klasörü `python -m http.server 8000` ile çalıştırıp http://localhost:8000 adresini aç.
- PWA için bu klasördeki dosyaları GitHub'da yeni public deponun köküne yükle. Settings → Pages → Deploy from a branch → main / (root) → Save. Oluşan HTTPS adresini Safari'de aç. Paylaş → Ana Ekrana Ekle. İlk açılış ve önbelleğe alma internet gerektirir; iPhone çevrimdışı çalışma gerçek cihazda test edilmedi.
- Örnek müsabaka → 9 sporcu veya 6 sporcu. Sonuç gir → skor, galibiyet türü ve hakemin onayladığı galip → Kaydet. Maçlar sekmesinde tamamlanan sonuçları düzelt.
- Yedek sekmesinden düzenli JSON dışa aktar. Yerel tarayıcı verileri silinebilir.

## Sınırlar
- 17 ve üzeri ikinin kuvveti olmayan sporcu sayılarında ön eleme yerleşimi geçicidir. 9–15 için UWW örnekleriyle karşılaştırılmıştır. Seri başı, çift eleme, yaş/organizasyon özel hükümleri ve ikinci tartı yoktur.
- Sakatlık, hükmen, diskalifiye ve çift sonuçların pozitif puanları saklanır fakat özel ilerleme/klasman tamamlanmadığı için otomatik ilerleme durdurulur. 0–0 sayıyla karar desteklenmez. Hakemin onayladığı galip gerekir. Teknik skorun oluşumu ve ihtar olayları ayrı ayrı takip edilmez.
- Takım klasmanı, madalya toplamı, resmî TGF çıktı şablonları, XLSX, işlem geçmişi ve resmî saha onayı henüz yoktur. Kural yılı seçimi pozitif puan kodlarını değiştirir, 2027 tüm kural değişikliklerini kapsamaz.
- Kaydedilmiş sonuçların düzeltilmesi sırasında eşleşmesi artık geçerli olmayan sonuçlar silinir. Yedek alın.

## Test
`node test.js` — 10802 kontrol. `node test-tournament.js` — 381 tam sentetik turnuva, 27175 maç, 2–128 sporcu, örnek ön eleme çiftleri ve repesaj kontrolleri. Bu testler tüm kural olasılıklarını veya gerçek tarayıcı uyumluluğunu ispatlamaz.

## Resmî kaynaklar
https://uww.org/governance/olympic-wrestling-rules
https://cdn.uww.org/2026-01/wrestling_rules.pdf (Madde 8, 12, 41, 43)
https://cdn.uww.org/2022-01/brackets_8more_athletes_withoutseeds.pdf
https://lisans.tgf.tr/public/competition-management-guide/

## v0.4
- Sıklet sekmeleri, anlık hata doğrulaması ve ortak organizasyon sırası (aynı ad, stil, kural yılı; örnekler ayrı).
- Sonuç yokken cetvel kilidi açılabilir. LocalStorage + IndexedDB ve son 5 IndexedDB geçmiş kaydı; JSON harici yedek önerilir. Bulut henüz yok.

## v0.5
Sporcu kaydı sıklet bazında, ortak cetvel organizasyon/stil/kural yılı bazında. Kayıt sırasında otomatik taslak; tek başlangıç onayı ile kilit. Maç anahtarları sıklet kimliği + maç kimliği. Yerel veri anahtarları korunur. Ayrı cihaz ekranı için bulut bağlantısı henüz yok.

## v0.6
Çizgili ortak cetvel: ön eleme, bay, ana tur bağlantıları, şampiyon, finalistlere göre repesaj kolları; Nordic grup tabloları ve yarı final. Her sporcu için TP/PP, dokunarak sonuç penceresi. Maç sırası ayrı görünüm. Yerel veri biçimi ve motor korunmuştur. Resmî yerleşim ve istisnalar hâlâ doğrulanmalıdır.

## v0.7
Organizasyon üstte, sıklet düzenleme, ayrı maç sırası, minderler, otomatik maç numarası, kulüp hafızası, Excel/CSV aktarım, takım klasmanı, arşiv, yerel takip, 20 dk dinlenme uyarısı. Bitiş zamanı saklanır; 5 saniye sonra gerekçeli istisnai kayıt açılır. Bulut bağlı değildir. ~ numaralar geçici, tur açıldığında kesinleşir.
