const NUMBER_OF_GAMES_TO_QUALIFY = 6;
g = {}

// ---------- preklady (sk/en) ----------

const STRINGS = {
  sk: {
    selectPlayers: 'vyber hracov:',
    filterAll: 'vsetkych',
    filterQualified: `co maju ${NUMBER_OF_GAMES_TO_QUALIFY}+ zapasov`,
    filterRegulars: 'stalych',
    filterSubstitutes: 'nahradnikov',
    filterSprinters: 'behacov',
    filterThisWeek: 'co pridu tento tyzden',
    playersList: 'zoznam hracov: (vybratych:',
    criterion: 'kriterium:',
    matchPoints: 'zapasove body',
    canadianPoints: 'kanadske body',
    both: 'oboje',
    weights: 'vahy:',
    weightsLinear: 'linearne',
    weightsLog: 'logaritmicke',
    weightsNone: 'ziadne',
    evenSubstitutes: 'podel rovnomerne nahradnikov',
    evenSprinters: 'podel rovnomerne behacov',
    createTeams: 'vytvor optimalne timy',
    axisX: 'priemerne zapasove body',
    axisY: 'priemerne kanadske body',
    white: 'bieli',
    black: 'cierni',
    teamAverage: 'priemer timu (zapasove, kanadske body)',
    recordMatches: 'zapis<br>data',
    createTeamsFirst: 'najprv vytvor timy',
    password: 'heslo:',
    passwordCheckFailed: 'nepodarilo sa overit heslo, skus znova',
    wrongPassword: 'zle heslo',
    sending: 'odosielam...',
    sendFailed: 'nepodarilo sa odoslat (skontroluj pripojenie)',
    notSaved: reason => `${t(...reason)}; nic sa neulozilo, skus znova`,
    eveningStale: reason => `body za vecer sa po zmene zapasu nepodarilo opravit (${t(...reason)}); uloz ich znova`,
    passwordExpired: 'heslo uz neplati',
    error: e => `chyba: ${e}`,
    plachty: 'plachty',
    rebriny: 'rebriny',
    match: n => `zapas ${n}`,
    replaceHint: name => `${name}: tukni na hraca z druheho timu (vymena), alebo nahrad za`,
    saveMatch: n => `ulozit zapas ${n}`,
    overwriteMatch: n => `prepisat zapas ${n}`,
    points: 'goly a asistencie',
    goals: 'goly',
    assists: 'asistencie',
    savePoints: 'ulozit goly a asistencie',
    overwritePoints: 'prepisat goly a asistencie',
    discardChanges: 'zahodit neulozene zmeny',
    total: 'spolu',
    goalsMismatch: (g, score) => `pozor: golov je ${g}, ale podla skore ich padlo ${score}`,
    tooManyAssists: (a, g) => `pozor: asistencii (${a}) je viac ako golov (${g})`,
    saveAnyway: 'ulozit aj tak?',
  },
  en: {
    selectPlayers: 'select players:',
    filterAll: 'all',
    filterQualified: `with ${NUMBER_OF_GAMES_TO_QUALIFY}+ games`,
    filterRegulars: 'regulars',
    filterSubstitutes: 'substitutes',
    filterSprinters: 'sprinters',
    filterThisWeek: 'coming this week',
    playersList: 'players: (selected:',
    criterion: 'criterion:',
    matchPoints: 'match points',
    canadianPoints: 'goals + assists',
    both: 'both',
    weights: 'weights:',
    weightsLinear: 'linear',
    weightsLog: 'logarithmic',
    weightsNone: 'none',
    evenSubstitutes: 'split substitutes evenly',
    evenSprinters: 'split sprinters evenly',
    createTeams: 'create optimal teams',
    axisX: 'average match points',
    axisY: 'average goals + assists',
    white: 'white',
    black: 'black',
    teamAverage: 'team average (match points, goals + assists)',
    recordMatches: 'record<br>data',
    createTeamsFirst: 'create the teams first',
    password: 'password:',
    passwordCheckFailed: 'could not verify the password, try again',
    wrongPassword: 'wrong password',
    sending: 'sending...',
    sendFailed: 'sending failed (check the connection)',
    notSaved: reason => `${t(...reason)}; nothing was saved, try again`,
    eveningStale: reason => `the evening's points could not be updated after the match changed (${t(...reason)}); save them again`,
    passwordExpired: 'the password is no longer valid',
    error: e => `error: ${e}`,
    plachty: 'curtains',
    rebriny: 'wall bars',
    match: n => `match ${n}`,
    replaceHint: name => `${name}: tap a player from the other team (swap), or replace with`,
    saveMatch: n => `save match ${n}`,
    overwriteMatch: n => `overwrite match ${n}`,
    points: 'goals and assists',
    goals: 'goals',
    assists: 'assists',
    savePoints: 'save goals and assists',
    overwritePoints: 'overwrite goals and assists',
    discardChanges: 'discard unsaved changes',
    total: 'total',
    goalsMismatch: (g, score) => `warning: ${g} goals entered, but the scores add up to ${score}`,
    tooManyAssists: (a, g) => `warning: more assists (${a}) than goals (${g})`,
    saveAnyway: 'save anyway?',
  },
};

var gLang = STRINGS[localStorage.getItem('lang')] ? localStorage.getItem('lang') : 'sk';

function t(key, ...args) {
  var s = STRINGS[gLang][key];
  return typeof s === 'function' ? s(...args) : s;
}

function toggleLang() {
  gLang = gLang == 'sk' ? 'en' : 'sk';
  localStorage.setItem('lang', gLang);
  debug(`lang: ${gLang}`);
  applyLang();
}

