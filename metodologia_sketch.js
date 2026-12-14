// ---COLORI SITO---
let header = "#2d2c2a";
let sfondo = "#191b14";
let coloreHover = "#23251c";
let lineColor = "#2d2c2a";
let crema = "#fdf6e3";

// elementi stile messi in style.css che vengono poi letti da loadStyle
let margin;
let fontFamily;

// dimensioni testi
let textHeader = 22;
let textBody = 14;
let textAnnotations = 12;

// dichiarazione
let headerHeight = 100;
let scrollY = 0;
let maxScroll = 0;

// pulsanti per i click
let backButton = { x: 0, y: 0, w: 28, h: 24 };
let hoverIndietro = false;
let navButtons = [];

// --- CONTENUTI DEI RIQUADRI ---
let sezioni = [
  {
    lato: "left",
    titolo: "BRINGING CENSORSHIP TO LIGHT",
    righe: [
      "Through Forbidden Pages we aim to make visible and verifiable",
      "what often stays hidden: which books are removed, where it",
      "happens, and what reasons are given."
    ]
  },
  {
    lato: "right",
    titolo: "SOURCES",
    righe: [
      "Forbidden Pages is based on the dataset “Banned Index”, created",
      "and maintained by The Banned Index (bannedindex.org),",
      "represented by Lynda Hartup. It includes 37,250 book ban records",
      "across the United States and Canada; most of them come from",
      "public trackers and monitoring groups, while legislative data",
      "comes from the LegiScan platform under a CC BY 4.0 license."
    ]
  },
  {
    lato: "left",
    titolo: "DATASET STRUCTURE",
    righe: [
      "Each record in the dataset has a unique ID (ban_id) and clear",
      "details about the banned book, including its title (book_title)",
      "and author or editor (book_author, or None / Unknown). It also",
      "records where and how the ban took place: the local institution",
      "(jurisdiction, such as a school district, prison department, or",
      "library system), the US state (state_or_province), the country",
      "(country), the level of administration (jurisdiction_type), and",
      "the type of facility (ban_type). Finally, each entry tracks the",
      "outcome (status), key dates (date_reported, date_effective,",
      "date_resolved), the reason categories (reason_categories), and a",
      "link to the original source (source_url)."
    ]
  },
  {
    lato: "right",
    titolo: "DATASET LIMITS",
    righe: [
      "The dataset reflects significant geographic disparities in how",
      "book bans are documented. In states such as Florida and Texas,",
      "Freedom to Read Foundation members regularly submit Freedom of",
      "Information Act (FOIA) requests to build comprehensive records,",
      "whereas other states rely mostly on local press coverage.",
      "Recognizing these reporting asymmetries led us to narrow our",
      "scope exclusively to records within the United States."
    ]
  },
  {
    lato: "left",
    titolo: "VISUAL ARCHITECTURE",
    righe: [
      "After cleaning and organizing the data, we built a visual system",
      "with three levels of exploration, inspired by a physical library",
      "and an open book:",
      "",
      "The overview shows banned books in the United States arranged",
      "across ten shelves, each representing a main reason category.",
      "Every glyph stands for 50 banned books, making it easy to",
      "compare different causes and filter the archive from 2000 to 2026",
      "using the timeline on the right.",
      "",
      "Clicking on a shelf opens the second view, where each glyph",
      "represents a single banned book sorted alphabetically from A to Z.",
      "As shown in the Guide to Visual Decoding, the design of each book",
      "spine highlights key details about the ban:",
      "• Spine color shows the type of facility (ban_type: school,",
      "  prison, or public library);",
      "• Glyph height shows how often and how severely a book has been",
      "  challenged, setting apart titles with repeated bans or permanent",
      "  removals.",
      "",
      "Clicking on a single book opens the detail view, designed like an",
      "open book with neighboring volumes on either side. This view",
      "shows the total number of bans for that title, the breakdown of",
      "its reason categories, and a US map of the states where the book",
      "was challenged, along with a full timeline listing the date,",
      "status, district, and state of every ban."
    ]
  }
];


async function setup() {
  loadStyle();

  // font
  await document.fonts.load("12px 'Roboto Mono'");
  await document.fonts.load("700 30px 'Roboto Mono'"); // grassetto

  createCanvas(windowWidth, windowHeight);
  textFont(fontFamily);
}

function draw() {
  background(sfondo);
  noStroke();

  drawContenuto();
  drawIntestazione();

  // compare la mano sopra i pulsanti cliccabili
  if (hoverIndietro || sopraNavMenu()) {
    cursor(HAND);
  } else {
    cursor(ARROW);
  }
}

// serve a ridimensionare il canvas quando si ridimensiona la finestra del browser
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function drawIntestazione() {
  let midY = margin + 10;

  push();
  // --- BARRA SUPERIORE ---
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

  // barra di ricerca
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

  // lente d'ingrandimento
  noFill();
  stroke(lineColor);
  strokeWeight(1.3);
  let cx = searchX + searchW - 18;
  let cy = midY - 1;
  circle(cx, cy, 9);
  line(cx + 3.5, cy + 3.5, cx + 7, cy + 7);

  // menu a destra
  noStroke();
  fill(255);
  textStyle(BOLD);
  textSize(textBody);
  textAlign(LEFT, CENTER);

  let navLabels = ["HOME", "TEAM", "METHODOLOGY"];
  let navUrls = ["libreria.html", "team.html", "methodology.html"];
  navButtons = [];

  let itemx = width - margin;
  for (let i = navLabels.length - 1; i >= 0; i--) {
    let w = textWidth(navLabels[i]);
    itemx -= w;
    text(navLabels[i], itemx, midY);
    navButtons.push({ x: itemx, y: midY - 12, w: w, h: 24, url: navUrls[i] });
    itemx -= 45;
  }

  // --- BARRA INFERIORE ---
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
  text("METHODOLOGY", margin + 48, midY + 48);

  pop();
}

