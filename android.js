/**
 * STARLIFE — Pont avec l'appli Android (chargé en premier)
 * Sans Android (navigateur), rien ne change : la musique se coupe juste quand on quitte l'onglet.
 */
(function () {
    'use strict';
    // On garde la trace de chaque lecteur pour couper la musique quand on quitte l'appli ou pendant une pub
    const lecteurs = [], Natif = window.Audio;
    let coupes = [];
    window.Audio = function (src) { const a = src === undefined ? new Natif() : new Natif(src); lecteurs.push(a); return a; };
    window.Audio.prototype = Natif.prototype;
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) { coupes = lecteurs.filter(a => !a.paused); coupes.forEach(a => a.pause()); }
        else { coupes.forEach(a => a.play().catch(() => {})); coupes = []; }
    });

    const visible = id => { const e = document.getElementById(id); return !!e && getComputedStyle(e).display !== 'none' && !e.classList.contains('hidden'); };
    window.Appli = {
        android: !!window.AndroidBridge,
        // Bouton retour du téléphone : ferme ce qui est ouvert. false = rien à fermer, l'appli passe en arrière-plan.
        retour() {
            try {
                if (window.Compte && Compte.retour()) return true;
                if (visible('share-card-overlay')) { closeShareCard(); return true; }
                if (visible('reset-overlay')) { document.getElementById('reset-overlay').classList.add('hidden'); return true; }
                if (Telephone.joue()) return false;
                if (Telephone.ouvert()) { Telephone.fermer(); return true; }
                if (document.querySelector('.menu-open')) { accueil(); return true; }
                if (document.querySelector('#feuille.show, #roue.show')) { Monde.fermer(); return true; }
            } catch (e) { /* jeu pas encore lancé */ }
            return false;
        }
    };
})();
// Sur Android, la carte s'envoie par le menu de partage du téléphone
if (window.AndroidBridge) document.querySelector('[onclick="telechargerCarte()"]').dataset.l = '["Partager","Share","Compartilhar","Teilen"]';

