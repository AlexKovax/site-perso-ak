// Entrée utilisée uniquement par scripts/prerender.mjs (build) : rend une route en HTML statique.
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router' // React Router v7 : export serveur du package principal
import App from './App.jsx'

export function render(url) {
  return renderToString(
    <StaticRouter location={url}>
      <App />
    </StaticRouter>,
  )
}