// prepise vsetky texty na stranke do aktualneho jazyka
function applyLang() {
  document.documentElement.lang = gLang;
  for (const el of document.querySelectorAll('[data-i18n]')) el.innerHTML = t(el.dataset.i18n);
  for (const el of document.querySelectorAll('#langButton [data-lang]')) el.classList.toggle('active', el.dataset.lang == gLang);
  var plot = document.getElementById('myPlot2');
  if (plot.layout) Plotly.relayout(plot, {'xaxis.title': t('axisX'), 'yaxis.title': t('axisY')});
  if (g.currentTeams) renderTeamsTable();
  showMatchFeatures();
  renderMatch();
}

function initCheckbox(name, defaultValue) {
  g[name] = defaultValue;
  var storedValue = localStorage.getItem(name);
  if (storedValue !== null) {
    g[name] = storedValue === 'true';
    document.getElementById(name).checked = g[name];
  }
}

function initRadio(name, defaultValue) {
  g[name] = defaultValue;
  var storedValue = localStorage.getItem(name);
  if (storedValue !== null) {
    g[name] = storedValue;
    document.getElementById(g[name]).checked = true;
  }
}

function setInput(name, value) {
  debug(`${name}: ${value}`);
  localStorage.setItem(name, value);
  g[name] = value;
}

function setPlotOptionStyle(input) {
  input.parentElement.style['background-color'] = input.checked ? '#ffff99' : 'white';
}

function setPlotOption(input) {
  setPlotOptionStyle(input);
  setInput(input.id, input.checked);
  renderPlot();
}

function setFilter(filter) {
  setInput('filter', filter);
  filterPlayers();
  resetTeams();
  render();
}

function filterPlayers() {
  for (const [i, player] of gPlayers.entries()) {
    if (g.filter == 'filterAll') {
      player.checked = true;
    } else if (g.filter == 'filterQualified') {
      player.checked = player.games >= NUMBER_OF_GAMES_TO_QUALIFY;
    } else if (g.filter == 'filterRegulars') {
      player.checked = i < 10;
    } else if (g.filter == 'filterSubstitutes') {
      player.checked = i >= 10 && player.games > 0;
    } else if (g.filter == 'filterSprinters') {
      player.checked = player.isSprinter;
    } else if (g.filter == 'filterThisWeek') {
      player.checked = player.willPlayThisWeek;
    }
  }
}

function togglePlayer(i, checked) {
  debug(`name: ${gPlayers[i].name}, checked: ${checked}`);
  gPlayers[i].checked = checked;
  resetTeams();
  render();
}

function checkedPlayers() {
  return gPlayers.filter(x => x.checked);
}

function displayGraph(season) {
  var sheetName;
  if (season == "2014") sheetName = "zaloha%20tabuliek%20za%20rok%202013%2F14";
  if (season == "2015") sheetName = "zaloha%20Tabuliek%202014%2F15";
  if (season == "2016") sheetName = "zaloha%20tabuliek%202015%2F16";
  if (season == "2017") sheetName = "zaloha%20tabuliek%202016%2F17";
  if (season == "2018") sheetName = "zaloha%20tabuliek%202017%2F18";
  if (season == "2019") sheetName = "zaloha%20tabuliek%202018%2F19";
  if (season == "2020") sheetName = "TABULKY_19%2F20";
  if (season == "2021") sheetName = "TABULKY_20%2F21";
  if (season == "2022") sheetName = "TABULKY_21%2F22";
  if (season == "2023") sheetName = "TABULKY_22%2F23";
  if (season == "2024") sheetName = "TABULKY_23%2F24";
  if (season == "2025") sheetName = "TABULKY_24%2F25";
  if (season == "2026") sheetName = "TABULKY_25%2F26";
  if (season == "2027") sheetName = "TABULKY_26%2F27";
  if (season == "2021+") sheetName = "TABULKY_21%2B";
  var url = `https://sheets.googleapis.com/v4/spreadsheets/1ttG0bK-tLzMPgohBYvAR7Xx9sTXLpSmnagyNxzOcvjQ/values/${sheetName}!A1:ZZ100?majorDimension=ROWS&key=AIzaSyCLvFHhl5l1iNKv2PaJM7n8eSftTCX8OTE`;
  $.get(url, processData);
}

function processData(data) {
  gPlayers = [];
  for (const row of data.values) {
    if (row.length > 1 && row[1] != '' && isFinite(row[1].replace(',', '.'))) {
      var games = Number(row[1].replace(',', '.'));
      var player = {
        'name': row[0],
        'games': games,
        'p1': games == 0 ? 1 : Number(row[6].replace(',', '.')), // priemerne zapasove body
        'p2': games == 0 ? 1 : Number(row[9].replace(',', '.')), // priemerne kanadske body
        'pp1': NaN,
        'pp2': NaN,
        'checked': true,
        'isSprinter': row.length >= 10 && row[10] == 'x',
        'willPlayThisWeek': row.length >= 11 && row[11] == 'x',
        'textColor': games > 0 ? 'black' : 'grey',
        'markerColor': gPlayers.length < 10 ? 'red' : 'blue',
        'markerLineColor': gPlayers.length < 10 ? 'red' : 'blue',
        'markerSize': Math.min(40, games / 2 + 5),
      };
      if (games > 2 && row.length > 12) {
        player.pp1 = (player.p1 * games - row[row.length-3]) / (games - 2);
        player.pp2 = (player.p2 * games - row[row.length-2] - row[row.length-1]) / (games - 2);
      }
      gPlayers.push(player);
    }
  }
  filterPlayers();
  render();
}

function resetTeams() {
  for (const p of gPlayers) {
    p.markerColor = p.markerLineColor;
  }
}

function psum(players, p) {
  if (g.weights == 'weights1') {
    return players.reduce((acc, next) => acc + next[p] / players.length, 0);
  }
  if (g.weights == 'weights2') {
    var N = players.reduce((acc, next) => acc + next.games, 0);
    return players.reduce((acc, next) => acc + next[p] * next.games / N, 0);
  }
  if (g.weights == 'weights3') {
    var N = players.reduce((acc, next) => acc + Math.log(1 + next.games), 0);
    return players.reduce((acc, next) => acc + next[p] * Math.log(1 + next.games) / N, 0);
  }
}

