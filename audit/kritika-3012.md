# ULOV: kritika portala i igre (30. 12. 2026)

Slike: `/home/claude/audit/kritika-3012/` (ime = ekran + širina: `t390` = 390x844, `t360` = 360x640, `d1440` = 1440x900; `g-` gost, `u-` prijavljen, `igra-` igra, `detalj-` uvećan isečak).

## Šta je stvarno pregledano, a šta nije

**Pregledano** (kopija `docs/` u `/tmp/krit`, headless Chromium sa softverskim GL-om, sve tri širine):

- Portal kao gost: prvi ulazak (oba koraka), početna (i skrol do dna), lista artikala, filteri, pretraga (sa rezultatima i bez), stranica artikla, sačuvano (prazno i puno), praćenje (prazno i puno), profil, garderoba, dnevnik lova, čopor, podešavanja, moje radnje, stanje radnji, o ULOV-u, hub igre (`#game`).
- Portal kao prijavljen korisnik (lažni backend iz `tests/sb_stub.js`): početna, profil, garderoba, čopor sa članovima, hub igre, dnevnik, podešavanja.
- Igra: mapa u svih 8 zona (nivoi 5, 15, 25, 35, 45, 55, 65, 75, plus vrh i dno mape), uvodna kartica, nivo (5, 22, 45), pobeda (odigrana do kraja), pobeda na kraju zone (nivo 10), poraz, "nema života", zvezdani kovčeg, dnevni lov, rang lista (prazna i sa 8 izmišljenih redova).

**Nije pregledano ili nije moglo:**

- **Fotografije artikala**: spoljni hostovi su blokirani, pa su sve slike proizvoda sive pruge. Ne mogu da sudim o kadriranju, kvalitetu ni brzini slika.
- **Pravi nalog i pravi server**: poeni, kupovina komada, rang lista, čopor i sezona idu preko lažnog backenda. Brojevi i redosled su izmišljeni; izgled je pravi.
- **Pravi telefon**: nema prsta, nema Safari trake, nema "safe area", nema instalacije na početni ekran, nema pravih obaveštenja.
- **Zvuk, muzika, vibracija**: nisu puštani.
- **Animacije**: gledane su samo zaustavljene slike. Ne mogu da tvrdim kako izgledaju prelazi, konfete, padanje figura.
- **Brzina 3D likova**: softverski GL je spor, pa nema ocene brzine na pravom uređaju.
- **Kupovina komada u garderobi, pozivnica za čopor, prijava i registracija kao tok**: viđeni ekrani, tokovi nisu proklikani.
- **Uvodni ekran (splash)**: nije ocenjivan.
- Širine između 400 i 1200 px (tablet) nisu gledane.

Automatska provera preliva (element van ekrana, isečen tekst) na svim ekranima i sve tri širine nije našla ništa osim onoga što je navedeno ispod. JS grešaka nije bilo; jedini 404 je `data/push.json` (vidi A12).

---

## A. Greške i neprofesionalna mesta

### Pokvareno

**A1. Rang lista u igri: likovi su duplo veći od svog polja i prekrivaju imena.** Sve širine.
Polje je 36x36, a lik se crta 72x72: glava pređe preko početka nadimka i reda "nivo N" i visi u sledeći red. Pravilo u `igra/index.html:93` gađa samo `svg` (`.brow .bav svg{…}`), a lik je sada slika/platno. Markup pravi `igra/igra.js:1139`. Slike: `detalj-rang-lista-avatari-t390.png`, `igra-rang-pun-d1440.png`.
Napomena: redovi su izmišljeni, ali isti kod crta i prave.

**A2. Dnevni lov nema svoju karticu.** Sve širine.
Tap na "DNEVNI LOV · IGRAJ" otvara običnu uvodnu karticu ("ZONA 2 · PROPLANAK · NIVO 18"). Nigde ne piše da je to dnevni lov, koji je dan niza ni šta je nagrada. `intro(n)` u `igra/igra.js:881` uopšte ne gleda `DAILY` (postavlja se u `:1159`). Slika: `igra-dnevni-t390.png`.

