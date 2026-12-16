// 1 glifo (= 1 libro disegnato) rappresenta GLIFO_VALE libri del database
let GLIFO_VALE = 50;

let totaleLibri = 0;

// CATEGORIE BAN
// A sx il valore di "reason_categories" del CSV e a dx il nome che viene sul sito
let reasoncategories = {
  drug_or_alcohol_content: "DRUG OR ALCOHOL",
  language_profanity:      "LANGUAGE PROFANITY",
  legal_compliance:        "LEGAL COMPLIANCE",
  lgbtq_themes:            "LGBTQ+ THEMES",
  political_content:       "POLITICAL CONTENT",
  racial_themes:           "RACIAL THEMES",
  religious_objection:     "RELIGIOUS OBJECTIONS",
  sexual_content:          "SEXUAL CONTENT",
  violence:                "VIOLENCE",
  unspecified:             "UNSPECIFIED"
};

//elenco delle chiavi di reasoncategories
let reasonKeys = ["drug_or_alcohol_content", "language_profanity", "legal_compliance", "lgbtq_themes", "political_content", "racial_themes", "religious_objection", "sexual_content", "violence", "unspecified"
];


// STATI
let state_names = {
  AL: "ALABAMA", AK: "ALASKA", AZ: "ARIZONA", AR: "ARKANSAS", CA: "CALIFORNIA",
  CO: "COLORADO", CT: "CONNECTICUT", DE: "DELAWARE", FL: "FLORIDA", GA: "GEORGIA",
  HI: "HAWAII", ID: "IDAHO", IL: "ILLINOIS", IN: "INDIANA", IA: "IOWA",
  KS: "KANSAS", KY: "KENTUCKY", LA: "LOUISIANA", ME: "MAINE", MD: "MARYLAND",
  MA: "MASSACHUSETTS", MI: "MICHIGAN", MN: "MINNESOTA", MS: "MISSISSIPPI", MO: "MISSOURI",
  MT: "MONTANA", NE: "NEBRASKA", NV: "NEVADA", NH: "NEW HAMPSHIRE", NJ: "NEW JERSEY",
  NM: "NEW MEXICO", NY: "NEW YORK", NC: "NORTH CAROLINA", ND: "NORTH DAKOTA", OH: "OHIO",
  OK: "OKLAHOMA", OR: "OREGON", PA: "PENNSYLVANIA", RI: "RHODE ISLAND", SC: "SOUTH CAROLINA",
  SD: "SOUTH DAKOTA", TN: "TENNESSEE", TX: "TEXAS", UT: "UTAH", VT: "VERMONT",
  VA: "VIRGINIA", WA: "WASHINGTON", WV: "WEST VIRGINIA", WI: "WISCONSIN", WY: "WYOMING"
};

let counts = {}; // Quanti libri ha ogni motivazione

// elementi stile messi in style.css che veongono poi letti da loadStyle
let margin, bookGap, shelfHeight;
let fontFamily;

// COLORI SITO
let header = "#1b1a14";
let sfondo = "#1b1a14";
let coloreHover = "#212120";
let lineColor = "#5d5b56";

//dimensioni testi
let textHeader = 22;
let textBody = 14;
let textAnnotations = 12;

//dichiarazione
let headerHeight = 100;
let timeline = 170;
let hoveredId = null;
let maxGlifi2026 = 1;

//stato della pagina
let rows = [];                  //una voce per ogni riga valida del CSV {id, reasons, state}
let shelves = [];               //gli scaffali da disegnare {key, label, count}
const VISIBLE_SHELVES = 10;     //altezza di uno scaffale è sempre altezza libreria / 10
let labelZone = null;           //spazio a destra per i nomi
let menuButtons = [];           // [{ label, x, y, w, h }]
let backButton = { x: 0, y: 0, w: 0, h: 0 };

//LINEA DEL TEMPO 
let annoInizio = 2000;
let annoFine = 2026;
let annoSelezionato = 2026; //all'apertura si vedono tutti i libri
let ruota = 2026;           //anno che sta davanti all'anello in questo momento (con la virgola durante l'animazione)

