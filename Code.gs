/**
 * Okul Satranç Panosu — Google Apps Script Arka Uç (MEB / FATİH Ağı Uyumlu)
 *
 * Kurulum:
 * 1. Google E-Tablonuzu açın -> Uzantılar -> Apps Script.
 * 2. Bu dosyayı Code.gs içine, index.html dosyasını da index.html olarak ekleyin.
 * 3. Dağıt -> Yeni dağıtım -> Web uygulaması -> Erişimi olanlar: "Herkes" seçip yayınlayın.
 * 4. Verilen https://script.google.com/macros/s/.../exec linkini okul TV'sinde tam ekran açın.
 */

const FALLBACK_SHEET_ID = "1_CEFyDl1UIli1n576VcBwQyIrv1pTTTl0AreSL7Bqiw";

function doGet() {
  return HtmlService.createHtmlOutputFromFile("index")
    .setTitle("Okul Satranç Panosu")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag("viewport", "width=device-width, initial-scale=1");
}

function getSpreadsheet_() {
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  return SpreadsheetApp.openById(FALLBACK_SHEET_ID);
}

function readSheetRows_(ss, sheetName) {
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return [];
  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();
  if (lastRow < 2 || lastCol < 1) return [];
  return sheet.getRange(2, 1, lastRow - 1, lastCol).getDisplayValues();
}

/**
 * Ön yüzün (index.html) google.script.run.getPanoVerisi() ile çağırdığı ana veri fonksiyonu.
 */
function getPanoVerisi() {
  const ss = getSpreadsheet_();

  // 1. Ayarlar (Anahtar | Değer)
  const ayarlar = {};
  readSheetRows_(ss, "Ayarlar").forEach(function (row) {
    const key = (row[0] || "").trim();
    const val = (row[1] || "").trim();
    if (key) ayarlar[key] = val;
  });

  // 2. Bulmacalar (Baslik | Gorev | Zorluk | FEN | Ipucu | Cozum | Aktif)
  const bulmacalar = readSheetRows_(ss, "Bulmacalar")
    .map(function (row) {
      return {
        baslik: (row[0] || "").trim(),
        gorev: (row[1] || "").trim(),
        zorluk: (row[2] || "Orta").trim(),
        fen: (row[3] || "").trim(),
        ipucu: (row[4] || "").trim(),
        cozum: (row[5] || "").trim(),
        aktif: (row[6] || "EVET").trim().toUpperCase(),
      };
    })
    .filter(function (item) {
      const pasifMi =
        item.aktif === "HAYIR" ||
        item.aktif === "FALSE" ||
        item.aktif === "0" ||
        item.aktif === "PASIF" ||
        item.aktif === "PASİF";
      return item.fen !== "" && !pasifMi;
    });

  // 3. PuanDurumu (Sira | Oyuncu | Sinif | Oynanan | Galibiyet | Beraberlik | Maglubiyet | Puan)
  const puanDurumu = readSheetRows_(ss, "PuanDurumu")
    .map(function (row, idx) {
      return {
        sira: (row[0] || String(idx + 1)).trim(),
        oyuncu: (row[1] || "").trim(),
        sinif: (row[2] || "").trim(),
        oynanan: (row[3] || "0").trim(),
        galibiyet: (row[4] || "0").trim(),
        beraberlik: (row[5] || "0").trim(),
        maglubiyet: (row[6] || "0").trim(),
        puan: (row[7] || "0").trim(),
      };
    })
    .filter(function (item) {
      return item.oyuncu !== "";
    });

  // 4. Eslesmeler (Masa | Tur | Beyaz | Siyah | Sonuc | Saat)
  const eslesmeler = readSheetRows_(ss, "Eslesmeler")
    .map(function (row) {
      return {
        masa: (row[0] || "").trim(),
        tur: (row[1] || "").trim(),
        beyaz: (row[2] || "").trim(),
        siyah: (row[3] || "").trim(),
        sonuc: (row[4] || "").trim(),
        saat: (row[5] || "").trim(),
      };
    })
    .filter(function (item) {
      return item.beyaz !== "" || item.siyah !== "";
    });

  // 5. BilgiKartlari (Kategori | Baslik | Aciklama | FEN)
  const bilgiKartlari = readSheetRows_(ss, "BilgiKartlari")
    .map(function (row) {
      return {
        kategori: (row[0] || "SATRANÇ BİLGİSİ").trim(),
        baslik: (row[1] || "").trim(),
        aciklama: (row[2] || "").trim(),
        fen: (row[3] || "").trim(),
      };
    })
    .filter(function (item) {
      return item.baslik !== "" && item.aciklama !== "";
    });

  // 6. DersProgrami (Ders | Baslangic | Bitis)
  const dersProgrami = readSheetRows_(ss, "DersProgrami")
    .map(function (row) {
      return {
        ders: (row[0] || "").trim(),
        baslangic: (row[1] || "").trim(),
        bitis: (row[2] || "").trim(),
      };
    })
    .filter(function (item) {
      return item.ders !== "" && item.baslangic !== "" && item.bitis !== "";
    });

  // 7. Duyurular (Duyuru)
  const duyurular = readSheetRows_(ss, "Duyurular")
    .map(function (row) {
      return (row[0] || "").trim();
    })
    .filter(function (text) {
      return text !== "";
    });

  return {
    ok: true,
    guncelleme: Utilities.formatDate(
      new Date(),
      Session.getScriptTimeZone(),
      "HH:mm:ss"
    ),
    ayarlar: ayarlar,
    bulmacalar: bulmacalar,
    puanDurumu: puanDurumu,
    eslesmeler: eslesmeler,
    bilgiKartlari: bilgiKartlari,
    dersProgrami: dersProgrami,
    duyurular: duyurular,
  };
}

