/*
 * Limite les essais de connexion, en memoire (remis a zero au redemarrage).
 */
const WINDOW = 15 * 60 * 1000;
const MAX_PER_ACCOUNT = 5; // echecs pour un pseudo depuis une meme adresse
const MAX_PER_IP = 30; // echecs depuis une meme adresse, tous pseudos confondus

const attempts = new Map(); // cle -> { count, expires }

function current(key) {
    const entry = attempts.get(key);
    if (entry && entry.expires > Date.now()) return entry;
    attempts.delete(key);
    return null;
}

function add(key) {
    const entry = current(key);
    if (entry) entry.count++;
    else attempts.set(key, { count: 1, expires: Date.now() + WINDOW });
}

function keys(ip, login) {
    return { ipKey: 'ip ' + ip, accountKey: 'compte ' + ip + ' ' + login.toLowerCase().slice(0, 50) };
}

/**
 * Compte un essai avant la verification du mot de passe, pour que des essais simultanes soient bien limites.
 * @returns false si la limite est atteinte
 */
function tryLogin(ip, login) {
    const { ipKey, accountKey } = keys(ip, login);
    if ((current(ipKey)?.count || 0) >= MAX_PER_IP || (current(accountKey)?.count || 0) >= MAX_PER_ACCOUNT) return false;
    add(ipKey);
    add(accountKey);
    return true;
}

// Connexion reussie : cet essai n'etait pas un echec.
function loginSucceeded(ip, login) {
    const { ipKey, accountKey } = keys(ip, login);
    attempts.delete(accountKey);
    const entry = current(ipKey);
    if (entry) entry.count--;
}

setInterval(() => {
    for (const key of attempts.keys()) current(key);
}, WINDOW).unref();

module.exports = { tryLogin, loginSucceeded };