**A3. "Nema života" stiže dva koraka prekasno.** Sve širine.
Sa 0 života dugme na mapi i dalje kaže "IGRAJ NIVO 8", otvara uvodnu karticu sa "KRENI", i tek posle toga izlazi "NEMA ŽIVOTA". Provera je samo na `go` (`igra/igra.js:1157`), a ne na `b-play` (`:1158`). Slike: `igra-nemazivota-a-t390.png` pa `igra-nemazivota-t390.png`.

**A4. Kartica "NEMA ŽIVOTA": glava lika naleže na srca i naslov.** 360 jasno, 390 na ivici.
`.cmas` je apsolutno postavljen 66x66 u gornji levi ugao (`igra/index.html:98`), a ova kartica nema red zaglavlja (`igra/igra.js:1084`), pa lik dodiruje prvo srce i slovo "N". Slika: `igra-nemazivota-t360.png`.

**A5. Računar, `#stores`: pločice kategorija rastegnute na 210 px visine.** 1440.
Naziv i broj plivaju u sredini ogromne prazne kutije. Uzrok je `style.css:385` (`.catpick{flex:1;grid-auto-rows:minmax(44px,1fr)}`) uz 16 radnji u levoj koloni. Slika: `detalj-moje-radnje-d1440.png`.

**A6. Računar, `#journal` prazno stanje: dva reda rastegnuta na po ~489 px.** 1440.
"Sačuvaj prvi artikal" stoji sam usred praznog panela visine pola ekrana. Uzrok je `style.css:1071` (`.list.grow>.row{flex:1 0 auto}`). Slika: `detalj-dnevnik-d1440.png`.

### Izgleda nedovršeno

**A7. Zona MAGLA (nivoi 51–60): magla je niz sivih pravougaonika tvrdih ivica.** Sve širine.
Izgleda kao greška u crtanju, ne kao magla. Trake pravi `igra/igra.js:1023`, a stil je `igra/index.html:392` (samo providnost, bez zaobljenja, preliva i zamućenja). Slični tvrdi blokovi se vide u BRDU (41–50) i GREBENU (61–70). Slike: `igra-mapa-55-t390.png`, `igra-mapa-55-d1440.png`.

**A8. Mapa meša dva stila u istoj sceni.** Sve zone, najviše 1, 7 i 8.
Ravni trouglasti borovi i ravne planine stoje pored sjajnih zaobljenih 3D krošnji, pečuraka i kamenja. Pojedinačno je sve uredno, zajedno izgleda kao dva paketa grafike. Slike: `igra-mapa-5-t390.png`, `igra-mapa-65-t390.png`, `igra-mapa-75-t390.png`.

**A9. Kovčeg je ravna ikona od tri pravougaonika.** Sve širine.
I zvezdani kovčeg na kartici i kovčeg na mapi su `CHESTSVG` (`igra/igra.js:946`). To je glavna nagrada u igri, a najslabije nacrtana stvar na ekranu, odmah pored 3D lika. Slika: `igra-zvkovceg-t390.png`.

**A10. Garderoba, sličice komada: telo bez glave, isečeno.** Sve širine.
Gornji delovi su torzo sa stopalima bez glave. Kod donjih delova i obuće slika je zalepljena uz gornju ivicu sa prazninom ispod, a "LIMETA" je odsečena dole. Redovi od 2 ili 3 pločice u mreži od 4 kolone ostavljaju rupe desno (JAKNA: 2 od 4). Slika: `detalj-garderoba-sličice-t390.png`.

