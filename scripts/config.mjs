// Alt du vil justere ligger her: kilder, nøkkelord og kategorier.
// Alle ord er ordstammer i små bokstaver (treffer starten av et ord).

const nrkRegions = [
  ['ostfold', 'Østfold'], ['buskerud', 'Buskerud'], ['vestfold', 'Vestfold'], ['telemark', 'Telemark'],
  ['rogaland', 'Rogaland'], ['vestland', 'Vestland'], ['more-og-romsdal', 'Møre og Romsdal'],
  ['trondelag', 'Trøndelag'], ['nordland', 'Nordland'], ['troms', 'Troms'], ['finnmark', 'Finnmark'],
  ['innlandet', 'Innlandet'], ['sorlandet', 'Sørlandet'], ['svalbard', 'Svalbard'],
];

export const FEEDS = [
  { source: 'NRK', url: 'https://www.nrk.no/toppsaker.rss' },
  { source: 'NRK', url: 'https://www.nrk.no/norge/toppsaker.rss' },
  { source: 'NRK', url: 'https://www.nrk.no/sport/toppsaker.rss' },
  { source: 'NRK', url: 'https://www.nrk.no/kultur/toppsaker.rss' },
  { source: 'NRK', url: 'https://www.nrk.no/viten/toppsaker.rss' },
  { source: 'NRK', url: 'https://www.nrk.no/livsstil/toppsaker.rss' },
  { source: 'NRK', url: 'https://www.nrk.no/mat.rss' },
  { source: 'TV 2', url: 'https://www.tv2.no/rss/nyheter' },
  ...nrkRegions.map(([slug, name]) => ({ source: 'NRK', url: `https://www.nrk.no/${slug}.rss`, region: name })),
];

export const POSITIVE = {
  strong: [
    'redda', 'reddet', 'berga', 'bergen av', 'rekordmange fornøyde', 'tidenes', 'ny norsk rekord', 'norgesrekord', 'verdensrekord', 'jubl', 'jubel', 'gjenforent', 'gjenforen',
    'overraska', 'overrasket', 'gledes', 'glad ', 'gleder seg', 'lykkelig', 'takknemleg', 'takknemlig', 'heltemodig', 
    'nyfødt', 'fødte', 'fødd', 'bryllup', 'fridde', 'forlova', 'forlovet', 'feirer', 'feira', 'feiret',
    'suksess', 'gullmedalj', 'gull ', 'sølv ', 'bronse', 'seiersrus', 'sensasjon', 'fantastisk', 'strålande',
    'strålende', 'gir bort', 'donerer', 'gave ', 'gåve', 'samler inn', 'innsamling', 'dugnad', 'frisk ',
    'friskmeldt', 'friskmeld', 'overlevde', 'kom tilbake', 'vender tilbake', 'tilbake i live', 'fant tilbake',
    'valpar', 'valper', 'kalv', 'kje ', 'lam ', 'kattunge', 'hundevalp', 'adopter', 'ny rekord', 'stolt',
    'beste noensinne', 'hedret', 'hedrer', 'pris til', 'vinner pris', 'prisvinner', 'nominert',
  ],
  weak: [
    'vant', 'vinn', 'seier', 'sigra', 'sigrar', 'åpner', 'opnar', 'åpning', 'nyåpning', 'hjelper',
    'kjærleik', 'kjærlighet', 'blomstrer', 'nytt ',
    'glede', 'fornøyd', 'fornøgd', 'mirakel', 'gjennombrudd', 'framgang', 'fremgang', 'lykke', 'smil',
    'vennskap', 'frivillig', 'klarte', 'mestret', 'forbedr', 'fler ',
  ],
};

