/**
 * STARLIFE — Les plateaux photo du réseau social
 * Chaque plateau est un petit décor 3D : stage3d.js y place de vrais personnages et prend la photo (ou la vidéo).
 *
 * ciel, sol, mer, mur : couleurs. o : objets [modèle, { h ou l : taille, x, y, z, ry }].
 * a : personnages [x, z, rotation, geste, objet en main, taille de l'objet]. b : animaux [modèle, hauteur, x, z, rotation].
 * cam : [x, y, z de l'appareil, x, y, z du point visé]. vid : fait une vidéo. lum : lumières [couleur, force, x, y, z].
 */
(function () {
    'use strict';
    const v = (n, x, z, ry = 0, k = 4) => ['ville/building_' + n, { k, x, z, ry, loin: true }];
    const rue = [v('A', -9, -13), v('D', -1, -13), v('G', 7, -13)];
    const VERT = '#9CC77F', JOUR = '#BFE3F2', SOIR = '#F2B48C', NUIT = '#16234A';
    const monument = (id, h, z, ciel = JOUR) => ({ ciel, sol: '#DCCFB4', o: [[id, { h, x: 1.2, z, loin: true }], ['fleur', { h: .5, x: -1.3, z: -1 }]], a: [[-.45, 1.7, 8, 'selfie']], cam: [.1, 1.45, 5.2, .1, 1.75, 0] });

    window.PLATEAUX = {
        plage: { ciel: '#9ED8F0', sol: '#EFD9A7', mer: 1, o: [['palmier', { h: 5.5, x: -2.6, z: -3.4 }], ['parasol', { h: 2.2, x: 1.7, z: -1.6 }], ['ballonplage', { h: .4, x: -1, z: .5 }]], a: [[0, .2, 0, 'fete']] },
        surf: { ciel: '#9ED8F0', sol: '#EFD9A7', mer: 1, o: [['surf', { l: 2.2, x: -.2, z: .9, ry: 12 }], ['bateau', { l: 6, x: 6, z: -22, loin: true }], ['palmier', { h: 6, x: 3, z: -4 }]], a: [[.2, .3, -10, 'telephone']] },
        cuisine: { mur: '#CFE3E6', plancher: '#B98B60', o: [['frigo', { h: 1.85, x: -1.5, z: -1.6 }], ['cuisiniere', { h: .95, x: -.3, z: -1.6 }], ['evier', { h: 1, x: .8, z: -1.6 }], ['meubles/table_medium', { k: .65, x: 0, z: .75 }], ['gateau', { h: .32, x: .15, y: .66, z: .8 }], ['banane', { l: .25, x: -.4, y: .66, z: .9 }]], a: [[0, -.15, 0, 'clavier']] },
        repas: { mur: '#C9543F', plancher: '#9A6B45', o: [['meubles/table_medium', { k: .65, x: 0, z: .8 }], ['ramen', { l: .36, x: -.35, y: .66, z: .85 }], ['pizza', { l: .45, x: .35, y: .66, z: .9 }], ['plante', { h: 1.3, x: -1.5, z: -1.7 }], ['lampe', { h: 1.7, x: 1.5, z: -1.7 }]], a: [[0, -.05, 0, 'manger', 'burger', .16]], cam: [0, 1.5, 3.9, 0, 1.1, 0] },
        cafe: { mur: '#E7C79B', plancher: '#8B5E3C', o: [['meubles/table_small', { k: .65, x: .1, z: .8 }], ['donut', { l: .24, x: .2, y: .66, z: .85 }], ['ordinateur', { l: .36, x: -.2, y: .66, z: .75, ry: 180 }], ['plante', { h: 1.3, x: 1.4, z: -1.6 }], ['machinecafe', { h: .5, x: -1.3, y: .9, z: -1.7 }], ['meubles/cabinet_medium', { k: .8, x: -1.3, z: -1.7 }]], a: [[0, 0, 0, 'boire', 'tasse', .13]], cam: [0, 1.5, 3.9, 0, 1.1, 0] },
        scene: { ciel: '#1B1440', sol: '#2B2160', vid: 1, o: [['enceinte', { h: 1.9, x: -1.9, z: -1.2, ry: 15 }], ['enceinte', { h: 1.9, x: 1.9, z: -1.2, ry: -15 }], ['batterie', { h: 1.4, x: 0, z: -2.6 }], ['projecteur', { h: 1.7, x: -3, z: -2.6, ry: 25 }], ['projecteur', { h: 1.7, x: 3, z: -2.6, ry: -25 }]], a: [[0, .3, 0, 'micro', 'micromain', .24]], lum: [['#FF3FA4', 22, -2, 2.6, 1], ['#36D6FF', 22, 2, 2.6, 1]], soleil: 1.4 },
        guitare: { ciel: SOIR, sol: '#D8A878', o: [...rue, ['ville/streetlight', { k: 4, x: 1.8, z: -2 }], ['enceinte', { h: .8, x: -1.2, z: -.3, ry: 20 }]], a: [[.1, .3, 0, 'micro', 'micromain', .24]], soleil: 2.2 },
        studio: { mur: '#2F5563', plancher: '#8C6A4F', o: [['micro', { h: 1.6, x: -.55, z: .5 }], ['enceinte', { h: 1.2, x: -1.6, z: -1.5 }], ['enceinte', { h: 1.2, x: 1.6, z: -1.5 }], ['piano', { h: 1.2, x: .2, z: -1.6 }]], a: [[.15, .1, -12, 'micro']], lum: [['#FFB81C', 10, 2, 2.4, 0], ['#FF6A5A', 8, -2, 2.4, 0]] },
        dj: { ciel: '#12082A', sol: '#241148', vid: 1, o: [['meubles/table_medium', { k: .8, x: 0, z: .7 }], ['dj', { l: 1.1, x: 0, y: .81, z: .7 }], ['enceinte', { h: 1.9, x: -1.8, z: -.9 }], ['enceinte', { h: 1.9, x: 1.8, z: -.9 }], ['ballons', { h: 1.8, x: 0, z: -2.4 }]], a: [[0, -.1, 0, 'platines', 'casque', 0]], lum: [['#36D6FF', 24, -2, 2.6, 1], ['#FF3FA4', 24, 2, 2.6, 1]], soleil: 1.2 },
        danse: { ciel: '#2A1550', sol: '#7A3BC8', vid: 1, o: [['enceinte', { h: 1.6, x: -1.8, z: -1.8 }], ['enceinte', { h: 1.6, x: 1.8, z: -1.8 }], ['ballons', { h: 1.7, x: 0, z: -2.8 }]], a: [[0, .2, 0, 'afro']], lum: [['#FF3FA4', 22, -2, 2.6, 1.4], ['#FFC93C', 18, 2, 2.6, 1.4]], soleil: 1.8 },
        dansevue: { ciel: JOUR, sol: '#C9BBA2', vid: 1, o: [...rue, ['skate', { h: .13, x: 1, z: .2, ry: 40 }]], a: [[0, .2, 0, 'tube']] },
        vague: { ciel: SOIR, sol: '#EFD9A7', mer: 1, vid: 1, o: [['palmier', { h: 5.5, x: 2.6, z: -3.6 }]], a: [[0, .2, 0, 'vague']], soleil: 2.2 },
        foot: { ciel: JOUR, sol: VERT, vid: 1, o: [['but', { h: 2.2, x: 0, z: -3.6 }], ['ballon', { h: .24, x: .5, z: .7 }], ['arbres', { h: 5, x: -5, z: -11, loin: true }], ['arbres', { h: 5.6, x: 4, z: -12, loin: true }]], a: [[0, .1, 0, 'course']] },
        coupe: { ciel: JOUR, sol: VERT, o: [['but', { h: 2.2, x: 0, z: -4 }], ['trophee', { h: .8, x: -.8, z: .5 }], ['ballon', { h: .26, x: .8, z: .7 }]], a: [[0, .1, 0, 'fete']] },
        basket: { ciel: JOUR, sol: '#C9764B', vid: 1, o: [['panier', { h: 3.1, x: 1.2, z: -2.6, ry: -25 }], ...rue], a: [[-.2, .3, 15, 'lancer', 'ballon', .24]] },
        gym: { mur: '#3C6E8F', plancher: '#4A4F57', vid: 1, o: [['tapis', { h: 1.4, x: -1.4, z: -1.4 }], ['kettlebell', { h: .32, x: 1, z: .5 }], ['ballonplage', { h: .7, x: 1.5, z: -1.3 }]], a: [[0, .2, 0, 'halteres']] },
        yoga: { ciel: SOIR, sol: '#EFD9A7', mer: 1, o: [['tapisgym', { h: .012, x: 0, y: .02, z: .1 }], ['palmier', { h: 5.5, x: -2.8, z: -3.6 }]], a: [[0, .1, 0, 'yoga']], soleil: 2.4 },
        chien: { ciel: JOUR, sol: VERT, o: [['arbres', { h: 5, x: 3, z: -7, loin: true }], ['fontaine', { h: 2.2, x: -1.8, z: -4 }], ['fleur', { h: .5, x: 1.4, z: -.7 }]], a: [[-.3, .1, 8, 'fete']], b: [['husky', .75, .6, .5, -25]], cam: [0, 1.2, 4.6, 0, .95, 0] },
        chat: { mur: '#F2C6B4', plancher: '#A97B52', o: [['canape', { l: 1.9, x: 0, z: -1.2 }], ['plante', { h: 1.2, x: 1.6, z: -1.6 }]], a: [[-.35, .1, 8, 'telephone', 'telephone', .16]], b: [['chat', .36, .5, .6, -20]], cam: [0, 1.2, 4.2, 0, .95, 0] },
        cheval: { ciel: JOUR, sol: '#8FC46B', o: [['arbres', { h: 5, x: -4, z: -10, loin: true }], ['maison', { h: 4.6, x: 5, z: -14, loin: true }]], a: [[-.75, .5, 15, 'fete']], b: [['cheval', 1.8, .65, -.4, -30]], cam: [0, 1.4, 5.6, 0, 1.1, 0] },
        elephant: { ciel: '#F5D9A0', sol: '#C9B06A', o: [['elephant', { h: 2.7, x: .9, z: -1.9, ry: -25 }], ['arbres', { h: 5, x: -4, z: -11, loin: true }]], a: [[-.7, .7, 10, 'selfie']], cam: [0, 1.5, 5.6, 0, 1.25, 0] },
        perroquet: { ciel: '#BDE8D2', sol: '#7FB56A', o: [['perroquet', { h: .55, x: .55, y: 1.05, z: .3, ry: -20 }], ['lampadaire', { h: 1.05, x: .55, z: .3 }], ['palmier', { h: 5.5, x: -2.4, z: -3 }], ['rio', { h: 14, x: 5, z: -40, loin: true }]], a: [[-.35, .2, 15, 'telephone', 'telephone', .16]], cam: [0, 1.45, 4, 0, 1.2, 0] },
        gateau: { mur: '#F7C6D5', plancher: '#E9DDD0', o: [['ballons', { h: 1.8, x: -1.4, z: -1.3 }], ['ballons', { h: 1.7, x: 1.5, z: -1.5 }], ['meubles/table_medium', { k: .65, x: 0, z: .8 }], ['anniversaire', { h: .4, x: 0, y: .66, z: .8 }]], a: [[0, 0, 0, 'fete']], cam: [0, 1.5, 4.2, 0, 1.15, 0] },
        fete: { ciel: SOIR, sol: '#D9B98C', o: [['roue', { h: 15, x: 3.4, z: -26, loin: true }], ['ballons', { h: 1.7, x: -1.4, z: -1 }], ['foodtruck', { h: 2.8, x: -4, z: -5, ry: 35 }]], a: [[.2, .3, 0, 'fete']], soleil: 2.4, cam: [0, 1.3, 5, .1, 1.5, 0] },
        livre: { ciel: JOUR, sol: VERT, o: [['hamac', { h: 1.3, x: 0, z: -.9 }], ['arbres', { h: 5, x: -2.8, z: -4 }], ['arbres', { h: 5, x: 3, z: -5 }]], a: [[.1, .5, 0, 'boire', 'soda', .16]] },
        montgolfiere: { ciel: '#BFE3F2', sol: '#A8CF86', o: [['montgolfiere', { h: 7, x: 1.9, z: -8, loin: true }], ['montgolfiere', { h: 5, x: -6, y: 5, z: -26, loin: true }]], a: [[-.55, 1.1, 8, 'selfie']], cam: [0, 1.4, 5.2, 0, 1.75, 0] },
        avion: { ciel: '#CFE6F2', sol: '#8F979C', o: [['avion', { l: 13, x: 1, z: -11, ry: 25, loin: true }], ['sacados', { h: .55, x: .6, z: .5 }]], a: [[-.3, .5, 6, 'fete']], cam: [0, 1.3, 5.2, 0, 1.4, 0] },
        helico: { ciel: '#CFE6F2', sol: '#8F979C', o: [['helico', { h: 3, x: .9, z: -4.6, ry: -35 }]], a: [[-.4, .5, 6, 'telephone']], cam: [0, 1.3, 5.4, 0, 1.35, 0] },
        limousine: { ciel: NUIT, sol: '#4B5563', o: [...rue, ['limousine', { h: 1.4, x: .4, z: -1.8, ry: 0 }], ['ville/streetlight', { k: 4, x: -2, z: -3.4 }]], a: [[0, .6, 0, 'telephone']], lum: [['#FFC777', 26, -1.5, 3, 1.6], ['#FFB81C', 14, 2, 2.4, 1.4]], soleil: 1 },
        cabriolet: { ciel: SOIR, sol: '#C9BBA2', o: [['cabriolet', { h: 1.35, x: .5, z: -1.3, ry: -28 }], ['palmier', { h: 6, x: -2.4, z: -4 }], ['palmier', { h: 6, x: 3.6, z: -6 }]], a: [[-.8, .7, 12, 'fete']], soleil: 2.4, cam: [0, 1.35, 5.4, 0, 1.05, 0] },
        moto: { ciel: SOIR, sol: '#8F8A84', o: [['moto', { h: 1.15, x: .7, z: -.2, ry: -40 }], ...rue], a: [[-.6, .4, 12, 'telephone']], soleil: 2.4 },
        skate: { ciel: JOUR, sol: '#C4BEB2', vid: 1, o: [...rue, ['skate', { h: .13, x: .1, z: .6, ry: 90 }], ['ville/bench', { k: 4, x: -2, z: -2 }]], a: [[0, .1, 30, 'vague']] },
        mode: { mur: '#F2E6D8', plancher: '#D8B48C', o: [['vestiaire', { l: 2.6, x: -.9, z: -1.6 }], ['miroir', { h: 1.8, x: 1.4, z: -1.6 }], ['sac', { h: .4, x: .7, z: .6, ry: 20 }]], a: [[0, .2, 0, 'telephone']] },
        podium: { ciel: '#2B1740', sol: '#F3EDE4', vid: 1, o: [['projecteur', { h: 1.8, x: -2.2, z: -1.6, ry: 25 }], ['projecteur', { h: 1.8, x: 2.2, z: -1.6, ry: -25 }], ['fleur', { h: .6, x: -1.2, z: -.2 }], ['fleur', { h: .6, x: 1.2, z: -.2 }]], a: [[0, .3, 0, 'tube']], lum: [['#FF9AD0', 18, -2, 2.6, 1.4], ['#FFE3B8', 20, 2, 2.6, 1.4]], soleil: 1.8 },
        gamer: { mur: '#2B3F86', plancher: '#5A4A7A', o: [['borne', { h: 1.8, x: -1.2, z: -1.3, ry: 0 }], ['borne', { h: 1.8, x: 1.2, z: -1.3, ry: 0 }], ['tele', { h: .8, x: 0, y: .6, z: -1.7 }]], a: [[0, .2, 0, 'fete']], lum: [['#FF5FA2', 14, -2, 2.4, .6], ['#4BE0FF', 14, 2, 2.4, .6]], soleil: 1.8 },
        cinema: { ciel: '#3B1220', sol: '#8C1F2E', o: [['camera', { h: 1.5, x: 1.3, z: -.2, ry: -140 }], ['projecteur', { h: 1.9, x: -1.6, z: -1, ry: 30 }], ['fauteuil', { h: 1.2, x: .9, z: -1.7, ry: -15 }], ['projecteur', { h: 1.9, x: 2.2, z: -1.8, ry: -30 }]], a: [[-.2, .3, 6, 'parle']], lum: [['#FFE3B8', 20, -2, 2.6, 1.6], ['#FFC777', 14, 2, 2.6, 1]], soleil: 1.8 },
        paris: monument('eiffel', 24, -34), londres: monument('bigben', 24, -52), kyoto: monument('torii', 6, -7), siam: monument('temple', 9, -15, SOIR), agra: monument('palais', 9, -17), newyork: monument('liberte', 22, -30), pekin: monument('pagode', 13, -20, SOIR), chateau: { ciel: JOUR, sol: VERT, o: [['chateau', { h: 2.9, x: .7, z: -3.6 }], ['ballons', { h: 1.7, x: -1.5, z: -.8 }]], a: [[-.4, .5, 8, 'fete']], cam: [0, 1.4, 5.6, 0, 1.25, 0] },
        // À deux ou en groupe
        duo: { ciel: '#1B1440', sol: '#2B2160', o: [['enceinte', { h: 1.8, x: -1.9, z: -1.3, ry: 15 }], ['enceinte', { h: 1.8, x: 1.9, z: -1.3, ry: -15 }], ['ballons', { h: 1.8, x: 0, z: -2.4 }]], a: [[-.42, .3, 12, 'fete'], [.42, .3, -12, 'fete']], lum: [['#FF3FA4', 20, -2, 2.6, 1.4], ['#FFC93C', 20, 2, 2.6, 1.4]], soleil: 1.7, cam: [0, 1.35, 4.6, 0, 1.15, 0] },
        duodanse: { ciel: SOIR, sol: '#EFD9A7', mer: 1, vid: 1, o: [['palmier', { h: 5.5, x: -2.6, z: -3.6 }], ['palmier', { h: 6, x: 2.9, z: -4.4 }]], a: [[-.55, .2, 0, 'afro'], [.55, .2, 0, 'afro']], soleil: 2.3 },
        amis: { ciel: JOUR, sol: VERT, o: [['piquenique', { h: .8, x: 1.6, z: -1.4, ry: 20 }], ['arbres', { h: 5, x: -3, z: -6 }], ['arbres', { h: 5.5, x: 4, z: -9, loin: true }]], a: [[-.4, .4, 10, 'selfie'], [.42, .2, -10, 'fete']], cam: [0, 1.35, 4.4, 0, 1.15, 0] }
    };
})();
