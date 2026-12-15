// INTRO FORBIDDEN PAGES
// Tre schermate disegnate nello stesso canvas:
// step 0 = titolo, step 1 = frase, step 2 = schermata finale (mappa)

//MPOSTAZIONI
let paginaSito = "libreria.html"; //dove porta il bottone "start exploring"
let velocitaTesto = 0.03;         //velocità della dissolvenza (da 0 a 1): più è basso, più è lenta

//COLORI INTRO
let sfondo = "#2d2c2a";  
let testo = "#fdf6e3";  
let bottone = "#21201e"; 

// SCHERMATE
let step = 0;          //schermata scelta: 0, 1, 2
let stepMostrato = 0;  //schermata che si vede (resta indietro durante la dissolvenza)
let opacita = 1;       //0 = schermata invisibile, 1 = visibile
let u = 1;             //unità di misura: si adatta alla larghezza della finestra
let buttons = [];      //bottoni disegnati in questo frame (servono per i click)

// MAPPA
let stateKeys = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA",
  "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD",
  "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ",
  "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC",
  "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY"
];
let mappaContorni = null; //png con contorni degli stati
let mappaStati = {};      //png per stato (es. mappaStati["TX"] = immagine)
let conteggioStati = {};  //quanti libri censurati ha ogni stato (es. conteggioStati["TX"] = 13827)
let maxConteggio = 1;     //il valore più alto, per scalare l'intensità
let mappaPronta = false;  //true quando dati e immagini sono caricati


async function setup() {
  //font
  //roboto
  await document.fonts.load("12px 'Roboto Mono'");
  await document.fonts.load("700 30px 'Roboto Mono'"); //grassetto

  createCanvas(windowWidth, windowHeight);
  textFont("'Roboto Mono', 'Courier New', monospace");

  //caricaMappaEDati(); //senza await: la mappa si carica mentre l'intro va avanti
}

function draw() {
  background(sfondo);
  noStroke();

  //misura base, proporzionale alla larghezza della finestra
  u = width / 1920;
  if (u < 0.5) {
    u = 0.5; //non ridurre troppo la dimensione dei testi
  }

  buttons = []; //i bottoni vengono ricreati a ogni frame

  //dissolvenza: prima i testi attuali spariscono, poi compaiono quelli della nuova schermata
  if (stepMostrato !== step) {
    opacita = opacita - velocitaTesto;
    if (opacita <= 0) {
      opacita = 0;
      stepMostrato = step;
    }
  } else if (opacita < 1) {
    opacita = opacita + velocitaTesto;
    if (opacita > 1) {
      opacita = 1;
    }
  }
  if (stepMostrato === 0) {
    schermataTitolo();
  } else if (stepMostrato === 1) {
    schermataFrase();
  } else {
    schermataFinale();
  }

  //dissolvenza: sopra tutto un velo del colore dello sfondo, più coprente quando opacita è bassa
  let velo = color(sfondo);
  velo.setAlpha(255 * (1 - opacita)); //opacita 1 = velo invisibile, opacita 0 = velo pieno
  fill(velo);
  rect(0, 0, width, height);
}

//serve a ridimensionare il canvas quando si ridimensiona la finestra del browser
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}


// SCHERMATA 0: TITOLO
function schermataTitolo() {
  noStroke();
  fill(testo);
  textAlign(CENTER, CENTER);

  textStyle(BOLD);
  textSize(68 * u);
  text("FORBIDDEN PAGES", width / 2, height * 0.44);

  textSize(34 * u);
  text("the phenomenon of censorship in the USA", width / 2, height * 0.505);

  disegnaBottone("next", width / 2 - 59 * u, height * 0.56, 118 * u, 50 * u, 1);
}

// SCHERMATA 1: FRASE
function schermataFrase() {
  noStroke();
  fill(testo);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(34 * u);

  text("Book censorship consists of limiting", width / 2, height * 0.425);
  text("or prohibiting the distribution and reading of certain works", width / 2, height * 0.465);
  text("deemed inappropriate or controversial due to their content", width / 2, height * 0.505);

  //"<" e "next" affiancati e centrati
  disegnaBottone("<", width / 2 - 90 * u, height * 0.56, 52 * u, 50 * u, 0);
  disegnaBottone("next", width / 2 - 28 * u, height * 0.56, 118 * u, 50 * u, 2);
}

