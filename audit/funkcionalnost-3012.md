# ULOV: provera funkcionalnosti (30. 12. 2026)

Pitanje: da li sistem radi ono što tvrdi, od čitača do telefona, i gde puca, laže ili se ponaša nelogično.

Kratak odgovor: **jezgro radi (čitač čuva dobre podatke kad radnja odbije, pretraga i filteri se ne ruše, XSS ne prolazi, svih 51 postojećih provera prolazi), ali ima 2 kritične i 18 ozbiljnih grešaka.** Najteže su: aplikacija ostaje zauvek na uvodnom ekranu ako jedan fajl podataka ne stigne; podaci jednog naloga prelaze u drugi na istom uređaju; sačuvani artikli se lažno prikazuju kao rasprodati; dva uređaja jedan drugom brišu izmene; brojevi na početnoj se i dalje ne slažu sa listama; a tri današnje izmene (raspored provera, čišćenje brendova, svođenje garderobe) pokvarile su stvari u delovima koji nisu dirani.

Broj grešaka: **kritično 2, ozbiljno 18, sitno 14**. Sve su ponovljene, osim gde izričito piše da je iz čitanja koda.

Slike i skripte: `/home/claude/audit/funkcionalnost-3012/`. Redovi u kodu su iz `/home/claude/ulov` (stanje `e99cef9`).

---

## 1. Šta je testirano i kako

Kopija celog repoa u `/tmp/krit3`, server na 8853 (ugašen), headless Chromium sa softverskim GL-om, spoljni hostovi blokirani, nalog preko `tests/sb_stub.js`. U `/home/claude/ulov` ništa nije menjano.

| Oblast | Kako | Skripta |
|---|---|---|
| Postojeće provere | `npm test` (5 fajlova) i svih 51 test iz `tests/qa_flows.py`: sve prolazi | `kh.py` |
| A. Tok podataka | Pravi `scrape.mjs` i `index.mjs` nad lažnim motorom i lažnim satom, 16 uzastopnih provera: prvo čitanje, pad i rast cene, nestanak i povratak, 0 artikala, greška motora, 403, prekid na pola, nagli pad tri puta, nestanak celog pola, 15 dana istorije, dečji i pokvareni nazivi | `citac-lazni/run.mjs` |
| A. Podaci u repou | Svih 29 572 zapisa: oznake, popust naspram računa, polja | u izveštaju |
| B. Pretraga | 66 upita kroz polje za pretragu | `b1.py` |
| B. Filteri i adresa | 6 pokušaja XSS kroz adresu, 20 adresa sa ispravnim i neispravnim filterima (svaka i posle osvežavanja), brend sa razmakom, filter + redosled + „prikaži još” + povratak sa artikla, prelazak između lista, OBOJE, promena veličine uz aktivan filter | `b2.py`, `b9.py` |
| C. Sačuvano, praćenje, pravila | Pripremljeno stanje sa 6 sačuvanih (pao, poskupeo, nestao, drugi pol, isključena radnja), 4 ciljne cene, 3 pravila; 11 unosa ciljne cene; izvoz i uvoz, 4 pokvarena koda | `b4.py` |
| D. Nalog i oblak | Registracija gosta sa podacima, odjava i drugi nalog na istom uređaju, dva uređaja sa istim nalogom (brisanje, sukob izmena), garderoba, nagrade sa servera, brisanje naloga | `b7.py` |
| D. SQL | Svih 7 fajlova pročitano; spisak komada i cena iz `wear.js` + `lik3d.js` upoređen skriptom sa `wear_price`, `wear_earn` i spiskom u `claim_rewards` | `wearcmp.mjs` |
| E. Obaveštenja | `alertsFor` i `message` iz `notify.mjs` nad lažnim podacima; sati slanja izračunati za novi raspored, zima i leto | `notif.mjs` |
| F. Dodir sa igrom | Traka na početnoj i hub za tri stanja `ulov.m3`; životi i dnevna dopuna na stranici igre | `b7.py`, `b8b.py` |
| G. Robusnost | 164 pokvarena stanja localStorage (svaki ključ, pogrešan tip, pokvarena polja u `prefs`, `m3`, `saved`), zabranjen localStorage, 19 ruta bez podešavanja, osvežavanje na 18 ruta; radnja koja visi, radnja sa greškom 500, 7 oblika pokvarenog `index.json`, 3 pokvarena fajla radnje, radnja stara 6 dana, aplikacija ostavljena otvorena 30 h, dvoklik, service worker i rad bez mreže, WebGL isključen i `three.min.js` nedostupan | `b5.py`, `b5b.py`, `b6.py`, `b8.py`, `b8b.py` |
| H. Tačnost | Brojevi na početnoj naspram svake liste (muško i žensko), popust naspram računa, padeži za 16 brojeva | `b3.py` |

**Šta nije moglo ili nije urađeno:**