var p1sum = players => psum(players, 'p1');
var p2sum = players => psum(players, 'p2');
var numberOfSubs = players => players.reduce((p, n) => p + (n.markerLineColor == 'red' ? 0 : 1), 0);
var numberOfSprinters = players => players.filter(x => x.isSprinter).length;
var teamId = players => players.sort((a, b) => a.name < b.name ? -1 : 1).reduce((p, n) => p + n.name, '');

function plotOptimalTeams(team1, team2) {
  for (const p of team1) p.markerColor = 'white';
  for (const p of team2) p.markerColor = 'black';
  renderPlot();
}

async function createOptimalTeams() {
  document.getElementById('teamsDiv').style.display = 'none';
  var players = checkedPlayers();
  if (players.length != 10) return;
  var subsTotal = numberOfSubs(players);
  var sprintersTotal = numberOfSprinters(players);
  var p1best = 1000;
  var p2best = 1000;
  var p3best = 1000;
  var team1;
  var results = [];
  var teamIds = new Set();
  for (const team of combinationN(players, 5)) {
    teamIds.add(teamId(team));
    var team2 = players.filter(x => !team.includes(x));
    if (teamIds.has(teamId(team2))) continue;
    var p1diff = p1sum(team2) - p1sum(team);
    var p2diff = p2sum(team2) - p2sum(team);
    var p1 = Math.abs(p1diff);
    var p2 = Math.abs(p2diff);
    var p3 = p1 + p2 + Math.abs(p1diff + p2diff);
    var score = 10 / (p3 + 1);
    var subsDiff = Math.abs(subsTotal - 2*numberOfSubs(team));
    var sprintersDiff = Math.abs(sprintersTotal - 2*numberOfSprinters(team));
    if (g.evenSubstitutes && subsDiff > 1) continue;
    if (g.evenSprinters && sprintersDiff > 1) continue;
    results.push([team, team2, score]);
    var isBetter;
    if (g.priority == 'priority1') isBetter = (p1 < p1best || (p1 == p1best && p2 < p2best));
    if (g.priority == 'priority2') isBetter = (p2 < p2best || (p2 == p2best && p1 < p1best));
    if (g.priority == 'priority3') isBetter = (p3 < p3best || (p3 == p3best && p1 < p1best));
    if (isBetter) {
      team1 = team;
      p1best = p1;
      p2best = p2;
      p3best = p3;
      plotOptimalTeams(team1, team2);
      await new Promise(r => setTimeout(r, 100));
    }
  }
  results.sort((a, b) => b[2] - a[2]);
  bestScore = results[0][2];
  g['results'] = results.filter(x => x[2] > bestScore - 0.3);
  g['resultsIndex'] = Math.floor(Math.random() * g['results'].length);
  showOptimalTeams();
}

function showOptimalTeams() {
  let [team1, team2, score] = g['results'][g['resultsIndex']];
  // swap teams if necessary, so that team1 is the stronger team
  if (p1sum(team1) < p1sum(team2)) {
    [team1, team2] = [team2, team1];
  }
  plotOptimalTeams(team1, team2);
  team1.sort((a, b) => b.p2 - a.p2);
  team2.sort((a, b) => b.p2 - a.p2);
  g['currentTeams'] = [team1, team2];
  g['currentScore'] = score;
  renderTeamsTable();
  document.getElementById('teamsDiv').style.display = 'block';
}

function renderTeamsTable() {
  var [team1, team2] = g['currentTeams'];
  var score = g['currentScore'];
  document.getElementById("teamsTable").innerHTML = `
    <tr><th style="width: 50%;">${t('white')}</th><th style="width: 50%;">${t('black')}</th></tr>
    <tr><td>&nbsp;</td><td>&nbsp;</td></tr>
    ${[...Array(5).keys()].map(i => `<tr><td>${team1[i].name}</td><td>${team2[i].name}</td></tr>`).join('')}
    <tr><td>&nbsp;</td><td>&nbsp;</td></tr>
    <tr><td colspan="2">${t('teamAverage')}</td></tr>
    <tr><td>(${p1sum(team1).toFixed(2)}, ${p2sum(team1).toFixed(2)})</td><td>(${p1sum(team2).toFixed(2)}, ${p2sum(team2).toFixed(2)})</td></tr>
    <tr><td>&nbsp;</td><td>&nbsp;</td></tr>
    <tr><td>${score.toFixed(1)}</td><td style="text-align: right;">${g['resultsIndex'] + 1}/${g['results'].length}</td></tr>
  `
}

function showNextResult() {
  g['resultsIndex'] = (g['resultsIndex'] + 1) % g['results'].length;
  showOptimalTeams();
}

function render() {
  document.getElementById('checkedPlayersNumber').innerText = checkedPlayers().length;
  document.getElementById('createOptimalTeamsButton').disabled = checkedPlayers().length != 10;
  renderPlayersList();
  renderPlot();
}

function renderPlayersList() {
  document.getElementById("playersList").innerHTML = gPlayers.map((x, i) =>
    `<li><label><input type="checkbox" ${x.checked ? 'checked' : ''} onchange="togglePlayer(${i}, this.checked)">${x.name}</label></li>`
  ).join('');
}

function renderPlot() {
  var players = checkedPlayers();
  var showTeams = (players.length == 10 && players[0].markerColor != players[0].markerLineColor);
  var data = [{
    x: players.map(x => x.p1),
    y: players.map(x => x.p2),
    text: players.map(x => x.name),
    textfont: {
      color: players.map(x => x.textColor),
    },
    textposition: 'center right',
    cliponaxis: false,
    marker: {
      size: players.map(x => x.markerSize),
      color: players.map(x => x.markerColor),
      opacity: 0.9,
      line: {
        color: players.map(x => x.markerLineColor),
        width: 1,
      },
    },
    mode: "markers+text",
  }];
  if (g.plotShifts) {
    for (player of players) {
      data.unshift({
        mode: 'lines+markers',
        x: [player.p1, player.pp1],
        y: [player.p2, player.pp2],
        line: {color: 'grey', width: 1, dash: 'dot'},
        marker: {size: [0, player.markerSize], opacity: [0, 0.8], line: {width: 0}},
      });
    }
  }
  if (showTeams) {
    data.unshift(generateWeb(players.filter(x => x.markerColor == 'black'), 'black'));
    data.unshift(generateWeb(players.filter(x => x.markerColor == 'white'), 'white'));
  } else if (g.plotAverage) {
    data.unshift(generateWeb(players, 'grey'));
  }
  Plotly.react("myPlot2", data, generateLayout(g.autoRange));
}