// SCHERMATA 2: MAPPA
function schermataFinale() {
  noStroke();
  disegnaMappa(width * 0.092, height * 0.08, width * 0.819, height * 0.70);

  fill(testo);
  textAlign(LEFT, CENTER);
  textStyle(BOLD);
  textSize(34 * u);
  text("The intensity of censorship", width * 0.092, height * 0.842);
  text("varies from state to state", width * 0.092, height * 0.882);

  //bottoni in basso a destra
  let bottoniY = height * 0.848; //posizione verticale dei bottoni
  let destra = width * 0.911;    //bordo destro dei bottoni
  disegnaBottone("<", destra - 217 * u - 62 * u, bottoniY, 52 * u, 53 * u, 1);
  disegnaBottone("start exploring", destra - 207 * u, bottoniY, 207 * u, 53 * u, 3);
}


// BOTTONI
//vai = schermata a cui porta il bottone (3 = entra nel sito)
function disegnaBottone(label, x, y, w, h, vai) {
  buttons.push({ x: x, y: y, w: w, h: h, vai: vai }); //salvo il bottone per il click

  let sopra = mouseX > x && mouseX < x + w && mouseY > y && mouseY < y + h; //il mouse è sopra il bottone?

  //rettangolo: chiaro se il mouse è sopra, scuro altrimenti
  noStroke();
  if (sopra) {
    fill(testo);
  } else {
    fill(bottone);
  }
  rect(x, y, w, h, 14 * u);

  //scritta: colori invertiti rispetto al rettangolo
  if (sopra) {
    fill(bottone);
  } else {
    fill(testo);
  }
  textAlign(CENTER, CENTER);
  textStyle(NORMAL);
  textSize(17 * u);
  text(label, x + w / 2, y + h / 2);
}

function mousePressed() {
  if (stepMostrato !== step || opacita < 1) {
    return; //durante la dissolvenza i bottoni non rispondono
  }
  for (let i = 0; i < buttons.length; i++) {
    let b = buttons[i];
    if (mouseX > b.x && mouseX < b.x + b.w && mouseY > b.y && mouseY < b.y + b.h) {
      vaiA(b.vai); //vai alla schermata del bottone
      break;       //un click attiva un solo bottone
    }
  }
}

function vaiA(n) {
  if (n === 3) {
    window.location.href = paginaSito; //entra nel sito
  } else {
    step = n; //cambia schermata
  }
}


// MAPPA
//carica i dati e i png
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

  //il massimo tra i 50 stati (Federal non conta)
  for (let i = 0; i < stateKeys.length; i++) {
    let n = conteggioStati[stateKeys[i]] || 0;
    if (n > maxConteggio) {
      maxConteggio = n;
    }
  }

  //immagini: prima i contorni, poi tutti gli stati insieme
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
  await Promise.all(richieste); //aspetto che siano caricati tutti

  mappaPronta = true;
}

//intensità di censura di uno stato, da 0 (nessun libro) a 1 (lo stato con più libri)
//in scala logaritmica, perché c'è molta differenza tra lo stato con più libri e quello con meno
function intensita(codice) {
  let n = conteggioStati[codice] || 0;
  if (n === 0) return 0;
  return log(1 + n) / log(1 + maxConteggio);
}

function disegnaMappa(x, y, w, h) {
  if (mappaPronta === false) return; //finché non è tutto caricato, non disegna nulla

  let scala = min(w / mappaContorni.width, h / mappaContorni.height);
  let mw = mappaContorni.width * scala;
  let mh = mappaContorni.height * scala;
  let mx = x + (w - mw) / 2;
  let my = y + (h - mh) / 2;

  //stati: più censura = meno trasparenti
  for (let i = 0; i < stateKeys.length; i++) {
    let codice = stateKeys[i];
    let c = color(testo);
    c.setAlpha(lerp(30, 255, intensita(codice))); //intensità da 0-1 a trasparenza 30-255
    tint(c); //ricolora il png con il colore del testo
    image(mappaStati[codice], mx, my, mw, mh);
  }

  //contorni
  noTint();
  image(mappaContorni, mx, my, mw, mh);
  noTint();
}