let passo = 0.30;           //distanza tra un anno e l'altro sul cerchio (in radianti): più è grande, più sono distanti
let scrollAccumulo = 0;     //serve per scorrere 

//cerchio e anello aggiornati ogni frame da drawTimeline
let tlCx, tlCy, tlR; //tl = timeline
let xAnello;

//RICERCA
let barraRicerca;        //la casella dove si scrive (creata con createInput)
let risultati = [];      //i libri trovati, da mostrare sotto la barra
let rigaRisultatoH = 26; //altezza di una riga dei risultati


async function setup() {
  loadStyle();
  //font
  //roboto
  await document.fonts.load("12px 'Roboto Mono'");
  await document.fonts.load("700 30px 'Roboto Mono'"); //grassetto

  let data = await loadTable("assets/banned_index.csv", ",", "header");

  for (let row = 0; row < data.getRowCount(); row++) {
    // solo US
    if (data.getString(row, "country").trim() !== "US") continue; //trim toglie gli spazi superflui

    // solo dal 2000 al 2026
    let year = parseInt((data.getString(row, "date_reported") || "").substring(0, 4)); //.substring prende i primi quattro caratteri (anno) e parsInt lo trasforma in numero
    if (isNaN(year) || year < 2000 || year > 2026) continue; //se non è un numero o è fuori dal range, salta la riga

    // motivazioni (anche vuote). Si ottiene una lista: ["sexual_content", "lgbtq_themes"]
    let testoReasons = data.getString(row, "reason_categories") || "";
    let pezzi = testoReasons.split(";");  //spezza il testo ogni volta che trova un ;
    let reasons = []; //nuovo array con motivazioni pulite
    for (let i = 0; i < pezzi.length; i++) {
      let pezzo = pezzi[i].trim(); //toglie gli spazi all'inizio e alla fine
      if (pezzo !== "") {
        reasons.push(pezzo); //scarta i pezzi vuoti e aggiunge gli altri a reasons
      }
    }

    //se un libro non ha motivazioni, metto "unspecified",così compare nella libreria --> da decidere
    /*if (reasons.length === 0) {
      reasons.push("unspecified");
    }*/

    //oggetto pulito per riga con id, motivazione, stato e anno
    rows.push({
      id: data.getString(row, "book_id"),
      title: (data.getString(row, "book_title") || "").trim(), //titolo del libro, serve alla ricerca
      reasons: reasons,
      state: (data.getString(row, "state_or_province") || "").trim(),
      year: year //serve alla linea del tempo
    });
  }

  //quando la pagina si apre: guarda se nell'indirizzo c'è un anno e, se c'è, fa partire la linea del tempo da quell'anno
  const params = getURLParams();
  let annoUrl = parseInt(decodeURIComponent(params['anno'] || '2026')); //se non c'è anno nell'URL, prende 2026
  if (!isNaN(annoUrl)) {//legge se l'anno è un numero valido
    annoSelezionato = constrain(annoUrl, annoInizio, annoFine); //Mette l'anno letto dentro annoSelezionato
    ruota = annoSelezionato; //la rotella parte già sull'anno selezionato
  }

  buildScaffali();

  //salva il massimo dei glifi del 2026 una sola volta per il disegno del glifo, così non cambia quando si cambia anno
  let annoAttuale = annoSelezionato;
  annoSelezionato = annoFine;
  buildLibreriaMotivazioni(); //calcola i conteggi per il 2026
  for (let i = 0; i < reasonKeys.length; i++) { //per ogni motivazione, calcola quanti glifi ci sono nel 2026 e salva il massimo
    let glifi = ceil((counts[reasonKeys[i]] || 0) / GLIFO_VALE); //numero glifi per questa motivazione nel 2026
    if (glifi > maxGlifi2026) {
      maxGlifi2026 = glifi;
    }
  }
  annoSelezionato = annoAttuale;
  buildLibreriaMotivazioni(); //ricalcola i conteggi per l'anno selezionato

  createCanvas(windowWidth, windowHeight);
  textFont(fontFamily);
  
  //barra di ricerca 
  barraRicerca = createInput("");                          //crea la casella vuota
  barraRicerca.attribute("placeholder", " Find any book"); //scritta che si vede quando è vuota
  barraRicerca.class("ricerca");                           //lo stile è in style.css
  barraRicerca.input(cercaLibri);                          //a ogni lettera scritta parte cercaLibri
  posizionaRicerca();                                      //la mette sopra la barra disegnata
}