**A11. Kartica pobede je pretrpana.** Sve širine.
Običan nivo: zaglavlje, zvezde, naslov, rezultat, rečenica, niz pobeda, nagrada, "+10 poena uz nalog", traka zone, tri dugmeta. Kraj zone doda još zeleni blok sa četiri ikone, komad i link "NAJJAČI ULOV DANAS". Na 390x844 kartica zauzima ceo ekran od vrha do dna (`igra/igra.js:916`). Nema jedne glavne stvari na koju oko pada. Slike: `igra-kraj-5-t390.png`, `igra-pobeda-zona-10-t390.png`.

**A12. Stanje podataka potkopava poverenje (uslovno).** Sve širine.
U ovoj kopiji podaci su od 29. 12. u 23:46 UTC. Zato `#status` pokazuje "ZASTARELO 16" i 16 narandžastih oznaka "STARI PODACI" ispod podnaslova "provera ide na svaka tri sata" (prag je 9 h, `app.js:496`), a početna "AŽURIRANO PRE 12 H" odmah ispod "NOVO U 24 SATA". Ako je uživo sveže, ovo ne važi; ako nije, to je prva stvar koju treba srediti. Isto tako `docs/data/push.json` ne postoji u kopiji, pa obaveštenja ne mogu da se uključe. Slika: `g-status-t390.png`.

### Poravnanje, praznine, čitljivost

**A13. Nivo na 390x844: oko 140 px praznog iznad table i lik od 50 px u donjem uglu.**
Tabla je centrirana po visini (`igra/igra.js:311`), pa između trake sa ciljevima i table zjapi prazan pojas. Na računaru je isti ekran odličan: veliki 3D lik u bočnoj tabli. Slike: `igra-nivo-5-t390.png` naspram `igra-nivo-5-d1440.png`.

**A14. Traka sa likom na početnoj.** 390 i 360.
Lik je oko 50 px i odsečen u struku. Rečenica "Tri zadatka za danas · nagrada +15 poena" se lomi u dva reda. Na računaru prijavljen korisnik dobija tri balona odjednom (dnevnik, zadaci, dnevni lov). `app.js:1772`. Slike: `detalj-traka-lik-t390.png`, `u-home-d1440.png`.

**A15. Glava lika na karticama igre deluje kao nalepnica.** Sve širine.
66 px, zalepljena u gornji levi ugao preko linije zaglavlja, na uvodnoj, pobedničkoj i kartici poraza. Izrazi lica rade (radost, tuga) i to je dobro, ali se na toj veličini jedva vide.

**A16. Prvi ulazak, korak 2: lik je mali, ostatak ekrana prazan.**
Na 390 ispod izbora ostaje preko 200 px praznog, na računaru je desna polovina skoro prazna, a lik je oko 100 px. To je trenutak kad korisnik bira lika i treba da ga zavoli. Na 360x640, korak 1: zalepljeno dugme preseca red veličina bez preliva. `app.js:1798`. Slike: `setup2-t390.png`, `setup2-d1440.png`, `setup1-t360.png`.

**A17. Stranica artikla: dugme "KUPI NA …" je ispod prvog ekrana.** 390 i 360.
Slika zauzima 490 px (400 na manjem), pa se bez skrola vide samo cena, veličine i polje za ciljnu cenu. `app.js:450`. Slike: `g-i-t390.png`, `g-i-t360.png`.

**A18. Čopor za gosta: jedna kartica teksta i prazan ekran.** Sve širine.
Nema lika, nema prikaza kako čopor izgleda, samo "NAPRAVI NALOG". Prijavljen korisnik na računaru vidi velike 3D figure članova, što je najlepši ekran u portalu, a gost o tome ne zna ništa. `copor.js:79`. Slike: `g-pack-t390.png`, `g-pack-d1440.png` naspram `u-pack-d1440.png`.

**A19. Prazna stanja bez lika.** Sve širine.
"JOŠ NIŠTA" (sačuvano) i "NEMA REZULTATA" (pretraga) imaju isprekidan kvadratić sa strelicom. Slika: `g-saved-t390.png`.

