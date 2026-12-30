# ULOV: 15 persona, provera snalaženja (30.12.2026)

Sve je prođeno u Chromiumu (Playwright) nad lokalnim `docs/`, sa blokiranim spoljnim adresama i lažnim bekendom za nalog (`tests/sb_stub.js`). Telefoni su emulirani sa dodirom (390x844, jedan 360x640), računar 1440x900. Koraci = tapovi i kucanja od otvaranja sajta do cilja, zajedno sa podešavanjem pri prvom ulasku (3 koraka minimum). Ono što je procena ponašanja a ne viđeno u pregledaču nosi oznaku [PROCENA]. Skripte: `/home/claude/audit/persone/pa.py`, `pb.py`, `pc.py`; slike: `/home/claude/audit/persone/img/`.

## Zbirna tabela

| # | Persona | Cilj | Uređaj | Uspeh | Koraka | Glavna prepreka |
|---|---|---|---|---|---|---|
| 1 | Marko, 28 | bar 3 Nike patike br. 43 do 8 000, jednu sačuva | tel 390 | da | 9 | cena ima samo gotove pragove (nema 6 000); da pretraga razume „43 do 6000" nigde ne piše |
| 2 | Jelena, 31 (XS/S, 38) | lista bez cilja, sačuva 2 stvari | tel 390 | da | 16 | izabrala XS/S za donje delove i ostala bez farmerki (7 umesto 277) |
| 3 | Dragana, mama | dečja jakna i patike 32 | tel 390 | delimično | 5 | portal dece nema; to kaže samo ako ukuca baš „dečja/deca/bebe" |
| 4 | Stefan (3XL, 47) | bar 3 jakne 3XL i patike 47 | tel 390 | da | 7 | kategorija Farmerke nestala bez objašnjenja |
| 5 | Ana, link od drugarice | razume šta gleda, cenu i gde se kupuje | tel 390 | delimično | 0 (pa 2) | „Nazad" sa strane O ULOV-u baca je na podešavanje, artikal izgubljen |
| 6 | Nenad | prati cenu jakne i da mu se javi | tel 390 | delimično | 6 + 8 | cilj postavljen lako; nigde ne piše kako stiže obaveštenje, pravo obaveštenje nisam mogao da proverim |
| 7 | Ivana, poklon mužu | muški džemper L do 3 000, sačuvan | tel 390 | delimično | 16 (+4 za povratak) | „muški džemper L" joj daje ženske; mora da prebaci ceo profil pa da ga vrati |
| 8 | Milan, 67 | zimske cipele br. 44, otvori u radnji | tel 360x640 | da | 6 | sitna slova (9 do 11 px), reč „zimske" se ignoriše |
| 9 | Luka | Adidas trenerka M + pravilo za brend | računar | da | 6 + 4 | greška u kucanju („adiddas", „najk") daje nula rezultata |
| 10 | Tamara (M) | crna jakna, da ima izbor | tel 390 | delimično | 2 | 3 rezultata od 620 jakni; boja postoji samo ako je u nazivu, filtera boje nema |
| 11 | Vuk, 16 | samo igra | tel 390 | da | 7 | mora kroz izbor veličina; tri potvrde zaredom do table |
| 12 | Povratnik posle 3 dana | šta je novo sa sačuvanim | tel 390 | da | 0 do 1 | tri različita broja „novih" na tri ekrana (143 / 115 / 1438) |
| 13 | Zoran, nepoverljiv | ko stoji iza, da li su cene tačne | računar | delimično | 5 | O ULOV-u je tri klika duboko i nema ga pre unosa veličina; ne piše ko stoji iza |
| 14 | Mina | nalog, isto na telefonu i računaru | tel + računar | da (lažni bekend) | 4 + 4 | forma za nalog je ekran i po ispod vrha Profila; dugme „NAPRAVI NALOG" ne skroluje do nje |
| 15 | Petar | uporedi nekoliko jakni | računar | delimično | 9 | nema poređenja; Sačuvano nema poredak; brojevi na čipovima ne prate filter |

Zbir: 8 da, 7 delimično, 0 ne. Niko nije ostao potpuno zaglavljen, ali polovina je do cilja došla zaobilazno ili sa pogrešnim utiskom.

