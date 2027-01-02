/*
 * Administration du site : tableau de bord, news et connexions des joueurs.
 *
 * Les sanctions et les grades se gerent dans la console de moderation (/console).
 */
const adresses = require('./adresses.js');
const { escapeHtml, enregistrerImage, supprimerImage, urlEnvoi, recevoirImage, formulaireImage, GRADE_MODERATION } = require('./profil.js');

const GRADE_NEWS = 800;
const MAX_IMAGE_NEWS = 2 * 1024 * 1024;
const PAR_PAGE = 30;
const IMAGES = { image: 'Grande image (bannière de l\'accueil, 742 pixels de large)', image_min: 'Petite image (à côté du titre, 50 pixels)' };

function preparerNews(db) {
    const colonnes = db.prepare('PRAGMA table_info(news)').all().map((colonne) => colonne.name);
    const ajouter = (nom, type) => colonnes.includes(nom) || db.exec(`ALTER TABLE news ADD COLUMN ${nom} ${type}`);
    ajouter('image', 'TEXT');
    ajouter('image_min', 'TEXT');
    ajouter('publiee', 'INTEGER NOT NULL DEFAULT 1');
}

/**
 * @param site mise en page et joueur connecte (site.js)
 * @param autorise verifie un droit de la console (console.js)
 */
