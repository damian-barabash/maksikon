import type { AreaTrade } from '../lib/paths'
import type { Job } from './landings'
import { pr } from './landings'
import type { QA } from './faq'

/** Housing stock — drives which typical jobs and questions a local page shows. */
type Tag = 'plyta' | 'kamienica' | 'nowe' | 'domy' | 'biura'
export type AreaInfo = {
  loc: string // "na Mokotowie"
  to: string // "na Mokotów"
  from?: string // "z Mokotowa"
  intro: string
  tags: Tag[]
  near: string[]
}

export const AREAS: Record<string, AreaInfo> = {
  // ── Warszawa ──
  bemowo: { loc: 'na Bemowie', to: 'na Bemowo', intro: 'Bemowo to przede wszystkim osiedla bloków z lat 70. i 80. na Jelonkach i Górcach, kameralne Boernerowo z domami jednorodzinnymi oraz nowe budynki przy Forcie Bema i ulicy Powstańców Śląskich.', tags: ['plyta', 'nowe', 'domy'], near: ['wola', 'bielany', 'wlochy', 'ursus', 'ozarow-mazowiecki'] },
  bialoleka: { loc: 'na Białołęce', to: 'na Białołękę', intro: 'Białołęka to jedna z najszybciej rosnących dzielnic Warszawy: nowe osiedla na Tarchominie, Nowodworach i Zielonej Białołęce, a obok domy jednorodzinne w Choszczówce i Białołęce Dworskiej.', tags: ['nowe', 'domy'], near: ['targowek', 'praga-polnoc', 'bielany', 'jablonna', 'marki', 'legionowo'] },
  bielany: { loc: 'na Bielanach', to: 'na Bielany', intro: 'Bielany łączą bloki z lat 60.–80. na Wrzecionie, Chomiczówce i Piaskach, przedwojenną zabudowę Starych Bielan oraz nowe budynki na Młocinach.', tags: ['plyta', 'kamienica', 'nowe'], near: ['zoliborz', 'bemowo', 'bialoleka', 'lomianki'] },
  mokotow: { loc: 'na Mokotowie', to: 'na Mokotów', intro: 'Mokotów to bardzo różna zabudowa: przedwojenne kamienice i wille Starego Mokotowa, bloki na Stegnach, Sadybie i Służewie oraz nowe apartamentowce i biurowce na Służewcu.', tags: ['kamienica', 'plyta', 'nowe', 'biura'], near: ['srodmiescie', 'ochota', 'ursynow', 'wilanow', 'wlochy'] },
  ochota: { loc: 'na Ochocie', to: 'na Ochotę', intro: 'Ochota to kamienice i powojenne budynki wokół Grójeckiej i placu Narutowicza, Kolonia Lubeckiego oraz bloki na Rakowcu i Szczęśliwicach.', tags: ['kamienica', 'plyta'], near: ['srodmiescie', 'wola', 'mokotow', 'wlochy'] },
  'praga-poludnie': { loc: 'na Pradze-Południe', to: 'na Pragę-Południe', intro: 'Praga-Południe to wille i niskie kamienice Saskiej Kępy, bloki z wielkiej płyty na Grochowie i Gocławiu oraz nowe osiedla wzdłuż Ostrobramskiej i Grochowskiej.', tags: ['plyta', 'kamienica', 'nowe'], near: ['praga-polnoc', 'wawer', 'rembertow', 'targowek', 'srodmiescie'] },
  'praga-polnoc': { loc: 'na Pradze-Północ', to: 'na Pragę-Północ', intro: 'Praga-Północ to przede wszystkim stare kamienice — często z wiekową instalacją elektryczną i wodną — oraz nowe budynki powstające w miejscu dawnych fabryk, m.in. przy Porcie Praskim.', tags: ['kamienica', 'nowe'], near: ['targowek', 'praga-poludnie', 'srodmiescie', 'bialoleka'] },
  rembertow: { loc: 'w Rembertowie', to: 'do Rembertowa', intro: 'Rembertów to spokojna dzielnica z przewagą domów jednorodzinnych i niewielkich bloków, położona wśród lasów na wschodzie miasta.', tags: ['domy', 'plyta'], near: ['wesola', 'wawer', 'praga-poludnie', 'sulejowek'] },
  srodmiescie: { loc: 'w Śródmieściu', to: 'do Śródmieścia', intro: 'Śródmieście to kamienice, powojenna zabudowa MDM i Muranowa, biura i lokale usługowe. Częste tematy: stare instalacje, wysokie sufity i płatne parkowanie.', tags: ['kamienica', 'biura', 'plyta'], near: ['wola', 'ochota', 'mokotow', 'zoliborz', 'praga-polnoc'] },
  targowek: { loc: 'na Targówku', to: 'na Targówek', intro: 'Targówek to duże osiedla bloków na Bródnie i Targówku Mieszkaniowym oraz domy jednorodzinne na Zaciszu i Elsnerowie.', tags: ['plyta', 'domy'], near: ['bialoleka', 'praga-polnoc', 'praga-poludnie', 'zabki', 'marki'] },
  ursus: { loc: 'na Ursusie', to: 'na Ursus', intro: 'Ursus to bloki z lat 70. i 80. na Niedźwiadku i Skoroszach oraz duże nowe osiedla powstające na terenach dawnych zakładów.', tags: ['plyta', 'nowe'], near: ['wlochy', 'bemowo', 'piastow', 'michalowice'] },
  ursynow: { loc: 'na Ursynowie', to: 'na Ursynów', intro: 'Ursynów to duże osiedla z wielkiej płyty z lat 70. i 80. — Natolin, Kabaty, Stokłosy, Imielin — oraz domy jednorodzinne na Pyrach i w Dąbrówce.', tags: ['plyta', 'domy', 'nowe'], near: ['mokotow', 'wilanow', 'piaseczno', 'lesznowola'] },
  wawer: { loc: 'w Wawrze', to: 'do Wawra', intro: 'Wawer to dzielnica domów jednorodzinnych wśród lasów: Anin, Falenica, Marysin Wawerski, Międzylesie i Radość.', tags: ['domy'], near: ['praga-poludnie', 'wesola', 'rembertow', 'jozefow'] },
  wesola: { loc: 'w Wesołej', to: 'do Wesołej', intro: 'Wesoła to domy jednorodzinne w Starej Miłosnej, Zielonej i Groszówce oraz coraz więcej nowych osiedli szeregowców.', tags: ['domy', 'nowe'], near: ['rembertow', 'wawer', 'sulejowek'] },
  wilanow: { loc: 'w Wilanowie', to: 'do Wilanowa', intro: 'Wilanów to w dużej części nowe budownictwo Miasteczka Wilanów oraz domy jednorodzinne i rezydencje w Powsinie i bliżej Konstancina.', tags: ['nowe', 'domy'], near: ['mokotow', 'ursynow', 'konstancin-jeziorna', 'piaseczno'] },
  wlochy: { loc: 'we Włochach', to: 'do Włoch', intro: 'Włochy to domy jednorodzinne w Starych Włochach i na Okęciu, bloki przy alei Krakowskiej oraz nowe osiedla i biura na Salomei i Rakowie.', tags: ['domy', 'plyta', 'nowe'], near: ['ochota', 'ursus', 'bemowo', 'mokotow', 'raszyn', 'michalowice'] },
  wola: { loc: 'na Woli', to: 'na Wolę', intro: 'Wola to mieszanka powojennych bloków i kamienic na Kole i Młynowie z wieżowcami i nowymi apartamentowcami wokół ronda Daszyńskiego.', tags: ['plyta', 'nowe', 'biura'], near: ['srodmiescie', 'ochota', 'bemowo', 'zoliborz'] },
  zoliborz: { loc: 'na Żoliborzu', to: 'na Żoliborz', intro: 'Żoliborz to przedwojenne wille i kamienice Starego Żoliborza, spółdzielcze osiedla WSM oraz nowe budynki na Żoliborzu Artystycznym.', tags: ['kamienica', 'plyta', 'nowe'], near: ['bielany', 'srodmiescie', 'wola', 'bemowo'] },
  // ── okolice ──
  piaseczno: { loc: 'w Piasecznie', to: 'do Piaseczna', intro: 'Piaseczno to miasto na południe od Warszawy z osiedlami bloków, wieloma nowymi inwestycjami i domami jednorodzinnymi w okolicznych miejscowościach.', tags: ['nowe', 'domy', 'plyta'], near: ['ursynow', 'lesznowola', 'konstancin-jeziorna', 'wilanow'] },
  pruszkow: { loc: 'w Pruszkowie', to: 'do Pruszkowa', intro: 'Pruszków to bloki z lat 70. i 80., kamienice w centrum i nowe osiedla na obrzeżach miasta.', tags: ['plyta', 'nowe', 'kamienica'], near: ['piastow', 'michalowice', 'raszyn', 'ursus'] },
  marki: { loc: 'w Markach', to: 'do Marek', intro: 'Marki to głównie domy jednorodzinne i nowe osiedla tuż za granicą Targówka i Białołęki.', tags: ['domy', 'nowe'], near: ['zabki', 'kobylka', 'bialoleka', 'targowek'] },
  zabki: { loc: 'w Ząbkach', to: 'do Ząbek', intro: 'Ząbki szybko rosną: nowe osiedla bloków i szeregowców powstają obok starszej zabudowy jednorodzinnej.', tags: ['nowe', 'domy'], near: ['marki', 'targowek', 'kobylka', 'rembertow'] },
  lomianki: { loc: 'w Łomiankach', to: 'do Łomianek', intro: 'Łomianki to domy jednorodzinne i niewielkie osiedla tuż za północno-zachodnią granicą Warszawy, przy Bielanach.', tags: ['domy', 'nowe'], near: ['bielany', 'bemowo'] },
  jozefow: { loc: 'w Józefowie', to: 'do Józefowa', intro: 'Józefów to miasto domów jednorodzinnych w sosnowych lasach, z zachowanymi drewnianymi willami w stylu świdermajer.', tags: ['domy'], near: ['wawer', 'otwock'] },
  'konstancin-jeziorna': { loc: 'w Konstancinie-Jeziornie', to: 'do Konstancina-Jeziorny', intro: 'Konstancin-Jeziorna to uzdrowisko z willami i domami jednorodzinnymi oraz nowymi osiedlami w Jeziornie.', tags: ['domy', 'nowe'], near: ['wilanow', 'piaseczno'] },
  legionowo: { loc: 'w Legionowie', to: 'do Legionowa', intro: 'Legionowo to bloki w centrum miasta i domy jednorodzinne na obrzeżach, z dobrym dojazdem od strony Białołęki.', tags: ['plyta', 'domy'], near: ['jablonna', 'bialoleka'] },
  otwock: { loc: 'w Otwocku', to: 'do Otwocka', intro: 'Otwock to domy jednorodzinne i wille wśród lasów oraz osiedla bloków w centrum miasta.', tags: ['domy', 'plyta'], near: ['jozefow', 'wawer'] },
  kobylka: { loc: 'w Kobyłce', to: 'do Kobyłki', intro: 'Kobyłka to przede wszystkim domy jednorodzinne i nowe osiedla szeregowców między Markami a Wołominem.', tags: ['domy', 'nowe'], near: ['marki', 'wolomin', 'zabki'] },
  raszyn: { loc: 'w Raszynie', to: 'do Raszyna', intro: 'Gmina Raszyn — m.in. Raszyn, Jaworowa i Falenty — to domy jednorodzinne i nowe osiedla tuż przy południowo-zachodniej granicy Warszawy.', tags: ['domy', 'nowe'], near: ['wlochy', 'michalowice', 'pruszkow', 'lesznowola'] },
  michalowice: { loc: 'w Michałowicach', to: 'do Michałowic', intro: 'Gmina Michałowice — m.in. Michałowice, Komorów i Opacz-Kolonia — to głównie domy jednorodzinne w zielonej okolicy przy Ursusie i Włochach.', tags: ['domy'], near: ['pruszkow', 'raszyn', 'ursus', 'wlochy'] },
  'ozarow-mazowiecki': { loc: 'w Ożarowie Mazowieckim', to: 'do Ożarowa Mazowieckiego', intro: 'Ożarów Mazowiecki to osiedla i domy jednorodzinne przy zachodniej granicy Warszawy, za Bemowem.', tags: ['domy', 'nowe'], near: ['bemowo', 'ursus', 'piastow'] },
  sulejowek: { loc: 'w Sulejówku', to: 'do Sulejówka', intro: 'Sulejówek to miasto-ogród — domy jednorodzinne wśród zieleni na wschód od Wesołej.', tags: ['domy'], near: ['wesola', 'rembertow'] },
  piastow: { loc: 'w Piastowie', to: 'do Piastowa', intro: 'Piastów to małe miasto między Ursusem a Pruszkowem, z blokami i domami jednorodzinnymi.', tags: ['plyta', 'domy'], near: ['ursus', 'pruszkow', 'ozarow-mazowiecki'] },
  lesznowola: { loc: 'w Lesznowoli', to: 'do Lesznowoli', intro: 'Gmina Lesznowola — m.in. Mysiadło, Nowa Iwiczna i Magdalenka — to nowe osiedla i domy jednorodzinne na południe od Ursynowa.', tags: ['nowe', 'domy'], near: ['ursynow', 'piaseczno', 'raszyn'] },
  jablonna: { loc: 'w Jabłonnie', to: 'do Jabłonny', intro: 'Gmina Jabłonna to domy jednorodzinne i nowe osiedla między Białołęką a Legionowem.', tags: ['domy', 'nowe'], near: ['bialoleka', 'legionowo'] },
  wolomin: { loc: 'w Wołominie', to: 'do Wołomina', intro: 'Wołomin to bloki w centrum miasta i domy jednorodzinne na obrzeżach, na północny wschód od Warszawy.', tags: ['plyta', 'domy'], near: ['kobylka', 'marki'] },
}