- Čitač protiv pravih sajtova, pravi `robots.txt`, pravi GitHub Actions: nije pokretano (zabranjeno). Raspored i koraci su provereni čitanjem i računom.
- Prava Supabase baza: ne znam koji su SQL fajlovi stvarno pušteni ni kojim redom. Sve o bazi je iz čitanja fajlova.
- Prava obaveštenja, iPhone, instalirana aplikacija: ništa od toga. Deo E je račun nad kodom.
- **Nova verzija preko service worker-a**: lokalni server ne šalje `Cache-Control`, pa je pregledač dva puta vratio staru `app.js` iz svog keša. To je osobina lokalnog servera, ne dokaz greške. Šta važi na GitHub Pages nisam mogao da izmerim.
- **Brzina na sporoj vezi**: moj test je fajlove usporavao jedan po jedan (24,6 s), a pregledač ih uživo traži paralelno. Broj ne važi; važi samo to da se ništa ne prikaže dok ne stignu svi fajlovi.
- Prvi prolaz robusnosti (192 stanja) prekinut je posle 30 minuta; ponovljen je u manjem obimu. Iz prvog prolaza važe rezultati za `prefs`, `saved`, `hidden`, `watch`, `game`, `profile`, `wallet`, `pend`, `own`, `wlog`; iz drugog za `wn`, `alseen`, `m3`, `lastVisit`, `u3c`, `inv`, `sdays`, `rwq` i sva pokvarena polja u `prefs`, `m3`, `saved`. Za `prevVisit`, `seed`, `saveTip`, `synced`, `mod`, `pushOn` nema rezultata sa pogrešnim tipom.
- Fotografije artikala (blokirani hostovi), igra iznutra, čopor sa pravim članovima.

---

## 2. Potvrđene greške

### KRITIČNO

**K1. Jedan fajl podataka koji ne stigne ostavlja aplikaciju zauvek na uvodnom ekranu.**
Koraci: otvori aplikaciju dok zahtev za jednu radnju (probano: `buzz-m.json`) ostane bez odgovora.
Očekivano: ostale radnje se prikažu, uz poruku da jedna fali.
Stvarno: posle 12 s i dalje „Proveravam cene…”, `#app` prazan (`g-jedna-radnja-visi-12s-t390.png`). Nema isteka vremena ni dugmeta.
Uzrok: `app.js:1897` (`getJson` bez isteka), `app.js:1908` (`Promise.all` čeka sve), `app.js:1913` (`done` tek posle svega). Greška 500 je obrađena; zahtev koji visi nije. Na mobilnoj mreži to je običan slučaj.
Ispravka: istek od 8 do 10 s po fajlu (`AbortController`), prikaz čim stigne `index.json` i prvi fajl, ostalo se dopunjava.

**K2. Podaci jednog naloga prelaze u drugi nalog na istom uređaju.**
Koraci: nalog A sa 2 sačuvana i ciljnom cenom, ODJAVI SE, pa NAPRAVI NALOG ili PRIJAVI SE kao B.
Očekivano: B vidi samo svoje.
Stvarno: u oblaku naloga B su oba sačuvana artikla i ciljna cena naloga A. Spajanje ne može da se poništi.
Uzrok: `app.js:1523` (odjava ne dira lokalne podatke) i `app.js:1295-1305` (pri prvoj prijavi na uređaju lokalno sačuvano i praćenje se spajaju u nalog).
Ispravka: pri odjavi obrisati `saved`, `watch`, `hidden`, `prefs.jr`, `wallet`, `own`; ili spajati lokalno samo ako `syncedUser` nikad nije bio postavljen.

### OZBILJNO

**O1. Sačuvan artikal drugog pola otvara se kao „VIŠE NIJE NA SNIŽENJU”.**
Koraci: muška ponuda, u sačuvanom ženska haljina koja je i dalje na sniženju (tipično: lista želja partnera, pa SAČUVAJ SVE KOD SEBE; ili promena pola). Osveži, otvori artikal.
Stvarno: „VIŠE NIJE NA SNIŽENJU · artikal je rasprodat ili je vraćen na punu cenu”, nema KUPI, nema veličina (`c-sacuvan-drugi-pol-kao-nestao-t390.png`). U listi SAČUVANO ista kartica stoji bez ikakve oznake, sa starom cenom.
Uzrok: `app.js:505-508`. Drugi pol se učitava samo kad artikla nema nigde (`!it`), a sačuvana kopija postoji, pa se odmah zaključi `gone = !liveById(id)`.
Ispravka: ako je `it.profile` van prikaza i taj pol nije učitan, prvo `loadGender(it.profile)`, pa tek onda suditi.

**O2. Kad jedna radnja ne može da se učita, njeni sačuvani i praćeni artikli postaju „rasprodati”.**
Koraci: `reserved-m.json` vrati 500 (ili neispravan JSON). Otvori SAČUVANO, artikal, PRAĆENJE.
Stvarno: na početnoj piše „Neke radnje nisu učitane”, ali kartica nosi „VIŠE NIJE NA SNIŽENJU”, artikal „PROVERI U RADNJI” umesto KUPI, praćenje „više nije na sniženju · cilj 500 RSD · UKLONI” (`g-radnja-pala-sacuvano-t390.png`). Korisnik će ukloniti praćenje artikla koji je živ.
Uzrok: `app.js:133` (`isGone` gleda samo `S.loading` i `S.error`, ne i `S.failed`), `app.js:508`, `app.js:648`.
Ispravka: pamtiti koje radnje nisu učitane (`S.loaded[id + '-' + pol]`) i za njih ne tvrditi ništa.

