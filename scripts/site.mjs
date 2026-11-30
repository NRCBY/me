#!/usr/bin/env node
/**
 * Outil de maintenance du portfolio — zéro dépendance, Node 18+.
 *
 *   node scripts/site.mjs synchro                      recopie partials/ dans toutes les pages
 *   node scripts/site.mjs verifier                     contrôle les règles (utilisé aussi par la CI)
 *   node scripts/site.mjs nouvelle-fiche <slug> "<Titre>" <n°E4>
 *                                                      crée projets/<slug>.html depuis modeles/
 *
 * Les blocs communs de chaque page sont délimités par des marqueurs :
 *   <!-- commun:head -->   ... <!-- /commun:head -->
 *   <!-- commun:entete --> ... <!-- /commun:entete -->
 *   <!-- commun:pied -->   ... <!-- /commun:pied -->
 * Ne jamais modifier ces blocs à la main : modifier partials/ puis lancer « synchro ».
 */
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname, relative, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');
const BLOCS = ['head', 'entete', 'pied'];
// GitHub Pages sert 404.html à n'importe quelle profondeur d'URL : ses liens doivent être absolus.
const BASE_404 = '/me/';
const lire = (p) => readFileSync(join(RACINE, p), 'utf8');

/* ---------- Pages ---------- */
function pages() {
  const liste = [];
  for (const dossier of ['', 'projets']) {
    for (const f of readdirSync(join(RACINE, dossier))) {
      if (f.endsWith('.html')) liste.push(dossier ? `${dossier}/${f}` : f);
    }
  }
  return liste.sort();
}

function sectionDe(page) {
  if (page === 'index.html') return 'accueil';
  if (page.startsWith('projets/')) return 'projets';
  return { 'tableau-e4.html': 'e4', 'veille.html': 'veille', 'cv.html': 'cv' }[page] || null;
}

/* ---------- Génération des blocs communs ---------- */
function bloc(nom, page) {
  const profondeur = page.split('/').length - 1;
  const racine = page === '404.html' ? BASE_404 : '../'.repeat(profondeur);
  let html = lire(`partials/${nom}.html`).trim().replaceAll('{{racine}}', racine);
  const section = sectionDe(page);
  html = html.replace(/<a href="([^"]+)" data-nav="([^"]+)">/g, (_, href, nav) => {
    if (nav !== section) return `<a href="${href}">`;
    const cible = posix.normalize(posix.join(posix.dirname(page), href));
    return `<a href="${href}" aria-current="${cible === page ? 'page' : 'true'}">`;
  });
  return `<!-- commun:${nom} -->\n${html}\n<!-- /commun:${nom} -->`;
}

function synchroniser(page, contenu) {
  let resultat = contenu;
  for (const nom of BLOCS) {
    const re = new RegExp(`<!-- commun:${nom} -->[\\s\\S]*?<!-- /commun:${nom} -->`);
    if (re.test(resultat)) resultat = resultat.replace(re, () => bloc(nom, page));
  }
  return resultat;
}

function synchro() {
  let modifiees = 0;
  for (const page of pages()) {
    const avant = lire(page);
    const apres = synchroniser(page, avant);
    if (apres !== avant) {
      writeFileSync(join(RACINE, page), apres);
      modifiees++;
      console.log(`  mis à jour  ${page}`);
    }
  }
  console.log(`Synchro terminée : ${modifiees} page(s) modifiée(s) sur ${pages().length}.`);
}

/* ---------- Vérification ---------- */
const MOTS_INTERDITS = [
  'révolutionn', 'incroyable', 'ultime', 'magique', 'seamless', 'boost',
  'passionné', 'expert', 'expertise', 'approfondi', 'de pointe', 'next-gen',
];

