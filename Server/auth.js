/*
 * Cles secretes et mots de passe.
 *
 * Les cles sont dans secrets.json, cree au premier demarrage et ignore par git.
 */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { promisify } = require('util');

const scrypt = promisify(crypto.scrypt);
const secretsFile = path.join(__dirname, 'secrets.json');

function loadSecrets() {
    if (!fs.existsSync(secretsFile)) {
        const secrets = {
            jwtKey: crypto.randomBytes(48).toString('base64'),
            sessionKey: crypto.randomBytes(48).toString('base64'),
            // ancienne cle "private_key", seulement pour relire les comptes crees avant scrypt
            legacyPasswordKey: ''
        };
        fs.writeFileSync(secretsFile, JSON.stringify(secrets, null, 4), { flag: 'wx', mode: 0o600 });
        console.log('-> Nouvelles cles creees dans secrets.json');
    }
    const secrets = JSON.parse(fs.readFileSync(secretsFile, 'utf8'));
    if (!secrets.jwtKey || !secrets.sessionKey) throw new Error('secrets.json : jwtKey et sessionKey sont obligatoires');
    return secrets;
}

const secrets = loadSecrets();

function sameBuffer(a, b) {
    return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// scrypt$<sel>$<empreinte>
async function hashPassword(password) {
    const salt = crypto.randomBytes(16);
    const hash = await scrypt(password, salt, 64);
    return `scrypt$${salt.toString('hex')}$${hash.toString('hex')}`;
}

function isLegacy(stored) {
    return !stored.startsWith('scrypt$');
}

async function checkPassword(password, stored) {
    if (isLegacy(stored)) {
        if (!secrets.legacyPasswordKey) return false;
        const hash = crypto.createHash('sha512').update(secrets.legacyPasswordKey + password).digest();
        return sameBuffer(hash, Buffer.from(stored, 'hex'));
    }
    const [, salt, hash] = stored.split('$');
    return sameBuffer(await scrypt(password, Buffer.from(salt, 'hex'), 64), Buffer.from(hash, 'hex'));
}

module.exports = { secrets, hashPassword, checkPassword, isLegacy };
