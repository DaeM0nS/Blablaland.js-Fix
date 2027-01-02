// Un premier processus surveille le serveur, pour le relancer depuis la console
if (!process.env.BBL_SUPERVISE) return require('./superviseur.js').demarrer(__filename);
process.on('disconnect', () => process.exit());

var express = require('express');
var app = express();
var https = require('http');
var http = https.Server(app);
var bodyParser = require("body-parser");
const cookieParser = require('cookie-parser');
var session = require('express-session');
var fs = require('fs');
const replace = require('buffer-replace');
var zlib = require('zlib');
var ServerBBL = require('./blablaland/blablaland.js');
const setupRelay = require('./relay.js');
const ipfilter = require('express-ipfilter').IpFilter
const crypto = require('crypto');
const auth = require('./auth.js');
const limiter = require('./limiter.js');
const setupConsole = require('./console.js');
const bannis = require('./bannis.js');
const setupAmis = require('./amis.js');
const setupBoutique = require('./boutique.js');
const setupJetons = require('./jetons.js');
const setupPouvoirs = require('./pouvoirs.js');
const setupObjets = require('./objets.js');
const setupLoterie = require('./loterie.js');
const setupNavale = require('./navale.js');
const setupDonjon = require('./donjon.js');
const setupMysthoria = require('./mysthoria.js');
const setupNoel = require('./noel.js');
const setupFury = require('./fury.js');
const setupNuit = require('./nuit.js');
const setupCourrier = require('./courrier.js');
const setupMorpion = require('./morpion.js');
const setupSite = require('./site.js');
const { setupProfil } = require('./profil.js');
const { setupAdmin } = require('./admin.js');
const { setupMonstres } = require('./monstres.js');
var request = require('request');
const jwt = require('jsonwebtoken');
let conf = {};
conf.data = {};
conf.badword = JSON.parse(fs.readFileSync("badword.json"));
conf.data.token = {};
conf.data.external = {};
const sqlite3 = require('sqlite3').verbose();
const sqlite = require('better-sqlite3');
conf.data.name = "154.49.216.178";

// Ouvre la base de données SQLite

const db = new sqlite3.Database('bbl.db');
const dbbbl = new sqlite('bbl.db');

//requête asynchrone

