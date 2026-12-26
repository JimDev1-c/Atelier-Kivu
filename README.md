# Atelier Kivu

Atelier Kivu est une boutique en ligne de créations artisanales inspirées de la région du Kivu. Le site présente un catalogue de produits, met en avant une sélection de créations et permet aux visiteurs de passer une commande, de contacter l’atelier et de s’inscrire à la newsletter.

## Aperçu

Le projet associe une interface web statique à une API Express et une base de données PostgreSQL.

| Avant | Version actuelle |
| --- | --- |
| Aucune capture de l’ancienne interface n’est conservée dans le dépôt. | La capture de la version actuelle reste à ajouter dans `docs/screenshots/atelier-kivu-actuel.png`. |

Pour documenter l’évolution, placez les captures réelles dans `docs/screenshots/` et remplacez cette ligne par leurs liens Markdown. Les visuels de produits présents dans `client/public/public/` sont des images du catalogue, pas des captures d’écran.

## Fonctionnalités

- Consultation du catalogue et des créations coups de cœur.
- Affichage des produits, prix, descriptions, catégories et disponibilités.
- Commande d’un produit avec les coordonnées du client et le choix de la quantité.
- Calcul du total côté serveur à partir des prix enregistrés en base.
- Vérification du stock et enregistrement transactionnel des commandes.
- Formulaire de contact enregistré dans PostgreSQL.
- Inscription à la newsletter avec contrôle des adresses e-mail et des doublons.
- Présentation adaptée aux écrans de différentes tailles.

## Technologies

- **Interface :** HTML, CSS et JavaScript natif.
- **Serveur :** Node.js, Express et CORS.
- **Base de données :** PostgreSQL avec le pilote `pg`.
- **Configuration :** variables d’environnement chargées par `dotenv`.

## Arborescence

```text
server/
├── client/
│   └── public/
│       ├── index.html          # Page de la boutique
│       └── public/             # CSS, JavaScript et images
├── database/
│   └── schema.sql              # Schéma et données de démonstration
├── server/
│   ├── db.js                   # Connexion PostgreSQL
│   └── index.js                # Serveur Express et routes API
├── package.json
└── README.md
```

## Prérequis

- Node.js et npm.
- PostgreSQL.
- Une base de données PostgreSQL nommée `atelier_kivu`.

## Installation et démarrage

Depuis ce dossier (`AtelierKivuProject/atelier-kivu/server`) :

1. Créez la base `atelier_kivu` dans PostgreSQL.
2. Exécutez `database/schema.sql` dans cette base pour créer les tables et charger les produits de démonstration. **Ce script supprime les tables existantes avant de les recréer.**
3. Créez un fichier `.env` à la racine du serveur et renseignez la connexion PostgreSQL :

   ```env
   PORT=3000
   DB_HOST=localhost
   DB_PORT=5432
   DB_USER=postgres
   DB_PASSWORD=votre_mot_de_passe
   DB_NAME=atelier_kivu
   ```

4. Installez les dépendances et lancez le serveur :

   ```bash
   npm install
   npm start
   ```

5. Ouvrez [http://localhost:3000](http://localhost:3000).

Pour le développement avec rechargement automatique, utilisez `npm run dev`.

## API

Les réponses sont au format JSON. Les routes qui écrivent des données attendent un corps JSON.

| Méthode | Route | Rôle |
| --- | --- | --- |
| `GET` | `/api/produits` | Liste les produits. Le paramètre facultatif `categorie` filtre par nom de catégorie. |
| `GET` | `/api/produits/vedette` | Renvoie le produit vedette. |
| `GET` | `/api/produits/coups-de-coeur` | Renvoie les produits coups de cœur. |
| `GET` | `/api/produits/:id` | Renvoie un produit par identifiant. |
| `GET` | `/api/categories` | Liste les catégories. |
| `POST` | `/api/contact` | Enregistre un message de contact. |
| `POST` | `/api/newsletter` | Enregistre une adresse e-mail à la newsletter. |
| `POST` | `/api/commandes` | Crée une commande et met à jour le stock. |

Exemple de corps pour `POST /api/commandes` :

```json
{
  "client": {
    "nom": "Amina Exemple",
    "email": "amina@example.com",
    "telephone": ""
  },
  "lignes": [
    { "produit_id": 1, "quantite": 2 }
  ]
}
```

Le serveur vérifie le client, l’identifiant du produit et la quantité disponible. Il calcule le montant avec les données de la base, puis enregistre la commande et ses lignes dans une transaction.

## Captures d’écran

Les captures « avant » et « version actuelle » ne sont pas encore incluses dans le dépôt. L’historique disponible ne fournit pas de capture de l’ancienne interface. Ajoutez des captures authentiques dans `docs/screenshots/`, puis insérez-les ici, par exemple :

```md
### Avant
![Ancienne interface d’Atelier Kivu](docs/screenshots/atelier-kivu-avant.png)

### Version actuelle
![Interface actuelle d’Atelier Kivu](docs/screenshots/atelier-kivu-actuel.png)
```

## Auteur

Projet Atelier Kivu — PrimeTek Academy.
