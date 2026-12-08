/**
 * DVERI GROUP — приём заявок с сайта в Google Таблицу.
 * Вставьте этот код в Расширения → Apps Script вашей таблицы и опубликуйте как веб-приложение.
 */

// ===== Необязательно: автоматическое сообщение в WhatsApp менеджеру =====
// Нужен аккаунт в сервисе Green-API (green-api.com): там подключается ваш WhatsApp
// и выдаются idInstance и apiTokenInstance. Оставьте пустым, если не нужно.
const GREEN_API = {
  idInstance: "",        // например "1101123456"
  apiTokenInstance: "",  // длинный токен из личного кабинета Green-API
  apiUrl: "https://api.green-api.com"
};

const SHEET_NAME = "Заявки";
const HEADERS = ["Дата и время", "Тип заявки", "Филиал", "Имя", "Телефон", "Компания",
                 "Тема", "Кол-во дверей", "Оплата", "Товары", "Итого", "Комментарий", "Страница", "Статус"];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    if (!d.name || !d.phone) return out_({ ok: false, error: "empty" });

    const sheet = getSheet_();
    const clean = v => {
      const s = String(v == null ? "" : v).slice(0, 2000);
      return /^[=+\-@]/.test(s) ? "'" + s : s; // защита от формул
    };
    sheet.appendRow([
      new Date(), clean(d.type), clean(d.city), clean(d.name), clean(d.phone), clean(d.company),
      clean(d.topic), clean(d.qty), clean(d.pay), clean(d.items), clean(d.total), clean(d.comment),
      clean(d.page), "Новая"
    ]);

    notifyWhatsApp_(d);
    return out_({ ok: true });
  } catch (err) {
    return out_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return out_({ ok: true, info: "DVERI GROUP: приём заявок работает" });
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold").setBackground("#0b1a4a").setFontColor("#ffffff");
    sheet.setFrozenRows(1);
    sheet.getRange("A:A").setNumberFormat("dd.MM.yyyy HH:mm");
  }
  return sheet;
}

function notifyWhatsApp_(d) {
  if (!GREEN_API.idInstance || !GREEN_API.apiTokenInstance) return;
  const to = String(d.wa || "").replace(/\D/g, "");
  if (!to) return;
  const lines = [
    "🔔 Новая заявка с сайта: " + (d.type || ""),
    "Филиал: " + (d.city || ""),
    "Имя: " + d.name,
    "Телефон: " + d.phone
  ];
  if (d.topic) lines.push("Тема: " + d.topic);
  if (d.qty) lines.push("Кол-во дверей: " + d.qty);
  if (d.pay) lines.push("Оплата: " + d.pay);
  if (d.company) lines.push("Компания: " + d.company);
  if (d.items) lines.push("Товары:\n" + d.items);
  if (d.total) lines.push("Итого: " + d.total);
  if (d.comment) lines.push("Комментарий: " + d.comment);
  const url = GREEN_API.apiUrl + "/waInstance" + GREEN_API.idInstance + "/sendMessage/" + GREEN_API.apiTokenInstance;
  UrlFetchApp.fetch(url, {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify({ chatId: to + "@c.us", message: lines.join("\n") }),
    muteHttpExceptions: true
  });
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Запустите один раз вручную (кнопка «Выполнить»), чтобы проверить таблицу и выдать доступы.
function test() {
  doPost({ postData: { contents: JSON.stringify({ type: "Тестовая заявка", city: "Астана", name: "Тест", phone: "+7 700 000 00 00", page: "test", wa: "" }) } });
}
