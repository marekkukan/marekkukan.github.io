const NUMBER_OF_GAMES_TO_QUALIFY = 6;
g = {}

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
  document.getElementById("teamsTable").innerHTML = `
    <tr><th style="width: 50%;">bieli</th><th style="width: 50%;">cierni</th></tr>
    <tr><td>&nbsp;</td><td>&nbsp;</td></tr>
    ${[...Array(5).keys()].map(i => `<tr><td>${team1[i].name}</td><td>${team2[i].name}</td></tr>`).join('')}
    <tr><td>&nbsp;</td><td>&nbsp;</td></tr>
    <tr><td colspan="2">priemer timu (zapasove, kanadske body)</td></tr>
    <tr><td>(${p1sum(team1).toFixed(2)}, ${p2sum(team1).toFixed(2)})</td><td>(${p1sum(team2).toFixed(2)}, ${p2sum(team2).toFixed(2)})</td></tr>
    <tr><td>&nbsp;</td><td>&nbsp;</td></tr>
    <tr><td>${score.toFixed(1)}</td><td style="text-align: right;">${g['resultsIndex'] + 1}/${g['results'].length}</td></tr>
  `
  document.getElementById('teamsDiv').style.display = 'block';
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
    xaxis: {autorange: autorange, range: [0, 2], title: "priemerne zapasove body"},
    yaxis: {autorange: autorange, range: [0, 4], title: "priemerne kanadske body"},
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
  flushMatchQueue();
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
const MAX_GOALS = 15;
const SIDES = ['plachty', 'rebriny'];
const TEAMS = ['white', 'black'];

// rozpracovany vecer: {date, no, white, black, whiteSide, goals, selected, done, saved}
var gMatch = JSON.parse(localStorage.getItem('match') || 'null');
// zapasy, ktore este nie su zapisane v tabulke
var gMatchQueue = JSON.parse(localStorage.getItem('matchQueue') || '[]');
var gMatchStatus = '';
var gMatchSending = false;
var gUnlockTaps = [];

var otherSide = side => side == SIDES[0] ? SIDES[1] : SIDES[0];
var sameMatch = (a, b) => a.datum == b.datum && a.zapas == b.zapas;

function today() {
  var d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function storeMatch() {
  localStorage.setItem('match', JSON.stringify(gMatch));
  localStorage.setItem('matchQueue', JSON.stringify(gMatchQueue));
}

// zobere rozdelenie, ktore je prave vypisane; ak sa dnes uz nejaky zapas ulozil, pokracuje sa v rozpracovanom vecere
// (aj po reloade appky, ked uz ziadne rozdelenie vypisane nie je)
function startMatch() {
  var teamsShown = document.getElementById('teamsDiv').style.display == 'block' && g.currentTeams;
  var tonight = gMatch && gMatch.date == today();
  if (tonight && (gMatch.saved.length > 0 || !teamsShown)) return openMatch();
  if (!teamsShown) return alert('najprv vytvor timy');
  var [white, black] = g.currentTeams.map(team => team.map(x => x.name));
  gMatch = {date: today(), saved: [], white: white, black: black};
  nextMatch();
  storeMatch();
  openMatch();
}

// predvyplni dalsi zapas: v prvom su bieli na rebrinach, potom rovnake timy a vymenene strany
function nextMatch() {
  var last = gMatch.saved[gMatch.saved.length - 1];
  gMatch.no = last ? last.zapas + 1 : 1;
  gMatch.whiteSide = last ? otherSide(last.bieli_strana) : 'rebriny';
  gMatch.goals = [null, null];
  gMatch.selected = null;
  gMatch.done = gMatch.no > 2;
}

var matchesUnlocked = () => !!localStorage.getItem('matchKey');

function showMatchFeatures() {
  var unlocked = matchesUnlocked();
  document.getElementById('matchMenuButton').innerHTML = unlocked ? 'zapis<br>zapasy' : '';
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
  var key = prompt('heslo:');
  if (!key) return;
  var result;
  try {
    result = await postToSheet({key: key});
  } catch (e) {
    return alert('nepodarilo sa overit heslo, skus znova');
  }
  if (result.error == 'bad key') return alert('zle heslo');
  localStorage.setItem('matchKey', key);
  debug('zapasy: odomknute');
  showMatchFeatures();
  flushMatchQueue();
}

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
    gMatch.date = date;
    gMatch.saved = [];
    nextMatch();
  });
}

