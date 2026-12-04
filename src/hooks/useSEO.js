import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { ROUTES, headFor, canonicalPath } from '../seo.js'

// Met à jour <title>, description, canonical et Open Graph lors de la navigation côté client.
// Les mêmes valeurs sont écrites en statique dans le HTML de chaque route par scripts/prerender.mjs.
export function useSEO({ title, description } = {}) {
  const location = useLocation()

  useEffect(() => {
    const pathname = canonicalPath(location.pathname)
    const route = ROUTES.find((r) => r.path === pathname) || { path: pathname, title, description }
    const head = headFor(route)
    const canonicalUrl = head.canonical

    document.title = head.title
    setMetaTag('meta[name="description"]', 'content', head.description)
    setMetaTag('link[rel="canonical"]', 'href', canonicalUrl)
    setMetaTag('meta[property="og:title"]', 'content', head.title)
    setMetaTag('meta[property="og:description"]', 'content', head.description)
    setMetaTag('meta[property="og:url"]', 'content', canonicalUrl)
    setMetaTag('meta[name="twitter:title"]', 'content', head.title)
    setMetaTag('meta[name="twitter:description"]', 'content', head.description)
  }, [title, description, location.pathname])
}

function setMetaTag(selector, attribute, content) {
  let element = document.querySelector(selector)
  if (element) {
    element.setAttribute(attribute, content)
  }
}
