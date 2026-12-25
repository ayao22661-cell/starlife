/**
 * STARLIFE — La batterie
 * Le téléphone se décharge quand on s'en sert. À plat, il s'éteint : on le branche à la maison (gratuit), on dort,
 * ou on le recharge tout de suite avec une vidéo ou des pièces. Un meilleur modèle tient plus longtemps.
 */
window.REGLAGES_BATTERIE = {
    minutes: [8, 9, 11, 12, 17, 15, 16, 22], // de vraie utilisation, par modèle, de 100 à 0
    vip: 2,              // un abonné VIP tient deux fois plus longtemps
    maison: 900,         // secondes pour une charge complète, branché à la maison, téléphone rangé
    absence: 120,        // minutes pour une charge complète, jeu fermé
    nuit: 50,            // ce que rend une nuit de sommeil, en %
    express: 10,         // pièces (ou une vidéo) pour une charge complète
    externe: [9000, 60], // prix d'une batterie externe, et ce qu'elle rend
    solaire: 250,        // pièces : le chargeur solaire divise l'usure par trois, pour toujours
    entracte: 4          // minutes de téléphone d'affilée avant une pause
};

(function () {
    'use strict';
    const R = window.REGLAGES_BATTERIE, L = (...a) => window.T(a), S = () => Sim.etat(), $ = id => document.getElementById(id), X = window.Telephone;
    const B = () => { const s = S(); if (!s.bat) s.bat = { n: 100, ext: 0, t: Date.now() }; return s.bat; }, plein = v => Math.max(0, Math.min(100, v));
    const solaire = () => (S().acquis || []).includes('solaire'), duree = () => R.minutes[Mobiles.niveau()] * (Monet.vip() ? R.vip : 1) * (solaire() ? 3 : 1);
    let session = 0, averti = false;
    function icone() { const e = $('tel-bat'); if (!e || !game.sim) return; const n = Math.ceil(B().n); e.style.setProperty('--n', n + '%'); e.className = n <= 20 ? 'bas' : ''; e.innerHTML = `<b>${n} %</b><i></i>`; const v = $('nav-amis'); if (v) v.classList.toggle('a-plat', n <= 0); }
    function eteindre() { averti = false; X.va('eteint'); }
    X.ECRANS.eteint = () => {
        const b = B(), maison = ['maison', 'sdb'].includes(Stage3D.lieu());
        X.ecran('', `<div class="bat-vide"><div class="bat-pile"><i style="height:${plein(b.n)}%"></i></div><h3>${L('Batterie à plat', 'Battery empty', 'Bateria descarregada', 'Akku leer')}</h3><p>${L('Pose le téléphone et va vivre ta vie : il se recharge à la maison et pendant que tu dors.', 'Put the phone down and go live your life: it charges at home and while you sleep.', 'Largue o celular e vá viver: ele carrega em casa e enquanto você dorme.', 'Leg das Handy weg und leb dein Leben: Es lädt zu Hause und während du schläfst.')}</p>
            <button class="btn large" onclick="Batterie.express()">⚡ ${L('Recharger tout de suite', 'Charge right now', 'Carregar agora', 'Sofort aufladen')} · ${Boutique.tarif('bat', R.express)}</button>
            ${b.ext ? `<button class="btn large bleu" onclick="Batterie.externe()">🔋 ${L('Batterie externe', 'Power bank', 'Bateria externa', 'Powerbank')} ×${b.ext} · +${R.externe[1]} %</button>` : ''}
            <button class="btn large second" onclick="Batterie.brancher()">🔌 ${maison ? L('Brancher', 'Plug in', 'Ligar na tomada', 'Einstecken') : L('Brancher à la maison', 'Plug in at home', 'Carregar em casa', 'Zu Hause einstecken')}</button></div>`, 'eteint');
    };
    X.ECRANS.batterie = () => {
        const b = B(), m = Math.max(1, Math.round(duree() * b.n / 100)), prix = convertPrice(R.externe[0]);
        X.ecran(`🔋 ${L('Batterie', 'Battery', 'Bateria', 'Akku')}`, `<div class="bat-carte"><div class="bat-pile"><i class="${b.n <= 20 ? 'bas' : ''}" style="height:${plein(b.n)}%"></i></div><div><b>${Math.ceil(b.n)} %</b><span>⏱️ ${m} min</span></div></div>
            <div class="t-liste"><button onclick="Batterie.express()"><i>⚡</i><span><b>${L('Recharger tout de suite', 'Charge right now', 'Carregar agora', 'Sofort aufladen')}</b></span><small>${Boutique.tarif('bat', R.express)}</small></button>
            <button onclick="Batterie.${b.ext ? 'externe' : 'acheter'}()"><i>🔋</i><span><b>${L('Batterie externe', 'Power bank', 'Bateria externa', 'Powerbank')} ${b.ext ? '×' + b.ext : ''}</b>+${R.externe[1]} %</span><small>${b.ext ? '👆' : `${nbCourt(prix)} ${symbole()}`}</small></button>
            <button ${solaire() ? 'disabled' : 'onclick="Batterie.solaire()"'}><i>☀️</i><span><b>${L('Chargeur solaire', 'Solar charger', 'Carregador solar', 'Solarladegerät')}</b>${L('La batterie dure trois fois plus, pour toujours.', 'The battery lasts three times longer, forever.', 'A bateria dura três vezes mais, para sempre.', 'Der Akku hält dreimal so lang, für immer.')}</span><small>${solaire() ? '✓' : Boutique.tarif('solaire', R.solaire)}</small></button>
            <button onclick="Telephone.va('mobiles')"><i>📱</i><span><b>${L('Un meilleur téléphone', 'A better phone', 'Um celular melhor', 'Ein besseres Handy')}</b></span><small>›</small></button></div>`);
    };
    const rallumer = n => { B().n = plein(B().n + n); averti = false; icone(); sauver(); notify(`🔋 ${Math.ceil(B().n)} %`, 'success'); if (X.ouvert() && ['eteint', 'batterie'].includes(X.ici())) X.va(X.ici() === 'eteint' ? 'accueil' : 'batterie'); };
    const express = () => { if (B().n > 95) return notify('🔋 100 %'); Boutique.payer('bat', R.express, () => { delete S().pubsPour.bat; rallumer(100); }, () => X.ouvert() && X.va(X.ici())); };
    function externe() { if (!B().ext || B().n > 95) return; B().ext--; rallumer(R.externe[1]); }
    function acheter() { const c = convertPrice(R.externe[0]); if (game.player.cash < c) return Guide.manque('argent', c); game.player.cash -= c; B().ext++; updateUI(); sauver(); X.va('batterie'); }
    const achatSolaire = () => Boutique.payer('solaire', R.solaire, () => { (S().acquis = S().acquis || []).push('solaire'); rallumer(100); triggerConfetti(); }, () => X.va('batterie'));
    function brancher() { X.fermer(); if (!['maison', 'sdb'].includes(Stage3D.lieu())) Monde.aller('maison'); notify(`🔌 ${L('Le téléphone se recharge.', 'The phone is charging.', 'O celular está carregando.', 'Das Handy lädt.')}`, 'success'); }

    // Chaque seconde : on use, ou on recharge
    let sauve = 0;
    setInterval(() => {
        if (!game.sim || document.hidden || S().tuto !== 'fini') return; const b = B(); b.t = Date.now();
        if (X.ouvert()) {
            if (X.ici() === 'eteint') return icone();
            session++; b.n = plein(b.n - 100 / (duree() * 60)); if (b.n <= 20 && !averti) { averti = true; notify(`🪫 ${Math.ceil(b.n)} %`); }
            // On ne coupe jamais une partie ou un film en cours
            if (b.n <= 0 && !X.joue() && !cinema && !document.querySelector('.ap-reflexe.e1, .ap-zen.va, .ap-tape, #pub.show')) eteindre();
        } else if (b.n < 100 && ['maison', 'sdb'].includes(Stage3D.lieu())) { b.n = plein(b.n + 100 / R.maison); if (b.n >= 100) { averti = false; notify('🔋 100 %', 'success'); } }
        icone(); if (++sauve % 20 === 0) sauver();
    }, 1000);
    // Jeu fermé, ou nuit de sommeil : ça recharge aussi
    function retour() { if (!game.sim) return; const b = B(), min = (Date.now() - (b.t || Date.now())) / 6e4; if (min > 1) b.n = plein(b.n + min * 100 / R.absence); b.t = Date.now(); icone(); }
    document.addEventListener('visibilitychange', () => { if (!document.hidden) retour(); });
    const matin = () => { B().n = plein(B().n + R.nuit); averti = false; icone(); };
    // En rangeant le téléphone après un long moment, une courte pause peut passer (règles de monetisation.js)
    const rangement = () => { if (session > R.entracte * 60) { session = 0; setTimeout(() => { if (!X.ouvert()) Monet.entracte(); }, 700); } };
    const peut = () => S().tuto !== 'fini' || B().n > 0;

    window.Batterie = { icone, express, externe, acheter, solaire: achatSolaire, brancher, matin, retour, rangement, peut };
})();
