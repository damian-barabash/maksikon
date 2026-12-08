// DEV ONLY (?mock=masters on the dev server) — to check the design of the masters section.
// Imported behind `import.meta.env.DEV`, so it never reaches the production bundle.
import type { MasterJob, PublicMaster } from '../components/MasterProfile'

const img = (n: string) => `/img/${n}-480.webp`
const job = (d: number, title: string, services: string[], district: string, photos: string[], rating: number | null, comment: string | null = null): MasterJob => ({
  at: new Date(Date.UTC(2026, 11, 8) - d * 86400e3).toISOString(), trade: null, title, services, district, photos, rating, comment,
})

export const MOCK_MASTERS: PublicMaster[] = [
  {
    id: 'mock-1', name: 'Tomasz K.', avatar: '/img/praca-lampa-480.webp', title: { pl: 'Elektryk, uprawnienia SEP', en: 'Electrician, SEP certified', ru: 'Электрик, допуск SEP' },
    bio: { pl: 'Instalacje w mieszkaniach i domach, rozdzielnice, oświetlenie.', en: 'Flats and houses, fuse boards, lighting.', ru: 'Квартиры и дома, щитки, освещение.' },
    trades: ['elektryk'], qualifications: ['SEP G1 E', 'SEP G1 D'], experience_years: 12, languages: ['pl', 'en'], rating_avg: 4.9, rating_count: 37, jobs_done: 112,
    reviews: [{ rating: 5, comment: 'Szybko i czysto, wszystko wytłumaczył.', author: 'Anna', at: '2026-11-02' }, { rating: 4.5, comment: 'Polecam.', author: null, at: '2026-10-12' }],
    jobs: [
      job(1, 'Montaż żyrandola w salonie', ['Montaż żyrandola'], 'Mokotów', [img('elektryk-lampa'), img('hero-lampa')], 5, 'Szybko i czysto, wszystko wytłumaczył.'),
      job(3, 'Wymiana 3 gniazdek w kuchni', ['Montaż / wymiana gniazdka (3 szt.)'], 'Ursynów', [img('elektryk-gniazdka')], 5),
      job(6, 'Nowa rozdzielnica w mieszkaniu', ['Wymiana starej tablicy / rozdzielnicy'], 'Wola', [img('elektryk-rozdzielnica')], 4.5, 'Polecam.'),
      job(9, 'Brak prądu w łazience', ['Diagnostyka awarii'], 'Bemowo', ['broken/path-for-fallback.jpg'], null),
      job(12, 'Oświetlenie w przedpokoju', ['Montaż lampy sufitowej', 'Montaż kinkietu'], 'Ochota', [img('praca-lampa')], 5),
      job(15, 'Podłączenie płyty indukcyjnej', ['Podłączenie płyty indukcyjnej'], 'Piaseczno', [img('narzedzia')], 4),
    ],
  },
  {
    id: 'mock-2', name: 'Andrij M.', avatar: '/img/praca-montaz-480.webp', title: { pl: 'Hydraulik', en: 'Plumber', ru: 'Сантехник' }, bio: null,
    trades: ['hydraulik', 'zlota-raczka'], qualifications: [], experience_years: 7, languages: ['uk', 'pl', 'ru'], rating_avg: 4.7, rating_count: 12, jobs_done: 40, reviews: [],
    jobs: [
      job(2, 'Wymiana baterii umywalkowej', ['Wymiana baterii'], 'Praga-Południe', [img('hydraulik-rury')], 5, 'Punktualnie.'),
      job(5, 'Montaż grzejnika', ['Montaż grzejnika'], 'Białołęka', [img('hydraulik-grzejnik')], 4.5),
    ],
  },
  {
    id: 'mock-3', name: 'Paweł W.', avatar: null, title: { pl: 'Złota rączka', en: 'Handyman', ru: 'Мастер на час' }, bio: null,
    trades: ['zlota-raczka'], qualifications: [], experience_years: 3, languages: ['pl'], rating_avg: null, rating_count: 0, jobs_done: 0, reviews: [], jobs: [],
  },
]
