// 1 glifo (= 1 libro disegnato) rappresenta GLIFO_VALE libri del database
let GLIFO_VALE = 50;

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
let margin, labelWidth, bookWidth, bookGap, shelfHeight, labelSize;
let backgroundColor, textColor, bookColor, shelfColor, fontFamily, canelaRegular, canelaBold;

//dichiarazione
let headerHeight = 100;
let timeline = 150;
let hoveredId = null;

//stato della pagina
let rows = [];                  //una voce per ogni riga valida del CSV {id, reasons, state}
let shelves = [];               //gli scaffali da disegnare {key, label, count}
const VISIBLE_SHELVES = 10;     //altezza di uno scaffale è sempre altezza libreria / 10
let labelZone = null;           //spazio a destra per i nomi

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


async function setup() {
  loadStyle();
  //font
  //canela
  canelaRegular = await loadFont('assets/Canela Text Family/CanelaText-Regular-Trial.otf');
  canelaBold = await loadFont('assets/Canela Text Family/CanelaText-Bold-Trial.otf'); //grassetto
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

    //oggetto pulito per riga con id, motivazione, stato e anno
    rows.push({
      id: data.getString(row, "book_id"),
      reasons: reasons,
      state: (data.getString(row, "state_or_province") || "").trim(),
      year: year //serve alla linea del tempo
    });
  }

  //quando la pagina si apre: guarda se nell'indirizzo c'è un anno e, se c'è, fa partire la linea del tempo da quell'anno
  let annoUrl = parseInt(new URLSearchParams(window.location.search).get("anno")); //legge l'anno dall'URL
  if (!isNaN(annoUrl)) {//legge se l'anno è un numero valido
    annoSelezionato = constrain(annoUrl, annoInizio, annoFine); //Mette l'anno letto dentro annoSelezionato
    ruota = annoSelezionato; //la rotella parte già sull'anno selezionato
  }

  buildScaffali();

  createCanvas(windowWidth, windowHeight);
  textFont(fontFamily);
}

function draw() {
  background(green2);
  textSize(labelSize);
  noStroke();
  textAlign(LEFT, BOTTOM);

  hoveredId = null; //azzera l'hover

  drawIntestazione();

  drawLibreriaMotivazioni();
  
  drawTimeline(); 

  cursor(hoveredId !== null ? HAND : ARROW); //compare la mano quando puoi cliccare
}

//serve a ridimensionare il canvas quando si ridimensiona la finestra del browser
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function drawIntestazione() {
  let headerHeight = 100;
  let midY = margin+10;

  push();
  // BARRA SUPERIORE
  noStroke();
  fill(green1);
  rect(0, 0, width, headerHeight);

  fill(255);

  //TITOLO E SOTTOTITOLO
  push();
  textAlign(LEFT, BASELINE);
  textSize(22);
  textFont(canelaBold);
  text("FORBIDDEN PAGES", margin, midY + 8);
  let titleW = textWidth("FORBIDDEN PAGES");
  pop();

  textStyle(NORMAL);
  textSize(12);
  text("USA banned index archive", margin + titleW + 14, midY + 8);

  //BARRA DI RICERCA
  let searchX = width * 0.34;
  let searchW = width * 0.33;
  let searchH = 28;
  fill(green2);
  rect(searchX, midY - searchH / 2, searchW, searchH, 8);

  fill(255);
  textStyle(BOLD);
  textSize(12);
  textAlign(LEFT, CENTER);
  text("SEARCH", searchX + 12, midY);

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
  textSize(13);
  textAlign(LEFT, CENTER);
  let navItems = ["HOME", "TEAM", "METHODOLOGY"];
  let itemx = width - margin;
  for (let i = navItems.length - 1; i >= 0; i--) {
    itemx -= textWidth(navItems[i]);
    text(navItems[i], itemx, midY);
    itemx -= 45;
  }


  // BARRA INFERIORE
  //linee sopra e sotto la barra
  stroke(lineColor);
  strokeWeight(1);
  line(0, headerHeight/2+5, width, headerHeight/2+5);
  line(0, headerHeight, width, headerHeight);

  //descrizione a sinistra
  noStroke();
  fill(255);
  textStyle(NORMAL);
  textSize(10);
  textAlign(LEFT, CENTER);
  text("Each glyph displayed represents " + GLIFO_VALE +" books banned in the USA. Click on an individual shelf to see the actual numbers.", margin, midY+48);

  textStyle(BOLD);
  textSize(12);
  textAlign(RIGHT, CENTER);
  text("13.618 BANNED BOOKS", width-margin, midY+48);

  pop();
}


