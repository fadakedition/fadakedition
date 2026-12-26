import { createFileRoute } from '@tanstack/react-router'
import { eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/netlify-db'
import { z } from 'zod'
import { creations } from '../../db/schema.js'

const currencies = z.enum(['EUR', 'XOF', 'XAF'])
const sessionId = z.string().regex(/^cs_(test|live)_[A-Za-z0-9]+$/).max(255)
const session = z.object({
  url: z.string().url(),
})

function reply(data: object, status = 200) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
}

export const Route = createFileRoute('/api/stripe')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const key = process.env.STRIPE_SECRET_KEY
        const reference = new URL(request.url).searchParams.get('session_id')
        if (reference === null) return reply({ available: Boolean(key) })
        const id = sessionId.safeParse(reference)
        if (!key || !id.success) return reply({ error: 'Paiement introuvable.' }, 400)

        try {
          const response = await fetch('https://api.stripe.com/v1/checkout/sessions/' + id.data, {
            headers: { Authorization: 'Bearer ' + key },
          })
          if (!response.ok) throw Error()
          const checkout = await response.json()
          if (checkout.metadata?.store !== 'atelier-pixel') {
            return reply({ error: 'Paiement introuvable.' }, 404)
          }
          return reply({ paid: checkout.status === 'complete' && checkout.payment_status === 'paid' })
        } catch {
          return reply({ error: 'Impossible de vérifier le paiement pour le moment.' }, 502)
        }
      },
      POST: async ({ request }) => {
        const key = process.env.STRIPE_SECRET_KEY
        if (!key) return reply({ error: 'Stripe est momentanément indisponible.' }, 503)

        const origin = new URL(request.url).origin
        if (request.headers.get('origin') !== origin) return reply({ error: 'Requête refusée.' }, 403)
        const input = await request.json().catch(() => null)
        const id = z.number().int().min(1).max(2147483647).safeParse(input?.id)
        if (!id.success) return reply({ error: 'Création introuvable.' }, 400)

        try {
          const [item] = await drizzle().select().from(creations).where(eq(creations.id, id.data)).limit(1)
          if (!item) return reply({ error: 'Création introuvable.' }, 404)
          if (!currencies.safeParse(item.currency).success || item.amount <= 0) {
            return reply({ error: 'Cette création ne peut pas être payée avec Stripe.' }, 422)
          }

          const parameters = new URLSearchParams({
            mode: 'payment',
            locale: 'fr',
            success_url: origin + '/?session_id={CHECKOUT_SESSION_ID}#collection',
            cancel_url: origin + '/?checkout=cancelled#collection',
            'payment_method_types[0]': 'card',
            'metadata[store]': 'atelier-pixel',
            'metadata[creation_id]': String(item.id),
            'line_items[0][quantity]': '1',
            'line_items[0][price_data][currency]': item.currency.toLowerCase(),
            'line_items[0][price_data][unit_amount]': String(item.amount),
            'line_items[0][price_data][product_data][name]': item.title,
          })
          const response = await fetch('https://api.stripe.com/v1/checkout/sessions', {
            method: 'POST',
            headers: { Authorization: 'Bearer ' + key },
            body: parameters,
          })
          if (!response.ok) throw Error()
          const checkout = session.parse(await response.json())
          const url = new URL(checkout.url)
          if (url.origin !== 'https://checkout.stripe.com') throw Error()
          return reply({ url: url.href })
        } catch {
          return reply({ error: 'Impossible d’ouvrir le paiement Stripe. Réessayez dans un instant.' }, 502)
        }
      },
    },
  },
})
