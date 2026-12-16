// COLORI SITO
let header = "#1b1a14";
let sfondo = "#1b1a14";
let lineColor = "#5d5b56";
let crema = "#fdf6e3";
let carta = "#FAF9F6";      //colore delle pagine 


// elementi stile messi in style.css che vengono poi letti da loadStyle
let margin;
let fontFamily;

// dimensioni testi
let textHeader = 22;
let textBody = 14;
let textAnnotations = 12;

// dichiarazione
let headerHeight = 100;
let pronto = false;     //diventa true quando il setup ha finito
let libroAperto = 0;    //quale sezione è aperta (parte dalla prima)

// pulsanti per i click
let backButton = { x: 0, y: 0, w: 28, h: 24 };
let hoverIndietro = false;
let navButtons = [];
let libroHover = -1;    //libro dello scaffale sotto il mouse
let precBtn = null;     //freccia per il libro precedente
let succBtn = null;     //freccia per il libro successivo
let hoverFreccia = false;

// --- CONTENUTI: un libro per ogni sezione ---
// ogni sezione ha: etichetta (scritta sul dorso), titolo, paragrafi
let sezioni = [
  {
    etichetta: "INTRO",
    colore: "#90a6ba", //colore della copertina
    titolo: "BRINGING CENSORSHIP TO LIGHT",
    paragrafi: [
      "Through Forbidden Pages we aim to make visible and verifiable what often stays hidden: which books are removed, where it happens, and what reasons are given. Each ban on its own may look like a small, local decision: a title taken off a school shelf, a book excluded from a prison library. Seen together, these decisions reveal a much larger pattern, one that has grown rapidly in recent years and that affects what millions of people, especially students and incarcerated people, are allowed to read.",
      "Our website does not tell readers what to think about each case. Instead, it gives them the tools to look at the data themselves: to compare the reasons behind the bans, to see how they changed over time, and to discover that many of the removed titles are well-known stories that readers might have met at school or at home. We believe this matters because access to books shapes how people understand the world and each other: knowing which books are being removed, and why, is the first step to taking part in the debate about them."
    ]
  },
  {
    etichetta: "SOURCES",
    colore: "#9589a3", //colore della copertina
    titolo: "SOURCES",
    paragrafi: [
      "Forbidden Pages is based on the \"Banned Index,\" a dataset created and maintained by The Banned Index (bannedindex.org), represented by Lynda Hartup. Banned Index is a real-time, publicly accessible database that tracks book bans and challenges across the United States. Its goal is to make censorship traceable: every ban is sourced, verified and linked to its original documentation, so that anyone, from journalists to researchers to readers, can check where it comes from. Alongside individual bans, the project also follows the laws, lawsuits and organizations that shape which books reach readers.",
      "It includes 37,250 book ban records across the United States and Canada, most of them come from public trackers and monitoring groups, while legislative data comes from the LegiScan platform under a CC BY 4.0 license. We chose this source because its focus on verifiable, documented records matches the aim of our project."
    ]
  },
  {
    etichetta: "STRUCTURE",
    colore: "#9c6486", //colore della copertina
    titolo: "DATASET STRUCTURE",
    paragrafi: [
      "Each record in the dataset has a unique ID (ban id) and clear details about the banned book, including its title (book title) and author or editor (book author, or None / Unknown). It also records where and how the ban took place: the local institution (jurisdiction, such as a school district, prison department, or library system), the US state (state or province), the country (country), the level of administration (jurisdiction type), and the type of facility (ban type). Finally, each entry tracks the outcome (status), key dates (date reported, date effective, date resolved), the reason categories (reason categories), and a link to the original source (source url)."
    ]
  },
  {
    etichetta: "PROCESSING",
    colore: "#a14870", //colore della copertina
    titolo: "DATA PROCESSING",
    paragrafi: [
      "From the original 37,250 records we kept only those from the United States between 2000 and 2026, resulting in 35,723 ban records covering 19,994 distinct titles. Many records report more than one reason category: in those cases a book [appears on every shelf it belongs to / is placed on the shelf of its first reason]. Records with no reason at all were [excluded from the visualization / grouped under \"unspecified\"]."
    ]
  },
  {
    etichetta: "CATEGORIES",
    colore: "#af5556", //colore della copertina
    titolo: "READING THE CATEGORIES",
    paragrafi: [
      "Most reason categories come from challenges raised by parents, groups or officials. Two of them work differently. \"Legal compliance\" collects books removed to comply with state laws such as Texas SB 13 and Tennessee HB 843, without an individual challenge. \"Unspecified\" collects records where the source does not state a reason, mostly lists from the Texas prison system (TDCJ) and the Florida Department of Education."
    ]
  },
  {
    etichetta: "LIMITS",
    colore: "#ba6545", //colore della copertina
    titolo: "LIMITS OF THE RECORD",
    paragrafi: [
      "The dataset reflects significant geographic disparities in how book bans are documented. In states such as Florida and Texas, Freedom to Read Foundation members regularly submit Freedom of Information Act (FOIA) requests to build comprehensive records, whereas other states rely mostly on local press coverage. For this reason, the number of bans in each state shows how well it is documented, not necessarily how much censorship happens there. Recognizing these reporting asymmetries led us to narrow our scope exclusively to records within the United States. Two more limits should be kept in mind: most bans for sexual content, drugs or violence come from prison lists rather than schools, and most records do not say who requested the ban, so this information is not shown in the visualization."
    ]
  },
  {
    etichetta: "VISUAL",
    colore: "#c2713a", //colore della copertina
    titolo: "VISUAL ARCHITECTURE",
    paragrafi: [
      "After cleaning and organizing the data, we built a visual system with three levels of exploration, inspired by a physical library and an open book:",
      "The overview shows banned books in the United States arranged across ten shelves, each representing a main reason category. Every glyph stands for 50 [banned books / ban records], making it easy to compare different causes and filter the archive from 2000 to 2026 using the timeline on the right. The timeline is cumulative: selecting a year shows all bans recorded up to that year. A search bar lets users find any title and jump to its shelf, where the book is highlighted.",
      "Clicking on a shelf opens the second view, where each glyph represents a single banned book sorted alphabetically from A to Z. As shown in the Guide to Visual Decoding, the design of each book spine highlights key details about the ban:",
      "• Spine color shows the type of facility (ban type: school, prison, or public library); when a book was banned in more than one context, its spine shows a gradient of the corresponding colors;",
      "• Glyph height shows how often and how severely a book has been challenged, setting apart titles with repeated bans or permanent removals.",
      "Clicking on a single book opens the detail view, designed like an open book with neighboring volumes on either side. This view shows the total number of bans for that title, the breakdown of its reason categories, and a US map of the states where the book was challenged, along with a full timeline listing the date, status, district, and state of every ban."
    ]
  },
  {
    etichetta: "TOOLS",
    colore: "#d48c1e", //colore della copertina
    titolo: "TOOLS AND REFERENCE",
    paragrafi: [
      "The website was designed and coded with p5.js, HTML and CSS. Data were retrieved from Banned Index (bannedindex.org) on [date] and filtered to include only US records from 2000 to 2026.",
      "Hartup, L. (2026). Banned Index: A real-time database of US book bans and library restrictions. Retrieved [date], from https://bannedindex.org."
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
  pronto = true;
}

function draw() {
  if (!pronto) return; //aspetta che il setup abbia caricato font e stile
   drawingContext.wordSpacing = "-3px"; //parole più vicine in tutte le scritte del canvas

  background(sfondo);
  noStroke();

  drawScaffaleIndice();
  drawLibroAperto();
  drawIntestazione();

  // compare la mano sopra i pulsanti cliccabili
  if (hoverIndietro || sopraNavMenu() || libroHover !== -1 || hoverFreccia) {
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

// --- COLONNA A SINISTRA: uno scaffale con un libro per ogni sezione ---
function drawScaffaleIndice() {
  let libroW = 26;
  let spazio = 4;
  let baseY = headerHeight + margin + 230; //altezza della mensola
  let x = margin;

  push();

  // titolo della colonna
  noStroke();
  fill(crema);
  textStyle(BOLD);
  textSize(textAnnotations);
  textAlign(LEFT, TOP);
  text("INDEX", margin, headerHeight + margin);

  libroHover = -1;

  for (let i = 0; i < sezioni.length; i++) {
    let h = 150 + (i % 3) * 18;   //altezze un po' diverse, come in una vera libreria

    // se il mouse è sopra il libro, il libro si alza un po'
    let sopra = mouseX > x && mouseX < x + libroW && mouseY > baseY - h - 10 && mouseY < baseY;
    if (sopra && i !== libroAperto) {
      libroHover = i;
    }
    // il libro si alza quando il mouse è sopra e resta alzato se è quello aperto
    let alza = 0;
    if (sopra || i === libroAperto) {
      alza = 10;
    }

    noStroke();
    fill(sezioni[i].colore);
    rect(x, baseY - h - alza, libroW, h);

    // etichetta ruotata sul dorso
    push();
    translate(x + libroW / 2, baseY - alza - 10);
    rotate(-HALF_PI);
    fill(255);
    textStyle(BOLD);
    textSize(textAnnotations - 2);
    textAlign(LEFT, CENTER);
    text(nf(i + 1, 2) + "  " + sezioni[i].etichetta, 0, 0);
    pop();

    x = x + libroW + spazio;
  }

  // mensola
  stroke(crema);
  strokeWeight(3);
  line(margin - 6, baseY + 1, x + 2, baseY + 1);

  // testo sotto lo scaffale
  noStroke();
  fill(255);
  textStyle(NORMAL);
  textSize(textAnnotations);
  textAlign(LEFT, TOP);
  text(sezioni[libroAperto].titolo, margin, baseY + 18, larghezzaColonna() - margin * 2);

  fill(lineColor);
  text("Take a book from the shelf\nto open it.", margin, baseY + 60);

  pop();
}

// larghezza della colonna a sinistra
function larghezzaColonna() {
  return margin * 2 + sezioni.length * 30 + 20;
}

// --- IL LIBRO APERTO AL CENTRO (costruito come la scheda libro) ---
function drawLibroAperto() {
  let colonna = larghezzaColonna();
  let spazioLibero = width - colonna;
  let s = sezioni[libroAperto];
  let colLibro = s.colore;

  //blocco del libro
  let boxW = min(spazioLibero - 180, 1000);      //lascia spazio per le frecce ai lati
  let boxH = (height - headerHeight) * 0.85;
  let boxX = colonna + (spazioLibero - boxW) / 2;
  let boxY = (height - boxH - headerHeight - 30) / 2 + headerHeight;

  push();

  //copertina libro
  noStroke();
  fill(colLibro);
  rect(boxX, boxY, boxW, boxH, 4);

  //pagine
  let bordo = 30;
  let pagW = (boxW - bordo * 2) / 2;
  let pagH = boxH - (bordo - 16) * 2;
  let pagY = boxY + bordo - 16;

  fill(carta);
  rect(boxX + bordo, pagY, pagW, pagH);
  rect(boxX + bordo + pagW, pagY, pagW, pagH);

  //paginette ai lati
  for (let i = 1; i < 6; i++) {
    rect(boxX + bordo - 4 * i, pagY, bordo / 10, pagH);
  }
  for (let i = 1; i < 6; i++) {
    rect(boxX + pagW * 2 + bordo + 4 * i - 3, pagY, bordo / 10, pagH);
  }

  //linea centrale
  stroke(colLibro);
  strokeWeight(2);
  line(boxX + bordo + pagW, pagY, boxX + bordo + pagW, pagY + pagH);
  noStroke();

  //titolo e sottotitolo (come titolo e autore nella scheda libro)
  let paginaSxX = boxX + bordo + 40;
  let paginaDxX = boxX + bordo + pagW + 40;
  let spazioTesto = pagW - 80;

  fill(sfondo);
  textAlign(LEFT, TOP);
  textSize(textBody + 4);
  textStyle(BOLD);
  let interlineaTitolo = (textHeader - 4) * 1.25;
  let righeTitolo = dividiInRighe(s.titolo, spazioTesto);
  let titoloY = boxY + bordo + 7;
  for (let i = 0; i < righeTitolo.length; i++) {
    text(righeTitolo[i], paginaSxX, titoloY + i * interlineaTitolo);
  }
  let sottotitoloY = titoloY + righeTitolo.length * interlineaTitolo + 5;

  textSize(textAnnotations);
  textStyle(NORMAL);
  text("by Forbidden Pages", paginaSxX, sottotitoloY);

  stroke(sfondo);
  strokeWeight(1);
  line(paginaSxX, sottotitoloY + 30, paginaSxX + spazioTesto, sottotitoloY + 30);
  noStroke();

  //testo diviso tra pagina sinistra e destra
  let inizioSx = sottotitoloY + 50;
  let inizioDx = pagY + 40;
  let fine = pagY + pagH - 30;

  // se il testo non ci sta, si rimpicciolisce un po' (fino a 9 pixel)
  let dimensione = textAnnotations;
  let interlinea = 0;
  let righe = [];
  let maxSx = 0;
  while (true) {
    textSize(dimensione);
    interlinea = dimensione * 1.6;
    righe = righeDellaSezione(s, spazioTesto);
    maxSx = floor((fine - inizioSx) / interlinea);
    let maxDx = floor((fine - inizioDx) / interlinea);
    if (righe.length <= maxSx + maxDx || dimensione <= 9) {
      break;
    }
    dimensione = dimensione - 1;
  }

  fill(sfondo);
  let rigaDx = 0;
  for (let j = 0; j < righe.length; j++) {
    if (j < maxSx) {
      text(righe[j], paginaSxX, inizioSx + j * interlinea);
    } else {
      // la pagina destra non comincia con una riga vuota
      if (rigaDx === 0 && righe[j] === "") {
        continue;
      }
      text(righe[j], paginaDxX, inizioDx + rigaDx * interlinea);
      rigaDx++;
    }
  }

  pop();

  //freccine per cambiare libro (come nella scheda libro)
  //sx, non c'è se è il primo libro
  precBtn = null;
  succBtn = null;
  fill(255);
  noStroke();
  if (libroAperto > 0) {
    triangle(boxX - 75, boxY + boxH / 2, boxX - 50, boxY + boxH / 2 - 20, boxX - 50, boxY + boxH / 2 + 20);
    precBtn = { x: boxX - 75, y: boxY + boxH / 2 - 20, w: 25, h: 40 };
  }
  //dx, non c'è se è l'ultimo libro
  if (libroAperto < sezioni.length - 1) {
    triangle(boxX + boxW + 75, boxY + boxH / 2, boxX + boxW + 50, boxY + boxH / 2 - 20, boxX + boxW + 50, boxY + boxH / 2 + 20);
    succBtn = { x: boxX + boxW + 50, y: boxY + boxH / 2 - 20, w: 25, h: 40 };
  }
  hoverFreccia = sopraBottone(precBtn) || sopraBottone(succBtn);
}

// mette in un unico elenco le righe di tutti i paragrafi di una sezione
function righeDellaSezione(s, larghezza) {
  let righe = [];
  for (let p = 0; p < s.paragrafi.length; p++) {
    let righeParagrafo = dividiInRighe(s.paragrafi[p], larghezza);
    for (let r = 0; r < righeParagrafo.length; r++) {
      righe.push(righeParagrafo[r]);
    }
    if (p < s.paragrafi.length - 1) {
      righe.push(""); //riga vuota tra un paragrafo e l'altro
    }
  }
  return righe;
}

// controlla se il mouse è sopra un pulsante (se il pulsante esiste)
function sopraBottone(b) {
  if (b === null) {
    return false;
  }
  return mouseX >= b.x && mouseX <= b.x + b.w && mouseY >= b.y && mouseY <= b.y + b.h;
}

// apre un altro libro
function apriLibro(i) {
  if (i < 0 || i >= sezioni.length) {
    return; //non esiste un libro prima del primo o dopo l'ultimo
  }
  libroAperto = i;
}

// divide un testo lungo in righe che stanno dentro "larghezza"
function dividiInRighe(testo, larghezza) {
  let parole = testo.split(" ");
  let righe = [];
  let riga = "";

  for (let i = 0; i < parole.length; i++) {
    let prova = (riga === "") ? parole[i] : riga + " " + parole[i];
    if (textWidth(prova) > larghezza && riga !== "") {
      righe.push(riga);      //la riga è piena: la salvo
      riga = parole[i];      //e ne comincio una nuova
    } else {
      riga = prova;
    }
  }
  righe.push(riga);
  return righe;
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

function keyPressed() {
  // frecce della tastiera per passare al libro prima o dopo
  if (keyCode === RIGHT_ARROW) {
    apriLibro(libroAperto + 1);
  }
  if (keyCode === LEFT_ARROW) {
    apriLibro(libroAperto - 1);
  }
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

  // click su un libro dello scaffale: si apre al centro
  if (libroHover !== -1) {
    apriLibro(libroHover);
    return;
  }

  // click sulle frecce ai lati del libro
  if (sopraBottone(precBtn)) {
    apriLibro(libroAperto - 1);
    return;
  }
  if (sopraBottone(succBtn)) {
    apriLibro(libroAperto + 1);
    return;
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
