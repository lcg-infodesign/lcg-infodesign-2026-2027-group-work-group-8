// colori sito
let header = "#2d2c2a";
let sfondo = "#191b14";
let coloreHover = "#23251c";
let lineColor = "#2d2c2a";
let crema = "#fdf6e3";

// colori delle 6 buste
let colBusta1 = "#734b3c";
let colBusta2 = "#a4b2be";
let colBusta3 = "#681916";
let colBusta4 = "#cbc3a9";
let colBusta5 = "#2d2c2a";
let colBusta6 = "#454c2c";


// elementi stile in style.css, letti da loadStyle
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

// membri team
let membri = [
  {
    nome: "MEMBER 01",
    ruolo: "Data Visualization & Design",
    descrizione: "Role description and project contribution.",
    colore: colBusta1,
    testoColore: crema,
    tabPos: 0.12,
    fotoFile: "assets/facce-01.png",
    foto: null,
    openOffset: 0
  },
  {
    nome: "MEMBER 02",
    ruolo: "Frontend & Creative Coding",
    descrizione: "Role description and project contribution.",
    colore: colBusta2,
    testoColore: sfondo,
    tabPos: 0.52,
    fotoFile: "assets/facce-02.png",
    foto: null,
    openOffset: 0
  },
  {
    nome: "MEMBER 03",
    ruolo: "Data Analysis & Research",
    descrizione: "Role description and project contribution.",
    colore: colBusta3,
    testoColore: crema,
    tabPos: 0.30,
    fotoFile: "assets/facce-03.png",
    foto: null,
    openOffset: 0
  },
  {
    nome: "MEMBER 04",
    ruolo: "UX/UI & Editorial Design",
    descrizione: "Role description and project contribution.",
    colore: colBusta4,
    testoColore: sfondo,
    tabPos: 0.72,
    fotoFile: "assets/facce-04.png",
    foto: null,
    openOffset: 0
  },
  {
    nome: "MEMBER 05",
    ruolo: "Archive & Methodology",
    descrizione: "Role description and project contribution.",
    colore: colBusta5,
    testoColore: crema,
    tabPos: 0.22,
    fotoFile: "assets/facce-05.png",
    foto: null,
    openOffset: 0
  },
  {
    nome: "MEMBER 06",
    ruolo: "Research & Content",
    descrizione: "Role description and project contribution.",
    colore: colBusta6,
    testoColore: crema,
    tabPos: 0.62,
    fotoFile: null,
    foto: null,
    openOffset: 0
  }
];

let bustaAperta = -1;
let bustaHover = -1;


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
  textSize(textBody);
  text("USA banned index archive", margin + titleW + 14, midY + 8);

  // barra ricerca
  let searchX = width * 0.34;
  let searchW = width * 0.33;
  let searchH = 28;
  fill(sfondo);
  rect(searchX, midY - searchH / 2, searchW, searchH, 8);

  fill(255);
  textStyle(BOLD);
  textSize(textAnnotations);
  textAlign(LEFT, CENTER);
  text("SEARCH", searchX + 12, midY);

  // lente ingrandimento
  noFill();
  stroke(lineColor);
  strokeWeight(1.3);
  let cx = searchX + searchW - 18;
  let cy = midY - 1;
  circle(cx, cy, 9);
  line(cx + 3.5, cy + 3.5, cx + 7, cy + 7);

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
  let startY = headerHeight + margin + 45;
  let tabH = 34;
  let tabW = min(260, width * 0.22);
  let slant = 16;
  let passoBase = (height - startY) / (membri.length + 0.5);
  let spazioApertura = min(195, height * 0.25);

  let posizioniY = [];
  let accumuloAperto = 0;

  for (let i = 0; i < membri.length; i++) {
    let m = membri[i];
    let targetOpen = (bustaAperta === i) ? spazioApertura : 0;
    m.openOffset = lerp(m.openOffset, targetOpen, 0.15);

    let y = startY + i * passoBase + accumuloAperto;
    posizioniY.push(y);
    accumuloAperto += m.openOffset;
  }

  bustaHover = -1;
  for (let i = membri.length - 1; i >= 0; i--) {
    let m = membri[i];
    let y = posizioniY[i];
    let tabX = margin + (width - margin * 2 - tabW) * m.tabPos;
    let nextY = (i < membri.length - 1) ? posizioniY[i + 1] : height;

    let sopraTab = mouseX >= tabX && mouseX <= tabX + tabW && mouseY >= y - tabH && mouseY <= y;
    let sopraCorpo = mouseX >= 0 && mouseX <= width && mouseY >= y && mouseY <= nextY;

    if (sopraTab || sopraCorpo) {
      bustaHover = i;
      break;
    }
  }

  for (let i = 0; i < membri.length; i++) {
    let m = membri[i];
    let y = posizioniY[i];
    let tabX = margin + (width - margin * 2 - tabW) * m.tabPos;

    let colBase = color(m.colore);
    let colFinale = (bustaHover === i) ? lerpColor(colBase, color(crema), 0.14) : colBase;

    push();

    noStroke();
    fill(0, 0, 0, 70);
    rect(0, y - 3, width, 6);

    fill(colFinale);
    stroke(sfondo);
    strokeWeight(1);

    beginShape();
    vertex(0, y);
    vertex(tabX, y);
    vertex(tabX + slant, y - tabH);
    vertex(tabX + tabW - slant, y - tabH);
    vertex(tabX + tabW, y);
    vertex(width, y);
    vertex(width, height + 50);
    vertex(0, height + 50);
    endShape(CLOSE);

    noStroke();
    fill(m.testoColore);
    textStyle(BOLD);
    textSize(textAnnotations);
    textAlign(CENTER, CENTER);
    text(m.nome, tabX + tabW / 2, y - tabH / 2 + 1);

    textStyle(NORMAL);
    textSize(textAnnotations - 1);
    textAlign(LEFT, TOP);
    text(nf(i + 1, 2) + " // TEAM", margin, y + 14);

    if (m.openOffset > 8) {
      drawContenutoBusta(m, y, m.openOffset);
    }

    pop();
  }
}

function drawContenutoBusta(m, yBusta, altezzaAperta) {
  push();

  let areaY = yBusta + 36;
  let areaH = max(60, altezzaAperta - 52);
  let fotoSize = min(120, areaH) * 1.35;
  let fotoX = width * 0.22;
  let testoX = fotoX + fotoSize + 36;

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
  textSize(textHeader - 4);
  text(m.nome, testoX, areaY + 4);

  textStyle(BOLD);
  textSize(textBody);
  text(m.ruolo.toUpperCase(), testoX, areaY + 32);

  textStyle(NORMAL);
  textSize(textAnnotations);
  text(m.descrizione, testoX, areaY + 58);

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
}// collegamento con style.css 
function loadStyle() {
  let css = getComputedStyle(document.documentElement);
  let text = (name) => css.getPropertyValue(name).trim();
  let number = (name) => parseFloat(text(name));

  let f = text("--font");
  if (f !== "") fontFamily = f;

  let m = number("--margine");
  if (!isNaN(m)) margin = m;
}

