# Atelier Pixel

Ce projet TanStack Start s’exécute sur Netlify. Les routes se trouvent dans `src/routes`, la feuille de style dans `src/styles.css` et les visuels statiques dans `public/img`.

La route serveur `src/routes/api.creations.ts` lit le catalogue public et valide la clé d’accès pour toute écriture. Le schéma Drizzle est dans `db/schema.ts`, avec ses migrations dans `netlify/database/migrations`. Générez une migration pour chaque modification de schéma.

Les montants en euros sont stockés en centimes. Les montants XOF et XAF sont stockés en francs entiers. Les exemples du catalogue vide ne sont pas enregistrés et ne comportent aucun lien d’achat. La création reste privée chez le prestataire de paiement ou de livraison choisi.
