export const categories = ['Fadak Mag', 'Fadak Histoire', 'Fadak Coloriage', 'Fadak Activité'] as const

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

// Conserve les anciennes fiches en leur donnant une catégorie lisible,
// sans modifier leurs données ni leurs prix.
export function categoryFor(item: Creation): string {
  if ((categories as readonly string[]).includes(item.category)) return item.category
  const title = item.title.toLocaleLowerCase('fr')
  if (/coloriage|colorier/.test(title)) return 'Fadak Coloriage'
  if (/activité|activités|alphabet|exercice/.test(title)) return 'Fadak Activité'
  if (/fadak mag|magazine|journal/.test(title)) return 'Fadak Mag'
  if (/mariam et mahdi|histoire|conte/.test(title)) return 'Fadak Histoire'
  return 'Autres publications'
}

export function price(item: Creation) {
  const value = item.currency === 'EUR' ? item.amount / 100 : item.amount
  return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(value)
    + (item.currency === 'EUR' ? ' €' : ' FCFA')
}

// Présentation uniquement en l'absence de produits publiés.
// Ces fiches n'ont pas de prix affiché et ne permettent pas un paiement.
export const examples: Creation[] = [
  { id: -1, title: 'La collection Fadak Mag', description: 'Des magazines pour découvrir l’islam et les enseignements des Ahlul Beyt (as), à travers des histoires et des thématiques adaptées à la jeunesse.', category: 'Fadak Mag', amount: 0, currency: 'EUR', image: '/img/fadak-mag-collection.png', payment: '' },
  { id: -2, title: 'Les animaux du Coran', description: 'Mon premier cahier de coloriage : découvrir les animaux mentionnés dans le Saint Coran tout en s’amusant.', category: 'Fadak Coloriage', amount: 0, currency: 'EUR', image: '/img/fadak-coloriage.webp', payment: '' },
  { id: -3, title: 'Mariam et Mahdi découvrent les 14 infaillibles', description: 'Une histoire illustrée pour découvrir les 14 infaillibles et éveiller l’amour des Ahlul Beyt (as).', category: 'Fadak Histoire', amount: 0, currency: 'EUR', image: '', payment: '' },
]