function draw() {
  drawingContext.wordSpacing = "-3px"; //parole più vicine in tutte le scritte del canvas
  background(sfondo);
  noStroke();
  textAlign(LEFT, BOTTOM);

  hoveredId = null; //azzera l'hover

  drawIntestazione();
  drawLibreriaMotivazioni();
  drawTimeline(); 

  drawRisultati(); //lista dei risultati della ricerca, per ultima così sta sopra gli scaffali

  //compare la mano quando puoi cliccare (scaffale, menu o risultato della ricerca)
  if (hoveredId !== null || voceMenuSottoMouse() !== null || risultatoSottoMouse() !== null || sopraBottone(backButton)) {
    cursor(HAND);
  } else {
    cursor(ARROW);
  }
}

//serve a ridimensionare il canvas quando si ridimensiona la finestra del browser
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  posizionaRicerca(); //la casella segue la barra disegnata quando cambia la finestra
}

function drawIntestazione() {
  let headerHeight = 100;
  let midY = margin+10;

  push();
  // BARRA SUPERIORE
  noStroke();
  fill(header);
  rect(0, 0, width, headerHeight);

  fill(255);

  //TITOLO E SOTTOTITOLO
  push();
  textAlign(LEFT, BASELINE);
  textSize(textHeader);
  textStyle(BOLD);
  text("FORBIDDEN PAGES", margin, midY + 8);
  let titleW = textWidth("FORBIDDEN PAGES");
  pop();

  textStyle(NORMAL);
  textSize(textBody);
  text("USA banned index archive", margin + titleW + 14, midY + 8);

  //BARRA DI RICERCA
  let searchX = width * 0.34;
  let searchW = width * 0.33;
  let searchH = 28;
  fill(sfondo);
  stroke(lineColor);
  rect(searchX, midY - searchH / 2, searchW, searchH, 8);


  //LENTE D'INGRANDIMENTO
  noFill();
  stroke(lineColor);
  strokeWeight(1.3);
  let cx = searchX + searchW - 18;
  let cy = midY - 1;
  circle(cx, cy, 9);
  line(cx + 3.5, cy + 3.5, cx + 7, cy + 7);

  //MENU A DESTRA
  noStroke();
  fill(255);
  textStyle(BOLD);
  textSize(textBody);
  textAlign(LEFT, CENTER);
  menuButtons = [];
  let navItems = ["HOME", "TEAM", "METHODOLOGY"];
  let itemx = width - margin;
  let menuH = 24;
  for (let i = navItems.length - 1; i >= 0; i--) {
    let w = textWidth(navItems[i]);
    itemx -= w;
    menuButtons.push({
      label: navItems[i],
      x: itemx,
      y: midY - menuH / 2,
      w: w,
      h: menuH
    });
    text(navItems[i], itemx, midY);
    itemx -= 45;
  }

  //icone a dx (da sx verso dx)
  /*let diam = 30;
  let spazio = 50;
  let cerx = width - margin - diam / 2;

  stroke(255);
  //methodology
  fill(header);
  circle(cerx, midY, diam);
  fill(255);
  rect(cerx-1, midY, 2, 9, 2);
  circle(cerx, midY - 5, 2);

  //team
  fill(header);
  circle(cerx - spazio, midY, diam);
  circle(cerx - spazio, midY-3, diam/4);
  circle(cerx - spazio -7, midY-1, diam/6);
  circle(cerx - spazio +7, midY-1, diam/6);
  arc(cerx - spazio -7, midY+5, diam/5, diam/5, PI, -PI/4, OPEN);
  arc(cerx - spazio +7, midY+5, diam/5, diam/5, -3*PI/4, 0, OPEN);
  arc(cerx - spazio, midY+7, diam/3 +1, diam/3 +3, PI, 0, OPEN);

  //home
  fill(header);
  circle(cerx - 2*spazio, midY, diam);
  line(cerx - 2*spazio - 5, midY+5, cerx - 2*spazio - 5, midY-3);
  line(cerx - 2*spazio + 5, midY+5, cerx - 2*spazio + 5, midY-3);

  line(cerx - 2*spazio -2, midY+5, cerx - 2*spazio -2, midY);
  line(cerx - 2*spazio + 2, midY+5, cerx - 2*spazio + 2, midY);

  line(cerx - 2*spazio - 5, midY+5, cerx - 2*spazio - 2, midY+5);
  line(cerx - 2*spazio + 2, midY+5, cerx - 2*spazio + 5, midY+5);
  line(cerx - 2*spazio - 2, midY, cerx - 2*spazio + 2, midY);

  line(cerx - 2*spazio - 5, midY-3, cerx - 2*spazio , midY-7);
  line(cerx - 2*spazio + 5, midY-3, cerx - 2*spazio , midY-7);*/


  // BARRA INFERIORE
  //linee sopra e sotto la barra
  stroke(lineColor);
  strokeWeight(1);
  line(0, headerHeight/2+5, width, headerHeight/2+5);
  line(0, headerHeight, width, headerHeight);

  //torna indietro
  noFill();
  rect(margin, midY+36, 28, 24, 8);
  fill(255);
  noStroke();
  triangle (margin+9, midY+48, margin+17, midY+44, margin+17, midY+52);

  backButton = { x: margin, y: midY + 36, w: 28, h: 24 };

  hoverIndietro = mouseX > margin && mouseX < margin+28 &&
    mouseY > midY+36 && mouseY < midY+36+24;


  //descrizione a sinistra
  noStroke();
  fill(255);
  textStyle(NORMAL);
  textSize(textAnnotations);
  textAlign(LEFT, CENTER);
  text("Click on an individual shelf to see the actual numbers.", margin+48, midY+48);

  textStyle(BOLD);
  textSize(textAnnotations);
  textAlign(RIGHT, CENTER);
  text(totaleLibri + " BANNED BOOKS", width-margin, midY+48);

  pop();
}

