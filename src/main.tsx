import { ViteReactSSG } from 'vite-react-ssg'
// Barlow Semi Condensed (DIN-like) — headings & numbers; Inter — text; Roboto Condensed only supplies Cyrillic glyphs to headings
import '@fontsource/barlow-semi-condensed/600.css'
import '@fontsource/barlow-semi-condensed/700.css'
import '@fontsource-variable/inter/wght.css'
import '@fontsource-variable/roboto-condensed/wght.css'
import './styles/base.css'
import './styles/components.css'
import './styles/pages.css'
import { routes } from './routes'

export const createRoot = ViteReactSSG({ routes, basename: import.meta.env.BASE_URL })
