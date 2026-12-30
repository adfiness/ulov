// node tests/classify.test.mjs : razvrstavanje artikala po nazivu (primeri su pravi nazivi iz docs/data)
import assert from 'node:assert';
import { classify } from '../scraper/classify.mjs';
const T = [
  ['Muška majica Puma Graphics Sneaker Tee', '', 'majice'],
  ['Jordan Majica Sneaker Patch', '', 'majice'],
  ['NIKE KUPAĆE GAĆE SNEAKERKINI', '', 'kupaci'],
  ['Deichmann Rastezalo za cipele', '', 'dodaci'],
  ['adidas Top Sala Competition II', 'patike', 'obuca'],
  ['Top na bretele', 'majice', 'majice'],
  ['Top sa naramenicama', '', 'majice'],
  ['Champion NBC', 'patike', 'obuca'],
  ['Nike Sneaker Air', '', 'obuca'],
  ['Mini halijna', '', 'haljine'],
  ['Slim fit teksas', '', 'farmerke'],
  ['Pamučne bokserke 3 komada', '', 'ves'],
  ['KRONOS Aktivni ves donji deo Mens', '', 'ves'],
  ['NIKE Šuškavac Tech Woven+ FZ', '', 'jakne'],
  ['Šarena bandana', '', 'dodaci'],
  ['Traka za kosu', '', 'dodaci'],
  ['Farmerke bootcut', '', 'farmerke'],
  ['Krznene papuče Stich', '', 'obuca'],
  ['Prsluk s asimetričnim kopčanjem', '', 'jakne'],
  ['Lopta za fudbal Puma Big cat ball', '', 'ostalo'],
  // "ranc" usred reci nije ranac
  ['ICEPEAK Jakna BRANCH', 'jakne', 'jakne'], ['Pantalone sa francuskim džepovima', '', 'pantalone'], ['LOTTO Dukserica FRANCESCA FZ HD', '', 'duksevi'], ['Icepeak Branch', 'jakne', 'jakne'], ['KRONOS Ranac Men', '', 'torbe'], ['Rančevi za školu', '', 'torbe'],
  // glavna imenica je ispred predloga; reci dodataka ne hvataju deo reci
  ['Pantalone na preklop sa kaišem', '', 'pantalone'], ['Midi kaput sa efektnim krznom i kaišem', '', 'jakne'], ['Majica Slipknot', '', 'majice'], ['adidas Kaiser Liga 2', 'kopacke', 'obuca'], ['Kožni kaiš', '', 'dodaci'], ['Džemper sa rajsferšlusom', '', 'dzemperi'], ['Top sa šljokicama', 'kosulje i bluze', 'majice'], ['adidas Top Sala Competition II', 'patike', 'obuca'], ['Čarape za patike', '', 'ves'], ['OnCloud Dukserica Zero Jacket PAF', '', 'duksevi'], ['Padded jacket with zip', '', 'jakne'], ['Buttoned waistcoat', 'sakoi', 'jakne'],
];
for (const [name, cat, want] of T) assert.equal(classify(name, cat), want, name + ' -> ' + classify(name, cat) + ', treba ' + want);
console.log('classify: OK (' + T.length + ')');