/**
 * Google E-Tablo açıldığında üst menüye "Satranç Panosu" kısayolu ekler.
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("♟️ Satranç Panosu")
    .addItem("Eksik Sekmeleri Kontrol Et / Oluştur", "eksikSekmeleriOlustur")
    .addItem("Yayınlama Adımları", "yardimGoster")
    .addToUi();
}

function eksikSekmeleriOlustur() {
  const ss = getSpreadsheet_();
  const sablonlar = {
    Ayarlar: [["Anahtar", "Değer"]],
    Bulmacalar: [["Baslik", "Gorev", "Zorluk", "FEN", "Ipucu", "Cozum", "Aktif"]],
    PuanDurumu: [["Sira", "Oyuncu", "Sinif", "Oynanan", "Galibiyet", "Beraberlik", "Maglubiyet", "Puan"]],
    Eslesmeler: [["Masa", "Tur", "Beyaz", "Siyah", "Sonuc", "Saat"]],
    BilgiKartlari: [["Kategori", "Baslik", "Aciklama", "FEN"]],
    DersProgrami: [["Ders", "Baslangic", "Bitis"]],
    Duyurular: [["Duyuru"]],
  };

  const eklenenler = [];
  Object.keys(sablonlar).forEach(function (ad) {
    if (!ss.getSheetByName(ad)) {
      const sh = ss.insertSheet(ad);
      const baslik = sablonlar[ad];
      sh.getRange(1, 1, baslik.length, baslik[0].length)
        .setValues(baslik)
        .setFontWeight("bold")
        .setBackground("#1e293b")
        .setFontColor("#ffffff");
      sh.setFrozenRows(1);
      eklenenler.push(ad);
    }
  });

  const ui = SpreadsheetApp.getUi();
  if (eklenenler.length > 0) {
    ui.alert("Oluşturulan sekmeler: " + eklenenler.join(", "));
  } else {
    ui.alert("Tüm sekmeler zaten mevcut!");
  }
}

function yardimGoster() {
  SpreadsheetApp.getUi().alert(
    "Okul TV Yayınlama Adımları:\n\n" +
      "1) Uzantılar -> Apps Script menüsünü açın.\n" +
      "2) Sağ üstten Dağıt -> Yeni dağıtım -> Web uygulaması seçin.\n" +
      "3) Yürütme: 'Ben', Erişim: 'Herkes' seçip Dağıt'a basın.\n" +
      "4) Oluşan script.google.com/.../exec bağlantısını okul TV tarayıcısında F11 ile tam ekran açın."
  );
}
