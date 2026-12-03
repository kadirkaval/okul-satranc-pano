/**
 * Okul Satranç Panosu — Google Apps Script Arka Uç (MEB / FATİH Ağı Uyumlu)
 *
 * Arayüzü (index.html) Google sunucuları üzerinden doğrudan GitHub reposundan çeker;
 * okul TV'si sadece script.google.com ile konuşur (MEB/FATİH engeline takılmaz).
 * Yani Apps Script tarafına index.html kopyalamanıza GEREK YOKTUR!
 */

const FALLBACK_SHEET_ID = "1_CEFyDl1UIli1n576VcBwQyIrv1pTTTl0AreSL7Bqiw";
const GITHUB_HTML_URL =
  "https://raw.githubusercontent.com/kadirkaval/okul-satranc-pano/main/index.html";
const HTML_CACHE_KEY = "PANO_HTML_V1";

function doGet(e) {
  const forceRefresh = e && e.parameter && e.parameter.yenile === "1";
  const cache = CacheService.getScriptCache();
  let html = forceRefresh ? null : cache.get(HTML_CACHE_KEY);

  if (!html) {
    try {
      const resp = UrlFetchApp.fetch(GITHUB_HTML_URL + "?t=" + Date.now(), {
        muteHttpExceptions: true,
      });
      if (resp.getResponseCode() === 200) {
        html = resp.getContentText("UTF-8");
        if (html && html.length < 95000) {
          cache.put(HTML_CACHE_KEY, html, 600); // 10 dk önbellek
        }
      }
    } catch (err) {
      Logger.log("GitHub HTML çekme hatası: " + err);
    }
  }

  let output;
  if (html) {
    output = HtmlService.createHtmlOutput(html);
  } else {
    // Yedek: Apps Script içinde manuel index.html varsa onu aç
    output = HtmlService.createHtmlOutputFromFile("index");
  }

  return output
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

function getPanoVerisi() {
  const ss = getSpreadsheet_();

  const ayarlar = {};
  readSheetRows_(ss, "Ayarlar").forEach(function (row) {
    const key = (row[0] || "").trim();
    const val = (row[1] || "").trim();
    if (key) ayarlar[key] = val;
  });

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

  const duyurular = readSheetRows_(ss, "Duyurular")
    .map(function (row) {
      return (row[0] || "").trim();
    })
    .filter(function (text) {
      return text !== "";
    });

  const bulmacaCozuculeri = readSheetRows_(ss, "BulmacaCozuculeri")
    .map(function (row) {
      return {
        ogrenci: (row[0] || "").trim(),
        sinif: (row[1] || "").trim(),
        bulmaca: (row[2] || "").trim(),
        tarih: (row[3] || "").trim(),
      };
    })
    .filter(function (item) {
      return item.ogrenci !== "";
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
    bulmacaCozuculeri: bulmacaCozuculeri,
  };
}

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("♟️ Satranç Panosu")
    .addItem("Arayüz Önbelleğini Temizle (GitHub Güncelle)", "onbellegiTemizle")
    .addItem("Eksik Sekmeleri Kontrol Et / Oluştur", "eksikSekmeleriOlustur")
    .addToUi();
}

function onbellegiTemizle() {
  CacheService.getScriptCache().remove(HTML_CACHE_KEY);
  SpreadsheetApp.getUi().alert(
    "Arayüz önbelleği temizlendi! TV ekranını yenilediğinizde GitHub'daki son tasarım yüklenecektir."
  );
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
    BulmacaCozuculeri: [["Ogrenci", "Sinif", "Bulmaca", "Tarih"]],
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
  ui.alert(
    eklenenler.length > 0
      ? "Oluşturulan sekmeler: " + eklenenler.join(", ")
      : "Tüm sekmeler zaten mevcut!"
  );
}
