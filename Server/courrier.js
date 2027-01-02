/*
 * Messages a tous les joueurs : rediges dans l'administration du site, envoyes de la fenetre
 * MailerAdmin de la console.
 *
 * L'original envoyait des e-mails. Ce serveur n'a pas de messagerie : le message s'affiche dans le
 * jeu, tout de suite pour les joueurs connectes, a leur prochaine visite pour les autres.
 */
const { escapeHtml } = require('./profil.js');

const DUREE = 30 * 86400; // un joueur absent plus longtemps ne recoit pas les anciens messages
const MAX_TITRE = 60, MAX_TEXTE = 500;
const maintenant = () => Math.floor(Date.now() / 1000);

/**
 * @param db base de donnees (better-sqlite3)
 * @param clients fonction qui donne tous les joueurs connectes
 */
function setupCourrier(app, { db, clients }) {
    db.exec(`CREATE TABLE IF NOT EXISTS courrier (id INTEGER PRIMARY KEY AUTOINCREMENT, titre TEXT NOT NULL, texte TEXT NOT NULL, auteur INTEGER NOT NULL, date INTEGER NOT NULL, envoi INTEGER);
        CREATE TABLE IF NOT EXISTS courrier_lu (courrier INTEGER NOT NULL, uid INTEGER NOT NULL, PRIMARY KEY (courrier, uid))`);
    const aRecevoir = db.prepare(`SELECT id, titre, texte FROM courrier WHERE envoi > ? AND id NOT IN (SELECT courrier FROM courrier_lu WHERE uid = ?) ORDER BY envoi, id`);
    const marquerLu = db.prepare('INSERT OR IGNORE INTO courrier_lu VALUES (?, ?)');

    function distribuer(client) {
        if (!client.uid || client.isConsole || !client.connected || !client.mapLoaded) return;
        for (const { id, titre, texte } of aRecevoir.all(maintenant() - DUREE, client.uid)) {
            marquerLu.run(id, client.uid);
            client.sendMsg(`Message à tous : ${titre}. ${texte}`);
        }
    }

    const liste = () => db.prepare('SELECT * FROM courrier ORDER BY id DESC LIMIT 100').all();

    return {
        /** Le joueur arrive sur une carte */
        arriver(client) {
            if (client.data.COURRIER) return;
            client.data.COURRIER = true;
            setTimeout(distribuer, 2000, client).unref();
        },
        /** Pour la console : messages prets a partir */
        enAttente: () => liste().filter(({ envoi }) => !envoi),
        /** Envoie un message. Renvoie false s'il est deja parti */
        envoyer(id) {
            const { changes } = db.prepare('UPDATE courrier SET envoi = ? WHERE id = ? AND envoi IS NULL').run(maintenant(), Number(id) || 0);
            if (changes) for (const client of clients()) distribuer(client);
            return !!changes;
        },
        setupAdmin({ reserve, permis, page, retour, dateFr, icone }) {
            app.get('/admin/courrier', reserve(permis, (req, res, user) => page(req, res, user, 'Messages à tous', 'livre', `
                <p>Prépare un message ici, puis envoie-le avec le bouton « Mailer » de la console de modération, ou directement depuis cette page. Il s'affiche dans le jeu : tout de suite pour les joueurs connectés, à leur prochaine visite (pendant 30 jours) pour les autres.</p>
                <form class="reglages" method="post" action="/admin/courrier">
                    <label>Titre <input name="titre" maxlength="${MAX_TITRE}" required></label>
                    <label>Message <textarea name="texte" rows="4" maxlength="${MAX_TEXTE}" required></textarea></label>
                    <button class="bouton violet">${icone('livre')} Préparer</button>
                </form>
                <table class="classement"><thead><tr><th>Titre</th><th>Message</th><th>État</th><th></th></tr></thead><tbody>
                ${liste().map(({ id, titre, texte, envoi }) => `<tr><td>${escapeHtml(titre)}</td><td>${escapeHtml(texte)}</td>
                    <td>${envoi ? `Envoyé le ${dateFr(new Date(envoi * 1000).toLocaleDateString('sv-SE'))}` : 'En attente'}</td>
                    <td>${envoi ? '' : `<form method="post" action="/admin/courrier/${id}/envoyer"><button class="bouton vert">Envoyer</button></form>
                    <form method="post" action="/admin/courrier/${id}/supprimer"><button class="bouton rose">Supprimer</button></form>`}</td></tr>`).join('')}
                </tbody></table>${retour}`)));
            app.post('/admin/courrier', reserve(permis, (req, res, user) => {
                const lire = (valeur, taille) => String(valeur || '').replace(/\s+/g, ' ').trim().slice(0, taille);
                const titre = lire(req.body.titre, MAX_TITRE), texte = lire(req.body.texte, MAX_TEXTE);
                if (titre && texte) db.prepare('INSERT INTO courrier (titre, texte, auteur, date) VALUES (?, ?, ?, ?)').run(titre, texte, user.ID, maintenant());
                res.redirect('/admin/courrier');
            }));
            app.post('/admin/courrier/:id/envoyer', reserve(permis, (req, res) => {
                this.envoyer(req.params.id);
                res.redirect('/admin/courrier');
            }));
            app.post('/admin/courrier/:id/supprimer', reserve(permis, (req, res) => {
                db.prepare('DELETE FROM courrier WHERE id = ? AND envoi IS NULL').run(Number(req.params.id) || 0);
                res.redirect('/admin/courrier');
            }));
        }
    };
}

module.exports = setupCourrier;
