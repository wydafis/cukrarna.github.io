/* ==========================================================
   Cukrárna Eliška – lightbox pro galerie katalogu
   Společný skript pro všechny stránky kategorií.
   Galerie: <ul class="galerie"> s odkazy <a class="galerie-odkaz">,
   které vedou na velký obrázek (bez JavaScriptu se obrázek
   otevře normálně v prohlížeči).
   Ovládání: šipky na obrazovce, klávesy ← →, Escape zavře,
   klik mimo obrázek zavře, na mobilu i swipe prstem.
   Galerie běží ve smyčce (za posledním je první a naopak).
   ========================================================== */

'use strict';

(function () {
  const galerie = document.querySelector('.galerie');
  if (!galerie) {
    return;
  }

  const odkazy = Array.from(galerie.querySelectorAll('.galerie-odkaz'));
  let aktualni = 0;

  /* ---------- Vytvoření lightboxu (jednou pro celou stránku) ---------- */
  const lightbox = document.createElement('dialog');
  lightbox.className = 'lightbox';
  lightbox.setAttribute('aria-label', 'Zvětšený obrázek');
  lightbox.innerHTML =
    '<figure class="lightbox-obsah">' +
    '  <img src="" alt="">' +
    '  <figcaption aria-live="polite"></figcaption>' +
    '</figure>' +
    '<button type="button" class="lightbox-tlacitko lightbox-predchozi" aria-label="Předchozí obrázek">&#8249;</button>' +
    '<button type="button" class="lightbox-tlacitko lightbox-dalsi" aria-label="Další obrázek">&#8250;</button>' +
    '<button type="button" class="lightbox-tlacitko lightbox-zavrit" aria-label="Zavřít">&times;</button>';
  document.body.appendChild(lightbox);

  const velkyObrazek = lightbox.querySelector('img');
  const popisek = lightbox.querySelector('figcaption');

  /* ---------- Zobrazení obrázku ---------- */
  // Velký obrázek bere z href odkazu, alt z náhledu a popisek z figcaption.
  function zobraz(index) {
    // Modulo zajistí nekonečnou smyčku v obou směrech.
    aktualni = (index + odkazy.length) % odkazy.length;
    const odkaz = odkazy[aktualni];
    const nahled = odkaz.querySelector('img');

    velkyObrazek.src = odkaz.getAttribute('href');
    velkyObrazek.alt = nahled.alt;
    popisek.textContent = odkaz.querySelector('figcaption').textContent;
  }

  function otevri(index) {
    zobraz(index);
    lightbox.showModal();
    document.body.classList.add('dialog-otevreny'); // zákaz scrollu stránky (style.css)
  }

  function zavri() {
    lightbox.close();
  }

  /* ---------- Klik na obrázek v galerii ---------- */
  galerie.addEventListener('click', function (udalost) {
    const odkaz = udalost.target.closest('.galerie-odkaz');
    if (!odkaz) {
      return;
    }
    udalost.preventDefault();
    otevri(odkazy.indexOf(odkaz));
  });

  /* ---------- Ovládání uvnitř lightboxu ---------- */
  lightbox.querySelector('.lightbox-predchozi').addEventListener('click', function () {
    zobraz(aktualni - 1);
  });

  lightbox.querySelector('.lightbox-dalsi').addEventListener('click', function () {
    zobraz(aktualni + 1);
  });

  lightbox.querySelector('.lightbox-zavrit').addEventListener('click', zavri);

  // Klik kamkoli mimo samotný obrázek a tlačítka lightbox zavře.
  lightbox.addEventListener('click', function (udalost) {
    if (!udalost.target.closest('img, button')) {
      zavri();
    }
  });

  // Klávesy ← a →. Escape zavírá <dialog> sám od sebe.
  lightbox.addEventListener('keydown', function (udalost) {
    if (udalost.key === 'ArrowLeft') {
      udalost.preventDefault();
      zobraz(aktualni - 1);
    } else if (udalost.key === 'ArrowRight') {
      udalost.preventDefault();
      zobraz(aktualni + 1);
    }
  });

  // Po zavření (tlačítko, Escape, klik mimo) se stránka zase může posouvat
  // a fokus se vrátí na obrázek, ze kterého se lightbox otevřel.
  lightbox.addEventListener('close', function () {
    document.body.classList.remove('dialog-otevreny');
    odkazy[aktualni].focus();
  });

  /* ---------- Swipe na dotykových zařízeních ---------- */
  let startX = null;
  let startY = null;

  lightbox.addEventListener('touchstart', function (udalost) {
    startX = udalost.touches[0].clientX;
    startY = udalost.touches[0].clientY;
  }, { passive: true });

  lightbox.addEventListener('touchend', function (udalost) {
    if (startX === null) {
      return;
    }
    const rozdilX = udalost.changedTouches[0].clientX - startX;
    const rozdilY = udalost.changedTouches[0].clientY - startY;
    startX = null;

    // Vodorovný pohyb aspoň o 50 px = přechod na další / předchozí obrázek.
    if (Math.abs(rozdilX) > 50 && Math.abs(rozdilX) > Math.abs(rozdilY)) {
      zobraz(rozdilX < 0 ? aktualni + 1 : aktualni - 1);
    }
  }, { passive: true });
})();
