/*
 * Relais du jeu.
 *
 * Un navigateur ne peut pas ouvrir de socket TCP : le trafic du jeu passe par un WebSocket
 * (/socket/<port>), relaye ici vers le port TCP de l'univers correspondant.
 */
const net = require('net');
const { WebSocketServer, createWebSocketStream } = require('ws');
const position = require('./position.js');
const adresses = require('./adresses.js');
const bannis = require('./bannis.js');

/**
 * @param httpServer serveur http (ou https) qui recoit les WebSocket
 * @param ports ports TCP des univers, les seuls joignables par le relais
 * @param trustProxy lit l'adresse du joueur dans X-Forwarded-For
 */
function setupRelay(httpServer, ports, trustProxy) {
    const wss = new WebSocketServer({ noServer: true });
    httpServer.on('upgrade', (req, socket, head) => {
        const page = /^\/position\?id=([0-9a-f]{32})$/.exec(req.url);
        if (page) {
            wss.handleUpgrade(req, socket, head, (client) => position.addPage(page[1], client));
            return;
        }
        const match = /^\/socket\/(\d+)(?:\?id=([0-9a-f]{32}))?$/.exec(req.url);
        const port = match && Number(match[1]);
        if (!ports.includes(port)) {
            socket.destroy();
            return;
        }
        const forwarded = trustProxy && req.headers['x-forwarded-for'];
        const ip = forwarded ? forwarded.split(',').pop().trim() : req.socket.remoteAddress;
        if (bannis.estBanni(ip)) {
            socket.destroy();
            return;
        }
        wss.handleUpgrade(req, socket, head, (client) => relay(client, port, match[2], ip));
    });
}

function relay(client, port, id, ip) {
    const web = createWebSocketStream(client);
    const game = net.connect(port, '127.0.0.1');
    game.setNoDelay(true);
    let localPort;
    game.on('connect', () => {
        localPort = game.localPort;
        adresses.set(localPort, ip);
        if (id) position.addGame(id, localPort);
    });
    game.on('close', () => {
        adresses.remove(localPort);
        if (id) position.removeGame(localPort);
    });
    // Une coupure d'un cote ferme l'autre, pour que le joueur quitte bien le jeu.
    web.on('error', () => game.destroy());
    game.on('error', () => client.terminate());
    web.on('close', () => game.destroy());
    game.on('close', () => client.close());
    web.pipe(game);
    game.pipe(web);
}

module.exports = setupRelay;
