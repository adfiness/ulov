# ULOV – lovac na sniženja

Aplikacija koja tri puta dnevno proverava sniženja u radnjama i pokazuje šta je dobra kupovina u tvojoj veličini.

Uživo: https://adfiness.github.io/ulov/

## Šta je gde

- `docs/` – aplikacija (GitHub Pages je služi odavde). Radi na telefonu i na računaru, može da se doda na početni ekran.
- `docs/data/` – podaci koje aplikacija čita: `index.json` (spisak radnji) i `<radnja>-<pol>.json` (artikli).
- `scraper/` – čitanje sajtova (Node + Playwright).
  - `config.json` – radnje, adrese lista sniženja, veličine, pragovi.
  - `lpp.mjs` – čitač za Reserved, House, Cropp, Mohito i Sinsay (ista platforma).
  - `nb.mjs` – čitač za Sport Vision, Buzz i Tike (ista platforma).
  - `classify.mjs` – jedinstvene kategorije za sve radnje (po nazivu artikla).
  - `score.mjs` – ocena "ulova".
  - `recon.mjs` – izviđanje novog sajta pre pisanja čitača.
- `data/history/` – istorija cena po radnji (i opisi artikala).
- `.github/workflows/scrape.yml` – raspored: tri puta dnevno, plus ručno pokretanje.

## Kako se računa "ulov"

Svaki artikal dobija ocenu 0–100 iz: procenta popusta, cene u odnosu na slične artikle u istoj kategoriji, uštede u dinarima i toga da li je cena najniža otkad je pratimo. Oznaku ULOV dobija artikal sa popustom od bar 50% i ocenom od bar 60, isto za sve radnje. Pragovi su u `scraper/config.json` (`ulovMinOff`, `ulovMinScore`).

## Ručno pokretanje

Kartica **Actions** → *ULOV provera cena* → **Run workflow**.

- polje `store` prazno: sve uključene radnje; ili id jedne radnje (npr. `reserved`).
- polje `only`: probni rad koji ništa ne upisuje (npr. `m:43`).

## Dodavanje radnje

1. *ULOV izviđanje* (Actions) sa adresom liste sniženja: ispisuje status, kartice proizvoda i filtere.
2. Ako je sajt na platformi koju već čitamo, dovoljan je novi unos u `config.json`. Inače treba novi čitač u `scraper/`.
3. Probni rad sa `only`, pa `"enabled": true`.

## Ako radnja ne vrati ništa

Sajtovi ponekad odbiju adrese sa kojih GitHub čita (odgovor 403 ili 451). Tada stari podaci ostaju, a radnja je u aplikaciji označena kao zastarela do sledeće uspešne provere. U ispisu koraka `node scraper/scrape.mjs` piše adresa, status i broj artikala.


## Kako čitač radi

- Čita samo javne liste sniženja, tri puta dnevno, i predstavlja se kao `ULOV-bot`.
- Poštuje `robots.txt` svake radnje: ne šalje zahteve ka zabranjenim putanjama i drži razmak koji sajt traži (`scraper/robots.mjs`).
- Ne otvara stranice pojedinačnih proizvoda i ne kopira opise.
- Kad sajt odbije zahtev (403/429/451), staje bez ponovnih pokušaja; stari podaci ostaju do sledeće provere.
- Radnja se isključuje poljem `enabled: false` u `scraper/config.json`.
