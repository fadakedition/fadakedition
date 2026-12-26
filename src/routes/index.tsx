import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, BookOpenText, LibraryBig, Palette, Pencil, Search, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { categories, categoryFor, examples, price, type Creation } from '../catalog'

export const Route = createFileRoute('/')({ component: Boutique })

const collections = [
  { name: 'Fadak Mag', text: 'Des magazines pour apprendre et réfléchir.', icon: BookOpenText, style: 'mag' },
  { name: 'Fadak Histoire', text: 'Des histoires illustrées pour grandir dans la foi.', icon: BookOpen, style: 'histoire' },
  { name: 'Fadak Coloriage', text: 'Découvrir et s’exprimer avec les couleurs.', icon: Palette, style: 'coloriage' },
  { name: 'Fadak Activité', text: 'Apprendre l’islam en s’amusant.', icon: Pencil, style: 'activite' },
]

function Brand() {
  return <a className="wordmark" href="/" aria-label="Fadak Édition — accueil">
    <img src="/img/fadak-logo.webp" alt="Fadak Édition" />
  </a>
}

function CardArt({ item }: { item: Creation }) {
  const [failed, setFailed] = useState(false)
  const source = item.image
  return <div className="art">
    {source && !failed ? <img src={source} alt={item.title} loading="lazy" onError={() => setFailed(true)} /> :
      <div className="cover-placeholder"><BookOpen size={42} /><span>{item.title}</span></div>}
  </div>
}

function Boutique() {
  const [items, setItems] = useState<Creation[]>([])
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [category, setCategory] = useState('Tout')
  const [query, setQuery] = useState('')
  const [active, setActive] = useState<Creation | null>(null)

  const [stripeAvailable, setStripeAvailable] = useState(false)
  const [paymentNotice, setPaymentNotice] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    const query = new URLSearchParams(window.location.search)
    const reference = query.get('session_id')
    const endpoint = reference ? '/api/stripe?session_id=' + encodeURIComponent(reference) : '/api/stripe'
    if (reference) setPaymentNotice('Vérification du paiement…')
    else if (query.get('checkout') === 'cancelled') setPaymentNotice('Paiement annulé.')

    fetch(endpoint, { signal: controller.signal }).then(async response => {
      if (!response.ok) throw Error()
      const result = await response.json()
      setStripeAvailable(reference ? true : result.available === true)
      if (reference) setPaymentNotice(result.paid ? 'Paiement confirmé par Stripe.' : 'Paiement non confirmé par Stripe.')
    }).catch(() => {
      if (reference && !controller.signal.aborted) setPaymentNotice('Impossible de vérifier le paiement pour le moment.')
    })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/creations', { signal: controller.signal }).then(async response => {
      if (!response.ok) throw Error()
      setItems(await response.json())
      setState('ready')
    }).catch(() => { if (!controller.signal.aborted) setState('error') })
    return () => controller.abort()
  }, [])

  const demo = state === 'ready' && items.length === 0
  const allItems = demo ? examples : items
  const filters: string[] = ['Tout', ...categories]
  if (allItems.some(item => categoryFor(item) === 'Autres publications')) filters.push('Autres publications')
  const visible = allItems.filter(item =>
    (category === 'Tout' || categoryFor(item) === category) &&
    (item.title + ' ' + item.description).toLocaleLowerCase('fr').includes(query.trim().toLocaleLowerCase('fr'))
  )

  return <>
    <header className="header wrap">
      <Brand />
      <nav aria-label="Navigation principale"><a href="#collections">Nos collections</a><a href="#collection">Boutique</a><a href="#edition">À propos</a></nav>
      <Link className="header-action" to="/admin">Espace administrateur <ArrowUpRight size={16} /></Link>
    </header>
    <main className="wrap">
      <section className="hero">
        <div className="hero-copy">
          <div className="kicker"><span /> ÉDITION JEUNESSE ISLAMIQUE</div>
          <h1>Grandir à la lumière <em>de l’islam.</em></h1>
          <p>Des livres, des magazines et des activités pour accompagner les petits et les grands dans la découverte d’Allah, des prophètes et des enseignements des Ahlul Beyt (as).</p>
          <a className="button primary" href="#collections">Découvrir nos collections <ArrowDown size={17} /></a>
        </div>
        <div className="hero-visual">
          <div className="hero-book hero-mag"><img src="/img/fadak-mag-collection.png" alt="Six numéros de la collection Fadak Mag" /></div>
          <div className="hero-book hero-color"><img src="/img/fadak-coloriage.webp" alt="Mon premier cahier de coloriage : Les animaux du Coran" /></div>
        </div>
      </section>
      <section id="collections" className="collections">
        <div className="section-head"><h2>Nos collections<span>.</span></h2></div>
        <div className="collection-grid">
          {collections.map(collection => {
            const Icon = collection.icon
            return <a href="#collection" className={'collection-tile ' + collection.style} key={collection.name} onClick={() => { setCategory(collection.name); setQuery('') }}>
              <Icon size={27} /><h3>{collection.name}</h3><p>{collection.text}</p><ArrowUpRight className="tile-arrow" size={18} />
            </a>
          })}
        </div>
      </section>
      <section id="collection" className="collection">
        <div className="section-head"><h2>La boutique<span>.</span></h2><span className="count">{state === 'ready' && (demo ? 'Aperçu de nos publications' : items.length + ' publication' + (items.length === 1 ? '' : 's'))}</span></div>
        {paymentNotice && <p role="status" className="notice">{paymentNotice}</p>}
        <div className="filters">
          <div className="tabs" aria-label="Catégories">{filters.map(name =>
            <button key={name} aria-pressed={category === name} onClick={() => setCategory(name)}>{name}</button>
          )}</div>
          <label className="search"><Search size={17} /><input type="search" aria-label="Rechercher une publication" placeholder="Rechercher" value={query} onChange={event => setQuery(event.target.value)} /></label>
        </div>
        {state === 'error' && <p role="alert" className="notice">Le catalogue est momentanément indisponible. Actualisez la page pour réessayer.</p>}
        {state === 'loading' && <div role="status" className="grid"><span className="sr-only">Chargement des publications…</span>{[1, 2, 3].map(id => <div key={id} className="skeleton" />)}</div>}
        {state === 'ready' && visible.length === 0 && <p className="notice">Aucune publication ne correspond à cette recherche.</p>}
        <div className="grid">{visible.map(item => <article className="card" key={item.id}>
          <button className="card-button" onClick={() => setActive(item)} aria-label={'Découvrir ' + item.title}>
            <CardArt item={item} />
            <div className="card-meta"><span>{categoryFor(item)}</span><span>{item.id < 0 ? 'Aperçu' : price(item)}</span></div>
            <div className="card-title"><h3>{item.title}</h3><ArrowUpRight size={21} /></div>
          </button>
        </article>)}</div>
      </section>
      <section id="edition" className="about"><LibraryBig size={44} /><div><h2>À propos de Fadak Édition</h2><p>Notre mission est d’accompagner l’ensemble de la jeunesse dans son cheminement spirituel, en transmettant l’amour d’Allah, du Saint Coran et des Ahlul Beyt (as) grâce à des publications pédagogiques, ludiques et accessibles.</p></div></section>
    </main>
    <footer className="wrap footer"><Brand /><span>© {new Date().getFullYear()} Fadak Édition</span><Link to="/admin">Espace administrateur <ArrowUpRight size={15} /></Link></footer>
    {active && <Details item={active} stripeAvailable={stripeAvailable} close={() => setActive(null)} />}
  </>
}