function setSide(t, side) {
  updateMatch(() => gMatch.whiteSide = t == 0 ? side : otherSide(side));
}

function setGoals(t, n) {
  updateMatch(() => gMatch.goals[t] = n);
}

// tuknutie na hraca ho oznaci, tuknutie na hraca z druheho timu ich vymeni
function tapPlayer(t, i) {
  updateMatch(() => {
    var s = gMatch.selected;
    if (!s || s.t == t) {
      gMatch.selected = s && s.i == i ? null : {t: t, i: i};
    } else {
      var a = gMatch[TEAMS[s.t]], b = gMatch[TEAMS[t]];
      [a[s.i], b[i]] = [b[i], a[s.i]];
      gMatch.selected = null;
    }
  });
}

function benchPlayers() {
  if (typeof gPlayers === 'undefined') return [];
  return gPlayers.map(x => x.name).filter(x => !gMatch.white.includes(x) && !gMatch.black.includes(x));
}

function replacePlayer(benchIndex) {
  var name = benchPlayers()[benchIndex];
  if (name === undefined || !gMatch.selected) return;
  updateMatch(() => {
    gMatch[TEAMS[gMatch.selected.t]][gMatch.selected.i] = name;
    gMatch.selected = null;
  });
}

function editMatch(i) {
  updateMatch(() => {
    var m = gMatch.saved[i];
    gMatch.no = m.zapas;
    gMatch.white = [...m.bieli];
    gMatch.black = [...m.cierni];
    gMatch.whiteSide = m.bieli_strana;
    gMatch.goals = [m.goly_bieli, m.goly_cierni];
    gMatch.selected = null;
    gMatch.done = false;
  });
}

function addMatch() {
  updateMatch(() => gMatch.done = false);
}

function isMatchComplete() {
  return gMatch.whiteSide !== null && gMatch.goals[0] !== null && gMatch.goals[1] !== null;
}

function saveMatch() {
  if (!isMatchComplete()) return;
  var m = {
    datum: gMatch.date,
    zapas: gMatch.no,
    bieli_strana: gMatch.whiteSide,
    goly_bieli: gMatch.goals[0],
    goly_cierni: gMatch.goals[1],
    bieli: [...gMatch.white],
    cierni: [...gMatch.black],
  };
  updateMatch(() => {
    gMatch.saved = gMatch.saved.filter(x => x.zapas != m.zapas).concat([m]).sort((a, b) => a.zapas - b.zapas);
    gMatchQueue = gMatchQueue.filter(x => !sameMatch(x, m)).concat([m]);
    // po oprave starsieho zapasu pokracuj so zostavami z posledneho
    var last = gMatch.saved[gMatch.saved.length - 1];
    gMatch.white = [...last.bieli];
    gMatch.black = [...last.cierni];
    nextMatch();
  });
  flushMatchQueue();
}

function setMatchStatus(s) {
  debug(`zapasy: ${s}`);
  gMatchStatus = s;
  renderMatch();
}

// posle nezapisane zapasy do tabulky; co sa nepodari, ostava v gMatchQueue na neskor
async function flushMatchQueue() {
  if (gMatchSending || gMatchQueue.length == 0 || !matchesUnlocked()) return;
  gMatchSending = true;
  setMatchStatus('odosielam...');
  var status = '';
  while (gMatchQueue.length > 0) {
    var m = gMatchQueue[0];
    var result;
    try {
      result = await postToSheet({key: localStorage.getItem('matchKey'), ...m});
    } catch (e) {
      status = 'nepodarilo sa odoslat, skusim znova neskor';
      break;
    }
    if (result.ok) {
      gMatchQueue = gMatchQueue.filter(x => x !== m);
      storeMatch();
    } else if (result.error == 'bad key') {
      // heslo sa medzicasom zmenilo: zapisovanie sa zamkne, neodoslane zapasy ostanu v telefone
      localStorage.removeItem('matchKey');
      showMatchFeatures();
      status = 'heslo uz neplati, zadaj nove';
      break;
    } else {
      status = `chyba: ${result.error}`;
      break;
    }
  }
  gMatchSending = false;
  setMatchStatus(status);
}