**O3. Podaci stari danima prikazuju se kao sveži.**
Koraci: radnja blokirana 6 dana (`stale`, `blocked`), ostale sveže. Otvori njen artikal.
Stvarno: „Cena i veličine su pročitane sa sajta radnje pre 1 h”, „DOSTUPNE VELIČINE · pre 1 h”. Početna: „AŽURIRANO PRE 1 H”, bez upozorenja. U listama nema oznake. Jedino STANJE RADNJI kaže „pre 6 d · BLOKIRANO”.
Uzrok: `app.js:517` i `app.js:533` koriste `S.data.updated`, a to je najnovije vreme bilo koje radnje (`scraper/index.mjs:14`). Čitač stare podatke drži bez roka (`scraper/scrape.mjs:58-66`): radnja koja se svaki put prekine na pola ostaje zauvek na starim cenama.
Ispravka: na artiklu pisati vreme te radnje; posle 48 h oznaka na kartici; posle N dana radnju izbaciti iz `index.json`.

**O4. Otvorena aplikacija nikad ne traži nove podatke.**
Koraci: otvori, ostavi 30 h (instalirana aplikacija na telefonu se ne učitava iznova), vrati se.
Stvarno: nijedan novi zahtev za `index.json` (1 pre, 1 posle). Na početnoj piše „AŽURIRANO PRE 2 D”, a cene su od prekjuče.
Uzrok: podaci se traže samo jednom, `app.js:1910`. `visibilitychange` (`app.js:1894`) proverava samo zadatke igre.
Ispravka: pri povratku na aplikaciju, ako je prošlo više od sat vremena, ponovo učitati `index.json` i fajlove čiji se `updated` promenio.

**O5. Artikal obrisan iz sačuvanog vraća se sa drugog uređaja.**
Koraci: dva uređaja, isti nalog, oba imaju X. Na A ukloni X. Otvori B. Otvori A.
Stvarno: B i dalje ima X i vraća ga u oblak; A ga dobija nazad.
Uzrok: `app.js:1303-1305`: sačuvano se uvek spaja (unija), brisanje se nigde ne pamti.
Ispravka: uz `saved` čuvati spisak obrisanih sa vremenom, ili sačuvano tretirati kao ostalo (novije stanje pobeđuje).

**O6. Izmena na jednom uređaju briše izmenu sa drugog.**
Koraci: A postavi ciljnu cenu. B (koji to još nije preuzeo) promeni „Najmanji popust”. Otvori B, pa A.
Stvarno: ciljna cena nestaje iz oblaka i sa uređaja A.
Uzrok: `app.js:1296-1302` i `app.js:1325`. Ceo profil (podešavanja, praćenje, sakriveno) ide kao jedan paket i pobeđuje onaj sa novijim satom uređaja.
Ispravka: spajati po delovima (`watch` po ključu sa vremenom izmene), ili bar ne slati lokalno stanje preko novijeg oblaka bez spajanja.

**O7. Čip radnje na početnoj nevidljivo filtrira sve liste.**
Koraci: na početnoj tapni RESERVED, otvori JAKNE.
Stvarno: 151 artikal umesto 586, bez ijedne oznake filtera, adresa čista (`#c-jakne`). Isto važi za NOVO, NAJJAČI ULOV, brojeve uz pravila i „slično”. Posle osvežavanja broj je opet 586.
Uzrok: `app.js:99` (`S.storeFilter` važi u `visible()` za sve osim pretrage), `app.js:924`.
Ispravka: čip neka postavi `F.store` (vidljiv, u adresi) ili neka važi samo na početnoj.

**O8. Filteri prelaze u drugu listu i u pretragu preko stranice artikla.**
Koraci 1: `#best?max=1000`, otvori artikal, tapni SVE IZ KATEGORIJE OBUĆA. Stvarno: OBUĆA sa 16 artikala umesto 1 260 (`#c-obuca?max=1000`).
Koraci 2: `#best?max=1000&sort=price`, otvori artikal, tab ULOV, upiši „jakna”. Stvarno: „0 artikala · PRAZNO” umesto 476 (`b-filter-curi-u-pretragu-t390.png`).
Uzrok: `app.js:829`: filteri se čuvaju pri svakom prelazu sa artikla, a treba samo pri povratku na istu listu.
Ispravka: čuvati `F` samo kad je odredište lista sa koje se došlo (`SCR[to]`).

**O9. Pretraga čita broj modela kao cenu ili veličinu.**
Koraci: „new balance 574”.
Stvarno: „Nema toga do 574 RSD” (`b-pretraga-new-balance-574-t390.png`), a „new balance” daje 83. „ultraboost 22” daje „Nema toga u veličini 22”. U podacima 164 naziva ima broj od 300 naviše (New Balance 370, 408, 480, 530, 725, 997) i 95 ima broj od 20 do 52.
Uzrok: `app.js:79` (svaki broj od 300 naviše je cena) i `app.js:81` (svaki dvocifren broj 20 do 52 je veličina).
Ispravka: broj je cena samo uz „do / ispod / max / rsd / din”; ako upit sa tumačenjem daje 0, ponoviti sa brojem kao rečju.

