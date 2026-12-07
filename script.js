/* ==========================================================
   Cukrárna Eliška – sdílený skript pro všechny stránky webu
   (lightbox galerií katalogu je zvlášť v galerie.js)
   Obsah:
   1. Označení, že běží JavaScript
   2. Hamburger menu na mobilu
   3. Schovávání a vysouvání horní lišty podle směru scrollu
   4. Kotvy: lišta se nesmí schovat při automatickém dojezdu
      + logo na úvodní stránce plynule odroluje nahoru
   5. Objednávka jedlého papíru (validace) – jen na objednavka-jedly-papir.html
   ========================================================== */

'use strict';

/* ---------- 1. JavaScript běží ---------- */
// CSS podle této třídy ví, že může použít hamburger menu.
document.documentElement.classList.add('js');

const hlavicka = document.getElementById('hlavicka');

/* ---------- 2. Hamburger menu ---------- */
const tlacitkoMenu = document.querySelector('.menu-toggle');
const menu = document.getElementById('hlavni-menu');

function nastavMenu(otevrit) {
  hlavicka.classList.toggle('menu-otevrene', otevrit);
  tlacitkoMenu.setAttribute('aria-expanded', String(otevrit));
}

tlacitkoMenu.addEventListener('click', function () {
  const jeOtevrene = tlacitkoMenu.getAttribute('aria-expanded') === 'true';
  nastavMenu(!jeOtevrene);
});

// Po kliknutí na odkaz v menu se menu zavře.
menu.addEventListener('click', function (udalost) {
  if (udalost.target.closest('a')) {
    nastavMenu(false);
  }
});

// Klávesa Escape menu zavře.
document.addEventListener('keydown', function (udalost) {
  if (udalost.key === 'Escape') {
    nastavMenu(false);
  }
});

// Při zvětšení okna na desktop se menu vrátí do výchozího stavu.
window.addEventListener('resize', function () {
  if (window.innerWidth > 760) {
    nastavMenu(false);
  }
});

/* ---------- 3. Schovávání a vysouvání lišty ---------- */
let posledniScroll = window.scrollY; // poslední známá pozice scrollu
let zamekDo = 0;                     // do tohoto času (ms) se lišta nehýbe

function skrytHlavicku(skryt) {
  hlavicka.classList.toggle('skryta', skryt);
}

window.addEventListener('scroll', function () {
  const aktualni = window.scrollY;
  const rozdil = aktualni - posledniScroll;

  // Během zámku (dojezd na kotvu) nebo s otevřeným menu se lišta nemění.
  if (Date.now() < zamekDo || hlavicka.classList.contains('menu-otevrene')) {
    posledniScroll = aktualni;
    return;
  }

  if (aktualni < 100) {
    skrytHlavicku(false);      // úplně nahoře je lišta vždy vidět
  } else if (rozdil > 5) {
    skrytHlavicku(true);       // scroll dolů -> lišta zajede nahoru
  } else if (rozdil < -5) {
    skrytHlavicku(false);      // scroll nahoru -> lišta se vysune
  }

  // Pozici si pamatujeme až při znatelném pohybu (ignorujeme drobné záchvěvy).
  if (Math.abs(rozdil) > 5) {
    posledniScroll = aktualni;
  }
});

// Při tabulátorové navigaci se lišta ukáže, aby fokus nezmizel mimo obrazovku.
hlavicka.addEventListener('focusin', function () {
  skrytHlavicku(false);
});

/* ---------- 4. Kotvy ---------- */
// Úvodní stránka má dvě adresy: ".../repozitar/" i ".../repozitar/index.html"
// (např. na GitHub Pages). Pro porovnání je převedeme na stejný tvar.
function normalizujCestu(cesta) {
  return cesta.endsWith('/') ? cesta + 'index.html' : cesta;
}

// Kliknutí na odkaz s kotvou na stejné stránce: lišta se na 1 s zamkne.
document.addEventListener('click', function (udalost) {
  const odkaz = udalost.target.closest('a[href*="#"]');
  if (!odkaz) {
    return;
  }
  const adresa = new URL(odkaz.href);
  if (normalizujCestu(adresa.pathname) === normalizujCestu(window.location.pathname) && adresa.hash !== '') {
    zamekDo = Date.now() + 1000;
    skrytHlavicku(false);
  }
});

