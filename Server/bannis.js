/*
 * Adresses IP interdites (table banip) : ni le site ni le jeu ne leur repondent.
 * Les adresses IPv6 ne sont pas concernees : la console ne connait que l'IPv4.
 */
const adresses = require('./adresses.js');

const bannis = new Set(); // adresses en entier
let db;

function charger(base) {
    db = base;
    for (const { ip } of db.prepare('SELECT ip FROM banip').all()) if (adresses.toInt(ip)) bannis.add(adresses.toInt(ip));
}

const estBanni = (ip) => bannis.has(adresses.toInt(ip));

// Interdit une adresse, ou l'autorise de nouveau si elle l'etait deja. Renvoie true si elle est interdite.
function basculer(entier) {
    const texte = adresses.toText(entier);
    if (bannis.delete(entier)) {
        for (const { id, ip } of db.prepare('SELECT id, ip FROM banip').all()) if (adresses.toInt(ip) == entier) db.prepare('DELETE FROM banip WHERE id = ?').run(id);
        return false;
    }
    db.prepare('INSERT INTO banip (ip) VALUES (?)').run(texte);
    bannis.add(entier);
    return true;
}

module.exports = { charger, estBanni, basculer, contient: (entier) => bannis.has(entier) };
