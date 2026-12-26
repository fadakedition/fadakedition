import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowLeft, Asterisk } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { categories, price, type Creation } from '../catalog'

export const Route = createFileRoute('/admin')({ component: Admin })

function Admin() {
  const [access, setAccess] = useState('')
  const [items, setItems] = useState<Creation[]>([])
  const [editing, setEditing] = useState<Creation | null>(null)
  const [revision, setRevision] = useState(0)
  const [currency, setCurrency] = useState('EUR')
  const [message, setMessage] = useState('')
  const [listError, setListError] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let current = true
    fetch('/api/creations').then(async response => {
      if (!response.ok) throw Error()
      const creations = await response.json()
      if (current) setItems(creations)
    }).catch(() => { if (current) setListError(true) })
    return () => { current = false }
  }, [])

  function reset(item: Creation | null) {
    setEditing(item)
    setCurrency(item?.currency ?? 'EUR')
    setRevision(value => value + 1)
  }

  async function mutate(method: string, payload: object) {
    if (!access.trim()) {
      setMessage('Saisissez votre clé d’accès.')
      return false
    }
    setBusy(true)
    setMessage('')
    try {
      const response = await fetch('/api/creations', {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + access.trim() },
        body: JSON.stringify(payload),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Action impossible.')
      if (method !== 'DELETE') setItems(previous => [result, ...previous.filter(item => item.id !== result.id)].sort((a, b) => b.id - a.id))
      return true
    } catch (error) {
      setMessage(error instanceof Error && error.message.startsWith('Accès') ? error.message : 'Action impossible. Vérifiez les champs, les liens HTTPS et votre connexion.')
      return false
    } finally {
      setBusy(false)
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    const amount = Number(values.get('amount'))
    const saved = await mutate(editing ? 'PUT' : 'POST', {
      ...Object.fromEntries(values),
      id: editing?.id,
      amount: currency === 'EUR' ? Math.round(amount * 100) : amount,
    })
    if (saved) {
      setMessage(editing ? 'Création mise à jour.' : 'Création publiée.')
      reset(null)
    }
  }

  async function remove(item: Creation) {
    if (!window.confirm('Retirer « ' + item.title + ' » de la boutique ?')) return
    if (await mutate('DELETE', { id: item.id })) {
      setItems(previous => previous.filter(entry => entry.id !== item.id))
      if (editing?.id === item.id) reset(null)
      setMessage('Création retirée.')
    }
  }

  return <main className="wrap admin">
    <header className="header"><Link className="wordmark" to="/"><Asterisk size={28} /> Atelier<span>Pixel</span></Link><Link className="header-action" to="/"><ArrowLeft size={18} /> Boutique</Link></header>
    <h1>Espace créateur<span>.</span></h1>
    <div className="admin-grid">
      <section className="admin-panel">
        <h2>{editing ? 'Modifier la création' : 'Publier une création'}</h2>
        <label>Clé d’accès<input type="password" autoComplete="current-password" value={access} onChange={event => setAccess(event.target.value)} /></label>
        <form key={revision} onSubmit={save}>
          <label>Titre<input name="title" required maxLength={100} defaultValue={editing?.title} /></label>
          <label>Description<textarea name="description" required maxLength={3000} rows={4} defaultValue={editing?.description} /></label>
          <label>Catégorie<select name="category" defaultValue={editing?.category}>{categories.map(name => <option key={name}>{name}</option>)}</select></label>
          <div className="form-row">
            <label>Prix<input name="amount" type="number" required min={currency === 'EUR' ? 0.01 : 1} max={currency === 'EUR' ? 1000000 : 100000000} step={currency === 'EUR' ? 0.01 : 1} defaultValue={editing ? editing.amount / (editing.currency === 'EUR' ? 100 : 1) : undefined} /></label>
            <label>Devise<select name="currency" value={currency} onChange={event => setCurrency(event.target.value)}><option value="EUR">Euro (EUR)</option><option value="XOF">FCFA (XOF)</option><option value="XAF">FCFA (XAF)</option></select></label>
          </div>
          <label>Lien de l’image publique (facultatif)<input name="image" type="url" placeholder="https://" maxLength={2048} defaultValue={editing?.image} /></label>
          <label>Lien de paiement externe (facultatif si Stripe est activé)<input name="payment" type="url" placeholder="https://" maxLength={2048} defaultValue={editing?.payment} /></label>
          <div className="form-actions"><button className="button primary" disabled={busy}>{editing ? 'Enregistrer' : 'Publier'}</button>
          {editing && <button type="button" className="button" onClick={() => reset(null)} disabled={busy}>Annuler</button>}</div>
        </form>
        {message && <p role="status" className="notice">{message}</p>}
      </section>
      <section className="admin-panel">
        <h2>Créations publiées</h2>
        {listError ? <p role="alert">Le catalogue est indisponible.</p> : !items.length && <p>Aucune création publiée.</p>}
        <ul className="admin-list">{items.map(item => <li key={item.id}>
          <div><strong>{item.title}</strong><br />{price(item)}</div>
          <div><button disabled={busy} onClick={() => { reset(item); setMessage('') }}>Modifier</button><button disabled={busy} onClick={() => void remove(item)}>Retirer</button></div>
        </li>)}</ul>
      </section>
    </div>
  </main>
}
