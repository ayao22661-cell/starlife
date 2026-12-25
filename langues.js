/**
 * STARLIFE — Langues
 * Le joueur choisit sa langue en premier (elle ne dépend plus du pays).
 * fr, en, pt, de sont écrits dans le code du jeu ; les autres viennent de langues/<code>.js, chargé seulement si besoin.
 */
(function () {
    'use strict';
    // [code, nom dans sa langue]
    const LISTE = [['fr', 'Français'], ['en', 'English'], ['es', 'Español'], ['pt', 'Português'], ['de', 'Deutsch'], ['id', 'Bahasa Indonesia'], ['hi', 'हिन्दी'], ['ja', '日本語'], ['ko', '한국어'], ['zh', '简体中文'], ['th', 'ไทย'], ['vi', 'Tiếng Việt'], ['it', 'Italiano'], ['tr', 'Türkçe'], ['ru', 'Русский'], ['ar', 'العربية']];
    const CLE = 'starlife_langue', connue = c => LISTE.some(l => l[0] === c);
    let D = null, modeles = [];

    // Texte du jeu [fr, en, pt, de] dans une langue ajoutée. Sans traduction : l'anglais.
    function traduire(a) {
        if (typeof a[0] !== 'string') return (Array.isArray(a[0]) && D && D.listes[a[0][0]]) || a[1] || a[0]; // liste de titres de chansons
        const t = D && D.textes[a[0] + '|' + a[1]];
        if (t) return t;
        // Phrases avec un nom ou un chiffre dedans : « {0} » dans langues/<code>.js
        if (D && a[1]) for (const [re, sortie] of modeles) { const m = re.exec(a[1]); if (m) return sortie.replace(/\{(\d)\}/g, (_, i) => m[+i + 1]); }
        return a[1] || a[0];
    }
    function recevoir(d) {
        D = d;
        modeles = Object.entries(d.modeles).map(([en, t]) => [new RegExp('^' + en.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\d\}/g, '(.+?)') + '$'), t]);
    }
    // Les nombres suivent la langue du jeu, pas celle du téléphone (chiffres occidentaux partout)
    const nombre = Number.prototype.toLocaleString;
    Number.prototype.toLocaleString = function (l, o) { return nombre.call(this, l || (window.LANG || 'en') + '-u-nu-latn', o); };
    const TEMPS = { ja: ['分', '時間'], ko: ['분', '시간'], zh: ['分钟', '小时'], hi: ['मिनट', 'घंटे'], th: ['นาที', 'ชม.'], vi: ['phút', 'giờ'], tr: ['dk', 'sa'], ru: ['мин', 'ч'], ar: ['د', 'س'] };
    const temps = (n, heures) => `${n} ${(TEMPS[window.LANG] || ['min', 'h'])[heures ? 1 : 0]}`;
    const rang = n => ({ fr: 'n°', pt: 'nº ', es: 'n.º ', de: 'Nr. ', it: 'n. ', ru: '№ ' }[window.LANG] || '#') + n;
    // Nom, lieu et petit boulot de chaque pays, noms des genres
    function pays() {
        const P = window.PAYS_TEXTES, i = P.langues.indexOf(window.LANG);
        window.PAYS.forEach(p => {
            // En arabe, « R$ » doit garder son sens de lecture
            const sym = p.currency.symbol.replace(/\u200E/g, ''); p.currency.symbol = window.LANG === 'ar' ? `\u200E${sym}\u200E` : sym;
            if (p.regler) return p.regler(i); // pays du monde : paysdumonde.js
            const t = P.pays[p.id];
            p.name = t[0][i]; p.spot = t[1][i]; p.job = t[2][i];
            if (P.villes[p.id]) p.city = P.villes[p.id][i];
            if (window.LANG !== 'fr' && P.salles[p.id]) p.venues = P.salles[p.id];
            p.genres.forEach(g => { if (P.genres[g[0]]) g[1] = P.genres[g[0]][i]; });
        });
    }
    function choisie() { const c = localStorage.getItem(CLE); return connue(c) ? c : null; }
    function appliquer(c) {
        localStorage.setItem(CLE, c);
        window.LANG = c; document.documentElement.lang = c; document.documentElement.dir = c === 'ar' ? 'rtl' : 'ltr';
        window.reglerLangue(c);
        const fin = () => { pays(); document.querySelectorAll('[data-l]').forEach(e => { e.textContent = window.T(JSON.parse(e.dataset.l)); }); };
        if (['fr', 'en', 'pt', 'de'].includes(c)) { fin(); return Promise.resolve(); }
        return new Promise(ok => {
            const s = document.createElement('script');
            s.src = `langues/${c}.js`; s.onload = s.onerror = () => { fin(); ok(); };
            document.head.appendChild(s);
        });
    }
    // Premier écran du jeu. La langue du téléphone est mise en avant.
    function ecran(enJeu) {
        const tel = (navigator.languages || [navigator.language]).map(l => String(l).slice(0, 2).toLowerCase()).map(l => l === 'in' ? 'id' : l).find(connue) || 'en', actuelle = choisie() || tel;
        const e = document.getElementById('langue-ecran');
        document.getElementById('langue-liste').innerHTML = [...LISTE].sort((a, b) => (b[0] === actuelle) - (a[0] === actuelle)).map(l => `<button lang="${l[0]}" class="${l[0] === actuelle ? 'is-on' : ''}" data-c="${l[0]}">${l[1]}</button>`).join('') + (enJeu ? '<button class="l-x" data-x="1">✕</button>' : '');
        const x = e.querySelector('[data-x]'); if (x) x.onclick = () => e.classList.add('hidden');
        e.classList.remove('hidden');
        return new Promise(ok => { document.querySelectorAll('#langue-liste button[data-c]').forEach(b => { b.onclick = () => appliquer(b.dataset.c).then(() => { e.classList.add('hidden'); ok(); }); }); });
    }
    // Depuis les réglages : on garde la partie, le jeu redémarre dans la nouvelle langue
    function changer() {
        // À l'écran du nom, la partie n'a pas commencé : le jeu reviendra à cet écran, avec le même personnage.
        const debut = !document.getElementById('onboarding-overlay').classList.contains('hidden');
        if (debut) game.creation = { nom: document.getElementById('player-pseudo-input').value };
        sauver();
        ecran(true).then(() => location.reload());
    }

    window.Langues = { LISTE, temps, rang, traduire, recevoir, choisie, appliquer, ecran, changer };
})();
