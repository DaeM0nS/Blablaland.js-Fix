/*
 * Envoi des images (avatar, news). Avec data-cote, l'image est recadree en carre avant l'envoi.
 */
(function () {
    // Les GIF sont envoyes tels quels, pour garder leur animation
    async function recadrer(fichier, cote) {
        const image = await createImageBitmap(fichier);
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = cote * 2; // net sur les ecrans haute densite
        const taille = Math.min(image.width, image.height);
        canvas.getContext('2d').drawImage(image, (image.width - taille) / 2, (image.height - taille) / 2, taille, taille, 0, 0, canvas.width, canvas.height);
        return new Promise((ok) => canvas.toBlob(ok, 'image/png'));
    }

    document.querySelectorAll('.envoi').forEach((form) => {
        const erreur = form.querySelector('.erreur-envoi');
        const bouton = form.querySelector('button');
        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            erreur.textContent = '';
            bouton.disabled = true;
            try {
                let fichier = form.querySelector('input').files[0];
                if (form.dataset.cote && fichier.type != 'image/gif') {
                    fichier = await recadrer(fichier, Number(form.dataset.cote)).catch(() => { throw new Error('Cette image est illisible.'); });
                }
                if (fichier.size > form.dataset.max) throw new Error('L\'image est trop lourde, ' + Math.round(form.dataset.max / 1024) + ' ko maximum.');
                const reponse = await fetch(form.dataset.url, { method: 'POST', headers: { 'Content-Type': fichier.type }, body: fichier });
                const resultat = await reponse.json().catch(() => ({ erreur: 'Erreur du serveur, réessaie plus tard.' }));
                if (resultat.erreur) throw new Error(resultat.erreur);
                location.href = resultat.page;
            } catch (e) {
                erreur.textContent = e.message;
                bouton.disabled = false;
            }
        });
    });
})();
