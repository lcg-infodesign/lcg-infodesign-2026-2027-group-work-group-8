// ---CATEGORIE BAN---
// A sx il valore di "reason_categories" del CSV e a dx il nome che viene sul sito
let reasoncategories = {
  language_profanity:      "LANGUAGE PROFANITY",
  religious_objection:     "RELIGIOUS THEMES",
  drug_or_alcohol_content: "DRUG OR ALCOHOL",
  violence:                "VIOLENCE",
  lgbtq_themes:            "LGBTQ+ THEMES",
  political_content:       "POLITICAL CONTENT",
  racial_themes:           "RACIAL THEMES",
  legal_compliance:        "LEGAL COMPLIANCE",
  unspecified:             "UNSPECIFIED",
  sexual_content:          "SEXUAL CONTENT"
};

//elenco delle chiavi di reasoncategories
let reasonKeys = ["drug_or_alcohol_content", "language_profanity", "legal_compliance", "lgbtq_themes", "political_content", "racial_themes", "religious_objection", "sexual_content", "violence", "unspecified"
];

//STATI
let stateKeys = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA",
  "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD",
  "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ",
  "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC",
  "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY"
];

// COLORI SITO
let header = "#1b1a14";
let sfondo = "#1b1a14";
let coloreHover = "#212120";
let lineColor = "#5d5b56";

//contesti di censura
let colSchool = "#90a6ba"; //scuola
let colPublic = "#d58c1e"; //biblioteca pubblica
let colPrison = "#a2416a"; //prigione //#454668
let colMultiple = "#734b3c"; //più contesti insieme

// elementi stile messi in style.css che vengono poi letti da loadStyle
let margin, bookGap, shelfHeight;
let fontFamily;

//dimensioni testi
let textHeader = 22;
let textBody = 14;
let textAnnotations = 12;

//dichiarazione
let headerHeight = 100;
let timeline = 170;    
let bookWidth = 8;   
let ultimaBookWidth = 8; //ultima larghezza del libro, per capire se è cambiata e ricalcolare il layout    

//categoria passata nell'URL
let selectedLibreria; //chiave passata
let selectedName; //nome da mostrare

//dati
let rows = [];          //una voce per ogni riga valida del CSV {id, title, reasons, context}
let libri = [];         //libri della categoria messi in ordine alfabetico
let lettere = [];       //le lettere sullo scaffale

//misure della libreria
let rowH = 70;          //altezza di una riga di scaffale (libri + tavola)
let letteraW = 34;       //spazio occupato dalla lettera prima di ogni gruppo
let bookMinH = 45;      //altezza del libro con una sola censura
let areaLeft = 0;       //dove iniziano i libri
let areaRight = 0;      //dove finiscono i libri
let nRighe = 1;         //quante righe di scaffale servono
let scrollY = 0;        //scorrimento verticale della libreria

//legenda
let legendaAperta = true;
let legendH = 70;

//pulsanti per i click
let backButton = { x: 0, y: 0, w: 0, h: 0 };
let guideButton = { x: 0, y: 0, w: 0, h: 0 };
let hoverIndietro = false; //true se il mouse è sopra il pulsante indietro
let menuButtons = []; // [{ label, x, y, w, h }]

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
let libroEvidenziato = null; //libro trovato con la ricerca: resta pieno, gli altri si spengono
let vaiAlLibro = false;      //true finché la vista non è stata portata sul libro trovato

