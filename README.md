# ♟️ Okul Satranç Panosu (MEB / FATİH Ağı Uyumlu)

Okul TV'lerinde ve akıllı tahtalarda tam ekran yayınlanmak üzere tasarlanmış, **Google E-Tablo + Google Apps Script Web App** tabanlı dijital satranç panosu.

Dış CDN, font veya harici görsel bağımlılığı **bulunmaz**; tüm satranç tahtası, Staunton taşları (SVG), stiller ve betikler tek `index.html` dosyasının içindedir. Bu sayede MEB / FATİH ağı filtresine takılmadan sorunsuz çalışır.

---

## Özellikler

- **Günün Satranç Bulmacası (FEN → SVG Tahta):** E-tabloya sadece FEN dizilimini yazmanız yeterlidir; pano otomatik olarak koordinatlı, yüksek çözünürlüklü satranç tahtası çizer. Çözüm hücresi doluysa slaytın son bölümünde doğru hamleyi otomatik açar (boş bırakılırsa yarışma modunda gizli kalır).
- **Turnuva Puan Durumu:** İlk 8 oyuncu için altın/gümüş/bronz vurgulu canlı sıralama tablosu.
- **Tur Eşleşmeleri:** Masa bazlı Beyaz / Siyah eşleşmeleri ve canlı durum rozetleri (`Oynanıyor`, `1 - 0`, `½ - ½`, saat).
- **Eğitici Kartlar & Açılışlar:** İsteğe bağlı FEN diyagramlı açılış/taktik kartları ve ustalardan sözler.
- **Canlı Saat, Ders/Teneffüs Takibi ve Turnuva Geri Sayımı:** Sağ panelde anlık ders/teneffüs çubuğu, turnuvaya kalan süre, haftanın satranç lideri ve kulüp saatleri.
- **Kayan Duyuru Bandı:** Alt kısımda akıcı duyuru şeridi.
- **Klavye Kısayolları:** `←` / `→` (slayt değiştir), `Boşluk` (duraklat/devam), `R` (veriyi hemen yenile).

---

## Kurulum (5 Dakika)

### 1. Google E-Tabloyu Açın
Hazır şablon e-tablonuz (`kadirkvl@gmail.com` hesabında):
- **Okul_Satranc_Panosu:** https://docs.google.com/spreadsheets/d/1_CEFyDl1UIli1n576VcBwQyIrv1pTTTl0AreSL7Bqiw/edit

### 2. Apps Script Kodunu Ekleyin (Sadece `Code.gs` Yeterli!)
`index.html` dosyasını kopyalamanıza **gerek yoktur**; `Code.gs` arayüzü Google sunucuları üzerinden doğrudan GitHub'dan otomatik çeker (okul TV'si yine yalnızca `script.google.com` ile konuşur, MEB/FATİH filtresine takılmaz).

1. E-tabloda üst menüden **Uzantılar → Apps Script** seçeneğini açın.
2. Soldaki `Kod.gs` (`Code.gs`) dosyasının içindekileri silip bu repodaki [`Code.gs`](https://raw.githubusercontent.com/kadirkaval/okul-satranc-pano/main/Code.gs) kodunu yapıştırıp **Kaydet** (`Ctrl+S`) deyin.

### 3. Web Uygulaması Olarak Yayınlayın (FATİH Uyumlu Link)
1. Sağ üstten **Dağıt → Yeni dağıtım** seçin.
2. Tür olarak **Web uygulaması** seçin.
3. Ayarları şu şekilde yapın:
   - **Şu şekilde yürüt:** `Ben (kadirkvl@gmail.com)`
   - **Erişimi olanlar:** `Herkes`
4. **Dağıt** butonuna basın (ilk seferde Google izin onayı ister: *Gelişmiş → Projeye git (güvenli değil) → İzin ver*).
5. Oluşan `https://script.google.com/macros/s/.../exec` bağlantısını okul TV'sinde tarayıcıda açıp **F11** ile tam ekran yapın.

> Hem e-tablo verileri (60 saniyede bir) hem de GitHub'daki tasarım güncellemeleri (10 dakikada bir veya `?yenile=1` ile anında) otomatik olarak TV'ye yansır.

---

## E-Tablo Sekmeleri

| Sekme | Ne İşe Yarar? |
| --- | --- |
| `Ayarlar` | Okul adı, pano başlığı, kulüp saatleri, sorumlu, haftanın lideri, turnuva tarihi, slayt süresi |
| `Bulmacalar` | FEN kodu, başlık, görev, zorluk (`Kolay`/`Orta`/`Zor`), ipucu, çözüm ve `Aktif` (`EVET`/`HAYIR`) |
| `PuanDurumu` | Turnuva sıralaması (`Sira`, `Oyuncu`, `Sinif`, `Oynanan`, `Galibiyet`, `Beraberlik`, `Maglubiyet`, `Puan`) |
| `Eslesmeler` | Güncel tur eşleşmeleri (`Masa`, `Tur`, `Beyaz`, `Siyah`, `Sonuc`, `Saat`) |
| `BilgiKartlari` | Açılışlar, taktikler ve sözler (`FEN` hücresi doluysa tahta diyagramı da çizilir) |
| `DersProgrami` | Okul ders başlangıç ve bitiş saatleri (`SS:DD`) |
| `Duyurular` | Alt kayan yazı duyuruları |

### İpucu: Yeni Bulmaca FEN Kodu Nasıl Alınır?
Herhangi bir konumu [Lichess Tahta Editörü](https://lichess.org/editor) üzerinde dizip altındaki **FEN** metnini kopyalayarak `Bulmacalar` sekmesindeki `FEN` sütununa yapıştırmanız yeterlidir.
