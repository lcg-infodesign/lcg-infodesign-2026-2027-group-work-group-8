let libroSelezionato = null;
let closeBtn = { x: 0, y: 0, r: 12 };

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

function sopraBottoneChiudiScheda() {
  if (libroSelezionato === null) return false;

  if (mouseX >= closeBtn.x - closeBtn.r && mouseX <= closeBtn.x + closeBtn.r && mouseY >= closeBtn.y - closeBtn.r && mouseY <= closeBtn.y + closeBtn.r) {
    return true;
  }

  return false;
}

//spezza un testo in più righe, in modo che ognuna stia dentro maxW pixel
//usa textSize e textStyle già impostati: vanno impostati prima di chiamarla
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



// ---DISEGNO SCHEDA LIBRO---

function drawSchedaLibro() {
  if (libroSelezionato === null) return;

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
  let grafico2Y = autoreY + interlinea + 5 + 10+ spazioG1;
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
