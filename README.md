# Cukrárna Eliška – web

Statický web (HTML, CSS, vanilla JavaScript) bez závislostí a bez build kroku.

## Struktura

| Soubor / složka | Obsah |
|---|---|
| `index.html` | úvodní stránka (aktuality, katalog, jedlý papír, kontakt) |
| `*-dorty.html`, `zakusky.html`, `svatebni.html`, … | stránky kategorií katalogu s galerií |
| `objednavka-jedly-papir.html` | formulář objednávky tisku jedlého papíru |
| `style.css` | společné styly všech stránek |
| `katalog.css` | karty kategorií, galerie a lightbox |
| `script.js` | menu, schovávání lišty, validace formuláře |
| `galerie.js` | lightbox galerií (jen na stránkách kategorií) |
| `img/` | obrázky; `img/katalog/<kategorie>/` fotky jednotlivých galerií |
| `video/` | promo video v sekci Aktuality (`promocukrarna.mp4`) |

Všechny cesty jsou relativní, takže web funguje v kořeni domény i v podsložce
(`https://UZIVATEL.github.io/NAZEV-REPOZITARE/`).

## Publikování na GitHub Pages

1. Vytvořte na GitHubu nový repozitář (např. `cukrarna-eliska`).
2. Nahrajte do něj **obsah** této složky tak, aby `index.html` ležel přímo
   v kořeni repozitáře (ne ve složce uvnitř), do větve `main`.
3. V repozitáři otevřete **Settings → Pages**.
4. V části *Build and deployment* zvolte **Source: Deploy from a branch**,
   **Branch: `main`**, složka **`/ (root)`** a klikněte na **Save**.
5. Za 1–2 minuty bude web dostupný na
   `https://UZIVATEL.github.io/NAZEV-REPOZITARE/`.

## Poznámky

- GitHub Pages rozlišuje velká a malá písmena v názvech souborů
  (`Dort1.jpeg` ≠ `dort1.jpeg`). Při přidávání obrázků dodržujte přesný název
  i v HTML.
- Formulář objednávky data nikam neodesílá (jen je zkontroluje a zobrazí
  potvrzení). GitHub Pages neumí zpracovat formulář na serveru – pro skutečné
  odesílání by byla potřeba externí služba (např. Formspree).
- Písma se načítají z Google Fonts a mapa z mapy.com – vyžadují připojení
  k internetu.
- Při nahrávání přes web GitHubu přetáhněte celé složky `img` a `video`,
  ne jen soubory – jinak se ztratí cesty a obrázky/video se nezobrazí.