function verifier() {
  const erreurs = [];
  const avertissements = [];
  const aCompleter = {};
  const err = (p, m) => erreurs.push(`${p} : ${m}`);
  const avert = (p, m) => avertissements.push(`${p} : ${m}`);

  for (const page of pages()) {
    const html = lire(page);

    for (const nom of BLOCS) {
      const n = html.split(`<!-- commun:${nom} -->`).length - 1;
      if (n !== 1) err(page, `bloc commun « ${nom} » absent ou en double`);
    }
    if (synchroniser(page, html) !== html) {
      err(page, 'blocs communs pas à jour, lancer : node scripts/site.mjs synchro');
    }

    const h1 = (html.match(/<h1[\s>]/g) || []).length;
    if (h1 !== 1) err(page, `${h1} balise(s) <h1>, il en faut exactement 1`);
    if (!/<title>[^<]+<\/title>/.test(html)) err(page, '<title> manquant');
    if (!/<meta name="description" content="[^"]+">/.test(html)) err(page, 'meta description manquante');
    if (/\sstyle="/.test(html)) err(page, 'attribut style="" interdit, utiliser une classe de components.css');
    if (/<style[\s>]/.test(html)) err(page, 'balise <style> interdite');
    if (/<script(?![^>]*\bsrc=)[^>]*>/.test(html)) err(page, 'script en ligne interdit');
    if (/innerHTML/.test(html)) err(page, 'innerHTML interdit');

    const emoji = html.replace(/[©®™]/g, '').match(/\p{Extended_Pictographic}/u);
    if (emoji) err(page, `emoji ou pictogramme interdit : « ${emoji[0]} »`);

    for (const m of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) {
      if (!/rel="[^"]*noopener/.test(m[0])) err(page, 'lien target="_blank" sans rel="noopener noreferrer"');
    }
    for (const m of html.matchAll(/<img\b[^>]*>/g)) {
      if (!/\salt="/.test(m[0])) err(page, 'image sans attribut alt');
    }

    for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
      const url = m[1];
      if (/^(https?:|mailto:|tel:|#|data:)/.test(url)) continue;
      const cible = url.split('#')[0];
      const chemin = cible.startsWith(BASE_404)
        ? cible.slice(BASE_404.length)
        : posix.normalize(posix.join(posix.dirname(page), cible));
      if (!existsSync(join(RACINE, chemin))) err(page, `lien cassé → ${url}`);
    }

    const texte = html
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<(script|head)[\s\S]*?<\/\1>/g, '')
      .replace(/<[^>]+>/g, ' ');
    if (/!/.test(texte)) avert(page, "point d'exclamation dans le texte affiché");
    const bas = texte.toLowerCase().replace(/\s+/g, ' ');
    for (const mot of MOTS_INTERDITS) {
      for (const m of bas.matchAll(new RegExp(mot, 'g'))) {
        // Une négation juste avant (« pas une expertise », « sans … approfondi ») est acceptée.
        if (/\b(pas|sans|ni)\b/.test(bas.slice(Math.max(0, m.index - 40), m.index))) continue;
        avert(page, `mot à éviter : « ${mot} » (rester factuel, niveau apprentissage)`);
        break;
      }
    }
    const n = (html.match(/Soon\.\.\./g) || []).length;
    if (n) aCompleter[page] = n;
  }

  const js = lire('js/main.js');
  if (/innerHTML/.test(js)) err('js/main.js', 'innerHTML interdit');

  for (const f of readdirSync(join(RACINE, 'css'))) {
    if (f === 'tokens.css') continue;
    const css = lire(`css/${f}`);
    const hex = css.match(/#[0-9a-fA-F]{3,8}\b/);
    if (hex) err(`css/${f}`, `couleur en dur ${hex[0]}, la déclarer dans tokens.css`);
  }

  console.log(`\nVérification de ${pages().length} pages\n`);
  if (Object.keys(aCompleter).length) {
    console.log('Champs « Soon... » restant à compléter avant l\'épreuve E4 :');
    for (const [p, n] of Object.entries(aCompleter)) console.log(`  ${String(n).padStart(2)}  ${p}`);
    console.log('');
  }
  for (const a of avertissements) console.log(`  avertissement  ${a}`);
  for (const e of erreurs) console.log(`  ERREUR         ${e}`);
  if (erreurs.length) {
    console.log(`\n${erreurs.length} erreur(s). À corriger avant de publier.`);
    process.exit(1);
  }
  console.log(`\nAucune erreur${avertissements.length ? `, ${avertissements.length} avertissement(s)` : ''}.`);
}

/* ---------- Nouvelle fiche ---------- */
function nouvelleFiche(slug, titre, numero) {
  if (!slug || !titre || !numero || !/^[a-z0-9-]+$/.test(slug) || !/^\d{1,2}$/.test(numero)) {
    console.error('Usage : node scripts/site.mjs nouvelle-fiche <slug-en-minuscules> "<Titre>" <n°E4>');
    console.error('Exemple : node scripts/site.mjs nouvelle-fiche supervision-zabbix "Supervision avec Zabbix" 9');
    process.exit(1);
  }
  const page = `projets/${slug}.html`;
  if (existsSync(join(RACINE, page))) {
    console.error(`${page} existe déjà.`);
    process.exit(1);
  }
  const e4 = `E4·${numero.padStart(2, '0')}`;
  const html = lire('modeles/fiche-projet.html')
    .replaceAll('{{titre}}', titre)
    .replaceAll('{{e4}}', e4);
  writeFileSync(join(RACINE, page), synchroniser(page, html));
  console.log(`Créé : ${page}  (${e4})`);
  console.log('À faire ensuite :');
  console.log(`  1. Remplir la fiche ${page}`);
  console.log(`  2. Ajouter une ligne dans projets/index.html (copier un <li> du sommaire, étiquette ${e4})`);
  console.log(`  3. Ajouter la ligne n°${Number(numero)} dans tableau-e4.html`);
  console.log('  4. node scripts/site.mjs verifier');
}

/* ---------- CLI ---------- */
const [commande, ...args] = process.argv.slice(2);
switch (commande) {
  case 'synchro': synchro(); break;
  case 'verifier': verifier(); break;
  case 'nouvelle-fiche': nouvelleFiche(...args); break;
  default:
    console.log('Commandes : synchro | verifier | nouvelle-fiche <slug> "<Titre>" <n°E4>');
    process.exit(commande ? 1 : 0);
}
