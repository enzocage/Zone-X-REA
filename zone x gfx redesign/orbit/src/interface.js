import { icon, populateIcons } from "./icons.js";
import { FORM, sectors, par } from "./sectors.js";

export const el = id => document.getElementById(id);
export const number = n => String(n).padStart(2,"0");
export function clock(seconds) {
  return number(Math.floor(seconds/60)) + ":" + number(Math.floor(seconds)%60);
}

function button(action, symbol, label, gold = false) {
  return `<button class="key${gold ? " gold" : ""}" data-action="${action}">${icon(symbol,19)}${label}</button>`;
}

function stars(count) {
  return [1,2,3].map(k => `<svg width="24" height="24" viewBox="0 0 24 24" fill="${k <= count ? "#ffcd42" : "#31435b"}" aria-hidden="true">
    <path d="m12 1 3.25 6.87L23 9l-5.5 5.32 1.31 7.68L12 18.39 5.19 22l1.31-7.68L1 9l7.75-1.13z"/></svg>`).join("");
}

export function ranking(run) {
  const best = par[run.mission.index];
  if (!best) return 0;
  if (run.moves.length <= best && !run.assisted) return 3;
  return run.moves.length <= Math.ceil(best * 1.3) ? 2 : 1;
}

export function status(run) {
  const { state, mission } = run;
  const custom = mission.index < 0;
  const {study}=mission;
  el("sector-index").textContent = custom ? "Studio" : study ?
    "Studie " + number(mission.index-FORM+1) : "Sektor " + number(mission.index + 1);
  document.body.classList.toggle("study",study);
  el("score-label").textContent=study?"Punkte":"Kerne";
  el("sector-total").textContent = custom ? "" : "/ " + number(study?sectors.length-FORM:FORM);
  el("sector-name").textContent = mission.title;
  el("total").textContent = " / " + mission.cores.length;
  el("cores").textContent = mission.cores.length - state.left;
  el("moves").textContent = run.moves.length;
  el("time").textContent = clock(run.elapsed);
  el("undo").disabled = !run.moves.length;
  el("hint").classList.toggle("active", Boolean(run.hint.length));
  const mode = state.load ? "cargo" : state.left ? "pickup" : "exit";
  el("task").textContent = study ? (run.won?"Studie gelöst.":state.left?"Färbe alle Punkte rot.":"Rolle durch den Ring.") :
    run.won ? "Sektor gesichert." : {
    pickup: "Sammle einen Energiekern.",
    cargo: "Bring den Kern zum freien Sockel.",
    exit: "Erreiche das Sprungportal.",
  }[mode];
  el("objective").dataset.mode = mode;
  const items = [];
  if (state.load) items.push(icon("gem",16) + "Kern an Bord");
  if (state.keys) items.push(icon("key",16) + "Karte × " + state.keys);
  if (state.mats) items.push("Matte × " + state.mats);
  if (state.spade) items.push("Bohrspitze");
  el("gear").hidden = !items.length;
  el("gear").innerHTML = items.map((s,i)=>'<span class="'+(!i && state.load?"cargo":"")+'">'+s+'</span>').join("");
}

function pause(game) {
  const settings = game.log.settings;
  const slider = (key,text) => `<label class="volume"><span>${text}</span>
    <input type="range" min="0" max="100" step="1" value="${settings[key]}" data-setting="${key}">
    <output>${settings[key]} %</output></label>`;
  return `
    <p id="briefing"></p>
    <nav class="dialog-buttons">
      ${button("resume","play","Weiterspielen",true)}
      ${button("sector","grid","Level wählen")}
      ${button("help","info","Steuerung")}
      ${button("restart","reset","Neustart")}
    </nav>
    <div class="setting-title"><span class="tag">Audio</span>
      <button data-action="sound" id="sound-menu"></button>
    </div>
    ${slider("music","Musik")}${slider("fx","Effekte")}
    <div class="setting-title"><span class="tag">Darstellung</span></div>
    <label class="row">Stil
      <select data-setting="look">
        <option value="form" ${settings.look==="form"?"selected":""}>Form</option>
        <option value="graphic" ${settings.look==="graphic"?"selected":""}>Abstrakt</option>
        <option value="orbital" ${settings.look==="orbital"?"selected":""}>Technisch</option>
      </select>
    </label>
    <label class="row">Grafik
      <select data-setting="quality">
        ${[["auto","Automatisch"],["high","Hohe Details"],["low","Sparmodus"]].map(([value,label]) =>
          `<option value="${value}" ${settings.quality===value?"selected":""}>${label}</option>`).join("")}
      </select>
    </label>
    <label class="row"><span id="escort-label">${settings.look==="form"?"Mobile anzeigen":"Begleitschiff anzeigen"}</span>
      <input type="checkbox" data-setting="escort" ${settings.escort?"checked":""}>
    </label>
    <label class="row">Bewegung reduzieren
      <input type="checkbox" data-setting="reduced" ${settings.reduced?"checked":""}>
    </label>`;
}

