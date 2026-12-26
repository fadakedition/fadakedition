import { createFileRoute } from '@tanstack/react-router'
import { timingSafeEqual, createHash } from 'node:crypto'
import { desc, eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/netlify-db'
import { z } from 'zod'
import { creations } from '../../db/schema.js'
import { categories } from '../catalog'

const httpsLink = z.string().trim().max(2048).url().refine(value => {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password
  } catch {
    return false
  }
})

const fields = z.object({
  title: z.string().trim().min(1).max(100),
  description: z.string().trim().min(1).max(3000),
  category: z.enum(categories),
  amount: z.number().int().positive().max(100000000),
  currency: z.enum(['EUR', 'XOF', 'XAF']),
  image: z.union([httpsLink, z.literal('')]),
  payment: z.union([httpsLink, z.literal('')]),
})

function authorized(request: Request) {
  const expected = process.env.ATELIER_ADMIN_KEY
  const supplied = request.headers.get('authorization')
  if (!expected || !supplied || supplied.length > 4096) return false
  const digest = (value: string) => createHash('sha256').update(value).digest()
  return timingSafeEqual(digest(supplied), digest('Bearer ' + expected))
}

async function change(request: Request) {
  if (!authorized(request)) return Response.json({ error: 'Accès refusé.' }, { status: 401 })
  const body = await request.json().catch(() => null)
  const id = z.number().int().positive().safeParse(body?.id)
  const db = drizzle()

  if (request.method === 'DELETE') {
    if (!id.success) return Response.json({ error: 'Création introuvable.' }, { status: 400 })
    const [removed] = await db.delete(creations).where(eq(creations.id, id.data)).returning()
    return Response.json({ ok: Boolean(removed) }, { status: removed ? 200 : 404 })
  }

  const result = fields.safeParse(body)
  if (!result.success) return Response.json({ error: 'Vérifiez les champs et utilisez des liens HTTPS.' }, { status: 400 })
  if (!result.data.payment && !process.env.STRIPE_SECRET_KEY) {
    return Response.json({ error: 'Ajoutez un lien de paiement HTTPS pour publier lorsque Stripe est indisponible.' }, { status: 400 })
  }
  if (request.method === 'PUT') {
    if (!id.success) return Response.json({ error: 'Création introuvable.' }, { status: 400 })
    const [updated] = await db.update(creations).set(result.data).where(eq(creations.id, id.data)).returning()
    return Response.json(updated ?? { error: 'Création introuvable.' }, { status: updated ? 200 : 404 })
  }

  const [created] = await db.insert(creations).values(result.data).returning()
  return Response.json(created, { status: 201 })
}

export const Route = createFileRoute('/api/creations')({
  server: {
    handlers: {
      GET: async () => Response.json(await drizzle().select().from(creations).orderBy(desc(creations.id))),
      POST: ({ request }) => change(request),
      PUT: ({ request }) => change(request),
      DELETE: ({ request }) => change(request),
    },
  },
})
