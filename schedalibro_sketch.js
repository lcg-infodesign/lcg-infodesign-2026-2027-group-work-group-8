let libroSelezionato = null;
let closeBtn = { x: 0, y: 0, r: 12 };
let precBtn = { x: -100, y: 0, w: 0, h: 0 };
let succBtn = { x: -100, y: 0, w: 0, h: 0 };

//history
let historyScrollY = 0;
let historyBox = null;
let historyLibroAttuale = null;

//MAPPA 
let mappaContorni = null; //png con contorni degli stati
let mappaStati = {}; //png per stato colorato (es. mappaStati["TX"] = immagine)

//carica i contorni della mappa
async function caricaBaseMappa() {
  if (mappaContorni === null) {
    mappaContorni = await loadImage("assets/map/base.png");
  }
}

//carica png stati
async function caricaStatiMappa(libro) {
  if (!libro || !libro.stati) return;
  let daCaricare = [];

  for (let i = 0; i < stateKeys.length; i++) {
    let codice = stateKeys[i];
    if (libro.stati[codice] !== undefined && !mappaStati[codice]) {
      daCaricare.push(
        loadImage("assets/map/" + codice + ".png").then((img) => {
          mappaStati[codice] = img;
        })
      );
    }
  }

  if (daCaricare.length > 0) {
    await Promise.all(daCaricare); //prende tutte le richieste di stati da caricare e li carica insieme
  }
}

async function selezionaLibro(libro) {
  libroSelezionato = libro;
  if (!libroSelezionato) return;

  await caricaBaseMappa();
  await caricaStatiMappa(libroSelezionato);
}

function disegnaMappa(x, y, w, h, libro) {
  if (mappaContorni === null) return;

  let scala = min(w / mappaContorni.width, h / mappaContorni.height);
  let mw = mappaContorni.width * scala;
  let mh = mappaContorni.height * scala;
  let mx = x + (w - mw) / 2;
  let my = y + (h - mh) / 2;

  //disegno stati in cui avviene la censura e poi i contorni
  for (let i = 0; i < stateKeys.length; i++) {
    let codice = stateKeys[i];
    if (libro && libro.stati && libro.stati[codice] !== undefined && mappaStati[codice] !== undefined) {
      image(mappaStati[codice], mx, my, mw, mh);
    }
  }
  noTint();

  //contorni stati
  image(mappaContorni, mx, my, mw, mh);
}

//restituisce il libro sotto il cursore, o null
function trovaLibroSottoMouse() {
  let top = shelfTopY();
  for (let i = 0; i < libri.length; i++) {
    let libro = libri[i];
    let boardY = top - scrollY + shelfHeight + libro.riga * rowH + rowH - shelfHeight;
    let bx = libro.x;
    let by = boardY - libro.h - 2;
    let bw = bookWidth;
    let bh = libro.h;

    if (mouseX >= bx && mouseX <= bx + bw && mouseY >= by && mouseY <= by + bh) {
      return libro;
    }
  }
  return null;
}

function indiceLibroSelezionato(){
  for (let i = 0; i < libri.length; i++) {
    if (libri[i] === libroSelezionato) {
      return i;
    }
  }
  return -1; //nel caso in cui non sia selezionato alcun libro
}

function cambiaLibro(direzione) {
  let i = indiceLibroSelezionato();
  if (i === -1) return;
  let nuovo = i + direzione;
  if (nuovo >= 0 && nuovo < libri.length) { //se il libro esiste, si cambia il libro
    selezionaLibro(libri[nuovo]);
  }
}

function sopraBottoneChiudiScheda() {
  if (libroSelezionato === null) return false;

  if (mouseX >= closeBtn.x - closeBtn.r && mouseX <= closeBtn.x + closeBtn.r && mouseY >= closeBtn.y - closeBtn.r && mouseY <= closeBtn.y + closeBtn.r) {
    return true;
  }

  return false;
}