**O10. „ranac” i „jakna 3xl” daju nula.**
„ranac”: 0 rezultata, a 234 artikla imaju tu reč u nazivu (`b-pretraga-ranac-t390.png`). Uzrok: `app.js:70` svodi „ranac” na „ran”, a `app.js:92` za koren od 3 slova dozvoljava samo nastavke `a, e, i, o, u, om, ama, ica, ice`, pa „ranac” ne prolazi. „rancevi” radi samo zato što padne na naziv kategorije.
„jakna 3xl” i „jakna xxxl”: 0, a 68 jakni ima tu veličinu. Uzrok: `app.js:80` pretvara upit u `XXXL`, a veličine u podacima su svedene na `3XL` (`app.js:218`).
Ispravka: izbaciti `ranac: 'ran'` i `rancev: 'ran'`; veličinu iz upita provući kroz `SZMAP`.

**O11. Brojevi na početnoj se i dalje ne slažu sa listama.**
Stvarno (muško M/32/43): pločica „Jakne i kaputi 726 artikala”, lista „586 artikala”; tako je u svih 15 kategorija (žensko: svih 17). „547 DOBRIH ULOVA” na početnoj, NAJJAČI ULOV 436. Dugme vrste „Čizme 121”, tap daje 93. (`h-plocice-kategorija-t390.png`, `h-lista-jakne-broj-t390.png`.) Slažu se samo NOVO i PRAĆENJE (191 i 191) i brojevi uz pravila.
Uzrok: liste broje sklopljene boje (`app.js:451`), a pločice, traka kategorija, statistika i dugmad vrste broje svaku boju (`app.js:352`, `365`, `381`, `427`).
Ispravka: jedna funkcija za brojanje (`fold(...).length`) na svim mestima.

**O12. Nedeljni pregled posle današnje promene rasporeda ne može nikad da se pošalje, a obaveštenja praktično idu jednom dnevno.**
Račun (`notif.mjs`): pregled se šalje samo između 17 i 21 h (`scraper/notify.mjs:105`). Provere sada kreću u 04:17, 12:17 i 20:17 UTC (`scrape.yml:5`), što je u Beogradu 5, 13 i 21 h zimi, 6, 14 i 22 h leti. Nijedna ne pada u prozor.
Uz to: jutarnja provera je uvek u tihim satima (`notify.mjs:152`), večernja zimi ima 43 minuta do 22 h (posao sme da traje 90), a leti je uvek u tihim satima. Pad cene iz jutarnje ili večernje provere stiže sutradan oko 13:30.
Ispravka: prozor nedeljnog pregleda vezati za proveru u 13 h; noćne vesti slati prvom dnevnom proverom ili dodati lagan korak samo za slanje u 8 i 18 h.

**O13. Pravila za brendove koje aplikacija ispravlja nikad ne pogađaju na serveru.**
Koraci: u aplikaciji napravi pravilo za brend ON, BEVERLY HILLS POLO CLUB ili DR. MARTENS (tako se sada zovu u spisku).
Stvarno (`notif.mjs`): server te artikle i dalje zove ONCLOUD, BHPC, DR MARTENS, pa pravilo ima 0 pogodaka i obaveštenje nikad ne ide.
Uzrok: `app.js:250` (`BRAND_FIX`) nema parnjaka u `scraper/notify.mjs:57-61`.
Ispravka: brend ispravljati u čitaču pri upisu, pa da ga i aplikacija i obaveštenja čitaju gotovog.

**O14. Server dodeljuje komade kojih u aplikaciji više nema.**
Poređenje (`wearcmp.mjs`): aplikacija posle svođenja ima 28 komada. Server i dalje dodeljuje `bg_proplanak` (zona 2), `bg_magla` (zona 6), `bdg_plamen` (7 dana), `bg_vatra` (30 dana) (`supabase-garderoba.sql:255-256`), `bg_zima`, `bg_cvet`, `bg_leto`, `bg_jesen` (12 dana sezone, `supabase-copor.sql:227`) i četiri retka lika (`supabase-likovi.sql`).
Ponovljeno: kad server vrati `bg_proplanak` i `bdg_plamen`, iskoči prozor „OSVOJIO SI · Livada · zona 2 · OBUCI” (`d-nagrada-nevidljiv-komad-t390.png`). Posle OBUCI na liku se ne vidi ništa, u garderobi piše „OSVAJA SE 0 / 12”, a komada nema ni na jednoj pločici.
Uzrok: `lik3d.js:224` čisti `WR.ITEMS`, `WR.EARN`, `WR.AV`, `WR.AVP`, ali ne i `WR.BY`, pa prozor nagrade, `clean`, cilj u garderobi i provera vlasništva i dalje poznaju svih 100 komada i 4 retka lika.
Ispravka: u `patch` očistiti i `BY`; iz `claim_rewards`, `season_claim` i `claim_avatars` izbaciti ono čega nema, ili te komade nacrtati.

