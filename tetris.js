// --- Réglages ---
const COLONNES = 10;
const RANGEES = 20;
const CASE = 30; // taille d'une case en pixels
const POINTS = [0, 100, 300, 500, 800]; // selon le nombre de lignes effacées

// Chaque pièce est une grille carrée : 1 = case pleine
const PIECES = [
  { couleur: '#35c4dc', forme: [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]] }, // I
  { couleur: '#f2c230', forme: [[1,1],[1,1]] },                             // O
  { couleur: '#a765e0', forme: [[0,1,0],[1,1,1],[0,0,0]] },                 // T
  { couleur: '#5cc45a', forme: [[0,1,1],[1,1,0],[0,0,0]] },                 // S
  { couleur: '#e5524f', forme: [[1,1,0],[0,1,1],[0,0,0]] },                 // Z
  { couleur: '#4b7bec', forme: [[1,0,0],[1,1,1],[0,0,0]] },                 // J
  { couleur: '#ef8f35', forme: [[0,0,1],[1,1,1],[0,0,0]] },                 // L
];

const element = (id) => document.getElementById(id);
const dessin = element('jeu').getContext('2d');
const dessinSuivante = element('suivante').getContext('2d');

// --- État de la partie ---
let grille, piece, suivante, score, lignes, niveau;
let etat = 'accueil'; // accueil, jeu, pause ou perdu
let dernierTemps = 0;
let attente = 0; // temps écoulé depuis la dernière descente

const rangeeVide = () => Array(COLONNES).fill(null);

function pieceAuHasard() {
  const modele = PIECES[Math.floor(Math.random() * PIECES.length)];
  const x = Math.floor((COLONNES - modele.forme.length) / 2);
  return { ...modele, x, y: 0 };
}

// --- Règles du jeu ---
function estPossible(forme, x, y) {
  return forme.every((rangee, dy) => rangee.every((pleine, dx) => {
    if (!pleine) return true;
    const cx = x + dx;
    const cy = y + dy;
    return cx >= 0 && cx < COLONNES && cy < RANGEES && !grille[cy][cx];
  }));
}

function deplacer(dx, dy) {
  if (!estPossible(piece.forme, piece.x + dx, piece.y + dy)) return false;
  piece.x += dx;
  piece.y += dy;
  return true;
}

function tourner() {
  const forme = piece.forme[0].map((_, i) => piece.forme.map((r) => r[i]).reverse());
  // Près d'un mur, on essaie de décaler un peu la pièce
  for (const decalage of [0, -1, 1, -2, 2]) {
    if (estPossible(forme, piece.x + decalage, piece.y)) {
      piece.forme = forme;
      piece.x += decalage;
      return;
    }
  }
}

function descendre() {
  attente = 0;
  if (!deplacer(0, 1)) poser();
}

function lacher() {
  while (deplacer(0, 1));
  attente = 0;
  poser();
}

function poser() {
  piece.forme.forEach((rangee, dy) => rangee.forEach((pleine, dx) => {
    if (pleine) grille[piece.y + dy][piece.x + dx] = piece.couleur;
  }));
  effacerLignes();
  piece = suivante;
  suivante = pieceAuHasard();
  if (!estPossible(piece.forme, piece.x, piece.y)) {
    changerEtat('perdu', 'Partie terminée', 'Rejouer');
  }
}

function effacerLignes() {
  const restantes = grille.filter((rangee) => rangee.some((c) => !c));
  const effacees = RANGEES - restantes.length;
  grille = [...Array.from({ length: effacees }, rangeeVide), ...restantes];
  score += POINTS[effacees] * niveau;
  lignes += effacees;
  niveau = Math.floor(lignes / 10) + 1;
}

// --- Affichage ---
function dessinerCase(ctx, x, y, taille, couleur) {
  ctx.fillStyle = couleur;
  ctx.fillRect(x * taille + 1, y * taille + 1, taille - 2, taille - 2);
}

function dessinerPiece(ctx, p, x, y, taille) {
  p.forme.forEach((rangee, dy) => rangee.forEach((pleine, dx) => {
    if (pleine) dessinerCase(ctx, x + dx, y + dy, taille, p.couleur);
  }));
}