function generateLayout(autorange) {
  return {
    xaxis: {autorange: autorange, range: [0, 2], title: t('axisX')},
    yaxis: {autorange: autorange, range: [0, 4], title: t('axisY')},
    font: {size: 20},
    paper_bgcolor: "lightgrey",
    plot_bgcolor: "lightgrey",
    showlegend: false,
    margin: {t: 20},
  };
}

function generateWeb(team, color) {
  if (team.length == 0) return {};
  var p1 = p1sum(team);
  var p2 = p2sum(team);
  var x = [p1];
  var y = [p2];
  var markerSizes = [10];
  for (const player of team) {
    x.push(player.p1);
    x.push(p1);
    y.push(player.p2);
    y.push(p2);
    markerSizes.push(0);
    markerSizes.push(10);
  }
  return {
    mode: 'lines+markers',
    line: {color: color, width: 2},
    marker: {size: markerSizes, symbol: 'square', line: {width: 0}},
    x: x,
    y: y,
    opacity: 0.7,
  };
}

function debug(s) {
  document.getElementById("debuglogDiv").insertAdjacentHTML('beforeend', `<p>[${(new Date()).toTimeString().slice(0, 8)}] ${s}</p>`);
}

function popup(divId, display = 'block') {
  document.getElementById('popupContainer').style.display = "block";
  document.getElementById(divId).style.display = display;
}

document.getElementById('popupContainer').addEventListener('click', (e) => {
  e.target.style.display = "none";
  for (x of e.target.children) x.style.display = "none";
})

function storageAvailable(type) {
    var storage;
    try {
        storage = window[type];
        var x = '__storage_test__';
        storage.setItem(x, x);
        storage.removeItem(x);
        return true;
    }
    catch(e) {
        return e instanceof DOMException && (
            // everything except Firefox
            e.code === 22 ||
            // Firefox
            e.code === 1014 ||
            // test name field too, because code might not be present
            // everything except Firefox
            e.name === 'QuotaExceededError' ||
            // Firefox
            e.name === 'NS_ERROR_DOM_QUOTA_REACHED') &&
            // acknowledge QuotaExceededError only if there's something already stored
            (storage && storage.length !== 0);
    }
}

function* combinationN(array, n) {
  if (n === 1) {
    for (const a of array) {
      yield [a];
    }
    return;
  }
  for (let i = 0; i <= array.length - n; i++) {
    for (const c of combinationN(array.slice(i + 1), n - 1)) {
      yield [array[i], ...c];
    }
  }
}

window.addEventListener('load', (e) => {
  debug(`system: ${navigator.userAgent}`);
  debug(`screen: ${window.screen.width}x${window.screen.height}`);
  debug(`window: ${window.innerWidth}x${window.innerHeight}`);
  debug(`localStorage available: ${storageAvailable('localStorage')}`);
  debug(`sessionStorage available: ${storageAvailable('sessionStorage')}`);
  applyLang();
  initCheckbox('evenSubstitutes', true);
  initCheckbox('evenSprinters', true);
  initRadio('priority', 'priority3');
  initRadio('weights', 'weights3');
  initRadio('filter', 'filterRegulars');
  initCheckbox('plotAverage', false);
  initCheckbox('plotShifts', false);
  initCheckbox('autoRange', false);
  setPlotOptionStyle(document.getElementById('plotAverage'));
  setPlotOptionStyle(document.getElementById('plotShifts'));
  setPlotOptionStyle(document.getElementById('autoRange'));
  Plotly.newPlot("myPlot2", [], generateLayout(false));
  document.getElementById('myPlot2').on('plotly_doubleclick', (e) => {
    g.autoRange = !g.autoRange;
    localStorage.setItem('autoRange', g.autoRange);
    document.getElementById('autoRange').checked = g.autoRange;
    setPlotOptionStyle(document.getElementById('autoRange'));
  });
  displayGraph('2021+');
  showMatchFeatures();
});


function toggleMaximized(element, event) {
  event.stopPropagation();
  if (!['h1', 'input', 'label', 'button', 'span'].includes(event.target.tagName.toLowerCase())) {
    element.classList.toggle('maximized');
    if (element.id == 'changelogDiv') document.getElementById('debuglogDiv').classList.toggle('maximized');
    if (element.id == 'debuglogDiv') document.getElementById('changelogDiv').classList.toggle('maximized');
  }
}


// ---------- zapisovanie zapasov (harok ZAPASY, zapisuje sa cez Apps Script, vid zapasy.gs) ----------

const MATCHES_WRITE_URL = 'https://script.google.com/macros/s/AKfycbxvaC_zXefG8Tdh1Ebzsqfy0CI7EyEO8aWKpthPduRsdkMHtMW0RGlZVfStFWhIPtjX/exec'; // adresa web appky z Apps Scriptu (Deploy > Web app)
const SIDES = ['plachty', 'rebriny'];
const TEAMS = ['white', 'black'];

