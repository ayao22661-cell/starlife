/**
 * STARLIFE — Les mini-jeux du téléphone
 * Piano Star, Attrape-notes, Super Saut et Mémo. Les amis ont aussi leurs scores : bats-les !
 */
(function () {
    'use strict';
    const $ = id => document.getElementById(id), L = (...a) => window.T(a), au = l => l[Math.floor(Math.random() * l.length)];
    const X = window.Telephone, S = () => Sim.etat();
    // base : un bon score, sert à régler les amis et les pièces
    const JEUX = {
        piano: { ic: '🎹', nom: () => 'Piano Star', aide: () => L('Touche les notes noires, de bas en haut.', 'Tap the black notes, bottom to top.', 'Toque nas notas pretas, de baixo para cima.', 'Tippe die schwarzen Noten, von unten nach oben.'), base: 45, couleur: '#1767B3' },
        attrape: { ic: '🧺', nom: () => L('Attrape-notes', 'Note Catcher', 'Pega-notas', 'Notenfänger'), aide: () => L('Glisse ton doigt. Attrape les notes, évite les cactus.', 'Slide your finger. Catch notes, avoid cacti.', 'Deslize o dedo. Pegue notas, evite cactos.', 'Wisch mit dem Finger. Fang Noten, meide Kakteen.'), base: 50, couleur: '#12804F' },
        saut: { ic: '🏃', nom: () => L('Super Saut', 'Super Jump', 'Super Salto', 'Supersprung'), aide: () => L('Touche pour sauter. Deux fois pour aller plus haut.', 'Tap to jump. Tap twice to go higher.', 'Toque para pular. Duas vezes para ir mais alto.', 'Tippe zum Springen. Zweimal für mehr Höhe.'), base: 60, couleur: '#C2541B' },
        memo: { ic: '🧠', nom: () => L('Mémo', 'Memory', 'Memória', 'Memory'), aide: () => L('Retrouve les paires en peu de coups.', 'Find the pairs in few moves.', 'Ache os pares em poucas jogadas.', 'Finde die Paare mit wenigen Zügen.'), base: 60, couleur: '#8A5BD6' }
    };
    // Partie jouée sur place (salle de jeux, parc…) : { id, b } ; ce qu'on gagne dépend du score
    let reel = null;
    const scoreAmi = (id, i) => Math.round(JEUX[id].base * (.35 + ((i * 37 + (S().tours || 0) * 13 + id.length * 11) % 75) / 100));
    const amis = () => Monde.contacts().map((c, i) => i).filter(i => Monde.contacts()[i].ami > 0).sort((a, b) => Monde.contacts()[b].ami - Monde.contacts()[a].ami).slice(0, 4);
    const classement = (id, mien) => amis().map(i => ({ q: 'g' + i, s: scoreAmi(id, i) })).concat({ q: 'moi', s: mien }).sort((a, b) => b.s - a.s);

    X.ECRANS.jeux = () => X.ecran(`🎮 ${L('Jeux', 'Games', 'Jogos', 'Spiele')}`, `<p class="t-tend">🪙 ${Math.max(0, REGLAGES_TELEPHONE.partiesPayees - X.T().parties)} ${L('parties à récompense aujourd’hui', 'reward games left today', 'partidas com prêmio hoje', 'Spiele mit Belohnung heute')}</p>
        <button class="ft-entree" onclick="Telephone.va('football')"><i>⚽</i><span><b>${L('Football 3D', '3D Football', 'Futebol 3D', '3D-Fußball')}</b>🏆 ${L('Coupe, matchs, tirs au but', 'Cup, matches, penalties', 'Copa, jogos, pênaltis', 'Pokal, Spiele, Elfmeter')}</span><em>▶</em></button><div class="t-jeux">${Object.entries(JEUX).filter(([, j]) => !j.cache).map(([k, j]) => `<button style="background:${j.couleur}" onclick="Jeux.presenter('${k}')"><i>${j.ic}</i><b>${j.nom()}</b><small>🏆 ${X.T().records[k] || 0}</small></button>`).join('')}</div>`);

    X.ECRANS.partie = id => X.ecran(`${JEUX[id].ic} ${JEUX[id].nom()}`, `<div class="t-fin"><i>${JEUX[id].ic}</i><p>${JEUX[id].aide()}</p><button class="btn" onclick="Jeux.lancer('${id}')">▶ ${L('Jouer', 'Play', 'Jogar', 'Spielen')}</button></div>${tableau(id, X.T().records[id] || 0)}`);
    const tableau = (id, s) => `<div class="t-liste">${classement(id, s).map((x, i) => `<div class="${x.q === 'moi' ? 'is-on' : ''}"><b>${['🥇', '🥈', '🥉'][i] || i + 1}</b>${X.tete(x.q)}<span><b>${proteger(X.nom(x.q))}</b></span><b>${x.s}</b></div>`).join('')}</div>`;

    function fin(id, score) {
        X.enJeu(false);
        const t = X.T(), avant = t.records[id] || 0, record = score > avant, j = JEUX[id], vrai = reel && reel.id === id ? reel : null, paye = vrai || t.parties < REGLAGES_TELEPHONE.partiesPayees;
        const battus = amis().filter(i => scoreAmi(id, i) < score && scoreAmi(id, i) >= avant);
        t.parties++; if (record) t.records[id] = score;
        const o = paye ? { moral: 6, pieces: (score >= j.base * .5 ? 1 : 0) + (record && score >= j.base * .5 ? 1 : 0) } : { moral: 1 };
        if (id === 'piano' && paye) o.inspi = 4;
        if (vrai) { const k = Math.min(1, .55 + .45 * score / j.base); delete o.moral; Object.entries(vrai.b).forEach(([c, v]) => { o[c] = Math.round(v * k); }); t.parties--; }
        else if (paye && j.b) Object.assign(o, j.b);
        reel = null;
        const fx = X.gagner(o);
        if (record) triggerConfetti();
        if (battus.length && !t.defis) { t.defis = 1; setTimeout(() => X.recevoir('g' + battus[0], 'record'), 2500); }
        X.ecran(`${j.ic} ${j.nom()}`, `<div class="t-fin"><i>${record ? '🏆' : '🎮'}</i><h3>${score}</h3><p>${record ? L('Nouveau record !', 'New record!', 'Novo recorde!', 'Neuer Rekord!') : `${L('Record', 'Best', 'Recorde', 'Rekord')} : ${t.records[id] || 0}`}<br>${fx}</p>
            <div class="t-duo"><button class="btn" onclick="Jeux.lancer('${id}')">↻ ${L('Rejouer', 'Again', 'De novo', 'Nochmal')}</button><button class="btn second" onclick="Jeux.partager('${id}',${score})">📸 ${L('Publier', 'Post', 'Postar', 'Posten')}</button></div></div>${tableau(id, t.records[id] || 0)}`);
    }
    const partager = (id, s) => X.partager(L(`${s} points à ${JEUX[id].nom()}, qui dit mieux ?`, `${s} points at ${JEUX[id].nom()}, beat that!`, `${s} pontos no ${JEUX[id].nom()}, quem supera?`, `${s} Punkte bei ${JEUX[id].nom()}, wer bietet mehr?`));

    // ───────── LE MOTEUR ─────────
    // pas(dt) dessine une image ; toucher(x, y, type) reçoit le doigt
    function toile(id, creer) {
        X.va('partie', id);
        X.ecran(`${JEUX[id].ic} <b id="j-score">0</b>`, '<canvas id="j-toile"></canvas>', 'jeu' + (reel && reel.id === id ? ' salle' : ''));
        const c = $('j-toile'), cadre = c.parentElement, d = Math.min(3, devicePixelRatio || 1), h = cadre.clientHeight, w = Math.min(cadre.clientWidth, h * .95), g = c.getContext('2d');
        // Le téléphone tourne en pleine partie : l'image garde ses proportions
        const caler = () => { const k = Math.min(cadre.clientWidth / w, cadre.clientHeight / h); if (k > 0) { c.style.width = w * k + 'px'; c.style.height = h * k + 'px'; } }, oeil = new ResizeObserver(caler); caler(); oeil.observe(cadre);
        c.width = w * d; c.height = h * d; g.scale(d, d); g.textAlign = 'center'; g.textBaseline = 'middle';
        let vivant = true, avant = performance.now(), score = 0;
        const tete = new Image(); tete.src = game.player.avatarUrl || '';
        const J = {
            w, h, g, points: n => { score = Math.max(0, score + n); $('j-score').textContent = Math.floor(score); },
            score: () => Math.floor(score),
            emoji: (e, x, y, t) => { g.font = `${t}px system-ui, sans-serif`; g.fillText(e, x, y); },
            tete: (x, y, t) => { g.save(); g.beginPath(); g.arc(x, y, t / 2, 0, 7); g.fillStyle = '#FFB81C'; g.fill(); g.clip(); if (tete.complete && tete.naturalWidth) g.drawImage(tete, x - t / 2, y - t / 2, t, t); g.restore(); },
            perdu: () => { if (!vivant) return; vivant = false; X.son(160, .4); setTimeout(() => { if (X.joue()) fin(id, Math.floor(score)); }, 700); }
        };
        const jeu = creer(J);
        const pos = e => { const b = c.getBoundingClientRect(); return [(e.clientX - b.left) * w / b.width, (e.clientY - b.top) * h / b.height]; };
        c.onpointerdown = e => { try { c.setPointerCapture(e.pointerId); } catch (x) { /* doigt simulé */ } if (vivant) jeu.toucher(...pos(e), 1); };
        c.onpointermove = e => { if (vivant) jeu.toucher(...pos(e), 0); };
        c.onpointerup = () => { if (vivant && jeu.lacher) jeu.lacher(); };
        const clavier = e => { if (vivant && jeu.clavier) jeu.clavier(e); };
        document.addEventListener('keydown', clavier);
        let boucle = requestAnimationFrame(function pas(t) { boucle = requestAnimationFrame(pas); const dt = Math.min(.05, (t - avant) / 1000); avant = t; if (vivant) { g.clearRect(0, 0, w, h); jeu.pas(Math.max(0, dt)); } });
        X.enJeu(true, () => { vivant = false; oeil.disconnect(); cancelAnimationFrame(boucle); document.removeEventListener('keydown', clavier); });
        jeu.pas(0);
    }

    const GAMME = [523, 587, 659, 784, 880, 1047, 880, 784, 659, 587];
    function piano(J) {
        const { w, h, g } = J, cw = w / 4, th = h / 4.4; let l = [], v = 0, n = 0, rate = -1;
        const ajoute = () => { const d = l[l.length - 1]; let c; do c = Math.floor(Math.random() * 4); while (d && c === d.c); l.push({ c, y: d ? d.y - th : h - th * 2 }); };
        for (let i = 0; i < 6; i++) ajoute();
        const taper = c => {
            const t = l.find(x => !x.ok); if (!t || t.y + th < 0) return;
            if (c !== t.c) { rate = c; return J.perdu(); }
            t.ok = 1; n++; J.points(1); X.son(GAMME[n % GAMME.length], .25); if (!v) v = h * .42;
        };
        return {
            toucher: (x, y, bas) => { if (bas) taper(Math.min(3, Math.max(0, Math.floor(x / cw)))); },
            clavier: e => { const k = { d: 0, f: 1, j: 2, k: 3 }[e.key]; if (k !== undefined && !e.repeat) taper(k); },
            pas: dt => {
                const vite = v * (1 + n * .014);
                g.fillStyle = '#EAF3FA'; g.fillRect(0, 0, w, h);
                if (rate >= 0) { g.fillStyle = '#F6B0A9'; g.fillRect(rate * cw, 0, cw, h); }
                g.strokeStyle = '#C5D8E6'; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(i * cw, 0); g.lineTo(i * cw, h); g.stroke(); }
                l.forEach(t => { t.y += vite * dt; g.fillStyle = t.ok ? '#FFD97A' : '#10242B'; g.beginPath(); g.roundRect(t.c * cw + 3, t.y + 3, cw - 6, th - 6, 10); g.fill(); if (!t.ok) { g.fillStyle = '#fff'; J.emoji('♪', t.c * cw + cw / 2, t.y + th / 2, 26); } });
                if (!v) { const t = l[0]; g.fillStyle = '#10242B'; J.emoji('👆', t.c * cw + cw / 2, t.y + th + 24, 34); }
                if (l[0].y > h) { if (!l[0].ok) return J.perdu(); l.shift(); }
                const q = l.find(x => !x.ok); if (q && q.y > h - th * .15) return J.perdu();
                while (l.length < 7) ajoute();
            }
        };
    }
    function attrape(J) {
        const { w, h, g } = J; let x = w / 2, l = [], t = 0, prochain = .4, vies = 3, choc = 0;
        return {
            toucher: a => { x = Math.max(30, Math.min(w - 30, a)); },
            clavier: e => { if (e.key === 'ArrowLeft') x = Math.max(30, x - 34); if (e.key === 'ArrowRight') x = Math.min(w - 30, x + 34); },
            pas: dt => {
                t += dt; prochain -= dt; choc = Math.max(0, choc - dt);
                if (prochain <= 0) { const m = Math.random() < Math.min(.45, .18 + t * .006); l.push({ x: m && Math.random() < .5 ? x : 26 + Math.random() * (w - 52), y: -20, e: m ? '🌵' : Math.random() < .12 ? '⭐' : au(['🎵', '🎶', '🎼']), v: h * (.32 + Math.min(.6, t * .009)) * (.85 + Math.random() * .3) }); prochain = Math.max(.24, .72 - t * .009); }
                const ciel = g.createLinearGradient(0, 0, 0, h); ciel.addColorStop(0, '#0B3A35'); ciel.addColorStop(1, '#2E9E5B'); g.fillStyle = ciel; g.fillRect(0, 0, w, h);
                l = l.filter(o => {
                    o.y += o.v * dt; g.fillStyle = '#fff'; J.emoji(o.e, o.x, o.y, 34);
                    if (Math.abs(o.y - (h - 58)) < 28 && Math.abs(o.x - x) < 42) { if (o.e === '🌵') { vies--; choc = .4; X.son(140, .25); } else { J.points(o.e === '⭐' ? 5 : 1); X.son(o.e === '⭐' ? 1175 : 700, .12); } return false; }
                    return o.y < h + 30;
                });
                J.tete(x + (choc ? Math.sin(t * 60) * 5 : 0), h - 74, 52); J.emoji('🧺', x, h - 34, 50);
                J.emoji('❤️'.repeat(Math.max(0, vies)), 50, 24, 20);
                if (vies <= 0) J.perdu();
            }
        };
    }
    function saut(J) {
        const { w, h, g } = J, sol = h * .74, px = w * .2; let y = 0, vy = 0, sauts = 0, l = [], t = 0, dist = 0, prochain = 1.1;
        const sauter = () => { if (sauts < 2) { vy = -h * (sauts ? .95 : 1.12); sauts++; X.son(sauts > 1 ? 780 : 560, .12); } };
        return {
            toucher: (a, b, bas) => { if (bas) sauter(); },
            clavier: e => { if ((e.key === ' ' || e.key === 'ArrowUp') && !e.repeat) { e.preventDefault(); sauter(); } },
            pas: dt => {
                const v = w * (.62 + Math.min(.75, t * .013)); t += dt; dist += v * dt; prochain -= dt;
                vy += h * 3.1 * dt; y += vy * dt; if (y >= 0) { y = 0; vy = 0; sauts = 0; }
                if (prochain <= 0) { l.push({ x: w + 30, e: au(['📦', '🚧', '🛢️', '🌵']), y: 0 }); if (Math.random() < .6) l.push({ x: w + 30 + w * .22, e: '⭐', y: h * (.12 + Math.random() * .16) }); prochain = Math.max(.72, 1.35 - t * .012) + Math.random() * .7; }
                g.fillStyle = '#FFE1A8'; g.fillRect(0, 0, w, h);
                for (let i = 0; i < 7; i++) { const bx = ((i * w * .3 - dist * .25) % (w * 2.1) + w * 2.1) % (w * 2.1) - w * .2, bh = h * (.16 + i * 53 % 30 / 130); g.fillStyle = ['#F2B66B', '#EDA35A', '#F5C488'][i % 3]; g.fillRect(bx, sol - bh, w * .24, bh); }
                g.fillStyle = '#C2541B'; g.fillRect(0, sol, w, h - sol); g.fillStyle = '#E08A4E'; for (let i = 0; i < 6; i++) g.fillRect(((i * w / 5 - dist) % (w * 1.2) + w * 1.2) % (w * 1.2) - w * .1, sol + 18, w * .09, 7);
                const tx = px, ty = sol - 27 + y; let mort = false;
                g.fillStyle = '#10242B';
                l = l.filter(o => {
                    o.x -= v * dt; const oy = sol - 20 - o.y; J.emoji(o.e, o.x, oy, 38);
                    if (Math.abs(o.x - tx) < 31 && Math.abs(oy - ty) < 38) { if (o.e === '⭐') { J.points(5); X.son(1175, .12); return false; } mort = true; }
                    return o.x > -40;
                });
                J.points(dt * 1.6); J.tete(tx, ty, 54);
                if (mort) { J.emoji('💥', tx + 24, ty, 50); J.perdu(); }
            }
        };
    }

    function memo() {
        const IC = ['🎤', '🎹', '🥁', '🎸', '🎧', '💿', '🎷', '🎻'], l = [...IC, ...IC].sort(() => Math.random() - .5); let ouvertes = [], trouves = 0, coups = 0, bloque = false;
        X.va('partie', 'memo');
        X.ecran('🧠 <b id="j-score">0</b>', `<div class="t-memo">${l.map((x, i) => `<button data-i="${i}" aria-label="${i + 1}"><i>${x}</i></button>`).join('')}</div>`, 'jeu');
        X.enJeu(true, () => { bloque = true; });
        $('tel-corps').querySelectorAll('.t-memo button').forEach(b => b.onclick = () => {
            if (bloque || b.classList.contains('vu')) return;
            b.classList.add('vu'); ouvertes.push(b); X.son(620, .08);
            if (ouvertes.length < 2) return;
            coups++; $('j-score').textContent = coups; const [a, c] = ouvertes; ouvertes = [];
            if (l[a.dataset.i] === l[c.dataset.i]) { a.classList.add('ok'); c.classList.add('ok'); X.son(990, .2); if (++trouves === 8) setTimeout(() => { if (X.joue()) fin('memo', Math.max(5, 100 - (coups - 8) * 4)); }, 600); }
            else { bloque = true; setTimeout(() => { a.classList.remove('vu'); c.classList.remove('vu'); if (X.joue()) bloque = false; }, 750); }
        });
    }

    const JOUER = { piano: () => toile('piano', piano), attrape: () => toile('attrape', attrape), saut: () => toile('saut', saut), memo };
    // Les autres fichiers ajoutent leurs jeux ici
    const ajouter = (id, def, creer) => { JEUX[id] = def; JOUER[id] = typeof creer === 'function' ? () => toile(id, creer) : creer.lancer; };
    const surPlace = (id, b) => { reel = { id, b }; X.va('jeux'); JOUER[id](); };
    window.Jeux = { JEUX, ajouter, surPlace, fin, presenter: id => X.va('partie', id), lancer: id => JOUER[id](), partager, scoreAmi };
})();