## Po personama

### 1. Marko: Nike patike 43 do 8 000
Put: izabrao 43 u obući, DALJE, U LOV (3) → tap na pretragu, „nike patike" (250 rezultata) → FILTERI → 8 000 RSD → PRIKAŽI (102) → srce. Sve kartice su Nike patike, na svakoj piše „43".
- Zapelo: želeo je „do 6 000", a CENA DO nudi samo 1/2/3/5/8/12 hiljada. Upit „nike patike 43 do 6000" radi odlično (49 rezultata, zelena traka „tražiš: veličina 43 · do 6 000 RSD"), ali to niko ne zna jer polje kaže samo „Traži: jakna, farmerke, patike…".
- Dobro: toast „Sačuvano · pad cene vidiš na vrhu početne"; u Sačuvanom odmah stoji „OSTALA SAMO 43"; brend u filteru sa brojem artikala (NIKE 306).

### 2. Jelena: lista bez cilja
Put: ŽENE, XS, S (gore), XS, S (dole), 38, DALJE, zec, U LOV (9) → VIDI SVE kod NAJJAČI ULOV → skrol, srce, X na jednoj kartici („Artikal je sakriven · VRATI") → nazad → Haljine → artikal → SAČUVAJ.
- Zapelo: za donje delove izabrala je slova. Ženske farmerke su skoro sve u brojevima (od 600 komada slova ima 7), pa joj početna kaže „Farmerke 7". Kad sam dodao 34 i 36, postalo je 277 (pantalone 803 → 999, suknje 295 → 385). Ekran podešavanja to ne objašnjava; slova i brojevi stoje u istoj mreži bez ikakve napomene.
- [PROCENA] X u donjem uglu slike nema natpis; tek posle tapa se vidi šta radi. Toast sa VRATI to spasava.
- Dobro: broj na dugmetu se menja dok bira („VIDI 9 773 ARTIKLA"), kartica pokazuje koje od njenih veličina ima („XS, S · +1 boja").

### 3. Dragana: dečja odeća
Put: na prvom ekranu nema dece (ZA KOGA: MUŠKARCI / ŽENE / OBOJE, ni reči o deci). Izabrala OBOJE, prošla dalje, ukucala „dečja jakna".
- Dobija: „NEMA REZULTATA. Dečju odeću i obuću još ne pratimo. ULOV za sada pokriva mušku i žensku ponudu." Jasno i pošteno. Isto za „decije patike 32", „jakna za decu", „bebe", „patike za decaka".
- Zapelo: „jakna za devojcicu", „junior", „djecja jakna", „jakna 128" daju opštu poruku „Nema ničeg za… Probaj drugu reč", bez pomena dece. „kids" vraća 5 artikala i „patike 32" vraća 4 (dečje patike Extra Sports sa brojevima 28 do 35, označene kao „M"), dakle dečji artikli ipak cure u mušku ponudu i daju lažnu nadu.
- Falilo: jedna rečenica na prvom ekranu da dece nema, da ne troši 5 koraka.

### 4. Stefan: 3XL i 47
Put: 3XL, 3XL, 47, DALJE, U LOV (5) → Jakne (24 artikla, „Ima 3XL") → nazad → Obuća (83, „DOBAR ULOV · 47").
- Radi: dugme pre ulaska kaže „VIDI 928 ARTIKALA", pa zna na čemu je. Calliope „XXXL" je prepoznat kao 3XL.
- Zapelo: Farmerke su nestale sa početne (izabrao samo 3XL, a farmerke su u brojevima). Donji veš i dalje 245, isto kao bez veličine, jer se ne filtrira po broju. „patike 48" daje 3 rezultata, ali 48 ne može da se izabere u podešavanju (lista staje na 47.5).

### 5. Ana: link na jedan artikal
Otvorila `#i-nsport:121836` sa praznim uređajem. Bez ijednog tapa vidi: −60%, naziv, 4 600 RSD, stara cena, XS/S/M, veliko „KUPI NA N SPORT ↗", pa „ISTI MODEL U DRUGIM RADNJAMA: Extra Sports skuplje za 3 399 RSD". Nije gurnuta u podešavanje. To je dobro urađeno.
- Zapelo: tapnula „Više o ULOV-u", pročitala, tapnula strelicu nazad i završila na „PODESI SVOJ ULOV · 1 / 2". Artikal je nestao, do njega može samo ponovnim otvaranjem linka.
- Blok „Šta je ULOV" je na 390x844 ispod prvog ekrana (ispod KUPI, upozorenja, praćenja cene i tri dugmeta). Na vrhu strane nema ni logoa ni imena sajta, samo strelica.
- U ovom snimku podataka svaki artikal nosi narandžasto „Stari podaci · pre 21 h". [PROCENA] Nekom ko prvi put vidi sajt to obara poverenje u cenu.

### 6. Nenad: prati cenu i da mu se javi
Put do cilja: L, DALJE, U LOV, Jakne, artikal, „−20% · 1 200" (6). Dugme pozeleni, polje pokaže 1200, toast „Pratim do 1 200 RSD · vidiš na vrhu početne". PRAĆENJE prikazuje traku „JOŠ 299 RSD".
- Zapelo: on hoće da mu se javi. Na artiklu i u PRAĆENJU piše samo „vidiš na vrhu početne". Ekran PRAĆENJE ima podnaslov „obaveštenja i ciljne cene", ali tu nema ničeg o obaveštenju na telefon. Našao ga je tek u PROFIL → PODEŠAVANJA → STANJE: „Obaveštenja na telefon · treba nalog" (3 tapa, pod naslovom gde ga niko ne traži).
- Napravio nalog (mejl, lozinka, NAPRAVI NALOG). Posle toga u podešavanjima piše „BLOKIRANO · blokirana su u podešavanjima telefona". To je posledica mog pregledača bez dozvole za obaveštenja, pa pravo uključivanje i stizanje poruke nisam mogao da proverim.

### 7. Ivana: poklon mužu
Ima ženski profil (S, 36, 38). Ukucala „muški džemper L": 420 rezultata, svi ženski, uz traku „tražiš: veličina L". Reč „muški" je tiho odbačena. „muski dzemper": 380 ženskih. U FILTERIMA nema ni pola ni veličine.
- Zaobilazno: PROFIL → PODEŠAVANJA → MUŠKARCI → L → početna → Džemperi → FILTERI → 3 000 → PRIKAŽI (160) → srce. Ukupno 16 koraka, od toga 6 bačenih na pretragu. Zatim još 4 da vrati ŽENE.
- Dobro: njene veličine su se same vratile kad je vratila ŽENE; muški džemper je ostao u Sačuvanom. OBOJE radi i kartice tada nose „· M" / „· Ž", ali lista ne može da se suzi na jedan pol.
- [PROCENA] Većina neće pomisliti da je „ZA KOGA" u Profilu pod Podešavanjima; odustaće posle pretrage.

### 8. Milan: stariji, mali telefon
Put: 44, DALJE, U LOV, pretraga „zimske cipele", prvi artikal (6). KUPI vodi u novu karticu.
- Slova: „POREDAJ" i „FILTERI" 9 px; ime radnje, stara cena i natpisi u donjoj traci 10 px; „DOBAR ULOV · 44", broj artikala i sva pojašnjenja 11 px. Dugmad su dovoljno velika (nijedno ispod 40 px) i ništa ne izlazi iz ekrana.
- Na 360x640 prvi ekran podešavanja staje kod prvog reda veličina, a zeleno „VIDI 8 012 ARTIKALA" je stalno aktivno. [PROCENA] Tapnuće ga bez izbora broja i gledati sve veličine.
- „zimske" se izbacuje iz upita: 135 rezultata počinje poslovnim cipelama, a unutra je i „Rastezalo za cipele". „duboke cipele" (13) i „cizme" (74) daju ono što je hteo.
- Na artiklu je KUPI dopola iza donje trake dok ne skroluje.

### 9. Luka: Adidas (računar)
Put: M, M, DALJE, U LOV, pretraga „adidas trenerka" (13, sve Adidas) → artikal. Zatim PRAĆENJE → BREND Adidas + Pantalone i trenerke → DODAJ: „46 artikala sada u tvojoj veličini".
- Zapelo: „adiddas" i „najk" daju 0 i opštu poruku. Spisak brendova u PRAĆENJU ima oko 80 stavki u običnom padajućem meniju.
- Isti problem slova/brojeva: sa M za donje delove početna kaže „Farmerke 13" (bez veličine 161).
- Dobro: raspored na 1440 je čist (4 kartice u redu, traka levo), čipovi „Patike 210 · Pantalone 33 · Trenerke 13" odmah sužavaju.

### 10. Tamara: „crna jakna"
„crna jakna" → 3 artikla (sva tri „Crna jakna s kapuljačom", Cropp) od 620 jakni u njenoj veličini. „crne patike" 12, „bela košulja" 3, „crvena haljina" 0, „teget kaput" 0.
- Boja se nalazi samo kad je radnja stavi u naziv. Filtera boje nema, na strani artikla boja nije napisana, a pošto su slike jedini trag boje, mora da lista svih 620. Poruka za „crvena haljina" je opšta („Probaj drugu reč"), ne kaže da se po boji ne može tražiti.
- [PROCENA] Videće 3 rezultata i zaključiti da je ponuda mršava.