//spezza un testo in più righe, in modo che ognuna stia dentro lo spazio disponibile
function numeroRigheDiTesto(testo, spazioTesto) {
  let parole = testo.split(" ");
  let righe = [];
  let riga = "";

  for (let i = 0; i < parole.length; i++) {
    let parola = parole[i];

    //aggiungo la parola alla riga e controllo se ci sta
    let prova = riga;
    if (prova !== "") {
      prova = prova + " ";
    }
    prova = prova + parola;

    if (textWidth(prova) <= spazioTesto) {
      riga = prova; //se ci sta la tengo sulla stessa riga
    } else {
      righe.push(riga); //se non ci sta vado a capo e creo una nuova riga
      riga = parola;
    }
  }
  if (riga !== "") {
    righe.push(riga);
  }
  return righe;
}

//mette ... se il titolo e l'autore non stanno nel dorso
function accorciaTesto(testo, maxSpazio) {
  if (textWidth(testo) <= maxSpazio) {
    return testo;
  }
  while (testo.length > 1 && textWidth(testo + "...") > maxSpazio) {
    testo = testo.substring(0, testo.length - 1);
  }
  return testo + "...";
}


// ---DISEGNO SCHEDA LIBRO---

function drawSchedaLibro() {
   drawingContext.wordSpacing = "-3px"; //parole più vicine in tutte le scritte del canvas
  if (libroSelezionato === null) return;

  let indice = indiceLibroSelezionato();

  push();
  //trasparenza scura sullo sfondo
  noStroke();
  fill(22, 18, 16, 180);
  if(legendaAperta === true) {
    rect(0, headerHeight+legendH, width, height-headerHeight-legendH);
  } else {
    rect(0, headerHeight, width, height-headerHeight);
  }

  //blocco della scheda libro
  let boxW = width*0.5;
  let boxH = (height-(headerHeight + legendH))*0.85;
  let boxX = (width - boxW) / 2;
  let boxY = 0;
  if(legendaAperta === true) {
    boxY = (height - boxH - legendH -headerHeight - 30) / 2 + legendH + headerHeight;
  } else {
    boxY = (height - boxH-headerHeight - 30) / 2 + headerHeight;
  }

  //copertina libro
  fill(libroSelezionato.colore);
  rect(boxX, boxY, boxW, boxH, 4);

  //pagine
  let bordo = 30;
  let pagW = (boxW - bordo * 2) / 2;
  let pagH = boxH - (bordo - 16) * 2;

  fill("#FAF9F6");
  rect(boxX + bordo, boxY + bordo -16, pagW, pagH);
  rect(boxX + bordo + pagW, boxY + bordo -16, pagW, pagH);

  //paginette
  for(let i = 1; i < 6; i++) {
    rect(boxX + bordo - 4*i, boxY + bordo -16, bordo/10, pagH);
  }
  for(let i = 1; i < 6; i++) {
    rect(boxX + pagW*2 + bordo + 4*i -3, boxY + bordo -16, bordo/10, pagH);
  }

  //linea centrale
  stroke(libroSelezionato.colore);
  strokeWeight(2);
  line(boxX + bordo + pagW, boxY + bordo -16, boxX + bordo + pagW, boxY + bordo -16+ pagH);


  //titolo e autore
  let spazioTesto = pagW - 48;
  let autoreY = 0;

  noStroke();
  fill(sfondo);
  textAlign(LEFT, TOP);
  textSize(textBody+4);
  textStyle(BOLD);

  let interlinea = (textHeader - 4) * 1.25; 
  let titolo = (libroSelezionato.title || "UNTITLED").toUpperCase();
  let righeDiTitolo = numeroRigheDiTesto(titolo, spazioTesto);
  for (let i = 0; i < righeDiTitolo.length; i++) {
    text(righeDiTitolo[i], boxX + bordo + 24, boxY + bordo + i * interlinea + 7);
    autoreY = boxY + bordo + i * interlinea;
  }

  textSize(textAnnotations);
  textStyle(NORMAL);
  text("by " + libroSelezionato.author, boxX + bordo + 24, autoreY + interlinea + 5);

  let spazioScritte = autoreY + interlinea + 5 - boxY;

  //ETICHETTA ANNO
  let etanX = boxX + boxW - bordo - 30;
  let etanY = boxY + bordo / 3;
  let etanW = pagW / 18;
  let etanTesto = "UNTIL " + annoSelezionato;

  push();
  textSize(textAnnotations - 2);
  textStyle(NORMAL);
  let etanH = textWidth(etanTesto) + 20;

  stroke("#FAF9F6");
  strokeWeight(1);
  fill(libroSelezionato.colore);
  rect(etanX, etanY, etanW, etanH);

  // Centro esatto del rettangolo dell'etichetta
  translate(etanX + etanW / 2, etanY + etanH / 2);
  rotate(HALF_PI);

  noStroke();
  fill(255);
  textAlign(CENTER, CENTER);
  text(etanTesto, 0, 0);
  pop();

  // GRAFICO 1
  let spazioG1 = (pagH - spazioScritte)/2;
  let grafico1Y = autoreY + interlinea + 5 + 40;
  let grafico1X = boxX + bordo + 40;
  
  //titolo grafico
  textSize(textAnnotations);
  textStyle(NORMAL);
  text("TOTAL BANS PER TITLE", grafico1X, grafico1Y);

  stroke(sfondo);
  strokeWeight(1);
  line(grafico1X, grafico1Y + 15, boxX + bordo + pagW - 40, grafico1Y + 15);

  let lineaG1Y = grafico1Y + 15 + 20;
  let spazioRigheG1 = spazioG1 - (lineaG1Y - autoreY);
  let totBans = 150;
  let fineGraficoY = 0;
  for (let i = 0; i < 4; i++) {
    stroke(sfondo);
    line(grafico1X + 30, lineaG1Y + i*(spazioRigheG1/3), boxX + bordo + pagW - 40, lineaG1Y + i*(spazioRigheG1/3));

    noStroke();
    textAlign(RIGHT, CENTER);
    textSize(textAnnotations);
    textStyle(NORMAL);
    text(totBans - i*50, grafico1X + 22, lineaG1Y + i*(spazioRigheG1/3));
    fineGraficoY = lineaG1Y + i*(spazioRigheG1/3);
  }

  //libro 
  let altezzaScala = fineGraficoY - lineaG1Y;
  rettangoloH = map(libroSelezionato.nBans, 0, 150, 0, altezzaScala)
  if(rettangoloH <= 1) {
    rettangoloH = 2;
  }
  fill(libroSelezionato.colore);
  rect(grafico1X + 50, fineGraficoY - rettangoloH, pagW/12, rettangoloH, 2);

  if(rettangoloH >= 50) { 
    //etichetta
    fill(sfondo);
    rect(grafico1X + 50, fineGraficoY - rettangoloH/4, pagW/12, rettangoloH/8);
    rect(grafico1X + 50 + pagW/12/6, fineGraficoY - rettangoloH + rettangoloH/10, pagW/18, rettangoloH/10);
  }

  // GRAFICO 2
  let spazioG2 = pagH - spazioScritte + spazioG1;
  let grafico2Y = autoreY + interlinea + 5 + 10 + spazioG1;
  let grafico2X = boxX + bordo + 40;
  
  //titolo grafico
  fill(sfondo);
  textSize(textAnnotations);
  textAlign(LEFT, TOP);
  text("REASONS FOR THE BANS", grafico2X, grafico2Y);

  stroke(sfondo);
  strokeWeight(1);
  line(grafico2X, grafico2Y + 15, boxX + bordo + pagW - 40, grafico2Y + 15);

  let spazioRigheG2 = spazioG2 - (grafico2Y + 15 + 20 - autoreY + 15);

  textSize(textAnnotations-2);
  let lunghezzaMotivazione = textWidth("LANGUAGE PROFANITY");
  let maxBarraW = pagW - 40 - lunghezzaMotivazione - 60;
  let totaleLibro = max(1, libroSelezionato.nBans || 1);
  let conteggio = 0;

  for(let i = 0; i < 10; i++) {
    conteggio = libroSelezionato.nBanMotivi[reasonKeys[i]];
    //motivazioni
    noStroke();
    textAlign(LEFT, TOP);
    text(reasoncategories[reasonKeys[i]], grafico2X, grafico2Y + 15 + 10 + i*(spazioRigheG2/20));

    //barra a dx
    let wBarra = map(conteggio, 0, totaleLibro, 0, maxBarraW);
    if (conteggio > 0 && wBarra < 3) {
      wBarra = 3; // visibile anche con una sola censura
    }

    let hBarra = max(6, textAnnotations * 0.75);
    let xBarra = boxX + bordo + 40 + lunghezzaMotivazione + 20;

    if (wBarra > 0) {
      fill(libroSelezionato.colore);
      rect(xBarra, grafico2Y + 15 + 10 + i*(spazioRigheG2/20) - hBarra / 2 + 5, wBarra, hBarra, 2);
    }

    //numero accanto alla barra
    if (conteggio > 0) {
      fill(sfondo);
      textAlign(RIGHT, CENTER);
      text(conteggio, xBarra - 6, grafico2Y + 15 + 10 + i*(spazioRigheG2/20) + 5);
    }

  }

  //MAPPA STATI
  let paginaDxX = boxX + bordo + pagW;
  disegnaMappa(paginaDxX + 40, boxY + bordo + 20, pagW - 80, pagH * 0.45, libroSelezionato);

  //HISTORY
  let historyX = paginaDxX + 40;
  let historyY = boxY + bordo + 30 + pagH * 0.45;
  let spazioHistory = boxY + bordo + pagH - historyY - 45;

  push();
  noFill();
  stroke(sfondo);
  rect(historyX, historyY, pagW - 2*40, spazioHistory, 2);

  //titolo
  fill(sfondo);
  noStroke();
  textSize(textAnnotations);
  textAlign(LEFT, TOP);
  text("HISTORY", historyX +15, historyY + 10);

  stroke(sfondo);
  strokeWeight(1);
  line(historyX + 15, historyY + 30, historyX + pagW - 2*40 - 15, historyY + 30);

  //elenco
  //reset dello scroll quando si cambia il libro
  if (historyLibroAttuale !== libroSelezionato) {
    historyScrollY = 0;
    historyLibroAttuale = libroSelezionato;
  }

  let voci = Array.isArray(libroSelezionato.history) ? libroSelezionato.history : []; //controlla se l'array esiste
  let elencoX = historyX + 15;
  let elencoY = historyY + 45;
  let elencoW = (pagW - 2 * 40) - 50;
  let elencoH = spazioHistory - 80;

  let maxTestoW = max(10, elencoW - 24); //larghezza massima del testo di una voce
  let lineaH = 12; //distanza tra una riga di testo e la successiva
  let spazioTraVoci = 4; //vuoto tra una voce e l'altra (aumentalo per più aria)

  //misuro quante righe occupa ogni voce
  textSize(textAnnotations-2);
  textStyle(NORMAL);
  let layoutVoci = [];
  let totAltezzaLista = 0;
  for (let i = 0; i < voci.length; i++) {
    let voce = voci[i];
    let righe1 = numeroRigheDiTesto("- (date: " + (voce.date || "—") + ") " + (voce.status || "—"), maxTestoW);
    let righe2 = numeroRigheDiTesto(voce.jurisdiction || "—", maxTestoW);
    let altezzaVoce = (righe1.length + righe2.length) * lineaH;

    layoutVoci.push({ righe1: righe1, righe2: righe2, y: totAltezzaLista, h: altezzaVoce });
    totAltezzaLista = totAltezzaLista + altezzaVoce + spazioTraVoci;
  }
  if (voci.length > 0) {
    totAltezzaLista = totAltezzaLista - spazioTraVoci; //niente vuoto dopo l'ultima voce
  }

  //limite di scorrimento
  let maxScrollHistory = max(0, totAltezzaLista - elencoH + 8);
  historyScrollY = constrain(historyScrollY, 0, maxScrollHistory);
  historyBox = {
    x: elencoX,
    y: elencoY,
    w: elencoW,
    h: elencoH,
    maxScroll: maxScrollHistory
  };

  //voci visibili
  noStroke();
  fill(sfondo);
  textAlign(LEFT, TOP);
  for (let i = 0; i < voci.length; i++) {
    let l = layoutVoci[i];
    let yVoce = elencoY + l.y - historyScrollY;
    if (yVoce + l.h < elencoY - 20 || yVoce > elencoY + elencoH + 20) continue; //fuori vista

    //prima riga: data e status
    for (let k = 0; k < l.righe1.length; k++) {
      text(l.righe1[k], elencoX + 7, yVoce + k * lineaH);
    }
    //distretto, rientrato, sotto
    for (let k = 0; k < l.righe2.length; k++) {
      text(l.righe2[k], elencoX + 20, yVoce + (l.righe1.length + k) * lineaH);
    }
  }

  //maschera sopra elenco
  noStroke();
  fill("#FAF9F6");
  rect(historyX + 1, historyY - 16, (pagW - 2 * 40) - 2, 51);

  //titolo e linea sopra la maschera
  fill(sfondo);
  textSize(textAnnotations);
  textStyle(NORMAL);
  textAlign(LEFT, TOP);
  text("HISTORY", historyX + 15, historyY + 10);

  stroke(sfondo);
  strokeWeight(1);
  line(historyX + 15, historyY + 30, historyX + pagW - 2 * 40 - 15, historyY + 30);

  //maschera sotto elenco
  let fondoBoxY = historyY + spazioHistory;
  let sottoH = (boxY + bordo + pagH) - fondoBoxY;
  if (sottoH > 0) {
    noStroke();
    fill("#FAF9F6");
    rect(historyX, fondoBoxY -5, (pagW - 2 * 40) + 4, sottoH - 11);
  }

  //ridisegno bordo esterno box
  noFill();
  stroke(sfondo);
  strokeWeight(1);
  rect(historyX, historyY, pagW - 2 * 40, spazioHistory, 2);

  //barra di scorrimento se l'elenco supera l'altezza
  if (maxScrollHistory > 0) {
    let trackW = 4;
    let trackX = elencoX + elencoW - trackW + 15;
    let cursoreH = max(14, (elencoH / totAltezzaLista) * elencoH);
    let cursoreY = elencoY + (historyScrollY / maxScrollHistory) * (elencoH - cursoreH);

    let cTraccia = color(sfondo);
    cTraccia.setAlpha(45);


    noStroke();
    fill(cTraccia);
    rect(trackX, elencoY, trackW, elencoH, 2);
    fill(sfondo);
    rect(trackX, cursoreY, trackW, cursoreH, 2);
  }
  
  pop();


  //dorsi dei libri
  disegnaDorsi();

  //freccine per cambio libro
  //sx, non c'è se è il primo libro
  if (indice > 0) {
    fill(255);
    triangle(boxX - 75, boxY + boxH/2, boxX - 50, boxY + boxH/2 - 20, boxX - 50, boxY + boxH/2 + 20);
    precBtn = { x: boxX - 75, y: boxY + boxH/2 - 20, w: 25, h: 40 };
  }

  //dx, non c'è se è l'ultimo libro
  if (indice !== -1 && indice < libri.length - 1) {
    fill(255);
    triangle(boxX + boxW + 75, boxY + boxH/2, boxX + boxW + 50, boxY + boxH/2 - 20, boxX + boxW + 50, boxY + boxH/2 + 20);
    succBtn = { x: boxX + boxW + 50, y: boxY + boxH/2 - 20, w: 25, h: 40 };
  }

  //pulsante chiudi scheda libro
  let closeR = 12;
  let closeX = width / 2;
  let closeY = boxY + boxH + 24;
  closeBtn = { x: closeX, y: closeY, r: closeR };

  fill(255);
  circle(closeX, closeY, closeR * 2);
  stroke(sfondo);
  strokeWeight(2);
  line(closeX - 5, closeY - 5, closeX + 5, closeY + 5);
  line(closeX + 5, closeY - 5, closeX - 5, closeY + 5);

  pop();
}

