/*
 * Lecture du client sans Flash Player.
 *
 * Ruffle (https://ruffle.rs) execute les .swf dans le navigateur. Un navigateur ne pouvant pas ouvrir
 * de socket TCP, le trafic du jeu passe par un WebSocket (/socket/<port>), relaye ici vers le port TCP
 * de l'univers correspondant.
 */
const net = require('net');
const path = require('path');
const express = require('express');
const { WebSocketServer, createWebSocketStream } = require('ws');
const position = require('./position.js');

const ruffleDir = path.dirname(require.resolve('@ruffle-rs/ruffle/package.json'));

/**
 * @param app application express
 * @param httpServer serveur http (ou https) qui recoit les WebSocket
 * @param host adresse annoncee au client par params.xml
 * @param ports ports TCP des univers, les seuls joignables par le relais
 */
function setupRuffle(app, httpServer, host, ports) {
    // A charger avant ruffle.js
    app.get('/ruffle-config.js', (req, res) => {
        res.type('application/javascript').send(`(function () {
    var ws = (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/socket/';
    // relie la partie au suivi de sa position (controls.js)
    var id = Array.from(crypto.getRandomValues(new Uint8Array(16)), function (n) { return n.toString(16).padStart(2, '0'); }).join('');
    window.BblPositionUrl = ws.replace('/socket/', '/position?id=') + id;
    window.RufflePlayer = window.RufflePlayer || {};
    window.RufflePlayer.config = {
        publicPath: '/ruffle/',
        polyfills: true,
        autoplay: 'on',
        unmuteOverlay: 'hidden',
        splashScreen: false,
        letterbox: 'off',
        warnOnUnsupportedContent: false,
        socketProxy: ${JSON.stringify(ports)}.map(function (port) {
            return { host: ${JSON.stringify(host)}, port: port, proxyUrl: ws + port + '?id=' + id };
        })
    };

    // Quand le jeu active un de ses champs texte, ruffle prend le focus pour son clavier virtuel.
    // Ne pas le laisser faire pendant que le joueur ecrit dans un champ du site (connexion...).
    var focus = HTMLElement.prototype.focus;
    HTMLInputElement.prototype.focus = function (options) {
        if (this.id === 'virtual-keyboard' && document.activeElement instanceof HTMLInputElement) return;
        focus.call(this, options);
    };
})();
`);
    });
    app.use('/ruffle', express.static(ruffleDir));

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
        wss.handleUpgrade(req, socket, head, (client) => relay(client, port, match[2]));
    });
}

function relay(client, port, id) {
    const web = createWebSocketStream(client);
    const game = net.connect(port, '127.0.0.1');
    game.setNoDelay(true);
    if (id) {
        let localPort;
        game.on('connect', () => position.addGame(id, localPort = game.localPort));
        game.on('close', () => position.removeGame(localPort));
    }
    // Une coupure d'un cote ferme l'autre, pour que le joueur quitte bien le jeu.
    web.on('error', () => game.destroy());
    game.on('error', () => client.terminate());
    web.on('close', () => game.destroy());
    game.on('close', () => client.close());
    web.pipe(game);
    game.pipe(web);
}

module.exports = setupRuffle;