function setupAdmin(app, { db, site, clients, autorise, courrier }) {
    const { joueur, envoyer, bloc, icone, nombre, dateFr } = site;

    const reserve = (permis, action) => (req, res) => {
        const user = joueur(req);
        if (!user) return res.redirect('/connexion');
        if (!permis(user)) return res.status(403).send('Accès refusé : ton grade est insuffisant.');
        action(req, res, user);
    };
    const equipe = (user) => user.grade >= GRADE_MODERATION;
    const redacteur = (user) => user.grade >= GRADE_NEWS;
    const diffuseur = (user) => autorise(user.grade, 'ADVACCESS'); // meme droit que dans la console
    const voirConnexions = (user) => autorise(user.grade, 'IPLOGDB') && autorise(user.grade, 'VIEWIP');

    const page = (req, res, user, titre, nomIcone, contenu) => envoyer(req, res, {
        user, titre, droite: false,
        contenu: bloc('violet', nomIcone, titre, `<div class="admin">${contenu}</div>`)
    });
    const retour = '<p><a href="/admin">Retour à l\'administration</a></p>';

    // ---- Tableau de bord

    app.get('/admin', reserve(equipe, (req, res, user) => {
        const compter = (sql, ...valeurs) => nombre(db.prepare(sql).get(...valeurs).n);
        const chiffres = [
            ['Joueurs inscrits', compter('SELECT COUNT(*) AS n FROM users')],
            ['En ligne', nombre(clients().filter((client) => !client.isConsole).length)],
            ['Joueurs venus depuis 24 h', compter('SELECT COUNT(DISTINCT uid) AS n FROM console_connexions WHERE date > ? AND console = 0', Math.floor(Date.now() / 1000) - 86400)],
            ['News publiées', compter('SELECT COUNT(*) AS n FROM news WHERE publiee = 1')]
        ];
        page(req, res, user, 'Zone d\'administration', 'reglage', `
            <div class="chiffres">${chiffres.map(([nom, valeur]) => `<div><strong>${valeur}</strong>${nom}</div>`).join('')}</div>
            <p>${redacteur(user) ? `<a class="bouton violet" href="/admin/news">${icone('livre')} News</a>` : ''}
            <a class="bouton violet" href="/admin/artclub">${icone('couleur')} ArtClub</a>
            ${diffuseur(user) ? `<a class="bouton violet" href="/admin/courrier">${icone('livre')} Messages à tous</a>` : ''}
            ${voirConnexions(user) ? `<a class="bouton violet" href="/admin/connexions">${icone('connexion')} Liste des connexions</a>` : ''}
            <a class="bouton bleu" href="/console/" target="_blank">${icone('jeu')} Console de modération</a></p>
            <p>Les sanctions et les grades se gèrent dans la console. Pour retirer un avatar, une signature ou des tags, ouvre le profil public du joueur.</p>`);
    }));

    // ---- Connexions

    app.get('/admin/connexions', reserve(voirConnexions, (req, res, user) => {
        const { n } = db.prepare('SELECT COUNT(*) AS n FROM console_connexions').get();
        const pages = Math.max(1, Math.ceil(n / PAR_PAGE));
        const numero = Math.min(pages, Math.max(1, parseInt(req.query.page) || 1));
        const lignes = db.prepare(`SELECT c.uid, c.pseudo, c.ip, c.console, c.date, users.login, users.grade FROM console_connexions c
            LEFT JOIN users ON users.ID = c.uid ORDER BY c.date DESC, c.id DESC LIMIT ? OFFSET ?`).all(PAR_PAGE, (numero - 1) * PAR_PAGE);
        // comme dans la console : l'adresse d'un grade egal ou superieur reste cachee
        const ip = (ligne) => ligne.uid == user.ID || (ligne.grade ?? 0) < user.grade ? adresses.toText(ligne.ip) || 'inconnue' : 'cachée';
        const pagination = `<div class="pagination">${numero > 1 ? `<a href="?page=${numero - 1}">Précédente</a>` : ''} Page ${numero} sur ${pages} ${numero < pages ? `<a href="?page=${numero + 1}">Suivante</a>` : ''}</div>`;
        res.set('Cache-Control', 'no-store');
        page(req, res, user, 'Liste des connexions', 'connexion', `${pagination}
            <table class="liste"><thead><tr><th>N°</th><th>Login</th><th>Pseudo</th><th>Adresse IP</th><th>Entrée</th><th>Date</th></tr></thead><tbody>
            ${lignes.map((ligne) => `<tr><td>${ligne.uid}</td><td>${escapeHtml(ligne.login || '-')}</td>
                <td><a href="/site/membres.php?p=${ligne.uid}">${escapeHtml(ligne.pseudo)}</a></td><td>${ip(ligne)}</td>
                <td>${ligne.console ? 'Console' : 'Jeu'}</td><td>${new Date(ligne.date * 1000).toLocaleString('fr-FR')}</td></tr>`).join('')}
            </tbody></table>${pagination}${retour}`);
    }));

    courrier.setupAdmin({ reserve, permis: diffuseur, page, retour, dateFr, icone });

    // ---- News

    const lireNews = (req) => db.prepare('SELECT * FROM news WHERE id = ?').get(Number(req.params.id) || 0);
    const surNews = (action) => reserve(redacteur, (req, res, user) => {
        const news = lireNews(req);
        return news ? action(req, res, news, user) : res.redirect('/admin/news');
    });

    app.get('/admin/news', reserve(redacteur, (req, res, user) => {
        const news = db.prepare('SELECT * FROM news ORDER BY date_post DESC, id DESC').all();
        page(req, res, user, 'Liste des news', 'livre', `<p><a class="bouton violet" href="/admin/news/creer">Créer une news</a></p>
            <table class="liste"><thead><tr><th>Image</th><th>Titre</th><th>Date</th><th>Action</th></tr></thead><tbody>
            ${news.map((item) => `<tr><td><img src="${urlEnvoi(item.image_min) || '/img/logo-blablaland-small.jpg'}" alt="" width="50"></td>
                <td>${escapeHtml(item.titre)}${item.publiee ? '' : ' <em>(non publiée)</em>'}</td><td>${dateFr(item.date_post)}</td>
                <td><a class="bouton bleu" href="/admin/news/${item.id}">Éditer</a>
                    <form method="post" action="/admin/news/${item.id}/publier"><button class="bouton vert">${item.publiee ? 'Dépublier' : 'Publier'}</button></form>
                    <form method="post" action="/admin/news/${item.id}/supprimer" onsubmit="return confirm('Supprimer définitivement cette news ?')"><button class="bouton rouge">Supprimer</button></form></td></tr>`).join('')}
            </tbody></table>${retour}`);
    }));

    const formulaire = (action, news, bouton) => `<form class="reglages" method="post" action="${action}">
        <label>Titre <input name="titre" maxlength="150" value="${escapeHtml(news.titre)}" required></label>
        <label>Texte <textarea name="contenu" rows="10" maxlength="20000" required>${escapeHtml(news.contenu)}</textarea></label>
        <button class="bouton violet">${bouton}</button></form>`;
    const retourNews = '<p><a href="/admin/news">Retour à la liste des news</a></p>';

    // Texte envoye, ou null s'il est incomplet
    function lireFormulaire({ titre, contenu }) {
        if (typeof titre != 'string' || typeof contenu != 'string' || !titre.trim() || !contenu.trim()) return null;
        return { titre: titre.trim().slice(0, 150), contenu: contenu.replace(/\r\n/g, '\n').trim().slice(0, 20000) };
    }

    app.get('/admin/news/creer', reserve(redacteur, (req, res, user) =>
        page(req, res, user, 'Créer une news', 'livre', formulaire('/admin/news/creer', {}, 'Créer')
            + '<p>La news sera créée sans être publiée : tu pourras ajouter ses images, puis la publier.</p>' + retourNews)));

    app.post('/admin/news/creer', reserve(redacteur, (req, res, user) => {
        const texte = lireFormulaire(req.body);
        if (!texte) return res.redirect('/admin/news/creer');
        const jour = new Date().toLocaleDateString('sv-SE'); // AAAA-MM-JJ
        const { lastInsertRowid } = db.prepare('INSERT INTO news (titre, contenu, auteur, date_post, publiee) VALUES (?, ?, ?, ?, 0)').run(texte.titre, texte.contenu, user.pseudo, jour);
        res.redirect('/admin/news/' + lastInsertRowid);
    }));

    app.get('/admin/news/:id', surNews((req, res, news, user) => page(req, res, user, 'Éditer une news', 'livre',
        `<p>${news.publiee ? 'Cette news est publiée.' : 'Cette news n\'est pas encore publiée.'} <a href="/news/${news.id}">Voir la news</a></p>
        ${formulaire('/admin/news/' + news.id, news, 'Enregistrer')}
        ${Object.entries(IMAGES).map(([champ, texte]) => `<h3>${texte}</h3>
            ${urlEnvoi(news[champ]) ? `<p><img src="${urlEnvoi(news[champ])}" alt="" style="max-width:100%;max-height:200px"></p>` : ''}
            ${formulaireImage(`/admin/news/${news.id}/${champ}`, 'JPG, GIF ou PNG, 2 Mo maximum.', MAX_IMAGE_NEWS)}`).join('')}
        <form method="post" action="/admin/news/${news.id}/publier"><button class="bouton vert">${news.publiee ? 'Dépublier' : 'Publier'} la news</button></form>
        ${retourNews}<script src="/envoi.js"></script>`)));

    app.post('/admin/news/:id', surNews((req, res, news) => {
        const texte = lireFormulaire(req.body);
        if (texte) db.prepare('UPDATE news SET titre = ?, contenu = ? WHERE id = ?').run(texte.titre, texte.contenu, news.id);
        res.redirect('/admin/news/' + news.id);
    }));

    app.post('/admin/news/:id/publier', surNews((req, res, news) => {
        db.prepare('UPDATE news SET publiee = ? WHERE id = ?').run(news.publiee ? 0 : 1, news.id);
        res.redirect('/admin/news');
    }));

    app.post('/admin/news/:id/supprimer', surNews((req, res, news) => {
        db.prepare('DELETE FROM news WHERE id = ?').run(news.id);
        for (const champ in IMAGES) supprimerImage(news[champ]);
        res.redirect('/admin/news');
    }));

    for (const champ in IMAGES) {
        app.post(`/admin/news/:id/${champ}`, recevoirImage(MAX_IMAGE_NEWS), (req, res) => {
            const user = joueur(req);
            const news = user && redacteur(user) && lireNews(req);
            if (!news) return res.status(403).json({ erreur: 'Action refusée.' });
            const nom = enregistrerImage(req.body);
            if (!nom) return res.status(400).json({ erreur: 'Le format de l\'image n\'est pas accepté : JPG, GIF ou PNG.' });
            db.prepare(`UPDATE news SET ${champ} = ? WHERE id = ?`).run(nom, news.id);
            supprimerImage(news[champ]);
            res.json({ page: '/admin/news/' + news.id });
        });
    }
}

module.exports = { setupAdmin, preparerNews };