/** Fallback for an area added in the DB that has no hand-written text yet. */
export const areaInfo = (slug: string, name: string): AreaInfo => AREAS[slug] ?? { loc: `— ${name}`, to: `— ${name}`, intro: `${name} jest w naszym obszarze dojazdu.`, tags: ['plyta', 'domy'], near: [] }

// ───────── typical jobs by housing stock (PL) ─────────
const JOBS: Record<AreaTrade, Partial<Record<Tag | 'always', Job[]>>> = {
  elektryk: {
    plyta: [
      { t: 'Wymiana starej tablicy bezpiecznikowej', d: 'W blokach z lat 70. i 80. wciąż spotyka się stare bezpieczniki i brak wyłącznika różnicowoprądowego.', code: 21 },
      { t: 'Montaż wyłącznika różnicowoprądowego', d: 'Chroni domowników przed porażeniem — w starszych mieszkaniach często go brakuje.', code: 15 },
      { t: 'Wymiana instalacji przy remoncie', d: 'Aluminiowe przewody z czasów budowy osiedla warto wymienić przy generalnym remoncie.', code: 71 },
    ],
    kamienica: [
      { t: 'Diagnostyka i naprawa starej instalacji', d: 'W kamienicach instalacja bywa wiekowa i wielokrotnie przerabiana — zaczynamy od diagnostyki.', code: 7 },
      { t: 'Montaż żyrandola przy wysokim suficie', d: 'Przy wysokich sufitach napisz w opisie, jaka jest wysokość — zabierzemy odpowiednią drabinę.', code: 40 },
      { t: 'Usuwanie zwarcia', code: 6 },
    ],
    nowe: [
      { t: 'Lampy po odbiorze mieszkania', d: 'W nowych mieszkaniach z sufitu wystają same przewody — montujemy plafony, kinkiety i taśmy LED.', code: 39 },
      { t: 'Podłączenie płyty i piekarnika', code: 53 },
      { t: 'Dodatkowe gniazdka i punkty', code: 36 },
    ],
    domy: [
      { t: 'Gniazdo zewnętrzne i oświetlenie ogrodu', code: 35 },
      { t: 'Montaż wallboxa do auta elektrycznego', code: 74 },
      { t: 'Ochrona przeciwprzepięciowa', d: 'W domach ogranicznik przepięć chroni sprzęt przy burzach i skokach napięcia.', code: 16 },
    ],
    biura: [
      { t: 'Gniazda internetowe RJ45', code: 31 },
      { t: 'Naprawa migającego oświetlenia LED', code: 47 },
    ],
    always: [
      { t: 'Brak prądu w mieszkaniu', code: 2 },
      { t: 'Wymiana gniazdka', code: 25 },
    ],
  },
  hydraulik: {
    plyta: [
      { t: 'Wymiana zaworów kątowych', d: 'Stare zawory w blokach często się zapiekają albo przeciekają przy zakręcaniu.', code: 81 },
      { t: 'Udrażnianie odpływu', d: 'W starszych pionach kanalizacyjnych zatory zdarzają się częściej.', code: 85 },
      { t: 'Wymiana baterii wannowej', code: 77 },
    ],
    kamienica: [
      { t: 'Usunięcie przecieku', d: 'W kamienicach rury bywają stare i łatane — szybka reakcja ogranicza szkody u sąsiadów.', code: 84 },
      { t: 'Diagnoza usterki hydraulicznej', code: 90 },
      { t: 'Wymiana syfonu', code: 78 },
    ],
    nowe: [
      { t: 'Podłączenie pralki i zmywarki', d: 'Typowe zlecenie po przeprowadzce do nowego mieszkania.', code: 80 },
      { t: 'Montaż umywalki', code: 91 },
      { t: 'Wymiana silikonu w łazience', code: 87 },
    ],
    domy: [
      { t: 'Nowy punkt wod-kan', d: 'Np. w pralni, garażu albo pod kran ogrodowy.', code: 93 },
      { t: 'Montaż grzejnika', code: 92 },
      { t: 'Naprawa spłuczki', code: 82 },
    ],
    biura: [{ t: 'Naprawa spłuczki', code: 82 }],
    always: [
      { t: 'Cieknąca bateria', code: 76 },
      { t: 'Zatkany odpływ', code: 85 },
    ],
  },
  'zlota-raczka': {
    plyta: [
      { t: 'Półki i szafki na betonowej ścianie', d: 'Ściany z wielkiej płyty to twardy beton — potrzebna udarowa wiertarka i dobre kołki.', code: 103 },
      { t: 'Regulacja drzwi', code: 106 },
      { t: 'Wymiana zamka lub wkładki', code: 107 },
    ],
    kamienica: [
      { t: 'Karnisze przy wysokich oknach', code: 98 },
      { t: 'Wieszanie obrazów i luster', d: 'Ściany w kamienicach bywają z cegły albo z tynkiem na trzcinie — dobieramy mocowanie do ściany.', code: 99 },
      { t: 'Wymiana klamki', code: 105 },
    ],
    nowe: [
      { t: 'Telewizor na ścianie', code: 101 },
      { t: 'Składanie mebli po przeprowadzce', code: 108 },
      { t: 'Ukrycie przewodów TV w ścianie', code: 102 },
    ],
    domy: [
      { t: 'Drobne naprawy na godziny', code: 94 },
      { t: 'Montaż uchwytów i wieszaków', code: 104 },
      { t: 'Czyszczenie filtrów wentylacji', code: 109 },
    ],
    biura: [{ t: 'Montaż uchwytów i wieszaków', code: 104 }],
    always: [
      { t: 'Montaż karnisza', code: 98 },
      { t: 'Montaż półki', code: 97 },
    ],
  },
}