**A20. Imena se sudaraju.**
- "ČOPOR" je ime igre, "MOJ ČOPOR" je grupa, na profilu piše "IGRA ČOPOR", u grupi "ČOPORI NA VRHU".
- "Dnevni lov" (nivo u igri), "Dnevnik lova" (istorija), "Dnevni niz", "Dnevni zadaci": četiri slične reči za četiri različite stvari.
- "POENI" (troše se u garderobi) i "BODOVI" (rezultat u igri) zvuče isto.

---

## B. Celina portal + igra

**Šta je već jedno.** Font naslova, limeta, tamna podloga, oblik dugmadi (limeta sa tamnom donjom ivicom, tamno sa okvirom), kockaste pločice sa brojevima. Dugmad i kartice u igri i portalu su isti jezik. To je urađeno dobro i ne treba ga dirati.

**Gde se vidi šav:**

1. **Igra je druga stranica bez navigacije.** `igra/` se učitava kao zaseban dokument; donja traka sa pet tabova nestaje, ostaje samo strelica nazad. Korisnik oseti da je "izašao" iz portala.
2. **Na telefonu lik u igri skoro ne postoji.** U portalu je lik veliki u garderobi i čoporu; u igri je 45 px na mapi, 50 px u uglu nivoa i 66 px na karticama. Stvar koja treba da spaja dve polovine je najmanja baš tamo gde se provodi najviše vremena.
3. **Tabla igre koristi životinje kojih nema u portalu.** Zec i plava ptica su figure na tabli (i zec stoji u hubu pored lisice, vuka i sove), a ne mogu se izabrati kao lik. Hub pokazuje četiri glave umesto korisnikovog lika.
4. **Nagrade ne prelaze.** Igra daje čekić, mešanje i +5 poteza na skoro svakom mestu: zvezdani kovčeg, dnevni lov, svaki peti nivo, kraj zone. Poeni za garderobu se pominju jednom sitnom linijom ("+10 poena za garderobu · uz nalog"), a komad odeće stiže samo na kraju zone, jednom u deset nivoa. U obrnutom smeru postoji jedna jedina veza: pogledaj sniženja i dobiješ živote, jednom dnevno.
5. **Dve valute sličnog imena.** Bodovi žive samo u igri, poeni samo u portalu. Na kartici pobede veliki broj su bodovi (ne kupuju ništa), a poeni (kupuju sve) su sitni.
6. **Predeo mape je šareniji i "igračkastiji" od portala.** Ljubičasta, roze, narandžasta zona nemaju nijedan odjek u portalu; portal ne pokazuje u kojoj si zoni osim jedne reči u hubu.
7. **Ton teksta.** Portal govori kratko i lovački ("ULOVLJENO", "NA NIŠANU"). Igra to drži u naslovima, ali opisi su uputstva ("Razbij led spajanjem figura na zaleđenim poljima"). Sitnica, ali se čuje.

**Šta bi ih spojilo:**

- Ista donja traka u igri na mapi (sakrivena samo dok traje nivo), ili bar isti gornji red sa likom i poenima.
- Lik korisnika, obučen, veliki na svakoj kartici igre (pobeda, poraz, uvod, kovčeg) i na mapi bar duplo veći.
- Jedna nagrada koja se vidi na obe strane: svaka kartica pobede pokazuje traku "još N poena do [komad koji si izabrao u garderobi]", sa slikom komada na liku.
- Sniženja utiču na igru više od jednom dnevno: sačuvan artikal ili postavljena ciljna cena daju pojačanje; pad cene sačuvanog artikla daje poklon u igri.
- Zona u kojoj je igrač menja sitan detalj u portalu (boja trake sa likom, pozadina iza lika na profilu).

---

## C. Zadržavanje i vraćanje

