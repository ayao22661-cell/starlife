/**
 * STARLIFE — Le temps qui passe
 * Pas de tour ni d'action à passer : les heures coulent toutes seules, les besoins baissent doucement,
 * la nuit tombe, on se couche, et un nouveau jour commence. Le jeu continue aussi quand on le ferme.
 */
window.REGLAGES_TEMPS = {
    minutesParSeconde: .75, // une journée de 7 h à 22 h dure 20 minutes
    nuit: 60, sieste: 15,   // secondes réelles pour une nuit et pour une sieste
    activite: 40,           // minutes de jeu que prend une activité de carrière
    sonsParJour: 2,         // enregistrements par jour (les sorties : voir distributeurs.js)
    concertsParSemaine: 2,
    // Vitesse de la carrière : 1 = normal, .5 = deux fois plus lent
    ecoutes: .25, fansParEcoute: .0008, fansActivite: .35, fansConcert: .04, argentEcoutes: .5, partConcert: .6,
    // Ce que chaque besoin perd entre deux matins
    besoins: { faim: 48, propre: 34, forme: 26, moral: 22, social: 24, inspi: 14 },
    energieParJour: 40,     // énergie qui revient toute seule, tant qu'on a mangé
    cadeaux: [5, 10, 10, 15, 15, 20, 40] // pièces offertes, un cadeau par vrai jour
};

