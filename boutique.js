/**
 * STARLIFE — Boutique : pièces, publicités, exclusivités
 *
 * Dans un navigateur : MODE DÉMO, aucune vraie publicité, aucun vrai paiement.
 * Dans l'appli Android : vraies vidéos (AdMob) et vrais achats (Google Play), voir monetisation.js.
 */
window.BOUTIQUE = {
    demo: !window.AndroidBridge,
    packs: [100, 550, 1200, 2600],
    pubsParJour: 12
};

(function () {
    'use strict';
    const $ = id => document.getElementById(id), L = (...a) => window.T(a), p = () => game.player, C = window.BOUTIQUE;
    const jour = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
    function etat() {
        const s = Sim.etat();
        if (!s.pubs || s.pubs.jour !== jour()) s.pubs = { jour: jour(), n: 0, cadeau: 0 };
        s.pubsPour = s.pubsPour || {};
        return s;
    }
    const donner = n => { Sim.etat().pieces += n; };
    function fini(txt) { notify(txt, 'success'); updateUI(); sauver(); }

    // La fausse pub : cinq secondes, puis la récompense
    let enPub = false;
    function pubDemo() {
        return new Promise(ok => {
            const z = $('pub'), b = $('pub-fin');
            $('pub-ic').textContent = '🎬'; $('pub-txt').textContent = L('Ici, ta publicité', 'Your ad goes here', 'Aqui, sua publicidade', 'Hier läuft deine Werbung');
            z.classList.add('show');
            let n = 5; b.textContent = n; b.onclick = () => clore(false);
            const h = setInterval(() => { n--; b.textContent = n > 0 ? n : '✓'; if (n <= 0) { clearInterval(h); b.onclick = () => clore(true); } }, 1000);
            const clore = v => { clearInterval(h); z.classList.remove('show'); ok(v); };
        });
    }
    async function voirPub(recompense) {
        const s = etat();
        if (enPub || s.pubs.n >= C.pubsParJour) return;
        enPub = true;
        let vue = false;
        try { vue = await Monet.regarder(); } catch (e) { console.warn('[Boutique] pub', e.message); }
        enPub = false;
        if (vue !== true) return;
        s.pubs.n++; recompense();
    }

    const ONGLETS = [['vitrine', '🔥'], ['offres', '💎'], ['bonus', '🎬'], ['exclu', '👑'], ['pieces', '🪙']];
    const tete = o => `<div class="puces">${ONGLETS.map(x => `<button class="${x[0] === o ? 'is-on' : ''}" onclick="Boutique.ouvrir('${x[0]}')">${x[1]}</button>`).join('')}<span>🪙 ${Sim.etat().pieces}</span></div>`;
    const PUBS_EXCLU = n => Math.ceil(n / 40); // publicités à voir pour débloquer sans payer

    function ouvrir(o = 'bonus') {
        const s = etat(), J = p(), W = game.world, reste = C.pubsParJour - s.pubs.n, pub = (img, ic, nom, note, fn, plein) => ({ img: img && Monde.ap(img), ic, nom, note, v: plein ? '✓' : reste > 0 ? '🎬' : L('Demain', 'Tomorrow', 'Amanhã', 'Morgen'), off: plein || reste <= 0, fn: () => voirPub(() => { fn(); ouvrir('bonus'); }) });
        const titre = C.demo ? L('Boutique (démo)', 'Shop (demo)', 'Loja (demo)', 'Shop (Demo)') : L('Boutique', 'Shop', 'Loja', 'Shop');
        if (o === 'vitrine') Catalogue.vitrine(tete(o));
        else if (o === 'offres') Monde.feuille('💎', titre, Monet.offres(), tete(o));
        else if (o === 'bonus') {
            const argent = 15000 * Math.max(1, J.level * J.level);
            Monde.feuille('🎁', titre, [
                { ic: '🎁', nom: L('Cadeau du jour', 'Daily gift', 'Presente do dia', 'Tagesgeschenk'), note: '🪙', on: Temps.cadeauPret(), v: Temps.cadeauPret() ? L('Gratuit', 'Free', 'Grátis', 'Gratis') : L('Demain', 'Tomorrow', 'Amanhã', 'Morgen'), fn: Temps.calendrier },
                pub('', '⚡', L('Énergie', 'Energy', 'Energia', 'Energie'), '⚡ +50', () => { J.energy = Math.min(J.energyMax, J.energy + 50); fini('⚡ +50'); }, J.energy >= J.energyMax),
                pub('', '🌈', L('Belle humeur', 'Good vibes', 'Alto astral', 'Gute Laune'), '😊 +25', () => { ['moral', 'social', 'inspi', 'forme'].forEach(k => { s.besoins[k] = Math.min(100, s.besoins[k] + 25); }); fini('😊 +25'); }),
                pub('', '🪙', L('Pièces', 'Coins', 'Moedas', 'Münzen'), '🪙 +8', () => { donner(8); fini('🪙 +8'); }),
                pub('', '💰', L('Coup de pouce', 'Boost', 'Ajuda', 'Starthilfe'), `+${Monde.prix(argent)}`, () => { J.cash += convertPrice(argent); fini(`💰 +${Monde.prix(argent)}`); }),
                { ic: '🔋', nom: L('Pleine forme', 'Full energy', 'Energia total', 'Volle Energie'), note: `⚡ ${J.energyMax}`, v: '🪙 15', off: s.pieces < 15 || J.energy >= J.energyMax, aide: s.pieces < 15 ? () => ouvrir('pieces') : null, fn: () => { s.pieces -= 15; J.energy = J.energyMax; fini(`⚡ ${J.energyMax}`); ouvrir('bonus'); } },
                Monet.campagne(() => ouvrir('bonus')), Monet.changer(() => ouvrir('bonus'))
            ], tete(o) + `<p class="aide">🎬 ${reste} / ${C.pubsParJour} ${L('aujourd’hui', 'today', 'hoje', 'heute')}</p>`);
        } else if (o === 'exclu') {
            Monde.feuille('👑', titre, Catalogue.rayons(), tete(o));
        } else {
            Monde.feuille('🪙', titre, C.packs.map((n, i) => ({ ic: ['🪙', '💰', '👑', '💎'][i], nom: `🪙 ${n}`, v: C.demo ? Compte.actif() ? '📱 Android' : L('Démo : offert', 'Demo: free', 'Demo: grátis', 'Demo: gratis') : Monet.prix('pieces_' + n), fn: () => { Monet.acheter('pieces_' + n); if (C.demo) ouvrir('pieces'); } })), tete(o) + `<p class="aide">${L('Tu en gagnes aussi en jouant : +20 à chaque étape de carrière.', 'You also earn them by playing: +20 at each career stage.', 'Você também ganha jogando: +20 a cada etapa.', 'Du verdienst sie auch im Spiel: +20 pro Karrierestufe.')}</p>`);
        }
    }

    // Ce que coûte un article : en pièces, et combien de vidéos il reste à voir
    const tarif = (id, n) => `🎬 ${Math.max(1, PUBS_EXCLU(n) - (etat().pubsPour[id] || 0))} · 🪙 ${n}`;
    const reste = () => { const s = etat(); return C.pubsParJour - s.pubs.n; };
    // Débloquer une exclusivité : en pièces, ou en regardant des vidéos
    function payer(id, n, pris, retour) {
        const s = etat(), vues = s.pubsPour[id] || 0, but = PUBS_EXCLU(n), reste = C.pubsParJour - s.pubs.n;
        // Dans le téléphone, le choix s'affiche sur son écran
        const hote = Telephone.ouvert() ? document.getElementById('tel') : document.querySelector('.payable:not(.hidden)');
        if (hote) {
            document.querySelectorAll('.ap-payer').forEach(e => e.remove()); const z = document.createElement('div'); z.className = 'ap-payer';
            z.innerHTML = `<div><button data-k="p"><i>🪙</i><b>${L('Débloquer', 'Unlock', 'Liberar', 'Freischalten')}</b>${n}</button><button data-k="v" ${reste <= 0 ? 'disabled' : ''}><i>🎬</i><b>${L('Regarder', 'Watch', 'Assistir', 'Ansehen')}</b>${vues}/${but}</button><button data-k="r"><i>↩️</i><b>${L('Retour', 'Back', 'Voltar', 'Zurück')}</b></button></div>`;
            z.onclick = e => { const b = e.target.closest('button'), k = b ? b.dataset.k : 'r'; z.remove(); if (k === 'p') { if (s.pieces < n) return Telephone.fermer(), ouvrir('pieces'); s.pieces -= n; pris(); } else if (k === 'v') voirPub(() => { s.pubsPour[id] = vues + 1; if (vues + 1 >= but) return pris(); fini(`🎬 ${vues + 1}/${but}`); if (retour) retour(); }); };
            return hote.append(z);
        }
        Monde.roue(null, [
            { ic: '🪙', nom: L('Débloquer', 'Unlock', 'Liberar', 'Freischalten'), c: `🪙 ${n}`, fn: () => { if (s.pieces < n) return ouvrir('pieces'); s.pieces -= n; pris(); } },
            { ic: '🎬', nom: L('Regarder', 'Watch', 'Assistir', 'Ansehen'), c: `${vues}/${but}`, off: reste <= 0, fn: () => voirPub(() => { s.pubsPour[id] = vues + 1; if (vues + 1 >= but) return pris(); fini(`🎬 ${vues + 1}/${but}`); if (retour) retour(); }) },
            { ic: '↩️', nom: L('Retour', 'Back', 'Voltar', 'Zurück'), fn: () => retour && retour() }
        ]);
    }
    window.Boutique = { ouvrir, pubDemo, payer, tarif, reste, video: voirPub };
})();