**Zašto bi se neko vratio sutra.** Stvarni razlozi koji postoje: novi dobri ulovi u njegovoj veličini (broj na početnoj je jasan i jak), dnevni niz poena (dan 1 do dan 7), tri dnevna zadatka, dnevni lov u igri, životi koji se pune. To je dovoljno mehanika; problem je što ih je previše i što nijedna nije glavna.

**Zašto bi se vratio za nedelju dana.** Pad cene sačuvanog artikla i dostignuta ciljna cena. To je jedini razlog koji ima veze sa novcem korisnika i jedini koji radi i kad mu igra dosadi. Zavisi od obaveštenja, a ona traže nalog i u ovoj kopiji ne mogu da se uključe (A12). Bez pouzdanog obaveštenja "pala je cena onoga što čekaš" nema povratka posle nedelju dana.

**Šta je slabo:**

- **Nagrada igre je uvek ista trojka.** Čekić, mešanje, +5 poteza, u kovčegu, dnevnom lovu, kraju zone. Posle trećeg puta kovčeg više nije iznenađenje. Nema ničeg retkog, ničeg što se pokazuje drugima.
- **Poeni se zarađuju sporo i nevidljivo.** U igri se ne vidi stanje poena ni cilj; korisnik ne zna da li se pobeda "isplatila".
- **Rang lista je jedna večita tabela po ukupnom zbiru.** Ko zakasni dve nedelje nema šta da juri. Nema nedeljnog kruga, nema liste "ja i ljudi oko mene", a gost je samo gleda i ne može na nju.
- **Čopor traži nalog i drugog čoveka pre nego što išta pokaže.** Najjača društvena stvar je iza dva zida.
- **Dnevnik lova počiva na potvrdi "jesi li uzeo".** Niko to ne štiklira, pa "UŠTEDA 0" i "ULOVLJENO 0" stoje na vrhu ekrana kao podsetnik da ništa nisi postigao. Polovina zvanja zavisi od te potvrde.

**Šta je zbunjujuće:**

- Tri različita niza: dnevni niz dolazaka, niz pobeda u igri, niz čopora. Plus niz dnevnog lova.
- Dve lestvice statusa: rang (Početnik, Tragač, Lovac, Majstor lova) i 16 zvanja. Na profilu stoje jedna do druge: "POČETNIK" i "BEZ ZVANJA".
- Imena iz A20.
- Profil je istovremeno lična karta, meni (četiri pločice), izbor lika, dnevni zadaci, obrazac za prijavu i spisak prednosti naloga. Prijava je na trećem ekranu skrola.

**Čega ima previše:**

- Hub igre (`#game`) ima osam blokova: zona, zadaci, dnevni niz, garderoba, zimska sezona, čopor, rang lista, uputstvo. Dnevni zadaci se ponavljaju na početnoj, profilu i hubu.
- Brojači: poeni, bodovi, zvezdice, životi, nivo, zona, tri niza, zadaci 0/3, sezona 3/5 i 3/12, zvanja 0/16, komadi 5/28, setovi 0/4. Novom korisniku je to zid brojeva.

**Šta fali u poređenju sa uobičajenim aplikacijama ovog tipa** (mehanike, ne tuđa imena):