**O15. Bez WebGL-a nema lika nigde, a garderoba su prazne kutije.**
Koraci: WebGL nedostupan, ili `lik3d/three.min.js` (608 KB) ne stigne.
Stvarno: portal radi i nema JS grešaka, ali je svaka slika lika prazna: početna 6 od 6, profil 8 od 8, garderoba 13 od 13 (`g-bez-webgl-null-wardrobe-t390.png`). Nema rezervnog crteža, iako stari 2D crteži i dalje stoje u `wear.js`.
Uzrok: `lik3d.js:228-234` zamenjuje `WR.svg`, `WR.fig` i `WR.tile` bez provere da li 3D radi.
Ispravka: sačuvati stare funkcije i vratiti se na njih kad 3D ne krene.

**O16. Jedna neočekivana vrednost u sačuvanom stanju trajno zaglavi uvodni ekran.**
Neispravan JSON je pokriven (vraća se podrazumevano). Ispravan JSON pogrešnog oblika nije: od 164 probana stanja, uvodni ekran ostaje zauvek za `prefs` kao broj ili tekst, `prefs.sizes = null`, `sizes.top = "M"`, `storesOff`, `catsOff` ili `scOff = null`, `jr.l = [null]`, `dq.done = null`, `saved = null`, `hidden = null`, `game` kao broj ili tekst, `wlog` u bilo kom pogrešnom obliku. Pojedinačni ekrani padaju za `rules`, `own`, pokvaren zapis u `saved`.
Isti put postoji bez kvara diska: uvoz koda profila sa `storesOff: null` prolazi proveru (`app.js:897`, `typeof null === 'object'`) i posle toga nijedan ekran ne radi; stanje sa naloga se prihvata uz jedinu proveru da postoji `sizes` (`app.js:1297`).
Uzrok: prvo crtanje nije zaštićeno (`app.js:1889-1893`), pa svaka greška u `route()` ostavlja uvodni ekran.
Ispravka: jedna funkcija koja posle učitavanja, uvoza i preuzimanja sa naloga svede `P`, `saved`, `hidden`, `wlog`, `own`, `game` na ispravan oblik; `try/catch` oko prvog crtanja sa ekranom „nešto nije u redu · OBRIŠI PODEŠAVANJA”.

**O17. Dvostruki tap pogađa susedni element.**
Dvoklik na X prve kartice sakrije dva artikla (druga kartica sklizne pod prst); VRATI vraća samo jedan, drugi ostaje sakriven bez traga. Dvoklik na prvo brzo pravilo doda dva različita pravila (obuća do 5 000 i jakne do 8 000).
Uzrok: `app.js:953` i `app.js:931`: posle prvog tapa sadržaj se pomeri, drugi tap pada na ono što je došlo na to mesto.
Ispravka: 400 ms posle `hide` i `rulepre` ne primati isti `data-act`.

**O18. Artikal koji izostane jednu proveru vraća se kao NOVO.**
Koraci (`citac-lazni/run.mjs`, korak S3): artikal izostane u jednoj proveri i vrati se po istoj ceni.
Stvarno: `changedAt` dobija vreme povratka iako je `first` star. Artikal nosi oznaku NOVO, ulazi u broj „novih” i u obaveštenje „Novo po tvom pravilu”. Dovoljno je da jedna strana liste ne stigne (ispod praga od 60% pada).
Uzrok: `scraper/scrape.mjs:96`: „nema ga u prošlom fajlu” znači „nov”, bez pogleda u istoriju.
Ispravka: ako `history[it.id]` postoji i cena nije niža od poslednje zabeležene, zadržati stari `changedAt` (čuvati ga u istoriji).

### SITNO

