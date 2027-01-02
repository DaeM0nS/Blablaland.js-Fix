/*
 * Blabla'Art Club : galerie des creations des joueurs.
 *
 * Un joueur propose une image, l'equipe la publie ou la refuse. Une creation publiee rapporte un
 * point ArtClub a son auteur.
 */
const { escapeHtml, enregistrerImage, supprimerImage, urlEnvoi, recevoirImage, formulaireImage, GRADE_MODERATION } = require('./profil.js');

const MAX_IMAGE = 2 * 1024 * 1024;
const MAX_ATTENTE = 3; // creations non publiees par joueur
const PAR_PAGE = 12;

const MESSAGES = {
    envoyee: ['succes', 'Ta création est envoyée ! Elle sera visible par tous quand l\'équipe l\'aura acceptée.'],
    texte: ['erreur', 'Donne un titre à ta création (3 à 60 caractères).'],
    attente: ['erreur', `Tu as déjà ${MAX_ATTENTE} créations en attente. Laisse le temps à l'équipe de les regarder !`],
    supprimee: ['succes', 'La création est supprimée.'],
    publiee: ['succes', 'La création est publiée : son auteur gagne un point ArtClub.'],
    retiree: ['succes', 'La création n\'est plus publiée.']
};

/**
 * @param site mise en page et joueur connecte (site.js)
 * @param addCasier ajoute une ligne au casier d'un joueur (console.js)
 */