1. **Jedan jasan dnevni krug sa krajem.** Tri koraka, jedna traka, jedna nagrada, i poruka "gotovo za danas, vidimo se sutra". Sada krug nema kraj jer uvek ima još nešto.
2. **Poklon pri povratku.** Ko se vrati posle pauze treba da zatekne nešto što ga čeka (lik mu maše, kutija sa onim što je propustio), a ne prekinut niz.
3. **Zaštita niza.** Postoji pravilo "jedan propušten dan nedeljno ne prekida niz", ali je zakopano u sitnom tekstu garderobe. Treba da bude vidljiv predmet.
4. **Nedeljni događaj sa rokom.** Kratko takmičenje od ponedeljka do nedelje sa malom grupom igrača sličnog nivoa i nagradom za prva tri mesta. Sezona od 53 dana je predugačka da bi iko osećao hitnost.
5. **Slučajna nagrada.** Kovčeg čiji sadržaj nije unapred poznat, sa retkim komadom odeće kao glavnim zgoditkom.
6. **Zbirka koja se popunjava.** Setovi u garderobi postoje (MONO, KARO, ROMB, TRAG, 0/4), ali su četiri sitne kockice. To treba da bude album sa praznim mestima.
7. **Lični predlozi.** "Sviđa mi se / ne sviđa mi se" na artiklu, pa red "za tebe" na početnoj. Trenutno je početna ista za svakoga sa istom veličinom.
8. **Uvod u igru vođen likom.** Saveti postoje kao beli balon na dnu; lik ih ne "izgovara" na telefonu od 360 px jer ga tamo nema.
9. **Deljenje koje se vidi.** "PODELI LIKA" postoji; fali kartica uspeha posle kraja zone ili dostignutog cilja, sa likom i brojem.

---

## D. Maskota

**Gde je dobro iskorišćena:**

- **Garderoba**: veliki 3D lik sa postoljem i sjajem iza, odmah menja odeću. Najbolji ekran lika na telefonu.
- **Čopor, prijavljen, računar**: članovi kao velike figure jedna do druge. Ovo je slika za prezentaciju.
- **Nivo na računaru**: lik u bočnoj tabli, velik, reaguje.
- **Izrazi lica na karticama**: radost na pobedi, tuga na porazu i "nema života". Radi i ima dušu.
- **Stajanje na trenutnom čvoru mape**: dobra ideja, loša veličina.
- **Kapa i majica se vide na liku na početnoj i u gornjem uglu** kod prijavljenog korisnika. Odeća se prenosi kroz portal.

**Gde fali:**

- Stranica artikla, lista, sačuvano, praćenje, podešavanja: nema ga uopšte.
- Sva prazna stanja (A19) i gost u čoporu (A18).
- Trenutak dostignute ciljne cene i pada cene: najsrećniji trenutak u portalu, a lik ga ne slavi.
- Obrazac za prijavu: "+110 POENA" bez lika koji drži komad koji te čeka.
- Dnevni niz: sedam kockica sa brojevima, lik nije tu.
- Kovčezi: lik ne otvara kovčeg, samo viri iz ugla.
- Nivo na telefonu od 360 px: lika nema.
- Hub igre: četiri generičke glave umesto tvog lika.

**Gde smeta:**

- Kartice igre: 66 px glava preko ivice zaglavlja, a na "NEMA ŽIVOTA" preko naslova (A4, A15).
- Rang lista: prekriva imena (A1).
- Traka na početnoj: odsečen u struku, premali da bi se video izraz ili odeća (A14).
- Mapa: 45 px figura prekriva sledeći zaključani čvor.
- Sličice u garderobi: telo bez glave (A10) je suprotno od "simpatično".
- Zec i ptica na tabli razvodnjavaju trojku lisica/vuk/sova.

**Jedna rečenica:** lik je odličan tamo gde je velik (garderoba, čopor i nivo na računaru) i zanemarljiv tamo gde korisnik provodi vreme (telefon: početna, mapa, nivo, kartice).

---

## E. Deset prioriteta

Poređano po tome koliko popravlja utisak.

1. **Popravi pet pokvarenih mesta** (A1 do A6). *Trud: malo.*
   - `igra/index.html:93`: dodati `.brow .bav>*{width:100%;height:100%;display:block}`.
   - `igra/igra.js:1158`: sa 0 života `b-play` odmah zove `noLives()`, a dugme menja natpis u "NEMA ŽIVOTA · mm:ss".
   - `igra/igra.js:1084`: kartici "NEMA ŽIVOTA" dodati red zaglavlja ili pomeriti srca i naslov ispod lika.
   - `style.css:385` i `:1071`: skinuti rastezanje (`grid-auto-rows:minmax(44px,auto)`, bez `flex:1` na redovima praznog stanja).
   - `igra/igra.js:881`: uvodna kartica dnevnog lova dobija oznaku "DNEVNI LOV · DAN N" i nagradu.