window.addEventListener('online', flushMatchQueue);

function teamCardHtml(t) {
  var side = gMatch.whiteSide === null ? null : (t == 0 ? gMatch.whiteSide : otherSide(gMatch.whiteSide));
  var s = gMatch.selected;
  return `
    <div class="teamCard ${TEAMS[t]}">
      <h3>${t == 0 ? 'bieli' : 'cierni'}</h3>
      <div class="sideButtons">
        ${SIDES.map(x => `<button class="${x == side ? 'selected' : ''}" onclick="setSide(${t}, '${x}')">${x}</button>`).join('')}
      </div>
      <ul>
        ${gMatch[TEAMS[t]].map((name, i) => `<li class="${s && s.t == t && s.i == i ? 'selected' : ''}" onclick="tapPlayer(${t}, ${i})">${name}</li>`).join('')}
      </ul>
      <div class="scoreGrid">
        ${[...Array(MAX_GOALS + 1).keys()].map(n => `<button class="${gMatch.goals[t] === n ? 'selected' : ''}" onclick="setGoals(${t}, ${n})">${n}</button>`).join('')}
      </div>
    </div>`;
}

function renderMatch() {
  var content = document.getElementById('matchContent');
  var dateInput = document.getElementById('matchDate');
  var title = document.getElementById('matchTitle');
  if (!gMatch) {
    dateInput.style.visibility = 'hidden';
    title.innerText = '';
    content.innerHTML = '<p>najprv vytvor timy</p>';
    return;
  }
  dateInput.style.visibility = 'visible';
  dateInput.value = gMatch.date;
  title.innerText = gMatch.done ? '' : `zapas ${gMatch.no}`;
  var html = '';
  if (gMatch.saved.length > 0) {
    html += `<ul id="savedMatches">${gMatch.saved.map((m, i) => `
      <li onclick="editMatch(${i})">
        ${gMatchQueue.some(x => sameMatch(x, m)) ? '⏳' : '✓'}
        zapas ${m.zapas}: bieli ${m.goly_bieli}:${m.goly_cierni} cierni (bieli ${m.bieli_strana})
      </li>`).join('')}</ul>`;
  }
  if (gMatch.done) {
    html += `<button class="wide" onclick="addMatch()">+ zapas ${gMatch.no}</button>`;
  } else {
    html += `<div id="matchTeams">${teamCardHtml(0)}${teamCardHtml(1)}</div>`;
    if (gMatch.selected) {
      var name = gMatch[TEAMS[gMatch.selected.t]][gMatch.selected.i];
      html += `
        <div id="replaceDiv">
          ${name}: tukni na hraca z druheho timu (vymena), alebo nahrad za
          <select onchange="replacePlayer(this.value)">
            <option value="">...</option>
            ${benchPlayers().map((x, i) => `<option value="${i}">${x}</option>`).join('')}
          </select>
        </div>`;
    }
    var overwrite = gMatch.saved.some(x => x.zapas == gMatch.no);
    html += `<button class="wide" onclick="saveMatch()" ${isMatchComplete() ? '' : 'disabled'}>${overwrite ? 'prepisat' : 'ulozit'} zapas ${gMatch.no}</button>`;
  }
  if (gMatchStatus || gMatchQueue.length > 0) {
    html += `<p id="matchStatus" onclick="flushMatchQueue()">${gMatchStatus}${gMatchQueue.length > 0 && !gMatchSending ? ` (neodoslane: ${gMatchQueue.length}${matchesUnlocked() ? ', tukni pre odoslanie' : ''})` : ''}</p>`;
  }
  content.innerHTML = html;
}
