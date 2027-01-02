/*
 * Deplacement au clavier (ZQSD), a la souris (clic dans le decor) ou au doigt (fleches a l'ecran).
 *
 * Le jeu ne connait que les fleches : ce script les appuie a la place du joueur.
 * Deux modes, car le champ de chat du jeu recoit toutes les lettres tapees :
 *   - deplacement : ZQSD font bouger le personnage ;
 *   - chat : le clavier ecrit dans le chat, jusqu'a l'envoi du message ou un clic dans le decor.
 */
(function () {
    const player = document.getElementById('DIV_TCHAT');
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
    let touchArrows = false; // fleches affichees sur l'ecran du jeu
    function setChatting(value) {
        chatting = value;
        help.textContent = value
            ? 'Mode chat : Entrée pour envoyer, ou clique dans le décor pour te déplacer.'
            : touchArrows ? 'Déplacement : flèches à l\'écran. Clique sur leur icône pour revenir au clic dans le décor.'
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
        return active && !player.contains(active) && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName);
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

    // Tant qu'un message est commence, le jeu garde gauche et droite pour le champ de chat
    function freeArrows() {
        const domain = window.Bbl && Bbl.mainDomain;
        const game = domain && domain.bbl$GlobalProperties && domain.bbl$GlobalProperties.mainApplication;
        if (game && game.userInterface) game.userInterface._interfaceMoveLiberty = true;
    }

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

    const canvas = () => player.querySelector('canvas');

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
        if (cursor !== 'pointer' && !touchArrows) press = { x, y, time: performance.now() };
    }, true);

    window.addEventListener('pointerup', (event) => {
        if (ownEvents.has(event) || !press) return;
        const { x, y, time } = press;
        press = null;
        const [upX, upY] = toGame(event);
        if (Math.hypot(upX - x, upY - y) > 8 || performance.now() - time > 500) return; // glisser
        connect();
        freeArrows();
        walkTo(x, y);
    }, true);

    // ---- Fleches a l'ecran, pour les telephones

    const pad = document.getElementById('fleches');
    const padButton = document.getElementById('bouton-fleches');
    const fingers = new Map(); // doigt pose -> fleche appuyee

    // Une fleche reste enfoncee tant qu'un doigt au moins est dessus
    function pressArrow(pointerId, arrow) {
        const before = fingers.get(pointerId);
        if (before === arrow) return;
        fingers.delete(pointerId);
        if (before && ![...fingers.values()].includes(before)) sendKey('keyup', before);
        if (arrow) {
            const already = [...fingers.values()].includes(arrow);
            fingers.set(pointerId, arrow);
            if (!already) sendKey('keydown', arrow);
        }
        for (const element of pad.querySelectorAll('[data-fleche]')) {
            element.classList.toggle('appuyee', [...fingers.values()].includes(element.dataset.fleche));
        }
    }
    function releaseFingers() {
        for (const pointerId of [...fingers.keys()]) pressArrow(pointerId, null);
    }
    function arrowUnder(event) {
        const element = document.elementFromPoint(event.clientX, event.clientY);
        const target = element && element.closest('[data-fleche]');
        return target ? target.dataset.fleche : null;
    }
    function setTouchArrows(value) {
        touchArrows = value;
        stopWalk();
        releaseFingers();
        pad.hidden = !value;
        padButton.setAttribute('aria-pressed', value);
        padButton.title = value ? 'Masquer les flèches' : 'Se déplacer avec des flèches à l\'écran';
        localStorage.setItem('fleches', value ? '1' : '');
        setChatting(chatting);
    }

    pad.addEventListener('pointerdown', (event) => {
        const arrow = arrowUnder(event);
        if (!arrow || event.button !== 0) return;
        event.preventDefault();
        if (chatting) { // referme aussi le clavier du telephone
            if (player.contains(document.activeElement)) document.activeElement.blur();
            setChatting(false);
        }
        freeArrows();
        pad.setPointerCapture(event.pointerId); // le doigt peut glisser d'une fleche a l'autre
        pressArrow(event.pointerId, arrow);
    });
    pad.addEventListener('pointermove', (event) => {
        if (fingers.has(event.pointerId)) pressArrow(event.pointerId, arrowUnder(event) || fingers.get(event.pointerId));
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        pad.addEventListener(type, (event) => pressArrow(event.pointerId, null));
    }
    pad.addEventListener('contextmenu', (event) => event.preventDefault()); // appui long
    window.addEventListener('blur', releaseFingers);
    padButton.addEventListener('click', () => {
        setTouchArrows(!touchArrows);
        if (touchArrows) pad.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); // petits ecrans
        padButton.blur(); // le clavier revient au jeu
    });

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

    setTouchArrows(localStorage.getItem('fleches') == '1');
})();