// Montre en transparence où la pièce va tomber
function dessinerFantome() {
  let y = piece.y;
  while (estPossible(piece.forme, piece.x, y + 1)) y++;
  dessin.globalAlpha = 0.3; // 0 = invisible, 1 = opaque
  dessinerPiece(dessin, piece, piece.x, y, CASE);
  dessin.globalAlpha = 1;
}

function afficher() {
  dessin.clearRect(0, 0, COLONNES * CASE, RANGEES * CASE);
  grille.forEach((rangee, y) => rangee.forEach((couleur, x) => {
    if (couleur) dessinerCase(dessin, x, y, CASE, couleur);
  }));
  dessinerFantome(); // avant la pièce, pour rester derrière elle
  dessinerPiece(dessin, piece, piece.x, piece.y, CASE);

  dessinSuivante.clearRect(0, 0, 120, 80);
  dessinerPiece(dessinSuivante, suivante, 0, 0, 24);

  element('score').textContent = score;
  element('lignes').textContent = lignes;
  element('niveau').textContent = niveau;
}

// --- Déroulement ---
function changerEtat(nouvel, titre, bouton) {
  etat = nouvel;
  element('message').hidden = etat === 'jeu';
  if (titre) {
    element('message-titre').textContent = titre;
    element('bouton').textContent = bouton;
  }
}

function nouvellePartie() {
  grille = Array.from({ length: RANGEES }, rangeeVide);
  piece = pieceAuHasard();
  suivante = pieceAuHasard();
  score = 0;
  lignes = 0;
  niveau = 1;
  attente = 0;
  changerEtat('jeu');
}

function basculerPause() {
  if (etat === 'jeu') changerEtat('pause', 'Pause', 'Reprendre');
  else if (etat === 'pause') changerEtat('jeu');
}

function boucle(temps) {
  const ecoule = temps - dernierTemps;
  dernierTemps = temps;
  if (etat === 'jeu') {
    attente += ecoule;
    const vitesse = Math.max(100, 800 - (niveau - 1) * 70); // en millisecondes
    if (attente > vitesse) descendre();
    afficher();
  }
  requestAnimationFrame(boucle);
}

const TOUCHES = {
  ArrowLeft: () => deplacer(-1, 0),
  ArrowRight: () => deplacer(1, 0),
  ArrowDown: descendre,
  ArrowUp: tourner,
  Space: lacher,
};

function jouerTouche(code) {
  if (etat !== 'jeu') return;
  TOUCHES[code]();
  afficher();
}

document.addEventListener('keydown', (evenement) => {
  if (evenement.key.toLowerCase() === 'p' && !evenement.repeat) basculerPause();
  if (etat !== 'jeu' || !TOUCHES[evenement.code]) return;
  evenement.preventDefault(); // évite de faire défiler la page
  if (evenement.repeat && ['Space', 'ArrowUp'].includes(evenement.code)) return;
  jouerTouche(evenement.code);
});

// --- Boutons tactiles ---
// Chaque bouton joue la touche du clavier indiquée dans data-touche
let repetition; // minuterie active tant qu'on garde le doigt appuyé

function arreterRepetition() {
  clearTimeout(repetition);
}

function repeter(code) {
  jouerTouche(code);
  repetition = setTimeout(() => repeter(code), 60);
}

document.querySelectorAll('.tactile button').forEach((bouton) => {
  const code = bouton.dataset.touche;
  bouton.addEventListener('pointerdown', () => {
    arreterRepetition();
    if (code === 'KeyP') return basculerPause();
    jouerTouche(code);
    if (['ArrowLeft', 'ArrowRight', 'ArrowDown'].includes(code)) {
      repetition = setTimeout(() => repeter(code), 250);
    }
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((nom) => {
    bouton.addEventListener(nom, arreterRepetition);
  });
  // Évite le menu qui s'ouvre après un appui long
  bouton.addEventListener('contextmenu', (evenement) => evenement.preventDefault());
});

element('bouton').addEventListener('click', () => {
  element('bouton').blur();
  if (etat === 'pause') basculerPause();
  else nouvellePartie();
});

// Pause automatique quand on change d'onglet
document.addEventListener('visibilitychange', () => {
  if (document.hidden && etat === 'jeu') basculerPause();
});

requestAnimationFrame(boucle);