function setupArtclub(app, { db, site, addCasier }) {
    const { joueur, envoyer, envoyerCompte, bloc, nombre } = site;
    // image vide : le texte est enregistre, l'image pas encore envoyee
    db.exec(`
        CREATE TABLE IF NOT EXISTS artclub (id INTEGER PRIMARY KEY AUTOINCREMENT, uid INTEGER NOT NULL, titre TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', image TEXT, date INTEGER NOT NULL, publiee INTEGER NOT NULL DEFAULT 0, vues INTEGER NOT NULL DEFAULT 0);
        CREATE INDEX IF NOT EXISTS artclub_uid ON artclub (uid);
    `);
    const AVEC_AUTEUR = 'SELECT artclub.*, users.pseudo FROM artclub JOIN users ON users.ID = artclub.uid';
    const lire = (id) => db.prepare(AVEC_AUTEUR + ' WHERE artclub.id = ?').get(Number(id) || 0);
    const equipe = (user) => !!user && user.grade >= GRADE_MODERATION;
    const points = (uid) => db.prepare('SELECT COUNT(*) AS n FROM artclub WHERE uid = ? AND publiee = 1').get(uid).n;
    const le = (date) => new Date(date * 1000).toLocaleDateString('fr-FR');
    const alerte = (code) => typeof code == 'string' && Object.hasOwn(MESSAGES, code) ? `<div class="alerte ${MESSAGES[code][0]}">${MESSAGES[code][1]}</div>` : '';
    const auteur = (creation) => `<a href="/site/membres.php?p=${creation.uid}">${escapeHtml(creation.pseudo)}</a>`;
    const etat = (creation) => creation.publiee ? 'Publiée' : creation.image ? 'En attente de l\'équipe' : 'Il manque l\'image';
    const vignette = (creation) => `<a class="creation" href="/artclub/${creation.id}">
        <img src="${urlEnvoi(creation.image)}" alt="" loading="lazy"><strong>${escapeHtml(creation.titre)}</strong></a>`;
    const supprimer = (creation) => {
        db.prepare('DELETE FROM artclub WHERE id = ?').run(creation.id);
        supprimerImage(creation.image);
    };

    const connecte = (action) => (req, res) => {
        const user = joueur(req);
        return user ? action(req, res, user) : res.redirect('/connexion');
    };
    const reserve = (action) => connecte((req, res, user) => equipe(user) ? action(req, res, user) : res.status(403).send('Accès refusé : ton grade est insuffisant.'));

    // ---- Galerie

    app.get('/artclub', (req, res) => {
        const user = joueur(req);
        const { n } = db.prepare('SELECT COUNT(*) AS n FROM artclub WHERE publiee = 1').get();
        const pages = Math.max(1, Math.ceil(n / PAR_PAGE));
        const page = Math.min(pages, Math.max(1, parseInt(req.query.page) || 1));
        const creations = db.prepare(AVEC_AUTEUR + ' WHERE publiee = 1 ORDER BY artclub.id DESC LIMIT ? OFFSET ?').all(PAR_PAGE, (page - 1) * PAR_PAGE);
        const artistes = db.prepare('SELECT uid, pseudo, COUNT(*) AS points FROM artclub JOIN users ON users.ID = uid WHERE publiee = 1 GROUP BY uid ORDER BY points DESC, MIN(artclub.id) LIMIT 10').all();
        const { attente } = db.prepare('SELECT COUNT(*) AS attente FROM artclub WHERE publiee = 0 AND image IS NOT NULL').get();
        envoyer(req, res, {
            user, titre: 'Blabla\'Art Club', actif: '/artclub',
            contenu: bloc('rose', 'couleur', 'Blabla\'Art Club', `<div class="tete-artclub">
                    <img src="/img/artclub.jpg" alt="">
                    <div><p><strong>Libère tout le Powa qui sommeille en toi !</strong></p>
                    <p>Dessins, montages, pixel art, bricolages... montre tes créations sur le thème de Blablaland. Celles que l'équipe choisit sont exposées ici, et chacune rapporte un <strong>point ArtClub</strong> à son auteur.</p>
                    <a class="bouton rose" href="${user ? '/compte/artclub' : '/connexion'}">Proposer une création</a>
                    ${equipe(user) ? `<a class="bouton violet" href="/admin/artclub">Créations à valider (${attente})</a>` : ''}</div></div>`)
                + bloc('violet', 'image', 'Les créations', `<div class="creations">${creations.map((creation) =>
                    `<div>${vignette(creation)}<small>par ${auteur(creation)}</small></div>`).join('') || '<p>Aucune création pour le moment. Sois le premier à en proposer une !</p>'}</div>
                    ${pages > 1 ? `<div class="pagination">${page > 1 ? `<a href="?page=${page - 1}">Précédente</a>` : ''} Page ${page} sur ${pages} ${page < pages ? `<a href="?page=${page + 1}">Suivante</a>` : ''}</div>` : ''}`)
                + (artistes.length ? bloc('bleu', 'trophee', 'Les artistes', `<table class="liste"><thead><tr><th>Pseudo</th><th>Points ArtClub</th></tr></thead><tbody>
                    ${artistes.map((artiste) => `<tr><td>${auteur(artiste)}</td><td>${nombre(artiste.points)}</td></tr>`).join('')}</tbody></table>`) : '')
        });
    });

    app.get('/artclub/:id', (req, res) => {
        const user = joueur(req), creation = lire(req.params.id);
        const auteurOuEquipe = !!creation && !!user && (user.ID == creation.uid || equipe(user));
        if (!creation || !creation.image || (!creation.publiee && !auteurOuEquipe)) return res.redirect('/artclub');
        if (creation.publiee && !auteurOuEquipe) db.prepare('UPDATE artclub SET vues = vues + 1 WHERE id = ?').run(creation.id);
        envoyer(req, res, {
            user, titre: creation.titre, actif: '/artclub',
            contenu: alerte(req.query.m) + (creation.publiee ? '' : '<div class="alerte info">Cette création n\'est pas publiée : toi et l\'équipe êtes les seuls à la voir.</div>')
                + bloc('rose', 'couleur', escapeHtml(creation.titre), `<div class="texte oeuvre">
                    <a href="${urlEnvoi(creation.image)}" target="_blank"><img src="${urlEnvoi(creation.image)}" alt="${escapeHtml(creation.titre)}"></a>
                    <p>${escapeHtml(creation.description).replace(/&#10;/g, '\n').replace(/\n/g, '<br>')}</p>
                    <p><small>Par ${auteur(creation)}, le ${le(creation.date)}. ${nombre(creation.vues)} vue${creation.vues > 1 ? 's' : ''}.</small></p>
                    ${equipe(user) ? actionsEquipe(creation) : ''}
                    <a href="/artclub">Retour à l'ArtClub</a></div>`)
        });
    });

    // ---- Creations du joueur

    app.get('/compte/artclub', connecte((req, res, user) => {
        const creations = db.prepare('SELECT * FROM artclub WHERE uid = ? ORDER BY id DESC').all(user.ID);
        envoyerCompte(req, res, user, {
            titre: 'Mes créations ArtClub', actif: '/compte/artclub',
            contenu: alerte(req.query.m) + bloc('rose', 'couleur', 'Mes créations ArtClub', `<div class="reglages">
                <p>Tu as <strong>${nombre(points(user.ID))}</strong> point(s) ArtClub. Propose une image que tu as faite toi-même, sur le thème de Blablaland.</p>
                <form method="post" action="/compte/artclub">
                    <label>Titre <input name="titre" minlength="3" maxlength="60" required></label>
                    <label>Description <textarea name="description" rows="4" maxlength="1000"></textarea></label>
                    <button class="bouton rose">Continuer et choisir l'image</button></form></div>`)
                + (creations.length ? bloc('bleu', 'image', 'Déjà envoyées', `<table class="liste"><tbody>${creations.map((creation) => `<tr>
                    <td>${creation.image ? `<a href="/artclub/${creation.id}"><img src="${urlEnvoi(creation.image)}" alt="" width="60"></a>` : ''}</td>
                    <td><strong>${escapeHtml(creation.titre)}</strong><br>${etat(creation)}</td>
                    <td>${creation.image ? '' : `<a class="bouton rose" href="/compte/artclub/${creation.id}">Envoyer l'image</a> `}
                        <form method="post" action="/compte/artclub/${creation.id}/supprimer" onsubmit="return confirm('Supprimer définitivement cette création ?')"><button class="bouton rouge">Supprimer</button></form></td></tr>`).join('')}</tbody></table>`) : '')
        });
    }));

    app.post('/compte/artclub', connecte((req, res, user) => {
        const texte = (nom, max) => typeof req.body[nom] == 'string' ? req.body[nom].replace(/\r\n/g, '\n').trim().slice(0, max) : '';
        const titre = texte('titre', 60);
        if (titre.length < 3) return res.redirect('/compte/artclub?m=texte');
        if (db.prepare('SELECT COUNT(*) AS n FROM artclub WHERE uid = ? AND publiee = 0').get(user.ID).n >= MAX_ATTENTE) return res.redirect('/compte/artclub?m=attente');
        const { lastInsertRowid } = db.prepare('INSERT INTO artclub (uid, titre, description, date) VALUES (?, ?, ?, ?)').run(user.ID, titre, texte('description', 1000), Math.floor(Date.now() / 1000));
        res.redirect('/compte/artclub/' + lastInsertRowid);
    }));

    // Creation de ce joueur dont l'image n'a pas encore ete envoyee
    const aCompleter = (req, user) => {
        const creation = lire(req.params.id);
        return creation && creation.uid == user.ID && !creation.image ? creation : null;
    };

    app.get('/compte/artclub/:id', connecte((req, res, user) => {
        const creation = aCompleter(req, user);
        if (!creation) return res.redirect('/compte/artclub');
        envoyerCompte(req, res, user, {
            titre: 'Mes créations ArtClub', actif: '/compte/artclub',
            contenu: bloc('rose', 'couleur', escapeHtml(creation.titre), `<div class="reglages">
                ${formulaireImage('/compte/artclub/' + creation.id, 'JPG, GIF ou PNG, 2 Mo maximum.', MAX_IMAGE)}
                <p><a href="/compte/artclub">Retour à mes créations</a></p></div><script src="/envoi.js"></script>`)
        });
    }));

    app.post('/compte/artclub/:id', recevoirImage(MAX_IMAGE), (req, res) => {
        const user = joueur(req), creation = user && aCompleter(req, user);
        if (!creation) return res.status(403).json({ erreur: 'Action refusée.' });
        const nom = enregistrerImage(req.body);
        if (!nom) return res.status(400).json({ erreur: 'Le format de l\'image n\'est pas accepté : JPG, GIF ou PNG.' });
        db.prepare('UPDATE artclub SET image = ? WHERE id = ?').run(nom, creation.id);
        res.json({ page: '/compte/artclub?m=envoyee' });
    });

    app.post('/compte/artclub/:id/supprimer', connecte((req, res, user) => {
        const creation = lire(req.params.id);
        if (!creation || creation.uid != user.ID) return res.redirect('/compte/artclub');
        supprimer(creation);
        res.redirect('/compte/artclub?m=supprimee');
    }));

    // ---- Validation par l'equipe

    const actionsEquipe = (creation) => `<div class="admin">
        <form method="post" action="/admin/artclub/${creation.id}/publier"><button class="bouton vert">${creation.publiee ? 'Dépublier' : 'Publier'}</button></form>
        <form method="post" action="/admin/artclub/${creation.id}/supprimer" onsubmit="return confirm('Supprimer définitivement cette création ?')"><button class="bouton rouge">Supprimer</button></form></div>`;

    app.get('/admin/artclub', reserve((req, res, user) => {
        const creations = db.prepare(AVEC_AUTEUR + ' WHERE publiee = 0 AND image IS NOT NULL ORDER BY artclub.id').all();
        envoyer(req, res, {
            user, titre: 'ArtClub', droite: false,
            contenu: alerte(req.query.m) + bloc('violet', 'couleur', 'Créations à valider', `<div class="admin">
                <div class="creations">${creations.map((creation) => `<div>${vignette(creation)}<small>par ${auteur(creation)}, le ${le(creation.date)}</small>${actionsEquipe(creation)}</div>`).join('')
                || '<p>Aucune création en attente.</p>'}</div>
                <p><a href="/artclub">Voir les créations publiées</a> | <a href="/admin">Retour à l'administration</a></p></div>`)
        });
    }));
    const surCreation = (action) => reserve((req, res, user) => {
        const creation = lire(req.params.id);
        return creation && creation.image ? action(req, res, creation, user) : res.redirect('/admin/artclub');
    });
    app.post('/admin/artclub/:id/publier', surCreation((req, res, creation) => {
        db.prepare('UPDATE artclub SET publiee = ? WHERE id = ?').run(creation.publiee ? 0 : 1, creation.id);
        res.redirect('/admin/artclub?m=' + (creation.publiee ? 'retiree' : 'publiee'));
    }));
    app.post('/admin/artclub/:id/supprimer', surCreation((req, res, creation, user) => {
        supprimer(creation);
        if (creation.uid != user.ID) addCasier(creation.uid, 'INFO', `Création ArtClub supprimée (${creation.titre})`, user.pseudo);
        res.redirect('/admin/artclub?m=supprimee');
    }));

    return { points, dernieres: (nombre) => db.prepare(AVEC_AUTEUR + ' WHERE publiee = 1 ORDER BY artclub.id DESC LIMIT ?').all(nombre).map(vignette).join('') };
}

module.exports = setupArtclub;