function Details({ item, stripeAvailable, close }: { item: Creation; stripeAvailable: boolean; close: () => void }) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const canPayWithStripe = item.id > 0 && stripeAvailable

  async function payWithStripe() {
    setPending(true)
    setError('')
    try {
      const response = await fetch('/api/stripe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id }),
      })
      const result = await response.json()
      if (!response.ok) {
        setError(result.error ?? 'Le paiement Stripe est momentanément indisponible.')
        setPending(false)
        return
      }
      window.location.assign(result.url)
    } catch {
      setError('Le paiement Stripe est momentanément indisponible.')
      setPending(false)
    }
  }

  return <dialog ref={node => { if (node && !node.open) node.showModal() }} onClose={close} aria-labelledby="creation-title">
    <button className="close" aria-label="Fermer" onClick={close}><X size={22} /></button>
    <CardArt item={item} />
    <div className="detail-copy">
      <div className="kicker">{categoryFor(item)}</div><h2 id="creation-title">{item.title}</h2>
      <p>{item.description}</p>
      {item.payment ? <a className="button primary" href={item.payment} rel="noreferrer">Acheter · {price(item)} <ArrowRight size={18} /></a> : null}
      {canPayWithStripe && <p><button type="button" className="button primary" disabled={pending} onClick={payWithStripe}>{pending ? 'Ouverture de Stripe…' : 'Payer par carte avec Stripe · ' + price(item)}</button></p>}
      {item.id > 0 && !item.payment && !canPayWithStripe && <p>Paiement momentanément indisponible.</p>}
      {item.id < 0 && <p>Présentation de la publication · vente en ligne non disponible pour cet aperçu.</p>}
      {error && <p role="alert">{error}</p>}
    </div>
  </dialog>
}
