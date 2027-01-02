# Lotocum 3.2 | v2.1 veya v2.1.1 üzerinden tek güncelleme

Bu paket eski data.js dosyanızı kullanır. Eski sürümleri sırayla kurmanız gerekmez. GitHub üzerinde Actions ve main dalına bot yazma izni gerekir. Ücretli API anahtarı gerekmez. GitHub planınızın Actions kullanım sınırları geçerlidir.

## Kurulum

1. GitHub'da Lotocum → Code → Download ZIP ile yedek alın. main dalının kökünde data.js olduğunu kontrol edin. Pakette data.js yoktur.
2. Settings → Pages → Build and deployment → Source alanını **GitHub Actions** yapın. Önerilen başka bir iş akışı eklemeyin. Settings → Actions → General altında Actions açık olmalı. Kuruluş ilkeleri ve main koruması otomatik commit işlemini engelliyorsa yöneticinizle görüşün. İş akışı yalnızca güncelleme işi için contents: write ister.
3. ZIP'i çıkarın. Dosyalar doğrudan deponun köküne gelmeli. Eski dosyaların üzerine yazın. Özellikle .github/workflows/lotocum.yml yolunu koruyun. Windows'ta gizli öğeleri, macOS'ta Cmd+Shift+. ile gizli dosyaları gösterin.
4. Tarayıcıdan Add file → Upload files ile tüm içeriği .github klasörü dahil sürükleyin. Listede .github/workflows/lotocum.yml yoksa diğer dosyaları kaydedin, ardından Add file → Create new file ile bu yolu yazıp paketteki YAML içeriğini aynen yapıştırın. Commit changes ile main dalına kaydedin. ZIP'in kendisini yüklemeyin. Git kullanıyorsanız dosyaları klona kopyalayıp tek commit ile de gönderebilirsiniz.
5. Actions → Lotocum 3.2 ekranında update ve deploy işlerini kontrol edin. İlk main yüklemesi otomatik başlatır. Elle çalıştırmak için Run workflow → main. Aynı hedefe ikinci kolon yazılmaz.
6. Model performansları → Tahmin kayıtları bölümünde hedef tarih ile kayıt saatini kontrol edin. İlk zamanında tahmin yoksa Deneme etiketi görünür. İlk puan için yeni sonuç gerekir. Sonraki güncellemelerde history.js dosyasını asla boş kopyayla değiştirmeyin.

## Nasıl çalışır?

- Türkiye saatiyle 01.17, 08.17, 11.17, 21.17 ve 23.17 için zamanlanır. GitHub gecikebilir veya çalışma atlayabilir. Ana dala gönderim ve elle başlatma da desteklenir. GitHub uzun süre etkin olmayan açık depolarda takvimi durdurabilir.
- Loto Türkiye çekiliş tablolarındaki sıra numarasından Ağustos 2020 sonrası eksikleri bulur. Tek çalışmada oyun başına en fazla 500 eksik sonuç alır. Tarih sırası, takvim, top sayıları, tekrarlar ve aralık kontrol edilir. Eski kayıtlar korunur. Tek kaynaktan gelen sonuçlar İncele olarak görünür. İkinci kaynak filtresi bunları gizler. Resmî doğrulama yapılmaz.
- Normal takvim On Numara Pzt/Cum, Şans Topu Çar/Paz, Süper Loto Sal/Per/Paz, Çılgın Sayısal Loto Pzt/Çar/Cmt. Takvim değişirse models.js güncellenmeli. Kaynak veya sıralama sorunu olduğunda ilgili oyunda tahmin durur. Actions uyarısını ve kaynak sayfasını kontrol edin. Diğer oyunlar devam eder. Arşiv için Git geçmişi yedek sağlar.
- Hedef gün TSİ 12.00 öncesinde ilk başarılı çalışmada tahmin dondurulur. Bu ihtiyatlı bir kayıt sınırıdır. Çekiliş saati değildir. Kaçırılan günlere tahmin üretilmez. Hedef tarih, veri kesimi, UTC kayıt zamanı, sürüm, kolonlar ve ağırlıklar history.js içinde saklanır. Sonuç geldiğinde isabetler ve ölçümler eklenir. Bu dosya Pages üzerinden erişilebilir. Kişisel bilgi veya anahtar eklemeyin.
- M1 %60 tüm geçmiş + %40 son 50. M2 toplam frekans. M3 gecikme. M4 üstel ağırlık, yarı ömür 50 çekiliş. M5 son çekilişin sayılarını izleyen sonuçların yumuşatılmış geçiş puanı (50 gözlem). M6 bağımsız rastgele kontrol. M7 ilk beş modelin seçtiği sayılara ağırlıklı oy verir. Eşitlikte küçük sayı önce gelir.
- Her oyunda 30 sonuç dolana kadar oylar %20. Sonra son 100 sonuçta her modelin ağırlığı %10 + %50 × model isabeti / beş modelin toplam isabeti. Toplam sıfırsa eşit. Rastgele model ve birleşim ağırlıklara katılmaz. Eski sonuçlar yeniden eğitilmez. Ağırlıklar deneysel olup kalıcı avantaj kanıtı değildir.
- Başarı ölçümü seçilen kolonun ana sayılarla kesişimidir. Şans Topu ek sayısı ayrıca sayılır. Testler teorik rastgele beklentiye karşıdır. M6 farkı gerçek kontrol kolonuyla ortalama isabet farkıdır. Pencereler ve tekrarlar bağımsız değildir. Çekilişler adil ve bağımsızsa geçmiş veriler kazanma şansını artırmaz.
- test.cjs isteğe bağlı yerel kontrol aracıdır. Kurulu depoda Node.js 22+ ile node test.cjs çalıştırın. Veri yazmaz. Hatalı bir güncellemede otomasyonu durdurup Git geçmişinden değişikliği geri alın. history.js ve data.js kayıtlarını birlikte koruyun.