// rozpracovany vecer:
// {date, teams: {white, black} (rozdelenie, s ktorym sa vecer zacal), saved: [ulozene zapasy],
//  drafts: {cislo zapasu: neulozene zmeny}, tab: cislo zapasu alebo 'points', selected,
//  points: {meno: {g, a}}, pointsSaved, savedPoints (points v stave, v akom sa naposledy ulozili),
//  eveningStale (body za vecer sa po zmene zapasu nepodarilo poslat znova),
//  locked: {meno: true} (hraci, ktorym sa zamkli goly a asistencie, aby sa nedali omylom zmenit)}
// "ulozene" znamena zapisane v tabulke: ulozenie sa hned odosiela (na pozadi, da sa medzitym pokracovat)
// a ked sa nepodari, nic sa neulozi
var gInFlight = {};    // zalozky (cislo zapasu alebo 'points'), ktore sa prave odosielaju: pocet poziadaviek
var gMatchErrors = {}; // zalozka -> [kluc do STRINGS, dovod] posledneho neuspesneho odoslania
var gSendChain = Promise.resolve(); // poziadavky idu po jednej, v poradi, v akom sa ulozili
var gMatch = migrateMatch(JSON.parse(localStorage.getItem('match') || 'null'));
var gUnlockTaps = [];
absorbLegacyQueue();

var otherSide = side => side == SIDES[0] ? SIDES[1] : SIDES[0];