export function areaJobs(trade: AreaTrade, a: AreaInfo, max = 6): Job[] {
  const seen = new Set<number>()
  const out: Job[] = []
  for (const k of [...a.tags, 'always' as const]) for (const j of JOBS[trade][k] ?? []) if (!seen.has(j.code) && out.length < max) { seen.add(j.code); out.push(j) }
  return out
}

const TRADE_WORD: Record<AreaTrade, { nom: string; gen: string }> = {
  elektryk: { nom: 'Elektryk', gen: 'elektryka' },
  hydraulik: { nom: 'Hydraulik', gen: 'hydraulika' },
  'zlota-raczka': { nom: 'Złota rączka', gen: 'złotej rączki' },
}
export const tradeWord = TRADE_WORD

/** Local FAQ — combines the area, its housing stock and the trade (all prices from the DB). */
export function areaFaq(trade: AreaTrade, name: string, a: AreaInfo, isWarsaw: boolean, feeText: string): QA[] {
  const w = TRADE_WORD[trade]
  const q: QA[] = [
    {
      q: `Czy ${w.nom.toLowerCase()} dojedzie ${a.to}?`,
      a: isWarsaw
        ? `Tak, ${name} to jedna z dzielnic, do których dojeżdżamy na co dzień. Dojazd w Warszawie kosztuje ${feeText} i jest już wliczony w szacunkową cenę z formularza.`
        : `Tak, ${name} jest w naszym obszarze dojazdu. Koszt dojazdu poza Warszawę potwierdzimy przez telefon, zanim fachowiec wyjedzie.`,
    },
    { q: `Jak szybko przyjedzie ${w.gen === 'złotej rączki' ? 'złota rączka' : w.gen.replace(/a$/, '')}?`, a: 'Termin ustalamy podczas rozmowy — zależy od dostępności fachowców w okolicy. W formularzu możesz wybrać dogodne okno przyjazdu, a pilne awarie zaznacz w opisie.' },
  ]
  const main = a.tags[0]
  if (trade === 'elektryk') {
    if (main === 'plyta') q.push({ q: 'Czy warto wymienić starą instalację w bloku?', a: `Jeśli w mieszkaniu są jeszcze przewody aluminiowe i stare bezpieczniki, warto to zrobić przy remoncie. Wymiana instalacji w mieszkaniu to ${pr(71, 'pl')} (robocizna, kompleksowo), a sam wyłącznik różnicowoprądowy — ${pr(15, 'pl')}.` })
    else if (main === 'kamienica') q.push({ q: 'Często wybija bezpiecznik w starym budynku — co robić?', a: `To może być przeciążony obwód albo uszkodzona izolacja. Nie wymieniaj bezpiecznika na mocniejszy. Diagnostyka awarii kosztuje ${pr(1, 'pl')}, usunięcie zwarcia — ${pr(6, 'pl')}.` })
    else if (main === 'domy') q.push({ q: 'Czy zamontujecie ładowarkę do auta elektrycznego?', a: `Tak. Montaż i podłączenie wallboxa (urządzenie klienta) kosztuje ${pr(74, 'pl')}. Zaczynamy od audytu instalacji — ${pr(73, 'pl')}.` })
    else q.push({ q: 'Ile kosztuje montaż lampy w nowym mieszkaniu?', a: `Montaż lampy sufitowej lub plafonu kosztuje ${pr(39, 'pl')}, kinkietu — ${pr(41, 'pl')}, a żyrandola — ${pr(40, 'pl')}.` })
  } else if (trade === 'hydraulik') {
    if (main === 'plyta' || main === 'kamienica') q.push({ q: 'Ciek u sąsiada z dołu — co robić?', a: `Zakręć zawór przy urządzeniu, które cieknie, albo główny zawór w mieszkaniu i zgłoś to administracji budynku. Usunięcie drobnego przecieku kosztuje ${pr(84, 'pl')}, diagnoza usterki — ${pr(90, 'pl')}.` })
    else if (main === 'domy') q.push({ q: 'Czy zrobicie nowy punkt wody w domu?', a: `Tak — instalacja punktu wod-kan kosztuje ${pr(93, 'pl')}, montaż grzejnika — ${pr(92, 'pl')}.` })
    else q.push({ q: 'Ile kosztuje podłączenie pralki?', a: `Podłączenie pralki lub zmywarki do wody kosztuje ${pr(80, 'pl')}. Jeśli potrzebny jest też prąd, elektryczne podłączenie to ${pr(60, 'pl')}.` })
  } else {
    if (main === 'plyta') q.push({ q: 'Czy powiesicie szafkę na betonowej ścianie?', a: `Tak, fachowiec ma wiertarkę udarową i odpowiednie kołki. Montaż szafki ściennej kosztuje ${pr(103, 'pl')}, półki — ${pr(97, 'pl')}.` })
    else if (main === 'nowe') q.push({ q: 'Ile kosztuje powieszenie telewizora?', a: `Montaż telewizora na ścianie kosztuje ${pr(101, 'pl')}, a schowanie przewodów w ścianie — ${pr(102, 'pl')}.` })
    else q.push({ q: 'Jak rozliczacie drobne prace?', a: `Za część prac jest stała cena, a drobne naprawy rozliczamy godzinowo — ${pr(94, 'pl')}. Najlepiej zebrać kilka rzeczy w jednym zgłoszeniu.` })
  }
  return q
}
