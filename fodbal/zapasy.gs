/** @OnlyCurrentDoc */  // skript si pyta pristup len k tejto tabulke, nie ku vsetkym

// Google Apps Script, ktory zapisuje data z fodbal appky do tabulky:
// - zapasy (zostavy, strany, skore) do harku ZAPASY, jeden riadok na zapas,
// - body, goly a asistencie za cely vecer do prislusnych buniek harku TABULKY_<sezona>.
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
    return output(handle(JSON.parse(e.postData.contents)));
  } catch (err) {
    return output({ok: false, error: String(err)});
  } finally {
    lock.releaseLock();
  }
}

function output(result) {
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}

// poziadavka len s heslom (overenie hesla v appke) skonci ako zapas s chybou 'bad datum' a nic nezapise
function handle(m) {
  if (m.key !== KEY) return {ok: false, error: 'bad key'};
  return m.hraci ? writeEvening(m) : writeMatch(m);
}

// zapise zapas ako jeden riadok; ak uz riadok s tym datumom a cislom zapasu existuje, prepise ho
function writeMatch(m) {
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

// ---------- vecer: body, goly a asistencie do harku TABULKY_<sezona> ----------
//
// m = {datum: 'yyyy-mm-dd', hraci: [{meno, b, g, a}, ...]}, kde su vsetci, co v ten vecer hrali.
// V harku ma kazdy vecer tri stlpce b/g/a: v 1. riadku je datum, v 2. riadku 'b', 'g', 'a';
// hraci su v stlpci A. Zapisu sa bunky hracov z poziadavky; hracovi, ktory v ten vecer
// v harku cisla ma, ale v poziadavke nie je (napr. po oprave zostavy), sa bunky vymazu.
// Bunky so vzorcami sa nikdy neprepisuju. Ak nejake meno v harku chyba, nezapise sa nic.
function writeEvening(m) {
  const error = validateEvening(m);
  if (error) return {ok: false, error: error};

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheetName = seasonSheetName(m.datum);
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return {ok: false, error: `harok ${sheetName} neexistuje`};

  const timeZone = ss.getSpreadsheetTimeZone();
  const lastColumn = sheet.getLastColumn();
  const header = sheet.getRange(1, 1, 2, lastColumn).getValues();
  const column = header[0].findIndex(x => x !== '' && dateString(x, timeZone) === m.datum) + 1;
  if (column < 1) return {ok: false, error: `${sheetName}: chyba stlpec pre ${m.datum}`};
  if (header[1].slice(column - 1, column + 2).join('/') !== 'b/g/a') return {ok: false, error: `${sheetName}: pod datumom ${m.datum} nie su stlpce b/g/a`};

  const firstRow = 3;
  const rowCount = sheet.getLastRow() - firstRow + 1;
  const names = sheet.getRange(firstRow, 1, rowCount, 1).getValues().map(r => String(r[0]).trim());
  const block = sheet.getRange(firstRow, column, rowCount, 3);
  const values = block.getValues();
  const formulas = block.getFormulas();

  // meno -> index riadku; ak je meno v harku viackrat, berie sa prvy vyskyt (rovnako ako pri rucnom vypisovani)
  const rowOf = {};
  names.forEach((name, i) => { if (name !== '' && !(name in rowOf)) rowOf[name] = i; });
  const missing = m.hraci.map(h => h.meno.trim()).filter(name => !(name in rowOf));
  if (missing.length > 0) return {ok: false, error: `${sheetName}: nezname mena: ${missing.join(', ')}`};

  const playing = {};
  for (const h of m.hraci) {
    const i = rowOf[h.meno.trim()];
    if (formulas[i].some(f => f !== '')) return {ok: false, error: `${sheetName}: ${h.meno} ma v stlpcoch ${m.datum} vzorce`};
    playing[i] = [h.b, h.g, h.a];
  }

  let cleared = 0;
  values.forEach((row, i) => {
    if (playing[i]) {
      sheet.getRange(firstRow + i, column, 1, 3).setValues([playing[i]]);
    } else if (names[i] !== '' && formulas[i].every(f => f === '') && row.some(x => typeof x === 'number')) {
      sheet.getRange(firstRow + i, column, 1, 3).clearContent();
      cleared++;
    }
  });
  return {ok: true, sheet: sheetName, written: m.hraci.length, cleared: cleared};
}

function validateEvening(m) {
  const isCount = x => Number.isInteger(x) && x >= 0;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(m.datum)) return 'bad datum';
  if (!Array.isArray(m.hraci) || m.hraci.length === 0) return 'bad hraci';
  for (const h of m.hraci) {
    if (typeof h.meno !== 'string' || h.meno.trim() === '') return 'bad meno';
    if (!isCount(h.b) || !isCount(h.g) || !isCount(h.a)) return `bad b/g/a: ${h.meno}`;
  }
  const names = m.hraci.map(h => h.meno.trim());
  if (new Set(names).size !== names.length) return 'duplicitne mena';
  return null;
}

// sezona zacina v septembri: 2026-12-07 -> TABULKY_26/27, 2027-03-01 -> TABULKY_26/27
function seasonSheetName(datum) {
  const year = Number(datum.slice(0, 4));
  const start = Number(datum.slice(5, 7)) >= 8 ? year : year - 1;
  const yy = y => String(y % 100).padStart(2, '0');
  return `TABULKY_${yy(start)}/${yy(start + 1)}`;
}