// Logo na stránce, kam samo odkazuje (index.html): místo znovunačtení plynule odroluje nahoru.
document.querySelectorAll('a.logo').forEach(function (logo) {
  logo.addEventListener('click', function (udalost) {
    const adresa = new URL(logo.href);
    if (normalizujCestu(adresa.pathname) !== normalizujCestu(window.location.pathname)) {
      return; // z podstránky normálně přejdeme na index.html
    }
    udalost.preventDefault();
    const bezAnimace = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    zamekDo = Date.now() + 1000;
    skrytHlavicku(false);
    window.scrollTo({ top: 0, behavior: bezAnimace ? 'auto' : 'smooth' });
    // Odstraní případnou kotvu (#katalog apod.) z adresy.
    if (window.location.hash !== '') {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  });
});

// Příchod z jiné stránky rovnou na kotvu (např. zakusky.html -> index.html#katalog).
if (window.location.hash !== '') {
  zamekDo = Date.now() + 1000;
}

// Kdo má v systému vypnuté animace, tomu se video v Aktualitách samo nespustí
// (může si ho pustit tlačítkem v ovládání videa).
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll('video[autoplay]').forEach(function (video) {
    video.removeAttribute('autoplay');
    video.pause();
  });
}

/* ---------- 5. Objednávka jedlého papíru (objednavka-jedly-papir.html) ---------- */
const objednavka = document.getElementById('objednavka-papir');

if (objednavka) {
  const stavObjednavky = document.getElementById('op-status');
  const vyzvednuti = document.getElementById('op-vyzvednuti');

  // Datum ve tvaru RRRR-MM-DD pro atribut min u <input type="date">.
  function datumPoDnech(dny) {
    const d = new Date();
    d.setDate(d.getDate() + dny);
    const mesic = String(d.getMonth() + 1).padStart(2, '0');
    const den = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + mesic + '-' + den;
  }

  // Objednávat je nutné minimálně dva dny předem.
  const nejdrive = datumPoDnech(2);
  vyzvednuti.min = nejdrive;

  // Kontrolovaná pole: id pole a funkce, která vrací text chyby (prázdný řetězec = v pořádku).
  const pravidlaObjednavky = [
    {
      id: 'op-jmeno',
      zkontroluj: function (h) {
        return h.trim().length < 2 ? 'Vyplňte prosím své jméno.' : '';
      }
    },
    {
      id: 'op-telefon',
      zkontroluj: function (h) {
        const vzor = /^(\+420)?\s?\d{3}\s?\d{3}\s?\d{3}$/;
        return vzor.test(h.trim()) ? '' : 'Telefon zadejte ve tvaru 732 976 578.';
      }
    },
    {
      id: 'op-email',
      zkontroluj: function (h) {
        const vzor = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return vzor.test(h.trim()) ? '' : 'Zadejte prosím platný e-mail, např. jmeno@seznam.cz.';
      }
    },
    {
      id: 'op-vyzvednuti',
      zkontroluj: function (h) {
        if (h === '') {
          return 'Vyberte prosím datum vyzvednutí.';
        }
        return h < nejdrive ? 'Objednávejte prosím minimálně dva dny předem.' : '';
      }
    },
    {
      id: 'op-prumer',
      zkontroluj: function (h) {
        const cislo = parseFloat(h.replace(',', '.'));
        if (isNaN(cislo)) {
          return 'Zadejte prosím průměr v cm.';
        }
        return cislo <= 0 || cislo > 21 ? 'Průměr může být nejvýše 21 cm.' : '';
      }
    }
  ];

  // Zobrazí nebo smaže chybu u pole (do <span id="…-chyba">). Vrací true, když je pole v pořádku.
  function nastavChybuObjednavky(pole, text) {
    document.getElementById(pole.id + '-chyba').textContent = text;
    if (text === '') {
      pole.removeAttribute('aria-invalid');
    } else {
      pole.setAttribute('aria-invalid', 'true');
    }
    return text === '';
  }

  // Odeslání: zkontroluje všechna pole, při chybě přesune kurzor na první chybné pole.
  objednavka.addEventListener('submit', function (udalost) {
    udalost.preventDefault(); // stránku nenačítáme znovu, data se zatím nikam neposílají
    stavObjednavky.textContent = '';

    let prvniChyba = null;
    pravidlaObjednavky.forEach(function (pravidlo) {
      const pole = document.getElementById(pravidlo.id);
      if (!nastavChybuObjednavky(pole, pravidlo.zkontroluj(pole.value)) && prvniChyba === null) {
        prvniChyba = pole;
      }
    });

    if (prvniChyba !== null) {
      prvniChyba.focus();
      return;
    }

    stavObjednavky.textContent = 'Děkujeme, objednávka je v pořádku vyplněná. (Ukázka: objednávka se nikam neodeslala, pro objednávku prosím volejte 732 976 578 nebo pište na cukrarky@atlas.cz.)';
    objednavka.reset();
  });
}