- **S1.** „Prva provera cena stiže za najviše tri sata” (`app.js:374`): raspored je sada na osam sati.
- **S2.** Mrtav kod rezervnog termina u `scrape.yml:39-40` (raspored `47 …` više ne postoji).
- **S3.** Neispravne vrednosti u adresi daju besmislene oznake: `off=-1` daje „OD −-1%”, `max=-5` „DO -5 RSD”, `max=1e9` „DO 1 RSD”, `off=999` „OD −999%” (`app.js:768`).
- **S4.** `#saved?x=1` prikazuje početnu; `#c-OBUCA?max=1000` daje naslov „OBUCA?MAX=1000” (`app.js:772-775`).
- **S5.** Ciljna cena: „1e3” postaje 13 RSD, „12,5” postaje 125 RSD, „-500” postaje 500; u polju ostaje ono što je otkucano (`app.js:985-989`).
- **S6.** Padeži: „5 izabrana” (`app.js:454`), „1 novih sniženja” (`:641`), „1 novih dobrih ulova” (`:1830`), „2 DOBRIH ULOVA” (`:379`), „Novosti za 5 artikla” (`notify.mjs:116`), „+22 boja” (`app.js:199`). Funkcije `artW`, `poenW`, `zvW`, `danW`, `komW` su tačne za svih 16 probanih brojeva.
- **S7.** Sačuvano i praćeno iz isključene radnje nosi sirovu oznaku: „TOMTAILOR”, „PROVERI U RADNJI TOMTAILOR”, „tomtailor · cilj 900 RSD” (`app.js:55`; `c-tomtailor-siroce-t390.png`).
- **S8.** Izvoz i uvoz profila: gubi se cena iz trenutka čuvanja (oznaka „PALO 700 RSD” nestaje), nestali artikli se tiho odbace (2 od 6), a uvoz sačuvano dodaje dok praćenje i sakriveno zamenjuje (`app.js:889-905`).
- **S9.** Lista želja se tiho seče na 40 artikala (`app.js:936`).
- **S10.** `ulov.m3` bez `stars`, sa `lvl` kao tekstom ili negativnim: tab IGRA ne radi (`app.js:1446`, `1451`, `1456`).
- **S11.** Posle 80. nivoa hub piše „SLEDEĆI NIVO 81” i „IGRAJ NIVO 81 →” (`app.js:1457`, `1462`).
- **S12.** Bez mreže, igra koja nikad nije otvorena: na adresi `igra/` dobija se uvodni ekran portala koji se ne sklanja (`sw.js:13`; `igra/` nije u `SHELL`).
- **S13.** Artikal bez polja `cat` u fajlu radnje ruši početnu svima (`app.js:376`); radnja bez `counts` u indeksu ruši STANJE RADNJI (`app.js:553`). Čitač danas uvek upisuje oba.
- **S14.** Kad ceo pol nestane iz radnje, stari fajl ostaje na disku i „ULOV dana” bira artikle iz njega (`scraper/objava.mjs:36`; ponovljeno: 2 od 3 izabrana iz fajla koji indeks više ne navodi).

---

## 3. Sumnje iz čitanja koda (nisu ponovljene)

1. **Obaveštenje stiže pre podataka.** U `scrape.yml` korak „Obavestenja na telefone” (red 113) je pre „Sacuvaj podatke” (red 121). Korisnik tapne „Cilj dostignut”, a sajt još služi stare fajlove. Ako objava ne uspe, obaveštenja su već otišla i upisana kao poslata.
2. **Redosled SQL fajlova.** `award` postoji u tri fajla. Verzija sa slobodnim danom je samo u `supabase-niz.sql`; ako je `supabase-ispravke.sql` pušten posle, rečenica „Jedan propušten dan nedeljno ne prekida niz” (`app.js:1063`) ne važi. `supabase-niz.sql` i `supabase-garderoba.sql` traže da se puste posle `supabase-sve.sql`, a tog fajla nema u repou. `delete_me` iz `supabase.sql` pada na pogrešnoj koloni; brisanje naloga radi samo ako je pušten `supabase-ispravke.sql`.
3. **Poeni mimo igre.** `submit_game({"1":1, …, "80":1})` pa `claim_rewards` daje 150 poena dnevno i sve komade zona za 6 dana bez ijedne odigrane partije. Autori su to zapisali kao ograničenje; navodim jer garderoba počiva na tim poenima.
4. **Klikovi po radnji mogu da se naduvaju.** `kupi_klik` sme da zove i gost, do 100 000 dnevno po radnji (`supabase-niz.sql`). Broj koji treba pokazati trgovcu može da izmisli bilo ko.
5. **Stanje obaveštenja na uređaju se ne proverava.** `pushOn` je lokalna zastavica (`app.js:1219`). Ako server obriše prijavu (410) ili se ključevi promene, i dalje piše „uključena” i „javljamo na telefon”. Odjava ne gasi prijavu uređaja (`app.js:1523`), pa telefon i dalje prima vesti odjavljenog naloga.
6. **Slanje pada kad bude dosta prijava.** `notify.mjs:156` stavlja sve korisnike u jednu adresu (`id=in.(…)`); oko 200 naloga je preko 8 KB i ceo korak može da padne.
7. **Dnevno „Novo u tvojoj veličini: N”** ide svakog dana u 13 h svakome ko ima uključena obaveštenja, bez posebnog prekidača (`notify.mjs:94`).
8. **Posao duži od 90 minuta** (radnja sa velikim razmakom iz `robots.txt`) ne ostavlja nikakav zapis, pa radnja nije označena kao `stale`.
9. **Ručna provera jedne radnje** pokrenuta u poslednjih pola sata do sat pred sledeću redovnu proveru otvara prijavu „radnja ne radi” za sve ostale radnje (`scrape.yml:107`: prag je 7 h, a razmak između provera 8 h).
10. **„Pratimo ga 6 dana” i „ISTORIJA CENE · pratimo 7 dana”** na istom ekranu (`app.js:512` zaokružuje naniže, `app.js:176` na najbliže).
11. **iPhone:** `WindowClient.navigate` u `sw.js:26` verovatno ne radi; tap na obaveštenje bi otvorio aplikaciju, ali ne i artikal.
12. **Dnevni lov, životi i niz pobeda se ne sinhronizuju** (`m3Get`, `app.js:1274`): na drugom uređaju dnevni lov može ponovo.
13. **Garderoba posle „Nemaš dovoljno poena”:** lokalni novčanik se ne osvežava, pa dugme KUPI ostaje (`app.js:1164`).

