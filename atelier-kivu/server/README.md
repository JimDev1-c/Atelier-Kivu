# L'Atelier Kivu — Partie 2

## Démarrage
1. Dans pgAdmin4, créez la base `atelier_kivu`, puis exécutez `database/schema.sql` dans cette base.
2. Dans ce dossier, copiez `.env.example` vers `.env` et renseignez les identifiants PostgreSQL.
3. Installez les dépendances avec `npm install`.
4. Lancez `npm start` (ou `npm run dev` pour le développement), puis ouvrez `http://localhost:3000`.

Le serveur sert aussi le site statique et expose les routes `/api/produits`, `/api/categories`, `/api/contact`, `/api/newsletter` et `/api/commandes`. Les images `public/...` sont servies depuis `client/public`.

## Commande
`POST /api/commandes` attend `{ "client": { "nom": "...", "email": "...", "telephone": "..." }, "lignes": [{ "produit_id": 1, "quantite": 2 }] }`. Le total et les prix unitaires sont calculés à partir de la base.
