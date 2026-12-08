import { serviceByCode, TERMS, TRAVEL_FEE } from '../data/site'
import { money, priceLabel } from '../lib/format'
import type { Landing, Locale } from '../lib/paths'
import type { QA } from './faq'

/** exact price label of a catalogue item, e.g. "250 zł" — always from the DB */
export const pr = (code: number, l: Locale) => {
  const s = serviceByCode.get(code)
  return s ? priceLabel(s, l) : ''
}
const fee = (l: Locale) => money(TRAVEL_FEE, l)
const trip = (l: Locale) => money(TERMS.trip_fee, l)

export type Job = { t: string; d?: string; code: number }
export type LandingContent = {
  metaTitle: string
  metaDesc: string
  h1: string
  lead: string
  intro: string[]
  tip?: { t: string; d: string }
  jobs: Job[]
  faq: QA[]
  chips: string[]
  photo: string
  photoAlt: string
  cats: string[] // category slugs shown as price tables
  serviceType: string
}

const PL = (): Record<Landing, LandingContent> => ({
  elektryk: {
    metaTitle: 'Elektryk Warszawa — awarie, gniazdka, lampy z dojazdem | Maksikon',
    metaDesc: 'Elektryk z dojazdem w Warszawie i okolicach: brak prądu, wybijający bezpiecznik, gniazdka, lampy, rozdzielnice, podłączenie płyty. Orientacyjna cena od razu.',
    h1: 'Elektryk w Warszawie z dojazdem',
    lead: 'Brak prądu, wybijający bezpiecznik, nowe gniazdko albo lampa — opisz problem, a od razu pokażemy dokładną cenę.',
    intro: [
      'Elektryk Maksikon przyjeżdża do mieszkań, domów, biur i lokali w całej Warszawie i okolicach. Zajmujemy się zarówno awariami, jak i drobnymi montażami — od wymiany gniazdka po modernizację rozdzielnicy i obwód pod wallbox.',
      `Cenę usługi bierzemy prosto z naszego cennika i pokazujemy od razu. Obejmuje do ${TERMS.included_min} minut pracy; dojazd w Warszawie to najwyżej ${fee('pl')}.`,
    ],
    tip: { t: 'Iskrzy gniazdko albo czuć spaleniznę?', d: 'Wyłącz zasilanie w rozdzielnicy, nie dotykaj gniazdka i zaznacz w opisie, że to pilne.' },
    jobs: [
      { t: 'Brak prądu w mieszkaniu', d: 'Szukamy przyczyny: bezpiecznik, różnicówka, uszkodzony przewód.', code: 2 },
      { t: 'Wybija bezpiecznik lub różnicówka', d: 'Lokalizujemy usterkę i usuwamy zwarcie.', code: 1 },
      { t: 'Wymiana lub montaż gniazdka', code: 25 },
      { t: 'Montaż lampy sufitowej lub plafonu', code: 39 },
      { t: 'Podłączenie płyty indukcyjnej', d: 'Sprawdzamy też, czy płyta ma właściwe zabezpieczenie.', code: 53 },
      { t: 'Wymiana starej tablicy bezpiecznikowej', code: 21 },
      { t: 'Montaż wyłącznika różnicowoprądowego', code: 15 },
      { t: 'Montaż i podłączenie wallboxa', code: 74 },
    ],
    faq: [
      { q: 'Ile kosztuje przyjazd elektryka?', a: `Dojazd w Warszawie to ${fee('pl')}, a diagnostyka awarii — ${pr(1, 'pl')}. Dojazd fachowiec dolicza do ceny usługi — nigdy więcej niż ${fee('pl')}.` },
      { q: 'Co zrobić, gdy nie ma prądu?', a: 'Sprawdź, czy prądu nie ma też u sąsiadów — wtedy to zwykle awaria sieci i trzeba ją zgłosić dostawcy energii. Jeśli tylko u Ciebie, zajrzyj do rozdzielnicy: czy któryś bezpiecznik lub wyłącznik różnicowoprądowy jest w dół. Jeśli po załączeniu znów wybija, nie próbuj wiele razy — wyślij zgłoszenie.' },
      { q: 'Czy przyjeżdżacie do pilnych awarii?', a: `Tak — zaznacz w opisie, że to pilne. Pomoc w ciągu dnia kosztuje ${pr(4, 'pl')}, a awaria pilna w nocy, w weekend lub poza godzinami — ${pr(5, 'pl')}.` },
      { q: 'Czy wymienicie starą tablicę z bezpiecznikami?', a: `Tak. Wymiana starej tablicy lub rozdzielnicy w mieszkaniu kosztuje ${pr(21, 'pl')} (robocizna). Przy większym zakresie proponujemy wizję lokalną z wyceną — ${pr(11, 'pl')}.` },
      { q: 'Czy podłączycie płytę indukcyjną?', a: `Tak, ${pr(53, 'pl')}. Płyta często wymaga osobnego obwodu — jeśli go brakuje, powiemy o tym przy ustalaniu ceny.` },
    ],
    chips: ['Nie ma prądu', 'Wybija bezpiecznik', 'Wymienić gniazdko', 'Powiesić lampę', 'Podłączyć płytę indukcyjną'],
    photo: 'elektryk-lampa',
    photoAlt: 'Elektryk montuje lampę sufitową',
    cats: ['awarie-elektryczne', 'gniazdka-wlaczniki', 'oswietlenie', 'rozdzielnice', 'podlaczenia-agd'],
    serviceType: 'Usługi elektryczne',
  },
  hydraulik: {
    metaTitle: 'Hydraulik Warszawa — przecieki, odpływy, baterie z dojazdem | Maksikon',
    metaDesc: 'Hydraulik z dojazdem w Warszawie i okolicach: cieknąca bateria, zatkany odpływ, spłuczka, podłączenie pralki i zmywarki, grzejniki. Orientacyjna cena od razu.',
    h1: 'Hydraulik w Warszawie z dojazdem',
    lead: 'Cieknie kran, nie spływa woda, spłuczka ciągle leci — opisz problem, a od razu pokażemy dokładną cenę.',
    intro: [
      'Hydraulik Maksikon przyjeżdża do mieszkań i domów w całej Warszawie i okolicach. Usuwamy przecieki, udrażniamy odpływy, wymieniamy baterie, syfony i zawory, podłączamy pralki i zmywarki, montujemy umywalki i grzejniki.',
      `Dojazd w Warszawie kosztuje najwyżej ${fee('pl')}. Jeśli w trakcie pracy trzeba pojechać po część, wyjazd kosztuje ${trip('pl')}, a za samą część płacisz według paragonu.`,
    ],
    tip: { t: 'Leje się woda?', d: 'Zakręć zawór pod umywalką albo główny zawór w mieszkaniu i odłącz prąd tam, gdzie woda może dostać się do gniazdek. Potem wyślij zgłoszenie z dopiskiem „pilne”.' },
    jobs: [
      { t: 'Cieknąca bateria', d: 'Wymiana baterii kuchennej lub umywalkowej.', code: 76 },
      { t: 'Zatkany odpływ', code: 85 },
      { t: 'Spłuczka ciągle leci', code: 82 },
      { t: 'Drobny przeciek', code: 84 },
      { t: 'Podłączenie pralki lub zmywarki', code: 80 },
      { t: 'Wymiana syfonu', code: 78 },
      { t: 'Wymiana zaworu kątowego', code: 81 },
      { t: 'Montaż grzejnika', code: 92 },
    ],
    faq: [
      { q: 'Ile kosztuje przyjazd hydraulika?', a: `Dojazd w Warszawie to ${fee('pl')}, a diagnoza usterki — ${pr(90, 'pl')}. Dojazd fachowiec dolicza do ceny usługi — nigdy więcej niż ${fee('pl')}.` },
      { q: 'Co zrobić, gdy cieknie woda?', a: 'Zakręć najbliższy zawór (pod umywalką, przy spłuczce) albo główny zawór wody w mieszkaniu. Wytrzyj wodę i nie włączaj urządzeń elektrycznych w mokrym miejscu. W opisie zaznacz, że to pilne.' },
      { q: 'Czy przywieziecie nową baterię?', a: `Możemy kupić baterię lub części po drodze — usługa ${pr(96, 'pl')} plus koszt części. Jeśli masz już swoją baterię, wystarczy wymiana: ${pr(76, 'pl')}.` },
      { q: 'Ile kosztuje udrożnienie odpływu?', a: `Udrażnianie odpływu kosztuje ${pr(85, 'pl')}. Cena zależy od miejsca zatoru i dostępu do rury.` },
      { q: 'Czy zamontujecie wannę lub umywalkę?', a: `Tak. Montaż umywalki kosztuje ${pr(91, 'pl')}, a wanny w standardowym zakresie — ${pr(86, 'pl')}.` },
    ],
    chips: ['Cieknie kran', 'Zatkany odpływ', 'Spłuczka ciągle leci', 'Podłączyć pralkę', 'Wymienić syfon'],
    photo: 'hydraulik-rury',
    photoAlt: 'Hydraulik dokręca złączkę pod zlewem',
    cats: ['hydraulik'],
    serviceType: 'Usługi hydrauliczne',
  },
  'zlota-raczka': {
    metaTitle: 'Złota rączka Warszawa — półki, karnisze, TV, drzwi | Maksikon',
    metaDesc: 'Złota rączka z dojazdem w Warszawie i okolicach: montaż półek, karniszy i telewizora, wieszanie obrazów, regulacja drzwi, wymiana zamka, składanie mebli. Cena od razu.',
    h1: 'Złota rączka w Warszawie',
    lead: 'Powiesić półkę, karnisz albo telewizor, wyregulować drzwi, złożyć meble — opisz, co trzeba zrobić, a pokażemy dokładną cenę.',
    intro: [
      'Złota rączka Maksikon to fachowiec do drobnych prac w domu: montaży, wieszania, regulacji i napraw, na które szkoda czasu specjalisty od jednej branży. Dojeżdżamy do całej Warszawy i okolic.',
      'Najlepiej zebrać kilka drobnych prac w jednym zgłoszeniu — wpisz je po kolei w opisie, a policzymy wszystko razem z jednym dojazdem.',
    ],
    jobs: [
      { t: 'Montaż półki', code: 97 },
      { t: 'Montaż karnisza', code: 98 },
      { t: 'Telewizor na ścianie', code: 101 },
      { t: 'Wieszanie obrazów i luster', code: 99 },
      { t: 'Regulacja drzwi wewnętrznych', code: 106 },
      { t: 'Wymiana zamka lub wkładki', code: 107 },
      { t: 'Składanie małych mebli', code: 108 },
      { t: 'Drobne naprawy na godziny', code: 94 },
    ],
    faq: [
      { q: 'Jak rozliczacie drobne prace?', a: `Za część prac jest stała cena (np. montaż półki ${pr(97, 'pl')}), a drobne naprawy rozliczamy godzinowo — ${pr(94, 'pl')}. Dojazd w Warszawie: ${fee('pl')}.` },
      { q: 'Czy mogę zlecić kilka rzeczy naraz?', a: 'Tak, i to się opłaca — wpisz wszystkie prace w jednym zgłoszeniu. Policzymy je razem, z jednym dojazdem.' },
      { q: 'Czy przywieziecie kołki i wkręty?', a: 'Tak, podstawowe mocowania fachowiec ma ze sobą. Większe elementy (karnisz, uchwyt TV, półki) przygotuj wcześniej albo poproś o zakup po drodze.' },
      { q: 'Czy schowacie kable od telewizora w ścianie?', a: `Tak, ukrycie przewodów TV w ścianie kosztuje ${pr(102, 'pl')}, a montaż telewizora na ścianie — ${pr(101, 'pl')}.` },
    ],
    chips: ['Powiesić półkę', 'Zamontować karnisz', 'Powiesić telewizor', 'Wyregulować drzwi', 'Złożyć meble'],
    photo: 'raczka-mlotek',
    photoAlt: 'Fachowiec wbija gwóźdź w ścianę',
    cats: ['zlota-raczka'],
    serviceType: 'Złota rączka — drobne naprawy i montaże',
  },
  remont: {
    metaTitle: 'Remont mieszkania Warszawa — malowanie, gładzie, płytki, panele | Maksikon',
    metaDesc: 'Prace remontowe w Warszawie: malowanie ścian i sufitów, gładzie, układanie płytek i paneli, listwy. Ceny za m² z cennika, dokładna cena od razu.',
    h1: 'Remont i wykończenie mieszkania',
    lead: 'Malowanie, gładzie, płytki, panele — podaj metraż w opisie, a policzymy cenę z naszego cennika.',
    intro: [
      'Wykonujemy prace wykończeniowe w mieszkaniach i domach w Warszawie i okolicach: malowanie ścian i sufitów, gruntowanie, gładzie, układanie płytek i paneli, montaż listew.',
      'Prace remontowe wyceniamy za metr kwadratowy lub bieżący. Jeśli nie znasz metrażu, formularz zapyta o niego jednym prostym pytaniem. Większy zakres wycenimy indywidualnie po rozmowie.',
    ],
    tip: { t: 'Jak policzyć metraż do malowania?', d: 'Pokój o podłodze 15 m² to zwykle ok. 50–55 m² ścian i sufitu do pomalowania.' },
    jobs: [
      { t: 'Malowanie ścian i sufitów', code: 901 },
      { t: 'Gładź na ścianach', code: 903 },
      { t: 'Gruntowanie', code: 902 },
      { t: 'Układanie płytek', code: 905 },
      { t: 'Układanie paneli', code: 907 },
      { t: 'Montaż listew przypodłogowych', code: 908 },
    ],
    faq: [
      { q: 'Jak wyceniacie malowanie?', a: `Za metr kwadratowy ścian i sufitów: ${pr(901, 'pl')} za dwie warstwy. Gruntowanie to ${pr(902, 'pl')}, a gładź — ${pr(903, 'pl')}.` },
      { q: 'Ile kosztuje układanie płytek i paneli?', a: `Płytki: ${pr(905, 'pl')}, fugowanie: ${pr(906, 'pl')}, panele: ${pr(907, 'pl')}, listwy: ${pr(908, 'pl')}.` },
      { q: 'Czy robicie kompleksowe remonty?', a: 'Zajmujemy się pracami wykończeniowymi. Przy większym zakresie (np. całe mieszkanie) ustalamy cenę indywidualnie po rozmowie lub oględzinach.' },
      { q: 'Kto kupuje farbę i materiały?', a: 'Materiały nie są wliczone w cenę robocizny. Możesz kupić je sam albo ustalić z nami zakup — doradzimy, ile czego potrzeba.' },
    ],
    chips: ['Pomalować pokój', 'Gładź w salonie', 'Położyć panele', 'Położyć płytki w łazience'],
    photo: 'malowanie-pokoj',
    photoAlt: 'Malowanie ściany wałkiem w remontowanym mieszkaniu',
    cats: ['malowanie', 'plytki-panele'],
    serviceType: 'Prace remontowe i wykończeniowe',
  },
  malowanie: {
    metaTitle: 'Malowanie mieszkań Warszawa — cena za m² | Maksikon',
    metaDesc: 'Malowanie ścian i sufitów w Warszawie i okolicach: cena za m² z cennika, gruntowanie, gładzie, malowanie drzwi. Podaj metraż i zobacz cenę od razu.',
    h1: 'Malowanie mieszkań w Warszawie',
    lead: 'Pokój, przedpokój albo całe mieszkanie — podaj metraż, a od razu pokażemy cenę malowania.',
    intro: [
      'Malujemy ściany i sufity w mieszkaniach i domach w Warszawie i okolicach. Przed malowaniem gruntujemy i w razie potrzeby wyrównujemy ściany gładzią.',
      'Cenę liczymy za metr kwadratowy ścian i sufitu. Jeśli nie znasz metrażu, podaj powierzchnię podłogi — formularz pomoże go oszacować.',
    ],
    tip: { t: 'Jak policzyć metraż?', d: 'Pokój o podłodze 15 m² to zwykle ok. 50–55 m² ścian i sufitu.' },
    jobs: [
      { t: 'Malowanie ścian i sufitów (2 warstwy)', code: 901 },
      { t: 'Gruntowanie ścian', code: 902 },
      { t: 'Szpachlowanie i gładź', code: 903 },
      { t: 'Malowanie drzwi', code: 904 },
    ],
    faq: [
      { q: 'Ile kosztuje malowanie za m²?', a: `Malowanie ścian i sufitów w dwóch warstwach kosztuje ${pr(901, 'pl')}. Gruntowanie: ${pr(902, 'pl')}.` },
      { q: 'Ile kosztuje pomalowanie pokoju?', a: `Pokój o podłodze 15 m² to ok. 50–55 m² ścian i sufitu. Przy cenie ${pr(901, 'pl')} wpisz metraż w formularzu, a od razu policzymy cenę.` },
      { q: 'Czy trzeba wynieść meble?', a: 'Nie zawsze. Meble zsuwamy na środek i zabezpieczamy folią. Napisz w opisie, jeśli pokój jest mocno umeblowany.' },
      { q: 'Kto kupuje farbę?', a: 'Farba nie jest wliczona w cenę robocizny. Możesz ją kupić sam albo ustalić z nami zakup — doradzimy, ile jej potrzeba.' },
    ],
    chips: ['Pomalować pokój', 'Pomalować przedpokój', 'Pomalować sufit', 'Gładź i malowanie'],
    photo: 'malowanie-malarz',
    photoAlt: 'Malarz maluje ścianę wałkiem',
    cats: ['malowanie'],
    serviceType: 'Malowanie mieszkań',
  },
})

