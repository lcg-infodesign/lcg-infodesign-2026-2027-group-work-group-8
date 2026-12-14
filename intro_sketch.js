// INTRO FORBIDDEN PAGES

// Tre schermate disegnate nello stesso canvas:
// step 0 = titolo, step 1 = frase, step 2 = schermata finale (mappa).

// IMPOSTAZIONI
const PAGINA_SITO = "libreria.html"; // dove porta "start exploring"
const VELOCITA_TESTO = 0.03; // velocità della dissolvenza (0-1): più è basso, più è lenta

// COLORI (rgb)
const SFONDO = [23, 49, 42];
const TESTO = [253, 246, 227];
const BOTTONE = [11, 36, 28];

// VARIABILI GLOBALI
let step = 0; // schermata scelta: 0, 1, 2
let stepMostrato = 0; // schermata che si vede (resta indietro durante la dissolvenza)
let opacita = 1; // 0 = testi invisibili, 1 = visibili
let alfa = 255; // trasparenza usata da riempi() e contorno()
let u = 1; // unità di misura: si adatta alla larghezza della finestra
let buttons = []; // bottoni disegnati in questo frame (servono per i clic)

//MAPPA
let stateKeys = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA",
  "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD",
  "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ",
  "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC",
  "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY"
];
let mappaContorni = null; //png con contorni degli stati
let mappaStati = {}; //png per stato colorato (es. mappaStati["TX"] = immagine)
let conteggioStati = {}; //quanti libri censurati ha ogni stato, conteggioStati["TX"] = 13827
let maxConteggio = 1; //il valore più alto, per scalare l'intensità
let mappaPronta = false;  //true quando dati e immagini sono caricati


async function setup() {
  createCanvas(windowWidth, windowHeight);
  textFont("'Roboto Mono', 'Courier New', monospace"); 

  // font ROBOTO
  await document.fonts.load("12px 'Roboto Mono'"); 
  await document.fonts.load("700 30px 'Roboto Mono'"); // font usato per il titolo

  //caricaMappaEDati();
}


function draw() {
  noStroke(); // sfondo
    riempi(SFONDO); 
    
  rect(0, 0, width, height);

  // misura base
  u = width / 1920;
  if (u < 0.5) { u = 0.5; } // non ridurre troppo la dimensione dei testi

  buttons = []; // i bottoni vengono ricreati a ogni frame

  // dissolvenza: prima i testi attuali spariscono, poi compaiono quelli della nuova schermata
  if (stepMostrato !== step) {
    opacita = opacita - VELOCITA_TESTO; 
    if (opacita <= 0) {
      opacita = 0;
      stepMostrato = step;
    }
  } else if (opacita < 1) {
    opacita = opacita + VELOCITA_TESTO;
    if (opacita > 1) {
      opacita = 1;
    }
  }
   alfa = 255 * opacita; // trasparenza dei testi

  if (stepMostrato === 0) { // stepMostrato = 0
    schermataTitolo();
  } else if (stepMostrato === 1) { // stepMostrato = 1
    schermataFrase();
  } else {
    schermataFinale();
  }
  alfa = 255; // trasparenza dei bottoni (sempre visibili)
}



// ---SCHERMATA 0 (titolo)---
function schermataTitolo() {
  noStroke();
  riempi(TESTO); 
  textAlign(CENTER, CENTER);

  textStyle(BOLD);
  textSize(68 * u); // dimensione del testo proporzionale alla larghezza della finestra
  text("FORBIDDEN PAGES", width / 2, height * 0.44); 

  textSize(34 * u);
  text("the phenomenon of censorship in the USA", width / 2, height * 0.505);

  disegnaBottone("next", width / 2 - 59 * u, height * 0.56, 118 * u, 50 * u, 1); 
}
// ---SCHERMATA 1 (frase) ---
function schermataFrase() {
  noStroke();
  riempi(TESTO);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(34 * u);

  text("Book censorship consists of limiting", width / 2, height * 0.425);
  text("or prohibiting the distribution and reading of certain works", width / 2, height * 0.465);
  text("deemed inappropriate or controversial due to their content", width / 2, height * 0.505);

  // "<" e "next" affiancati e centrati
  disegnaBottone("<", width / 2 - 90 * u, height * 0.56, 52 * u, 50 * u, 0);
disegnaBottone("next", width / 2 - 28 * u, height * 0.56, 118 * u, 50 * u, 2);
}
// ---SCHERMATA 2 (mappa) ---
function schermataFinale() {
  noStroke();
  // mappa
  disegnaMappa(width * 0.092, height * 0.08, width * 0.819, height * 0.70);

  riempi(TESTO);
  textAlign(LEFT, CENTER);
  textStyle(BOLD);
  textSize(34 * u);
  text("The intensity of censorship", width * 0.092, height * 0.842);
  text("varies from state to state", width * 0.092, height * 0.882);

  // bottoni in basso a destra
let bottoniY = height * 0.848; // posizione verticale dei bottoni
let destra = width * 0.911; // posizione orizzontale del bordo destro dei bottoni
  disegnaBottone("<", destra - 217 * u - 62 * u, bottoniY, 52 * u, 53 * u, 1);
disegnaBottone("start exploring", destra - 207 * u, bottoniY, 207 * u, 53 * u, 3);
}



