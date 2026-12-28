# ULOV – lovac na sniženja

Lična aplikacija koja na svaka 3 sata proverava sniženja i pokazuje šta je dobra kupovina u tvojoj veličini.

- `scraper/` – skripta koja čita sajtove (Node + Playwright). Podešavanja radnji, kategorija i veličina su u `scraper/config.json`.
- `docs/` – aplikacija za telefon (GitHub Pages je služi odavde). Podaci su u `docs/data/items.json`.
- `data/history.json` – istorija cena.
- `.github/workflows/scrape.yml` – raspored: na svaka 3 sata, plus ručno pokretanje.

## Postavljanje (jednom, oko 15 minuta)

1. Na GitHub-u napravi novi **javni** repo sa imenom `ulov`, bez README fajla.
2. Na strani praznog repoa klikni **uploading an existing file** i prevuci **sadržaj** ovog foldera (sve fajlove i foldere, uključujući `.github`). Potvrdi sa **Commit changes**.
   Ako se folder `.github` ne pojavi u repou: **Add file → Create new file**, u polje za ime upiši `.github/workflows/scrape.yml` i nalepi sadržaj tog fajla.
3. **Settings → Pages**: Source = *Deploy from a branch*, Branch = `main`, folder = `/docs`, pa **Save**.
4. **Settings → Actions → General → Workflow permissions**: izaberi *Read and write permissions*, pa **Save**.
5. Kartica **Actions** → *ULOV provera cena* → **Run workflow**. Prva provera traje oko 5 minuta.
6. Na iPhone-u u Safariju otvori `https://adfiness.github.io/ulov/`, pa **Share → Add to Home Screen**.

## Kako se računa "ulov"

Svaki artikal dobija ocenu 0–100 iz: procenta popusta, cene u odnosu na slične artikle u istoj kategoriji, uštede u dinarima i toga da li je cena najniža otkad je pratimo. Oznaku ULOV dobija najboljih oko 15% trenutne ponude. Pragovi su u `scraper/config.json` (`ulovTopShare`, `ulovMinScore`).

## Promena veličina ili kategorija

Izmeni `scraper/config.json` direktno na GitHub-u (olovka gore desno na fajlu). Veličina je deo adrese sajta, npr. `.../jeans/s/29`.

## Ako provera ne nađe ništa

U kartici Actions otvori poslednje pokretanje i pogledaj ispis koraka `node scraper/scrape.mjs`: za svaku kategoriju piše adresa, HTTP status i broj artikala. Slike ekrana praznih strana završavaju u `data/debug/`.