function sectorMenu(game) {
  const studies=game.mode==="studies";
  const items = sectors.map((level, index) => {
    if(studies!==(index>=FORM))return "";
    const record = game.log.records[index], current = game.run.mission.index === index;
    const saved = game.log.runs[index]?.moves?.length;
    const mark = record ? `<span aria-label="${record.stars} Sterne" class="stars">${stars(record.stars)}</span>`
      : saved ? "Fortsetzen" : "";
    return `<button data-index="${index}" class="level ${current ? "current" : ""}">
      <span class="badge">${number(index+1-(studies?FORM:0))}</span>
      <span><b>${level.name}</b>
      <small>${record ? "Bestleistung · "+Number(record.turns)+" Züge" : "Perfekt · "+par[index]+" Züge"}</small></span>
      <span class="mark">${mark}</span>
    </button>`;
  });
  return `<nav class="tabs" aria-label="Spielreihe">
      <button data-series="studies" aria-pressed="${studies}">Form · ${number(sectors.length-FORM)}</button>
      <button data-series="sector" aria-pressed="${!studies}">Orbit · ${FORM}</button>
    </nav>
    <p>${studies?"Färbe alle Punkte rot und erreiche den Ring. Jeder Besuch dreht die Farbe um.":"Liefere die Kerne einzeln ab und erreiche das Portal."} Dein Fortschritt wird pro Level gespeichert.</p>
    <div class="levels">${items.join("")}</div>
    <div class="setting-title"><span class="tag">Eigene Level</span></div>
    <div class="library">
      ${button("import","upload","JSON laden")}
      <select id="slots" aria-label="Lokaler Studio-Slot" hidden></select>
      ${document.documentElement.hasAttribute("data-offline") ? "" :
        '<a class="key" href="index.html?editor" target="_blank" rel="noopener">'+icon("expand",16)+'Level-Studio</a>'}
    </div>`;
}

function looks(game) {
  return `<p>Du kannst die Gestaltung jederzeit wechseln. Alle Züge bleiben erhalten.</p>
    <div class="look-options">${[
      ["form","Form","Kugel · Tusche · Papier"],
      ["graphic","Abstrakt","Kapsel · Planeten · Licht"],
      ["orbital","Technisch","Roboter · Metall · Sterne"],
    ].map(([id,name,desc])=>`<button class="level" data-look="${id}" aria-pressed="${game.log.settings.look===id}">
      <i class="swatch"></i><span><b>${name}</b><small>${desc}</small></span>${icon("check",18)}
    </button>`).join("")}</div>
    <nav class="review-links"><button class="link" data-action="sector">Level wählen</button>
    <button class="link" data-action="resume">Zurück zum Spiel</button></nav>`;
}

function help(game) {
  const custom = game.run.mission.index < 0;
  const study = game.run.mission.study;
  const intro = study?`
    <p>Färbe alle gelben Punkte rot und ziehe dann durch den offenen Ring. Tippe auf ein Feld, um den kürzesten Weg dorthin zu nehmen.</p>
    <div class="manual">
      <div>${icon("target")}<span><b>Farbwechsel</b> Jeder Besuch kehrt die Farbe um. Auf einem Punkt zu warten verändert ihn nicht.</span></div>
      <div>${icon("grid")}<span><b>Doppelpunkt</b> Zwei Striche markieren ein Paar. Betritt einen der beiden Punkte, um beide umzuschalten.</span></div>
      <div>${icon("cube")}<span><b>Ebenen</b> Doppelpfeile markieren den Aufzug. Ein Blitz wechselt die aktiven Brücken. Violette Spiralen versetzen dich auf die nächste Insel.</span></div>
      <div>${icon("wait")}<span><b>Takt</b> Die roten Ecken warnen vor der nächsten Position eines Hindernisses. Warte bei Bedarf einen Zug.</span></div>
    </div>`:`
    <p>Nimm einen gelben Kern auf, bring ihn zu einem freien türkisen Sockel und wiederhole das für alle Kerne. Dann öffnet sich das Sprungportal.</p>
    <div class="manual">
      <div>${icon("gem")}<span><b>Fracht</b> Du kannst einen Kern tragen. Ein Klick oder Tipp aufs Feld startet die kürzeste begehbare Route.</span></div>
      <div>${icon("wait")}<span><b>Takt</b> Aktive Laser sperren den nächsten Zug. Warte mit der Leertaste oder der Sanduhr. ${custom ?
      "Droiden bleiben wie im 2D-Test stehen. Bonusfelder sind passierbar." :
      "Rote Ecken markieren die nächste Drohnenposition."}</span></div>
      <div>${icon("key")}<span><b>Ausrüstung</b> Eine Karte öffnet eine Schleuse, eine Matte entschärft ein Feld. Die Bohrspitze bleibt erhalten. Violette Pads sind verbunden.</span></div>
      ${custom ? "" : '<div>'+icon("cube")+'<span><b>Decks</b> Gelbe Aufzüge wechseln die Höhe. Blitzschalter vertauschen die aktiven Brücken. Drei Sterne gibt es für die kürzeste Lösung ohne Hinweis.</span></div>'}
    </div>`;
  return `${intro}
    <div class="bindings">
      <span>Bewegen</span><strong>WASD · Pfeiltasten</strong>
      <span>Warten / Zurück</span><strong>Leertaste / Z</strong>
      <span>Hinweis / Neustart</span><strong>H / R</strong>
      <span>Drehen / Zentrieren</span><strong>Q E / C</strong>
      <span>Draufsicht / Zoom</span><strong>T / + −</strong>
      <span>Level / Design</span><strong>L / V</strong>
      <span>${game.view.forge.form?"Galerie":"Hangar"} / Hilfe</span><strong>G / I</strong>
      <span>Ton / Vollbild / Pause</span><strong>M / F / Esc</strong>
    </div>
    <p><b>Kamera</b> Ziehen dreht, Mausrad oder zwei Finger zoomen. Mit rechts oder zwei Fingern ziehen verschiebt die Ansicht. Die Draufsicht zeigt die nächsten Wege der Drohnen und die Richtung der Warp-Verbindungen.</p>
    <p><b>Gamepad</b> Stick oder Steuerkreuz bewegen. A wartet, B nimmt den Zug zurück, X hilft. Die Schultertasten drehen die Kamera.</p>
    ${button("resume","play","Weiterspielen",true)}`;
}