function buildScaffali(){
  labelZone = null;
  history.replaceState(null, "", "?anno=" + annoSelezionato); //cambia l'URL con l'anno scelto, senza ricaricare la pagina
}


//LIBRERIA VISIONE D'INSIEME per motivazione di censura
function buildLibreriaMotivazioni(){
  //per ogni libro, con book_id, segno quali motivazioni ha avuto
  let bookReasonsById = {};
  let bookIds = []; //elenco dei book_id incontrati

  for (let i = 0; i < rows.length; i++) {
    let r = rows[i];
    if (r.year > annoSelezionato) continue; // compaiono solo i libri fino all'anno scelto (continue= salta al prossimo giro)
    if (r.reasons.length === 0) continue; //i libri senza motivazione non contano

    if (bookReasonsById[r.id] === undefined) { //cerca la scheda di questo libro ma se il libro non c'è ancora(undefined), lo creo. Se esiste già, questo blocco viene saltato e si usa la scheda che c'è
      bookReasonsById[r.id] = {};
      bookIds.push(r.id);
    } // così ogni libro ha una sola scheda anche se compare su più righe.
    for (let k = 0; k < r.reasons.length; k++) {
      bookReasonsById[r.id][r.reasons[k]] = true; //segno la motivazione, se c'era già resta true e non cambia niente. Così ogni motivazione si conta una volta sola per libro, anche se è stato censurato più volte per lo stesso motivo.
    }
  }

  //totale dei lirbi presi in considerazione (quelli con almeno una motivazione e fino all'anno selezionato)
  totaleLibri = bookIds.length;

  //Un libro conta una volta per ogni sua motivazione
  //"unspecified" conta solo se è l'unica motivazione del libro
  counts = {};
  for (let i = 0; i < bookIds.length; i++) {
    let bookReasons = bookReasonsById[bookIds[i]];

    //numero delle motivazioni di censura per libro
    let nMot = 0;
    for (let k = 0; k < reasonKeys.length; k++) {
      if (bookReasons[reasonKeys[k]] === true) {
        nMot = nMot + 1;
      }
    }
    if (nMot > 1) {
      bookReasons["unspecified"] = false; //ha altre motivazioni: unspecified non conta
    }

    // aumento il contatore di ogni motivazione rimasta
    for (let k = 0; k < reasonKeys.length; k++) {
      let reason = reasonKeys[k];
      if (bookReasons[reason] === true) {
        counts[reason] = (counts[reason] || 0) + 1;
      }
    }
  }

  shelves = [];
  for (let k = 0; k < reasonKeys.length; k++) {
    let key = reasonKeys[k];
    shelves.push({
      key: key,
      label: reasoncategories[key],
      count: counts[key] || 0
    });
  }
}

