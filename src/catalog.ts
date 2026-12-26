export const categories = ['Illustrations', 'Modèles', 'Ressources'] as const

export type Creation = {
  id: number
  title: string
  description: string
  category: string
  amount: number
  currency: string
  image: string
  payment: string
}

export function price(item: Creation) {
  const value = item.currency === 'EUR' ? item.amount / 100 : item.amount
  return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(value)
    + (item.currency === 'EUR' ? ' €' : ' FCFA')
}

export const examples: Creation[] = [
  { id: -1, title: 'Chrome organique', description: 'Une sculpture numérique aux reflets métalliques.', category: 'Illustrations', amount: 1800, currency: 'EUR', image: '/img/chrome.jpg', payment: '' },
  { id: -2, title: 'Édition Brut', description: 'Une direction graphique pour des mises en page éditoriales.', category: 'Modèles', amount: 12000, currency: 'XOF', image: '', payment: '' },
  { id: -3, title: 'Trames solaires', description: 'Des motifs répétitifs inspirés de la sérigraphie.', category: 'Ressources', amount: 1250, currency: 'EUR', image: '', payment: '' },
]
