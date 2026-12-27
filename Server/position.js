/*
 * Position des personnages, pour le deplacement a la souris (site-web/controls.js).
 *
 * Le jeu envoie sa position au serveur a chaque changement de mouvement. La page ne peut pas la lire
 * dans le .swf : elle ouvre un WebSocket /position?id=... avec le meme id que celui de sa partie.
 */
const mapSize = require('./blablaland/maps/sizes.js');

const games = new Map(); // port local du relais -> id de la page
const pages = new Map(); // id de la page -> { socket, last }

function getPage(id) {
    if (!pages.has(id)) pages.set(id, { socket: null, last: null, game: null });
    return pages.get(id);
}

function clean(id) {
    const page = pages.get(id);
    if (page && !page.socket && !page.game) pages.delete(id);
}

function addGame(id, port) {
    games.set(port, id);
    getPage(id).game = port;
}

function removeGame(port) {
    const id = games.get(port);
    games.delete(port);
    const page = pages.get(id);
    if (page && page.game === port) {
        page.game = null;
        page.last = null;
        clean(id);
    }
}

function addPage(id, socket) {
    const page = getPage(id);
    if (page.socket) page.socket.close();
    page.socket = socket;
    if (page.last) socket.send(page.last);
    socket.on('error', () => socket.terminate());
    socket.on('close', () => {
        if (page.socket === socket) page.socket = null;
        clean(id);
    });
}

// Appele par le serveur de jeu a chaque position recue
function publish(socket, mapId, user) {
    if (!socket || !/^(::ffff:)?127\.0\.0\.1$/.test(socket.remoteAddress)) return;
    const page = pages.get(games.get(socket.remotePort));
    if (!page) return;
    const [width, height] = mapSize(mapId);
    page.last = JSON.stringify({
        map: mapId, width, height,
        x: user.position.x / 100, y: user.position.y / 100,
        speedX: user.speed.x / 100, speedY: user.speed.y / 100,
        walk: user.walk, jump: user.jump,
        swim: user.underWater || user.grimpe
    });
    if (page.socket && page.socket.readyState === 1) page.socket.send(page.last);
}

module.exports = { addGame, removeGame, addPage, publish };