function drawLibreriaMotivazioni() {
  buildLibreriaMotivazioni();

  let n = reasonKeys.length; //numero categorie

  //area di tutta libreria
  let libTop = headerHeight + margin + shelfHeight;
  let libBottom = height - margin;
  let libHeight = libBottom - libTop;

  //ogni scaffale = spazio vuoto sopra + libri + tavola
  let shelfStep = libHeight/n;
  let spazioVuoto = shelfStep * 0.25; //spazio vuoto sopra i libri
  let bookHeight = shelfStep - shelfHeight - spazioVuoto;

  let spazioCategoria = textWidth("RELIGIOUS OBJECTIONS") + 10; //spazio a destra per il nome della motivazione
  let spazioOrizzontale = (width - margin * 2 - timeline - shelfHeight * 2 - spazioCategoria); //spazio vuoto per scaffale

  let shelfX = margin + shelfHeight; //dove iniziano gli scaffali
  let shelfRight = width - margin - timeline;  //bordo destro della libreria

  push();

  //bordi della libreria
  stroke(lineColor);
  fill(header);
  rect(margin, headerHeight + margin, shelfHeight, libHeight + shelfHeight);
  rect(shelfRight - shelfHeight, headerHeight + margin, shelfHeight, libHeight + shelfHeight);
  rect(shelfX, headerHeight + margin, shelfRight - shelfHeight - shelfX, shelfHeight);

  //calcolo larghezza libri scalata sullo spazio attuale, ma fissa sul picco del 2026
  let bookWidth = max(1, (spazioOrizzontale / maxGlifi2026) - 3);

  for (let i = 0; i < n; i++) {
    let key = shelves[i].key;
    let rowTop = libTop + i * shelfStep;
    let shelfY = rowTop + shelfStep - shelfHeight; //la tavola sta in fondo alla riga
    let bookY = shelfY - bookHeight - 2; //i libri poggiano sulla tavola

    let hover =
      mouseX > shelfX && mouseX < shelfRight &&
      mouseY > rowTop && mouseY < rowTop + shelfStep;

    if (hover) {
      noStroke();
      fill(coloreHover);
      rect(shelfX, rowTop, shelfRight - shelfX - shelfHeight, shelfStep);
      hoveredId = key;
    }

    //tavola
    stroke(lineColor);
    fill(header);
    rect(shelfX, shelfY, shelfRight - shelfHeight - shelfX, shelfHeight);

    // nome della motivazione
    push();
    noStroke();
    fill(255);
    textSize(textBody);
    textAlign(RIGHT, BASELINE);
    text(reasoncategories[key], shelfRight - shelfHeight - 10, shelfY);
    pop();

    let libriScaffale = ceil((counts[key] || 0) / GLIFO_VALE);

    // libri
    fill("#ccb9d2");
    for (let g = 0; g < libriScaffale; g++) {
      //libro
      noStroke();
      fill("#ccb9d2");
      rect(shelfX + 5 + g * (bookWidth + bookGap), bookY, bookWidth, bookHeight, 2); //Quanti libri disegnare. Un glifo vale 50 quindi conta il numero di libri diviso 50 e arrotondato per eccesso. Se ci sono 0 libri, ceil(0) = 0 quindi non disegna nulla. Se ci sono 1-50 libri, ceil(1/50) = 1 quindi disegna un libro
      //etichette
      fill(sfondo);
      rect(shelfX + 5 + g * (bookWidth + bookGap)+1, bookY+5, bookWidth-2, 3);
      rect(shelfX + 5 + g * (bookWidth + bookGap), bookY+28, bookWidth, 8);
    }
  }
  pop();

  //legenda
  let primoBookY = (libTop + shelfStep - shelfHeight) - bookHeight - 2;

  push();
  //scaffale
  noFill();
  stroke(header);
  strokeWeight(shelfHeight);
  rect(width - timeline, headerHeight + margin + 2, timeline - margin, shelfStep);
  //libro
  noStroke();
  fill("#ccb9d2");
  rect(width - timeline + margin, primoBookY, bookWidth, bookHeight, 2);
  //etichette
  fill(sfondo);
  rect(width - timeline + margin + 1, primoBookY + 5, bookWidth - 2, 3);
  rect(width - timeline + margin, primoBookY + 28, bookWidth, 8);
  //testo
  fill(255);
  textSize(textAnnotations);
  textAlign(LEFT, CENTER);
  text(" = " + GLIFO_VALE + " books", width - timeline + margin + bookWidth + 10, primoBookY + bookHeight / 2);
  pop();

}