// ---BOTTONI ---
// vai = schermata a cui porta il bottone (3 = entra nel sito)
function disegnaBottone(label, x, y, w, h, vai) { 
  buttons.push({ x: x, y: y, w: w, h: h, vai: vai }); // salva le coordinate del bottone per il click

  let sopra = mouseX > x && mouseX < x + w && mouseY > y && mouseY < y + h; // controlla se il mouse è sopra il bottone

// HOVER
  // contorno(TESTO); // contorno del bottone
  // strokeWeight(1); // spessore del contorno
  if (sopra) {
    riempi(TESTO); // cambia colore se il mouse è sopra
  } else {
    riempi(BOTTONE); // colore normale
  }
  rect(x, y, w, h, 14 * u); // disegna il rettangolo del bottone

// TESTO
  noStroke();
  if (sopra) {
    riempi(BOTTONE);
  } else {
    riempi(TESTO); 
  }
  textAlign(CENTER, CENTER);
  textStyle(NORMAL);
  textSize(17 * u);
  text(label, x + w / 2, y + h / 2); // disegna il testo del bottone
}

function mousePressed() {
  if (stepMostrato !== step || opacita < 1) {
    return; // durante la dissolvenza i bottoni non rispondono
  }
  for (let i = 0; i < buttons.length; i++) { 
    let b = buttons[i]; // controlla se il mouse è sopra il bottone
    if (mouseX > b.x && mouseX < b.x + b.w && mouseY > b.y && mouseY < b.y + b.h) {
      vaiA(b.vai); // se sì, vai alla schermata corrispondente
      break; // esci dal ciclo: un click può attivare un solo bottone
    }
  }
}

function vaiA(n) { 
  if (n === 3) {
    window.location.href = PAGINA_SITO; // entra nel sito
  } else {
    step = n;// cambia schermata
  }
}


// ---COLORI---
function riempi(c) {
  fill(c[0], c[1], c[2], alfa);
} // riempi() e contorno() usano la variabile globale alfa, che viene modificata durante la dissolvenza

function contorno(c) { 
  stroke(c[0], c[1], c[2], alfa);
}

function windowResized() { // ridimensiona il canvas quando si ridimensiona la finestra
  resizeCanvas(windowWidth, windowHeight);
}



// ---MAPPA---

//carica i dati e i png senza bloccare l'intro
async function caricaMappaEDati() {
  let data = await loadTable("assets/banned_index.csv", ",", "header");

  //per ogni stato segno i book_id già contati: un libro conta una sola volta per stato
  let libriPerStato = {};
  for (let row = 0; row < data.getRowCount(); row++) {
    // solo US
    if (data.getString(row, "country").trim() !== "US") continue;

    // solo dal 2000 al 2026
    let year = parseInt((data.getString(row, "date_reported") || "").substring(0, 4));
    if (isNaN(year) || year < 2000 || year > 2026) continue;

    let stato = (data.getString(row, "state_or_province") || "").trim();
    if (stato === "") continue;
    let id = data.getString(row, "book_id");

    if (libriPerStato[stato] === undefined) { //se lo stato non c'è ancora, lo creo
      libriPerStato[stato] = {};
      conteggioStati[stato] = 0;
    }
    if (libriPerStato[stato][id] !== true) { //se il libro non era ancora stato contato in questo stato
      libriPerStato[stato][id] = true;
      conteggioStati[stato] = conteggioStati[stato] + 1;
    }
  }

  //il massimo tra i 50 stati, federal non conta
  for (let i = 0; i < stateKeys.length; i++) {
    let n = conteggioStati[stateKeys[i]] || 0;
    if (n > maxConteggio) {
      maxConteggio = n;
    }
  }

  //immagini: base e tutti gli stati in parallelo
  mappaContorni = await loadImage("assets/map/base.png");

  let richieste = [];
  for (let i = 0; i < stateKeys.length; i++) {
    let codice = stateKeys[i];
    richieste.push(
      loadImage("assets/map/" + codice + ".png").then((img) => {
        mappaStati[codice] = img;
      })
    );
  }
  await Promise.all(richieste); //il caricamento parte tutto insieme

  mappaPronta = true;
}

//intensità di censura di uno stato, da 0 (nessun libro) a 1 (lo stato con più libri), in scala logaritmica --> dato che c'è molta differenza tra il maggiore e minore
function intensita(codice) {
  let n = conteggioStati[codice] || 0;
  if (n === 0) return 0;
  return log(1 + n) / log(1 + maxConteggio);
}

//disegno mappa
function disegnaMappa(x, y, w, h) {
  if (mappaPronta === false) return; //finché non è tutto caricato, non disegna nulla

  let scala = min(w / mappaContorni.width, h / mappaContorni.height);
  let mw = mappaContorni.width * scala;
  let mh = mappaContorni.height * scala;
  let mx = x + (w - mw) / 2;
  let my = y + (h - mh) / 2;

  //stati con trasparenza a seconda della censura
  for (let i = 0; i < stateKeys.length; i++) {
    let codice = stateKeys[i];
    let a = lerp(30, 255, intensita(codice)) * (alfa / 255); //trasforma l'intensita da 0-1 a 30-255
    tint(TESTO[0], TESTO[1], TESTO[2], a); //ricolora con il colore del testo
    image(mappaStati[codice], mx, my, mw, mh);
  }

  //contorni
  tint(255, 255, 255, alfa);
  image(mappaContorni, mx, my, mw, mh);
  noTint();
}
