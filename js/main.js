/**
 * Nathan Rama — BTS SIO SISR
 * Seul script du site : menu mobile accessible + année du pied de page.
 * Aucune dépendance, aucune injection de HTML, aucune animation en boucle.
 */
(function () {
  'use strict';

  var burger = document.getElementById('burger');
  var menu = document.getElementById('menu-principal');

  function fermer(rendreFocus) {
    menu.classList.remove('ouvert');
    burger.setAttribute('aria-expanded', 'false');
    if (rendreFocus) burger.focus();
  }

  if (burger && menu) {
    burger.addEventListener('click', function () {
      var ouvert = menu.classList.toggle('ouvert');
      burger.setAttribute('aria-expanded', ouvert ? 'true' : 'false');
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('ouvert')) fermer(true);
    });

    document.addEventListener('click', function (e) {
      if (menu.classList.contains('ouvert') && !menu.contains(e.target) && e.target !== burger) {
        fermer(false);
      }
    });
  }

  var annee = document.getElementById('annee-courante');
  if (annee) annee.textContent = String(new Date().getFullYear());
})();
