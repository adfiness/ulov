# ULOV likovi: standard

Ovo je pravilo po kome se pravi svaka životinja u ULOV-u. Lisica je uzor; vuk i sova prate isto. Nova životinja se ne crta od nule, nego se dodaje kao nova vrsta u isti motor.

## 1. Kako lik treba da izgleda

- **Odnos glave i tela.** Glava je veća od tela. Telo je "beba": kratak kruškast trup, uzak u ramenima, širok dole, sa ispupčenim stomakom i zadnjicom.
- **Bez oštrih ivica.** Sve je oblo. Nema uglova, nema ravnih ploča.
- **Lice.** Krupne sjajne oči sa dva odsjaja, mala njuška, rumeni obrazi. Oči stoje nisko na glavi i razmaknuto.
- **Ruke i noge su jednostavne.** Ruka je kratak valjak sa okruglom šakom i malim palcem. Noga je kratka, skoro samo stopalo. Bez prstenova, manžetni i dodatnih zglobova koji se vide.
- **Patike** su krupne i zaobljene, sa limeta đonom.
- **Boje** su iste kao u 2D crtežu vrste i ne smeju da izgledaju isprano.
- **Znak ULOV** (limeta kvadrat sa strelicom) stoji na leđima majice.
- Ne kopiramo tuđe likove, logotipe ni šare.

## 2. Šta svaka vrsta mora da ima

| Deo | Pravilo |
|---|---|
| Glava | Oblik iz 2D obrisa vrste, 6 izraza: osmeh, radost, namig, čuđenje, borbeno, tuga |
| Uši | Školjka iz 2D obrisa; kod tuge se spuštaju u stranu |
| Oči | 3D, prate pokazivač, trepću |
| Trup | Zajednički kruškast oblik (isti za sve vrste) |
| Rep | Po vrsti: lisica i vuk cev sa svetlim vrhom, sova perje |
| Posebnosti | Sova: kljun, veće žute oči, pramenovi umesto ušiju |

## 3. Odeća

Odeća se pravi jednom i mora da stoji na svim vrstama, zato je trup zajednički.

- **Gornji deo i jakna:** tekstura na trupu + boja rukava.
- **Donji deo:** poseban sloj preko donje polovine trupa, sa pojasom, i nogavice u istoj boji.
- **Obuća:** tekstura na patici.
- **Kapa i naočare:** poseban 3D deo na glavi.

Trenutno u 3D postoji 16 komada: 3 majice, 2 jakne, 3 donja dela, 4 patike, 2 kape, 2 naočara. Komad koji nema 3D oblik se ne prikazuje u garderobi.

## 4. Gde se lik prikazuje i kako

| Mesto | Prikaz |
|---|---|
| Garderoba, izbor lika, veliki prikazi | Živ 3D (diše, maše, skače, okreće se prstom) |
| Traka na početnoj, mali avatari, pločice komada, čopor | Slika iz 3D, napravljena jednom i zapamćena |
| Igra | Slika iz 3D (tabla ne deli kadrove sa 3D prikazom) |

Najviše tri živa prikaza u isto vreme.

## 5. Kako se dodaje nova životinja

1. U `tools/lik3d/standard.py` dodati boje i 2D obris glave i ušiju (rečnik `SP`, `HEADP`).
2. U `tools/lik3d/gen6.py` dodati vrstu u spisak i pokrenuti ga: pravi `docs/lik3d-data.js` i `docs/lik3d.js`.
3. U `tools/lik3d/lik3d-engine.js` dodati vrstu u `SPMAP` i, ako treba, posebnosti u `build()` (kao sova).
4. Podići oznaku `VER` u motoru i verziju keša u `docs/sw.js`.
5. Provera pre objave: šest uglova, svih šest izraza, skok, svih 16 komada odeće, i ekrani portala na 360, 390, 820 i 1440.

## 5a. Stanje vrsta

| Vrsta | Ceo lik u portalu | Glava na tabli igre |
|---|---|---|
| Lisica, vuk, sova | da | da |
| Zec, ris, soko | ne još (telo i odeća rade, čeka pregled izgleda) | da |

## 6. Poznata ograničenja

- Iz čistog profila ruka uz telo izgleda kao loptica na boku.
- Pločice komada u garderobi prikazuju telo bez glave.
- Nagradni komadi po nivoima u igri su isključeni dok ne dobiju 3D oblik.
- Ostalih 9 životinja i 4 premium životinje su sakrivene dok ne dobiju 3D oblik.
