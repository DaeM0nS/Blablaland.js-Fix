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
const setupRuffle = require('./ruffle.js');
const ipfilter = require('express-ipfilter').IpFilter
const crypto = require('crypto');
const auth = require('./auth.js');
const limiter = require('./limiter.js');
var request = require('request');
const jwt = require('jsonwebtoken');
let conf = {};
conf.data = {};
conf.badword = JSON.parse(fs.readFileSync("badword.json"));
conf.data.token = {};
conf.data.navalId = 0;
conf.data.naval = {};
conf.data.external = {};
const sqlite3 = require('sqlite3').verbose();
const sqlite = require('better-sqlite3');
conf.data.ip = [];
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

var port = 80;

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

app.use(session({
    secret: auth.secrets.sessionKey,
    name: "blablaland.js",
    proxy: true,
    resave: true,
    saveUninitialized: true
}));
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use(cookieParser());

// Middleware pour vérifier l'authentification à chaque requête
const verifyToken = (req, res, next) => {
    const token = req.cookies.user;
    if (!token) {
        return res.status(401).send('Token d\'authentification manquant');
    }

    jwt.verify(token, secretKey, (err, decoded) => {
        if (err) {
            return res.status(403).send('Token d\'authentification invalide');
        }
        req.user = decoded;
        next();
    });
};

app.get('/', (req, res) => {
    const token = req.cookies.user;
    var file = fs.readFileSync("site-web/index.html", 'utf8');
    var form = fs.readFileSync("site-web/form.html", 'utf8');
    
    if (token) {
        jwt.verify(token, secretKey, (err, decoded) => {
            if (err) {
                console.error('Erreur lors de la vérification du JWT :', err);
                setDefaultValues();
            } else {
                useJWTValues(decoded);
            }
        });
    } else {
        setDefaultValues();
    }

    function setDefaultValues() {
        if (req.query.erreur == 'connexion') form += '<span class="login_error">Identifiants incorrects</span>';
        if (req.query.erreur == 'essais') form += '<span class="login_error">Trop d\'essais, attendez 15 min</span>';
        file = file.replace("{{form}}", form);
        file = file.replace("{{session}}", `0`);
        file = file.replace("{{skinviewer}}", skinViewer());
        res.send(file);
    }

    function useJWTValues(decoded) {
        const pseudo = decoded.pseudo || 'Valeur par défaut pour le pseudo';
        const bbl = decoded.bbl || 'Valeur par défaut pour le BBL';
        const xp = decoded.xp || 'Valeur par défaut pour le XP';

        file = file.replace("{{form}}", '<h1>' + pseudo + '</h1><br><img src="img/picto_bbl.png"> ' + bbl + ' BBL <br><img src="img/picto_xp.png"> ' + xp + ' XP<br><a href="/disconnect">Déconnexion</a>');
        file = file.replace("{{session}}", decoded.session || 'Valeur par défaut pour la session');
        file = file.replace("{{skinviewer}}", skinViewer(req.cookies.skinid, req.cookies.skincolor));
        res.send(file);
    }
});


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

// on passe sur la partie du site web

