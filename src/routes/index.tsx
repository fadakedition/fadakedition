import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowDown, ArrowDownRight, ArrowRight, ArrowUpRight, Asterisk, Search, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { categories, examples, price, type Creation } from '../catalog'

export const Route = createFileRoute('/')({ component: Boutique })

function CardArt({ item }: { item: Creation }) {
  const [failed, setFailed] = useState(false)
  const source = item.image.startsWith('/img/')
    ? '/.netlify/images?url=' + encodeURIComponent(item.image) + '&w=720&fm=webp'
    : item.image
  return <div className={'art art-' + item.category}>
    {source && !failed ? <img src={source} alt={item.title} loading="lazy" onError={() => setFailed(true)} /> :
      <span aria-hidden="true">{item.id === -2 ? <>ÉDITION<br />BRUT.</> : '✳'}</span>}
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
  const visible = (demo ? examples : items).filter(item =>
    (category === 'Tout' || item.category === category) &&
    (item.title + ' ' + item.description).toLocaleLowerCase('fr').includes(query.trim().toLocaleLowerCase('fr'))
  )

  return <>
    <header className="header wrap">
      <a className="wordmark" href="/"><Asterisk size={28} strokeWidth={2.8} /> Atelier<span>Pixel</span></a>
      <nav aria-label="Navigation principale"><a href="#collection">Collection</a><a href="#atelier">L’atelier</a></nav>
      <Link className="header-action" to="/admin">Espace créateur <ArrowUpRight size={16} /></Link>
    </header>
    <main className="wrap">
      <section className="hero">
        <div className="hero-copy">
          <div className="kicker"><span /> BOUTIQUE DE CRÉATIONS NUMÉRIQUES</div>
          <h1>Le numérique,<br /><em>côté créatif.</em></h1>
          <p>Illustrations, modèles et ressources graphiques pour donner une nouvelle forme à vos idées.</p>
          <a className="button primary" href="#collection">Explorer la collection <ArrowDown size={17} /></a>
        </div>
        <div className="hero-visual">
          <img src="/.netlify/images?url=/img/chrome.jpg&w=1200&fm=webp" alt="Sculpture numérique chromée sur fond vert" />
          <span className="visual-note">ATELIER PIXEL <ArrowDownRight size={15} /></span>
        </div>
      </section>
      <section id="collection" className="collection">
        <div className="section-head"><h2>La collection<span>.</span></h2><span className="count">{state === 'ready' && (demo ? 'Aperçu du catalogue' : items.length + ' création' + (items.length === 1 ? '' : 's'))}</span></div>
        {paymentNotice && <p role="status" className="notice">{paymentNotice}</p>}
        <div className="filters">
          <div className="tabs" aria-label="Catégories">{['Tout', ...categories].map(name =>
            <button key={name} aria-pressed={category === name} onClick={() => setCategory(name)}>{name}</button>
          )}</div>
          <label className="search"><Search size={17} /><input type="search" aria-label="Rechercher une création" placeholder="Rechercher" value={query} onChange={event => setQuery(event.target.value)} /></label>
        </div>
        {state === 'error' && <p role="alert" className="notice">Le catalogue est momentanément indisponible. Actualisez la page pour réessayer.</p>}
        {state === 'loading' && <div role="status" className="grid"><span className="sr-only">Chargement de la collection…</span>{[1, 2, 3].map(id => <div key={id} className="skeleton" />)}</div>}
        {state === 'ready' && visible.length === 0 && <p className="notice">Aucune création ne correspond à votre recherche.</p>}
        <div className="grid">{visible.map(item => <article className="card" key={item.id}>
          <button className="card-button" onClick={() => setActive(item)} aria-label={'Découvrir ' + item.title}>
            <CardArt item={item} />
            <div className="card-meta"><span>{item.category}</span><span>{demo ? 'Exemple' : price(item)}</span></div>
            <div className="card-title"><h3>{item.title}</h3><ArrowUpRight size={21} /></div>
          </button>
        </article>)}</div>
      </section>
      <section id="atelier" className="about"><Asterisk size={58} /><div><h2>L’atelier</h2><p>Atelier Pixel rassemble des créations numériques pour vos projets graphiques, à explorer et à acheter depuis leur fiche.</p></div></section>
    </main>
    <footer className="wrap footer"><a className="wordmark" href="/"><Asterisk size={24} /> Atelier<span>Pixel</span></a><Link to="/admin">Espace créateur <ArrowUpRight size={15} /></Link></footer>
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
      <div className="kicker">{item.category}</div><h2 id="creation-title">{item.title}</h2>
      <p>{item.description}</p>
      {item.payment ? <a className="button primary" href={item.payment} rel="noreferrer">Acheter · {price(item)} <ArrowRight size={18} /></a> : null}
      {canPayWithStripe && <p><button type="button" className="button primary" disabled={pending} onClick={payWithStripe}>{pending ? 'Ouverture de Stripe…' : 'Payer par carte avec Stripe · ' + price(item)}</button></p>}
      {item.id > 0 && !item.payment && !canPayWithStripe && <p>Paiement momentanément indisponible.</p>}
      {item.id < 0 && <p>Exemple de création · indisponible à l’achat</p>}
      {error && <p role="alert">{error}</p>}
    </div>
  </dialog>
}