### 11. Vuk: samo igra
Put: DALJE, vuk, U LOV, IGRA, „IGRAJ NIVO 1" (ekran u aplikaciji), „IGRAJ NIVO 1" (mapa), KRENI (7). Tabla se učitala, prvi potez prevlačenjem prošao (14 → 13 poteza, cilj 12 → 9, 180 bodova), savet „Prevuci figuru da spojiš tri iste" stoji na dnu. Izlaz pita „NAPUSTI NIVO? Gubiš jedan život".
- Zapelo: na prvom ekranu nema puta do igre, mora kroz „ŠTA LOVIŠ". Link `#game` i `igra/` rade i za novog korisnika, ali do njih se ne dolazi tapom.
- Tri potvrde zaredom pre table. Odigrao sam samo početak prvog nivoa.

### 12. Povratnik posle tri dana
Stanje sam namestio: 3 sačuvana (jedan pojeftinio 1 500, jedan isti sa dostignutim ciljem, jedan koga više nema), poslednja poseta pre 3,3 dana.
- Bez tapa na početnoj: „Dok te nije bilo · 3 dana · 143 novih dobrih ulova u tvom broju · promena na tvojim artiklima: 2", ispod kartica „CILJ DOSTIGNUT · Jakna · Mont Pantai 3 599 · cilj 3 699", značka „2" na PRAĆENJU. SAČUVANO: „PALO 1 500 RSD", „VIŠE NIJE NA SNIŽENJU" (izbledelo). Ovo je najbolje rešen tok na portalu.
- Zapelo: banner kaže 143 nova, veliki zeleni blok 115, PRAĆENJE „1438 novih sniženja od tvoje poslednje posete". Na listi NOVO naslov kaže 115, a čipovi „Patike 294 · Pantalone 115 · Jakne 98".
- PRAĆENJE u predlozima nudi „PRATI" za artikal koga više nema.

