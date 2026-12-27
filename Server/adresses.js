/*
 * Adresse IP des joueurs. Les univers ne voient que des connexions locales, ouvertes par le relais :
 * il note ici l'adresse du joueur pour chacun de ses ports.
 */
const addresses = new Map(); // port local du relais -> adresse en entier

// Adresse IPv4 en entier de 32 bits, comme dans le jeu. 0 pour une adresse IPv6, qui n'y rentre pas.
function toInt(ip) {
    if (ip === '::1') ip = '127.0.0.1';
    const parts = /^(?:::ffff:)?(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(ip || '');
    return parts ? parts.slice(1).reduce((total, part) => total * 256 + Number(part), 0) : 0;
}

function toText(ip) {
    return ip ? [24, 16, 8, 0].map((shift) => (ip >>> shift) & 255).join('.') : '';
}

function set(port, ip) {
    addresses.set(port, toInt(ip));
}

function remove(port) {
    addresses.delete(port);
}

// Adresse du joueur a partir de sa connexion a un univers
function get(socket) {
    return addresses.get(socket && socket.remotePort) || 0;
}

module.exports = { set, remove, get, toInt, toText };
