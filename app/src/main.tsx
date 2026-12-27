import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'

const container = document.getElementById('root')!
const app = (
  <BrowserRouter>
    <App />
  </BrowserRouter>
)

// scripts/prerender.mjs stamps #root with the route it rendered
// (data-prerendered="/work"). Hydrate only when that stamp matches the URL
// being shown: a host may serve another route's HTML as a fallback (local
// `vite preview` serves the homepage for /work without a trailing slash),
// and 404.html / the dev server carry no stamp. Hydrating mismatched markup
// would throw it away noisily, so those cases render from scratch instead.
const stamped = container.dataset.prerendered
const pathname = window.location.pathname.replace(/\/+$/, '') || '/'

if (stamped && stamped === pathname) {
  hydrateRoot(container, app)
} else {
  createRoot(container).render(app)
}