function buildScaffali(){
  labelZone = null;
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

  let shelfX = margin + shelfHeight; //dove iniziano gli scaffali
  let shelfRight = width - margin - timeline;  //bordo destro della libreria

  push();

  //bordi della libreria
  stroke(lineColor);
  fill(green1);
  rect(margin, headerHeight + margin, shelfHeight, libHeight + shelfHeight);
  rect(shelfRight - shelfHeight, headerHeight + margin, shelfHeight, libHeight + shelfHeight);
  rect(shelfX, headerHeight + margin, shelfRight - shelfHeight - shelfX, shelfHeight);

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
      fill(greenHover);
      rect(shelfX, rowTop, shelfRight - shelfX - shelfHeight, shelfStep);
      hoveredId = key;
    }

    //tavola
    stroke(lineColor);
    fill(green1);
    rect(shelfX, shelfY, shelfRight - shelfHeight - shelfX, shelfHeight);

    // nome della motivazione
    noStroke();
    fill(255);
    textSize(12);
    textAlign(RIGHT, BASELINE);
    textFont(canelaRegular);
    text(reasoncategories[key], shelfRight - shelfHeight - 10, shelfY);

    // libri
    fill(255);
    for (let g = 0; g < ceil((counts[key] || 0) / GLIFO_VALE); g++) {
      //libro
      fill(255);
      rect(shelfX + 5 + g * (bookWidth + bookGap), bookY, bookWidth, bookHeight, 2); //Quanti libri disegnare. Un glifo vale 50 quindi conta il numero di libri diviso 50 e arrotondato per eccesso. Se ci sono 0 libri, ceil(0) = 0 quindi non disegna nulla. Se ci sono 1-50 libri, ceil(1/50) = 1 quindi disegna un libro
      //etichette
      fill(green1);
      rect(shelfX + 5 + g * (bookWidth + bookGap)+1, bookY+5, bookWidth-2, 3);
      rect(shelfX + 5 + g * (bookWidth + bookGap), bookY+28, bookWidth, 8);
    }
  }
  pop();
}


// TIMELINE
function drawTimeline() {
  let top = headerHeight + margin;
  let bottom = height - margin;

  tlR = (bottom - top) * 0.5;           //raggio (più è grande meno è curva)
  xAnello = width - margin - 50;        //l'anello sta vicino al bordo destro
  tlCx = xAnello + tlR;                 //il centro del cerchio è fuori dallo schermo
  tlCy = top + (bottom - top) * 0.5;    //altezza dell'anello (0.5 = a metà)

  //la rotella si avvicina piano piano all'anno scelto (funzione di p5js)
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

    //pallino
    noStroke();
    fill(255);
    circle(x, y, 13);

    //anno a sinistra del pallino
    fill(255);
    textStyle(BOLD);
    textSize(12);
    textAlign(RIGHT, CENTER);
    text(anno, x - 12, y);
  }

  //anello fermo per capire in che hanno siamo  
  stroke(255);
  strokeWeight(1);
  fill(green2);
  circle(xAnello, tlCy, 18);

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

//true se il mouse è sopra un anno (usata da sketch.js per la manina e il click)
function sopraTimeline() {
  return annoSottoMouse() !== null;
}

//scelgo un anno e la rotella gira fino a portarmi lì nell'anello
function updateTimeline() {
  let anno = annoSottoMouse();
  if (anno !== null && anno !== annoSelezionato) {
    annoSelezionato = anno;
    buildScaffali(); //ricalcola i conteggi solo quando l'anno cambia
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
    buildScaffali();
  }
}

function mousePressed() {
  //TIMELINE
  if (sopraTimeline()) {
    updateTimeline();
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

// Legge da style.css  
function loadStyle() {
  let css = getComputedStyle(document.documentElement);
  let text = (name) => css.getPropertyValue(name).trim();
  let number = (name) => parseFloat(text(name));

  green1 = text('--green1');
  green2 = text('--green2');
  greenHover = text('--greenHover');
  lineColor = text('--lineColor');

  fontFamily = text('--font');
  labelSize = number('--testo-dimensione');

  margin = number('--margine');
  labelWidth = number('--etichetta-larghezza');
  bookWidth = number('--libro-larghezza');
  bookGap = number('--libro-spazio');
  shelfHeight = number('--tavola-spessore');
}
