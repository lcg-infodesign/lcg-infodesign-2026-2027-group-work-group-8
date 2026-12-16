// COLORI SITO
let header = "#1b1a14";
let sfondo = "#1b1a14";
let coloreHover = "#212120";
let lineColor = "#5d5b56";
let crema = "#fdf6e3";

// colori delle 6 buste
let colBusta1 = "#90a6ba";
let colBusta2 = "#96849f";
let colBusta3 = "#9c6284";
let colBusta4 = "#ad515a";
let colBusta5 = "#bd6941";
let colBusta6 = "#d48c1e";

// elementi stile in style.css (letti da loadstyle)
let margin = 20;
let fontFamily = "'Roboto Mono', monospace";

// dimensioni testi
let textHeader = 22;
let textBody = 14;
let textAnnotations = 12;

// dichiarazione
let headerHeight = 100;

// pulsanti per click
let backButton = { x: 0, y: 0, w: 28, h: 24 };
let hoverIndietro = false;
let navButtons = [];

// membri team (aggiunto offsetX in pixel per lo sfalsamento orizzontale)
let membri = [
  {
    descrizione: "MEMBER 01",
    nome: "Valentina Beretta",
    ruolo: "Coding",
    colore: colBusta1,
    testoColore: crema,
    tabPos: 0.30,
    offsetX: -18,
    fotoFile: "assets/faccia-03.png",
    foto: null,
    openOffset: 0
  },
  {
    descrizione: "MEMBER 02",
    nome: "Virginia Degli Antoni",
    ruolo: "Visual designer and coding",
    colore: colBusta2,
    testoColore: crema,
    tabPos: 0.72,
    offsetX: 20,
    fotoFile: "assets/faccia-04.png",
    foto: null,
    openOffset: 0
  },
  {
    descrizione: "MEMBER 03",
    nome: "Sara Mezzaro",
    ruolo: "Coding",
    colore: colBusta3,
    testoColore: crema,
    tabPos: 0.62,
    offsetX: -10,
    fotoFile: "assets/faccia-06.png",
    foto: null,
    openOffset: 0
  },
  {
    descrizione: "MEMBER 04",
    nome: "Margherita Vidal",
    ruolo: "Visual designer and coding",
    colore: colBusta4,
    testoColore: crema,
    tabPos: 0.52,
    offsetX: 16,
    fotoFile: "assets/faccia-02.png",
    foto: null,
    openOffset: 0
  },
  {
    descrizione: "MEMBER 05",
    nome: "Marco Vignes",
    ruolo: "Illustrations",
    colore: colBusta5,
    testoColore: crema,
    tabPos: 0.22,
    offsetX: -24,
    fotoFile: "assets/faccia-05.png",
    foto: null,
    openOffset: 0
  },
  {
    descrizione: "MEMBER 06",
    nome: "Francesca Zonco",
    ruolo: "Information researcher and coding",
    colore: colBusta6,
    testoColore: crema,
    tabPos: 0.12,
    offsetX: 12,
    fotoFile: "assets/faccia-01.png",
    foto: null,
    openOffset: 0
  }
];

let bustaAperta = -1;
let bustaHover = -1;

// sfumatura delle buste
let sfumatura = 0.15;  //quanto cambia il colore dall'alto (più chiaro) al basso (più scuro)

async function setup() {
  loadStyle();

  await document.fonts.load("12px 'Roboto Mono'");
  await document.fonts.load("700 30px 'Roboto Mono'");

  for (let i = 0; i < membri.length; i++) {
    if (membri[i].fotoFile !== null) {
      membri[i].foto = await loadImage(membri[i].fotoFile);
    }
  }

  createCanvas(windowWidth, windowHeight);
  textFont(fontFamily);
}