function disegnaDorsi(){
  let indice = indiceLibroSelezionato();

  let dorsoW = width*0.06;
  let dorsoH = (height-(headerHeight + legendH))*0.70;
  let dorsoPX = margin + 1.5*dorsoW;
  let dorsoSX = width - 1.5*dorsoW - dorsoW;
  let dorsoY = 0;

  if(legendaAperta === true) {
    dorsoY = (height - dorsoH - legendH -headerHeight - 30) / 2 + legendH + headerHeight;
  } else {
    dorsoY = (height - dorsoH - headerHeight - 30) / 2 + headerHeight;
  }

  
  let zonaTesto = dorsoH*0.4; 

  //libro precedente
  if (indice > 0) {
    push();
    fill(libri[indice-1].colore);
    rect(dorsoPX, dorsoY, dorsoW, dorsoH, 10);
    //etichette
    fill(sfondo);
    rect(dorsoPX+dorsoW/8, dorsoY+dorsoH/12, dorsoW-dorsoW/4, dorsoH/12);
    rect(dorsoPX, dorsoY+dorsoH*8/12, dorsoW, dorsoH/6);
    //scritte
    translate(dorsoPX + dorsoW / 2, (dorsoY+dorsoH/12 + 2*dorsoH/12 + dorsoY+dorsoH*8/12) / 2);
    rotate(-HALF_PI);
    textAlign(CENTER);
    //titolo
    fill(sfondo);
    textStyle(BOLD);
    textSize(textBody);
    text(accorciaTesto((libri[indice-1].title || "UNTITLED").toUpperCase(), zonaTesto), dorsoH/24, -dorsoW/7);
    //autore
    fill(sfondo);
    textStyle(NORMAL);
    textSize(textAnnotations);
    text(accorciaTesto((libri[indice-1].author || "Unknown author"), zonaTesto), dorsoH/24, dorsoW/12);
    pop();
  }
  

  //libro successivo
  if (indice < libri.length - 1) {
    push();
    fill(libri[indice+1].colore);
    rect(dorsoSX, dorsoY, dorsoW, dorsoH, 10);
    //etichette
    fill(sfondo);
    rect(dorsoSX+dorsoW/8, dorsoY+dorsoH/12, dorsoW-dorsoW/4, dorsoH/12);
    rect(dorsoSX, dorsoY+dorsoH*8/12, dorsoW, dorsoH/6);

    translate(dorsoSX + dorsoW / 2, (dorsoY+dorsoH/12 + 2*dorsoH/12 + dorsoY+dorsoH*8/12) / 2);
    rotate(-HALF_PI);
    textAlign(CENTER);
    //titolo
    fill(sfondo);
    textStyle(BOLD);
    textSize(textBody);
    text(accorciaTesto((libri[indice+1].title || "UNTITLED").toUpperCase(), zonaTesto), dorsoH/24, -dorsoW/7);
    //autore
    fill(sfondo);
    textStyle(NORMAL);
    textSize(textAnnotations);
    text(accorciaTesto((libri[indice+1].author || "Unknown author"), zonaTesto), dorsoH/24, dorsoW/12);
    pop();
  }

}

