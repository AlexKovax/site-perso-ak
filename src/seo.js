// Source unique des balises SEO par route, partagée entre :
//  - src/hooks/useSEO.js (mise à jour côté client lors de la navigation)
//  - scripts/prerender.mjs (HTML statique de chaque route au build, vu par Google sans exécuter le JS)
export const BASE_URL = 'https://www.alexiskovalenko.fr'
export const SITE_NAME = 'Alexis Kovalenko'
export const DEFAULT_DESCRIPTION =
  "Créateur de contenu, conférencier et praticien du no-code et du vibe coding. Je crée du contenu, j'écris et j'accompagne ceux qui veulent créer des solutions numériques."
export const OG_IMAGE = 'https://www.alexiskovalenko.fr/screen.png'

// Une entrée par route servie par le site (dans l'ordre du sitemap).
export const ROUTES = [
  { path: '/', title: null, description: null },
  {
    path: '/contenus',
    title: 'Contenus',
    description:
      "Podcast, lives Twitch, vidéos YouTube et articles autour du no-code et de l'IA. Découvrez mes différents canaux de contenu.",
  },
  {
    path: '/conferences',
    title: 'Conférences',
    description:
      "Mes interventions dans des événements tech autour du no-code, de l'IA générative et des nouvelles façons de créer avec la technologie.",
  },
  {
    path: '/pratique',
    title: 'Pratique',
    description:
      'Ma vision de la pratique du no-code et du vibe coding. Le Cercle des Ops, le home-cooked software et les barefoot developers.',
  },
  {
    path: '/archives',
    title: 'Archives',
    description: 'Mes projets passés et présents : No Code France, podcasts et projets personnels.',
  },
  {
    path: '/mentions',
    title: 'Mentions légales',
    description: 'Mentions légales et politique de confidentialité du site.',
  },
]

export function canonicalPath(pathname) {
  return pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
}

export function headFor(route) {
  const title = route.title ? `${route.title} | ${SITE_NAME}` : SITE_NAME
  return {
    title,
    description: route.description || DEFAULT_DESCRIPTION,
    canonical: `${BASE_URL}${canonicalPath(route.path)}`,
  }
}
