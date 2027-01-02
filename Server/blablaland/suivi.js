/*
 * Suivi de joueurs, par la console ou par les amis (qui ne voient que l'arrivee, la carte et le depart).
 * Dans la console, chaque fenetre ouverte surveille un compte (uid), une adresse (ip)
 * ou une connexion (pid), et recoit ses deplacements et ses messages.
 */
const GlobalProperties = require('./bbl/GlobalProperties.js');
const SocketMessage = require('./client/SocketMessage.js');

class Suivi {
    constructor() {
        this.liste = []; // { membre, ip, uid, pid, ami, carte, messages }
    }

    /**
     * Enregistre un suivi, ou change ce qu'il surveille.
     * @param clients joueurs de tous les univers
     */
    ajouter(membre, cible, clients) {
        const droits = membre.server.conf.console;
        if (cible.ip && !droits.autorise(membre.grade, 'VIEWIP')) return;
        let suivi = this.trouver(membre, cible);
        if (!suivi) this.liste.push(suivi = { membre, ip: cible.ip, uid: cible.uid, pid: cible.pid, ami: !membre.isConsole });
        suivi.carte = cible.carte;
        suivi.messages = cible.messages && !suivi.ami;
        const p = this.message(suivi, 4);
        p.bitWriteBoolean(suivi.carte);
        for (const client of clients) {
            if (!this.concerne(suivi, client) || client.firstmap) continue;
            p.bitWriteBoolean(true);
            this.ecrireJoueur(p, suivi, client);
        }
        p.bitWriteBoolean(false);
        membre.send(p);
    }
    retirer(membre, cible) {
        this.liste = this.liste.filter((suivi) => suivi != this.trouver(membre, cible));
    }
    fermer(membre) {
        this.liste = this.liste.filter((suivi) => suivi.membre != membre);
    }
    trouver(membre, { ip, uid, pid }) {
        return this.liste.find((suivi) => suivi.membre == membre && suivi.ip == ip && suivi.uid == uid && suivi.pid == pid);
    }

    concerne(suivi, client) {
        if (client.isConsole) return false;
        if (suivi.uid) return client.uid == suivi.uid;
        if (suivi.pid) return client.pid == suivi.pid;
        return !!suivi.ip && client.ip == suivi.ip && this.voitIp(suivi.membre, client);
    }
    voitIp(membre, client) {
        return membre.server.conf.console.autorise(membre.grade, 'VIEWIP') && (client.grade < membre.grade || client.uid == membre.uid);
    }

    // La console retrouve la fenetre avec les memes ip, uid et pid que dans sa demande
    message(suivi, stype) {
        const p = new SocketMessage(7, stype);
        p.bitWriteUnsignedInt(32, suivi.ip);
        p.bitWriteUnsignedInt(GlobalProperties.BIT_USER_ID, suivi.uid);
        p.bitWriteUnsignedInt(GlobalProperties.BIT_USER_PID, suivi.pid);
        return p;
    }
    ecrireCible(p, client) {
        p.bitWriteUnsignedInt(GlobalProperties.BIT_USER_PID, client.pid);
        p.bitWriteUnsignedInt(GlobalProperties.BIT_SERVER_ID, client.serverId);
    }
    ecrireJoueur(p, suivi, client) {
        this.ecrireCible(p, client);
        p.bitWriteBoolean(true);
        p.bitWriteUnsignedInt(GlobalProperties.BIT_USER_ID, client.uid);
        p.bitWriteUnsignedInt(32, !suivi.ami && this.voitIp(suivi.membre, client) ? client.ip : 0);
        p.bitWriteUnsignedInt(GlobalProperties.BIT_GRADE, client.grade);
        p.bitWriteUnsignedInt(GlobalProperties.BIT_SKIN_ID, client.mainUser.skinId);
        p.bitWriteString(client.pseudo);
        p.bitWriteString(suivi.ami ? '' : client.login || '');
        for (let i = 0; i < 10; i++) p.bitWriteUnsignedInt(8, client.mainUser.skinColor[i]);
        p.bitWriteBoolean(suivi.carte);
        if (suivi.carte) p.bitWriteUnsignedInt(GlobalProperties.BIT_MAP_ID, client.mapId);
    }

    envoyer(client, stype, filtre, ecrire) {
        for (const suivi of this.liste) {
            if (!this.concerne(suivi, client) || (filtre && !filtre(suivi))) continue;
            const p = this.message(suivi, stype);
            ecrire(p, suivi);
            suivi.membre.send(p);
        }
    }
    // Arrivee en jeu ou changement de carte
    carte(client, arrivee) {
        this.envoyer(client, 1, (suivi) => arrivee || suivi.carte, (p, suivi) => this.ecrireJoueur(p, suivi, client));
    }
    depart(client) {
        this.envoyer(client, 2, null, (p) => this.ecrireCible(p, client));
    }
    parole(client, texte) {
        this.envoyer(client, 3, (suivi) => suivi.messages, (p) => {
            this.ecrireCible(p, client);
            p.bitWriteBoolean(false); // html
            p.bitWriteBoolean(false); // modo
            p.bitWriteUnsignedInt(3, client.sex);
            p.bitWriteString(texte);
        });
    }
    // Message prive, recu ou envoye par ce joueur
    prive(client, recu, pseudo, texte) {
        this.envoyer(client, 5, ({ messages, membre }) => messages && membre.server.conf.console.autorise(membre.grade, 'TRACKMP'), (p) => {
            this.ecrireCible(p, client);
            p.bitWriteBoolean(false); // html
            p.bitWriteBoolean(false); // modo
            p.bitWriteBoolean(recu);
            p.bitWriteString(pseudo);
            p.bitWriteString(texte);
        });
    }
    grade(client) {
        this.envoyer(client, 6, null, (p) => {
            this.ecrireCible(p, client);
            p.bitWriteUnsignedInt(GlobalProperties.BIT_GRADE, client.grade);
        });
    }
    /*
     * Previent les membres qui suivent deja ce compte qu'un autre s'y met. Un membre peut
     * le cacher en dessous du grade regle dans la fenetre "Secret".
     */
    annoncer(membre, uid) {
        const visible = (de, a) => a.grade >= de.secretPoursuite;
        const texte = (suivi, auteur) => {
            const p = this.message(suivi, 7);
            p.bitWriteString(`${auteur.pseudo} suit aussi ce joueur.`);
            suivi.membre.send(p);
        };
        const moi = this.liste.find((suivi) => suivi.membre == membre && suivi.uid == uid && !suivi.ami);
        for (const suivi of this.liste) {
            if (suivi.uid != uid || suivi.membre == membre || suivi.ami) continue;
            if (visible(membre, suivi.membre)) texte(suivi, membre);
            if (moi && visible(suivi.membre, membre)) texte(moi, suivi.membre);
        }
    }
}

module.exports = Suivi;