// TIMELINE
function drawTimeline() {
  let top = headerHeight + margin;
  let bottom = height - margin;

  tlR = (bottom - top) * 0.5;           //raggio (più è grande meno è curva)
  xAnello = width - margin - 50;        //l'anello sta vicino al bordo destro
  tlCx = xAnello + tlR;                 //il centro del cerchio è fuori dallo schermo
  tlCy = top + (bottom - top) * 0.55;    //altezza dell'anello (0.5 = a metà)

  //la rotella si avvicina piano piano all'anno scelto (funzione da p5js)
  ruota = lerp(ruota, annoSelezionato, 0.15); 

  push();
  //cerchio
  noFill();
  stroke(255);
  strokeWeight(1);
  circle(tlCx, tlCy, tlR * 2); // tlR * 2= diametro

  //anni sul cerchio
  for (let anno = annoInizio; anno <= annoFine; anno++) {

    let a = annoAngolo(anno);
    if (abs(a - PI) > HALF_PI) continue;  //calcola l'angolo in cui si trova sul cerchio (se è troppo lontano sarebbe fuori dallo schermo)

    let x = tlCx + tlR * cos(a);
    let y = tlCy + tlR * sin(a); //Convertono le coordinate da radianti a x e y per disegnarli nell'anello

    //pallino: se l'anno è già sommato nella libreria è bianco se viene dopo è vuoto
    if (anno <= annoSelezionato) {
      noStroke();
      fill(255);
    } else {
      stroke(255);
      strokeWeight(1);
      fill(sfondo);
    }
    circle(x, y, 13);

    //anno a sinistra del pallino: bianco se è già sommato, più trasparente se viene dopo
    noStroke();
    if (anno <= annoSelezionato) {
      fill(255);
    } else {
      fill(255, 120);
    }
    textStyle(BOLD);
    textSize(textAnnotations);
    textAlign(RIGHT, CENTER);
    text(anno, x - 12, y);
  }

  //anello fermo per capire in che anno siamo
  stroke(255);
  strokeWeight(1);
  fill(sfondo);
  circle(xAnello, tlCy, 18);

  //pallino pieno dentro l'anello: anche l'anno selezionato è contato
  noStroke();
  fill(255);
  circle(xAnello, tlCy, 9);

  pop();
}

//da l'angolo sull'anello in base all'anno
function annoAngolo(anno) {
  return PI - (anno - ruota) * passo;//l'anno davanti all'anello sta a PI (a sinistra del centro) quindi quelli dopo scendono e quelli prima salgono

}

//restituisce l'anno sotto il mouse (pallino o scritta) oppure null
function annoSottoMouse() {
  for (let anno = annoInizio; anno <= annoFine; anno++) {
    let a = annoAngolo(anno);
    if (abs(a - PI) > HALF_PI) continue;

    let x = tlCx + tlR * cos(a);
    let y = tlCy + tlR * sin(a);
    if (mouseX > x - 50 && mouseX < x + 10 && abs(mouseY - y) < 10) return anno;
  }
  return null;
}

