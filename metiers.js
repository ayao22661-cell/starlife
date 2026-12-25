/**
 * STARLIFE — Les métiers
 * Un travail par lieu. On joue une petite épreuve, on est payé selon son score, et on monte en grade.
 * Un métier de plus ? Copie une ligne de METIERS : [clé, lieu, icône, nom, paie, épreuve, réglages, geste, position du patron].
 * Épreuves : 'commande' (se souvenir), 'tri' (ranger), 'dose' (s'arrêter au bon moment), 'rythme'.
 */
window.REGLAGES_METIERS = {
    energie: 15,                       // par journée de travail
    grades: [0, 3, 8, 16, 30],         // journées bien faites pour monter en grade
    paie: [1, 1.25, 1.55, 1.9, 2.4],   // paie selon le grade
    parJour: 3,                        // métiers différents par jour
    double: 1                          // une vidéo double la paie
};

(function () {
    'use strict';
    const R = window.REGLAGES_METIERS, L = (...a) => window.T(a), $ = id => document.getElementById(id), S = () => Sim.etat(), p = () => game.player, au = l => l[Math.floor(Math.random() * l.length)], melange = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const pause = ms => new Promise(ok => setTimeout(ok, document.hidden ? 0 : ms));
    const FRUITS = [['🍎', '🍌', '🍓', '🍇', '🍍'], ['🥕', '🥦', '🌽', '🍆', '🥔']], CHAUD = [['👕', '🩳', '🩴', '🕶️', '👒'], ['🧥', '🧣', '🧤', '🧦', '🥾']], FERME = [['🥕', '🌽', '🌾', '🥦', '🍎'], ['🥛', '🧀', '🥚', '🍯', '🧶']];
    const METIERS = [
        ['etal', 'marche', '🥕', ['Vendeur au marché', 'Market seller', 'Feirante', 'Marktverkauf'], 16000, 'tri', { l: FRUITS, bac: ['🍎', '🥕'] }, 'clavier', [-2.9, .9, 40]],
        ['livreur', 'rue', '🛵', ['Livraison à domicile', 'Home delivery', 'Entregas', 'Lieferdienst'], 15000, 'commande', { l: ['🍕', '🌮', '🍣', '🍜', '🧁', '🎁'] }, 'sprint', [3.2, 1.4, -45]],
        ['jardin', 'parc', '🌻', ['Jardinage', 'Gardening', 'Jardinagem', 'Gärtnern'], 14000, 'dose', { ic: '💧', but: '🌻' }, 'genou', [2.9, .9, -40]],
        ['glacier', 'plage', '🍦', ['Vendeur de glaces', 'Ice-cream seller', 'Sorveteria', 'Eisverkauf'], 16000, 'commande', { l: ['🍓', '🍋', '🍫', '🥝', '🫐', '🥥'] }, 'clavier', [2.8, 1, -40]],
        ['taxi', 'ville', '🚕', ['Conduite de taxi', 'Taxi driver', 'Táxi', 'Taxifahren'], 24000, 'tri', { l: [['🏖️', '🌴', '🐚', '⛱️'], ['🏔️', '⛷️', '🌲', '❄️']], bac: ['🏖️', '🏔️'] }, 'conduire', [2.9, 1.1, -40]],
        ['serveur', 'resto', '🍽️', ['Service en salle', 'Waiting tables', 'Garçom', 'Kellnern'], 20000, 'commande', { l: ['🍕', '🍔', '🥗', '🍝', '🍰', '🥤'] }, 'platines', [2.4, 1.2, -35]],
        ['popcorn', 'cinema', '🍿', ['Stand de pop-corn', 'Popcorn stand', 'Pipoqueiro', 'Popcornstand'], 17000, 'dose', { ic: '🌽', but: '🍿' }, 'baguettes', [-2.4, .6, 35]],
        ['barista', 'cafe', '☕', ['Barista', 'Barista', 'Barista', 'Barista'], 18000, 'dose', { ic: '☕', but: '🥛' }, 'clavier', [-2.6, .9, 40]],
        ['animateur', 'jeux', '🕹️', ['Animation de la salle', 'Arcade host', 'Animador de jogos', 'Spielhallen-Host'], 18000, 'rythme', {}, 'micro', [2.5, 1.1, -40]],
        ['dj', 'disco', '🎧', ['DJ remplaçant', 'Stand-in DJ', 'DJ substituto', 'Ersatz-DJ'], 30000, 'rythme', {}, 'platines', [2.7, 1.5, -45], { inspi: 6 }],
        ['coiffure', 'salon', '💇', ['Aide au salon', 'Salon assistant', 'Ajudante no salão', 'Salonhilfe'], 19000, 'dose', { ic: '💨', but: '💇' }, 'coiffer', [2.6, 1, -40]],
        ['coach', 'sport', '🏋️', ['Coach sportif', 'Fitness coach', 'Personal trainer', 'Fitnesscoach'], 22000, 'rythme', {}, 'halteres', [2.5, 1.3, -40], { forme: 10 }],
        ['styliste', 'boutique', '👗', ['Conseil en style', 'Style adviser', 'Consultor de estilo', 'Stilberatung'], 21000, 'tri', { l: CHAUD, bac: ['☀️', '❄️'] }, 'coiffer', [2.4, 1.2, -40]],
        ['fermier', 'ferme', '🚜', ['Travail à la ferme', 'Farm work', 'Trabalho na fazenda', 'Arbeit auf dem Hof'], 17000, 'tri', { l: FERME, bac: ['🌱', '🐄'] }, 'lancer', [2.6, 1.2, -40]],
        ['ingeson', 'studio', '🎚️', ['Assistant du studio', 'Studio assistant', 'Assistente de estúdio', 'Studio-Assistenz'], 26000, 'commande', { l: ['🥁', '🎹', '🎸', '🎺', '🎻', '🎤'] }, 'clavier', null, { inspi: 8 }],
        ['chiens', 'quartier', '🐕', ['Promeneur de chiens', 'Dog walker', 'Passeador de cães', 'Hundesitting'], 14000, 'rythme', {}, 'course', [2.6, 1.2, -40], { moral: 10 }]
    ].map(([id, lieu, ic, nom, paie, jeu, o, geste, pos, b]) => ({ id, lieu, ic, nom, paie, jeu, o, geste, pos, b }));
    const GRADES = [['Débutant', 'Beginner', 'Iniciante', 'Anfänger'], ['Confirmé', 'Skilled', 'Experiente', 'Erfahren'], ['Expert', 'Expert', 'Especialista', 'Profi'], ['Chef d’équipe', 'Team leader', 'Chefe de equipe', 'Teamleitung'], ['Légende du métier', 'Job legend', 'Lenda do ofício', 'Legende']];
    const M = () => S().metiers = S().metiers || {}, jour = () => { const s = S(); if (!s.metJ || s.metJ.j !== s.tours) s.metJ = { j: s.tours, l: [] }; return s.metJ.l; };
    const grade = m => R.grades.filter(n => (M()[m.id] || 0) >= n).length - 1, salaire = m => Math.round(m.paie * R.paie[grade(m)]);
    const ici = () => METIERS.find(m => m.lieu === Stage3D.lieu());

    // ───────── LA LISTE ─────────
    function liste() {
        if (S().tuto !== 'fini') return Monde.guider('marche', 'boulot'); Telephone.fermer();
        const l = jour(), la = Stage3D.lieu(), tri = [...METIERS].sort((a, b) => (b.lieu === la) - (a.lieu === la)), reste = R.parJour - l.length;
        Monde.feuille('💼', L('Travail', 'Work', 'Trabalho', 'Arbeit'), tri.map(m => {
            const fait = l.includes(m.id), g = grade(m), n = M()[m.id] || 0, suite = R.grades[g + 1];
            return { ic: m.ic, nom: L(...m.nom), note: `${'⭐'.repeat(g + 1)} ${L(...GRADES[g])}`, jauge: suite ? (n - R.grades[g]) / (suite - R.grades[g]) * 100 : 100, on: m.lieu === la && !fait, v: fait ? '✓ ☀️' : `💰 ${nbCourt(convertPrice(salaire(m)))}`, off: fait || reste <= 0, fn: () => aller(m) };
        }), `<p class="aide">⚡ −${R.energie} · ${L('Métiers encore possibles aujourd’hui', 'Jobs left today', 'Trabalhos restantes hoje', 'Jobs heute noch möglich')} : <b>${reste}</b></p>`);
    }
    async function aller(m) { Monde.fermer(); if (Stage3D.lieu() !== m.lieu) { Monde.aller(m.lieu); await Promise.race([Stage3D.pret(), pause(9000)]); await pause(500); } travailler(m); }

    // ───────── AU TRAVAIL ─────────
    function panneau() { let z = $('metier'); if (!z) { z = document.createElement('div'); z.id = 'metier'; z.innerHTML = '<div class="mt-haut"><b id="mt-nom"></b><span id="mt-pts"></span></div><div id="mt-jeu"></div>'; document.querySelector('.app-container').append(z); } return z; }
    const points = (n, l) => { $('mt-pts').innerHTML = Array.from({ length: n }, (_, i) => `<i class="${l[i] === undefined ? '' : l[i] > .8 ? 'top' : l[i] > .3 ? 'bon' : 'rate'}"></i>`).join(''); };
    const client = (t, ms) => Monde.bulle(Stage3D.acteur('patron') || Stage3D.moi(), t, ms);
    const JEUX = {
        // On voit la commande un instant, puis on la refait dans l'ordre
        async commande(m, g) {
            const res = []; points(4, res);
            for (let i = 0; i < 4; i++) {
                const n = Math.min(5, 2 + Math.floor(i / 2) + (g > 1 ? 1 : 0)), c = Array.from({ length: n }, () => au(m.o.l)); let k = 0, juste = 0;
                $('mt-jeu').innerHTML = `<p class="mt-cde">${c.join(' ')}</p>`; client(c.join(''), 1300 + n * 260); await pause(1100 + n * 330);
                await new Promise(ok => {
                    const fin = setTimeout(ok, 3000 + n * 1500);
                    $('mt-jeu').innerHTML = `<p class="mt-cde">${c.map(() => '<u></u>').join('')}</p><div class="mt-choix">${melange(m.o.l).map(x => `<button data-v="${x}">${x}</button>`).join('')}</div>`;
                    $('mt-jeu').querySelectorAll('button').forEach(b => b.onclick = () => { if (k >= n) return; const bon = b.dataset.v === c[k], u = $('mt-jeu').querySelectorAll('u')[k]; u.textContent = b.dataset.v; u.className = bon ? 'ok' : 'non'; if (bon) juste++; Telephone.son(bon ? 660 + k * 80 : 220, .08); if (++k >= n) { clearTimeout(fin); setTimeout(ok, 450); } });
                });
                res.push(juste / n); points(4, res); client(juste === n ? '😍' : juste ? '🙂' : '😅', 900); await pause(350);
            }
            return res;
        },
        // Chaque objet va dans le bon bac
        async tri(m, g) {
            const res = [], n = 10; points(n, res);
            for (let i = 0; i < n; i++) {
                const k = Math.random() < .5 ? 0 : 1, x = au(m.o.l[k]), T = Math.max(1300, 2600 - i * 110 - g * 120);
                res.push(await new Promise(ok => { const t0 = performance.now(), fin = setTimeout(() => ok(0), T); $('mt-jeu').innerHTML = `<p class="mt-obj" style="animation-duration:${T}ms">${x}</p><div class="mt-bacs">${m.o.bac.map((b, j) => `<button data-v="${j}">${b}</button>`).join('')}</div>`; $('mt-jeu').querySelectorAll('button').forEach(b => b.onclick = () => { clearTimeout(fin); const bon = +b.dataset.v === k; Telephone.son(bon ? 700 : 220, .07); ok(bon ? performance.now() - t0 < T * .6 ? 1 : .8 : 0); }); }));
                points(n, res);
            }
            return res;
        },
        // On remplit, et on s'arrête dans la zone verte
        async dose(m, g) {
            const res = []; points(5, res);
            for (let i = 0; i < 5; i++) {
                const l = Math.max(12, 24 - i * 2 - g * 2), z = 28 + Math.random() * (62 - l), v = .042 + i * .006 + g * .004;
                res.push(await new Promise(ok => {
                    let n = 0, t = performance.now(), fini = false; $('mt-jeu').innerHTML = `<div class="mt-dose"><em style="left:${z}%;width:${l}%"></em><i></i><b>${m.o.ic}</b><span>${m.o.but}</span></div><button class="btn large">✋ ${L('Stop', 'Stop', 'Pare', 'Stopp')}</button>`;
                    const b = $('mt-jeu').querySelector('i'), clore = () => { if (fini) return; fini = true; clearInterval(h); const e = n < z ? z - n : n > z + l ? n - z - l : 0; Telephone.son(e ? 260 : 880, .1); client(e ? e < 8 ? '🙂' : '😅' : '😍', 800); setTimeout(() => ok(e ? e < 8 ? .5 : 0 : 1), 420); };
                    const h = setInterval(() => { const q = performance.now(); n += (q - t) * v; t = q; b.style.width = Math.min(100, n) + '%'; if (n >= 100) clore(); }, 16); $('mt-jeu').querySelector('button').onpointerdown = clore;
                }));
                points(5, res);
            }
            return res;
        },
        async rythme() { $('metier').classList.remove('show'); return [await Monde.rythme(7)]; }
    };
    const travailler = m => Monde.seul(async () => {
        if (jour().includes(m.id)) return Guide.manque('demain'); if (jour().length >= R.parJour) return Guide.manque('demain');
        if (p().energy < R.energie) return Guide.manque('energie', R.energie);
        const g = grade(m), z = panneau(), app = document.querySelector('.app-container'); jour().push(m.id); $('mt-nom').innerHTML = `${m.ic} ${L(...m.nom)}`; $('mt-jeu').innerHTML = `<p class="mt-cde">3</p>`; points(0, []); z.classList.add('show'); app.classList.add('au-travail');
        const moi = Stage3D.moi(); if (moi) moi.angle = 0; const anim = setInterval(() => Stage3D.geste(Stage3D.moi(), m.geste, 2.4), 2600); let note = .5;
        try { for (let i = 3; i > 0; i--) { $('mt-jeu').innerHTML = `<p class="mt-cde">${i}</p>`; await pause(450); } const l = await JEUX[m.jeu](m, g); note = l.reduce((a, b) => a + b, 0) / l.length; }
        finally { clearInterval(anim); z.classList.remove('show'); app.classList.remove('au-travail'); }
        payer(m, note);
    })();
    function payer(m, note) {
        const s = S(), g0 = grade(m), brut = convertPrice(Math.round(salaire(m) * (.45 + note * .75)));
        if (note >= .5) M()[m.id] = (M()[m.id] || 0) + 1; const g = grade(m); s.boulot = (s.boulot || 0) + 1;
        p().cash += brut; Monde.faire({ e: Math.min(R.energie, p().energy), h: 2.6, xp: 8, b: Object.assign({ social: 4, moral: note > .8 ? 4 : -2 }, m.b) });
        const etoiles = '⭐'.repeat(Math.max(1, Math.round(note * 3))), finir = () => { updateUI(); sauver(); };
        if (g > g0) { triggerConfetti(); s.pieces += 3 + g * 2; addNews(`${m.ic} ${L(...m.nom)} : ${L(...GRADES[g])} !`, 'success'); }
        finir(); Stage3D.geste(Stage3D.moi(), note > .5 ? 'fete' : 'mains', 1.6);
        Monde.feuille(m.ic, `${etoiles} +${nbCourt(brut)} ${symbole()}`, [
            { ic: '🎬', nom: L('Doubler ma paie', 'Double my pay', 'Dobrar meu pagamento', 'Lohn verdoppeln'), v: `+${nbCourt(brut)}`, off: Boutique.reste() <= 0, fn: () => Boutique.video(() => { p().cash += brut; Monde.fermer(); notify(`💰 +${nbCourt(brut)} ${symbole()}`, 'success'); finir(); }) },
            { ic: '👍', nom: L('Merci, à demain !', 'Thanks, see you tomorrow!', 'Valeu, até amanhã!', 'Danke, bis morgen!'), v: '✓', on: true, fn: () => Monde.fermer() }, { ic: '💼', nom: L('Un autre travail', 'Another job', 'Outro trabalho', 'Ein anderer Job'), v: `${R.parJour - jour().length}`, off: jour().length >= R.parJour, fn: liste }],
        g > g0 ? `<p class="aide">🎉 ${L('Promotion', 'Promotion', 'Promoção', 'Beförderung')} : <b>${L(...GRADES[g])}</b> · 🪙 +${3 + g * 2}</p>` : '');
    }

    // ───────── LE PATRON, DANS CHAQUE LIEU ─────────
    const HAUTS = ['#12804F', '#1767B3', '#D6246E', '#F77F00'];
    function gens(lieu, l, habit) { const m = METIERS.find(x => x.lieu === lieu); if (!m || !m.pos || S().tuto !== 'fini' || jour().includes(m.id)) return; const [x, z, ry] = m.pos, k = METIERS.indexOf(m); l.push({ id: 'patron', spec: Object.assign(habit(200 + k * 7, k % 2 ? 'm' : 'f'), { haut: HAUTS[k % 4] }), x, z, ry, act: 'metier', ic: '💼' }); }
    Object.assign(Monde.TOUCHE, { metier: r => { const m = ici(); if (!m) return liste(); Monde.roue(r, [{ ic: m.ic, nom: L(...m.nom), c: `💰 ${nbCourt(convertPrice(salaire(m)))} · −${R.energie}⚡`, off: jour().includes(m.id), fn: () => travailler(m) }, { ic: '💼', nom: L('Tous les métiers', 'All jobs', 'Todos os trabalhos', 'Alle Jobs'), fn: liste }]); } });
    document.addEventListener('DOMContentLoaded', installer); if (document.readyState !== 'loading') installer();
    function installer() { if ($('btn-travail')) return; const b = document.createElement('button'); b.id = 'btn-travail'; b.onclick = liste; b.innerHTML = '<i>💼</i><span></span>'; document.querySelector('.etat').append(b); }
    // Le bouton dit le métier du lieu où l'on est
    setInterval(() => { const b = $('btn-travail'); if (!b || !game.sim || document.hidden) return; const m = ici(), libre = m && !jour().includes(m.id), t = L('Travail', 'Work', 'Trabalho', 'Arbeit'), s = b.lastElementChild; if (s.textContent !== t) s.textContent = t; b.classList.toggle('ici', !!libre); b.hidden = S().tuto !== 'fini'; }, 700);

    window.Metiers = { METIERS, liste, travailler, gens, grade, payer };
})();