2. **Lik velik na telefonu u igri.** *Trud: srednje.*
   Na karticama pobede, poraza, uvoda i kovčega: cela figura, 120 do 160 px, centrirana iznad naslova umesto glave u uglu. Na mapi 80 do 90 px. Na nivou podići tablu uz traku sa ciljevima i prazninu od 140 px dati liku ispod table.

3. **Rasteretiti karticu pobede.** *Trud: srednje.*
   Jedan ekran: lik, zvezde, rezultat, jedna traka "još N poena do [komad]", jedno dugme "SLEDEĆI NIVO". "PONOVI" i "MAPA" kao mali linkovi. Niz pobeda, nagrada i traka zone idu u drugi korak, samo kad se nešto zaista osvoji.

4. **Poeni vidljivi u igri i vezani za izabrani komad.** *Trud: srednje.*
   Stanje poena u gornjem redu mape. Korisnik u garderobi izabere cilj; svaka pobeda, dnevni lov i kovčeg pokazuju napredak ka tom komadu sa slikom lika koji ga nosi. Ovo je najkraći put da portal i igra budu jedno.

5. **Mapa: jedan stil i prava magla.** *Trud: srednje.*
   Zameniti pravougaone trake u MAGLI, BRDU i GREBENU mekim oblicima (zaobljenje, preliv ka providnom). Izabrati jedan stil predela (zaobljen 3D) i izbaciti ravne trouglove. Kovčeg nacrtati u istom stilu kao pečurke i drveće.

6. **Jedan dnevni krug i čišćenje imena.** *Trud: srednje.*
   Dnevni zadaci, dnevni niz i dnevni lov u jednu traku sa tri koraka i jednom nagradom, prikazanu na jednom mestu (početna), sa jasnim "gotovo za danas". Preimenovati: igra dobija svoje ime ili grupa postaje nešto drugo od "čopor"; "dnevni lov" u igri dobija ime koje ne liči na "dnevnik lova"; "bodovi" u igri postaju "rezultat".

7. **Hub i profil: pola sadržaja manje.** *Trud: srednje.*
   Hub: zona sa tvojim likom, jedno dugme, dnevni krug, tri reda rang liste. Sezona, čopor, garderoba i uputstvo iza po jednog reda. Profil: lik, rang, poeni, četiri pločice; prijava na sopstveni ekran; dnevni zadaci van profila.

8. **Lik na praznim i srećnim mestima portala.** *Trud: malo do srednje.*
   Prazno sačuvano, prazna pretraga, gost u čoporu (pokazati primer čopora sa figurama), dostignuta ciljna cena (lik slavi), obrazac za prijavu (lik drži komad dobrodošlice), dnevni niz (lik pored današnjeg dana). Korak 2 prvog ulaska: lik preko pola ekrana.

9. **Garderoba: sličice i mreža.** *Trud: srednje.*
   Sličica je ceo mali lik koji nosi komad, ili sam komad bez tela, ali ne telo bez glave. Sve sličice iste visine i poravnate po dnu. Mreža bez rupa (tri kolone, ili popuniti redove zaključanim "uskoro" pločicama). Setove pretvoriti u album.

10. **Razlog za povratak posle nedelju dana.** *Trud: veliko.*
    Proveriti da obaveštenja o padu cene i dostignutom cilju stvarno rade uživo (`data/push.json`, svežina podataka iz A12). Dodati nedeljni krug na rang listi sa malom grupom sličnog nivoa i nagradom u komadima. Zameniti potvrdu "jesi li uzeo" u dnevniku nečim što se meri samo (koliko je cena pala od čuvanja). Dodati "sviđa mi se / ne sviđa mi se" i red "za tebe".
