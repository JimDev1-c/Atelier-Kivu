-- À exécuter dans la base atelier_kivu (PostgreSQL / pgAdmin4).
DROP TABLE IF EXISTS lignes_commande, commandes, clients, messages_contact, abonnes, produits, categories CASCADE;

CREATE TABLE categories (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nom VARCHAR(100) NOT NULL UNIQUE
);
CREATE TABLE produits (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nom VARCHAR(120) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  prix NUMERIC(10,2) NOT NULL CHECK (prix >= 0),
  image_url TEXT NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  est_vedette BOOLEAN NOT NULL DEFAULT FALSE,
  est_coup_de_coeur BOOLEAN NOT NULL DEFAULT FALSE,
  categorie_id INTEGER NOT NULL REFERENCES categories(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX un_seul_produit_vedette ON produits(est_vedette) WHERE est_vedette;
CREATE TABLE clients (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nom VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  telephone VARCHAR(30)
);
CREATE TABLE commandes (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  client_id INTEGER NOT NULL REFERENCES clients(id),
  total NUMERIC(10,2) NOT NULL CHECK (total >= 0),
  statut VARCHAR(30) NOT NULL DEFAULT 'en_attente' CHECK (statut IN ('en_attente','payee','expediee','livree','annulee')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE lignes_commande (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  commande_id INTEGER NOT NULL REFERENCES commandes(id) ON DELETE CASCADE,
  produit_id INTEGER NOT NULL REFERENCES produits(id),
  quantite INTEGER NOT NULL CHECK (quantite > 0),
  prix_unitaire NUMERIC(10,2) NOT NULL CHECK (prix_unitaire >= 0)
);

CREATE TABLE messages_contact (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nom VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE abonnes (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email VARCHAR(150) NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO categories(nom) VALUES ('Paniers'),('Bijoux'),('Tissus'),('Objets');
INSERT INTO produits(nom,description,prix,image_url,stock,est_vedette,est_coup_de_coeur,categorie_id) VALUES
('Panier Kivu','Panier tressé à la main',95,'https://images.unsplash.com/photo-1594040226829-7f251ab46d9a?auto=format&fit=crop&w=900&q=85',8,true,true,1),
('Boucles Laiton','Bijou artisanal en laiton',45,'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=85',12,false,true,2),
('Écharpe Indigo','Coton tissé aux motifs du Kivu',65,'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=900&q=85',6,false,true,3),
('Vase Argile','Pièce unique façonnée à la main',120,'https://https://clayelle.com/img/image2_clay-coil-vase-ideas-cl_simple-coil-bud-vase-trio.webp',4,false,true,4),
('Sac de marché','Sac durable en fibres naturelles',55,'client/public/public/sacamain.png',10,false,false,1),
('Cuillère sculptée','Bois travaillé par nos artisans',18,'https://example.com/cuillere.png',20,false,false,4);
