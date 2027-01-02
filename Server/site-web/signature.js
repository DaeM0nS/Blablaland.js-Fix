/*
 * Boutons de mise en forme de la signature : ajoutent les balises autour du texte choisi.
 */
(function () {
    const champ = document.getElementById('signature');

    function entourer(avant, apres) {
        const { selectionStart: debut, selectionEnd: fin } = champ;
        const choisi = champ.value.slice(debut, fin);
        champ.setRangeText(avant + choisi + apres, debut, fin, 'end');
        champ.focus();
        champ.setSelectionRange(debut + avant.length, debut + avant.length + choisi.length);
    }

    document.querySelectorAll('[data-balise]').forEach((bouton) => bouton.addEventListener('click', () => {
        const balise = bouton.dataset.balise;
        entourer('[' + balise + ']', '[/' + balise.split('=')[0] + ']');
    }));
    document.querySelectorAll('[data-smiley]').forEach((bouton) => bouton.addEventListener('click', () => {
        champ.setRangeText(bouton.dataset.smiley + ' ', champ.selectionEnd, champ.selectionEnd, 'end');
        champ.focus();
    }));
    document.getElementById('couleur-texte').addEventListener('change', (event) => entourer('[color=' + event.target.value + ']', '[/color]'));
})();