// disegna un rettangolo con gli angoli concavi arrotondati
function disegnaCornice(x, y, w, h, r) {
  beginShape();
  // lato alto
  vertex(x + r, y);
  vertex(x + w - r, y);
  // angolo alto-destra
  for (let a = PI; a >= HALF_PI; a -= 0.15) {
    vertex(x + w + cos(a) * r, y + sin(a) * r);
  }
  // lato destro
  vertex(x + w, y + r);
  vertex(x + w, y + h - r);
  // angolo basso-destra
  for (let a = -HALF_PI; a >= -PI; a -= 0.15) {
    vertex(x + w + cos(a) * r, y + h + sin(a) * r);
  }
  // lato basso
  vertex(x + w - r, y + h);
  vertex(x + r, y + h);
  // angolo basso-sinistra
  for (let a = 0; a >= -HALF_PI; a -= 0.15) {
    vertex(x + cos(a) * r, y + h + sin(a) * r);
  }
  // lato sinistro
  vertex(x, y + h - r);
  vertex(x, y + r);
  // angolo alto-sinistra
  for (let a = HALF_PI; a >= 0; a -= 0.15) {
    vertex(x + cos(a) * r, y + sin(a) * r);
  }
  endShape(CLOSE);
}

function drawContenuto() {
  let boxW = min(width * 0.42, 550);
  let spazioY = 85; // distanza verticale tra le cornici
  let interlinea = 18;
  let padX = 28;
  let padTop = 24;
  let padBottom = 24;
  let titoloH = 28;

  //calcola altezza totale per bloccare lo scorrimento
  let altezzaTotale = margin + 24;
  for (let i = 0; i < sezioni.length; i++) {
    let boxH = padTop + titoloH + sezioni[i].righe.length * interlinea + padBottom;
    altezzaTotale = altezzaTotale + boxH + spazioY;
  }
  let visibleH = height - headerHeight;
  maxScroll = max(0, altezzaTotale - visibleH);
  scrollY = constrain(scrollY, 0, maxScroll);

  //salva le coordinate di ciascun box per disegnare prima il nastro e poi i riquadri
  let boxList = [];
  let y = headerHeight + margin + 24 - scrollY;

  for (let i = 0; i < sezioni.length; i++) {
    let boxH = padTop + titoloH + sezioni[i].righe.length * interlinea + padBottom;
    let boxX = margin + 35;
    if (sezioni[i].lato === "right") {
      boxX = width - margin - 35 - boxW;
    }
    boxList.push({ x: boxX, y: y, w: boxW, h: boxH, lato: sezioni[i].lato });
    y = y + boxH + spazioY;
  }

  push();

  // --- NASTRO DI COLLEGAMENTO ---
  push();
  noFill();
  stroke(crema);
  strokeCap(ROUND);

  for (let i = 0; i < boxList.length - 1; i++) {
    let a = boxList[i];
    let b = boxList[i + 1];

    let x1 = a.lato === "right" ? a.x + 80 : a.x + a.w - 15;
    let y1 = a.y + a.h * 0.65;

    let x2 = b.lato === "left" ? b.x + b.w - 120 : b.x + 120;
    let y2 = b.y + 15;

    //controlla che tutte le coordinate siano numeri validi per non dare errore
    if ([x1, y1, x2, y2].every(Number.isFinite)) {
      let cx1 = (x1 + x2) / 2;
      let cy1 = y1 - 25;
      let cx2 = (x1 + x2) / 2;
      let cy2 = y2 - 20;

      strokeWeight(14);
      bezier(x1, y1, cx1, cy1, cx2, cy2, x2, y2);
    }
  }
  pop();

  // --- RIQUADRI CON DOPPIA CORNICE ---
  for (let i = 0; i < sezioni.length; i++) {
    let c = boxList[i];

    // cornice esterna
    fill(header);
    stroke(crema);
    strokeWeight(1.5);
    disegnaCornice(c.x, c.y, c.w, c.h, 18);

    // filetto interno
    noFill();
    stroke(crema);
    strokeWeight(1);
    disegnaCornice(c.x + 6, c.y + 6, c.w - 12, c.h - 12, 15);

    // titolo del box
    noStroke();
    fill(crema);
    textStyle(BOLD);
    textSize(textBody);
    textAlign(LEFT, TOP);
    text(sezioni[i].titolo, c.x + padX, c.y + padTop);

    // righe di testo
    fill(255);
    textStyle(NORMAL);
    textSize(textAnnotations);
    let rigaY = c.y + padTop + titoloH;
    for (let j = 0; j < sezioni[i].righe.length; j++) {
      text(sezioni[i].righe[j], c.x + padX, rigaY + j * interlinea);
    }
  }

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

function mouseWheel(event) {
  scrollY = scrollY + event.delta;
  return false; // evita lo scroll dell'intera pagina web
}

function mousePressed() {
  // click sulle voci del menu in alto
  for (let i = 0; i < navButtons.length; i++) {
    let b = navButtons[i];
    if (mouseX >= b.x && mouseX <= b.x + b.w && mouseY >= b.y && mouseY <= b.y + b.h) {
      window.location.href = b.url;
      return;
    }
  }

  // click sul pulsante indietro
  if (hoverIndietro) {
    window.location.href = "libreria.html";
  }
}

// Legge da style.css
function loadStyle() {
  let css = getComputedStyle(document.documentElement);
  let text = (name) => css.getPropertyValue(name).trim();
  let number = (name) => parseFloat(text(name));

  fontFamily = text("--font");
  margin = number("--margine");
}