function today() {
  var d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function newEvening(date, teams) {
  return {date: date, teams: teams, saved: [], drafts: {}, tab: 1, selected: null, points: {}, pointsSaved: false, savedPoints: {}, eveningStale: false, locked: {}};
}

// vecer ulozeny starsou verziou appky: chybajuce polia sa doplnia, nepotrebne zahodia
// (verzie bez zaloziek mali zostavy priamo v m.white/m.black a cislo zapasu v m.no)
function migrateMatch(m) {
  if (!m) return m;
  var first = m.saved[0];
  var teams = m.teams || (first ? {white: first.bieli, black: first.cierni} : {white: m.white, black: m.black});
  var evening = newEvening(m.date, teams);
  for (const key of Object.keys(evening)) if (key in m) evening[key] = m[key];
  if (!('savedPoints' in m)) evening.savedPoints = evening.pointsSaved ? JSON.parse(JSON.stringify(evening.points)) : {};
  if (!m.drafts) evening.tab = firstOpenTab(evening) || 1;
  return evening;
}

// starsie verzie mali frontu neodoslanych zaznamov (matchQueue), ktore sa posielali samy;
// neodoslane zapasy dnesneho vecera sa vratia do zaloziek ako neulozene zmeny, ostatne sa len vypisu do debuglogu
function absorbLegacyQueue() {
  var queue = JSON.parse(localStorage.getItem('matchQueue') || '[]');
  localStorage.removeItem('matchQueue');
  for (const item of queue) {
    if (!gMatch || item.datum != gMatch.date) {
      setTimeout(() => debug(`zapasy: zahodeny neodoslany zaznam ${JSON.stringify(item)}`), 0);
    } else if (item.hraci) {
      gMatch.eveningStale = true;
    } else {
      gMatch.saved = gMatch.saved.filter(x => x.zapas != item.zapas);
      gMatch.drafts[item.zapas] = {white: item.bieli, black: item.cierni, whiteSide: item.bieli_strana, goals: [item.goly_bieli, item.goly_cierni]};
    }
  }
  if (queue.length > 0) storeMatch();
}

function storeMatch() {
  localStorage.setItem('match', JSON.stringify(gMatch));
}

var hasEveningData = () => gMatch.saved.length > 0 || Object.keys(gMatch.drafts).length > 0 || gMatch.pointsSaved || pointsChanged();

// zobere rozdelenie, ktore je prave vypisane; ak sa dnes uz nieco zapisalo, pokracuje sa v rozpracovanom vecere
// (aj po reloade appky, ked uz ziadne rozdelenie vypisane nie je)
function startMatch() {
  var teamsShown = document.getElementById('teamsDiv').style.display == 'block' && g.currentTeams;
  var tonight = gMatch && gMatch.date == today();
  if (tonight && (hasEveningData() || !teamsShown)) return openMatch();
  if (!teamsShown) return alert(t('createTeamsFirst'));
  var [white, black] = g.currentTeams.map(team => team.map(x => x.name));
  gMatch = newEvening(today(), {white: white, black: black});
  gInFlight = {};
  gMatchErrors = {};
  storeMatch();
  openMatch();
}

var matchesUnlocked = () => !!localStorage.getItem('matchKey');

function showMatchFeatures() {
  var unlocked = matchesUnlocked();
  document.getElementById('matchMenuButton').innerHTML = unlocked ? t('recordMatches') : '';
}

function matchMenuClick() {
  if (matchesUnlocked()) return startMatch();
  var now = Date.now();
  gUnlockTaps = gUnlockTaps.filter(t => now - t < 1500).concat([now]);
  if (gUnlockTaps.length < 3) return;
  gUnlockTaps = [];
  unlockMatches();
}

// overi heslo na serveri (poziadavka bez zapasu nic nezapise) a az potom ho ulozi
async function unlockMatches() {
  var key = prompt(t('password'));
  if (!key) return false;
  var result;
  try {
    result = await postToSheet({key: key});
  } catch (e) {
    alert(t('passwordCheckFailed'));
    return false;
  }
  if (result.error == 'bad key') {
    alert(t('wrongPassword'));
    return false;
  }
  localStorage.setItem('matchKey', key);
  debug('zapasy: odomknute');
  showMatchFeatures();
  return true;
}

// pred ukladanim: ak heslo medzicasom prestalo platit, vypyta sa nove
var ensureUnlocked = async () => matchesUnlocked() || await unlockMatches();

// posle jeden zaznam do tabulky; vrati true, ak sa zapisal, inak dovod ([kluc do STRINGS, argument])
async function sendToSheet(item) {
  var reason = null;
  try {
    var result = await postToSheet({key: localStorage.getItem('matchKey'), ...item});
    if (result.error == 'bad key') {
      // heslo sa medzicasom zmenilo: zapisovanie sa zamkne, pri dalsom ukladani sa vypyta nove
      localStorage.removeItem('matchKey');
      showMatchFeatures();
      reason = ['passwordExpired'];
    } else if (!result.ok) {
      reason = ['error', result.error];
    }
  } catch (e) {
    reason = ['sendFailed'];
  }
  return reason || true;
}

// zaradi zaznam na odoslanie a hned sa vrati; po odoslani zavola onSuccess alebo onFailure
// (ak sa medzitym nezacal iny vecer); vysledny promise vrati true, ak sa zaznam zapisal
function sendInBackground(tab, item, onSuccess, onFailure = () => {}, errorKey = 'notSaved') {
  var evening = gMatch;
  gInFlight[tab] = (gInFlight[tab] || 0) + 1;
  delete gMatchErrors[tab];
  var done = gSendChain.then(async () => {
    var result = await sendToSheet(item);
    debug(`zapasy: ${tabLabel(tab)}: ${result === true ? 'zapisane' : t(...result)}`);
    if (gMatch !== evening) return false;
    if (--gInFlight[tab] == 0) delete gInFlight[tab];
    if (result === true) {
      updateMatch(onSuccess);
    } else {
      gMatchErrors[tab] = [errorKey, result];
      updateMatch(onFailure);
    }
    return result === true;
  });
  gSendChain = done;
  return done;
}

var isSending = () => Object.keys(gInFlight).length > 0;

// zatvorenie appky pocas odosielania: prehliadac sa opyta, ci naozaj
window.addEventListener('beforeunload', e => { if (isSending()) e.preventDefault(); });

async function postToSheet(data) {
  var response = await fetch(MATCHES_WRITE_URL, {method: 'POST', body: JSON.stringify(data)});
  return await response.json();
}

function openMatch() {
  renderMatch();
  document.getElementById('matchDiv').style.display = 'block';
}

function closeMatch() {
  document.getElementById('matchDiv').style.display = 'none';
}

function updateMatch(change) {
  change();
  storeMatch();
  renderMatch();
}

function setMatchDate(date) {
  if (!gMatch || !date || date == gMatch.date) return;
  updateMatch(() => {
    gMatch = newEvening(date, gMatch.teams);
    gInFlight = {};
    gMatchErrors = {};
  });
}

// ---------- zapasy vecera (zalozky "zapas 1", "zapas 2", ..., daju sa vyplnat v lubovolnom poradi) ----------

// (deklaracia funkcie, nie var: pouziva sa uz pri nacitani skriptu v migrateMatch)
function savedMatch(n, evening = gMatch) {
  return evening.saved.find(m => m.zapas == n);
}

// zapasy 1, 2 (aspon dva) a dalej vsetky ulozene, rozpracovane, alebo prave otvoreny
function matchNumbers(evening = gMatch) {
  var max = Math.max(2, ...evening.saved.map(m => m.zapas), ...Object.keys(evening.drafts).map(Number),
                     typeof evening.tab == 'number' ? evening.tab : 0);
  return [...Array(max).keys()].map(i => i + 1);
}

// prvy zapas, ktory este nie je ulozeny (ani sa prave neodosiela), inak goly a asistencie, ak este nie su ulozene
function firstOpenTab(evening = gMatch) {
  var n = matchNumbers(evening).find(n => !savedMatch(n, evening) && !gInFlight[n]);
  return n || (evening.pointsSaved || gInFlight.points ? null : 'points');
}

var tabLabel = tab => tab == 'points' ? t('points') : t('match', tab);

// co sa ma v zalozke zapasu zobrazit: neulozene zmeny, inak ulozeny zapas, inak predvyplneny zapas:
// zostavy z najblizsieho skorsieho ulozeneho zapasu, inak z rozdelenia (neskorsi zapas uz moze mat
// nahradnika za zraneneho); strany sa kazdy zapas striedaju, v prvom su bieli na rebrinach
function matchData(n) {
  return gMatch.drafts[n] || baseMatchData(n);
}

// zapas bez neulozenych zmien
function baseMatchData(n) {
  var m = savedMatch(n);
  if (m) return {white: [...m.bieli], black: [...m.cierni], whiteSide: m.bieli_strana, goals: [m.goly_bieli, m.goly_cierni]};
  var before = gMatch.saved.filter(x => x.zapas < n).pop();
  var lineup = before ? {white: before.bieli, black: before.cierni} : gMatch.teams;
  var ref = before || gMatch.saved.find(x => x.zapas > n);
  var side = ref ? ((n - ref.zapas) % 2 == 0 ? ref.bieli_strana : otherSide(ref.bieli_strana)) : (n % 2 == 1 ? 'rebriny' : 'plachty');
  return {white: [...lineup.white], black: [...lineup.black], whiteSide: side, goals: [0, 0]};
}

// zmena v otvorenom zapase sa uklada ako neulozena zmena (draft), kym sa zapas neulozi;
// ked sa zmeny vratia do povodneho stavu, draft zmizne
function editDraft(change) {
  updateMatch(() => {
    var n = gMatch.tab;
    gMatch.drafts[n] = matchData(n);
    change(gMatch.drafts[n]);
    if (JSON.stringify(gMatch.drafts[n]) == JSON.stringify(baseMatchData(n))) delete gMatch.drafts[n];
  });
}

// ulozeny zapas sa da prepisat, len ked sa v nom nieco zmenilo; pocas odosielania sa neda ulozit znova
var canSaveMatch = n => !gInFlight[n] && (!savedMatch(n) || !!gMatch.drafts[n]);

function openTab(tab) {
  updateMatch(() => {
    gMatch.tab = tab;
    gMatch.selected = null;
  });
}

function addMatch() {
  openTab(matchNumbers().length + 1);
}

function discardDraft() {
  updateMatch(() => {
    delete gMatch.drafts[gMatch.tab];
    gMatch.selected = null;
  });
}

function setSide(t, side) {
  editDraft(d => d.whiteSide = t == 0 ? side : otherSide(side));
}

function changeGoals(t, delta) {
  editDraft(d => d.goals[t] = Math.max(0, d.goals[t] + delta));
}

// tuknutie na hraca ho oznaci, tuknutie na hraca z druheho timu ich vymeni
function tapPlayer(t, i) {
  var s = gMatch.selected;
  if (!s || s.t == t) return updateMatch(() => gMatch.selected = s && s.i == i ? null : {t: t, i: i});
  editDraft(d => {
    var a = d[TEAMS[s.t]], b = d[TEAMS[t]];
    [a[s.i], b[i]] = [b[i], a[s.i]];
    gMatch.selected = null;
  });
}

function benchPlayers() {
  if (typeof gPlayers === 'undefined') return [];
  var d = matchData(gMatch.tab);
  return gPlayers.map(x => x.name).filter(x => !d.white.includes(x) && !d.black.includes(x));
}

function replacePlayer(benchIndex) {
  var name = benchPlayers()[benchIndex];
  var s = gMatch.selected;
  if (name === undefined || !s) return;
  editDraft(d => {
    d[TEAMS[s.t]][s.i] = name;
    gMatch.selected = null;
  });
}

async function saveMatch() {
  var n = gMatch.tab;
  if (!canSaveMatch(n) || !await ensureUnlocked()) return;
  var d = matchData(n);
  var m = {
    datum: gMatch.date,
    zapas: n,
    bieli_strana: d.whiteSide,
    goly_bieli: d.goals[0],
    goly_cierni: d.goals[1],
    bieli: [...d.white],
    cierni: [...d.black],
  };
  // kym sa zapas nezapise, je v zalozke ako neulozena zmena (keby odoslanie zlyhalo alebo sa appka zavrela);
  // ak sa v nom pocas odosielania nic nezmeni, po zapisani zmizne
  var snapshot = JSON.stringify(d);
  var sent = sendInBackground(n, m, () => {
    gMatch.saved = gMatch.saved.filter(x => x.zapas != n).concat([m]).sort((a, b) => a.zapas - b.zapas);
    if (JSON.stringify(gMatch.drafts[n]) == snapshot) delete gMatch.drafts[n];
  });
  updateMatch(() => {
    gMatch.drafts[n] = JSON.parse(snapshot);
    gMatch.selected = null;
    gMatch.tab = firstOpenTab() || n;
  });
  // zmena zostavy alebo skore meni body za vecer, tak sa vecer posle znova
  if (await sent && gMatch.pointsSaved) resendEvening();
}

// body za vecer so zapismi golov a asistencii, ako boli naposledy ulozene (nie s neulozenymi zmenami);
// ak sa to nepodari, zalozka golov ostane oznacena ako neulozena
function resendEvening() {
  sendInBackground('points', eveningRecord(gMatch.savedPoints),
                   () => gMatch.eveningStale = false, () => gMatch.eveningStale = true, 'eveningStale');
}

// ---------- goly a asistencie za cely vecer (zapisu sa do harku TABULKY_<sezona>) ----------

// vsetci, co v zapasoch vecera hraju (podla toho, co je v zalozkach zapasov), v poradi, v akom sa prvy raz objavia;
// ked sa goly zapisu skor ako zapasy, posle sa vecer po ulozeni kazdeho zapasu znova
function eveningPlayers() {
  var names = [];
  for (const n of matchNumbers()) {
    var d = matchData(n);
    for (const name of [...d.white, ...d.black]) if (!names.includes(name)) names.push(name);
  }
  return names;
}

var pointsOf = name => gMatch.points[name] || {g: 0, a: 0};

// body za ulozene zapasy: vyhra 2, remiza 1, prehra 0
function eveningRecord(points = gMatch.points) {
  var hraci = eveningPlayers().map(name => ({meno: name, b: 0, ...(points[name] || {g: 0, a: 0})}));
  for (const m of gMatch.saved) {
    var diff = Math.sign(m.goly_bieli - m.goly_cierni);
    for (const h of hraci) {
      if (m.bieli.includes(h.meno)) h.b += 1 + diff;
      if (m.cierni.includes(h.meno)) h.b += 1 - diff;
    }
  }
  return {datum: gMatch.date, hraci: hraci};
}

function changePoints(i, kind, delta) {
  var name = eveningPlayers()[i];
  if (gMatch.locked[name]) return;
  updateMatch(() => {
    var p = pointsOf(name);
    gMatch.points[name] = {...p, [kind]: Math.max(0, p[kind] + delta)};
  });
}

function toggleLock(i) {
  var name = eveningPlayers()[i];
  updateMatch(() => {
    if (gMatch.locked[name]) delete gMatch.locked[name];
    else gMatch.locked[name] = true;
  });
}

// porovnava sa bez hracov s 0 golmi a 0 asistenciami
function pointsChanged() {
  var normalized = points => JSON.stringify(Object.entries(points).filter(([name, p]) => p.g || p.a).sort());
  return normalized(gMatch.points) != normalized(gMatch.savedPoints);
}

var pointsUnsaved = () => pointsChanged() || gMatch.eveningStale;
var canSavePoints = () => !gInFlight.points && (!gMatch.pointsSaved || pointsUnsaved());

function pointsTotals() {
  var players = eveningPlayers();
  return {
    goals: players.reduce((sum, name) => sum + pointsOf(name).g, 0),
    assists: players.reduce((sum, name) => sum + pointsOf(name).a, 0),
  };
}

// upozornenia sa ukazu az pri ukladani; goly sa porovnavaju so skore, az ked su ulozene vsetky zapasy
function pointsWarnings() {
  var {goals, assists} = pointsTotals();
  var warnings = [];
  if (matchNumbers().every(n => savedMatch(n))) {
    var score = gMatch.saved.reduce((sum, m) => sum + m.goly_bieli + m.goly_cierni, 0);
    if (goals != score) warnings.push(t('goalsMismatch', goals, score));
  }
  if (assists > goals) warnings.push(t('tooManyAssists', assists, goals));
  return warnings;
}

async function savePoints() {
  if (!canSavePoints()) return;
  var warnings = pointsWarnings();
  if (warnings.length > 0 && !confirm(`${warnings.join('\n')}\n\n${t('saveAnyway')}`)) return;
  if (!await ensureUnlocked()) return;
  var points = JSON.parse(JSON.stringify(gMatch.points));
  sendInBackground('points', eveningRecord(points), () => {
    gMatch.pointsSaved = true;
    gMatch.savedPoints = points;
    gMatch.eveningStale = false;
  });
  updateMatch(() => gMatch.tab = firstOpenTab() || 'points');
}

// stav odosielania; chyby su ulozene ako kluce do STRINGS, aby sa dali po prepnuti jazyka vypisat znova
function matchStatusHtml() {
  var lines = Object.entries(gMatchErrors).map(([tab, [key, reason]]) => `${tabLabel(tab)}: ${t(key, reason)}`);
  if (isSending()) lines.unshift(t('sending'));
  return lines.map(line => `<p class="matchStatus">${line}</p>`).join('');
}

// ---------- vykreslenie ----------

function tabsHtml() {
  var mark = (tab, saved, dirty) => gInFlight[tab] ? ' ⏳' : dirty ? ' ✎' : saved ? ' ✓' : '';
  var button = (tab, label) =>
    `<button class="${tab === gMatch.tab ? 'selected' : ''}" onclick="openTab(${typeof tab == 'number' ? tab : `'${tab}'`})">${label}</button>`;
  return `
    <div id="matchTabs">
      ${matchNumbers().map(n => {
        return button(n, t('match', n) + mark(n, savedMatch(n), !!gMatch.drafts[n]));
      }).join('')}
      <button onclick="addMatch()">+</button>
      ${button('points', t('points') + mark('points', gMatch.pointsSaved, pointsUnsaved()))}
    </div>`;
}

function teamCardHtml(d, team) {
  var side = d.whiteSide === null ? null : (team == 0 ? d.whiteSide : otherSide(d.whiteSide));
  var s = gMatch.selected;
  return `
    <div class="teamCard ${TEAMS[team]}">
      <h3>${team == 0 ? t('white') : t('black')}</h3>
      <div class="sideButtons">
        ${SIDES.map(x => `<button class="${x == side ? 'selected' : ''}" onclick="setSide(${team}, '${x}')">${t(x)}</button>`).join('')}
      </div>
      <ul>
        ${d[TEAMS[team]].map((name, i) => `<li class="${s && s.t == team && s.i == i ? 'selected' : ''}" onclick="tapPlayer(${team}, ${i})">${name}</li>`).join('')}
      </ul>
      <div class="scoreStepper">
        <button onclick="changeGoals(${team}, -1)">−</button>
        <b>${d.goals[team]}</b>
        <button onclick="changeGoals(${team}, 1)">+</button>
      </div>
    </div>`;
}

function matchHtml(n) {
  var d = matchData(n);
  var html = `<div id="matchTeams">${teamCardHtml(d, 0)}${teamCardHtml(d, 1)}</div>`;
  if (gMatch.selected) {
    var name = d[TEAMS[gMatch.selected.t]][gMatch.selected.i];
    html += `
      <div id="replaceDiv">
        ${t('replaceHint', name)}
        <select onchange="replacePlayer(this.value)">
          <option value="">...</option>
          ${benchPlayers().map((x, i) => `<option value="${i}">${x}</option>`).join('')}
        </select>
      </div>`;
  }
  var label = gInFlight[n] ? t('sending') : t(savedMatch(n) ? 'overwriteMatch' : 'saveMatch', n);
  html += `<button class="wide" onclick="saveMatch()" ${canSaveMatch(n) ? '' : 'disabled'}>${label}</button>`;
  if (gMatch.drafts[n] && !gInFlight[n]) html += `<button class="wide" onclick="discardDraft()">${t('discardChanges')}</button>`;
  return html;
}

function pointsHtml() {
  var players = eveningPlayers();
  var {goals, assists} = pointsTotals();
  var stepper = (i, kind, n, locked) => `
    <span class="stepper">
      <button onclick="changePoints(${i}, '${kind}', -1)" ${locked ? 'disabled' : ''}>−</button><b>${n}</b><button onclick="changePoints(${i}, '${kind}', 1)" ${locked ? 'disabled' : ''}>+</button>
    </span>`;
  var row = (name, i) => {
    var locked = !!gMatch.locked[name], p = pointsOf(name);
    return `
      <li class="${locked ? 'locked' : ''}">
        <span class="name">${name}</span>${stepper(i, 'g', p.g, locked)}${stepper(i, 'a', p.a, locked)}
        <button class="lock" onclick="toggleLock(${i})">${locked ? '🔒' : '🔓'}</button>
      </li>`;
  };
  return `
    <ul id="pointsList">
      <li class="header"><span></span><span>${t('goals')}</span><span>${t('assists')}</span><span></span></li>
      ${players.map(row).join('')}
      <li class="total"><span>${t('total')}</span><span>${goals}</span><span>${assists}</span><span></span></li>
    </ul>
    <button class="wide" onclick="savePoints()" ${canSavePoints() ? '' : 'disabled'}>${gInFlight.points ? t('sending') : t(gMatch.pointsSaved ? 'overwritePoints' : 'savePoints')}</button>`;
}

function renderMatch() {
  var content = document.getElementById('matchContent');
  var dateInput = document.getElementById('matchDate');
  if (!gMatch) {
    dateInput.style.visibility = 'hidden';
    content.innerHTML = `<p>${t('createTeamsFirst')}</p>`;
    return;
  }
  dateInput.style.visibility = 'visible';
  dateInput.value = gMatch.date;
  var html = tabsHtml();
  html += gMatch.tab == 'points' ? pointsHtml() : matchHtml(gMatch.tab);
  html += matchStatusHtml();
  content.innerHTML = html;
}