---

## 4. Regresije od današnjih izmena

| Izmena | Šta je pokvarila |
|---|---|
| Raspored: tri provere dnevno | Nedeljni pregled nema nijedan termin (O12). Obaveštenja efektivno jednom dnevno (O12). Tekst „najviše tri sata” (S1). Mrtav kod (S2). Potvrda naglog pada sada traje 24 h umesto 9 h. |
| Pretraga sa veličinom i cenom | Brojevi modela postaju cena ili veličina (O9). „ranac”, „3xl”, „xxxl” daju nula (O10). |
| Filteri u adresi | Filteri prelaze preko artikla u drugu listu i u pretragu (O8). Neispravne vrednosti iz adrese se ne odbacuju (S3). |
| Vrste u kategorijama | Brojevi na dugmićima vrste ne odgovaraju listi (O11). |
| „Brojevi se slažu” | Ispravljeno za NOVO, PRAĆENJE i pravila; pločice kategorija, traka kategorija i „DOBRIH ULOVA” i dalje ne (O11). |
| Brendovi bez dvojnika | Pravila za ON, BEVERLY HILLS POLO CLUB i DR. MARTENS ne rade na serveru (O13). |
| Garderoba svedena na 3D | Server daje komade i likove kojih nema; kompleti 0 / 4 nemogući; tekst o nizu obećava komade kojih nema (O14). |
| Tom Tailor isključen | Siročad sa sirovom oznakom radnje (S7). Fajlovi su obrisani uredno; siročadi u podacima nema. |

**Šta je od ranijih primedbi provereno i radi:** rasprodat artikal više nema DOBAR ULOV, uštedu ni KUPI; u praćenju nestali artikal ima ime; pretraga ima redosled i filtere i sklapa boje; jednina i množina daju isto; jedno slovo ne pokreće pretragu; poruke kod prazne pretrage su smislene („dečje”, veličina, cena); „dobar ulov” je jedno pravilo (2 092 artikla po novom pravilu; aplikacija ga računa sama, pa stari fajlovi ne smetaju); VRATI u sačuvanom radi; filteri preživljavaju osvežavanje i povratak sa artikla (240 kartica i isto mesto); opisi su uklonjeni iz svih fajlova (0 od 29 572); popust odgovara računu u svih 29 572 zapisa.

---

## 5. Funkcije koje postoje na ekranu a ne rade ili ne mogu da rade

1. **Obaveštenja na telefon**: `data/push.json` ne postoji, pa piše „USKORO”. Pošteno je označeno; navodim jer na tome vise i PRAĆENJE, i pravila, i „JAVI MI”.
2. **Nedeljni pregled**: i kad obaveštenja prorade, sa sadašnjim rasporedom ne ide nikad (O12).
3. **Kompleti u garderobi** (MONO, KARO, ROMB, TRAG, svaki „0 / 4”): nijedan komad tih linija ne postoji među 28 (`d-garderoba-kompleti-t390.png`). Zvanje **KOMPLET** u dnevniku je nedostižno (`app.js:1631`).
4. **„Sedam dana zaredom donosi značku Plamen, trideset pozadinu Vatra”** (`app.js:1063`): tih komada nema.
5. **Druga nagrada sezone** (12 dana, „Pahulje”, `copor.js:9`): pozadina ne postoji u 3D. Iz koda, ekran nisam gledao.
6. **Retki likovi**: server ih dodeljuje, aplikacija ih je izbacila; prozor nagrade bi pokazao lisicu.
7. **„Jedan propušten dan nedeljno ne prekida niz”**: zavisi od redosleda SQL fajlova (sumnja 2).
8. **Brisanje naloga**: zavisi od toga koji je `delete_me` u bazi (sumnja 2). Posle brisanja na uređaju ostaju `own`, `syncedUser`, `saved`, `watch`, `prefs`.
9. **NAJNIŽA DOSAD i istorija cene**: 0 artikala nosi oznaku, 308 ima istoriju. Kod radi (lažni test posle 15 dana daje `low: true`); podataka još nema.
10. **PRENOS PROFILA**: radi delimično (S8).

---

## 6. Rupe između delova sistema

**Čitač → aplikacija**
- Čitač zna starost svake radnje, aplikacija korisniku kaže starost najsvežije (O3).
- Čitač beleži `first` i istoriju, ali „novo” izvodi iz prethodnog fajla, pa izostanak izgleda kao novost (O18).
- Aplikacija učita podatke jednom i ne zna da su stigli novi (O4).
- Jedan fajl koji ne stigne zaustavlja sve (K1); jedan koji padne pravi lažne „rasprodate” (O2).
- Fajl pola koji je nestao ostaje na disku (S14).

**Čitač → obaveštenja**
- Raspored čitanja i prozori slanja nisu usklađeni (O12).
- Brend se čisti u aplikaciji, ne u podacima (O13).
- Slanje ide pre objave (sumnja 1).