async function setup() {
  loadStyle();
  //font
  //roboto
  await document.fonts.load("12px 'Roboto Mono'");
  await document.fonts.load("700 30px 'Roboto Mono'"); //grassetto

  //mappa
  await caricaBaseMappa()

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
    /*if (reasons.length === 0) {
      reasons.push("unspecified");
    }*/ //se la motivazione è vuota finisce in unspecified

    // contesto della censura: school, prison, public_library
    let context = (data.getString(row, "ban_type") || "").trim();
    if (context === "higher_ed") { //se il contesto è higher_ed, lo conto in school
      context = "school";
    }

    //oggetto pulito per riga con id, titolo, autore, motivazione, contesto, anno
    rows.push({
      id: data.getString(row, "book_id"),
      title: (data.getString(row, "book_title") || "").trim(),
      author: (data.getString(row, "book_author") || "Unknown author").trim(),
      reasons: reasons,
      context: context,
      year: year, //serve alla linea del tempo
      state: (data.getString(row, "state_or_province") || "").trim(),
      date: (data.getString(row, "date_reported") || "").trim(),
      status: (data.getString(row, "status") || "").trim(),
      jurisdiction: (data.getString(row, "jurisdiction") || "").trim()
    });

  }

  createCanvas(windowWidth, windowHeight);
  textFont(fontFamily);
  
  //barra di ricerca: una casella di testo appoggiata sopra la barra disegnata
  barraRicerca = createInput("");                          //crea la casella, vuota
  barraRicerca.attribute("placeholder", "Find any book"); //scritta che si vede quando è vuota
  barraRicerca.class("ricerca");                           //lo stile è in style.css
  barraRicerca.input(cercaLibri);                          //a ogni lettera scritta parte cercaLibri
  posizionaRicerca();                                      //la mette sopra la barra disegnata

  const params = getURLParams();

  //categoria passata nell'URL
  selectedLibreria = decodeURIComponent(params['reason'] || '');
  //nome da mostrare
  selectedName = reasoncategories[selectedLibreria];

  //anno passato nell'URL dalla libreria principale
  let annoUrl = parseInt(decodeURIComponent(params['anno'] || '2026')); //se non c'è l'anno nell'URL, si prende 2026
  if (!isNaN(annoUrl)) {
    annoSelezionato = constrain(annoUrl, annoInizio, annoFine);
    ruota = annoSelezionato; //la rotella parte già sull'anno giusto
  }

  buildLibri();
  layoutLibri();
  
 //libro passato nell'URL dalla ricerca: lo evidenzio
  let idLibro = params['libro'];           //id del libro scritto nell'URL (undefined se non c'è)
  if (idLibro !== undefined) {             //solo se si arriva dalla ricerca
    for (let i = 0; i < libri.length; i++) {
      if (libri[i].id === idLibro) {       //è questo il libro cercato?
        libroEvidenziato = libri[i];       //sì: lo evidenzio (gli altri libri diventano spenti)
        vaiAlLibro = true;                 //e porto la vista sulla sua riga
      }
    }
  }
}