let queryasync = function(sql, params) {
    return new Promise((resolve, reject) => {
        // Vérifier le type de la requête
        const isSelectQuery = sql.trim().toLowerCase().startsWith('select');

        // Utiliser la méthode appropriée en fonction du type de requête
        if (isSelectQuery) {
            db.all(sql, params, (err, rows) => {
                if (err) {
                    console.error(err.message);
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        } else {
            db.run(sql, params, function(err) {
                if (err) {
                    console.error(err.message);
                    reject(err);
                } else {
                    resolve({ lastID: this.lastID, changes: this.changes });
                }
            });
        }
    });
}

//requête synchrone

let querysync = function(sql, params, callback) {
    const isSelectQuery = sql.trim().toLowerCase().startsWith('select');

    if (isSelectQuery) {
        db.all(sql, params, (err, rows) => {
            if (err) {
                console.error(err.message);
                callback(err);
            } else {
                callback(null, rows);
            }
        });
    } else {
        db.run(sql, params, function(err) {
            if (err) {
                console.error(err.message);
                callback(err);
            } else {
				return this.lastID
                callback(null, { lastID: this.lastID, changes: this.changes });
            }
        });
    }
}

//requête bbl

function querybbl(query, values = []) {
  var stmt = dbbbl.prepare(query);
  var result;

  if (query.trim().toUpperCase().startsWith('SELECT')) {
    result = stmt.all(...values);
  } else if (query.trim().toUpperCase().startsWith('INSERT') || query.trim().toUpperCase().startsWith('UPDATE')) {
    var info = stmt.run(...values);
    result = info.lastInsertRowid;  // Retourne l'ID du dernier enregistrement
  }
  return result;
}

process.on('uncaughtException', function(exception) {
    console.log(exception);
});

var port = 1234;

//si vous voulez activer le https

/*var porthttps = 443;

const privateKey = fs.readFileSync('/etc/letsencrypt/live/yourdomain/privkey.pem', 'utf8');
const certificate = fs.readFileSync('/etc/letsencrypt/live/yourdomain/cert.pem', 'utf8');
const ca = fs.readFileSync('/etc/letsencrypt/live/yourdomain/chain.pem', 'utf8');

const credentials = {
  key: privateKey,
  cert: certificate,
  ca: ca
};

const httpsServer = https.createServer(credentials, app);
*/

var request = require("request");
const config = JSON.parse(fs.readFileSync('config.json'));

var servername = config.ip;

//on lance les univers bbl

var origine = new ServerBBL(12301, conf);
var legende = new ServerBBL(12302, conf);
var fury = new ServerBBL(12303, conf);
origine.database = querybbl;
legende.database = querybbl;
fury.database = querybbl;
console.log('-> Server \t OK!');

// Clé secrète pour la signature du token (secrets.json)
const secretKey = auth.secrets.jwtKey;

// Derriere un reverse proxy, lit l'adresse du joueur dans X-Forwarded-For (sinon la limite d'essais serait commune a tous)
if (config.trustProxy == "true") app.set('trust proxy', 1);

// Les anciens numeros de session etaient devinables : ils ne sont plus acceptes
dbbbl.prepare("UPDATE users SET session = NULL WHERE length(session) < 32").run();

// adresses interdites depuis la console
bannis.charger(dbbbl);
app.use((req, res, next) => bannis.estBanni(req.ip) ? res.status(403).send('Ton adresse IP est bannie.') : next());

app.use(session({
    secret: auth.secrets.sessionKey,
    name: "blablaland.js",
    proxy: true,
    resave: true,
    saveUninitialized: true
}));
// les listes de la console (motifs, Insultron) envoient beaucoup de variables
app.use('/scripts/console', bodyParser.urlencoded({ extended: false, limit: '1mb', parameterLimit: 10000 }));
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use(cookieParser());

app.get('/params.xml', (req, res) => {
    res.send(`<params><scriptadr value="/scripts/"/><socket port="12301" host="${servername}"/></params>`);
});

// pour récuperer les blabilions

app.post('/scripts//chat/getBBL.php', (req, res) => {
    // le jeu envoie sa session dans la requete
    querysync("SELECT bbl FROM users WHERE session = ?", [req.body.SESSION], (err, rows) => {
        res.send(`BBL=${rows && rows.length ? rows[0].bbl : 0}`);
    });
});

// Toutes les 5 minutes, le jeu demande si sa session est encore valable. Sinon il se ferme. 0 : touriste
app.post(['/scripts/chat/keepalive.php', '/scripts//chat/keepalive.php'], (req, res) => {
    const session = String(req.body.SESSION || '0');
    const valable = session == '0' || dbbbl.prepare('SELECT 1 FROM users WHERE session = ?').get(session);
    res.send('RESULT=' + (valable ? 1 : 0));
});
// Statistiques de l'ancien site : le jeu n'attend rien en retour
app.post(['/scripts/chat/usersStats.php', '/scripts//chat/usersStats.php'], (req, res) => res.send('RESULT=1'));
// Motif affiche au joueur dans la prison
app.post(['/scripts/chat/getPrisonMotif.php', '/scripts//chat/getPrisonMotif.php'], (req, res) => {
    const peine = dbbbl.prepare('SELECT prison_motif, xp_expire FROM chat JOIN users ON users.login = chat.login WHERE users.ID = ? AND chat.mapId = 10').get(Number(req.body.UID) || 0) || {};
    res.send(`MOTIF=${encodeURIComponent(peine.prison_motif || '')}&EXPIRE=${Number(peine.xp_expire) || 0}`);
});

// on passe sur la partie du site web

// Connecte le joueur : nouveau numero de session, jeton et cookies
function openSession(res, user) {
    const session = crypto.randomBytes(16).toString('hex');
    const token = jwt.sign({
        ID: user.ID == null ? 0 : user.ID,
        login: user.login,
        pseudo: user.pseudo,
        email: user.email,
        bbl: user.bbl,
        xp: user.xp,
        session: session
    }, secretKey, { expiresIn: '1440m' });

    res.cookie('skincolor', exportColor(JSON.parse(user.skincolors)), { maxAge: 900000, httpOnly: true });
    res.cookie('skinid', user.skinid, { maxAge: 900000, httpOnly: true });
    res.cookie('user', token, { maxAge: 900000, httpOnly: true, secure: false });

    querysync('UPDATE users SET session = ? WHERE ID = ?', [session, user.ID], (err) => {
        if (err) {
            console.error(err.message);
        }
    });
}

app.post('/connexion', (req, res) => {
    const { con_pseudo, con_password } = req.body;
    if (typeof con_pseudo == 'string' && typeof con_password == 'string') {
    if (!limiter.tryLogin(req.ip, con_pseudo)) return res.redirect('/connexion?erreur=essais');
    // Vérifiez les informations d'identification dans la base de données
    querysync('SELECT * FROM users WHERE login = ?', [con_pseudo], async (err, rows) => {
        // plusieurs comptes ont pu etre crees avec le meme pseudo : on garde celui du mot de passe
        const user = [];
        for (const row of rows || []) {
            if (user.length == 0 && await auth.checkPassword(con_password, row.password)) user.push(row);
        }
        if (err) {
            console.error(err.message);
            res.status(500).send('Erreur serveur');
        } else if (user.length == 0) {
            res.redirect('/connexion?erreur=connexion');
        } else {
            limiter.loginSucceeded(req.ip, con_pseudo);
            // if (user.length == 0) {
            //     const newUser = {
            //         ID: 0,
            //         login: req.query.con_pseudo,
            //         pseudo: req.query.con_pseudo,
            //         email: 'null@null.fr',
            //         bbl : 420,
            //         xp : 69,
            //         session: newsession.toString(),
            //         skincolors: '{}'
            //         // Ajoutez d'autres champs si nécessaire...
            //     }
            //     user.push(newUser);
            // }
			if (auth.isLegacy(user[0].password)) {
				querysync('UPDATE users SET password = ? WHERE ID = ?', [await auth.hashPassword(con_password), user[0].ID], (err) => {
					if (err) {
						console.error(err.message);
					}
				});
			}

            openSession(res, user[0]);
            return res.redirect("/")
        }
    });
    } else {
        res.redirect('/');
    }
});

app.get('/saver', (req, res) => {
    if (req.query.session && req.query.color) {
        querysync("SELECT * FROM users WHERE session = ?", [req.query.session.toUpperCase()], function(err, row) {
            if (err) {
                console.error(err.message);
            }
            if (row) {
                if (config.allowEditSkinColor == "true") {
                    row.skin.color = readColor(req.query.SKINCOLOR);
                    req.cookies.skincolor = exportColor(readColor(req.query.SKINCOLOR));
                    querysync("UPDATE users SET skin_color = ? WHERE session = ?", [JSON.stringify(row.skin.color), row.session], function(err) {
                        if (err) {
                            console.error(err.message);
                        }
                    });
                }
                if (req.query.SKINID && config.allowEditSkinId == "true") {
                    row.skin.id = parseInt(req.query.SKINID);
                    req.cookies.skinid = parseInt(req.query.SKINID);
                    querysync("UPDATE users SET skin_id = ? WHERE session = ?", [row.skin.id, row.session], function(err) {
                        if (err) {
                            console.error(err.message);
                        }
                    });
                }
            }
        });
        return res.send("");
    }
});

app.get('/disconnect', (req, res) => {
	res.clearCookie('user');
	res.clearCookie('blablaland.js');
    return res.redirect('/');
});

// Verification du pseudo et creation dans la meme transaction : deux inscriptions simultanees ne peuvent pas prendre le meme.
const createUser = dbbbl.transaction((pseudo, password) => {
    if (dbbbl.prepare("SELECT 1 FROM users WHERE login = ? COLLATE NOCASE OR pseudo = ? COLLATE NOCASE").get(pseudo, pseudo)) return false;

    let skinColor = [0, 0, 88, 44, 44, 58, 0, 0, 0, 0];
    dbbbl.prepare("INSERT INTO users (login, pseudo, password, skincolors, skinid, bbl, xp, email, ip, last_ip, skinsList) VALUES (?, ?, ?, ?, 7, 420, 69, 'null@null.fr', '0.0.0.0', '0.0.0.0', '')").run(pseudo, pseudo, password, JSON.stringify(skinColor));
    dbbbl.prepare("INSERT INTO chat (login) VALUES (?)").run(pseudo);

    //on ajoute les skins de bases
    let skinIds = [1, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 42, 43, 569];
    const addSkin = dbbbl.prepare("INSERT INTO skin (skinid, login, color) SELECT ID, ?, color FROM skins WHERE ID = ?");
    skinIds.forEach(skinId => addSkin.run(pseudo, skinId));
    return true;
});

app.post('/signup', async (req, res) => {
    const fail = (error) => res.redirect('/inscription?erreur=' + error);
    if (typeof req.body.con_pseudo != 'string' || typeof req.body.con_password != 'string') return fail('vide');

    const pseudo = req.body.con_pseudo.trim();
    const password = req.body.con_password;
    if (!pseudo || !password) return fail('vide');
    if (pseudo.length < 3) return fail('pseudo_court');
    if (pseudo.length > 10) return fail('pseudo_long');
    if (password.length < 6) return fail('mdp_court');
    if (password.length > 200) return fail('mdp_long');

    try {
        if (!createUser(pseudo, await auth.hashPassword(password))) return fail('pris');
        openSession(res, dbbbl.prepare("SELECT * FROM users WHERE login = ?").get(pseudo));
    } catch (err) {
        console.error(err);
        return fail('serveur');
    }
    return res.redirect('/');
});

app.post('/motdepasse', async (req, res) => {
    const answer = (code) => res.redirect('/infocompte?mdp=' + code);
    const { actuel, nouveau, confirmation } = req.body;
    try {
        const { ID } = jwt.verify(req.cookies.user || '', secretKey);
        const user = dbbbl.prepare("SELECT * FROM users WHERE ID = ?").get(ID);
        if (!user) return res.redirect('/infocompte');

        if (typeof actuel != 'string' || typeof nouveau != 'string') return answer('actuel');
        if (nouveau !== confirmation) return answer('different');
        if (nouveau.length < 6) return answer('court');
        if (nouveau.length > 200) return answer('long');

        // Meme limite d'essais que la connexion
        if (!limiter.tryLogin(req.ip, user.login)) return answer('essais');
        if (!await auth.checkPassword(actuel, user.password)) return answer('actuel');
        limiter.loginSucceeded(req.ip, user.login);

        dbbbl.prepare("UPDATE users SET password = ? WHERE ID = ?").run(await auth.hashPassword(nouveau), user.ID);
        // Nouveau numero de session : l'ancien ne permet plus d'entrer dans le jeu
        openSession(res, user);
        return answer('ok');
    } catch (err) {
        if (err instanceof jwt.JsonWebTokenError) return res.redirect('/infocompte');
        console.error(err);
        return answer('serveur');
    }
});

app.get('/scripts/profil/getSkinList.php', (req, res) => {
        return res.send("Made by Undi and xcore, thanks to .ca staff, DaeM0nS");
});

app.post('/scripts/profil/getSkinList.php', (req, res) => {
	const token = req.cookies.user;
	if (!token) {
		return res.send("RESULT=1&SKID_0=7&SKCOM_0=L%27Ic%C3%B4ne+de+la+v1%21%0D%0AL%27Embl%C3%AAme%2C+le+symbole+repr%C3%A9sentant+le+tout+premier+personnage+dessin%C3%A9+pour+Blablaland%21&SKNAME_0=Touriste&SKADDON_0=780984&SKCOL_0=%14%01Y--%3B%01%01%01%01&SKLASTCOL_0=%14%01Y--%3B%01%01%01%01&SKFAVORI_0=0&NB=1&SKINID=7&SKINCOLOR=%14%01Y--%3B%01%01%01%01")
	} else {
		jwt.verify(req.cookies.user, secretKey, (err, decoded) => {
			if (err) {
				console.error('Erreur lors de la vérification du JWT :', err);
				return res.send("Erreur lors de la vérification du JWT");
			} else {
				let sql = "SELECT skin.skinid, skins.name, skins.comment, skins.addon, skins.color, skin.fav FROM skin JOIN skins ON skin.skinid = skins.ID WHERE skin.login = (SELECT login FROM users WHERE session = ?)";
				querysync(sql, [decoded.session], (err, rows) => {
					if (err) {
						console.error(err.message);
						return res.send("Erreur lors de la récupération des skins");
					} else {
						var resp = "RESULT=1";
						for (var i = 0; i < rows.length; i++) {
							resp += "&SKID_" + i + "=" + rows[i].skinid;
							resp += "&SKCOM_" + i + "=" + encodeURIComponent(rows[i].comment).replace("%20","+");
							resp += "&SKNAME_" + i + "=" + encodeURIComponent(rows[i].name).replace("%20","+");
							resp += "&SKADDON_" + i + "=" + encodeURIComponent(rows[i].addon).replace("%20","+");
							resp += "&SKCOL_" + i + "=" + encodeURIComponent(rows[i].color).replace("%20","+");
							resp += "&SKLASTCOL_" + i + "=" + encodeURIComponent(rows[i].color).replace("%20","+");
							resp += "&SKFAVORI_" + i + "=" + rows[i].fav;
						}
						resp += "&SKINID=" + req.cookies.skinid + "&SKINCOLOR=" + req.cookies.skincolor.replace('%20', '+').replace('%2D', '-').replace('%2E', '.').replace('%30', '0').replace('%31', '1').replace('%32', '2').replace('%33', '3').replace('%34', '4').replace('%35', '5').replace('%36', '6').replace('%37', '7').replace('%38', '8').replace('%39', '9').replace('%41', 'A').replace('%42', 'B').replace('%43', 'C').replace('%44', 'D').replace('%45', 'E').replace('%46', 'F').replace('%47', 'G').replace('%48', 'H').replace('%49', 'I').replace('%4A', 'J').replace('%4B', 'K').replace('%4C', 'L').replace('%4D', 'M').replace('%4E', 'N').replace('%4F', 'O').replace('%50', 'P').replace('%51', 'Q').replace('%52', 'R').replace('%53', 'S').replace('%54', 'T').replace('%55', 'U').replace('%56', 'V').replace('%57', 'W').replace('%58', 'X').replace('%59', 'Y').replace('%5A', 'Z');
						resp += "&NB=" + rows.length;
						return res.send(resp);
					}
				});
			}
		});
	}
});


app.get('/scripts/profil/setSkinData.php', (req, res) => {
    if (req.query.CACHE && req.query.SKINCOLOR && req.query.SESSION && req.query.SKINID) {
		jwt.verify(req.cookies.user, secretKey, (err, decoded) => {
			if (err) {
				console.error('Erreur lors de la vérification du JWT :', err);
				return res.send("Erreur lors de la vérification du JWT");
			} else {
				let sql = "UPDATE skin SET color = ? WHERE login = (SELECT login FROM users WHERE session = ?) AND skinid = ?";
				let params = [exportColor(readColor(req.query.SKINCOLOR)), decoded.session, req.query.SKINID];
				querysync(sql, params, (err) => {
					if (err) {
						console.error(err.message);
						return res.send("Erreur lors de la mise à jour des données de la peau");
					}
				});
				// Mettre à jour skinid dans la table users
				sql = "UPDATE users SET skinid = ? WHERE session = ?";
				params = [req.query.SKINID, decoded.session];
				querysync(sql, params, (err) => {
					if (err) {
						console.error(err.message);
						return res.send("Erreur lors de la mise à jour de skinid dans la table users");
					}
				});

				let skincolor = exportColor(readColor(req.query.SKINCOLOR));
				let skinid = req.query.SKINID;				
				
				res.cookie('skincolor',skincolor , { maxAge: 900000, httpOnly: true }); // cookie modifiable
				res.cookie('skinid',skinid , { maxAge: 900000, httpOnly: true }); // cookie modifiable
				
				return res.send("");

			};				
		});
	};
});


// scripts de la console de moderation (/console)
conf.console = setupConsole(app, dbbbl, conf, [origine, legende, fury], ServerBBL.suivi);

// mini-monstres : boutique et elevage
conf.monstres = setupMonstres(app, dbbbl, conf.console.clients);

conf.amis = setupAmis(app, { db: dbbbl, clients: conf.console.clients, suivi: ServerBBL.suivi });
conf.boutique = setupBoutique(app, { db: dbbbl, clients: conf.console.clients, payer: conf.monstres.payer, toutIllimite: config.pouvoirsIllimites == "true", packsSmileys: ServerBBL.packsSmileys });
conf.jetons = setupJetons(app, { db: dbbbl, payer: conf.monstres.payer, boutique: conf.boutique });
conf.pouvoirs = setupPouvoirs({ db: dbbbl, boutique: conf.boutique, jetons: conf.jetons });
conf.objets = setupObjets({ db: dbbbl, boutique: conf.boutique, pouvoirs: conf.pouvoirs, payer: conf.monstres.payer, aBloque: conf.amis.aBloque });
const loterie = setupLoterie({ db: dbbbl, boutique: conf.boutique, payer: conf.monstres.payer });
conf.navale = setupNavale({ jetons: conf.jetons, aBloque: conf.amis.aBloque });
conf.morpion = setupMorpion({ aBloque: conf.amis.aBloque });
conf.courrier = setupCourrier(app, { db: dbbbl, clients: conf.console.clients });
conf.donjon = setupDonjon({ db: dbbbl, jetons: conf.jetons, boutique: conf.boutique, payer: conf.monstres.payer, aBloque: conf.amis.aBloque });
conf.mysthoria = setupMysthoria({ db: dbbbl, jetons: conf.jetons, boutique: conf.boutique });
conf.fury = setupFury({ db: dbbbl });
conf.nuit = setupNuit({ db: dbbbl, clients: conf.console.clients });
setupNoel(app, { db: dbbbl, boutique: conf.boutique, payer: conf.monstres.payer });

// pages du site
const site = setupSite(app, { db: dbbbl, secretKey, clients: conf.console.clients, amis: conf.amis, jetons: conf.jetons, boutique: conf.boutique, addCasier: conf.console.addCasier, classements: { donjon: conf.donjon, fury: conf.fury, nuit: conf.nuit } });
conf.amis.setupSite(site);
conf.jetons.setupSite(site);
conf.pouvoirs.setupSite(app, site);
loterie.setupSite(app, site);
setupProfil(app, { db: dbbbl, site, clients: conf.console.clients, addCasier: conf.console.addCasier });
setupAdmin(app, { db: dbbbl, site, clients: conf.console.clients, autorise: conf.console.autorise, courrier: conf.courrier });

// flux de la web radio (webRadio dans config.json)
app.get('/radio', (req, res) => config.webRadio ? res.redirect(config.webRadio) : res.status(404).send('Aucune web radio.'));

// trafic du jeu, du navigateur vers les univers
setupRelay(http, [12301, 12302, 12303], config.trustProxy == "true");

app.use(express.static('site-web'));

http.listen(port, function () {
    console.log("Server Web on " + port);
});

// a activer pour le https
/*httpsServer.listen(porthttps, () => {
  console.log('HTTPS Server running on port 443');
});*/

String.prototype.replaceAll = function (search, replacement) {
    var target = this;
    return target.replace(new RegExp(search, 'g'), replacement);
};

function charToHex(number) {
    number++;
    if (number < 0) {
        number = 0xFFFFFFFF + number + 1;
    }

    let res = number.toString(16).toUpperCase();
    if (res.length == 1)
        res = "0" + res;
    return "%" + res;
}

function exportColor(arr) {
    let res = "";
    for (let i in arr)
        res += charToHex(arr[i]);
    return res;
}

function readColor(color) {
    let arr = new Array();
    if (typeof color === 'string') {
    for (let i = 0; i < color.length; i++)
        arr.push(color.charCodeAt(i) - 1);
    } else {
        for (let i = 0; i < color.length; i++)
        arr.push(color[i] - 1);
    }

    return arr;
}