**Aplikacija → oblak**
- Nalog je vezan za uređaj labavije nego podaci (K2).
- Sinhronizacija je „ceo paket, noviji sat”, a sačuvano „uvek unija” (O5, O6).
- Ono što stigne sa naloga ili iz koda profila se ne proverava (O16).

**Oblak → garderoba**
- Spisak komada živi na tri mesta (`wear.js`, `lik3d.js`, SQL) i nema provere da se slažu (O14).
- Nema rezervnog prikaza kad 3D ne radi (O15).

**Portal → igra**
- Dodir radi: poseta portalu dopuni živote (probano: 0 → 5, i bez posete ostaje 0), traka na početnoj i hub pokazuju dnevni lov tačno za oba stanja, poeni i nagrade prelaze preko `ulov.wallet`, `ulov.own`, `ulov.rwq`.
- Rupe: oštećen `ulov.m3` ruši hub (S10); kraj igre nije predviđen (S11); igra bez mreže (S12); stanje dnevnog lova nije na nalogu (sumnja 12).

---

## 7. Šta fali u automatskim testovima (15)

1. **Radnja koja visi**: jedan fajl bez odgovora; posle 10 s uvodni ekran mora da nestane i ostale radnje da se vide.
2. **Radnja sa greškom i sačuvano**: `reserved-m.json` vraća 500; sačuvan artikal iz te radnje ne sme da nosi „VIŠE NIJE NA SNIŽENJU”.
3. **Sačuvan artikal drugog pola**: posle osvežavanja stranica artikla pokazuje KUPI i veličine.
4. **Odjava pa drugi nalog**: u oblaku drugog naloga nema sačuvanog ni praćenog iz prvog.
5. **Dva uređaja, brisanje**: obrisan sačuvani artikal ostaje obrisan posle osvežavanja oba.
6. **Dva uređaja, sukob**: ciljna cena sa A preživljava nevezanu izmenu podešavanja na B.
7. **Brojevi**: za svaku kategoriju broj na pločici, u traci i na dugmetu vrste jednak je broju u listi; „DOBRIH ULOVA” jednako listi NAJJAČI ULOV.
8. **Pretraga sa brojem modela**: „new balance 574”, „ranac”, „jakna 3xl” daju bar jedan rezultat.
9. **Filteri ne cure**: lista sa filterom → artikal → druga lista ili pretraga kreće bez filtera; čip radnje na početnoj ne menja broj u kategoriji.
10. **Starost po radnji**: sa radnjom starom 6 dana stranica njenog artikla ne sme da piše „pre 1 h”.
11. **Pokvareno stanje**: tabela pogrešnih oblika (`prefs.sizes = null`, `saved = null`, `storesOff = null`, `m3` bez `stars`); uvodni ekran mora da nestane na svakom.
12. **Spisak komada** (Node): svaki komad koji `claim_rewards`, `season_claim` i `claim_avatars` mogu da dodele postoji u `ULOV_3D.has`; svaka cena u `wear.js` jednaka je `wear_price`.
13. **Raspored i obaveštenja** (Node): za svaki termin iz `scrape.yml`, zimi i leti, bar jedan termin nije u tihim satima i bar jedan pada u prozor nedeljnog pregleda.
14. **Brend u aplikaciji i na serveru** (Node): za svaki artikal `brandOf` iz `notify.mjs` daje isto što i aplikacija.
15. **Povratak artikla** (Node, lažni motor): artikal koji izostane jednu proveru i vrati se po istoj ceni zadržava stari `changedAt`.

---

## 8. Prvih 10 ispravki po redosledu

1. **Start koji ne može da se zaglavi** (K1, O16): istek po fajlu, prikaz čim stigne prvi deo, `try/catch` oko prvog crtanja, čišćenje oblika sačuvanog stanja.
2. **Odjava čisti uređaj ili prijava ne spaja tuđe** (K2).
3. **Ne tvrditi „rasprodato” bez podataka** (O1, O2): učitati pol artikla pre suda; ne suditi o radnji koja nije učitana.
4. **Jedno brojanje svuda** (O11): `fold` u pločicama, traci, statistici i dugmićima vrste.
5. **Filteri koji ostaju gde su postavljeni** (O7, O8): `F` se čuva samo za povratak na istu listu; čip radnje postaje vidljiv filter.
6. **Pretraga: brojevi i dva pokvarena korena** (O9, O10).
7. **Starost po radnji i osvežavanje pri povratku** (O3, O4).
8. **Sinhronizacija po delovima** (O5, O6): `watch` i `saved` sa vremenom izmene i tragom brisanja.
9. **Garderoba: jedan spisak** (O14, O15): očistiti `WR.BY`, uskladiti SQL nagrade sa 28 komada, skloniti komplete i rečenicu o Plamenu i Vatri, vratiti 2D kad 3D ne radi.
10. **Obaveštenja pre uključivanja** (O12, O13, O18, sumnja 1): prozori slanja prema novom rasporedu, brend ispravljen u čitaču, povratak artikla nije „novo”, slanje posle objave.
