const express = require('express');
const cors = require('cors');
const path = require('path');
const pool = require('./db');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '100kb' }));
app.use(express.static(path.join(__dirname, '../client/public')));
const emailOk = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || ''));
const asyncRoute = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);

app.get('/api/produits', asyncRoute(async (req, res) => {

  const params = [];
  let filter = '';
  if (req.query.categorie) { params.push(req.query.categorie); filter = 'WHERE c.nom = $1'; }
  const { rows } = await pool.query(`SELECT p.*, c.nom AS categorie FROM produits p JOIN categories c ON c.id=p.categorie_id ${filter} ORDER BY p.created_at DESC`, params);
  res.json(rows);

}));

app.get('/api/produits/vedette', asyncRoute(async (_req, res) => {

  const { rows } = await pool.query('SELECT p.*, c.nom AS categorie FROM produits p JOIN categories c ON c.id=p.categorie_id WHERE est_vedette LIMIT 1');
  if (!rows.length) return res.status(404).json({ erreur: 'Aucun produit vedette' }); res.json(rows[0]);

}));

app.get('/api/produits/coups-de-coeur', asyncRoute(async (_req, res) => {
  const { rows } = await pool.query('SELECT p.*, c.nom AS categorie FROM produits p JOIN categories c ON c.id=p.categorie_id WHERE est_coup_de_coeur ORDER BY p.id'); res.json(rows);
}));

app.get('/api/produits/:id', asyncRoute(async (req, res) => {
  if (!/^\d+$/.test(req.params.id)) return res.status(400).json({ erreur: 'Identifiant invalide' });
  const { rows } = await pool.query('SELECT p.*, c.nom AS categorie FROM produits p JOIN categories c ON c.id=p.categorie_id WHERE p.id=$1', [req.params.id]);
  if (!rows.length) return res.status(404).json({ erreur: 'Produit introuvable' }); res.json(rows[0]);
}));

app.get('/api/categories', asyncRoute(async (_req, res) => { const { rows } = await pool.query('SELECT * FROM categories ORDER BY nom'); res.json(rows); }));

app.post('/api/contact', asyncRoute(async (req, res) => {
  const { nom, email, message } = req.body || {};
  if (!nom?.trim() || !emailOk(email) || !message?.trim()) return res.status(400).json({ erreur: 'Nom, e-mail valide et message requis.' });
  const { rows } = await pool.query('INSERT INTO messages_contact(nom,email,message) VALUES($1,$2,$3) RETURNING id', [nom.trim(), email.trim().toLowerCase(), message.trim()]); res.status(201).json({ message: 'Message enregistré.', id: rows[0].id });
}));

app.post('/api/newsletter', asyncRoute(async (req, res) => {

  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!emailOk(email)) return res.status(400).json({ erreur: 'Adresse e-mail invalide.' });
  try { await pool.query('INSERT INTO abonnes(email) VALUES($1)', [email]); res.status(201).json({ message: 'Inscription confirmée.' }); }
  catch (err) { if (err.code === '23505') return res.status(409).json({ erreur: 'Cette adresse est déjà inscrite.' }); throw err; }

}));

app.post('/api/commandes', asyncRoute(async (req, res) => {

  const { client, lignes } = req.body || {};
  if (!client?.nom?.trim() || !emailOk(client.email) || !Array.isArray(lignes) || !lignes.length || lignes.some(x => !Number.isInteger(Number(x.produit_id)) || !Number.isInteger(Number(x.quantite)) || Number(x.quantite) < 1)) return res.status(400).json({ erreur: 'Client et lignes de commande valides requis.' });
  const db = await pool.connect();

  try {
    await db.query('BEGIN');
    const c = await db.query('INSERT INTO clients(nom,email,telephone) VALUES($1,$2,$3) RETURNING id', [client.nom.trim(), client.email.trim().toLowerCase(), client.telephone || null]);
    let total = 0; const items = [];
    for (const ligne of lignes) {
      const p = await db.query('SELECT id,prix,stock FROM produits WHERE id=$1 FOR UPDATE', [Number(ligne.produit_id)]);
      if (!p.rowCount || p.rows[0].stock < Number(ligne.quantite)) throw Object.assign(new Error('Produit indisponible ou stock insuffisant.'), { status: 400 });
      const prix = Number(p.rows[0].prix), quantite = Number(ligne.quantite); total += prix * quantite; items.push({ id: p.rows[0].id, prix, quantite });
    }

    const order = await db.query('INSERT INTO commandes(client_id,total) VALUES($1,$2) RETURNING id,total', [c.rows[0].id, total]);
    for (const item of items) { await db.query('INSERT INTO lignes_commande(commande_id,produit_id,quantite,prix_unitaire) VALUES($1,$2,$3,$4)', [order.rows[0].id,item.id,item.quantite,item.prix]); await db.query('UPDATE produits SET stock=stock-$1 WHERE id=$2',[item.quantite,item.id]); }
    await db.query('COMMIT'); res.status(201).json({ commande: order.rows[0] });
    
  } catch (err) { await db.query('ROLLBACK'); if (err.status) return res.status(err.status).json({ erreur: err.message }); throw err; }
  finally { db.release(); }
}));

app.use((err, _req, res, _next) => { console.error(err); res.status(500).json({ erreur: 'Erreur interne du serveur.' }); });
const port = Number(process.env.PORT) || 3000;
  
app.listen(port, () => console.log(`Atelier Kivu disponible sur http://localhost:${port}`));
