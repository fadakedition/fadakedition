import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import '../styles.css'

const siteName = 'Fadak Édition | Grandir à la lumière de l’islam'
const siteDescription = 'Livres illustrés, magazines, cahiers de coloriage et cahiers d’activités pour découvrir Allah, les prophètes et les enseignements des Ahlul Beyt (as).'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: siteName },
      { name: 'description', content: siteDescription },
      { property: 'og:title', content: siteName },
      { property: 'og:description', content: siteDescription },
      { property: 'og:type', content: 'website' },
      { property: 'og:image', content: 'https://fadakedition.netlify.app/img/fadak-mag-collection.png' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'theme-color', content: '#faf7ef' },
    ],
    links: [{ rel: 'icon', type: 'image/webp', href: '/img/fadak-logo.webp' }],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head><HeadContent /></head>
      <body>{children}<Scripts /></body>
    </html>
  )
}
