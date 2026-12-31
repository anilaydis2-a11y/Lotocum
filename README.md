# Lotocum

Türkçe çekiliş analizi. Sunucu, kurulum ve API anahtarı gerekmez. Yerelde index.html dosyasını açın.

## GitHub Pages
1. GitHub'da Lotocum adlı boş bir public depo oluşturun.
2. Add file → Upload files ile ZIP'ten çıkardığınız dosyaları yükleyin. index.html doğrudan depo kökünde olmalı.
3. Commit changes ile main dalına kaydedin.
4. Settings → Pages → Deploy from a branch → main → / (root) → Save.
5. Yayın tamamlanınca Pages bölümündeki bağlantıyı açın.

## Veri güncelleme
data.js içindeki dört liste sırasıyla On Numara, Şans Topu, Süper Loto ve Çılgın Sayısal Loto içindir. Her listenin sonuna artan tarih sırasıyla yeni satır ekleyin. Satır biçimi ["YYYY-AA-GG", çekilişNo, ...anaSayılar, ...ekSayılar, "İncele"]. Ana sayı adetleri sırasıyla 22, 5, 6, 6. Şans Topu için +1, Çılgın için Joker ve SüperStar ekleyin. İki arşivde sayılar eşleştiyse son alanı "Eşleşti" yapın. Tekrar yüklediğinizde hesaplamalar yenilenir.

31.12.2026 arşivi https://www.lototurkiye.com ve https://www.lotobil.com üzerinden derlendi. 5.277 kayıt içinde 72 satır ikinci kaynakla eşleşmedi. Bu filtre Joker ve SüperStar uyuşmazlıklarını da kapsar. Resmî veri değildir. Yayımlamadan önce veri kaynaklarının kullanım koşullarını kontrol edin.

Test her adımda yalnız önceki satırlarla tahmin üretir. Rastgele beklenen isabet = seçilen sayı adedi × çekilen sayı adedi / havuz büyüklüğü. Şans Topu için 1/14 eklenir. Geçmiş başarı gelecekte avantaj sağlamaz.
