/**
 * STARLIFE — Les autres artistes
 * Chercher quelqu'un, voir le classement, écouter les sons des autres, aller à leurs concerts, les croiser en ville.
 * Les artistes sont les « rivaux » de chaque pays (donnees.js) et les stars qui font de la musique (reseau.js, social.js).
 */
(function () {
    'use strict';
    const $ = id => document.getElementById(id), L = (...a) => window.T(a), X = window.Telephone, N = window.Reseau, T = X.T;
    const S = () => Sim.etat(), p = () => game.player, au = l => l[Math.floor(Math.random() * l.length)], jour = () => S().tours || 0;
    const attendre = ms => new Promise(ok => setTimeout(ok, document.hidden ? 0 : ms));
    const h = (q, k = 0) => { let n = 7 + k * 131; for (const c of String(q)) n = Math.imul(n ^ c.charCodeAt(0), 16777619) >>> 0; return n >>> 3; };

    const R = window.REGLAGES_ARTISTES = {
        fans: [3e3, 2e4, 12e4, 9e5, 6e6, 4e7], // du plus petit au plus grand artiste d'un pays
        concert: 3000,                         // prix d'une place
        clameur: 9                             // durée d'un concert, en secondes
    };
    // Homme ou femme, dans l'ordre des rivaux de chaque pays
    const SEXES = { ci: 'fmmfmf', fr: 'mfmfmm', us: 'fmffmf', uk: 'fmffmf', br: 'mfmffm', ng: 'mfmfmf', de: 'fmfmff', jp: 'ffmffm', kr: 'fmmfmf', cn: 'ffmfmm', in: 'mfmmfm', th: 'fmffmm', id: 'fmfmfm' };

    // ───────── QUI SONT-ILS ─────────
    const LISTE = window.PAYS.flatMap(x => x.rivaux.map((n, k) => ({ q: 'r:' + n, n, k, pays: x }))), PAR = {};
    LISTE.forEach(a => { PAR[a.q] = a; });
    const fiche = q => PAR[q] || null;
    const etoile = q => q.startsWith('s:') ? N.STARS[q.slice(2)] : null;
    const chante = q => !!PAR[q] || !!(etoile(q) && /sing|\bDJ\b|diva|pop|rock|music|guitar|piano|violin/i.test(etoile(q).job[1]));
    const sexe = n => { const a = PAR['r:' + n]; return a ? (SEXES[a.pays.id] || 'fmfmfm')[a.k] : ''; };
    // Leur public bouge un peu chaque jour
    const fans = (q, j = jour()) => { const a = PAR[q]; if (!a) return etoile(q) ? etoile(q).abo : 0; return Math.round(R.fans[a.k] * (.6 + h(q) % 90 / 100) * (1 + Math.sin(j * .7 + h(q, 2) % 60) * .12)); };
    const metier = q => { const a = PAR[q]; return a ? `${a.pays.flag} ${a.pays.genres[h(q) % a.pays.genres.length][1]}` : ''; };
    // Quatre titres par artiste, toujours les mêmes
    const titres = q => { const l = Monde.titres(), n = h(q, 5); return [0, 1, 2, 3].map(i => ({ n: l[(n + i * 5) % l.length], s: Math.round(fans(q, 0) * [6, 3.1, 1.7, .8][i] * (.8 + h(q, i + 9) % 40 / 100)) })); };

    // ───────── ÉCOUTER ─────────
    const son = new Audio(); son.volume = .45;
    let joue = '', avant = false, garde = 0;
    function taire() { if (!joue) return; joue = ''; clearInterval(garde); son.pause(); if (avant) toggleMusic(); avant = false; }
    function ecouter(q, i) {
        const cle = q + '#' + i, meme = joue === cle; taire();
        if (!meme) {
            if (isMusicPlaying) { toggleMusic(); avant = true; }
            joue = cle; son.src = encodeURI(PISTES[h(cle) % PISTES.length] + '.m4a'); son.currentTime = 0; son.play().catch(() => {});
            // Vingt secondes, et on s'arrête si on quitte la page
            const t0 = Date.now(); garde = setInterval(() => { if (Date.now() - t0 > 20000 || !X.ouvert() || !document.querySelector('.t-sons')) { taire(); pastilles(); } }, 400);
            const t = T(); t.ecoutes = t.ecoutes && t.ecoutes.j === jour() ? t.ecoutes : { j: jour(), l: [] };
            if (!t.ecoutes.l.includes(q)) { t.ecoutes.l.push(q); if (t.ecoutes.l.length <= 4) X.gagner({ ami: 2, inspi: 4 }, q); }
        }
        pastilles();
    }
    function pastilles() { document.querySelectorAll('.t-sons button').forEach(e => { const on = e.dataset.cle === joue; e.classList.toggle('is-on', on); e.firstElementChild.textContent = on ? '⏸' : '▶'; }); }

    // ───────── SUR LA PAGE D'UN ARTISTE ─────────
    function bloc(q) {
        if (!chante(q)) return '';
        const vu = S().vuConcert === jour(), r = PAR[q], Q = proteger(q), rg = rang(q);
        return `<div class="t-artiste"><p>🏆 ${L('N°', 'No.', 'Nº', 'Nr. ')}${rg} ${L('mondial', 'worldwide', 'mundial', 'weltweit')}</p>
            <div class="t-duo"><button class="btn" ${vu ? 'disabled' : `onclick="Artistes.concert('${Q}')"`}>🎟️ ${L('Son concert', 'Go to show', 'Ver o show', 'Zum Konzert')} ${vu ? '✓' : Monde.prix(R.concert)}</button>${r ? `<button class="t-suivre" ${p().clashDoneThisWeek ? 'disabled' : `onclick="Artistes.battle('${Q}')"`}>🔥 Battle</button>` : ''}</div>
            ${(N.lienDe(q) || {}).f ? `<button class="btn large" ${S().duoMois ? 'disabled' : `onclick="Artistes.feat('${Q}')"`}>🎤 ${L('Faire un feat', 'Record a duet', 'Gravar um feat', 'Feature aufnehmen')} −10⚡</button>` : ''}
            <h4 class="t-sous">🎵 ${L('Ses sons', 'Songs', 'Músicas', 'Songs')}</h4><div class="t-liste t-sons">${titres(q).map((t, i) => `<button data-cle="${Q}#${i}" class="${joue === q + '#' + i ? 'is-on' : ''}" onclick="Artistes.ecouter('${Q}',${i})"><i>${joue === q + '#' + i ? '⏸' : '▶'}</i><span><b>${proteger(t.n)}</b></span><small>${nbCourt(t.s)}</small></button>`).join('')}</div></div>`;
    }
    function battle(q) {
        const a = PAR[q]; if (!a) return; X.fermer();
        const k = Clash.adversaires().find(x => x.name === a.n);
        Monde.battle(k || { name: a.n, pays: a.pays.id, power: Math.min(13, 4 + a.k + Math.floor(p().level / 4)), d: (S().duels || {})[a.n] || { v: 0, d: 0 } });
    }
    function feat(q) {
        if (S().duoMois || !X.depenser(10)) return;
        const s = S(); s.duo = -1; s.duoArt = X.nom(q); s.duoQui = q; s.duoMois = 1; sauver();
        notify(`🎤 ${proteger(X.nom(q))} ${L('t’attend au studio', 'awaits you in the studio', 'te espera no estúdio', 'wartet im Studio')}`, 'success');
        X.fermer(); Monde.aller('studio');
    }

    // ───────── LE CLASSEMENT ─────────
    const monde = () => [...LISTE.map(a => a.q), ...Object.keys(N.STARS).map(k => 's:' + k).filter(chante)];
    const rang = (q, l = monde(), j = jour()) => 1 + l.filter(x => x !== q && fans(x, j) > (q === 'moi' ? p().fans : fans(q, j))).length;
    let vue = '';
    X.ECRANS.artistes = v => {
        vue = v || vue || window.PAYS_ACTIF.id;
        const l = vue === 'monde' ? monde() : LISTE.filter(a => a.pays.id === vue).map(a => a.q), chezMoi = vue === 'monde' || vue === window.PAYS_ACTIF.id;
        const hier = q => rang(q, l, jour() - 1), tri = [...l, ...(chezMoi ? ['moi'] : [])].sort((a, b) => (b === 'moi' ? p().fans : fans(b)) - (a === 'moi' ? p().fans : fans(a)));
        const ligne = (q, i) => { const f = q === 'moi' ? p().fans : fans(q), d = q === 'moi' ? 0 : hier(q) - rang(q, l);
            return `<button class="${q === 'moi' ? 'is-on' : ''}" onclick="Telephone.va('profil','${proteger(q)}')"><b class="t-rang">${['🥇', '🥈', '🥉'][i] || i + 1}</b>${X.tete(q)}<span><b>${proteger(X.nom(q))}</b><small>${q === 'moi' ? `⭐ ${L('Toi', 'You', 'Você', 'Du')}` : PAR[q] ? metier(q) : `${etoile(q).f} ${L(...etoile(q).job)}`}</small></span><small class="${d > 0 ? 'haut' : d < 0 ? 'bas' : ''}">${d > 0 ? '▲ ' : d < 0 ? '▼ ' : ''}${nbCourt(f)}</small></button>`; };
        const moi = tri.indexOf('moi'), haut = tri.slice(0, 20).map(ligne).join(''), suite = moi >= 20 ? `</div><p class="t-rien">…</p><div class="t-liste">${tri.slice(Math.max(20, moi - 2), moi + 1).map((q, i) => ligne(q, Math.max(20, moi - 2) + i)).join('')}` : '';
        const cible = moi > 0 ? tri[moi - 1] : null, reste = cible ? fans(cible) - p().fans + 1 : 0;
        X.ecran(`🏆 ${L('Artistes', 'Artists', 'Artistas', 'Musikstars')}`, `<div class="t-puces">${[['monde', `🌍 ${L('Monde', 'World', 'Mundo', 'Welt')}`], ...[window.PAYS_ACTIF, ...window.PAYS.filter(x => x.id !== window.PAYS_ACTIF.id)].map(x => [x.id, `${x.flag} ${x.name}`])].map(([id, n]) => `<button class="${id === vue ? 'is-on' : ''}" onclick="Telephone.va('artistes','${id}')">${n}</button>`).join('')}</div>
            ${cible ? `<p class="t-tend">🎯 ${L('Encore', 'Only', 'Faltam', 'Noch')} <b>${nbCourt(reste)} fans</b> ${L('pour dépasser', 'to pass', 'para passar', 'bis zu')} <b>${proteger(X.nom(cible))}</b></p>` : chezMoi ? `<p class="t-tend">👑 ${L('Tu es n°1 !', 'You are number one!', 'Você é o nº 1!', 'Du bist die Nr. 1!')}</p>` : ''}
            <div class="t-liste">${haut}${suite}</div>`);
        const on = document.querySelector('.t-puces .is-on'); if (on) on.parentNode.scrollLeft = on.offsetLeft - 20;
    };
    // Chaque matin : qui as-tu dépassé chez toi ?
    function matin() {
        const s = S(), l = LISTE.filter(a => a.pays.id === window.PAYS_ACTIF.id).sort((a, b) => a.k - b.k), t = T();
        t.passes = t.passes || [];
        l.filter(a => p().fans > fans(a.q) * 1.05 && !t.passes.includes(a.n)).forEach(a => {
            t.passes.push(a.n); s.pieces += 5; p().buzz += 5;
            N.note(a.q, '😱', ['Tu m’as dépassé au classement !', 'You passed me in the charts!', 'Você me passou no ranking!', 'Du hast mich in den Charts überholt!']);
            addNews(L(`🏆 Tu dépasses ${a.n} au classement ! 🪙 +5`, `🏆 You pass ${a.n} in the charts! 🪙 +5`, `🏆 Você passou ${a.n} no ranking! 🪙 +5`, `🏆 Du überholst ${a.n} in den Charts! 🪙 +5`), 'success');
        });
    }

    // ───────── CHERCHER QUELQU'UN ─────────
    let mot = '', genre = 'tous';
    const plat = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'._-]/g, ' ').replace(/\s+/g, ' ').trim();
    const GENRES = () => [['tous', L('Tous', 'All', 'Todos', 'Alle')], ['stars', '🌟 Stars'], ['artistes', `🎤 ${L('Artistes', 'Artists', 'Artistas', 'Musik')}`], ['amis', `👥 ${L('Amis', 'Friends', 'Amigos', 'Freunde')}`], ['fans', '🎵 Fans']];
    function tous() {
        const l = [], add = (g, q, plus = '') => { const n = X.nom(q); if (n) l.push({ g, q, a: plat(n), b: plat(plus) }); };
        Object.entries(N.STARS).forEach(([k, s]) => add('stars', 's:' + k, L(...s.job)));
        LISTE.forEach(a => add('artistes', a.q, `${a.pays.name} ${a.pays.city} ${metier(a.q)}`));
        Monde.contacts().forEach((c, i) => add('amis', 'g' + i)); ['fam', 'amour', 'manager'].forEach(q => add('amis', q));
        const vus = new Set(), f = n => { const m = X.nom('f:' + n); if (!vus.has(m)) { vus.add(m); add('fans', 'f:' + n); } };
        (T().abo || []).forEach(a => f(a.n)); for (let n = 1; n <= 700; n++) f(n);
        return l;
    }
    function trouver(txt) {
        const m = plat(txt), l = tous().filter(x => genre === 'tous' || x.g === genre);
        if (!m) return genre === 'tous' ? [] : l.slice(0, 30).map(x => x.q);
        const note = x => x.a === m ? 0 : x.a.startsWith(m) ? 1 : x.a.includes(' ' + m) ? 2 : x.a.includes(m) ? 3 : x.b.includes(m) && m.length > 2 ? 4 : 9;
        return l.map(x => [x.q, note(x)]).filter(x => x[1] < 9).sort((a, b) => a[1] - b[1]).slice(0, 30).map(x => x[0]);
    }
    const actif = () => !!plat(mot) || genre !== 'tous';
    // Le champ reste en place pendant qu'on tape : seule la liste change
    function resultats() {
        const l = trouver(mot);
        return l.length ? `<div class="t-liste">${l.map(N.ligne).join('')}</div>` : `<p class="t-rien">🔎 ${L('Personne à ce nom. Essaie « Aya » ou « danse ».', 'No one by that name. Try “Aya” or “dance”.', 'Ninguém com esse nome. Tente “Aya”.', 'Niemand gefunden. Versuch „Aya“.')}</p>`;
    }
    const barre = () => `<form class="t-ecrire t-cherche" onsubmit="event.preventDefault();document.getElementById('t-mot').blur()"><input id="t-mot" type="search" maxlength="30" autocomplete="off" value="${proteger(mot)}" oninput="Artistes.taper(this.value)" placeholder="🔍 ${L('Chercher une personne…', 'Search for someone…', 'Buscar uma pessoa…', 'Person suchen…')}" aria-label="${L('Chercher une personne', 'Search for someone', 'Buscar uma pessoa', 'Person suchen')}"></form>
        <div class="t-puces">${GENRES().map(([g, n]) => `<button class="${g === genre ? 'is-on' : ''}" onclick="Artistes.filtrer('${g}')">${n}</button>`).join('')}</div>`;
    let suite = '';
    const page = decouvrir => { suite = decouvrir; return `${barre()}<div id="t-trouve">${actif() ? resultats() : decouvrir}</div>`; };
    function taper(v) { mot = v; $('t-trouve').innerHTML = actif() ? resultats() : suite; X.visages(); }
    function filtrer(g) { genre = g; X.redessiner(); }

    // ───────── EN CONCERT ─────────
    async function concert(q) {
        const s = S(), prix = convertPrice(R.concert);
        if (s.vuConcert === jour() || cinema || Monde.occupe()) return;
        if (p().cash < prix) return Guide.manque('argent', prix);
        if (!Stage3D.canPlay() || !X.depenser(5)) return;
        taire(); p().cash -= prix; s.vuConcert = jour(); cinema = true; Monde.fermer();
        const foule = Monde.foule(8), grand = Math.max(400, Math.min(50000, Math.round(fans(q) / 20)));
        try {
            Stage3D.spectacle('concert', [...foule, { id: 'artiste', spec: N.spec(q), x: 0, z: -.6, ry: 0, danse: true, fixe: true }], [2.7, 1.7, 215], { places: grand, pris: grand });
            await Promise.race([Stage3D.pret(), attendre(9000)]);
            const z = document.createElement('div'), t = titres(q)[0].n; let n = 0;
            z.className = 'en-concert'; z.innerHTML = `<b>${proteger(X.nom(q))}</b><span>🎵 ${proteger(t)}</span><div>${['👏', '🙌', '💃'].map(e => `<button aria-label="${e}">${e}</button>`).join('')}</div>`;
            document.querySelector('.app-container').appendChild(z);
            z.querySelectorAll('button').forEach(b => b.onclick = () => { n++; const m = Stage3D.moi(); Monde.bulle(m, b.textContent, 700); if (b.textContent === '💃') Stage3D.danser(m, 1.5); else Stage3D.geste(m, 'fete', 1); if (n % 3 === 0) Monde.bulle(Stage3D.acteur('foule' + n % 8), au(['😍', '🙌', '👏']), 900); });
            const musique = isMusicPlaying; if (musique) toggleMusic();
            son.src = encodeURI(PISTES[h(q + '#0') % PISTES.length] + '.m4a'); son.play().catch(() => {});
            for (let i = 0; i < R.clameur; i += 3) { const a = Stage3D.acteur('artiste'); if (a) Stage3D.danser(a, 3); Stage3D.gros(i === 3 ? a : null); Monde.bulle(a, au(['🎶', '🎤', '✨']), 1500); await attendre(3000); }
            son.pause(); if (musique) toggleMusic(); z.remove();
            s.compteConcerts = (s.compteConcerts || 0) + 1;
            Temps.avancer(60);
            // Une star qui te suit te fait monter sur scène
            const invite = (N.lienDe(q) || {}).f; if (invite) { triggerConfetti(); addNews(L(`🎤 ${X.nom(q)} t’invite sur scène !`, `🎤 ${X.nom(q)} brings you on stage!`, `🎤 ${X.nom(q)} te chama ao palco!`, `🎤 ${X.nom(q)} holt dich auf die Bühne!`), 'success'); }
            X.gagner(Object.assign({ ami: 8 + Math.min(4, Math.floor(n / 3)), moral: 14, inspi: 16, social: 6 }, invite ? { fans: 1.5, buzz: 4 } : {}), q);
        } finally { document.querySelectorAll('.en-concert').forEach(e => e.remove()); Stage3D.gros(null); Stage3D.spectacle(null); cinema = false; }
        X.ouvrir('profil', q);
    }

    // ───────── EN VILLE ─────────
    // Un artiste par lieu, un jour sur deux, à la place du deuxième ami (voir gens dans monde.js). Parfois une grande star, de passage.
    const PLACES = { parc: [-1.7, .9, 25], plage: [-.9, .1, 20], ville: [-1.8, .4, 25], marche: [-1.7, -.7, 20], cafe: [-1.4, .9, 30], disco: [-1.8, 1, 40] };
    function croise(lieu) {
        const i = Object.keys(PLACES).indexOf(lieu); if (i < 0 || (jour() + i) % 2) return null;
        const n = h(lieu + jour());
        if (n % 4 === 0) return 's:' + au_(Object.keys(N.STARS), n >> 2);
        const ici = LISTE.filter(a => a.pays.id === window.PAYS_ACTIF.id);
        return n % 4 === 1 ? au_(LISTE, n >> 2).q : au_(ici, n >> 2).q;
    }
    const au_ = (l, n) => l[n % l.length];
    function gens(lieu) {
        if (lieu === 'studio' && S().duoArt && S().duoQui) return [{ id: 'art', spec: N.spec(S().duoQui), x: 1.3, z: .6, ry: -35, act: 'artiste', ic: '🎤' }];
        const q = croise(lieu); if (!q || S().tuto !== 'fini') return [];
        const [x, z, ry] = PLACES[lieu];
        return [{ id: 'art', spec: N.spec(q), x, z, ry, act: 'artiste', ic: etoile(q) ? '👑' : '🎤', danse: lieu === 'disco' }];
    }
    const PAROLES = [[['On se connaît ? Ton visage me dit quelque chose !', 'Do we know each other? You look familiar!', 'A gente se conhece? Seu rosto é familiar!', 'Kennen wir uns? Dein Gesicht sagt mir was!']], [['J’ai écouté ton son dans le taxi !', 'I heard your song in the taxi!', 'Ouvi sua música no táxi!', 'Ich hab deinen Song im Taxi gehört!']], [['Un conseil : chante même les jours de pluie.', 'A tip: sing even on rainy days.', 'Um conselho: cante até na chuva.', 'Ein Tipp: Sing auch bei Regen.']], [['Je cherche un bon goûter. Tu connais ?', 'I need a good snack. Any ideas?', 'Procuro um bom lanche. Conhece?', 'Ich such einen guten Snack. Kennst du was?']]];
    const quiEst = () => Stage3D.lieu() === 'studio' ? S().duoQui : croise(Stage3D.lieu());
    function rencontre(r) {
        const q = quiEst(), M = Monde, t = T(); if (!q) return;
        t.croises = t.croises && t.croises.j === jour() ? t.croises : { j: jour(), l: [] };
        const fait = k => t.croises.l.includes(k + q), noter = k => { t.croises.l.push(k + q); sauver(); };
        M.roue(r, [
            { ic: '💬', nom: L('Discuter', 'Chat', 'Papo', 'Reden'), c: '−4⚡', off: fait('d'), fn: M.seul(async () => { if (!X.depenser(4)) return; const a = await M.approcher('art'); noter('d'); await M.dialogue(a, ['👋', '😊']); M.bulle(a, `<span class="dit">${L(...au(PAROLES)[0])}</span>`, 2600); await attendre(2600); X.gagner({ ami: 8, social: 10, moral: 5 }, q); M.lacher(a); }) },
            { ic: '🤳', nom: 'Selfie', c: '−5⚡', off: fait('s'), fn: M.seul(async () => { if (!X.depenser(5)) return; const a = await M.approcher('art'); noter('s'); Stage3D.geste(Stage3D.moi(), 'selfie', 1.6); M.bulle(a, '✌️', 1400); await attendre(1500);
                t.fil.push({ qui: 'moi', avec: q, t: X.now(), sc: au(['duo', 'amis']), txt: [`Devinez qui j’ai croisé ? ${X.nom(q)} !`, `Guess who I met? ${X.nom(q)}!`, `Adivinhem quem encontrei? ${X.nom(q)}!`, `Ratet, wen ich getroffen hab? ${X.nom(q)}!`], cible: Math.round(15 + p().fans * .05), com: X.commentaires(4) });
                X.gagner({ ami: 6, fans: 1, buzz: 3, moral: 4 }, q); M.lacher(a); }) },
            { ic: '📸', nom: proteger(X.nom(q)), fn: () => X.ouvrir('profil', q) },
            ...(PAR[q] ? [{ ic: '🔥', nom: 'Battle', c: '−30⚡', off: p().clashDoneThisWeek, fn: () => battle(q) }] : [])
        ]);
    }

    window.Artistes = { LISTE, fiche, sexe, fans, metier, chante, titres, ecouter, bloc, battle, feat, rang, matin, page, taper, filtrer, trouver, concert, gens, croise, rencontre };
})();