//true se il mouse è sopra un anno 
function sopraTimeline() {
  return annoSottoMouse() !== null;
}

//scelgo un anno e la rotella gira fino a portarmi lì nell'anello
function updateTimeline() {
  let anno = annoSottoMouse();
  if (anno !== null && anno !== annoSelezionato) {
    annoSelezionato = anno;
    buildScaffali(); //ricalcola i conteggi e aggiorna l'URL
    }
}

//true se il mouse è nella colonna della linea del tempo 
function vicinoRuota() {
  return mouseX > width - margin - timeline && mouseY > headerHeight;
}

//rotellina: giù = anno dopo, su = anno prima
function scrollTimeline(delta) {
  scrollAccumulo += delta;
  if (abs(scrollAccumulo) < 60) return; //i trackpad mandano tanti scatti piccoli: ne sommo un po' prima di cambiare anno

  let anno = constrain(annoSelezionato + (scrollAccumulo > 0 ? 1 : -1), annoInizio, annoFine);
  scrollAccumulo = 0;
  if (anno !== annoSelezionato) {
    annoSelezionato = anno;
    buildScaffali(); //ricalcola i conteggi e aggiorna l'URL
  }
}

// MENU 
function voceMenuSottoMouse() {
  for (let i = 0; i < menuButtons.length; i++) {
    let b = menuButtons[i];
    if (mouseX >= b.x && mouseX <= b.x + b.w && mouseY >= b.y && mouseY <= b.y + b.h) {
      return b.label;
    }
  }
  return null;
}

function mousePressed() {
    //RICERCA: click su un risultato, si apre lo scaffale con il libro evidenziato
  let n = risultatoSottoMouse(); //numero del risultato cliccato (o null)
  if (n !== null) {
    let libro = risultati[n];    //il libro cliccato
    window.location.href = "scaffale.html?reason=" + libro.motivo + "&anno=" + annoFine + "&libro=" + libro.id; //apro lo scaffale nel 2026, con l'id del libro da evidenziare
    return;                      //mi fermo: il click non deve fare altro
  }

  //TIMELINE
  if (sopraTimeline()) {
    updateTimeline();
    return;
  }

  //MENU
  let voceCliccata = voceMenuSottoMouse();
  if (voceCliccata !== null) {
    if (voceCliccata === "HOME") {
      window.location.href = "libreria.html";
    } else if (voceCliccata === "TEAM") {
      window.location.href = "team.html";
    } else if (voceCliccata === "METHODOLOGY") {
      window.location.href = "metodologia.html";
    }
    return;
  }

  //PULSANTE INDIETRO
  if (sopraBottone(backButton)) {
    window.location.href = "index.html";
    return;
  }

  //se il click avviene fuori dalla libreria, esci
  if (mouseY < headerHeight + margin) return;

  //click sullo scaffale
  if (hoveredId === null) {
    return; // se si clicca fuori dagli scaffali non succede nulla
  }

  //collegamento alla pagina scaffale.html con la motivazione e l'anno selezionato
  let newURL = `scaffale.html?reason=${encodeURIComponent(hoveredId)}&anno=${annoSelezionato}`; 
  console.log(newURL);
  window.location.href = newURL;
}

function mouseWheel(event) {
  //se il mouse si trova nella zona della timeline, scorre la timeline
  if (mouseX > width-timeline) {
    scrollTimeline(event.delta);
  } 
  return false; //la pagina non scorre se muovo la rotella del tempo
}


function sopraBottone(b) {
  return mouseX >= b.x && mouseX <= b.x + b.w && mouseY >= b.y && mouseY <= b.y + b.h;
}

// RICERCA
main

// RICERCA
//mette la casella di testo esattamente sopra la barra disegnata in drawIntestazione
function posizionaRicerca() {
  let midY = margin + 10;
  let searchH = 28;
  barraRicerca.position(width * 0.34, midY - searchH / 2);
  barraRicerca.size(width * 0.33 - 30, searchH); //30 px in meno per lasciare libera la lente
}