app.post('/connexion', (req, res) => {
    const { con_pseudo, con_password } = req.body;
    if (typeof con_pseudo == 'string' && typeof con_password == 'string') {
    if (!limiter.tryLogin(req.ip, con_pseudo)) return res.redirect('/?erreur=essais');
    // Vérifiez les informations d'identification dans la base de données
    querysync('SELECT * FROM users WHERE login = ?', [con_pseudo], async (err, rows) => {
        // plusieurs comptes ont pu etre crees avec le meme pseudo : on garde celui du mot de passe
        const user = [];
        for (const row of rows || []) {
            if (user.length == 0 && await auth.checkPassword(con_password, row.password)) user.push(row);
        }
		let newsession = crypto.randomBytes(16).toString('hex');
        if (err) {
            console.error(err.message);
            res.status(500).send('Erreur serveur');
        } else if (user.length == 0) {
            res.redirect('/?erreur=connexion');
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
            // Créez un nouvel objet utilisateur sans le mot de passe
            const userWithoutPassword = {
                ID: user[0].ID == null ? 0 : user[0].ID,
                login: user[0].login,
                pseudo: user[0].pseudo,
                email: user[0].email,
                bbl : user[0].bbl,
                xp : user[0].xp,
                session: newsession.toString(),
                // Ajoutez d'autres champs si nécessaire...
            };
			
			let skincolor = exportColor(JSON.parse(user[0].skincolors));
			let skinid = user[0].skinid;
			
			res.cookie('skincolor',skincolor , { maxAge: 900000, httpOnly: true }); // cookie modifiable
			res.cookie('skinid',skinid , { maxAge: 900000, httpOnly: true }); // cookie modifiable
            // Générez le token d'authentification
            const token = jwt.sign(userWithoutPassword, secretKey, { expiresIn: '1440m' });

            // Stockez le token dans un cookie sécurisé
            res.cookie('user', token, { maxAge: 900000, httpOnly: true, secure: false });
			
			if (auth.isLegacy(user[0].password)) {
				querysync('UPDATE users SET password = ? WHERE ID = ?', [await auth.hashPassword(con_password), user[0].ID], (err) => {
					if (err) {
						console.error(err.message);
					}
				});
			}

			querysync('UPDATE users SET session = ? WHERE ID = ?', [newsession, user[0].ID], (err, user) => {
				if (err) {
					console.error(err.message);
				}
			});			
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

app.get('/inscription', (req, res) => {
    var file = fs.readFileSync("site-web/inscription.html", 'utf8');
    file = file.replace("{{erreur}}", signupErrors[req.query.erreur] || '');
    var form = fs.readFileSync("site-web/form.html", 'utf8');
	const token = req.cookies.user;

    
    if (token) {
        jwt.verify(token, secretKey, (err, decoded) => {
            if (err) {
                console.error('Erreur lors de la vérification du JWT :', err);
                setDefaultValues();
            } else {
                useJWTValues(decoded);
            }
        });
    } else {
        setDefaultValues();
    }

    function setDefaultValues() {
        file = file.replace("{{form}}", form);
        file = file.replace("{{session}}", `0`);
        file = file.replace("{{skinviewer}}", skinViewer());
        res.send(file);
    }

    function useJWTValues(decoded) {
        const pseudo = decoded.pseudo || 'Valeur par défaut pour le pseudo';
        const bbl = decoded.bbl || 'Valeur par défaut pour le BBL';
        const xp = decoded.xp || 'Valeur par défaut pour le XP';

        file = file.replace("{{form}}", '<h1>' + pseudo + '</h1><br><img src="img/picto_bbl.png"> ' + bbl + ' BBL <br><img src="img/picto_xp.png"> ' + xp + ' XP<br><a href="/disconnect">Déconnexion</a>');
        file = file.replace("{{session}}", decoded.session || 'Valeur par défaut pour la session');
        file = file.replace("{{skinviewer}}", skinViewer(req.cookies.skinid, req.cookies.skincolor));

        res.send(file);
    }
});


app.get('/skins', (req, res) => {
    const token = req.cookies.user;
    if (!token) {
        return res.status(401).send('Non autorisé');
    }

    jwt.verify(token, secretKey, (err, user) => {
        if (err) {
            return res.status(403).send('Token invalide');
        }

        let search = req.query.search ? `%${req.query.search}%` : '%%';
        let category = req.query.category ? `%${req.query.category}%` : '%%';
        const offset = req.query.offset ? parseInt(req.query.offset) : 0;
        const limit = req.query.limit ? parseInt(req.query.limit) : 10;
        const sql = `SELECT skins.* FROM skins LEFT JOIN skin ON skins.id = skin.skinid AND skin.login = ? WHERE skin.id IS NULL AND skins.name LIKE ? AND skins.category LIKE ? AND skins.disponible != 0 ORDER BY skins.id DESC LIMIT ? OFFSET ?`;
        console.log([user.login, search, category, limit, offset]);
		querysync(sql, [user.login, search, category, limit, offset], (err, rows) => {
            if (err) {
                throw err;
            }
            res.send(rows);
        });
    });
});

app.get('/categories', (req, res) => {
    const sql = `SELECT * FROM category`;
    querysync(sql, [], (err, rows) => {
        if (err) {
            throw err;
        }
        res.send(rows);
    });
});

app.get('/boutique', (req, res) => {
    let file = fs.readFileSync("site-web/boutique.html", 'utf8');
    let form = fs.readFileSync("site-web/form.html", 'utf8');

    jwt.verify(req.cookies.user || '', secretKey, (err, user) => {
        if (err) {
            file = file.replace("{{form}}", form);
            file = file.replace("{{skinviewer}}", skinViewer());
        } else {
            file = file.replace("{{form}}", '<h1>' + user.pseudo + '</h1><br><img src="img/picto_bbl.png"> ' + user.bbl + ' BBL <br><img src="img/picto_xp.png"> ' + user.xp + ' XP<br><a href="/disconnect">Déconnexion</a>');
            file = file.replace("{{skinviewer}}", skinViewer(req.cookies.skinid, req.cookies.skincolor));
        }
        res.send(file);
    });
});

app.post('/add-to-cart', (req, res) => {
    const token = req.cookies.user;
    if (!token) {
				console.log('non autorise');

        return res.status(401).send('Non autorisé');
    }

    jwt.verify(token, secretKey, (err, user) => {
        if (err) {
						console.log('token invalide');

            return res.status(403).send('Token invalide');
        }

		console.log('before requete');
        const skinId = req.body.skinId;
        const sql = `INSERT INTO skin (skinid, login, color, fav) SELECT ?, ?, color, 0 FROM skins WHERE id = ?`;
        querysync(sql, [skinId, user.login, skinId], (err, result) => {
            if (err) {
                console.error(err.message);
                res.status(500).send('Une erreur s\'est produite lors de l\'ajout du skin');
            } else {
				console.log('ok');
                res.send('Skin ajouté avec succès');
            }
        });
		res.send('Skin ajouté avec succès');
    });
});


app.get('/disconnect', (req, res) => {
	res.clearCookie('user');
	res.clearCookie('blablaland.js');
    return res.redirect('/');
});

app.get('/chat/bbl_chat.php', (req, res) => {
    return res.redirect('/');
});

const signupErrors = {
    vide: "Veuillez remplir les champs.",
    pseudo_court: "Ce pseudo est trop court (3 caractères minimum).",
    pseudo_long: "Ce pseudo est trop long (10 caractères maximum).",
    mdp_court: "Ce mot de passe est trop court (6 caractères minimum).",
    mdp_long: "Ce mot de passe est trop long (200 caractères maximum).",
    pris: "Ce pseudo est déjà pris par un joueur.",
    serveur: "Erreur du serveur, réessayez plus tard."
};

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
    } catch (err) {
        console.error(err);
        return fail('serveur');
    }
    return res.redirect('/');
});

app.get('/skin', (req, res) => {
    var file = fs.readFileSync("site-web/skin.html", 'utf8');
    var form = fs.readFileSync("site-web/form.html", 'utf8');
	const token = req.cookies.user;

    
    if (token) {
        jwt.verify(token, secretKey, (err, decoded) => {
            if (err) {
                console.error('Erreur lors de la vérification du JWT :', err);
                setDefaultValues();
            } else {
                useJWTValues(decoded);
            }
        });
    } else {
        setDefaultValues();
    }

    function setDefaultValues() {
        file = file.replace("{{form}}", form);
        file = file.replace("{{session}}", `0`);
        file = file.replace("{{skinviewer}}", skinViewer());
        res.send(file);
    }

    function useJWTValues(decoded) {
        const pseudo = decoded.pseudo || 'Valeur par défaut pour le pseudo';
        const bbl = decoded.bbl || 'Valeur par défaut pour le BBL';
        const xp = decoded.xp || 'Valeur par défaut pour le XP';

        file = file.replace("{{form}}", '<h1>' + pseudo + '</h1><br><img src="img/picto_bbl.png"> ' + bbl + ' BBL <br><img src="img/picto_xp.png"> ' + xp + ' XP<br><a href="/disconnect">Déconnexion</a>');
        file = file.replace("{{session}}", decoded.session || 'Valeur par défaut pour la session');
        file = file.replace("{{skinviewer}}", skinViewer(req.cookies.skinid, req.cookies.skincolor));

        res.send(file);
    }
});

app.get('/info', (req, res) => {
    var file = fs.readFileSync("site-web/info.html", 'utf8');
    var form = fs.readFileSync("site-web/form.html", 'utf8');
	const token = req.cookies.user;

    
    if (token) {
        jwt.verify(token, secretKey, (err, decoded) => {
            if (err) {
                console.error('Erreur lors de la vérification du JWT :', err);
                setDefaultValues();
            } else {
                useJWTValues(decoded);
            }
        });
    } else {
        setDefaultValues();
    }

    function setDefaultValues() {
        file = file.replace("{{form}}", form);
        file = file.replace("{{session}}", `0`);
        file = file.replace("{{skinviewer}}", skinViewer());
        res.send(file);
    }

    function useJWTValues(decoded) {
        const pseudo = decoded.pseudo || 'Valeur par défaut pour le pseudo';
        const bbl = decoded.bbl || 'Valeur par défaut pour le BBL';
        const xp = decoded.xp || 'Valeur par défaut pour le XP';

        file = file.replace("{{form}}", '<h1>' + pseudo + '</h1><br><img src="img/picto_bbl.png"> ' + bbl + ' BBL <br><img src="img/picto_xp.png"> ' + xp + ' XP<br><a href="/disconnect">Déconnexion</a>');
        file = file.replace("{{session}}", decoded.session || 'Valeur par défaut pour la session');
        file = file.replace("{{skinviewer}}", skinViewer(req.cookies.skinid, req.cookies.skincolor));

        res.send(file);
    }
});

app.get('/howplay', (req, res) => {
    var file = fs.readFileSync("site-web/howplay.html", 'utf8');
    var form = fs.readFileSync("site-web/form.html", 'utf8');
	const token = req.cookies.user;

    
    if (token) {
        jwt.verify(token, secretKey, (err, decoded) => {
            if (err) {
                console.error('Erreur lors de la vérification du JWT :', err);
                setDefaultValues();
            } else {
                useJWTValues(decoded);
            }
        });
    } else {
        setDefaultValues();
    }

    function setDefaultValues() {
        file = file.replace("{{form}}", form);
        file = file.replace("{{session}}", `0`);
        file = file.replace("{{skinviewer}}", skinViewer());
        res.send(file);
    }

    function useJWTValues(decoded) {
        const pseudo = decoded.pseudo || 'Valeur par défaut pour le pseudo';
        const bbl = decoded.bbl || 'Valeur par défaut pour le BBL';
        const xp = decoded.xp || 'Valeur par défaut pour le XP';

        file = file.replace("{{form}}", '<h1>' + pseudo + '</h1><br><img src="img/picto_bbl.png"> ' + bbl + ' BBL <br><img src="img/picto_xp.png"> ' + xp + ' XP<br><a href="/disconnect">Déconnexion</a>');
        file = file.replace("{{session}}", decoded.session || 'Valeur par défaut pour la session');
        file = file.replace("{{skinviewer}}", skinViewer(req.cookies.skinid, req.cookies.skincolor));

        res.send(file);
    }
});

app.get('/rules', (req, res) => {
    var file = fs.readFileSync("site-web/rules.html", 'utf8');
    var form = fs.readFileSync("site-web/form.html", 'utf8');
	const token = req.cookies.user;

    
    if (token) {
        jwt.verify(token, secretKey, (err, decoded) => {
            if (err) {
                console.error('Erreur lors de la vérification du JWT :', err);
                setDefaultValues();
            } else {
                useJWTValues(decoded);
            }
        });
    } else {
        setDefaultValues();
    }

    function setDefaultValues() {
        file = file.replace("{{form}}", form);
        file = file.replace("{{session}}", `0`);
        file = file.replace("{{skinviewer}}", skinViewer());
        res.send(file);
    }

    function useJWTValues(decoded) {
        const pseudo = decoded.pseudo || 'Valeur par défaut pour le pseudo';
        const bbl = decoded.bbl || 'Valeur par défaut pour le BBL';
        const xp = decoded.xp || 'Valeur par défaut pour le XP';

        file = file.replace("{{form}}", '<h1>' + pseudo + '</h1><br><img src="img/picto_bbl.png"> ' + bbl + ' BBL <br><img src="img/picto_xp.png"> ' + xp + ' XP<br><a href="/disconnect">Déconnexion</a>');
        file = file.replace("{{session}}", decoded.session || 'Valeur par défaut pour la session');
        file = file.replace("{{skinviewer}}", skinViewer(req.cookies.skinid, req.cookies.skincolor));

        res.send(file);
    }
});

app.get('/scripts/profil/getSkinList.php', (req, res) => {
        return res.send("Made by Undi and xcore, thanks to .ca staff");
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


// lecture des .swf sans flash player
setupRuffle(app, http, servername, [12301, 12302, 12303]);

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

// apercu du skin (viewskin.swf, lu par ruffle)
function skinViewer(id, color) {
    const skinId = parseInt(id) || 7;
    const skinColor = /^(%[0-9a-f]{2})+$/i.test(color) ? color : '%01%01%59%2c%2c%3c%01%01%01%01';
    return `<embed type="application/x-shockwave-flash" base="/data/" src="/data/viewskin.swf?SHOWBIG=1&SKINID=${skinId}&SKINCOLOR=${skinColor}" height="106" width="80" id="skinviewerframe">`;
}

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