const EN = (): Record<Landing, LandingContent> => ({
  elektryk: {
    metaTitle: 'Electrician in Warsaw — faults, sockets, lights | Maksikon',
    metaDesc: 'Electrician coming to you in Warsaw and nearby: no power, tripping breakers, sockets, lights, fuse boards, hob connection. See the exact price right away.',
    h1: 'Electrician in Warsaw, at your door',
    lead: 'No power, a tripping breaker, a new socket or a lamp — describe the problem and see the exact price straight away.',
    intro: [
      'A Maksikon electrician visits flats, houses, offices and shops across Warsaw and nearby towns. We handle faults as well as small installations — from replacing a socket to upgrading a fuse board or a circuit for a wallbox.',
      `The service price comes straight from our price list and you see it right away. It covers up to ${TERMS.included_min} minutes of work; travel within Warsaw is at most ${fee('en')}.`,
    ],
    tip: { t: 'Sparking socket or a burning smell?', d: 'Switch the power off at the fuse board, do not touch the socket and mark the request as urgent.' },
    jobs: [
      { t: 'No power in the flat', d: 'We find the cause: fuse, RCD or a damaged cable.', code: 2 },
      { t: 'Tripping breaker or RCD', d: 'We locate the fault and remove the short circuit.', code: 1 },
      { t: 'Replacing or adding a socket', code: 25 },
      { t: 'Installing a ceiling light', code: 39 },
      { t: 'Connecting an induction hob', code: 53 },
      { t: 'Replacing an old fuse box', code: 21 },
      { t: 'Installing an RCD', code: 15 },
      { t: 'Installing a wallbox', code: 74 },
    ],
    faq: [
      { q: 'How much is an electrician call-out?', a: `Travel within Warsaw is ${fee('en')} and fault diagnosis is ${pr(1, 'en')}. Travel is added to the service price — never more than ${fee('en')}.` },
      { q: 'What should I do when there is no power?', a: 'Check whether your neighbours have power. If not, it is usually a grid failure to report to the energy supplier. If only you are affected, look at the fuse board: is a breaker or RCD down? If it trips again after switching on, do not keep trying — send a request.' },
      { q: 'Do you come to emergencies?', a: `Yes — mark the request as urgent. Daytime help costs ${pr(4, 'en')}; an urgent call at night, at the weekend or after hours costs ${pr(5, 'en')}.` },
      { q: 'Can you replace an old fuse box?', a: `Yes. Replacing an old fuse box in a flat costs ${pr(21, 'en')} (labour). For bigger jobs we suggest a site visit with a quote — ${pr(11, 'en')}.` },
    ],
    chips: ['No power', 'Breaker keeps tripping', 'Replace a socket', 'Hang a lamp', 'Connect an induction hob'],
    photo: 'elektryk-lampa',
    photoAlt: 'An electrician installing a ceiling light',
    cats: ['awarie-elektryczne', 'gniazdka-wlaczniki', 'oswietlenie', 'rozdzielnice', 'podlaczenia-agd'],
    serviceType: 'Electrical services',
  },
  hydraulik: {
    metaTitle: 'Plumber in Warsaw — leaks, drains, taps | Maksikon',
    metaDesc: 'Plumber coming to you in Warsaw and nearby: leaking tap, blocked drain, running toilet, washing machine and dishwasher connection, radiators. Exact price right away.',
    h1: 'Plumber in Warsaw, at your door',
    lead: 'A leaking tap, a slow drain, a toilet that keeps running — describe the problem and see the exact price straight away.',
    intro: [
      'A Maksikon plumber visits flats and houses across Warsaw and nearby towns. We fix leaks, clear drains, replace taps, traps and valves, connect washing machines and dishwashers, and fit basins and radiators.',
      `Travel within Warsaw is at most ${fee('en')}. If a part has to be fetched during the job, the trip costs ${trip('en')} and you pay for the part itself as per the receipt.`,
    ],
    tip: { t: 'Water pouring out?', d: 'Close the valve under the basin or the main water valve and switch off power where water may reach sockets. Then send a request marked urgent.' },
    jobs: [
      { t: 'Leaking tap', d: 'Replacing a kitchen or basin mixer.', code: 76 },
      { t: 'Blocked drain', code: 85 },
      { t: 'Toilet keeps running', code: 82 },
      { t: 'Small leak', code: 84 },
      { t: 'Connecting a washing machine or dishwasher', code: 80 },
      { t: 'Replacing a trap', code: 78 },
      { t: 'Replacing an angle valve', code: 81 },
      { t: 'Installing a radiator', code: 92 },
    ],
    faq: [
      { q: 'How much is a plumber call-out?', a: `Travel within Warsaw is ${fee('en')} and diagnosis is ${pr(90, 'en')}. Travel is added to the service price — never more than ${fee('en')}.` },
      { q: 'What should I do when water is leaking?', a: 'Close the nearest valve (under the basin, by the toilet) or the main water valve. Wipe up the water and do not use electrical appliances in the wet area. Mark the request as urgent.' },
      { q: 'Can you bring a new tap?', a: `We can buy a tap or parts on the way — the service costs ${pr(96, 'en')} plus parts. If you already have a tap, replacing it costs ${pr(76, 'en')}.` },
      { q: 'How much does clearing a drain cost?', a: `Clearing a drain costs ${pr(85, 'en')}. The price depends on where the blockage is and access to the pipe.` },
    ],
    chips: ['Leaking tap', 'Blocked drain', 'Toilet keeps running', 'Connect a washing machine', 'Replace a trap'],
    photo: 'hydraulik-rury',
    photoAlt: 'A plumber tightening a fitting under a sink',
    cats: ['hydraulik'],
    serviceType: 'Plumbing services',
  },
  'zlota-raczka': {
    metaTitle: 'Handyman in Warsaw — shelves, curtain rails, TV, doors | Maksikon',
    metaDesc: 'Handyman coming to you in Warsaw and nearby: shelves, curtain rails and TV mounting, hanging pictures, door adjustment, lock replacement, furniture assembly. Price right away.',
    h1: 'Handyman in Warsaw',
    lead: 'Hang a shelf, a curtain rail or a TV, adjust a door, assemble furniture — describe the job and see the exact price.',
    intro: [
      'A Maksikon handyman takes care of small jobs around the home: mounting, hanging, adjusting and fixing — the things not worth calling a specialist for. We cover all of Warsaw and nearby towns.',
      'It is best to collect several small jobs in one request — list them in the description and we will price them together with a single call-out.',
    ],
    jobs: [
      { t: 'Mounting a shelf', code: 97 },
      { t: 'Mounting a curtain rail', code: 98 },
      { t: 'TV on the wall', code: 101 },
      { t: 'Hanging pictures and mirrors', code: 99 },
      { t: 'Adjusting interior doors', code: 106 },
      { t: 'Replacing a lock or cylinder', code: 107 },
      { t: 'Assembling small furniture', code: 108 },
      { t: 'Small repairs by the hour', code: 94 },
    ],
    faq: [
      { q: 'How do you charge for small jobs?', a: `Some jobs have a fixed price (e.g. mounting a shelf ${pr(97, 'en')}); small repairs are charged by the hour — ${pr(94, 'en')}. Travel within Warsaw: ${fee('en')}.` },
      { q: 'Can I book several jobs at once?', a: 'Yes, and it pays off — list all jobs in one request. We price them together with one call-out.' },
      { q: 'Will you bring plugs and screws?', a: 'Yes, the handyman brings basic fixings. Larger items (curtain rail, TV bracket, shelves) should be ready, or ask us to buy them on the way.' },
    ],
    chips: ['Hang a shelf', 'Mount a curtain rail', 'Hang a TV', 'Adjust a door', 'Assemble furniture'],
    photo: 'raczka-mlotek',
    photoAlt: 'A handyman hammering a nail into a wall',
    cats: ['zlota-raczka'],
    serviceType: 'Handyman services',
  },
  remont: {
    metaTitle: 'Flat renovation in Warsaw — painting, skim coat, tiles, floors | Maksikon',
    metaDesc: 'Renovation work in Warsaw: painting walls and ceilings, skim coating, tiling, laminate flooring, skirting. Prices per m² from our price list, exact price right away.',
    h1: 'Renovation and finishing work',
    lead: 'Painting, skim coating, tiles, floor panels — give the area in the description and we will calculate the price from our price list.',
    intro: [
      'We do finishing work in flats and houses in Warsaw and nearby: painting walls and ceilings, priming, skim coating, tiling, laying floor panels and fitting skirting.',
      'Renovation work is priced per square or running metre. If you do not know the area, the form will ask one simple question. Larger jobs are quoted individually after a call.',
    ],
    tip: { t: 'How to estimate the area for painting?', d: 'A room with a 15 m² floor usually means about 50–55 m² of walls and ceiling.' },
    jobs: [
      { t: 'Painting walls and ceilings', code: 901 },
      { t: 'Skim coating', code: 903 },
      { t: 'Priming', code: 902 },
      { t: 'Tiling', code: 905 },
      { t: 'Laying floor panels', code: 907 },
      { t: 'Fitting skirting boards', code: 908 },
    ],
    faq: [
      { q: 'How do you price painting?', a: `Per square metre of walls and ceilings: ${pr(901, 'en')} for two coats. Priming is ${pr(902, 'en')} and skim coating ${pr(903, 'en')}.` },
      { q: 'How much do tiles and floor panels cost?', a: `Tiling: ${pr(905, 'en')}, grouting: ${pr(906, 'en')}, floor panels: ${pr(907, 'en')}, skirting: ${pr(908, 'en')}.` },
      { q: 'Who buys paint and materials?', a: 'Materials are not included in the labour price. You can buy them yourself or arrange it with us — we will advise how much you need.' },
    ],
    chips: ['Paint a room', 'Skim coat the living room', 'Lay floor panels', 'Tile the bathroom'],
    photo: 'malowanie-pokoj',
    photoAlt: 'Painting a wall with a roller in a flat under renovation',
    cats: ['malowanie', 'plytki-panele'],
    serviceType: 'Renovation and finishing work',
  },
  malowanie: {
    metaTitle: 'Painting flats in Warsaw — price per m² | Maksikon',
    metaDesc: 'Painting walls and ceilings in Warsaw and nearby: price per m² from our price list, priming, skim coating, door painting. Enter the area and see the price right away.',
    h1: 'Painting flats in Warsaw',
    lead: 'A room, a hallway or a whole flat — give the area and see the painting price straight away.',
    intro: [
      'We paint walls and ceilings in flats and houses in Warsaw and nearby. Before painting we prime and, if needed, even out the walls with a skim coat.',
      'The price is per square metre of walls and ceiling. If you do not know it, give the floor area — the form will help estimate it.',
    ],
    tip: { t: 'How to estimate the area?', d: 'A room with a 15 m² floor usually means about 50–55 m² of walls and ceiling.' },
    jobs: [
      { t: 'Painting walls and ceilings (2 coats)', code: 901 },
      { t: 'Priming walls', code: 902 },
      { t: 'Filling and skim coating', code: 903 },
      { t: 'Painting doors', code: 904 },
    ],
    faq: [
      { q: 'How much is painting per m²?', a: `Painting walls and ceilings in two coats costs ${pr(901, 'en')}. Priming: ${pr(902, 'en')}.` },
      { q: 'Do I need to move the furniture out?', a: 'Not always. We move furniture to the middle and cover it with foil. Mention it in the description if the room is heavily furnished.' },
      { q: 'Who buys the paint?', a: 'Paint is not included in the labour price. You can buy it yourself or arrange it with us — we will advise how much you need.' },
    ],
    chips: ['Paint a room', 'Paint the hallway', 'Paint the ceiling', 'Skim coat and paint'],
    photo: 'malowanie-malarz',
    photoAlt: 'A painter rolling paint on a wall',
    cats: ['malowanie'],
    serviceType: 'Painting',
  },
})