### 13. Zoran: ko stoji iza i da li su cene tačne (računar)
- Pre unosa veličina nema nikakvog linka o sajtu (na prvom ekranu su samo izbor i „Prijavi se"). Prošao bez veličina (2 klika). Na početnoj i u levoj traci nema „O ULOV-u"; put je PROFIL → PODEŠAVANJA → O ULOV-u (5 koraka ukupno).
- Strana je iskrena i jasna: „Nismo radnja", „Cene mogu da zastare, provera tri puta dnevno", kako se računa „dobar ulov", šta se čuva. Ali ne piše ko stoji iza: nema imena, nema mejla, kontakt je samo „stranica projekta na GitHub-u". [PROCENA] Nepoverljivom kupcu to nije dovoljno.
- Strelica nazad sa O ULOV-u vodi na početnu, ne u Podešavanja odakle je došao.
- STANJE RADNJI (još 3 klika) u ovom snimku kaže „ZASTARELO 15 od 15 · STARI PODACI · pre 21 h" pored „provera ide tri puta dnevno". Tačnost cene prema radnji nisam mogao da uporedim (spoljne adrese blokirane).

### 14. Mina: nalog na telefonu i računaru
Telefon: sačuvala 2 jakne i postavila cilj; u SAČUVANO baner „SAČUVANO NA SVIM UREĐAJIMA · NAPRAVI NALOG" → mejl → lozinka → NAPRAVI NALOG (4 koraka). Kratka lozinka daje jasno „Lozinka mora imati najmanje 8 znakova." Računar: na prvom ekranu „Već imaš nalog? Prijavi se" → mejl, lozinka, PRIJAVI SE (4). Podešavanje preskočeno, veličine, 2 sačuvana i ciljna cena su tu.
- Zapelo: „NAPRAVI NALOG" je odvede na vrh Profila. Polje za mejl je na 1 230 px od vrha (ekran i po niže), ispod lika, zvanja, četiri pločice, šest životinja i dnevnih zadataka. Ista stvar preko donje trake PROFIL. Na računaru je forma odmah vidljiva desno.
- Ne mogu da potvrdim: lažni bekend prijavljuje odmah; da li pravi traži potvrdu mejla i kako taj korak izgleda, nisam video.

### 15. Petar: poredi jakne (računar)
Put: Jakne → POREDAJ Najveći popust → FILTERI → 8 000 → PRIKAŽI (438) → Ctrl+klik otvara artikal u novoj kartici (radi) → 3 srca → SAČUVANO.
- Dobro: filter i poredak ostaju u adresi, povratak sa artikla vraća listu na isto mesto (1 800 px), „ISTI MODEL U DRUGIM RADNJAMA" na artiklu je pravo poređenje cene.
- Falilo: nema ekrana za poređenje; SAČUVANO je jedina zamena, a nema ni poredak ni filter. Čipovi „Jakne 472 · Kaputi 63 · Prsluci 41" ne prate filter cene (zbir 576, a naslov 438). New Yorker artikli su „U RADNJI" (nema kupovine preko sajta), što se vidi tek sitnim slovima ispod cene.

## Šta se ponavlja

1. **Slova i brojevi za donje delove (persone 2, 4, 7, 9, 12; svako ko izabere samo S/M/L).** Farmerke gotovo nestanu: žena XS/S 7 umesto 277, muškarac M 13 umesto 161, 3XL nema kategoriju. Predlog: na ekranu „ŠTA LOVIŠ" i u Podešavanjima razdvojiti DONJI DELOVI u dva reda sa natpisima („slovna veličina" i „broj: farmerke, pantalone") i kad je izabrano samo jedno, ispisati ispod „farmerke se vode po broju, izaberi i broj". Trud: malo. Bolje: slovo samo uključi odgovarajuće brojeve (S → 34/36 ženski, M → 31/32 muški). Trud: srednje.
2. **Pol je zaključan u profilu, a pretraga ćuti (persone 3, 5, 7, 10 posredno; svako ko kupuje poklon).** Predlog: na listi i u rezultatima pretrage prekidač MUŠKO / ŽENSKO / OBOJE pored POREDAJ i FILTERI, koji važi samo za tu listu. Kad upit sadrži „muški/ženski" a profil je drugi, traka „Gledaš žensku ponudu · PRIKAŽI MUŠKU". Trud: srednje.
3. **Pretraga je doslovna (persone 3, 8, 9, 10).** Greška u slovu daje nulu, boja radi samo ako je u nazivu, opisne reči se tiho bacaju. Predlog: (a) kod nula rezultata ponuditi najbliži brend ili reč („Da li si mislio: adidas") – srednje; (b) kad je u upitu boja, iznad rezultata „Boju znamo samo kad je u nazivu · PRIKAŽI SVE JAKNE" – malo; (c) proširiti prepoznavanje dece na devojčic, dečak, junior, kids, djecj i brojeve 92 do 164 – malo; (d) filter boje traži boju u podacima – veliko.
4. **Obaveštenje i nalog su zakopani (persone 6, 14, posredno 1 i 12).** Posle postavljanja ciljne cene piše samo „vidiš na vrhu početne". Predlog: u toastu i na vrhu ekrana PRAĆENJE red „Hoćeš poruku na telefon kad padne? UKLJUČI" koji vodi pravo na formu; forma PRIJAVA na telefonu da bude prva stvar na Profilu za gosta, ili da „NAPRAVI NALOG" skroluje do polja za mejl. Trud: malo do srednje.
5. **„Nazad" ne vraća odakle si došao; O ULOV-u je sakriveno (persone 5, 13).** Predlog: strelica na O ULOV-u radi kao nazad u pregledaču kad ima istorije; link „O ULOV-u" u dnu prvog ekrana podešavanja, u levoj traci na računaru i na Profilu; na strani dodati ko stoji iza i mejl. Trud: malo.
6. **Brojevi se ne slažu (persone 12, 15).** 143 / 115 / 1438 „novih"; čipovi vrsta ne prate filter. Predlog: jedan izvor broja za „novo" na početnoj, u PRAĆENJU i na listi NOVO; čipove računati posle filtera. Trud: malo do srednje.
7. **Cena samo po gotovim pragovima; pametan upit niko ne zna (persone 1, 7, 15).** Predlog: tekst u polju pretrage „npr. patike 43 do 6000"; u FILTERIMA polje za upis iznosa. Trud: malo.
8. **Sitna slova (persona 8, tiče se svih starijih).** 9 do 11 px za natpise, radnju, staru cenu i donju traku. Predlog: najmanje 12 px svuda, 13 px za radnju i veličine na kartici. Trud: srednje (treba proći sve ekrane zbog poravnanja).
9. **Prvi ekran traži veličine i kad čovek dolazi zbog drugog (persone 11, 13, 3).** Predlog: ispod dugmeta red „Samo razgledam" i „Došao sam zbog igre", i rečenica „Dečju odeću još ne pratimo". Trud: malo.
10. **Sitno:** dečji artikli Extra Sports u muškoj ponudi (persona 3); predlog praćenja za artikal koga nema (12); KUPI iza donje trake na 360x640 (8); „U RADNJI" jedva vidljivo (15); 48 se može tražiti ali ne i izabrati (4).

## Šta radi dobro

- Link na artikal za novog čoveka: sve bitno bez tapa, bez prisilnog podešavanja, uz poređenje sa drugom radnjom.
- Povratak posle pauze: „Dok te nije bilo", dostignut cilj i pad cene vidljivi odmah, značka na PRAĆENJU.
- Živi broj na dugmetu podešavanja i veličina ispisana na svakoj kartici („DOBAR ULOV · 43").
- Upit sa veličinom i cenom („nike patike 43 do 6000") i zelena traka koja kaže šta je razumeo.
- Praćenje cene jednim tapom (−10/−20/−30%) sa jasnom trakom „JOŠ 299 RSD".
- Sakrivanje sa VRATI, čuvanje sa objašnjenjem u toastu, povratak na isto mesto u listi.
- Poruka za dečju odeću (kad se pogodi reč) i poruke o grešci kod naloga.
- Računar: čist raspored, filteri u bočnoj ploči, Ctrl+klik radi.
- Sinhronizacija telefon → računar (na lažnom bekendu) vraća sve i preskače podešavanje.
- Igra se učitava i igra bez greške; iskrena strana O ULOV-u.
- Bez JS grešaka na svih 15 puteva.

## Šta nisam mogao da proverim

- Slike artikala (spoljne adrese blokirane): izgled kartica sa pravim slikama, niska rezolucija, da li boja može da se proceni sa slike.
- Prava obaveštenja na telefon: pregledač nema dozvolu pa aplikacija prikazuje „BLOKIRANO"; uključivanje i stizanje poruke nisu viđeni.
- Pravi nalog (Supabase): potvrda mejla, zaboravljena lozinka, brzina; sve je išlo preko `sb_stub.js`.
- Tačnost cena prema radnjama i da li „KUPI" vodi na pravi artikal.
- Da li „Stari podaci · pre 21 h" i „ZASTARELO 15/15" stoje i na živom sajtu ili samo u ovom lokalnom snimku podataka.
- Pravi telefon: iOS Safari, tastatura preko polja, instalacija na početni ekran, deljenje kroz sistemski meni.
- Igra dalje od prvog poteza, garderoba i 3D lik, Moj čopor, rang lista, dnevnik lova.
- Ponašanje pravih ljudi: sve sa oznakom [PROCENA] je moja procena, ne merenje.
