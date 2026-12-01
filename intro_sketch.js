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


async function setup() {
  createCanvas(windowWidth, windowHeight);
  textFont("'Roboto Mono', 'Courier New', monospace"); 

  // font ROBOTO
   await document.fonts.load("12px 'Roboto Mono'"); 
   await document.fonts.load("700 30px 'Roboto Mono'"); // font usato per il titolo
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
