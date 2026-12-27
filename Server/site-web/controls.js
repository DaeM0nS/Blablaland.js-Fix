/*
 * Deplacement au clavier (ZQSD) et a la souris (clic dans le decor).
 *
 * Le jeu ne connait que les fleches : ce script les appuie a la place du joueur.
 * Deux modes, car le champ de chat du jeu recoit toutes les lettres tapees :
 *   - deplacement : ZQSD font bouger le personnage ;
 *   - chat : le clavier ecrit dans le chat, jusqu'a l'envoi du message ou un clic dans le decor.
 */
(function () {
    const player = document.getElementById('DIV_TCHAT_SWF');
    const help = document.getElementById('controls-help');
    const GAME_WIDTH = 950, GAME_HEIGHT = 560, SCENE_HEIGHT = 425;
    const CHAT_FIELD = [150, 546];

    const ARROWS = { ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40 };
    // Emplacement des touches : ZQSD sur un clavier AZERTY, WASD sur un QWERTY
    const KEYS = { KeyW: 'ArrowUp', KeyA: 'ArrowLeft', KeyS: 'ArrowDown', KeyD: 'ArrowRight' };

    const ownEvents = new WeakSet();
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    // ---- Mode chat / deplacement

    let chatting = false;
    function setChatting(value) {
        chatting = value;
        help.textContent = value
            ? 'Mode chat : Entrée pour envoyer, ou clique dans le décor pour te déplacer.'
            : 'Déplacement : ZQSD, flèches ou clic dans le décor. Entrée pour écrire dans le chat.';
    }
    setChatting(false);

    // ---- Clavier

    function sendKey(type, arrow) {
        const event = new KeyboardEvent(type, {
            key: arrow, code: arrow, keyCode: ARROWS[arrow], which: ARROWS[arrow],
            bubbles: true, cancelable: true, composed: true
        });
        ownEvents.add(event);
        (document.activeElement || document.body).dispatchEvent(event);
    }

    const held = new Map(); // touche ZQSD enfoncee -> fleche

    function releaseHeld() {
        held.forEach((arrow) => sendKey('keyup', arrow));
        held.clear();
    }

    // Vrai si le joueur ecrit dans un champ du site (connexion...)
    function typingInPage() {
        const active = document.activeElement;
        return active && active !== player && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName);
    }

    window.addEventListener('keydown', (event) => {
        if (ownEvents.has(event) || typingInPage()) return;
        if (event.ctrlKey || event.altKey || event.metaKey) return;

        if (event.key === 'Enter') {
            if (event.repeat) return;
            if (chatting) {
                setChatting(false); // le jeu envoie le message
            } else {
                event.preventDefault();
                event.stopImmediatePropagation();
                stopWalk();
                releaseHeld();
                clickGame(CHAT_FIELD);
                setChatting(true);
            }
            return;
        }
        if (event.code in ARROWS) {
            stopWalk();
            return;
        }
        if (chatting) return;

        const arrow = KEYS[event.code];
        if (arrow) {
            event.preventDefault();
            event.stopImmediatePropagation();
            if (held.has(event.code)) return;
            stopWalk();
            held.set(event.code, arrow);
            sendKey('keydown', arrow);
        } else if (event.key.length === 1) {
            // une autre lettre commence un message
            stopWalk();
            releaseHeld();
            setChatting(true);
        }
    }, true);

    window.addEventListener('keyup', (event) => {
        if (ownEvents.has(event) || !held.has(event.code)) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        sendKey('keyup', held.get(event.code));
        held.delete(event.code);
    }, true);

    window.addEventListener('blur', () => {
        stopWalk();
        releaseHeld();
    });

    // ---- Position du personnage, envoyee par le serveur (position.js)

    let state = null; // derniere position connue
    let updates = 0;
    let socket = null;
    let walkSpeed = 18.4;

    function connect() {
        if (socket && socket.readyState <= 1) return;
        socket = new WebSocket(window.BblPositionUrl);
        socket.onmessage = (message) => {
            state = JSON.parse(message.data);
            state.time = performance.now();
            updates++;
            if (state.speedX && !state.swim) walkSpeed = Math.abs(state.speedX);
        };
        socket.onclose = () => {
            state = null;
            stopWalk();
        };
    }
    connect();

    // La vitesse est en pixels par dixieme de seconde
    function estimate(axis) {
        let speed = axis === 'x' ? state.speedX : state.speedY;
        // Au demarrage, le jeu annonce encore l'ancienne vitesse
        if (axis === 'x' && !state.swim) speed = state.walk * walkSpeed;
        return state[axis] + speed * (performance.now() - state.time) / 100;
    }

    // ---- Souris

    const canvas = () => player.shadowRoot && player.shadowRoot.querySelector('canvas');

    function toGame(event) {
        const rect = player.getBoundingClientRect();
        return [(event.clientX - rect.left) * GAME_WIDTH / rect.width, (event.clientY - rect.top) * GAME_HEIGHT / rect.height];
    }

    function clickGame([x, y]) {
        const target = canvas();
        if (!target) return;
        const rect = player.getBoundingClientRect();
        ['pointermove', 'pointerdown', 'pointerup'].forEach((type) => {
            const event = new PointerEvent(type, {
                clientX: rect.left + x * rect.width / GAME_WIDTH, clientY: rect.top + y * rect.height / GAME_HEIGHT,
                button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerdown' ? 1 : 0,
                pointerId: 1, pointerType: 'mouse', isPrimary: true, bubbles: true, cancelable: true, composed: true
            });
            ownEvents.add(event);
            target.dispatchEvent(event);
        });
    }

    let press = null;
    player.addEventListener('pointerdown', (event) => {
        if (ownEvents.has(event)) return;
        stopWalk();
        press = null;
        if (event.button !== 0 || !canvas()) return;
        const [x, y] = toGame(event);
        const cursor = canvas().style.cursor;
        // Dans le chat, ou dans un champ texte d'une fenetre du jeu
        if (cursor === 'text' || (y > CHAT_FIELD[1] - 12 && x > 15 && x < 297)) {
            releaseHeld();
            setChatting(true);
            return;
        }
        if (y > SCENE_HEIGHT) return;
        setChatting(false);
        // Un curseur en forme de main signale un bouton du jeu
        if (cursor !== 'pointer') press = { x, y, time: performance.now() };
    }, true);

    window.addEventListener('pointerup', (event) => {
        if (ownEvents.has(event) || !press) return;
        const { x, y, time } = press;
        press = null;
        const [upX, upY] = toGame(event);
        if (Math.hypot(upX - x, upY - y) > 8 || performance.now() - time > 500) return; // glisser
        connect();
        walkTo(x, y);
    }, true);

    // ---- Marche vers le point clique

    const TOLERANCE = 8;
    let walk = null; // marche en cours

    function stopWalk() {
        if (!walk) return;
        walk.keys.forEach((arrow) => sendKey('keyup', arrow));
        walk.keys.clear();
        walk = null;
    }

    async function walkTo(screenX, screenY) {
        stopWalk();
        const current = walk = { keys: new Set(), map: null };
        // Le jeu n'annonce sa position qu'au premier mouvement
        if (!state) {
            const arrow = screenX < GAME_WIDTH / 2 ? 'ArrowLeft' : 'ArrowRight';
            hold(current, arrow);
            await wait(80);
            release(current, arrow);
            for (let i = 0; i < 25 && walk === current && !state; i++) await wait(20);
            if (walk !== current) return;
            if (!state) return stopWalk();
        }
        current.map = state.map;

        // Les cartes plus etroites que l'ecran sont centrees, les plus larges defilent avec le personnage
        const { width, height } = state;
        const offsetX = width < GAME_WIDTH ? (width - GAME_WIDTH) / 2
            : Math.min(Math.max(state.x - GAME_WIDTH / 2, 0), width - GAME_WIDTH);
        const offsetY = height > 450 ? Math.min(Math.max(state.y - SCENE_HEIGHT / 2, 0), height - SCENE_HEIGHT) : 0;
        let x = screenX + offsetX;
        const y = screenY + offsetY;
        // Un clic au bord mene a la carte voisine
        if (x < 15) x = -100;
        if (x > width - 15) x = width + 100;

        await moveAxis(current, 'x', x, 'ArrowLeft', 'ArrowRight');
        if (walk === current && state.swim) await moveAxis(current, 'y', y, 'ArrowUp', 'ArrowDown');
        else if (walk === current && y < state.y - 60) {
            await wait(200); // laisse le personnage s'arreter
            await jump(current);
        }
        if (walk === current) stopWalk();
    }

    const active = (current) => walk === current && state && state.map === current.map;

    function hold(current, arrow) {
        if (walk !== current || current.keys.has(arrow)) return;
        current.keys.add(arrow);
        sendKey('keydown', arrow);
    }

    function release(current, arrow) {
        if (walk === current && current.keys.delete(arrow)) sendKey('keyup', arrow);
    }

    // Lache la touche : le jeu envoie alors sa position exacte
    async function releaseAndRead(current, arrow) {
        const before = updates;
        const key = arrow === 'ArrowLeft' || arrow === 'ArrowRight' ? 'walk' : 'jump';
        release(current, arrow);
        for (let i = 0; i < 25 && active(current) && (updates === before || state[key] !== 0); i++) await wait(20);
    }

    async function jump(current) {
        hold(current, 'ArrowUp');
        await wait(300);
        release(current, 'ArrowUp');
        await wait(300);
    }

    async function moveAxis(current, axis, target, less, more) {
        let blocked = 0, corrections = 0;
        while (active(current) && blocked < 4 && corrections < 5) {
            const from = state[axis];
            if (Math.abs(target - from) <= TOLERANCE) return;
            const direction = target > from ? 1 : -1;
            const arrow = direction > 0 ? more : less;
            const start = performance.now();
            hold(current, arrow);
            // Relit la position au moins toutes les 0,8 s pour reperer un obstacle
            while (active(current) && performance.now() - start < (state.swim ? 300 : 800) && (target - estimate(axis)) * direction > 3) await wait(15);
            const duration = performance.now() - start;
            await releaseAndRead(current, arrow);
            if (!active(current)) break;

            if ((state[axis] - from) * direction < 5 && duration > 150) {
                blocked++;
                if (axis === 'x' && !state.swim) {
                    hold(current, arrow);
                    await jump(current);
                    await releaseAndRead(current, arrow);
                }
            } else {
                blocked = 0;
                if (Math.abs(target - state[axis]) < 40) corrections++;
            }
        }
    }
})();
