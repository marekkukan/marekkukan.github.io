/** @OnlyCurrentDoc */  // skript si pyta pristup len k tejto tabulke, nie ku vsetkym

// Google Apps Script, ktory zapisuje zapasy z fodbal appky do harku ZAPASY.
// Tento subor je len kopia - skript bezi v tabulke (Rozsirenia > Apps Script), nie na GitHube.
//
// Nasadenie: Deploy > New deployment > Web app, "Execute as: Me", "Who has access: Anyone".
// Adresu web appky (konci na /exec) treba vlozit do MATCHES_WRITE_URL v index.js.
// Po zmene kodu: Deploy > Manage deployments > Edit > Version: New version (adresa ostane rovnaka).

const KEY = 'ZMEN-MA'; // heslo na odomknutie zapisovania v appke; skutocne heslo nedavat na GitHub
const SHEET = 'ZAPASY';
const TEAM_SIZE = 5;
const HEADER = ['datum', 'zapas', 'bieli_strana', 'goly_bieli', 'goly_cierni',
                'B1', 'B2', 'B3', 'B4', 'B5', 'C1', 'C2', 'C3', 'C4', 'C5'];

function doGet() {
  return ContentService.createTextOutput('fodbal zapasy: ok');
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    return output(writeMatch(JSON.parse(e.postData.contents)));
  } catch (err) {
    return output({ok: false, error: String(err)});
  } finally {
    lock.releaseLock();
  }
}

function output(result) {
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}

// zapise zapas ako jeden riadok; ak uz riadok s tym datumom a cislom zapasu existuje, prepise ho
function writeMatch(m) {
  if (m.key !== KEY) return {ok: false, error: 'bad key'};
  const error = validate(m);
  if (error) return {ok: false, error: error};

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET, ss.getNumSheets());
    sheet.getRange(1, 1, 1, HEADER.length).setValues([HEADER]);
    sheet.setFrozenRows(1);
    sheet.getRange('A:A').setNumberFormat('yyyy-mm-dd');
  }

  const lastRow = sheet.getLastRow();
  let row = lastRow + 1;
  if (lastRow > 1) {
    const keys = sheet.getRange(2, 1, lastRow - 1, 2).getValues();
    const timeZone = ss.getSpreadsheetTimeZone();
    for (let i = 0; i < keys.length; i++) {
      if (dateString(keys[i][0], timeZone) === m.datum && Number(keys[i][1]) === m.zapas) {
        row = i + 2;
        break;
      }
    }
  }
  const values = [m.datum, m.zapas, m.bieli_strana, m.goly_bieli, m.goly_cierni].concat(m.bieli, m.cierni);
  sheet.getRange(row, 1, 1, values.length).setValues([values]);
  return {ok: true, row: row, updated: row <= lastRow};
}

function validate(m) {
  const isCount = x => Number.isInteger(x) && x >= 0;
  const isTeam = x => Array.isArray(x) && x.length === TEAM_SIZE && x.every(name => typeof name === 'string' && name !== '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(m.datum)) return 'bad datum';
  if (!isCount(m.zapas) || m.zapas < 1) return 'bad zapas';
  if (m.bieli_strana !== 'plachty' && m.bieli_strana !== 'rebriny') return 'bad bieli_strana';
  if (!isCount(m.goly_bieli) || !isCount(m.goly_cierni)) return 'bad goly';
  if (!isTeam(m.bieli) || !isTeam(m.cierni)) return 'bad timy';
  return null;
}

// datum z bunky moze byt Date (ak ho Sheets rozpoznal) alebo text
function dateString(value, timeZone) {
  if (Object.prototype.toString.call(value) === '[object Date]') return Utilities.formatDate(value, timeZone, 'yyyy-MM-dd');
  return String(value);
}
