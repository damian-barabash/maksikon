import { ViteReactSSG } from 'vite-react-ssg'
// Onest — one variable family for headings and text (latin, latin-ext, cyrillic)
import '@fontsource-variable/onest/wght.css'
import './styles/base.css'
import './styles/components.css'
import './styles/pages.css'
import { routes } from './routes'

export const createRoot = ViteReactSSG({ routes, basename: import.meta.env.BASE_URL })