const RU = (): Record<Landing, LandingContent> => ({
  elektryk: {
    metaTitle: 'Электрик в Варшаве — аварии, розетки, светильники | Maksikon',
    metaDesc: 'Электрик с выездом по Варшаве и пригородам: нет света, выбивает автомат, розетки, светильники, щитки, подключение плиты. Примерная цена сразу.',
    h1: 'Электрик в Варшаве с выездом',
    lead: 'Нет света, выбивает автомат, нужна розетка или люстра — опишите проблему и сразу увидите точную цену.',
    intro: [
      'Электрик Maksikon выезжает в квартиры, дома, офисы и помещения по всей Варшаве и пригородам. Устраняем аварии и делаем мелкий монтаж — от замены розетки до модернизации щитка и линии под зарядку электромобиля.',
      `Цену услуги берём прямо из нашего прайса и показываем сразу. Она включает до ${TERMS.included_min} минут работы; выезд по Варшаве — не больше ${fee('ru')}.`,
    ],
    tip: { t: 'Искрит розетка или пахнет гарью?', d: 'Отключите питание в щитке, не трогайте розетку и отметьте в описании, что это срочно.' },
    jobs: [
      { t: 'Нет света в квартире', d: 'Ищем причину: автомат, УЗО, повреждённый провод.', code: 2 },
      { t: 'Выбивает автомат или УЗО', d: 'Находим неисправность и устраняем замыкание.', code: 1 },
      { t: 'Замена или установка розетки', code: 25 },
      { t: 'Монтаж потолочного светильника', code: 39 },
      { t: 'Подключение индукционной плиты', code: 53 },
      { t: 'Замена старого щитка с пробками', code: 21 },
      { t: 'Установка УЗО', code: 15 },
      { t: 'Монтаж зарядной станции (wallbox)', code: 74 },
    ],
    faq: [
      { q: 'Сколько стоит вызов электрика?', a: `Выезд по Варшаве — ${fee('ru')}, диагностика неисправности — ${pr(1, 'ru')}. Выезд добавляется к цене услуги — не больше ${fee('ru')}.` },
      { q: 'Что делать, если нет света?', a: 'Проверьте, есть ли свет у соседей. Если нет — это обычно авария сети, о ней нужно сообщить поставщику энергии. Если только у вас — загляните в щиток: не опущен ли автомат или УЗО. Если после включения снова выбивает, не пробуйте много раз — отправьте заявку.' },
      { q: 'Выезжаете на срочные аварии?', a: `Да — отметьте в описании, что это срочно. Помощь днём стоит ${pr(4, 'ru')}, срочная авария ночью, в выходные или в нерабочее время — ${pr(5, 'ru')}.` },
      { q: 'Замените старый щиток?', a: `Да. Замена старого щитка в квартире стоит ${pr(21, 'ru')} (работа). При большом объёме предлагаем выезд с оценкой — ${pr(11, 'ru')}.` },
    ],
    chips: ['Нет света', 'Выбивает автомат', 'Заменить розетку', 'Повесить люстру', 'Подключить индукционную плиту'],
    photo: 'elektryk-lampa',
    photoAlt: 'Электрик монтирует потолочный светильник',
    cats: ['awarie-elektryczne', 'gniazdka-wlaczniki', 'oswietlenie', 'rozdzielnice', 'podlaczenia-agd'],
    serviceType: 'Услуги электрика',
  },
  hydraulik: {
    metaTitle: 'Сантехник в Варшаве — протечки, засоры, смесители | Maksikon',
    metaDesc: 'Сантехник с выездом по Варшаве и пригородам: течёт смеситель, засор, бачок, подключение стиральной и посудомоечной машины, радиаторы. Примерная цена сразу.',
    h1: 'Сантехник в Варшаве с выездом',
    lead: 'Течёт кран, не уходит вода, бачок постоянно набирает — опишите проблему и сразу увидите точную цену.',
    intro: [
      'Сантехник Maksikon выезжает в квартиры и дома по всей Варшаве и пригородам. Устраняем протечки, прочищаем засоры, меняем смесители, сифоны и краны, подключаем стиральные и посудомоечные машины, устанавливаем раковины и радиаторы.',
      `Выезд по Варшаве — не больше ${fee('ru')}. Если во время работы нужно съездить за деталью, поездка стоит ${trip('ru')}, а саму деталь вы оплачиваете по чеку.`,
    ],
    tip: { t: 'Льётся вода?', d: 'Перекройте кран под раковиной или главный кран в квартире и отключите электричество там, где вода может попасть в розетки. Затем отправьте заявку с пометкой «срочно».' },
    jobs: [
      { t: 'Течёт смеситель', d: 'Замена смесителя на кухне или в ванной.', code: 76 },
      { t: 'Засор', code: 85 },
      { t: 'Бачок постоянно течёт', code: 82 },
      { t: 'Небольшая протечка', code: 84 },
      { t: 'Подключение стиральной или посудомоечной машины', code: 80 },
      { t: 'Замена сифона', code: 78 },
      { t: 'Замена углового крана', code: 81 },
      { t: 'Установка радиатора', code: 92 },
    ],
    faq: [
      { q: 'Сколько стоит вызов сантехника?', a: `Выезд по Варшаве — ${fee('ru')}, диагностика — ${pr(90, 'ru')}. Выезд добавляется к цене услуги — не больше ${fee('ru')}.` },
      { q: 'Что делать, если течёт вода?', a: 'Перекройте ближайший кран (под раковиной, у бачка) или главный кран в квартире. Вытрите воду и не включайте электроприборы в мокром месте. Отметьте заявку как срочную.' },
      { q: 'Привезёте новый смеситель?', a: `Можем купить смеситель или детали по дороге — услуга ${pr(96, 'ru')} плюс стоимость деталей. Если смеситель уже есть, замена стоит ${pr(76, 'ru')}.` },
      { q: 'Сколько стоит прочистка засора?', a: `Прочистка стоит ${pr(85, 'ru')}. Цена зависит от места засора и доступа к трубе.` },
    ],
    chips: ['Течёт кран', 'Засор', 'Бачок течёт', 'Подключить стиральную машину', 'Заменить сифон'],
    photo: 'hydraulik-rury',
    photoAlt: 'Сантехник затягивает соединение под мойкой',
    cats: ['hydraulik'],
    serviceType: 'Услуги сантехника',
  },
  'zlota-raczka': {
    metaTitle: 'Мастер на час в Варшаве — полки, карнизы, ТВ, двери | Maksikon',
    metaDesc: 'Мастер на час с выездом по Варшаве и пригородам: полки, карнизы, телевизор на стену, картины, регулировка дверей, замена замка, сборка мебели. Цена сразу.',
    h1: 'Мастер на час в Варшаве',
    lead: 'Повесить полку, карниз или телевизор, отрегулировать дверь, собрать мебель — опишите задачу и увидите точную цену.',
    intro: [
      'Мастер на час Maksikon — это специалист для мелких работ по дому: монтаж, навеска, регулировка и мелкий ремонт. Выезжаем по всей Варшаве и пригородам.',
      'Выгоднее собрать несколько мелких задач в одну заявку — перечислите их в описании, и мы посчитаем всё вместе с одним выездом.',
    ],
    jobs: [
      { t: 'Монтаж полки', code: 97 },
      { t: 'Монтаж карниза', code: 98 },
      { t: 'Телевизор на стену', code: 101 },
      { t: 'Повесить картины и зеркала', code: 99 },
      { t: 'Регулировка межкомнатных дверей', code: 106 },
      { t: 'Замена замка или личинки', code: 107 },
      { t: 'Сборка небольшой мебели', code: 108 },
      { t: 'Мелкий ремонт с почасовой оплатой', code: 94 },
    ],
    faq: [
      { q: 'Как оплачиваются мелкие работы?', a: `На часть работ есть фиксированная цена (например, монтаж полки ${pr(97, 'ru')}), мелкий ремонт оплачивается почасово — ${pr(94, 'ru')}. Выезд по Варшаве: ${fee('ru')}.` },
      { q: 'Можно заказать сразу несколько работ?', a: 'Да, и это выгодно — перечислите всё в одной заявке. Посчитаем вместе, с одним выездом.' },
      { q: 'Привезёте дюбели и шурупы?', a: 'Да, базовый крепёж у мастера с собой. Крупные элементы (карниз, кронштейн для ТВ, полки) подготовьте заранее или попросите купить по дороге.' },
    ],
    chips: ['Повесить полку', 'Установить карниз', 'Повесить телевизор', 'Отрегулировать дверь', 'Собрать мебель'],
    photo: 'raczka-mlotek',
    photoAlt: 'Мастер забивает гвоздь в стену',
    cats: ['zlota-raczka'],
    serviceType: 'Мастер на час',
  },
  remont: {
    metaTitle: 'Ремонт квартиры в Варшаве — покраска, шпаклёвка, плитка, ламинат | Maksikon',
    metaDesc: 'Ремонтные работы в Варшаве: покраска стен и потолков, шпаклёвка, укладка плитки и ламината, плинтусы. Цены за м² из прайса, точная цена сразу.',
    h1: 'Ремонт и отделка квартиры',
    lead: 'Покраска, шпаклёвка, плитка, ламинат — укажите площадь в описании, и мы посчитаем цену по прайсу.',
    intro: [
      'Выполняем отделочные работы в квартирах и домах в Варшаве и пригородах: покраска стен и потолков, грунтовка, шпаклёвка, укладка плитки и ламината, монтаж плинтусов.',
      'Ремонтные работы считаем за квадратный или погонный метр. Если вы не знаете площадь, форма задаст один простой вопрос. Большой объём оценим индивидуально после разговора.',
    ],
    tip: { t: 'Как посчитать площадь для покраски?', d: 'Комната с полом 15 м² — это обычно около 50–55 м² стен и потолка.' },
    jobs: [
      { t: 'Покраска стен и потолков', code: 901 },
      { t: 'Шпаклёвка стен', code: 903 },
      { t: 'Грунтовка', code: 902 },
      { t: 'Укладка плитки', code: 905 },
      { t: 'Укладка ламината', code: 907 },
      { t: 'Монтаж плинтусов', code: 908 },
    ],
    faq: [
      { q: 'Как считается покраска?', a: `За квадратный метр стен и потолков: ${pr(901, 'ru')} за два слоя. Грунтовка — ${pr(902, 'ru')}, шпаклёвка — ${pr(903, 'ru')}.` },
      { q: 'Сколько стоит плитка и ламинат?', a: `Плитка: ${pr(905, 'ru')}, затирка швов: ${pr(906, 'ru')}, ламинат: ${pr(907, 'ru')}, плинтусы: ${pr(908, 'ru')}.` },
      { q: 'Кто покупает краску и материалы?', a: 'Материалы не входят в стоимость работы. Можете купить их сами или договориться с нами — подскажем, сколько нужно.' },
    ],
    chips: ['Покрасить комнату', 'Шпаклёвка в гостиной', 'Уложить ламинат', 'Плитка в ванной'],
    photo: 'malowanie-pokoj',
    photoAlt: 'Покраска стены валиком в квартире на ремонте',
    cats: ['malowanie', 'plytki-panele'],
    serviceType: 'Ремонтные и отделочные работы',
  },
  malowanie: {
    metaTitle: 'Покраска квартир в Варшаве — цена за м² | Maksikon',
    metaDesc: 'Покраска стен и потолков в Варшаве и пригородах: цена за м² из прайса, грунтовка, шпаклёвка, покраска дверей. Укажите площадь и сразу увидите цену.',
    h1: 'Покраска квартир в Варшаве',
    lead: 'Комната, прихожая или вся квартира — укажите площадь и сразу увидите стоимость покраски.',
    intro: [
      'Красим стены и потолки в квартирах и домах в Варшаве и пригородах. Перед покраской грунтуем и при необходимости выравниваем стены шпаклёвкой.',
      'Цена — за квадратный метр стен и потолка. Если не знаете площадь, укажите площадь пола — форма поможет её оценить.',
    ],
    tip: { t: 'Как посчитать площадь?', d: 'Комната с полом 15 м² — это обычно около 50–55 м² стен и потолка.' },
    jobs: [
      { t: 'Покраска стен и потолков (2 слоя)', code: 901 },
      { t: 'Грунтовка стен', code: 902 },
      { t: 'Шпаклёвка', code: 903 },
      { t: 'Покраска дверей', code: 904 },
    ],
    faq: [
      { q: 'Сколько стоит покраска за м²?', a: `Покраска стен и потолков в два слоя — ${pr(901, 'ru')}. Грунтовка — ${pr(902, 'ru')}.` },
      { q: 'Нужно ли выносить мебель?', a: 'Не всегда. Мебель сдвигаем в центр и закрываем плёнкой. Напишите в описании, если комната сильно заставлена.' },
      { q: 'Кто покупает краску?', a: 'Краска не входит в стоимость работы. Можете купить её сами или договориться с нами — подскажем, сколько нужно.' },
    ],
    chips: ['Покрасить комнату', 'Покрасить прихожую', 'Покрасить потолок', 'Шпаклёвка и покраска'],
    photo: 'malowanie-malarz',
    photoAlt: 'Маляр красит стену валиком',
    cats: ['malowanie'],
    serviceType: 'Покраска квартир',
  },
})

export const landingContent = (l: Locale): Record<Landing, LandingContent> => (l === 'en' ? EN() : l === 'ru' ? RU() : PL())
