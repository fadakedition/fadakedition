# Atelier Pixel

Atelier Pixel est une boutique personnelle de créations numériques. Le catalogue public propose une recherche, des filtres et des fiches d’achat. L’espace créateur répond à l’adresse `/admin` et permet de publier, modifier et retirer des créations.

Le projet utilise TanStack Start, React, Netlify Database et Drizzle ORM. Installez les dépendances avec `pnpm install`, puis lancez `netlify dev --port 8889` depuis un projet Netlify lié. La base locale doit disposer de la migration dans `netlify/database/migrations`.

Définissez une clé d’accès privée et aléatoire dans `ATELIER_ADMIN_KEY` et saisissez cette même clé dans l’espace créateur. Les fiches acceptent des prix en EUR, XOF ou XAF, une URL d’aperçu HTTPS facultative et un lien de paiement HTTPS. Le paiement et la livraison du fichier sont à gérer auprès du prestataire du lien. Publiez uniquement des images d’aperçu.