//rende il testo facile da confrontare: minuscolo, senza punteggiatura e senza spazi ai lati
function pulisci(testo) {
  testo = testo.toLowerCase();
  testo = testo.replaceAll("'", "");
  testo = testo.replaceAll("’", ""); //apostrofo "curvo"
  testo = testo.replaceAll(":", "");
  testo = testo.replaceAll(",", "");
  testo = testo.replaceAll(".", "");
  testo = testo.replaceAll("!", "");
  testo = testo.replaceAll("?", "");
  return testo.trim();
}

//cerca il testo scritto nei titoli di tutti i libri, dal 2000 al 2026
function cercaLibri() {
  risultati = [];
  let testo = pulisci(barraRicerca.value());
  if (testo.length < 2) return; //con meno di 2 lettere non cerco

  let trovati = {}; //libri già trovati, per id (così ogni libro compare una volta sola)

  for (let i = 0; i < rows.length; i++) {
    let r = rows[i];
    if (r.reasons.length === 0) continue;               //riga senza motivazione: la salto
    if (!pulisci(r.title).includes(testo)) continue;    //il titolo non contiene il testo: la salto

    //libro nuovo: lo aggiungo ai risultati, per ora nello scaffale "unspecified"
    if (trovati[r.id] === undefined) {
      trovati[r.id] = { id: r.id, title: r.title, motivo: "unspecified" };
      risultati.push(trovati[r.id]);
    }

    //se trovo una motivazione vera, il libro va in quello scaffale
    for (let k = 0; k < r.reasons.length; k++) {
      if (r.reasons[k] !== "unspecified" && trovati[r.id].motivo === "unspecified") {
        trovati[r.id].motivo = r.reasons[k];
      }
    }
  }

  risultati = risultati.slice(0, 8); //tengo solo i primi 8
}

//lista dei risultati sotto la barra
function drawRisultati() {
  if (risultati.length === 0) return;

  let x = width * 0.34;
  let w = width * 0.33;
  let y0 = margin + 10 + 14 + 4; //subito sotto la barra
  let sotto = risultatoSottoMouse();

  push();
  noStroke();
  textSize(textAnnotations);
  for (let i = 0; i < risultati.length; i++) {
    let y = y0 + i * rigaRisultatoH;

    //sfondo della riga, più chiaro se il mouse è sopra
    if (sotto === i) {
      fill(coloreHover);
    } else {
      fill(sfondo);
    }
    rect(x, y, w, rigaRisultatoH);

    //titolo a sinistra (accorciato se è troppo lungo)
    let titolo = risultati[i].title.toUpperCase();
    if (titolo.length > 35) {
      titolo = titolo.substring(0, 35) + "...";
    }
    fill(255);
    textStyle(BOLD);
    textAlign(LEFT, CENTER);
    text(titolo, x + 12, y + rigaRisultatoH / 2);

    //scaffale in cui si trova, a destra
    fill(255, 120);
    textStyle(NORMAL);
    textAlign(RIGHT, CENTER);
    text(reasoncategories[risultati[i].motivo], x + w - 12, y + rigaRisultatoH / 2);
  }
  pop();
}

//restituisce il numero del risultato sotto il mouse, oppure null
function risultatoSottoMouse() {
  let x = width * 0.34;
  let w = width * 0.33;
  let y0 = margin + 10 + 14 + 4;
  for (let i = 0; i < risultati.length; i++) {
    let y = y0 + i * rigaRisultatoH;
    if (mouseX > x && mouseX < x + w && mouseY > y && mouseY < y + rigaRisultatoH) {
      return i;
    }
  }
  return null;
}

// Legge da style.css  
function loadStyle() {
  let css = getComputedStyle(document.documentElement);
  let text = (name) => css.getPropertyValue(name).trim();
  let number = (name) => parseFloat(text(name));

  fontFamily = text('--font');

  margin = number('--margine');
  bookGap = number('--libro-spazio');
  shelfHeight = number('--tavola-spessore');
}