function complete(game) {
  const { run } = game;
  const index = run.mission.index;
  const study = run.mission.study;
  const next = index >= 0 && index < (study ? sectors.length : FORM) - 1;
  return `
    ${index < 0 ? "" : '<div class="award stars">'+stars(ranking(run))+'</div>'}
    <p id="cleared"></p>
    <div class="results">
      <div><small class="tag">${study?"Punkte":"Kerne"}</small><b>${run.mission.cores.length}</b></div>
      <div><small class="tag">Züge</small><b>${run.moves.length}</b></div>
      <div><small class="tag">Zeit</small><b>${clock(run.elapsed)}</b></div>
    </div>
    ${index < 0 ? "" : '<p>Für drei Sterne brauchst du '+par[index]+' Züge ohne Hinweis.</p>'}
    <div class="dialog-buttons">
      ${next ? button("next","arrow",study?"Nächste Studie":"Nächster Sektor",true) : button("sector","grid","Level wählen",true)}
      ${button("retry","reset","Noch einmal")}
    </div>
    <nav class="review-links">
      <button class="link" data-action="replay">Wiederholung</button>
      ${next ? '<button class="link" data-action="sector">Level wählen</button>' : ""}
    </nav>`;
}

export function soundIcon(settings) {
  const sound = el("sound");
  sound.innerHTML = icon(settings.mute ? "muted" : "sound");
  sound.setAttribute("aria-label",settings.mute ? "Ton einschalten" : "Ton ausschalten");
  if (el("sound-menu")) el("sound-menu").innerHTML = sound.innerHTML + (settings.mute ? "Ton an" : "Stumm");
}

export function modal(game, mode) {
  const dialog = game.dialog;
  const {run} = game;
  const [label,body] = {
    pause: ["Pause",pause],
    sector: ["Level wählen",sectorMenu], studies:["Level wählen",sectorMenu], looks:["Design wählen",looks],
    help: ["So spielst du",help],
    win: [run.mission.study ? run.mission.index===sectors.length-1 ? "Formvollendet" : "Studie gelöst" : run.mission.index === FORM - 1 ? "Sprung geglückt" : "Sektor gesichert",complete],
    restart: ["Neu starten?",() => `<p>Die laufende Runde beginnt von vorn. Deine Bestleistung bleibt gespeichert.</p>
      <div class="dialog-buttons">${button("retry","reset","Neu starten",true)}${button("resume","close","Abbrechen")}</div>`],
  }[mode];
  dialog.className = mode==="studies"?"sector":mode;
  const close = mode === "win" ? "" :
    `<button class="close" data-action="resume" aria-label="Schließen">${icon("close")}</button>`;
  dialog.innerHTML = `${close}<div class="eyebrow"><i class="bars"></i> Zone X · ${game.view.forge.form?"Form":"Orbit"}</div>
    <h2 id="modal-title">${label}</h2>${body(game)}<div id="modal-note" role="status"></div>`;
  dialog.setAttribute("aria-labelledby","modal-title");
  if (el("briefing")) el("briefing").textContent = run.mission.title + " · " + run.mission.intro;
  if (el("cleared")) el("cleared").textContent = run.mission.title + " abgeschlossen.";
  const slots = el("slots");
  if (slots) {
    slots.add(new Option("Studio-Slot wählen",""));
    game.slots().forEach((z,i) => {
      if (!z) return;
      slots.add(new Option(`Slot ${i+1} · ${z.title}`, i));
      slots.hidden = false;
    });
  }
  soundIcon(game.log.settings);
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  (dialog.querySelector(".current,button.gold,[data-look][aria-pressed=true]") || dialog.querySelector("button"))?.focus({preventScroll:true});
  if (dialog.className==="sector" && dialog.querySelector(".current"))
    dialog.querySelector(".current").scrollIntoView({block:"nearest"});
}
