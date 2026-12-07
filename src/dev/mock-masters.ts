// DEV ONLY (?mock=masters on the dev server) — to check the design of the masters section.
// Imported behind `import.meta.env.DEV`, so it never reaches the production bundle.
import type { PublicMaster } from '../components/sections'

export const MOCK_MASTERS: PublicMaster[] = [
  {
    id: 'mock-1', name: 'Tomasz K.', avatar: '/img/praca-lampa-480.webp', title: { pl: 'Elektryk, uprawnienia SEP', en: 'Electrician, SEP certified', ru: 'Электрик, допуск SEP' },
    bio: { pl: 'Instalacje w mieszkaniach i domach, rozdzielnice, oświetlenie.', en: 'Flats and houses, fuse boards, lighting.', ru: 'Квартиры и дома, щитки, освещение.' },
    trades: ['elektryk'], qualifications: ['SEP G1 E', 'SEP G1 D'], experience_years: 12, languages: ['pl', 'en'], rating_avg: 4.9, rating_count: 37, jobs_done: 112,
    reviews: [{ rating: 5, comment: 'Szybko i czysto, wszystko wytłumaczył.', author: 'Anna', at: '2026-11-02' }, { rating: 4.5, comment: 'Polecam.', author: null, at: '2026-10-12' }],
  },
  {
    id: 'mock-2', name: 'Andrij M.', avatar: '/img/praca-montaz-480.webp', title: { pl: 'Hydraulik', en: 'Plumber', ru: 'Сантехник' }, bio: null,
    trades: ['hydraulik', 'zlota-raczka'], qualifications: [], experience_years: 7, languages: ['uk', 'pl', 'ru'], rating_avg: 4.7, rating_count: 12, jobs_done: 40, reviews: [],
  },
  {
    id: 'mock-3', name: 'Paweł W.', avatar: null, title: { pl: 'Złota rączka', en: 'Handyman', ru: 'Мастер на час' }, bio: null,
    trades: ['zlota-raczka'], qualifications: [], experience_years: 3, languages: ['pl'], rating_avg: null, rating_count: 0, jobs_done: 0, reviews: [],
  },
]