function draw() {
   drawingContext.wordSpacing = "-3px"; //parole più vicine in tutte le scritte del canvas
  background(sfondo);
  noStroke();
  textAlign(LEFT, BOTTOM);

  //prima la libreria, poi tutto il resto sopra, così quando si scorre i libri passano sotto il titolo e l'intestazione
  drawLibreria();
  drawTitoloScaffale();
  drawTimeline();

  if (libroSelezionato !== null) {
    filter(BLUR, 4); //sfoca lo sfondo già disegnato
  }
  
  drawLegenda();
  drawIntestazione();

  drawSchedaLibro(); //se c'è un libro selezionato, disegna la scheda libro nitidas
  drawRisultati(); //lista dei risultati della ricerca, per ultima così sta sopra tutto


  //compare la mano sopra i pulsanti e i libri cliccabili
  if (sopraBottone(backButton) || sopraBottone(guideButton) || sopraTimeline() || 
     (libroSelezionato === null && mouseY > shelfTopY() && trovaLibroSottoMouse() !== null) ||
     (libroSelezionato !== null && sopraBottoneChiudiScheda()) ||
     sopraBottone(precBtn) || sopraBottone(succBtn) || voceMenuSottoMouse() !== null) {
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
  // ---BARRA SUPERIORE---
  noStroke();
  fill(header);
  rect(0, 0, width, headerHeight);

  fill(255);

  //titolo e sottotitolo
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

  //barra di ricerca
  let searchX = width * 0.34;
  let searchW = width * 0.33;
  let searchH = 28;
  fill(sfondo);
  stroke(lineColor);
  rect(searchX, midY - searchH / 2, searchW, searchH, 8);

 
  //lente d'ingrandimento
  noFill();
  stroke(lineColor);
  strokeWeight(1.3);
  let cx = searchX + searchW - 18;
  let cy = midY - 1;
  circle(cx, cy, 9);
  line(cx + 3.5, cy + 3.5, cx + 7, cy + 7);

  //menu a destra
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
  text("Click on an individual book to discover its censorship.", margin+48, midY+48);

  textStyle(BOLD);
  textSize(textAnnotations);
  textAlign(RIGHT, CENTER);
  text("BOOK LEGEND", width-margin-20, midY+48);

  //freccina legenda
  if(legendaAperta === true){
    fill(255);
    triangle (width-margin, midY+51, width-margin-10, midY+51, width-margin-5, midY+43);
  } else {
    fill(255);
    triangle (width-margin, midY+43, width-margin-10, midY+43, width-margin-5, midY+51);
  }
  

  //area cliccabile
  let testoGuidaW = textWidth("BOOK LEGEND");
  let btnW = testoGuidaW + 30;
  let btnX = width - margin - btnW; 
  let btnY = midY + 33;
  let btnH = 30;
  
  guideButton = { x: btnX, y: btnY, w: btnW, h: btnH };

  pop();
}

function buildLibri() {
  // per ogni libro (book_id) metto insieme titolo, autore, numero di censure, contesti e motivazioni, su tutte le sue righe
  let libriById = {};
  let ids = []; //elenco dei book_id incontrati

  for (let i = 0; i < rows.length; i++) {
    let r = rows[i];
    if (r.year > annoSelezionato) continue; //linea del tempo: solo le censure fino all'anno scelto
    if (libriById[r.id] === undefined) { //se il libro non c'è ancora, lo creo
      libriById[r.id] = {id: r.id, title: r.title, author: r.author, nBans: 0, tipi: {}, motivi: {}, nBanMotivi: {}, stati: {}, history: [] };
      ids.push(r.id);
    }
    let libro = libriById[r.id];
    libro.nBans = libro.nBans + 1; //ogni riga è una censura
    if (r.state !== "" && r.state === "Federal") {
      for (let s = 0; s < stateKeys.length; s++) {
        let k = stateKeys[s];
        libro.stati[k] = (libro.stati[k] || 0) + 1;
      }
    } else {
      libro.stati[r.state] = (libro.stati[r.state] || 0) + 1; //numero censure nello stato
    }
    if (r.context !== "") {
      libro.tipi[r.context] = true; //segno in quale contesto è stato censurato
    }
    for (let k = 0; k < r.reasons.length; k++) {
      libro.motivi[r.reasons[k]] = true; //segno le motivazioni
      let nBanMotivo = r.reasons[k];
      libro.nBanMotivi[nBanMotivo] = (libro.nBanMotivi[nBanMotivo] || 0) + 1;
    }
    libro.history.push({
      date: r.date || "",
      status: r.status || "",
      jurisdiction: r.jurisdiction || ""
    });
  }

  // tengo solo i libri di questa categoria
  libri = [];
  let maxBans = 1;
  for (let i = 0; i < ids.length; i++) {
    let libro = libriById[ids[i]];

    //quante motivazioni ha il libro?
    let nMot = 0;
    for (let k = 0; k < reasonKeys.length; k++) {
      if (libro.motivi[reasonKeys[k]] === true) {
        nMot = nMot + 1;
      }
    }

    // "unspecified" conta solo se è l'unica motivazione del libro
    let dentro = false;
    if (selectedLibreria === "unspecified") {
      dentro = (libro.motivi["unspecified"] === true && nMot === 1);
    } else {
      dentro = (libro.motivi[selectedLibreria] === true);
    }
    if (dentro === false) continue;

    //lettera dello scaffale, che indica la prima lettera del titolo. (# se inizia per simboli o numeri)
    let primo = libro.title.charAt(0).toUpperCase(); //per rendere la prima lettera del titolo maiuscola
    libro.lettera = "#";
    if (primo >= "A" && primo <= "Z") {
      libro.lettera = primo;
    }
    libro.chiave = libro.lettera + "|" + libro.title.toLowerCase(); //serve a ordinare creando una chiave univoca per libro

    //colori: uno per ogni contesto in cui è stato censurato
    libro.colori = [];
    if (libro.tipi["school"] === true) { libro.colori.push(colSchool); }
    if (libro.tipi["public_library"] === true) { libro.colori.push(colPublic); }
    if (libro.tipi["prison"] === true) { libro.colori.push(colPrison); }

    //colore unico (serve alla scheda libro)
    if (libro.colori.length === 0) {
      libro.colore = lineColor;      //nessun contesto noto
    } else if (libro.colori.length === 1) {
      libro.colore = libro.colori[0]; //un solo contesto
    } else {
      libro.colore = colMultiple;     //più contesti
    }

    libri.push(libro);
    if (libro.nBans > maxBans) {
      maxBans = libro.nBans;
    }
  }

  // altezza: più censure ha avuto il libro, più è alto, in scala logaritmica, perché pochi libri hanno moltissime censure
  let bookMaxH = rowH - shelfHeight - 10;
  for (let i = 0; i < libri.length; i++) {
    let t = 0;
    if (maxBans > 1) {
      t = log(libri[i].nBans) / log(maxBans); //da 0 (una censura) a 1 (il massimo)
    }
    libri[i].h = bookMinH + (bookMaxH - bookMinH) * t;
  }

  // ordine alfabetico, insertion sort. Ogni lettera iniziale di un libro viene confrontata con le precedenti
  for (let i = 1; i < libri.length; i++) {
    let corrente = libri[i];
    let j = i - 1;
    while (j >= 0 && libri[j].chiave > corrente.chiave) {
      libri[j + 1] = libri[j]; //sposto a destra i libri che vengono dopo
      j = j - 1;
    }
    libri[j + 1] = corrente;
  }
}

// LAYOUT: in che riga e a che x sta ogni libro

function layoutLibri() {
  areaLeft = margin + shelfHeight + 6;
  areaRight = width - margin - timeline - shelfHeight - 6;

  let slot = bookWidth + bookGap;
  let x = areaLeft;
  let riga = 0;
  let letteraCorrente = "";
  lettere = [];

  for (let i = 0; i < libri.length; i++) {
    let libro = libri[i];

    // nuova lettera, la scrivo e lascio un po' di spazio prima del gruppo
    if (libro.lettera !== letteraCorrente) {
      letteraCorrente = libro.lettera;
      if (x + letteraW + slot > areaRight) { //la lettera e il primo libro devono stare sulla stessa riga
        riga = riga + 1;
        x = areaLeft;
      }
      lettere.push({ lettera: libro.lettera, x: x + letteraW / 2, riga: riga });
      x = x + letteraW;
    }

    // se il libro non entra, va a capo
    if (x + bookWidth > areaRight) {
      riga = riga + 1;
      x = areaLeft;
    }
    libro.x = x;
    libro.riga = riga;
    x = x + slot;
  }

  nRighe = riga + 1;
}

// DISEGNO

//y dove inizia la scritta del titolo (si abbassa se la legenda è aperta)
function titleTopY() {
  let y = headerHeight + margin;
  if (legendaAperta) {
    y = y + legendH;
  }
  return y;
}

//y dove inizia la libreria
function shelfTopY() {
  return titleTopY() + 46;
}

function drawLibreria() {
  //dove inizia la libreria
  let baseTop = headerHeight + margin + 46;
  let top = shelfTopY();
  let bottom = height - margin;
  let visibleH = bottom - baseTop;
  let spazioOrizzontale = (width - margin * 2 - timeline - shelfHeight * 2); //spazio vuoto per scaffale

  if (nRighe <= 7) {
    //se ci sono 7 righe o meno, si vedono 7 scaffali
    nRighe = 7;
  }
  rowH = (visibleH - shelfHeight) / 7;

  //se la legenda è aperta, tutto si sposta in basso
  let extraLegenda = legendaAperta ? legendH : 0;
  let contentH = shelfHeight * 2 + nRighe * rowH + extraLegenda; //altezza libreria

  //scorrimento verticale, non si può andare oltre l'inizio e la fine
  let maxScroll = max(0, contentH - visibleH);
  scrollY = constrain(scrollY, 0, maxScroll);

  let shelfRight = width - margin - timeline;

  push();

  //cornice della libreria: bordo sinistro, destro e superiore (2)
  stroke(lineColor);
  fill(header);
  rect(margin, top - scrollY, shelfHeight, contentH - extraLegenda - shelfHeight);
  rect(shelfRight - shelfHeight, top - scrollY, shelfHeight, contentH - extraLegenda - shelfHeight);
  rect(margin - shelfHeight, top - scrollY - shelfHeight, shelfRight - margin + 2 * shelfHeight, shelfHeight);
  rect(margin + shelfHeight, top - scrollY, shelfRight - margin - 2 * shelfHeight, shelfHeight);

  //quali righe sono visibili (le altre non vengono disegnate)
  let primaRiga = max(0, floor(scrollY / rowH) - 1);
  let ultimaRiga = min(nRighe - 1, ceil((scrollY + visibleH) / rowH));

  //tavole
  let boardY;
  for (let r = primaRiga; r <= ultimaRiga; r++) {
    boardY = top - scrollY + shelfHeight + r * rowH + rowH - shelfHeight;
    stroke(lineColor);
    fill(header);
    rect(margin + shelfHeight, boardY, shelfRight - margin - 2 * shelfHeight, shelfHeight);
  }
  //margine inferiore
  rect(margin - shelfHeight, boardY + shelfHeight, shelfRight - margin + 2 * shelfHeight, shelfHeight);

  //ridimesiono libri in base alla pagina
  let nuovaBookWidth = max(1, (spazioOrizzontale / 140) - 2);
  if (nuovaBookWidth !== ultimaBookWidth) {
    bookWidth = nuovaBookWidth;
    ultimaBookWidth = bookWidth;
    layoutLibri();
  }

  //ricerca: la prima volta porto la vista sulla riga del libro trovato
  if (vaiAlLibro === true && libroEvidenziato !== null) {
    scrollY = constrain((libroEvidenziato.riga - 2) * rowH, 0, maxScroll); //lascio 2 righe sopra
    vaiAlLibro = false; //lo faccio una volta sola, poi si scorre normalmente
  }

  //libri
  let libroHover = null;
  if (libroSelezionato === null && mouseY > shelfTopY()) {
    libroHover = trovaLibroSottoMouse();
  }

  noStroke();
  for (let i = 0; i < libri.length; i++) {
    let libro = libri[i];
    if (libro.riga < primaRiga || libro.riga > ultimaRiga) continue;
    let boardY = top - scrollY + shelfHeight + libro.riga * rowH + rowH - shelfHeight;

    //spostamento verso l'alto se il cursore è sopra questo libro
    let offsetY = (libro === libroHover) ? -6 : 0;
    let libroY = boardY - libro.h - 2 + offsetY;

    //libro
    let alfa = 255;
    if (libroEvidenziato !== null && libro !== libroEvidenziato) {
      alfa = 50; //ricerca: gli altri libri sono spenti, resta pieno solo quello trovato
    }
    if (libro.colori.length > 1) {
      //più contesti: sfumatura tra i loro colori
      rettangoloSfumato(libro.x, libroY, bookWidth, libro.h, libro.colori, alfa);
    } else {
      let colore = color(libro.colore);
      colore.setAlpha(alfa);
      fill(colore);
      rect(libro.x, libroY, bookWidth, libro.h, 2);
    }

    //etichette (seguono lo stesso spostamento verticale)
    fill(sfondo);
    rect(libro.x + 1, boardY + 5 - libro.h + offsetY, bookWidth - 2, 3);
    rect(libro.x, boardY - libro.h / 3 + offsetY, bookWidth, 8);
  }

  //lettere
  for (let i = 0; i < lettere.length; i++) {
    let l = lettere[i];
    if (l.riga < primaRiga || l.riga > ultimaRiga) continue;
    let boardY = top - scrollY + shelfHeight + l.riga * rowH + rowH - shelfHeight;
    //lettera
    fill(255);
    textSize(textBody);
    textAlign(CENTER, BASELINE);
    text(l.lettera, l.x, boardY);
  }

  pop();
}

//disegna un rettangolo con una sfumatura dall'alto verso il basso tra i colori della lista
//lo disegna a strisce sottili, ognuna di un colore un po' diverso
function rettangoloSfumato(x, y, w, h, colori, alfa) {
  //trasformo i colori in colori di p5 una volta sola (non a ogni striscia)
  let c = [];
  for (let k = 0; k < colori.length; k++) {
    c.push(color(colori[k]));
  }

  let tratti = colori.length - 1;  //con 2 colori c'è 1 passaggio, con 3 colori ce ne sono 2
  let striscia = 2;                //altezza di ogni striscia in pixel
  for (let i = 0; i < h; i += striscia) {
    let t = (i / h) * tratti;           //a che punto della sfumatura siamo (da 0 a tratti)
    let n = min(floor(t), tratti - 1);  //tra quale colore e il successivo
    let colStriscia = lerpColor(c[n], c[n + 1], t - n);
    colStriscia.setAlpha(alfa);
    fill(colStriscia);
    rect(x, y + i, w, min(striscia + 1, h - i)); //+1 copre la riga sotto (niente righine vuote), min: non esce dal libro
  }
}

function drawTitoloScaffale() {
  let baseY = titleTopY() + 41 - scrollY;

  push();
  noStroke();
  fill(255);
  textAlign(LEFT, BASELINE);
  textSize(textHeader);
  text(selectedName, margin, baseY-5);
  let titleW = textWidth(selectedName); //misurato con il font e la dimensione del titolo

  textSize(textAnnotations);
  text("/ " + libri.length + " BOOKS", margin + titleW + 12, baseY-5);
  pop();
}

//legenda del glifo sotto l'intestazione
function drawLegenda() {
  if (legendaAperta === false) return;

  let y0 = headerHeight;
  let midY = y0 + legendH / 2;

  push();
  //sfondo e linea in basso
  noStroke();
  fill(header);
  rect(0, y0, width, legendH);
  stroke(lineColor);
  strokeWeight(1);
  line(0, y0 + legendH, width, y0 + legendH);

  //riquadro 1: altezza del glifo
  noFill();
  stroke(sfondo);
  let box1W = 330;
  rect(margin, y0 + 12, box1W, legendH - 24, 14);

  //libri di esempio con altezze diverse
  noStroke();
  fill(colSchool);
  rect(margin + 22 + 11, midY -20, bookWidth, legendH/2, 2);
  fill(header);//etichette
  rect(margin + 22 + 11 + 1, midY -20 + 5, bookWidth-2, 3);
  rect(margin + 22 + 11, midY -22 + 25, bookWidth, 8);

  fill(colSchool);
  rect(margin + 22 + 22, midY + 14 - 22, bookWidth, legendH/3, 2);
  fill(header);//etichette
  rect(margin + 22 + 22 + 1, midY + 14 - 22 + 5, bookWidth-2, 3);
  rect(margin + 22 + 22, midY -22 + 25, bookWidth, 8);

  fill(colSchool);
  rect(margin + 22 + 22 + 11, midY + 14 - 38, bookWidth, legendH/2 +4, 2);
  fill(header);//etichette
  rect(margin + 22 + 22 + 11 + 1, midY + 14 - 38 + 5, bookWidth-2, 3);
  rect(margin + 22 + 22 + 11, midY -22 + 25, bookWidth, 8);

    fill(colSchool);
  rect(margin + 22 + 22 + 22, midY + 15 - 28, bookWidth, 28, 2);
  fill(header);//etichette
  rect(margin + 22 + 22 + 22 + 1, midY + 15 - 28 + 5, bookWidth-2, 3);
  rect(margin + 22 + 22 + 22, midY -22 + 25, bookWidth, 8);

  fill(colSchool);
  rect(margin + 22 + 22 + 22 + 11, midY + 15 - 32, bookWidth, 32, 2);
  fill(header);//etichette
  rect(margin + 22 + 22 + 22 + 11 + 1, midY + 15 - 32 + 5, bookWidth-2, 3);
  rect(margin + 22 + 22 + 22 + 11, midY -22 + 25, bookWidth, 8);

  fill(colSchool);
  rect(margin + 22 + 22 + 22 + 22, midY -20, bookWidth, legendH/2, 2);
  fill(header);//etichette
  rect(margin + 22 + 22 + 22 + 22 + 1, midY -20 + 5, bookWidth-2, 3);
  rect(margin + 22 + 22 + 22 + 22, midY -22 + 25, bookWidth, 8);

  fill(255);
  textStyle(NORMAL);
  textSize(textAnnotations);
  textAlign(LEFT, CENTER);
  text("BOOK HEIGHT = TOTAL BANS PER TITLE", margin + 120, midY);

  //riquadro 2: colore uguale al contesto di censura
  let lunghezzaTesto1 = textWidth("Book height = total bans per title"); 
  fill(255);
  textStyle(NORMAL);
  textSize(textAnnotations);
  textAlign(LEFT, CENTER);
  text("CENSORSHIP CONTEXT", margin + 90 + lunghezzaTesto1 + 80, midY);

  let box2X = margin + box1W + 100;
  noFill();
  stroke(sfondo);
  rect(box2X, y0 + 12, width - box2X - margin, legendH - 24, 14);
  
  //contesti: ogni nome scritto sopra un blocco del suo colore
  //"più contesti" non serve: si capisce dalla sfumatura dei libri
  noStroke();
  let nomi = ["School", "Public Library", "Prison"];
  let colori = [colSchool, colPublic, colPrison];
  let x = box2X + 140; //dove inizia il primo blocco
  for (let i = 0; i < nomi.length; i++) {
    let bloccoW = textWidth(nomi[i]) + 24; //il blocco è largo quanto la scritta più 12 px per lato

    //blocco di colore
    fill(colori[i]);
    rect(x, midY - 11, bloccoW, 22, 8);

    //scritta: scura se il colore è chiaro, bianca se il colore è scuro
    if (brightness(color(colori[i])) > 60) {
      fill(sfondo);
    } else {
      fill(255);
    }
    text(nomi[i], x + 12, midY);

    x = x + bloccoW + 12; //il blocco dopo, con 12 px di spazio
  }

  //libro = 1 libro
  //scaffale
  push();
  noFill();
  stroke(sfondo);
  strokeWeight(shelfHeight);
  rect(width-timeline, headerHeight + 5, timeline - margin, legendH/2 +20);
  pop();
  //libro
  noStroke();
  fill("#823b59");
  rect(width-timeline + margin, midY + 14 - 32, bookWidth, legendH/2 +4, 2);
  //etichette
  fill(header);
  rect(width-timeline + margin+1, midY + 14 - 32 + 5, bookWidth-2, 3);
  rect(width-timeline + margin, midY + 14 - 32 + 28, bookWidth, 8);
  //testo
  fill(255);
  textSize(textAnnotations);
  textStyle(BOLD);
  textAlign(LEFT, CENTER);
  text(" = 1 book", width-timeline + margin + bookWidth + 10, midY + 14 - 32 + 4 + 30/2);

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

//restituisce l'anno sotto il mouse (pallino o scritta), oppure null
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
    buildScaffali(); //ricalcola i conteggi e aggiorna l'URL
    }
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

function buildScaffali() {
  buildLibri();
  layoutLibri();
  history.replaceState(null, "", "?reason=" + selectedLibreria + "&anno=" + annoSelezionato); //URL con motivazione e anno, senza ricaricare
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

function mouseWheel(event) {
  //se la scheda libro è aperta, scrolla la history
  if (libroSelezionato !== null) {
    if (
      historyBox &&
      historyBox.maxScroll > 0 &&
      mouseX >= historyBox.x &&
      mouseX <= historyBox.x + historyBox.w &&
      mouseY >= historyBox.y &&
      mouseY <= historyBox.y + historyBox.h
    ) {
      historyScrollY = constrain(historyScrollY + event.delta, 0, historyBox.maxScroll);
    }
    return false;
  }

  //nella colonna della linea del tempo la rotellina cambia anno
  if (mouseX > width - timeline) {
    scrollTimeline(event.delta);
  } else {
    //altrimenti fa scorrere la libreria (drawLibreria la tiene dentro i limiti)
    scrollY = scrollY + event.delta;
  }
  return false; // Evita lo scroll dell'intera pagina web
}

function mousePressed(){
      //RICERCA: click su un risultato, si apre lo scaffale con il libro evidenziato
  let n = risultatoSottoMouse(); //numero del risultato cliccato (o null)
  if (n !== null) {
    let libro = risultati[n];    //il libro cliccato
    window.location.href = "scaffale.html?reason=" + libro.motivo + "&anno=" + annoFine + "&libro=" + libro.id; //apro lo scaffale nel 2026, con l'id del libro
    return;                      //mi fermo: il click non deve fare altro
  }
  
  //click su un anno della linea del tempo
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

  //controllo se l'utente ha cliccato sul pulsante indietro
  if (hoverIndietro) {
    //torna alla pagina principale, con lo stesso anno
    window.location.href = 'libreria.html?anno=' + annoSelezionato;
    return;
  }

  //controllo se l'utente ha cliccato sulla freccia della legenda
  if (
    mouseX >= guideButton.x &&
    mouseX <= guideButton.x + guideButton.w &&
    mouseY >= guideButton.y &&
    mouseY <= guideButton.y + guideButton.h
  ) {
    legendaAperta = !legendaAperta;
  }

  //bottoni scheda libro
  if (libroSelezionato !== null) {
    if (sopraBottoneChiudiScheda()) {
      libroSelezionato = null; //chiude la scheda
    } else if (sopraBottone(precBtn)) {
      cambiaLibro(-1); //libro precedente
    } else if (sopraBottone(succBtn)) {
      cambiaLibro(1); //libro successivo
    }
    return; //se è aperta la scheda libro, non si può cliccare su altri libri
  }

  //scheda libro. Se il mouse è sopra la libreria, cerca se c'è un libro sotto il mouse e lo seleziona
  if (mouseY > shelfTopY()) { 
    let cliccato = trovaLibroSottoMouse();
    libroEvidenziato = null; //ricerca: qualsiasi click sulla libreria toglie l'evidenziazione
    if (cliccato !== null) {
      selezionaLibro(cliccato);
      return; //apre la scheda libro
    }
  }
}

function sopraBottone(b) {
  return mouseX >= b.x && mouseX <= b.x + b.w && mouseY >= b.y && mouseY <= b.y + b.h;
}

// RICERCA

//mette la casella di testo esattamente sopra la barra disegnata in drawIntestazione
function posizionaRicerca() {
  let midY = margin + 10;
  let searchH = 28;
  barraRicerca.position(width * 0.34, midY - searchH / 2);
  barraRicerca.size(width * 0.33 - 30, searchH); //30 px in meno per lasciare libera la lente
}

//rende un testo facile da confrontare: minuscolo, senza punteggiatura e senza spazi ai lati
function pulisci(testo) {
  testo = testo.toLowerCase();
  testo = testo.replaceAll("'", "");
  testo = testo.replaceAll("’", ""); 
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