function draw() {
   drawingContext.wordSpacing = "-3px"; //parole più vicine in tutte le scritte del canvas
  background(sfondo);
  noStroke();

  drawBuste();
  drawIntestazione();

  if (hoverIndietro || sopraNavMenu() || bustaHover !== -1) {
    cursor(HAND);
  } else {
    cursor(ARROW);
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function drawIntestazione() {
  let midY = margin + 10;

  push();
  // navbar
  noStroke();
  fill(header);
  rect(0, 0, width, headerHeight);

  fill(255);

  // titolo e sottotitolo
  push();
  textAlign(LEFT, BASELINE);
  textSize(textHeader);
  textStyle(BOLD);
  text("FORBIDDEN PAGES", margin, midY + 8);
  let titleW = textWidth("FORBIDDEN PAGES");
  pop();

  textStyle(NORMAL);
  textAlign(LEFT, BOTTOM);
  textSize(textBody);
  text("USA banned index archive", margin + titleW + 14, midY + 8);

  // menu dx
  noStroke();
  fill(255);
  textStyle(BOLD);
  textSize(textBody);
  textAlign(LEFT, CENTER);

  let navLabels = ["HOME", "TEAM", "METHODOLOGY"];
  let navUrls = ["libreria.html", "team.html", "metodologia.html"];
  navButtons = [];

  let itemx = width - margin;
  for (let i = navLabels.length - 1; i >= 0; i--) {
    let w = textWidth(navLabels[i]);
    itemx -= w;
    text(navLabels[i], itemx, midY);
    navButtons.push({ x: itemx, y: midY - 12, w: w, h: 24, url: navUrls[i] });
    itemx -= 45;
  }

  // barra inferiore
  stroke(lineColor);
  strokeWeight(1);
  line(0, headerHeight / 2 + 5, width, headerHeight / 2 + 5);
  line(0, headerHeight, width, headerHeight);

  // torna indietro
  noFill();
  rect(margin, midY + 36, 28, 24, 8);
  fill(255);
  noStroke();
  triangle(margin + 9, midY + 48, margin + 17, midY + 44, margin + 17, midY + 52);

  backButton = { x: margin, y: midY + 36, w: 28, h: 24 };
  hoverIndietro = mouseX > margin && mouseX < margin + 28 &&
                  mouseY > midY + 36 && mouseY < midY + 36 + 24;

  // titolo sezione
  noStroke();
  fill(255);
  textStyle(BOLD);
  textSize(textAnnotations);
  textAlign(LEFT, CENTER);
  text("TEAM", margin + 48, midY + 48);

  pop();
}

// disegno buste
function drawBuste() {
  // regola qui il margine sinistro e destro delle buste
  let margineBuste = margin * 8;
  let baseBustaX = margineBuste;
  let larghezzaBusta = max(220, width - margineBuste * 2);

  // scala lo sfalsamento su schermi piccoli per non uscire dai bordi
  let scalaOffset = min(1, width / 1000);

  let startY = headerHeight + margin + 28;
  let tabH = 34;
  let tabW = max(60, min(220, larghezzaBusta * 0.22));
  let slant = min(16, tabW * 0.25);
  let spazioTotale = height - startY - margin - tabH; //altezza disponibile per tutte le buste
  let spazioApertura = spazioTotale * 0.4;           //una busta aperta prende il 40% dello spazio in più

  //apertura animata: la busta scelta si apre piano piano, le altre si chiudono
  let totaleAperto = 0;
  for (let i = 0; i < membri.length; i++) {
    let m = membri[i];
    let targetOpen = (bustaAperta === i) ? spazioApertura : 0;
    m.openOffset = lerp(m.openOffset, targetOpen, 0.15);
    totaleAperto += m.openOffset;
  }

  //le buste chiuse si stringono per lasciare spazio a quella aperta, così tutto resta dentro lo schermo
  let passoBase = (spazioTotale - totaleAperto) / membri.length;

  let posizioniY = [];
  let accumuloAperto = 0;
  for (let i = 0; i < membri.length; i++) {
    let y = startY + i * passoBase + accumuloAperto;
    posizioniY.push(y);
    accumuloAperto += membri[i].openOffset;
  }

  bustaHover = -1;
  for (let i = membri.length - 1; i >= 0; i--) {
    let m = membri[i];
    let y = posizioniY[i];
    let bustaX = baseBustaX + m.offsetX * scalaOffset;
    let tabX = bustaX + (larghezzaBusta - tabW) * m.tabPos;
    let nextY = (i < membri.length - 1) ? posizioniY[i + 1] : height;

    let sopraTab = mouseX >= tabX && mouseX <= tabX + tabW && mouseY >= y - tabH && mouseY <= y;
    let sopraCorpo = mouseX >= bustaX && mouseX <= bustaX + larghezzaBusta && mouseY >= y && mouseY <= nextY;

    if (sopraTab || sopraCorpo) {
      bustaHover = i;
      break;
    }
  }

  for (let i = 0; i < membri.length; i++) {
    let m = membri[i];
    let y = posizioniY[i];
    let bustaX = baseBustaX + m.offsetX * scalaOffset;
    let tabX = bustaX + (larghezzaBusta - tabW) * m.tabPos;

    let colBase = color(m.colore);
    let colFinale = (bustaHover === i) ? lerpColor(colBase, color(crema), 0.14) : colBase;

    //sfumatura: in alto un po' più chiaro, in basso un po' più scuro, sempre sullo stesso tono
    let colSopra = lerpColor(colFinale, color(255), sfumatura); //mescolato con un po' di bianco
    let colSotto = lerpColor(colFinale, color(0), sfumatura);   //mescolato con un po' di nero

    push();
    noStroke();
    fill(colSopra); //la linguetta ha il colore della parte alta della busta

    // linguetta (sovrapposizione a busta)
    triangle(tabX - 0.5, y + 1, tabX + slant, y - tabH, tabX + slant + 0.5, y + 1);
    rect(tabX + slant - 0.5, y - tabH, max(0, tabW - slant * 2 + 1), tabH + 1);
    triangle(tabX + tabW - slant - 0.5, y + 1, tabX + tabW - slant, y - tabH, tabX + tabW + 0.5, y + 1);

    // busta con margine laterale sfalsato, sfumata dall'alto verso il basso
    let nextY = (i < membri.length - 1) ? posizioniY[i + 1] : height; //dove inizia la busta dopo
    let parteVisibile = max(1, nextY - y); //pezzo di busta che si vede prima della busta successiva
    rettangoloSfumato(bustaX, y, larghezzaBusta, parteVisibile, colSopra, colSotto);

    // il resto della busta (coperto dalle altre) prosegue con il colore scuro fino al fondo
    fill(colSotto);
    rect(bustaX, nextY, larghezzaBusta, max(0, height - nextY));

    // testo linguetta
    fill(m.testoColore);
    textStyle(BOLD);
    textSize(textAnnotations);
    textAlign(CENTER, CENTER);
    text(m.descrizione, tabX + tabW / 2, y - tabH / 2 + 1);

    // etichetta sx allineata dentro la busta
    textStyle(NORMAL);
    textSize(textAnnotations - 1);
    textAlign(LEFT, TOP);
    text(nf(i + 1, 2) + " - TEAM", bustaX + margin, y + 14);

    if (m.openOffset > 8) {
      drawContenutoBusta(m, y, m.openOffset, bustaX, larghezzaBusta);
    }

    pop();
  }
}

//rettangolo con una sfumatura dall'alto verso il basso, disegnato a strisce sottili
function rettangoloSfumato(x, y, w, h, colSopra, colSotto) {
  for (let i = 0; i < h; i += 2) {
    fill(lerpColor(colSopra, colSotto, i / h)); //i / h va da 0 (in alto) a 1 (in basso)
    rect(x, y + i, w, 3); //alta 3 invece di 2: si sovrappone alla striscia sotto, niente righine vuote
  }
}

function drawContenutoBusta(m, yBusta, altezzaAperta, bustaX = 0, larghezzaBusta = width) {
  push();

  let areaY = yBusta + 36;
  let areaH = max(60, altezzaAperta - 52);
  let fotoSize = min(120, areaH) * 1.35;
  let fotoX = bustaX + larghezzaBusta * 0.16;
  let testoX = fotoX + fotoSize + 32;

  if (m.foto !== null) {
    let scala = min(fotoSize / m.foto.width, fotoSize / m.foto.height);
    let fw = m.foto.width * scala;
    let fh = m.foto.height * scala;
    let fx = fotoX + (fotoSize - fw) / 2;
    let fy = areaY + (fotoSize - fh) / 2;
    image(m.foto, fx, fy, fw, fh);
  } else {
    stroke(m.testoColore);
    strokeWeight(1);
    noFill();
    rect(fotoX, areaY, fotoSize, fotoSize, 6);

    noStroke();
    fill(m.testoColore);
    textAlign(CENTER, CENTER);
    textSize(textAnnotations - 2);
    textStyle(NORMAL);
    text("PHOTO", fotoX + fotoSize / 2, areaY + fotoSize / 2);
  }

  noStroke();
  fill(m.testoColore);
  textAlign(LEFT, TOP);

  textStyle(BOLD);
  textSize(textBody);
  text(m.nome.toUpperCase(), testoX, areaY + 32);

  textStyle(NORMAL);
  textSize(textAnnotations);
  text(m.ruolo, testoX, areaY + 58);

  pop();
}

function sopraNavMenu() {
  for (let i = 0; i < navButtons.length; i++) {
    let b = navButtons[i];
    if (mouseX >= b.x && mouseX <= b.x + b.w && mouseY >= b.y && mouseY <= b.y + b.h) {
      return true;
    }
  }
  return false;
}

function mousePressed() {
  for (let i = 0; i < navButtons.length; i++) {
    let b = navButtons[i];
    if (mouseX >= b.x && mouseX <= b.x + b.w && mouseY >= b.y && mouseY <= b.y + b.h) {
      window.location.href = b.url;
      return;
    }
  }

  if (hoverIndietro) {
    window.location.href = "libreria.html";
  }

  if (bustaHover !== -1) {
    if (bustaAperta === bustaHover) {
      bustaAperta = -1;
    } else {
      bustaAperta = bustaHover;
    }
  }
}

// collegamento con style.css
function loadStyle() {
  let css = getComputedStyle(document.documentElement);
  let text = (name) => css.getPropertyValue(name).trim();
  let number = (name) => parseFloat(text(name));

  let f = text("--font");
  if (f !== "") fontFamily = f;

  let m = number("--margine");
  if (!isNaN(m)) margin = m;
}