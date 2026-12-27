# Blablaland.js

Un retro Open Source développé par la communauté pour la communauté !
Développé par GregVido, Xcoder et Undi.

## Installation


Pour utiliser ce rétro, vous allez avoir besoin de nodejs (https://nodejs.org/en/).  
D'un navigateur récent (Chrome, Edge, Firefox...). Flash Player n'est plus nécessaire.

Une fois téléchargé, exécutez-le et installez-le.  
Créez un dossier, n'importe ou sur votre ordinateur, que vous nommerez 'blablaland.js' pour cet exemple, nous allons en créer un sur le bureau.  
Ouvrez l'invite de commande (windows + r > cmd), et entrez la commande :  
```
cd Desktop\blablaland.js
```
Ensuite, nous allons démarrer le serveur, en effectuant la commande:
```
npm start
```
Enjoy ! Vous pouvez désormer accéder à l'émulateur en allant sur http://localhost avec votre navigateur.

Méthode la plus simple:

	- Téléchargez le pack
	- Allez dans le dossier Serveur
	- Ouvrez launch.bat
	- Enjoy! Votre serveur se lance si nodejs est bien installé
	- Ouvrez http://localhost dans votre navigateur

## Sans Flash Player

Le jeu n'utilise plus ni Flash Player ni Ruffle : chaque ancien fichier .swf a été converti en JavaScript (`skin.swf` est devenu `skin.js`, `map.swf` est devenu `map.js`...).

- `Server/site-web/moteur/` : le moteur qui dessine le jeu dans un canvas, joue les sons et relie le clavier, la souris et le réseau.
- `Server/site-web/data/media/` : les images et les sons extraits, partagés entre tous les fichiers.
- `Server/tools/convert/` : le convertisseur. Pour ajouter un ancien fichier, déposez le .swf à sa place dans `site-web` (par exemple `site-web/data/skin/700/skin.swf`), puis lancez dans le dossier Server : `node tools/convert/convert.js site-web`. Le .swf peut ensuite être supprimé.

Les .swf d'origine restent disponibles dans l'historique git (branche `navigateur-sans-flash`).

Un navigateur ne peut pas ouvrir de socket TCP : le trafic du jeu passe par un WebSocket, `/socket/<port>`, sur le port du site, puis le serveur le relaie vers l'univers (12301 à 12303, voir `Server/relay.js`).  
Pour jouer à distance, seul le port du site (80) doit donc être ouvert. Derrière un reverse proxy, pensez à autoriser les WebSocket.

## NEWS v0.0.4.4
	- Ajout des pouvoirs (certains bugs)
	- Ajout des montures
 	- Ajout des maisons
  	- La console devrait fonctionner
   	- Passage au SQLITE au lieu de json (utilisez sqlite browser pour editer : https://sqlitebrowser.org/dl/ )
   	- Anti-spam
    	- Liste d'ami
     	- Amélioration de la sécurité (légérement)
     	- Certains mini-jeux fonctionnent mais peuvent bugger
      	- Ajout de la boutique	

## NEWS v0.0.4.3

	- Ajout du sélecteur de skins officiel de Blablaland
	- Fix du Skinviewer, sur toutes les pages (again)
	- Retrait de l'anti-mod par défaut, crash sur certains serveurs
	- Ajout d'une clé d'encryption pour protéger les mots de passe (changez là!)
	- Retrait de bugs sur le site et sur le serveur
	- Nettoyage partiel du code

## NEWS v0.0.4.2

	- Ajout de la BDD complète des skins (Noms + Descriptions)
	- Fix du Skinviewer, sur toutes les pages
	- Menu amélioré de changement de skin, avec noms et infos
	- Ajout de plusieurs outils pour facilité l'import/export des skins et leurs couleurs
	- Ajout d'un plus beau formulaire d'inscription (à l'arrache)
	- Préparation pour d'autres features.... si j'ai pas la flemme
	
## NEWS v0.0.4.1

	- Ajout du launcher open-blablaland modifié par Yovach
	- Ajout de l'interface graphique du site par Feavy
	- Ajout d'une page de changement de skin
	- Ajout d'une page d'inscription
	- Ajout de mon mod Blablaland 2016 à l'id skin 999 (/cmd / /help pour les commandes de tests)
	- Ajout de skinviewer, pour voir notre perso sur le site
	- Ajout de quelques skins de blablaland.fun (id > 700)
	- Ajout de 2 .bat pour vous faciliter la vie

## NEWS v0.0.4

    - Ajoût d'un paramètre "ip" dans config.json qui faut renseigner par l'ip du serveur.
    - Réparation de nombreux bug

## NEWS v0.0.3

    - Ajoût d'un client pour activer flash player
    - Ajoût de nouvelle option au config.json

## NEWS v0.0.2

    - Ajoût du respawn
    - Ajoût du tp à la bonne position (par mémoire donc pas sûr à 100% ¯\_(ツ)_/¯)
    - Ajoût du dodo
    - Ajoût d'un fichier config.json pour configuer quelques paramètre de votre serveur.
    - Ajoût d'un système de mise à jour, qui vérifie la version de votre émulateur.
    - Les bobombes tuent les joueurs
    - Map protégé contre les bobombes
    - Téléportation entre planète impossible
    - Fusé de la base1 fonctionnel
    - Protection basique des mods activé

## Config.json
Le config.json est un petit fichier qui permettra de paramétrer votre serveur.  
Il se trouve dans le dossier Server, voici le fonctionnement:

```json
{
    "allowTouriste":"true", 
    "msgErrorTouriste":"Les touristes ont été bloqué.",
    "showPacketsType":"true",
    "allowEditSkinId": "true",
    "allowEditSkinColor": "true"
}
```
À noter que pour désactiver une règle, vous avez juste à remplacer "true" par "false".

Si le site est derrière un reverse proxy (nginx...), ajoutez `"trustProxy": "true"` : le serveur lira l'adresse des joueurs dans `X-Forwarded-For` pour limiter les essais de connexion. Ne l'activez pas sans proxy, sinon la limite serait contournable.

## Client

Le client est le même que celui de blablaland.fun.  
Le client (Flash player inclu) n'est plus nécessaire pour jouer.  
Un fichier .bat vous permet de lancer le serveur directement.  
ngrok vous permet de partager votre serveur publiquement, <a href="https://ngrok.com/">plus d'info...<a>

## Clés secrètes

Au premier démarrage, le serveur crée `Server/secrets.json` avec ses propres clés. Ne le partagez pas et ne le mettez pas sur git.  
Si votre base contient des comptes créés avant ce fichier, copiez la valeur de l'ancienne variable `private_key` de `server.js` dans `legacyPasswordKey` : ils seront convertis à leur prochaine connexion.

## Comptes

Aucun compte n'est fourni : créez le vôtre depuis l'onglet Inscription.  
Pour le passer administrateur, mettez son champ `grade` à 800 ou plus dans la table `users` de `Server/bbl.db` (avec https://sqlitebrowser.org/dl/), puis reconnectez-vous.
