/*
 * Page du jeu : couleur de fond, mode light et compteurs du haut de page.
 */
(function () {
    // ---- Couleur de fond, gardee pour la prochaine visite
    const couleur = document.getElementById('couleur-fond');
    const enregistree = localStorage.getItem('couleurFond');
    if (enregistree) {
        couleur.value = enregistree;
        document.body.style.backgroundColor = enregistree;
    }
    couleur.addEventListener('input', () => {
        document.body.style.backgroundColor = couleur.value;
        localStorage.setItem('couleurFond', couleur.value);
    });

    // ---- Mode light : seulement le jeu, sans recharger la partie
    const bouton = document.getElementById('mode-light');
    function light(actif) {
        document.body.classList.toggle('light', actif);
        bouton.textContent = actif ? 'Mode normal' : 'Mode light';
        localStorage.setItem('modeLight', actif ? '1' : '');
    }
    light(localStorage.getItem('modeLight') == '1');
    bouton.addEventListener('click', () => {
        light(!document.body.classList.contains('light'));
        bouton.blur(); // le clavier revient au jeu
    });

    // ---- Appeles par le jeu quand les valeurs changent
    const afficher = (id) => (valeur) => {
        const element = document.getElementById(id);
        if (element) element.textContent = Number(valeur).toLocaleString('fr-FR');
    };
    window.bblinfos_setNBC = afficher('online');
    window.bblinfos_setBBL = afficher('login-bbl');
    window.bblinfos_setXP = afficher('login-xp');
    window.bblinfos_setAmis = (enLigne, total) => {
        const element = document.getElementById('login-amis');
        if (element) element.textContent = `${enLigne}/${total}`;
    };
})();
