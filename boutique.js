/**
 * STARLIFE — Boutique : pièces, publicités, exclusivités
 *
 * MODE DÉMO : aucune vraie publicité, aucun vrai paiement. Les pièces sont offertes pour essayer.
 *
 * Pour passer en vrai, remplace les deux fonctions ci-dessous et mets  demo: false :
 *   pub()        → lance une vidéo récompensée de ta régie, rend true si elle a été vue jusqu'au bout.
 *   payer(pack)  → lance ton service de paiement, rend true UNIQUEMENT quand ton serveur a confirmé le paiement.
 * La partie est gardée dans le téléphone du joueur : pour de vrais achats, garde le solde de pièces sur ton serveur.
 */
window.BOUTIQUE = {
    demo: true,
    pub: null,
    payer: null,
    // pièces, prix affiché
    packs: [[100, '0,99 €'], [550, '4,99 €'], [1200, '9,99 €']],
    pubsParJour: 6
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
        try { vue = await (C.demo ? pubDemo() : C.pub ? C.pub() : Promise.resolve(false)); } catch (e) { console.warn('[Boutique] pub', e.message); }
        enPub = false;
        if (vue !== true) return;
        s.pubs.n++; recompense();
    }

    const ONGLETS = [['bonus', '🎬'], ['exclu', '👑'], ['pieces', '🪙']];
    const tete = o => `<div class="puces">${ONGLETS.map(x => `<button class="${x[0] === o ? 'is-on' : ''}" onclick="Boutique.ouvrir('${x[0]}')">${x[1]}</button>`).join('')}<span>🪙 ${Sim.etat().pieces}</span></div>`;
    const PUBS_EXCLU = n => Math.ceil(n / 40); // publicités à voir pour débloquer sans payer

    function ouvrir(o = 'bonus') {
        const s = etat(), J = p(), W = game.world, reste = C.pubsParJour - s.pubs.n, pub = (img, ic, nom, note, fn, plein) => ({ img: img && Monde.ap(img), ic, nom, note, v: plein ? '✓' : reste > 0 ? '🎬' : L('Demain', 'Tomorrow', 'Amanhã', 'Morgen'), off: plein || reste <= 0, fn: () => voirPub(() => { fn(); ouvrir('bonus'); }) });
        const titre = C.demo ? L('Boutique (démo)', 'Shop (demo)', 'Loja (demo)', 'Shop (Demo)') : L('Boutique', 'Shop', 'Loja', 'Shop');
        if (o === 'bonus') {
            const argent = 15000 * Math.max(1, J.level * J.level);
            Monde.feuille('🎁', titre, [
                { ic: '🎁', nom: L('Cadeau du jour', 'Daily gift', 'Presente do dia', 'Tagesgeschenk'), note: '🪙', on: Temps.cadeauPret(), v: Temps.cadeauPret() ? L('Gratuit', 'Free', 'Grátis', 'Gratis') : L('Demain', 'Tomorrow', 'Amanhã', 'Morgen'), fn: Temps.calendrier },
                pub('', '⚡', L('Énergie', 'Energy', 'Energia', 'Energie'), '⚡ +50', () => { J.energy = Math.min(J.energyMax, J.energy + 50); fini('⚡ +50'); }, J.energy >= J.energyMax),
                pub('', '🌈', L('Belle humeur', 'Good vibes', 'Alto astral', 'Gute Laune'), '😊 +25', () => { ['moral', 'social', 'inspi', 'forme'].forEach(k => { s.besoins[k] = Math.min(100, s.besoins[k] + 25); }); fini('😊 +25'); }),
                pub('', '🪙', L('Pièces', 'Coins', 'Moedas', 'Münzen'), '🪙 +8', () => { donner(8); fini('🪙 +8'); }),
                pub('', '💰', L('Coup de pouce', 'Boost', 'Ajuda', 'Starthilfe'), `+${Monde.prix(argent)}`, () => { J.cash += convertPrice(argent); fini(`💰 +${Monde.prix(argent)}`); }),
                { ic: '🔋', nom: L('Pleine forme', 'Full energy', 'Energia total', 'Volle Energie'), note: `⚡ ${J.energyMax}`, v: '🪙 15', off: s.pieces < 15 || J.energy >= J.energyMax, aide: s.pieces < 15 ? () => ouvrir('pieces') : null, fn: () => { s.pieces -= 15; J.energy = J.energyMax; fini(`⚡ ${J.energyMax}`); ouvrir('bonus'); } }
            ], tete(o) + `<p class="aide">🎬 ${reste} / ${C.pubsParJour} ${L('aujourd’hui', 'today', 'hoje', 'heute')}</p>`);
        } else if (o === 'exclu') {
            const objets = Sim.donnees.OBJETS.filter(x => x[4]).map(x => ({ id: x[0], img: Monde.ap(x[0]), nom: L(...x[3]), n: x[4], a: s.objets.includes(x[0]), prendre: () => { s.objets.push(x[0]); if (x[2] === 'voiture') s.voiture = x[0]; Sim.noter(`👑 ${L(...x[3])}`); } }));
            Monde.feuille('👑', titre, objets.map(x => {
                const vues = s.pubsPour[x.id] || 0, but = PUBS_EXCLU(x.n);
                return { img: x.img, nom: x.nom, note: x.a ? '' : `🎬 ${vues}/${but}`, on: x.a, v: x.a ? '✓' : `🪙 ${x.n}`, off: x.a, fn: () => Monde.roue(null, [
                    { ic: '🪙', nom: L('Débloquer', 'Unlock', 'Liberar', 'Freischalten'), c: `🪙 ${x.n}`, fn: () => { if (s.pieces < x.n) return ouvrir('pieces'); s.pieces -= x.n; x.prendre(); triggerConfetti(); fini(`👑 ${x.nom}`); ouvrir('exclu'); } },
                    { ic: '🎬', nom: L('Regarder', 'Watch', 'Assistir', 'Ansehen'), c: `${vues}/${but}`, off: reste <= 0, fn: () => voirPub(() => { s.pubsPour[x.id] = vues + 1; if (vues + 1 >= but) { x.prendre(); triggerConfetti(); fini(`👑 ${x.nom}`); } else fini(`🎬 ${vues + 1}/${but}`); ouvrir('exclu'); }) },
                    { ic: '↩️', nom: L('Retour', 'Back', 'Voltar', 'Zurück'), fn: () => ouvrir('exclu') }
                ]) };
            }), tete(o));
        } else {
            Monde.feuille('🪙', titre, C.packs.map(([n, e], i) => ({ ic: ['🪙', '💰', '👑'][i], nom: `🪙 ${n}`, v: C.demo ? L('Démo : offert', 'Demo: free', 'Demo: grátis', 'Demo: gratis') : e, note: C.demo ? e : '', fn: async () => {
                let ok = C.demo;
                if (!C.demo) { try { ok = C.payer ? await C.payer({ pieces: n, prix: e }) : false; } catch (x) { console.warn('[Boutique] paiement', x.message); ok = false; } }
                if (ok !== true) return;
                donner(n); fini(`🪙 +${n}`); ouvrir('pieces');
            } })), tete(o) + `<p class="aide">${L('Tu en gagnes aussi en jouant : +20 à chaque étape de carrière.', 'You also earn them by playing: +20 at each career stage.', 'Você também ganha jogando: +20 a cada etapa.', 'Du verdienst sie auch im Spiel: +20 pro Karrierestufe.')}</p>`);
        }
    }

    window.Boutique = { ouvrir };
})();
