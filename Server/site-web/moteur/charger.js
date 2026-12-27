/*
 * Charge le moteur puis lance un fichier converti :
 *   lancerJeu({ element, url, params, background, base })
 */
(function () {
    const files = ['core', 'xml', 'render', 'display', 'text', 'media', 'net', 'main'];
    const ready = files.map((f) => new Promise((ok, ko) => {
        const s = document.createElement('script');
        s.src = '/moteur/' + f + '.js';
        s.async = false; // execution dans l'ordre
        s.onload = ok; s.onerror = () => ko(new Error('moteur : ' + f));
        document.head.appendChild(s);
    }));

    const ws = (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host;
    // relie la partie au suivi de sa position (controls.js)
    const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => n.toString(16).padStart(2, '0')).join('');
    window.BblPositionUrl = ws + '/position?id=' + id;

    window.lancerJeu = async (options) => {
        await Promise.all(ready);
        return window.Bbl.start({ socket: (port) => ws + '/socket/' + port + '?id=' + id, ...options });
    };
})();