(function () {
    'use strict';
    const $ = id => document.getElementById(id), L = (...a) => window.T(a), R = window.REGLAGES_TEMPS;
    const p = () => game.player, W = () => game.world, S = () => Sim.etat(), borne = v => Math.max(0, Math.min(100, v));
    // W().min : minutes écoulées depuis 7 h du matin
    const MATIN = 420, SOIR = 720, FIN = 1440;
    const heure = () => Math.floor((W().min + MATIN) % FIN);
    const texte = (h = heure()) => `${String(Math.floor(h / 60)).padStart(2, '0')}:${String(Math.floor(h % 60)).padStart(2, '0')}`;
    const jour = () => (S().tours || 0) + 1;
    // Le calendrier : la partie commence le 1er décembre 2026, chaque journée jouée avance d'un vrai jour
    const DEBUT = Date.UTC(2026, 11, 1), dates = {};
    const quand = (j = jour()) => new Date(DEBUT + (j - 1) * 864e5);
    function laDate(j = jour(), court) {
        const l = window.LANG || 'fr', k = l + (court ? 1 : 0), d = quand(j);
        const f = dates[k] = dates[k] || new Intl.DateTimeFormat(`${{ en: 'en-GB', pt: 'pt-BR' }[l] || l}-u-ca-gregory-nu-latn`, Object.assign({ timeZone: 'UTC', year: 'numeric', day: 'numeric' }, court ? { weekday: 'short', month: 'short' } : { weekday: 'long', month: 'long' }));
        let t = f.format(d); if (l === 'fr') t = t.replace(/ 1 /, ' 1er ');
        return t.charAt(0).toLocaleUpperCase(l) + t.slice(1);
    }
    const nuit = () => W().min >= SOIR;
    // Couleur du ciel : 0 matin, 1 journée, 2 fin d'après-midi, 3 coucher de soleil, 4 nuit
    const ciel = () => { const m = W().min || 0; return m < 150 ? 0 : m < 540 ? 1 : m < 660 ? 2 : m < 750 ? 3 : 4; };

    // Une activité de carrière se fait une fois par jour ; demain, tout recommence
    const dejaFait = (id, max = 1) => ((S().faits || {})[id] || 0) >= max;
    const fait = id => { const f = S().faits = S().faits || {}; f[id] = (f[id] || 0) + 1; };
    const voix = () => dejaFait('son', R.sonsParJour) || Sante.sansVoix(); // la voix est fatiguée jusqu'à demain
    const concertPossible = () => p().concertsThisYear < R.concertsParSemaine && !dejaFait('concert') && !Sante.auLit();

    // Le vélo ou le van aident à récupérer plus vite
    const bonusEnergie = () => activeShopItems().filter(o => o.type === 'energy_max' && p().inventory.items.includes(o.id)).reduce((n, o) => n + o.boost, 0);
    // Fait passer des minutes de jeu. En dormant, on a moins faim.
    function avancer(min, dort) {
        const b = S().besoins, k = min / FIN * (dort ? .35 : 1);
        W().min = Math.min(FIN, (W().min || 0) + min);
        Object.entries(R.besoins).forEach(([n, v]) => { if (!(dort && n !== 'faim')) b[n] = Math.max(5, borne(b[n] - v * k)); });
        if (!dort && b.faim > 15) p().energy = Math.min(p().energyMax, p().energy + (R.energieParJour + bonusEnergie()) * min / FIN);
    }

    // ───────── L'HORLOGE ─────────
    let avant = 0, sauve = 0, dernier = '', alerte = -1;
    const libre = () => !document.hidden && !cinema && !modaleOuverte && !Monde.occupe() && !Telephone.joue() && S().tuto === 'fini'
        && $('createur').classList.contains('hidden') && $('lyrics-overlay').classList.contains('hidden') && $('onboarding-overlay').classList.contains('hidden')
        && $('genre-screen').classList.contains('hidden') && !$('pub').classList.contains('show');
    function battement() {
        const t = Date.now(), dt = Math.min(1, (t - avant) / 1000); avant = t;
        if (!S().profil) return;
        if (libre()) {
            avancer(dt * R.minutesParSeconde);
            // Le soleil se lève sans qu'on ait dormi : nouveau jour, mais fatigué
            if (W().min >= FIN) { S().besoins.forme = Math.max(5, S().besoins.forme - 25); return processNextWeek(false, false); }
            if (nuit() && alerte !== jour()) { alerte = jour(); Monde.bulle(Stage3D.moi(), '🥱', 2200); }
            if (t - sauve > 15000) { sauve = t; S().vuLe = t; sauver(); }
        }
        afficher();
    }
    function afficher() {
        const e = $('game-date'); if (!e) return;
        const k = texte() + jour();
        if (k !== dernier) {
            dernier = k;
            e.textContent = laDate(jour(), true);
            $('h-jour').textContent = `${['🌅', '☀️', '🌤️', '🌇', '🌙'][ciel()]} ${texte()}`;
            $('btn-jour').classList.toggle('nuit', nuit()); $('btn-jour').classList.toggle('cadeau', S().tuto === 'fini' && defiPret());
            $('stat-energy').textContent = Math.floor(p().energy);
            Monde.besoins(); Telephone.tic();
        }
        if (Stage3D.lieu() === 'maison' && !Monde.occupe() && !cinema) Stage3D.nuit(nuit() ? .75 : 0);
    }
    // Toucher l'horloge : la nuit, on va se coucher ; le jour, on ouvre le calendrier
    const toucher = () => nuit() ? Monde.guider('maison', 'dormir') : calendrier();

    // ───────── LES TROIS DÉFIS DU JOUR ─────────
    // Ils changent chaque matin et ne s'arrêtent jamais
    const nb = o => Object.keys(o || {}).length;
    const DEFIS = [
        ['🏘️', ['Rends visite à un ami', 'Visit a friend', 'Visite um amigo', 'Besuch einen Freund'], () => S().visitesJ === S().tours ? 1 : 0, 1, 'quartier', 'porte'],
        ['🎪', ['Participe à la fête en ville', 'Join the town event', 'Participe da festa na cidade', 'Mach beim Stadtfest mit'], () => S().feteJ === S().tours ? 1 : 0, 1, 'ville', 'fete'],
        ['🗣️', ['Aide 2 passants', 'Help 2 passers-by', 'Ajude 2 pessoas na rua', 'Hilf 2 Passanten'], () => Rencontres.faites(), 2, 'parc', 'rencontre'],
        ['💥', ['Réponds au buzz', 'Answer the buzz', 'Responda ao buzz', 'Antworte auf den Buzz'], () => (S().tel.aff || []).filter(a => a.j === S().tours && (a.tour || a.r !== undefined || a.camp)).length, 1, 'tel', 'buzz'],
        ['✨', ['Change de look', 'Change your look', 'Mude o visual', 'Ändere deinen Look'], () => S().lookD === S().tours ? 1 : 0, 1, 'maison', 'look'],
        ['🌳', ['Profite de ton jardin', 'Enjoy your garden', 'Curta seu jardim', 'Genieß deinen Garten'], () => S().jardinJ === S().tours ? 1 : 0, 1, 'rue', 'maison'],
        ['👋', ['Vois 2 amis', 'See 2 friends', 'Veja 2 amigos', 'Triff 2 Freunde'], () => Monde.contacts().filter(c => c.vu).length, 2, 'ville', 'gens'],
        ['💃', ['Danse 2 fois', 'Dance twice', 'Dance 2 vezes', 'Tanz 2-mal'], () => S().dansesSem || 0, 2, 'parc', 'moi'],
        ['🤳', ['Fais un selfie', 'Take a selfie', 'Tire uma selfie', 'Mach ein Selfie'], () => S().selfies || 0, 1, 'plage', 'moi'],
        ['⭐', ['Salue 2 fans', 'Greet 2 fans', 'Fale com 2 fãs', 'Grüß 2 Fans'], () => (S().fansVus || []).length, 2, 'parc', 'fan'],
        ['🎹', ['Joue de la musique', 'Play some music', 'Toque um som', 'Spiel Musik'], () => S().joue || 0, 1, 'maison', 'instrument'],
        ['📣', ['Fais 2 activités', 'Do 2 activities', 'Faça 2 atividades', 'Mach 2 Aktivitäten'], () => nb(S().faits), 2, 'marche', 'openmic'],
        ['📺', ['Regarde la télé', 'Watch TV', 'Assista TV', 'Schau fern'], () => S().tele || 0, 1, 'maison', 'tele'],
        ['🎓', ['Prends un cours', 'Take a lesson', 'Faça uma aula', 'Nimm Unterricht'], () => (S().faits || {}).cours || 0, 1, 'maison', 'cours'],
        ['📸', ['Publie sur Vibz', 'Post on Vibz', 'Poste no Vibz', 'Poste auf Vibz'], () => (S().tel || {}).pubs || 0, 1, 'tel', 'vibz'],
        ['🎮', ['Joue à un mini-jeu', 'Play a mini game', 'Jogue um minijogo', 'Spiel ein Minispiel'], () => (S().tel || {}).parties || 0, 1, 'tel', 'jeux'],
        ['💬', ['Réponds à un message', 'Answer a message', 'Responda a uma mensagem', 'Beantworte eine Nachricht'], () => (S().tel || {}).rep || 0, 1, 'tel', 'messages']
    ];
    function defis() {
        const s = S(), j = jour(), dispo = DEFIS.filter(d => d[5] !== 'tele' || s.objets.includes('tele'));
        if (!s.defis || s.defis.j !== j) s.defis = { j, l: [0, 1, 2].map(k => DEFIS.indexOf(dispo[(j * 3 + k) % dispo.length])), pris: [] };
        return s.defis;
    }
    const defiPret = () => { const q = defis(); return q.l.some((n, k) => !q.pris.includes(k) && DEFIS[n][2]() >= DEFIS[n][3]); };
    const tuilesDefis = () => { const q = defis(), s = S(); return q.l.map((n, k) => { const [ic, nom, f, but, lieu, act] = DEFIS[n], v = Math.min(but, f()), pris = q.pris.includes(k), ok = v >= but; return {
        ic, nom: L(...nom), note: '🪙 +2', jauge: v / but * 100, on: ok && !pris, v: pris ? '✓' : ok ? L('Prendre', 'Take', 'Pegar', 'Nehmen') : `${v}/${but}`, off: pris,
        fn: () => { if (!ok) { if (lieu === 'tel') return Telephone.ouvrir(act); const mien = ['guitare', 'piano', 'batterie'].find(x => s.objets.includes(x)); return Monde.guider(lieu, act === 'instrument' && mien ? 'jouer_' + mien : act); } q.pris.push(k); S().pieces += 2; notify('🪙 +2', 'success'); updateUI(); sauver(); calendrier(); } }; }); };

    // ───────── LE CADEAU DE CHAQUE VRAI JOUR ─────────
    const date = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    function serie() {
        const s = S(), hier = new Date(); hier.setDate(hier.getDate() - 1);
        s.serie = s.serie || { n: 0, le: '' };
        // Un jour manqué : la série repart du début
        if (s.serie.le && s.serie.le !== date() && s.serie.le !== date(hier)) s.serie = { n: 0, le: '' };
        return s.serie;
    }
    const cadeauPret = () => serie().le !== date();
    function calendrier() {
        const q = serie(), pret = cadeauPret(), no = pret ? q.n % 7 : (q.n - 1) % 7;
        Monde.feuille('📅', laDate(), tuilesDefis().concat(R.cadeaux.map((n, i) => ({
            ic: i === 6 ? '👑' : '🎁', nom: `${i + 1}`, note: `🪙 +${n}`, on: i === no && pret,
            v: i < no || (i === no && !pret) ? '✓' : i === no ? L('Prendre', 'Take', 'Pegar', 'Nehmen') : '', off: i !== no || !pret,
            fn: () => { q.n++; q.le = date(); S().pieces += n; triggerConfetti(); notify(`🪙 +${n}`, 'success'); updateUI(); sauver(); calendrier(); }
        })), pret ? [] : Monet.cadeau(q, R.cadeaux[no])), `<p class="aide"><b>💰 ${L('Chaque matin', 'Every morning', 'Toda manhã', 'Jeden Morgen')} : +${nbCourt((p().revenuJour || 0) + Sponsors.parJour())} ${symbole()}</b></p><p class="aide">${L('Trois défis chaque matin, et un cadeau par vrai jour.', 'Three challenges each morning, one gift per real day.', 'Três desafios por manhã e um presente por dia real.', 'Jeden Morgen drei Aufgaben, pro echtem Tag ein Geschenk.')}</p>`);
    }

    // ───────── PENDANT TON ABSENCE ─────────
    function retour() {
        const s = S(), h = s.vuLe ? (Date.now() - s.vuLe) / 36e5 : 0;
        s.vuLe = Date.now();
        if (s.tuto !== 'fini' || h < .5) return;
        const b = s.besoins, J = p(), e0 = J.energy, f0 = b.faim;
        const perd = (n, v, min) => { b[n] = Math.min(b[n], Math.max(min, b[n] - v)); };
        perd('faim', Math.min(50, h * 5), 15); perd('propre', Math.min(35, h * 3), 25); perd('social', Math.min(30, h * 2), 20); perd('moral', Math.min(20, h * 1.5), 25);
        J.energy = Math.min(J.energyMax, J.energy + h * 10);
        // Les sons tournent sans toi : au plus une journée de revenus
        const gain = Math.floor((J.revenuJour || 0) * Math.min(1, h / 12)), fans = Math.floor(J.inventory.released.length ? J.fans * Math.min(.03, h * .002) : 0);
        J.cash += gain; J.fans += fans; updateUI(); sauver();
        const t = [];
        if (gain) t.push({ ic: '💰', nom: `+${nbCourt(gain)} ${symbole()}`, note: L('Tes sons ont tourné', 'Your songs kept playing', 'Suas músicas tocaram', 'Deine Songs liefen weiter'), on: true }, ...Monet.absence(gain));
        if (fans) t.push({ ic: '⭐', nom: `+${nbCourt(fans)}`, note: window.T(['Fans', 'Fans', 'Fãs', 'Fans']), on: true });
        Zyeuto.absence(h); const vibz = Flux.absence(h); if (vibz) t.push({ ic: '📸', nom: `+${vibz} ${L('publications', 'posts', 'publicações', 'Beiträge')}`, note: L('Vibz n’a pas dormi', 'Vibz never slept', 'O Vibz não dormiu', 'Vibz hat nicht geschlafen'), v: '👆', fn: () => { Monde.fermer(); Telephone.ouvrir('vibz'); } });
        if (J.energy - e0 >= 1) t.push({ ic: '⚡', nom: `+${Math.round(J.energy - e0)}`, note: L('Reposé', 'Rested', 'Descansou', 'Ausgeruht'), on: true });
        if (f0 - b.faim >= 1) t.push({ ic: '🍽️', nom: `−${Math.round(f0 - b.faim)}`, note: L('Un petit creux', 'Hungry', 'Com fome', 'Hungrig'), v: '👆', fn: () => Monde.guider('maison', 'manger') });
        if (cadeauPret()) t.push({ ic: '🎁', nom: L('Cadeau du jour', 'Daily gift', 'Presente do dia', 'Tagesgeschenk'), v: '👆', fn: calendrier });
        if (t.length) Monde.feuille('👋', L('Te revoilà !', 'Welcome back!', 'Você voltou!', 'Da bist du ja!'), t);
    }

    let marche = 0;
    function demarrer() {
        if (W().min === undefined) W().min = 60;
        avant = Date.now(); dernier = '';
        if (!marche) marche = setInterval(battement, 250);
        afficher(); setTimeout(retour, 1500);
    }
    document.addEventListener('visibilitychange', () => {
        if (!S().profil || !marche) return;
        if (document.hidden) { S().vuLe = Date.now(); sauver(); } else { avant = Date.now(); if (Date.now() - (S().vuLe || 0) > 18e5) retour(); }
    });

    window.Temps = { libre, date: laDate, quand, avancer, heure, texte, jour, nuit, ciel, toucher, calendrier, cadeauPret, defis, fait, dejaFait, voix, concertPossible, demarrer, afficher, retour, matin: () => { W().min = 0; dernier = ''; }, SOIR };
})();