// Ett treff her og saken droppes.
export const NEGATIVE = [
  'drept', 'drap', 'drepe', 'død', 'dødsfall', 'omkom', 'omkomm', 'savna', 'savnet', 'brann', 'brenn', 'eksplo',
  'bombe', 'ulykke', 'ulukke', 'krasj', 'kollid', 'skadd', 'skada', 'skade', 'såra', 'såret', 'angrep',
  'angrip', 'krig', 'skyting', 'skutt', 'knivsti', 'knivs', 'voldt', 'vold ', 'overgrep', 'siktet', 'tiltalt',
  'dømt', 'domfelt', 'rettssak', 'fengsel', 'arrestert', 'pågrepet', 'politiet', 'etterforsk', 'varsel',
  'streik', 'konkurs', 'oppsigelse', 'permitter', 'nedlegg', 'kutt', 'krise', 'tragedie', 'sorg', 'redsel',
  'terror', 'trussel', 'tru ', 'smitte', 'epidemi', 'pandemi', 'kreft', 'dødelig', 'selvmord', 'rus ',
  'narkotika', 'tyveri', 'ran ', 'svindel', 'bedrag', 'utrygg', 'bekymr', 'kritikk', 'raser', 'rasert',
  'flom', 'skred', 'storm', 'orkan', 'jordskjelv', 'ras ', 'evakuer', 'stenger', 'stengt', 'forsink',
  'innstilt', 'aksjon mot', 'dyrplag', 'avlive', 'avliv', 'sykehus', 'kø ', 'dyrere', 'prisvekst', 'strømpris',
  'ulovlig', 'forsvinn', 'åtvar', 'ubegripelig', 'tordner', 'underskudd', 'forslått', 'smelt', 'utslipp',
  'tap ', 'tapte', 'tapar', 'nederlag', 'knust', 'sjokk', 'frykt', 'redd for', 'farlig', 'advarer', 'advarsel',
  'sak mot', 'anmeld', 'mobbing', 'trakasser', 'metoo', 'overdose', 'selvskad', 'sultne', 'sult ', 'flykt',
];

// Politikk og utenriks/konflikt holdes utenfor, slik du ba om.
export const POLITICS = [
  'stortinget', 'storting', 'regjering', 'statsminister', 'statsråd', 'minister', 'politisk', 'politikk',
  'politikar', 'valg', 'val ', 'valkamp', 'parti', 'partia', 'frp', 'høyre', 'arbeiderpart', 'senterparti',
  'venstre', 'kristelig folkeparti', 'krf', 'rødt', 'mdg', 'sv ', 'støre', 'solvik-olsen', 'listhaug', 'trump',
  'putin', 'zelensk', 'ukraina', 'russland', 'gaza', 'israel', 'hamas', 'nato', 'eu ', 'eøs', 'budsjett',
  'statsbudsjett', 'skatt', 'kommunestyre', 'bystyre', 'fylkesting', 'ordfører', 'rådmann', 'nav ', 'sanksjon',
  'diplomat', 'president', 'folkeavstemning', 'demokrati', 'flyktning', 'asyl', 'innvandr', 'abort',
];

// Første kategori som treffer vinner. Standard er «Samfunn».
export const CATEGORY_RULES = [
  ['Sport', ['/sport/', ' viking ', ' mesterliga', ' fk ', ' fotball', ' håndball', ' ski ', ' langrenn', ' skiskyting', ' olymp', ' vm-', ' em-', ' medalj', ' lagseier', ' cup', ' eliteserien']],
  ['Kultur', ['/kultur/', ' musikk', ' konsert', ' film ', ' bok ', ' bøker', ' teater', ' kunst', ' festival', ' artist', ' album', ' scene']],
  ['Dyr og natur', [' dyr', ' natur', ' hund ', ' hunden', ' hunder', ' katt', ' fugl', ' hval', ' elg', ' ulv', ' rev ', ' bjørn', ' kalv', ' valp', ' lam ', ' laks']],
  ['Helse', ['/helse/', ' helse', ' sykehus', ' lege', ' frisk', ' behandling', ' trening']],
  ['Vitenskap', ['/viten/', ' forsk', ' teknologi', ' romfart', ' oppdagelse', ' vitenskap', ' klima']],
  ['Mat og reise', ['/mat/', '/reise/', ' mat ', ' restaurant', ' reiseliv', ' turist', ' ferie']],
];
