/**
 * STARLIFE — Le téléphone
 * Accueil, réseau social (Vibz), messages, appareil photo, direct, actus, banque.
 * Tout agit sur la vraie partie : amis, fans, buzz, moral, clashs. Les mini-jeux sont dans jeux.js.
 */
window.REGLAGES_TELEPHONE = {
    pubsParJour: 2,        // publications qui rapportent, par jour
    energiePub: 3, energieDirect: 10,
    dureeDirect: 24,       // secondes
    partiesPayees: 3,      // parties de mini-jeu récompensées par jour
    messagesParJour: 7,
    fansParJour: 9,        // au-delà, les petites actions rapportent cinq fois moins de fans
    fans: .0015            // part de fans gagnée par une publication (.0015 = 0,15 %)
};

(function () {
    'use strict';
    const $ = id => document.getElementById(id), L = (...a) => window.T(a), R = window.REGLAGES_TELEPHONE;
    const p = () => game.player, S = () => Sim.etat(), au = l => l[Math.floor(Math.random() * l.length)], borne = v => Math.max(0, Math.min(100, v));
    const T = () => S().tel = S().tel || { jour: -1, fil: [], conv: {}, file: [], photos: [], actus: [], records: {}, fond: 0, pubs: 0, parties: 0, direct: 0, rep: 0, defis: 0 };
    const now = () => (S().tours || 0) * 1440 + (game.world.min || 0);
    const dire = t => Array.isArray(t) ? L(...t) : proteger(t);
    const pret = () => S().profil && S().tuto === 'fini';

    // ───────── QUI EST QUI ─────────
    // g3 : un ami, fam, amour, manager, r:Nom : un rival, fan
    const R_DE = { fam: 'family', amour: 'partner', manager: 'manager' };
    const contact = q => /^g\d/.test(q) ? Monde.contacts()[+q.slice(1)] : null;
    const nom = q => q === 'grp' ? L('La bande', 'The gang', 'A galera', 'Die Clique') : /^[sfm]:/.test(q) ? Reseau.nom(q) : q === 'moi' ? p().name : contact(q) ? contact(q).n : q.startsWith('r:') ? q.slice(2) : q === 'fan' ? 'Fan n°1' : q === 'fam' ? L('Famille', 'Family', 'Família', 'Familie') : p().relations[R_DE[q]].name || '';
    const tete = q => q === 'moi' ? `<img class="t-tete" src="${p().avatarUrl || Monde.VIDE}" alt="">` : q === 'grp' ? '<i class="t-tete">🎉</i>' : `<img class="t-tete" data-qui="${proteger(q)}" src="${Monde.VIDE}" alt="">`;
    function visages() { $('tel').querySelectorAll('img[data-qui]').forEach(e => { const q = e.dataset.qui; delete e.dataset.qui; Stage3D.portrait(Reseau.spec(q)).then(u => { if (u) e.src = u; }); }); Reseau.developper($('tel-corps')); }

    // ───────── CE QUE ÇA CHANGE DANS LA PARTIE ─────────
    const gainFans = k => Math.max(1, Math.round(k * (3 + p().fans * R.fans) * 3e6 / (3e6 + p().fans)));
    // o : ami, moral, social, inspi, forme, buzz, fans (en « publications »), pieces
    function gagner(o, q) {
        Createur.points(o); const fx = [], b = S().besoins, c = q && contact(q), rel = q && p().relations[R_DE[q]];
        if (o.ami && c) { c.ami = Math.max(1, borne(c.ami + o.ami)); c.semaine = S().tours; fx.push(`👥${o.ami > 0 ? '+' : '−'}${Math.abs(o.ami)}`); }
        if (o.ami && q === 'grp') { Monde.contacts().forEach(x => { if (x.ami > 0) x.ami = Math.max(1, borne(x.ami + o.ami)); }); fx.push(`👥+${o.ami}`); }
        if (o.ami && rel) { rel.affection = borne(rel.affection + o.ami); fx.push(`❤️${o.ami > 0 ? '+' : '−'}${Math.abs(o.ami)}`); }
        if (o.ami && Reseau.celebre(q)) fx.push(Reseau.lier(q, o.ami));
        [['moral', '😊'], ['social', '💬'], ['inspi', '💡'], ['forme', '💪']].forEach(([k, ic]) => { if (o[k]) { b[k] = borne(b[k] + o[k]); fx.push(`${ic}+${o[k]}`); } });
        if (o.buzz) { p().buzz += o.buzz; fx.push(`🔥+${o.buzz}`); }
        if (o.fans) { const t = T(), n = gainFans(o.fans * Mobiles.photo() * ((t.uf || 0) > R.fansParJour ? .2 : 1)); t.uf = (t.uf || 0) + o.fans; p().fans += n; fx.push(`⭐+${nbCourt(n)}`); }
        if (o.pieces) { S().pieces += o.pieces; fx.push(`🪙+${o.pieces}`); }
        if (fx.length) notify(fx.join('  '), 'success');
        updateUI(); sauver();
        return fx.join('  ');
    }
    function depenser(e) { if (p().energy < e) { Guide.manque('energie', e); return false; } p().energy -= e; return true; }

    // ───────── L'ÉCRAN ─────────
    let ouvert = false, pile = [], ici = '', enJeu = false, arret = null;
    const FONDS = ['linear-gradient(160deg,#1767B3,#0E2F4F 70%)', 'linear-gradient(160deg,#E23B2E,#7A1B2B 75%)', 'linear-gradient(160deg,#FFB81C,#C2541B 80%)', 'linear-gradient(160deg,#12804F,#0B3A35 75%)', 'linear-gradient(160deg,#8A5BD6,#2B2060 80%)', 'linear-gradient(160deg,#10242B,#2A434C)'];
    const ECRANS = {};
    // classe : 'vide' laisse voir la scène 3D à travers l'écran
    function ecran(titre, html, classe = '') {
        const t = $('tel');
        t.className = 'show ' + classe + Mobiles.classe(); t.style.background = ici === 'accueil' ? Catalogue.fondTel() || (T().fond ? FONDS[T().fond] : Mobiles.papier() || FONDS[0]) : '';
        document.querySelector('.app-container').classList.toggle('en-photo', classe.includes('vide'));
        $('tel-heure').textContent = Temps.texte(); Batterie.icone();
        $('tel-titre').innerHTML = titre;
        $('tel-corps').innerHTML = html.replace(/ (?=[?!])/g, '\u00a0');
        $('tel-corps').scrollTop = 0;
        visages();
    }
    function aller_(nomEcran, ...args) {
        if (nomEcran !== 'eteint' && !Batterie.peut()) nomEcran = 'eteint', args = [];
        quitter();
        if (!ouvert) { Monde.fermer(); ouvert = true; }
        ici = nomEcran; document.querySelectorAll('.v-panneau').forEach(e => e.remove());
        pile = pile.filter(x => x[0] !== nomEcran); pile.push([nomEcran, args]);
        if (nomEcran === 'accueil') pile = [['accueil', []]];
        ECRANS[nomEcran](...args); Parcours.arrivee('tel:' + nomEcran);
    }
    function quitter() { if (arret) { const f = arret; arret = null; f(); } enJeu = false; }
    function retour() { pile.pop(); const x = pile.pop(); x ? aller_(x[0], ...x[1]) : aller_('accueil'); }
    function fermer() {
        if (!ouvert) return;
        quitter(); ouvert = false; pile = []; ici = '';
        $('tel').className = ''; Reseau.ranger(); document.querySelector('.app-container').classList.remove('en-photo');
        badge(); Batterie.rangement();
    }
    function ouvrir(e, ...args) {
        if (!pret() || Monde.occupe() || cinema) return;
        tic(); if (!Batterie.peut()) return aller_('eteint'); aller_(e || 'accueil', ...args);
    }

    // ───────── ACCUEIL ─────────
    const derniere = (q, c) => window.EnLigne && EnLigne.vrai(q) ? EnLigne.fin(q) : c.l[c.l.length - 1];
    const nonLusMsg = () => Object.values(T().conv).filter(c => c.non).length;
    const parus = () => T().fil.filter(x => !x.h && x.t <= now()).sort((a, b) => b.t - a.t);
    const comVus = x => (x.com || []).filter(c => x.t + c.a <= now());
    const nonLusVibz = () => Createur.enAttente() + Buzz.enAttente() + Reseau.nouvelles() + parus().reduce((s, x) => s + (x.qui === 'moi' ? comVus(x).filter(c => !c.v).length : 0), 0);
    const nonLus = () => nonLusMsg() + nonLusVibz() + Showbiz.enAttente() + Carriere.enAttente() + Medias.enAttente('z') + Medias.enAttente('o');
    function badge() { const e = $('tel-badge'); if (!e) return; const n = pret() ? nonLus() : 0; e.textContent = n; e.hidden = !n; }
    ECRANS.accueil = () => {
        const n = (v, c) => v ? `<u>${v}</u>` : '', APPS = [
            ['📸', 'Vibz', '#E23B2E', `Telephone.va('vibz')`, nonLusVibz()], ['💬', L('Messages', 'Messages', 'Mensagens', 'Chats'), '#12804F', `Telephone.va('messages')`, nonLusMsg()], ['📷', L('Photo', 'Camera', 'Câmera', 'Kamera'), '#51666E', `Telephone.va('photo')`],
            ['🎮', L('Jeux', 'Games', 'Jogos', 'Spiele'), '#8A5BD6', `Telephone.va('jeux')`], ...(window.EnLigne && EnLigne.dispo() ? [['🌐', L('Vrais joueurs', 'Real players', 'Jogadores reais', 'Echte Spieler'), '#1767B3', `Telephone.va('enligne')`, EnLigne.nouveautes()]] : []), ['💼', L('Travail', 'Work', 'Trabalho', 'Arbeit'), '#7A4A21', `Metiers.liste()`], ['💄', L('Beauté', 'Beauty', 'Beleza', 'Beauty'), '#D6246E', `Telephone.va('beaute')`], ['🏆', L('Artistes', 'Artists', 'Artistas', 'Charts'), '#C98A00', `Telephone.va('artistes')`], ['📰', L('Actus', 'News', 'Notícias', 'News'), '#1767B3', `Telephone.va('actus')`, T().actus.filter(a => !a.v).length],
            ['🎵', L('Mes sons', 'My songs', 'Músicas', 'Songs'), '#C2541B', 'Monde.sons()'], ['▶️', 'Zyeuto', '#D8342B', `Telephone.va('zyeuto')`, Medias.enAttente('z')], ['🎧', 'Oreillo', '#0F8F6A', `Telephone.va('oreillo')`, Medias.enAttente('o')], ['📺', L('Télé', 'TV', 'TV', 'Fernsehen'), '#2B2060', `Telephone.va('tele')`], ['🏦', L('Banque', 'Bank', 'Banco', 'Bank'), '#0E6B62', `Telephone.va('banque')`], ['📞', L('Appels', 'Calls', 'Ligar', 'Anrufe'), '#2E9E5B', 'Monde.amis()'],
            ['📅', L('Agenda', 'Calendar', 'Agenda', 'Kalender'), '#B0413E', 'Temps.calendrier()'], ['🗺️', L('Plan', 'Map', 'Mapa', 'Karte'), '#3B7D9E', 'Monde.plan()'], ['🎬', L('Films', 'Films', 'Filmes', 'Filme'), '#7A1B2B', `Telephone.va('films')`], ['✨', 'Showbiz', '#4A1533', `Telephone.va('showbiz')`, Showbiz.enAttente()], ['🎼', L('Carrière', 'Career', 'Carreira', 'Karriere'), '#0B4A3E', `Telephone.va('carriere')`, Carriere.enAttente()], ['🗣️', L('Langue', 'Language', 'Idioma', 'Sprache'), '#2D5564', 'Langues.changer()'], ['📱', L('Téléphones', 'Phones', 'Celulares', 'Handys'), '#24355F', `Telephone.va('mobiles')`]].concat(Magasin.accueil());
        const dernier = Object.entries(T().conv).find(([, c]) => c.non);
        ecran('', `<div class="t-horloge"><b id="tel-grande">${Temps.texte()}</b><span>${Temps.date()}</span><button class="t-fond" onclick="Telephone.fond()" aria-label="${L('Changer le fond', 'Change wallpaper', 'Mudar fundo', 'Hintergrund')}">🎨</button></div>
            ${dernier ? `<button class="t-notif" onclick="Telephone.va('conv','${proteger(dernier[0])}')">${tete(dernier[0])}<span><b>${proteger(nom(dernier[0]))}</b>${dire((derniere(dernier[0], dernier[1]) || { t: '' }).t)}</span></button>` : ''}
            ${Mobiles.widgets()}<div class="t-apps">${APPS.map(a => `<button onclick="${proteger(a[3].startsWith('Telephone.va') ? `Mobiles.attendre(()=>${a[3]})` : a[3])}"><i style="background:${a[2]}">${a[0]}${n(a[4])}</i>${a[1]}</button>`).join('')}</div>`, 'accueil');
    };
    const fond = () => Catalogue.telephone();

    // ───────── VIBZ, LE RÉSEAU ─────────
    // La tendance change chaque jour : publier dessus fait bien plus parler
    const THEMES = [
        ['🎵', ['Nouveau son en préparation…', 'New song cooking…', 'Música nova a caminho…', 'Neuer Song in Arbeit…'], ['Montez le volume !', 'Turn it up!', 'Aumenta o som!', 'Macht lauter!']],
        ['💃', ['Qui danse mieux que moi ?', 'Who dances better than me?', 'Quem dança melhor que eu?', 'Wer tanzt besser als ich?'], ['Mes pieds ont pris le contrôle', 'My feet took over', 'Meus pés mandam em mim', 'Meine Füße haben übernommen']],
        ['🙏', ['Merci, vous êtes les meilleurs !', 'Thank you, you are the best!', 'Obrigado, vocês são demais!', 'Danke, ihr seid die Besten!'], ['Sans vous, je chante sous la douche', 'Without you I sing in the shower', 'Sem vocês, canto no chuveiro', 'Ohne euch singe ich unter der Dusche']],
        ['🍽️', ['L’artiste a encore faim', 'The artist is hungry again', 'Artista com fome de novo', 'Schon wieder Hunger'], ['Répétition ou goûter ? Goûter.', 'Rehearsal or snack? Snack.', 'Ensaio ou lanche? Lanche.', 'Probe oder Snack? Snack.']],
        ['😎', ['Tenue du jour, vous validez ?', 'Outfit of the day, yes?', 'Look do dia, aprovam?', 'Outfit des Tages, gut so?'], ['Réveil difficile, style facile', 'Hard morning, easy style', 'Acordar é difícil, estilo é fácil', 'Müde, aber mit Stil']]
    ];
    const tendance = () => (S().tours || 0) % THEMES.length;
    const PSEUDOS = ['nina_vibes', 'le_petit_max', 'sunny.day', 'mister_flow', 'lola2000', 'tonton_beat', 'zoe.dance', 'king_leo', 'mimi_star', 'dj_tartine'];
    const GENTILS = [['Trop fort !', 'So good!', 'Bom demais!', 'Mega!'], ['Je suis fan depuis le début 🥹', 'Fan since day one 🥹', 'Fã desde o início 🥹', 'Fan seit Tag eins 🥹'], ['Viens chanter dans ma ville !', 'Come sing in my town!', 'Vem cantar na minha cidade!', 'Komm in meine Stadt!'], ['Ma sœur danse sur ton son', 'My sister dances to your song', 'Minha irmã dança sua música', 'Meine Schwester tanzt dazu'], ['Ce style ! 🔥', 'That style! 🔥', 'Que estilo! 🔥', 'Dieser Style! 🔥'], ['Tu m’as donné envie de chanter', 'You make me want to sing', 'Me deu vontade de cantar', 'Jetzt will ich auch singen']];
    const RALEURS = [['Bof, mon chien chante mieux', 'Meh, my dog sings better', 'Meu cachorro canta melhor', 'Na ja, mein Hund singt besser'], ['J’ai pas tout compris…', 'I did not get it…', 'Não entendi nada…', 'Hab ich nicht verstanden…'], ['Avant, c’était mieux', 'It was better before', 'Antes era melhor', 'Früher war es besser']];
    const FILTRES = ['none', 'saturate(1.6) contrast(1.05)', 'sepia(.55) saturate(1.3)', 'grayscale(1) contrast(1.15)', 'hue-rotate(-25deg) saturate(1.4)'];

    const aimes = x => Math.floor(x.cible * (1 - Math.exp(-(now() - x.t + 2) / 160))) + (x.aime ? 1 : 0);
    const ilya = x => { const m = Math.max(0, now() - x.t); return m < 60 ? Langues.temps(Math.floor(m)) : m < 1440 ? Langues.temps(Math.floor(m / 60), 1) : `${Math.floor(m / 1440)} ${L('j', 'd', 'd', 'T.')}`; };
    const image = x => x.mot ? '' : x.img ? `<img class="t-photo" style="filter:${FILTRES[x.f || 0]}" src="${x.img}" alt="">` : Reseau.image(x.sc || 'scene', x.sujet || x.qui, { avec: x.avec });
    // Sous une photo : quelques fans, toujours les mêmes pour une même photo
    const foule = (x, n) => Array.from({ length: n }, (_, i) => 'f:' + (1 + (Math.floor(x.t) * 7 + i * 37 + x.cible) % 900));
    const lui = (q, t, c = '') => `<p class="${c}"><b onclick="Telephone.va('profil','${proteger(q)}')">${proteger(nom(q))}${Reseau.badge(q)}</b> ${t}</p>`;
    function post(x) {
        const i = T().fil.indexOf(x), moi = x.qui === 'moi', media = x.qui.startsWith('m:'), rival = x.qui.startsWith('r:'), star = x.qui.startsWith('s:'), n = aimes(x), q = proteger(x.qui);
        const deux = moi ? ['', ''] : star ? [L('Bravo 👏', 'Bravo 👏', 'Parabéns 👏', 'Bravo 👏'), L('Question 🙋', 'Question 🙋', 'Pergunta 🙋', 'Frage 🙋')] : [L('Bravo 👏', 'Bravo 👏', 'Parabéns 👏', 'Bravo 👏'), L('Taquiner 😜', 'Tease 😜', 'Zoar 😜', 'Necken 😜')];
        return `<article class="t-post ${x.mot ? 'mot' : ''} ${x.af ? 'chaud' : ''}"><header><button class="t-qui" onclick="Telephone.va('profil','${q}')">${tete(x.qui)}<span><b>${proteger(nom(x.qui))}${Reseau.badge(x.qui)}${x.avec && !x.sujet ? ` & ${proteger(nom(x.avec))}` : rival ? ' 🎤' : ''}</b><small>${ilya(x)}${Vibz.sous(x)}</small></span></button>${moi || Reseau.suivi(x.qui) ? '' : Reseau.bouton(x.qui)}${Vibz.plus(x)}</header>${Vibz.media(x, image(x))}
            <div class="t-barre"><button class="${x.aime ? 'is-on' : ''}" ${moi ? 'disabled' : `onclick="Telephone.aimer(${i})"`} aria-label="J’aime">${x.aime || moi ? '❤️' : '🤍'} <b data-aime="${i}">${nbCourt(n)}</b></button>${Vibz.outils(x)}<p>${x.pensee !== undefined ? '' : dire(x.txt)}</p></div>${Vibz.tags(x)}${Social.sondage(x, i)}${Social.defi(x)}${Buzz.bloc(x)}
            ${n > 3 ? `<div class="t-aime">${foule(x, 3).map(tete).join('')}<small>${L('Aimé par', 'Liked by', 'Curtido por', 'Gefällt')} <b>${nom(foule(x, 1)[0])}</b> ${L('et d’autres', 'and others', 'e outros', 'und anderen')}</small></div>` : ''}
            ${moi ? comVus(x).map(c => { const k = x.com.indexOf(c); c.v = 1; return `<div class="t-com">${c.q ? lui(c.q, dire(c.t)) : `<p><b>${c.n}</b> ${dire(c.t)}</p>`}${c.r ? `<p class="moi"><b>${proteger(p().name)}</b> ${c.r}</p>${c.s ? `<p><b>${c.n}</b> ${dire(c.s)}</p>` : ''}` : `<span><button onclick="Telephone.repondreCom(${i},${k},0)">${L('Merci ❤️', 'Thanks ❤️', 'Valeu ❤️', 'Danke ❤️')}</button><button onclick="Telephone.repondreCom(${i},${k},1)">${L('Blague 😂', 'Joke 😂', 'Piada 😂', 'Witz 😂')}</button></span>`}</div>`; }).join('')
                : `<div class="t-com">${x.cible > 60 ? foule(x, 5).slice(3).map((f, k) => lui(f, dire(ADMIRE[(x.cible + k * 3) % ADMIRE.length]))).join('') : ''}${media || (x.af && !x.dit) ? '' : x.dit ? `<p class="moi"><b>${proteger(p().name)}</b> ${x.dit}</p>${x.rep ? lui(x.qui, dire(x.rep)) : ''}` : `<span><button onclick="Telephone.commenter(${i},0)">${deux[0]}</button><button onclick="Telephone.commenter(${i},1)">${deux[1]}</button></span>`}${x.mot ? '' : Vibz.tous(x)}</div>`}${Vibz.pied(x)}</article>`;
    }
    const ADMIRE = [['Trop beau 😍', 'So nice 😍', 'Que lindo 😍', 'So schön 😍'], ['Je veux y aller !', 'I want to go!', 'Quero ir também!', 'Da will ich hin!'], ['😂😂😂', '😂😂😂', '😂😂😂', '😂😂😂'], ['Quelle énergie !', 'What energy!', 'Que energia!', 'Was für Energie!'], ['Premier commentaire !', 'First comment!', 'Primeiro comentário!', 'Erster!'], ['On t’aime ici ❤️', 'We love you here ❤️', 'Aqui te amamos ❤️', 'Wir lieben dich ❤️'], ['Encore, encore !', 'More, more!', 'Mais, mais!', 'Mehr, mehr!'], ['Je mets ça en fond d’écran', 'New wallpaper for me', 'Vai virar meu fundo de tela', 'Mein neues Hintergrundbild']];
    const commentaires = n => Reseau.proches(Reseau.public(n + Math.min(5, Math.floor(Math.log10(p().fans + 1))))).map((q, i) => { const m = i === 1 || (i === 3 && Math.random() < .3) ? 1 : 0; return { a: 6 + i * 20 + Math.random() * 12, q, n: nom(q), t: au(m ? RALEURS : GENTILS), m }; });
    const redessiner = () => { if (!ECRANS[ici]) return; const z = $('tel-corps'), y = z.scrollTop; ECRANS[ici](...(pile[pile.length - 1] || [0, []])[1]); z.scrollTop = y; };
    function aimer(i) {
        const x = T().fil[i]; if (x.aime) return;
        x.aime = 1;
        if (contact(x.qui) || Reseau.celebre(x.qui)) gagner({ ami: Reseau.celebre(x.qui) ? 3 : 1, social: 1 }, x.qui); else gagner({ social: 1 });
        redessiner();
    }
    function commenter(i, taquine) {
        const x = T().fil[i], rival = x.qui.startsWith('r:'); if (x.dit) return;
        if (x.qui.startsWith('s:')) {
            x.dit = taquine ? L('Un conseil pour réussir ? 🙋', 'Any tip to make it? 🙋', 'Uma dica pra vencer? 🙋', 'Ein Tipp für den Erfolg? 🙋') : L('Bravo, tu m’inspires ! 👏', 'Bravo, you inspire me! 👏', 'Parabéns, você me inspira! 👏', 'Bravo, du inspirierst mich! 👏');
            // Une star ne répond pas à tout le monde
            if (Math.random() < .4) { x.rep = taquine ? au([['Travaille, et dors bien !', 'Work, and sleep well!', 'Trabalhe e durma bem!', 'Arbeite und schlaf gut!'], ['Reste toi-même 😉', 'Stay yourself 😉', 'Seja você 😉', 'Bleib du selbst 😉'], ['Écoute ta maman. Toujours.', 'Listen to your mum. Always.', 'Ouça sua mãe. Sempre.', 'Hör auf deine Mama. Immer.']]) : ['Merci beaucoup ❤️', 'Thank you so much ❤️', 'Muito obrigado ❤️', 'Vielen Dank ❤️']; gagner({ ami: 9, inspi: 4 }, x.qui); }
            else gagner({ ami: 5 }, x.qui);
            return redessiner();
        }
        x.dit = taquine ? au(rival ? [L('Je fais mieux les yeux fermés 😜', 'I do better with my eyes shut 😜', 'Faço melhor de olhos fechados 😜', 'Das kann ich im Schlaf 😜')] : [L('C’est toi ou un épouvantail ? 😜', 'Is that you or a scarecrow? 😜', 'É você ou um espantalho? 😜', 'Bist du das oder eine Vogelscheuche? 😜')]) : L('Bravo, continue ! 👏', 'Bravo, keep going! 👏', 'Parabéns, continue! 👏', 'Bravo, weiter so! 👏');
        if (rival && taquine) {
            const def = !S().defi && !p().clashDoneThisWeek && Math.random() < .4;
            if (def) S().defi = nom(x.qui);
            x.rep = def ? ['Ah oui ? Je te défie !', 'Oh really? I challenge you!', 'Ah é? Eu te desafio!', 'Ach ja? Ich fordere dich heraus!'] : ['On en reparle sur scène 😏', 'See you on stage 😏', 'A gente se vê no palco 😏', 'Wir sehen uns auf der Bühne 😏'];
            gagner({ buzz: 2 });
        } else if (rival) { x.rep = ['Merci… je m’attendais pas à ça', 'Thanks… I did not expect that', 'Valeu… não esperava essa', 'Danke… damit hab ich nicht gerechnet']; gagner({ ami: 6, fans: .2, moral: 2 }, x.qui); }
        else { const vexe = taquine && Math.random() < .25; x.rep = vexe ? ['Pas drôle…', 'Not funny…', 'Sem graça…', 'Nicht witzig…'] : taquine ? ['😂😂 T’es bête !', '😂😂 You are silly!', '😂😂 Que bobeira!', '😂😂 Du Quatschkopf!'] : ['Merci, ça me touche 🥰', 'Thanks, that means a lot 🥰', 'Obrigado, adorei 🥰', 'Danke, das freut mich 🥰']; gagner(vexe ? { ami: -3 } : taquine ? { ami: 5, moral: 3 } : { ami: 3, social: 2 }, x.qui); }
        redessiner();
    }
    function repondreCom(i, k, blague) {
        const c = T().fil[i].com[k]; if (!c || c.r) return;
        const rit = Math.random() < .65;
        c.r = blague ? L('Je l’ai chanté à mon poisson, il a applaudi 😂', 'I sang it to my fish, it clapped 😂', 'Cantei pro meu peixe, ele aplaudiu 😂', 'Mein Fisch hat applaudiert 😂') : L('Merci, ça me touche ❤️', 'Thank you, that means a lot ❤️', 'Obrigado de coração ❤️', 'Danke, das bedeutet mir viel ❤️');
        if (c.m) c.s = !blague ? ['Bon… tu es sympa en fait', 'Okay… you are nice actually', 'Ok… até que você é legal', 'Okay… du bist ja doch nett'] : rit ? ['😂 OK, je m’abonne !', '😂 OK, I am following!', '😂 OK, vou seguir!', '😂 OK, ich folge dir!'] : ['Mouais…', 'Hmm…', 'Sei…', 'Na ja…'];
        else if (Math.random() < .6) c.s = au([['AAAH il m’a répondu 😭', 'AAAH I got a reply 😭', 'AAAH me respondeu 😭', 'AAAH eine Antwort 😭'], ['Je montre ça à toute ma classe !', 'Showing this to my whole class!', 'Vou mostrar pra turma toda!', 'Das zeig ich der ganzen Klasse!'], ['Meilleur jour de ma vie', 'Best day of my life', 'Melhor dia da minha vida', 'Bester Tag meines Lebens'], ['😂😂 Je t’adore', '😂😂 Love you', '😂😂 Te adoro', '😂😂 Du bist super']]);
        gagner(blague ? (c.m && !rit ? { moral: 1 } : { buzz: 1, fans: c.m ? .4 : .1 }) : { fans: c.m ? .25 : .15, moral: 1 });
        redessiner();
    }

    // Publier : une photo, un filtre, une phrase
    let br = null;
    ECRANS.publier = (score) => {
        if (!br) br = { no: T().photos.length - 1, f: 0 }; br.sc = br.sc || SC_THEME[tendance()];
        const ph = T().photos, x = ph[br.no], t = tendance(), v = (S().tours || 0) % 2;
        if (x) br.f = br.f ?? x.f;
        ecran(`＋ ${L('Publier', 'Post', 'Postar', 'Posten')}`, `<div class="t-post">${x ? `<img class="t-photo" style="filter:${FILTRES[br.f]}" src="${x.u}" alt="">` : `${Reseau.image(br.sc, 'moi')}`}</div>
            <div class="t-vignettes"><button onclick="Telephone.va('photo')">📷</button><button class="${x ? '' : 'is-on'}" onclick="Telephone.choix(-1)"><img src="${p().avatarUrl || Monde.VIDE}" alt=""></button>${ph.map((q, i) => `<button class="${i === br.no ? 'is-on' : ''}" onclick="Telephone.choix(${i})"><img src="${q.u}" alt=""></button>`).reverse().join('')}</div>
            ${x ? '' : `<div class="t-vignettes">${Reseau.LIEUX.map(([sc, ic, f]) => `<button class="${sc === br.sc ? 'is-on' : ''}" ${p().fans < f ? 'disabled' : `onclick="Telephone.lieu('${sc}')"`} aria-label="${sc}">${p().fans < f ? `🔒<small>${nbCourt(f)}</small>` : ic}</button>`).join('')}</div>`}
            ${x ? `<div class="t-vignettes">${FILTRES.map((f, i) => `<button class="${i === br.f ? 'is-on' : ''}" onclick="Telephone.filtre(${i})"><img style="filter:${f}" src="${x.u}" alt=""></button>`).join('')}</div>` : ''}
            <div class="t-choix">${score ? `<button onclick="Telephone.publier('jeu')">🎮 ${proteger(score)}</button>` : ''}<button ${T().sondJ === S().tours ? 'disabled' : 'onclick="Social.monSondage()"'}>📊 ${L('Faire voter mes abonnés', 'Poll my followers', 'Fazer uma enquete', 'Follower abstimmen lassen')}</button>${THEMES.map((h, i) => `<button class="${i === t ? 'is-on' : ''}" onclick="Telephone.publier(${i})">${h[0]} ${L(...h[1 + v])}${i === t ? ' <em>🔥 ×2</em>' : ''}</button>`).join('')}</div>
            <form class="t-ecrire" onsubmit="event.preventDefault();Telephone.publier('libre')"><input id="t-texte" maxlength="70" autocomplete="off" placeholder="${L('Ou écris ta phrase…', 'Or write your own…', 'Ou escreva a sua…', 'Oder schreib selbst…')}"><button class="rond" aria-label="${L('Publier', 'Post', 'Postar', 'Posten')}">➤</button></form>`);
    };
    const SC_THEME = ['studio', 'danse', 'scene', 'repas', 'mode'];
    let scoreAPartager = '';
    function publier(k) {
        const libre = k === 'libre' ? nettoyer($('t-texte').value) : '';
        if (k === 'libre' && !libre) return $('t-texte').focus();
        if (T().pubs >= R.pubsParJour) return notify(L('☀️ Tu as assez publié. Reviens demain !', '☀️ Enough posts. Come back tomorrow!', '☀️ Já postou bastante. Volte amanhã!', '☀️ Genug gepostet. Bis morgen!'));
        if (!depenser(R.energiePub)) return;
        const x = T().photos[br ? br.no : -1], t = THEMES[k], mode = k === tendance(), du = x && x.j === S().tours;
        const force = (mode ? 2 : 1) * (du ? 1.3 : 1) * (.8 + Math.random() * .4);
        T().fil.push({ qui: 'moi', t: now(), img: x ? x.u : '', f: x ? br.f : 0, sc: br ? br.sc : 'scene', txt: libre || (k === 'jeu' ? scoreAPartager : t[1 + (S().tours || 0) % 2]), cible: Math.round((9 + p().fans * .03) * force), com: commentaires(4) });
        T().pubs++; br = null; Reseau.abonner(p().fans > 200 ? 2 : 1); scoreAPartager = '';
        if (x && x.moi) S().selfies = (S().selfies || 0) + 1;
        ranger(); gagner({ buzz: mode ? 5 : 3, fans: force, social: 4 });
        son_(660, .12); son_(990, .2, .1);
        pile = pile.filter(e => e[0] === 'accueil'); aller_('vibz');
    }
    // Garde tes dix dernières photos et les plus récentes des autres
    function ranger() { const l = T().fil.sort((a, b) => a.t - b.t); [[x => x.qui === 'moi', 10], [x => x.qui !== 'moi', 75]].forEach(([de, max]) => { while (l.filter(de).length > max) l.splice(l.findIndex(de), 1); }); }

    // ───────── APPAREIL PHOTO ─────────
    let selfie = true;
    ECRANS.photo = () => {
        const m = Stage3D.moi();
        arret = () => Stage3D.gros(null);
        Stage3D.gros(selfie ? m : null, 2.7); if (m) m.angle = 0;
        ecran(`📷 ${L('Photo', 'Camera', 'Câmera', 'Kamera')}`, `<div class="t-viseur"><div class="t-cadre" id="t-cadre"></div></div>
            <div class="t-obturateur"><button class="rond" onclick="Telephone.va('publier')" aria-label="${L('Mes photos', 'My photos', 'Minhas fotos', 'Meine Fotos')}">${T().photos.length ? `<img src="${T().photos[T().photos.length - 1].u}" alt="">` : '🖼️'}</button>
            <button class="rond" onclick="Telephone.pose()" aria-label="${L('Pose', 'Pose', 'Pose', 'Pose')}">💃</button><button class="t-declic" onclick="Telephone.declic()" aria-label="${L('Prendre la photo', 'Take the photo', 'Tirar foto', 'Foto machen')}"></button>
            <button class="rond" onclick="Telephone.vue()" aria-label="Selfie">${selfie ? '🏙️' : '🤳'}</button><span class="rond">${T().photos.length}/8</span></div>`, 'vide');
    };
    function pose() { const m = Stage3D.moi(); if (!m) return; Math.random() < .5 ? Stage3D.jouer(m, 'salut', 2.5) : Stage3D.danser(m, 3); }
    function vue() { selfie = !selfie; aller_('photo'); }
    function declic() {
        const u = Stage3D.capturer($('t-cadre').getBoundingClientRect());
        if (!u) return notify('📷 …');
        const e = $('eclair'); e.classList.remove('show'); void e.offsetWidth; e.classList.add('show');
        son_(1400, .05);
        T().photos.push({ u, f: 0, j: S().tours, moi: selfie }); while (T().photos.length > 8) T().photos.shift();
        sauver(); br = { no: T().photos.length - 1, f: 0 }; aller_('publier');
    }

    // ───────── DIRECT ─────────
    const QUESTIONS = [
        [['Tu as commencé comment ?', 'How did you start?', 'Como você começou?', 'Wie hast du angefangen?'], ['Sous la douche !', 'In the shower!', 'No chuveiro!', 'Unter der Dusche!'], ['En travaillant dur', 'By working hard', 'Com muito trabalho', 'Mit harter Arbeit']],
        [['Ton plat préféré ?', 'Favourite food?', 'Comida favorita?', 'Lieblingsessen?'], ['Tout ce qui se mange', 'Anything edible', 'Tudo que dá pra comer', 'Alles Essbare'], ['Le plat de maman', 'Mum’s cooking', 'A comida da mamãe', 'Mamas Essen']],
        [['Tu as le trac ?', 'Do you get stage fright?', 'Tem medo do palco?', 'Hast du Lampenfieber?'], ['Mes genoux dansent tout seuls', 'My knees dance on their own', 'Meus joelhos dançam sozinhos', 'Meine Knie tanzen allein'], ['Oui, et vous me portez', 'Yes, and you carry me', 'Sim, e vocês me ajudam', 'Ja, und ihr tragt mich']],
        [['Un conseil pour débuter ?', 'Any advice to start?', 'Uma dica pra começar?', 'Ein Tipp für Anfänger?'], ['Amuse-toi d’abord', 'Have fun first', 'Divirta-se primeiro', 'Hab zuerst Spaß'], ['Répète chaque jour', 'Practise every day', 'Treine todo dia', 'Übe jeden Tag']],
        [['Tu passes quand chez nous ?', 'When are you coming here?', 'Quando vem aqui?', 'Wann kommst du zu uns?'], ['Gardez-moi une chaise !', 'Save me a chair!', 'Guardem uma cadeira!', 'Haltet mir einen Stuhl frei!'], ['Bientôt, promis', 'Soon, promise', 'Em breve, prometo', 'Bald, versprochen']]
    ];
    ECRANS.direct = () => {
        const fini = T().direct;
        ecran(`🔴 ${L('Direct', 'Live', 'Ao vivo', 'Live')}`, `<div class="t-fin"><i>🔴</i><p>${fini ? L('Ton direct du jour est fait. Reviens demain !', 'Today’s live is done. Come back tomorrow!', 'A live de hoje já foi. Volte amanhã!', 'Dein Live für heute ist vorbei. Bis morgen!') : L('Attrape les cœurs, danse et réponds aux fans.', 'Catch the hearts, dance and answer your fans.', 'Pegue os corações, dance e responda aos fãs.', 'Fang die Herzen, tanz und antworte deinen Fans.')}</p>${fini ? '' : `<button class="btn" onclick="Telephone.lancerDirect()">${L('Commencer', 'Start', 'Começar', 'Start')} −${R.energieDirect}⚡</button>`}</div>`);
    };
    function lancerDirect() {
        if (T().direct || !depenser(R.energieDirect)) return;
        T().direct = 1; enJeu = true;
        const m = Stage3D.moi(), t0 = Date.now(), qs = [...QUESTIONS].sort(() => Math.random() - .5).slice(0, 3); let score = 0, posees = 0, danse = 0;
        Stage3D.gros(m, 3.5); if (m) m.angle = 0;
        ecran(`<b class="t-live">LIVE</b> 👁 <span id="t-vues">0</span>`, `<div class="t-scene" id="t-scene"><div id="t-fil"></div></div><div id="t-question"></div><div class="t-obturateur"><b class="t-score">❤️ <span id="t-score">0</span></b><button class="rond" id="t-danse" aria-label="${L('Danser', 'Dance', 'Dançar', 'Tanzen')}">💃</button><b class="t-score" id="t-reste"></b></div>`, 'vide');
        const plus = n => { score += n; $('t-score').textContent = score; };
        const dit = (n, t) => { const e = document.createElement('p'); e.innerHTML = `<b>${n}</b> ${t}`; const f = $('t-fil'); f.append(e); while (f.children.length > 4) f.firstChild.remove(); };
        $('t-danse').onclick = () => { if (Date.now() - danse < 3500) return; danse = Date.now(); if (m) Stage3D.danser(m, 3); plus(3); dit('@' + au(PSEUDOS), '💃🔥🔥'); };
        const coeur = () => { const e = document.createElement('button'); e.className = 't-coeur'; e.textContent = au(['❤️', '💛', '💜', '🌟']); e.style.left = 6 + Math.random() * 76 + '%'; e.onpointerdown = () => { if (e.disabled) return; e.disabled = true; e.classList.add('pris'); plus(1); son_(500 + score * 12, .08); setTimeout(() => e.remove(), 250); }; $('t-scene').append(e); setTimeout(() => e.remove(), 3300); };
        const minuteurs = [setInterval(coeur, 520), setInterval(() => dit('@' + au(PSEUDOS), dire(au(GENTILS))), 2300), setInterval(() => {
            const s = (Date.now() - t0) / 1000;
            $('t-reste').textContent = `${Math.max(0, Math.ceil(R.dureeDirect - s))} s`;
            $('t-vues').textContent = nbCourt(Math.round((5 + p().fans * .02) * (.4 + s / R.dureeDirect * .6) * (1 + score / 40)));
            if (posees < 3 && s > 3 + posees * 6.5) {
                const q = qs[posees++], z = $('t-question');
                z.innerHTML = `<p>💬 ${L(...q[0])}</p><button>${L(...q[1])}</button><button>${L(...q[2])}</button>`;
                z.querySelectorAll('button').forEach((b, i) => b.onclick = () => { z.innerHTML = ''; plus(5); dit(proteger(p().name), Icones.texte(b)); dit('@' + au(PSEUDOS), i ? '🥹❤️' : '😂😂'); if (m) Stage3D.jouer(m, 'parle', 1.5); });
            }
            if (s >= R.dureeDirect) finir();
        }, 200)];
        arret = () => { minuteurs.forEach(clearInterval); Stage3D.gros(null); };
        const finir = () => {
            quitter();
            const k = Math.min(1, score / 50), fx = gagner({ fans: .6 + k * 1.6, buzz: 2 + Math.round(k * 4), moral: 4, social: 8 });
            triggerConfetti();
            ecran(`🔴 ${L('Direct', 'Live', 'Ao vivo', 'Live')}`, `<div class="t-fin"><i>${score > 40 ? '🤩' : '😊'}</i><h3>❤️ ${score}</h3><p>${fx}</p><button class="btn" onclick="Telephone.va('vibz')">OK</button></div>`);
        };
        sauver();
    }

    // ───────── MESSAGES ─────────
    // [id, pour qui, condition, message, [réponse, effets, suite] × 3]
    const SCENES = [
        ['cheznous', 'g', () => !Temps.nuit(), ['J’ai refait ma déco. Tu viens voir ?', 'I redecorated. Come and see?', 'Mudei a decoração. Vem ver?', 'Ich hab umdekoriert. Willst du’s sehen?'], [
            [['J’arrive !', 'On my way!', 'Tô indo!', 'Bin unterwegs!'], { ami: 6, chez: 1 }, ['Enlève tes chaussures en entrant !', 'Shoes off at the door!', 'Tira o sapato na entrada!', 'Schuhe aus an der Tür!']],
            [['Envoie une photo d’abord', 'Send a photo first', 'Manda uma foto antes', 'Schick erst ein Foto'], { ami: 3, inspi: 4 }, ['Trop flou. Il faut venir.', 'Too blurry. You have to come.', 'Saiu tremida. Tem que vir.', 'Zu unscharf. Du musst kommen.']],
            [['Tu as gardé le canapé ?', 'Did you keep the sofa?', 'Ficou com o sofá?', 'Hast du das Sofa behalten?'], { ami: 4, moral: 4 }, ['Le canapé fait partie de la famille.', 'The sofa is family.', 'O sofá é da família.', 'Das Sofa gehört zur Familie.']]]],
        ['gateaurate', 'g', () => !Temps.nuit(), ['J’ai fait un gâteau. Il est… penché. Tu viens goûter ?', 'I baked a cake. It is… leaning. Come and try it?', 'Fiz um bolo. Está… torto. Vem provar?', 'Ich hab Kuchen gebacken. Er ist… schief. Probierst du?'], [
            [['Penché, c’est meilleur', 'Leaning tastes better', 'Torto é mais gostoso', 'Schief schmeckt besser'], { ami: 7, chez: 1 }, ['Je sors les cuillères !', 'Getting the spoons!', 'Vou pegar as colheres!', 'Ich hol die Löffel!']],
            [['Tourne la tête, il est droit', 'Tilt your head, it’s straight', 'Vira a cabeça, fica reto', 'Kopf schief halten, dann ist er gerade'], { ami: 5, moral: 6 }, ['Génie. Vraiment.', 'Genius. Truly.', 'Gênio. Sério.', 'Genial. Wirklich.']],
            [['Mets-le sur Vibz !', 'Post it on Vibz!', 'Posta no Vibz!', 'Stell ihn auf Vibz!'], { ami: 4, buzz: 3 }, ['4 000 j’aime. Pour un gâteau.', '4,000 likes. For a cake.', '4 mil curtidas. Por um bolo.', '4.000 Likes. Für einen Kuchen.']]]],
        ['clashami', 'g', () => (T().palmares || {}).v > 0, ['J’ai lu ton clash sur Vibz. J’ai ri dans le bus.', 'I read your Vibz clash. I laughed on the bus.', 'Li seu duelo no Vibz. Ri no ônibus.', 'Hab deinen Vibz-Clash gelesen. Hab im Bus gelacht.'], [
            [['Le chauffeur aussi ?', 'Did the driver laugh too?', 'O motorista riu também?', 'Der Fahrer auch?'], { ami: 6, moral: 5 }, ['Il a raté deux arrêts.', 'He missed two stops.', 'Ele perdeu dois pontos.', 'Er hat zwei Haltestellen verpasst.']],
            [['Aide-moi pour le prochain', 'Help me with the next one', 'Me ajuda no próximo', 'Hilf mir beim nächsten'], { ami: 7, inspi: 8 }, ['J’ai déjà un cahier plein.', 'I already have a full notebook.', 'Já tenho um caderno cheio.', 'Ich hab schon ein volles Heft.']],
            [['On reste gentils, hein', 'We keep it kind, right', 'Sempre com carinho, né', 'Aber immer nett bleiben'], { ami: 5, social: 6 }, ['Toujours. Gentils et drôles.', 'Always. Kind and funny.', 'Sempre. Gentis e engraçados.', 'Immer. Nett und lustig.']]]],
        ['groupe_fete', 'grp', null, ['On fait quoi ce week-end ? Votez !', 'What are we doing this weekend? Vote!', 'O que vamos fazer no fim de semana? Votem!', 'Was machen wir am Wochenende? Abstimmen!'], [
            [['Concert dans le jardin', 'A garden concert', 'Show no jardim', 'Konzert im Garten'], { ami: 6, inspi: 8 }, ['Les voisins sont prévenus. Ils apportent des chaises.', 'The neighbours know. They are bringing chairs.', 'Os vizinhos já sabem. Vão levar cadeiras.', 'Die Nachbarn wissen Bescheid. Sie bringen Stühle.']],
            [['Tournoi de ping-pong', 'Ping-pong tournament', 'Torneio de pingue-pongue', 'Tischtennis-Turnier'], { ami: 6, forme: 6 }, ['Je suis déjà en finale. Dans ma tête.', 'I am already in the final. In my head.', 'Já estou na final. Na minha cabeça.', 'Ich bin schon im Finale. Im Kopf.']],
            [['Sieste collective', 'Group nap', 'Soneca coletiva', 'Gruppen-Nickerchen'], { ami: 5, moral: 10 }, ['Adopté à l’unanimité. Zzz.', 'Passed unanimously. Zzz.', 'Aprovado por unanimidade. Zzz.', 'Einstimmig angenommen. Zzz.']]]],
        ['maison_fam', 'fam', () => S().residence || S().maison > 1, ['On a vu ta nouvelle maison. Ton grand-père cherche déjà sa chambre.', 'We saw your new home. Grandpa is already picking his room.', 'Vimos sua casa nova. O vovô já está escolhendo o quarto.', 'Wir haben dein neues Zuhause gesehen. Opa sucht sich schon ein Zimmer aus.'], [
            [['Il a la plus belle !', 'He gets the best one!', 'Ele fica com o melhor!', 'Er bekommt das schönste!'], { ami: 9, moral: 6 }, ['Il fait sa valise. On ne peut plus l’arrêter.', 'He is packing. We cannot stop him.', 'Ele já fez a mala. Ninguém segura.', 'Er packt schon. Nicht mehr aufzuhalten.']],
            [['Venez tous dimanche', 'Everyone come on Sunday', 'Venham todos no domingo', 'Kommt alle am Sonntag'], { ami: 8, social: 10 }, ['On sera vingt-trois. Prévois du riz.', 'There will be twenty-three of us. Plan for rice.', 'Seremos vinte e três. Prepara o arroz.', 'Wir sind dreiundzwanzig. Koch genug Reis.']],
            [['Il ronfle, non ?', 'Doesn’t he snore?', 'Ele ronca, né?', 'Schnarcht er nicht?'], { ami: 4, moral: 8 }, ['En rythme. C’est presque de la musique.', 'On the beat. It is almost music.', 'No ritmo. É quase música.', 'Im Takt. Das ist fast Musik.']]]],
        ['buzzmanager', 'manager', null, ['Vibz s’agite autour de ton nom. On fait quoi ?', 'Vibz is buzzing about you. What do we do?', 'O Vibz está falando de você. O que fazemos?', 'Auf Vibz ist dein Name Thema. Was machen wir?'], [
            [['On répond avec humour', 'We answer with humour', 'Respondemos com humor', 'Mit Humor antworten'], { ami: 6, buzz: 5 }, ['Parfait. Le public adore quand tu ris.', 'Perfect. The crowd loves it when you laugh.', 'Perfeito. O público ama quando você ri.', 'Perfekt. Das Publikum liebt dein Lachen.']],
            [['On sort un son', 'We release a song', 'Lançamos uma música', 'Wir bringen einen Song raus'], { ami: 5, inspi: 12 }, ['La meilleure réponse. Au studio !', 'The best answer. To the studio!', 'A melhor resposta. Pro estúdio!', 'Die beste Antwort. Ab ins Studio!']],
            [['On mange, on voit après', 'We eat, then we see', 'Vamos comer, depois a gente vê', 'Erst essen, dann sehen'], { ami: 5, moral: 8 }, ['C’est pour ça que je travaille avec toi.', 'This is why I work with you.', 'É por isso que trabalho com você.', 'Genau deshalb arbeite ich mit dir.']]]],
        ['tenuefan', 'abo', null, ['J’ai cousu ta tenue pour mon hamster. Il refuse de l’enlever.', 'I sewed your outfit for my hamster. He won’t take it off.', 'Costurei sua roupa pro meu hamster. Ele não quer tirar.', 'Ich hab dein Outfit für meinen Hamster genäht. Er zieht es nicht mehr aus.'], [
            [['Une photo, tout de suite !', 'A photo, right now!', 'Uma foto, agora!', 'Ein Foto, sofort!'], { fans: .6, buzz: 2 }, ['Il pose mieux que moi.', 'He poses better than me.', 'Ele posa melhor que eu.', 'Er posiert besser als ich.']],
            [['Il chante aussi ?', 'Does he sing too?', 'Ele também canta?', 'Singt er auch?'], { fans: .5, moral: 6 }, ['Seulement la nuit. Dans sa roue.', 'Only at night. In his wheel.', 'Só de noite. Na rodinha.', 'Nur nachts. In seinem Rad.']],
            [['Embauché pour le clip', 'Hired for the video', 'Contratado pro clipe', 'Fürs Video engagiert'], { fans: .8, inspi: 5 }, ['Il demande des graines. Beaucoup.', 'He wants seeds. Lots of them.', 'Ele quer sementes. Muitas.', 'Er verlangt Körner. Viele.']]]],
        ['repas', 'g', null, ['J’ai brûlé mon repas… Tu manges quoi, toi ?', 'I burnt my meal… What are you eating?', 'Queimei minha comida… O que você vai comer?', 'Mein Essen ist verbrannt… Was isst du?'], [
            [['Viens manger chez moi !', 'Come eat at mine!', 'Vem comer aqui!', 'Komm zu mir essen!'], { ami: 8, invite: 1 }, ['J’arrive avec ma cuillère !', 'Coming with my spoon!', 'Chego com minha colher!', 'Ich komme mit meinem Löffel!']],
            [['Des pâtes. Encore.', 'Pasta. Again.', 'Macarrão. De novo.', 'Nudeln. Schon wieder.'], { ami: 4, moral: 3 }, ['La vie d’artiste 😂', 'The artist life 😂', 'Vida de artista 😂', 'Künstlerleben 😂']],
            [['Tiens, ma recette magique', 'Here, my magic recipe', 'Toma, minha receita mágica', 'Hier, mein Zauberrezept'], { ami: 6, inspi: 2 }, ['Tu me sauves la vie !', 'You are a lifesaver!', 'Você me salvou!', 'Du rettest mich!']]]],
        ['boucle', 'g', () => p().inventory.released.length, ['Ton son tourne en boucle chez moi !', 'Your song is on repeat here!', 'Sua música não para aqui em casa!', 'Dein Song läuft bei mir in Dauerschleife!'], [
            [['Merci, ça me touche', 'Thanks, that means a lot', 'Obrigado, adorei', 'Danke, das freut mich'], { ami: 6, moral: 4 }, ['Tu le mérites ❤️', 'You deserve it ❤️', 'Você merece ❤️', 'Hast du verdient ❤️']],
            [['Danse dessus et filme-toi !', 'Dance to it and film it!', 'Dança e filma!', 'Tanz dazu und film dich!'], { ami: 4, buzz: 3 }, ['C’est fait, ma mère a ri 😂', 'Done, my mum laughed 😂', 'Feito, minha mãe riu 😂', 'Erledigt, meine Mutter hat gelacht 😂']],
            [['Le prochain sera encore mieux', 'The next one will be even better', 'O próximo vai ser melhor', 'Der nächste wird noch besser'], { ami: 3, inspi: 5 }, ['J’ai hâte !', 'Can’t wait!', 'Mal posso esperar!', 'Ich freu mich drauf!']]]],
        ['stress', 'g', null, ['J’ai un entretien demain, je stresse…', 'I have an interview tomorrow, so nervous…', 'Tenho entrevista amanhã, que nervoso…', 'Morgen Vorstellungsgespräch, bin so nervös…'], [
            [['Tu vas tout déchirer !', 'You will smash it!', 'Você vai arrasar!', 'Du schaffst das locker!'], { ami: 7 }, ['Merci, j’en avais besoin', 'Thanks, I needed that', 'Valeu, eu precisava', 'Danke, das hab ich gebraucht']],
            [['Viens, on s’entraîne', 'Come over, let’s practise', 'Vem, a gente treina', 'Komm, wir üben'], { ami: 9, invite: 1 }, ['Tu es en or !', 'You are gold!', 'Você é demais!', 'Du bist Gold wert!']],
            [['Imagine-les en pyjama', 'Picture them in pyjamas', 'Imagina eles de pijama', 'Stell sie dir im Pyjama vor'], { ami: 5, moral: 4 }, ['Je vais rire pendant l’entretien 😂', 'I will laugh in there 😂', 'Vou rir na entrevista 😂', 'Jetzt muss ich dort lachen 😂']]]],
        ['canard', 'g', null, ['J’ai rêvé que tu chantais avec un canard', 'I dreamt you sang with a duck', 'Sonhei que você cantava com um pato', 'Hab geträumt, du singst mit einer Ente'], [
            [['Il chantait juste ?', 'Was it in tune?', 'Ele era afinado?', 'Hat sie den Ton getroffen?'], { ami: 6, moral: 6 }, ['Mieux que toi 😂', 'Better than you 😂', 'Mais que você 😂', 'Besser als du 😂']],
            [['J’en fais un clip !', 'I’ll make a video of it!', 'Vou fazer um clipe!', 'Daraus mach ich ein Video!'], { ami: 3, buzz: 2, inspi: 5 }, ['Je veux être le canard !', 'I want to be the duck!', 'Eu quero ser o pato!', 'Ich will die Ente sein!']],
            [['Dors un peu plus, toi', 'Get more sleep, you', 'Dorme mais, hein', 'Schlaf mal mehr'], { ami: 2 }, ['Coin coin.', 'Quack quack.', 'Quá quá.', 'Quak quak.']]]],
        ['sortie', 'g', () => !Temps.nuit(), ['Je m’ennuie. On se voit ?', 'I’m bored. Meet up?', 'Que tédio. Vamos nos ver?', 'Mir ist langweilig. Treffen wir uns?'], [
            [['Oui, passe à la maison !', 'Yes, come to my place!', 'Sim, passa aqui em casa!', 'Ja, komm vorbei!'], { ami: 8, invite: 1 }, ['Je suis déjà en route !', 'Already on my way!', 'Já tô a caminho!', 'Schon unterwegs!']],
            [['Je travaille, demain ?', 'Working, tomorrow?', 'Tô trabalhando, amanhã?', 'Ich arbeite, morgen?'], { ami: 1, inspi: 3 }, ['D’accord, bon courage', 'Okay, good luck', 'Tá bom, boa sorte', 'Okay, viel Erfolg']],
            [['Un jeu en ligne ?', 'An online game?', 'Um joguinho online?', 'Ein Online-Spiel?'], { ami: 5, jeu: 1 }, ['Prépare-toi à perdre !', 'Get ready to lose!', 'Se prepara pra perder!', 'Mach dich auf was gefasst!']]]],
        ['copie', 'g', () => p().fans > 300, ['Quelqu’un copie ton style dans la rue !', 'Someone is copying your style!', 'Tem gente copiando seu estilo!', 'Jemand kopiert deinen Style!'], [
            [['C’est flatteur !', 'I’m flattered!', 'Que elogio!', 'Wie schmeichelhaft!'], { ami: 3, moral: 6 }, ['Tu lances la mode 😎', 'You set the trend 😎', 'Você lança moda 😎', 'Du bist Trendsetter 😎']],
            [['Photo, vite !', 'Photo, quick!', 'Foto, rápido!', 'Foto, schnell!'], { ami: 3, buzz: 3 }, ['Trop tard, publié partout 😂', 'Too late, it’s everywhere 😂', 'Já tá em todo lugar 😂', 'Schon überall gepostet 😂']],
            [['Lançons une marque ensemble', 'Let’s start a brand together', 'Vamos criar uma marca', 'Gründen wir eine Marke'], { ami: 7, inspi: 2 }, ['Associés ! 🤝', 'Partners! 🤝', 'Sócios! 🤝', 'Partner! 🤝']]]],
        ['jaloux', 'jaloux', null, ['Tout le monde ne parle que de toi…', 'Everybody only talks about you…', 'Todo mundo só fala de você…', 'Alle reden nur über dich…'], [
            [['Sans toi, je n’y serais pas', 'I wouldn’t be here without you', 'Sem você eu não estaria aqui', 'Ohne dich wäre ich nicht hier'], { ami: 8, calme: 1 }, ['… Bon, viens là ❤️', '… Okay, come here ❤️', '… Tá, vem cá ❤️', '… Na gut, komm her ❤️']],
            [['Chantons un duo un jour !', 'Let’s sing a duet one day!', 'Vamos cantar juntos um dia!', 'Lass uns mal ein Duett singen!'], { ami: 5, calme: 1, inspi: 3 }, ['Vraiment ? D’accord !', 'Really? Deal!', 'Sério? Fechado!', 'Echt? Abgemacht!']],
            [['C’est ça, la gloire 😎', 'That’s fame 😎', 'É a fama 😎', 'So ist der Ruhm 😎'], { ami: -5 }, ['Pfff. On verra bien !', 'Pfff. We’ll see!', 'Aff. Vamos ver!', 'Pff. Wir werden sehen!']]]],
        ['mange', 'fam', null, ['Tu as bien mangé aujourd’hui ?', 'Did you eat well today?', 'Você comeu direito hoje?', 'Hast du heute gut gegessen?'], [
            [['Oui, tout fini !', 'Yes, all of it!', 'Sim, tudinho!', 'Ja, alles aufgegessen!'], { ami: 5, moral: 3 }, ['C’est bien, mon étoile', 'Good, my star', 'Muito bem, minha estrela', 'Gut so, mein Stern']],
            [['Rien ne vaut ta cuisine', 'Nothing beats your cooking', 'Nada como a sua comida', 'Nichts geht über deine Küche'], { ami: 9 }, ['Je t’en garde une grande boîte !', 'I’ll save you a big box!', 'Vou guardar um potão!', 'Ich heb dir eine große Dose auf!']],
            [['Un bonbon, ça compte ?', 'Does candy count?', 'Bala conta?', 'Zählt ein Bonbon?'], { ami: 3, moral: 5 }, ['NON !', 'NO!', 'NÃO!', 'NEIN!']]]],
        ['affiche', 'fam', () => p().fans > 500, ['Je t’ai vu sur une affiche, j’ai pleuré de joie', 'I saw you on a poster and cried with joy', 'Vi você num cartaz e chorei de alegria', 'Ich hab dich auf einem Plakat gesehen und geweint'], [
            [['C’est grâce à vous', 'It’s thanks to you', 'É graças a vocês', 'Das verdank ich euch'], { ami: 9, moral: 5 }, ['Toute la famille est fière', 'The whole family is proud', 'A família toda tem orgulho', 'Die ganze Familie ist stolz']],
            [['J’étais bien coiffé, au moins ?', 'Was my hair okay?', 'Meu cabelo estava bom?', 'Saß die Frisur?'], { ami: 6, moral: 6 }, ['Presque 😂', 'Almost 😂', 'Quase 😂', 'Fast 😂']],
            [['Le prochain, je te l’offre', 'I’ll give you the next one', 'O próximo é seu', 'Das nächste schenk ich dir'], { ami: 8 }, ['Pour le salon !', 'For the living room!', 'Pra sala!', 'Fürs Wohnzimmer!']]]],
        ['pense', 'amour', null, ['Je pense à toi. Belle journée ❤️', 'Thinking of you. Have a lovely day ❤️', 'Pensando em você. Bom dia ❤️', 'Ich denk an dich. Schönen Tag ❤️'], [
            [['Moi aussi ❤️', 'Me too ❤️', 'Eu também ❤️', 'Ich auch an dich ❤️'], { ami: 7, moral: 6 }, ['🥰', '🥰', '🥰', '🥰']],
            [['Tu es ma meilleure chanson', 'You are my best song', 'Você é minha melhor música', 'Du bist mein schönstes Lied'], { ami: 9, inspi: 6 }, ['Écris-la, alors !', 'Then write it!', 'Então escreve!', 'Dann schreib es!']],
            [['On se voit vite ?', 'See you soon?', 'A gente se vê logo?', 'Sehen wir uns bald?'], { ami: 6, social: 5 }, ['J’ai gardé du dessert', 'I saved you dessert', 'Guardei sobremesa', 'Ich hab Nachtisch aufgehoben']]]],
        ['journal', 'manager', null, ['Un journal veut une phrase de toi. Vite !', 'A paper wants a quote from you. Quick!', 'Um jornal quer uma frase sua. Rápido!', 'Eine Zeitung will ein Zitat von dir. Schnell!'], [
            [['« Je travaille chaque jour. »', '“I work every day.”', '“Trabalho todo dia.”', '„Ich arbeite jeden Tag.“'], { ami: 4, fans: .8 }, ['Sérieux. Parfait.', 'Serious. Perfect.', 'Sério. Perfeito.', 'Seriös. Perfekt.']],
            [['« Je suis une étoile filante. »', '“I am a shooting star.”', '“Sou uma estrela cadente.”', '„Ich bin eine Sternschnuppe.“'], { ami: 2, buzz: 4 }, ['Ils ont mis ça en une !', 'It’s on the front page!', 'Foi pra capa!', 'Das steht auf Seite eins!']],
            [['« Demandez à ma mère. »', '“Ask my mum.”', '“Perguntem à minha mãe.”', '„Fragt meine Mutter.“'], { ami: 4, moral: 5, buzz: 2 }, ['Elle a parlé une heure…', 'She talked for an hour…', 'Ela falou uma hora…', 'Sie hat eine Stunde geredet…']]]],
        ['pique', 'rival', null, ['Ton dernier post ? J’ai failli m’endormir 😴', 'Your last post? I nearly fell asleep 😴', 'Seu último post? Quase dormi 😴', 'Dein letzter Post? Ich bin fast eingeschlafen 😴'], [
            [['Rendez-vous sur scène !', 'See you on stage!', 'Te vejo no palco!', 'Wir sehen uns auf der Bühne!'], { buzz: 2, defi: 1 }, ['Prépare tes excuses !', 'Get your excuses ready!', 'Prepara as desculpas!', 'Leg dir schon Ausreden zurecht!']],
            [['Bonne sieste, alors 😄', 'Enjoy the nap 😄', 'Boa soneca, então 😄', 'Dann gute Nacht 😄'], { moral: 5, buzz: 2 }, ['… Bien répondu.', '… Good one.', '… Boa resposta.', '… Guter Konter.']],
            [['Moi, j’aime tes sons', 'I like your songs', 'Eu gosto das suas músicas', 'Ich mag deine Songs'], { moral: 3, fans: .5 }, ['Ah… Merci. Les tiens aussi.', 'Oh… Thanks. Yours too.', 'Ah… Valeu. As suas também.', 'Oh… Danke. Deine auch.']]]],
        ['dessin', 'fan', () => p().fans > 100, ['Je t’ai dessiné sur mon cahier !', 'I drew you in my notebook!', 'Desenhei você no meu caderno!', 'Ich hab dich in mein Heft gemalt!'], [
            [['Tu as un vrai talent !', 'You have real talent!', 'Você tem talento!', 'Du hast echt Talent!'], { fans: .5, moral: 5 }, ['JE VAIS PLEURER 😭❤️', 'I’M CRYING 😭❤️', 'VOU CHORAR 😭❤️', 'ICH WEINE 😭❤️']],
            [['Ce sera ma pochette !', 'It’ll be my cover!', 'Vai ser minha capa!', 'Das wird mein Cover!'], { fans: .3, inspi: 6 }, ['MA CLASSE VA ÊTRE FOLLE', 'MY CLASS WILL FREAK OUT', 'MINHA TURMA VAI PIRAR', 'MEINE KLASSE DREHT DURCH']],
            [['J’ai de grandes oreilles 😂', 'My ears are huge 😂', 'Que orelhas grandes 😂', 'Ganz schön große Ohren 😂'], { fans: .3, moral: 6 }, ['C’est pour mieux chanter !', 'All the better to sing!', 'É pra cantar melhor!', 'Damit du besser singst!']]]],
        ['record', 'jeu', null, ['Tu as battu mon score ! Revanche ?', 'You beat my score! Rematch?', 'Você bateu meu recorde! Revanche?', 'Du hast meinen Rekord geknackt! Revanche?'], [
            [['Quand tu veux !', 'Any time!', 'Quando quiser!', 'Jederzeit!'], { ami: 5, jeu: 1 }, ['Je m’entraîne déjà', 'Already practising', 'Já tô treinando', 'Ich übe schon']],
            [['Coup de chance 😇', 'Lucky shot 😇', 'Foi sorte 😇', 'Glück gehabt 😇'], { ami: 7 }, ['Trop modeste !', 'Too modest!', 'Que modéstia!', 'Zu bescheiden!']],
            [['Je suis imbattable 😎', 'I’m unbeatable 😎', 'Ninguém me vence 😎', 'Unschlagbar 😎'], { ami: 2, moral: 5 }, ['On verra ça demain !', 'We’ll see tomorrow!', 'Amanhã a gente vê!', 'Das sehen wir morgen!']]]],
        ['etoile', 'premier', null, ['J’adore ce que tu fais ! On se suit, maintenant 😊', 'I love what you do! We follow each other now 😊', 'Adoro o que você faz! Agora a gente se segue 😊', 'Ich mag, was du machst! Jetzt folgen wir uns 😊'], [
            [['C’est un rêve, merci !', 'It’s a dream, thank you!', 'É um sonho, obrigado!', 'Ein Traum, danke!'], { ami: 8, moral: 8 }, ['Continue comme ça ⭐', 'Keep it up ⭐', 'Continue assim ⭐', 'Weiter so ⭐']],
            [['On fait une photo ?', 'Shall we take a photo?', 'Vamos tirar uma foto?', 'Machen wir ein Foto?'], { ami: 6, buzz: 3 }, ['Passe sur mon profil, bouton 🤳', 'Go to my profile, button 🤳', 'Vai no meu perfil, botão 🤳', 'Auf meinem Profil, Knopf 🤳']],
            [['Vous êtes sûr du bon compte ?', 'Sure you have the right account?', 'Certeza que é a conta certa?', 'Sicher, dass du mich meinst?'], { ami: 9, moral: 5 }, ['😂 Oui, c’est bien toi !', '😂 Yes, it is you!', '😂 Sim, é você mesmo!', '😂 Ja, genau dich!']]]],
        ['conseil', 'star', null, ['Tu gères comment le trac ?', 'How do you handle stage fright?', 'Como você lida com o nervosismo?', 'Was machst du gegen Lampenfieber?'], [
            [['Je respire et je souris', 'I breathe and smile', 'Respiro e sorrio', 'Atmen und lächeln'], { ami: 6, inspi: 4 }, ['Je vais essayer ce soir', 'I will try tonight', 'Vou tentar hoje', 'Probier ich heute Abend']],
            [['Je parle à mes chaussures', 'I talk to my shoes', 'Falo com meus sapatos', 'Ich rede mit meinen Schuhen'], { ami: 8, moral: 5 }, ['Elles répondent ? 😂', 'Do they answer? 😂', 'E eles respondem? 😂', 'Antworten sie? 😂']],
            [['Et toi ?', 'What about you?', 'E você?', 'Und du?'], { ami: 5, inspi: 7 }, ['Je pense à ma première scène', 'I think of my first stage', 'Penso no meu primeiro palco', 'Ich denk an meine erste Bühne']]]],
        ['ecoute', 'star', null, ['J’ai mis ta musique à fond dans ma loge !', 'I blasted your music in my dressing room!', 'Coloquei sua música no talo no camarim!', 'Deine Musik lief laut in meiner Garderobe!'], [
            [['Vraiment ? Je saute partout !', 'Really? I’m jumping around!', 'Sério? Tô pulando aqui!', 'Echt? Ich hüpfe durchs Zimmer!'], { ami: 7, moral: 8 }, ['Fais attention aux meubles 😂', 'Mind the furniture 😂', 'Cuidado com os móveis 😂', 'Pass auf die Möbel auf 😂']],
            [['Dis-le à tes abonnés !', 'Tell your followers!', 'Conta pros seus seguidores!', 'Sag’s deinen Followern!'], { ami: 1, buzz: 3, fans: .8 }, ['C’est fait 😉', 'Done 😉', 'Feito 😉', 'Schon passiert 😉']],
            [['La tienne m’a donné envie de chanter', 'Yours made me want to sing', 'A sua me fez querer cantar', 'Wegen dir hab ich angefangen'], { ami: 10, inspi: 5 }, ['Oh… je suis touché ❤️', 'Oh… that means a lot ❤️', 'Ah… que emoção ❤️', 'Oh… das rührt mich ❤️']]]]
    ];
    const conv = q => T().conv[q] = T().conv[q] || { l: [], q: '', non: 0 };
    const ecrit = (c, t, moi, de) => { c.l.push(de ? { t, moi: 0, de } : { t, moi: moi ? 1 : 0 }); while (c.l.length > 24) c.l.shift(); };
    const de = (c, k) => c.qui ? c.qui[k % c.qui.length] : '';
    function recevoir(q, id) {
        if (window.EnLigne && EnLigne.vrai(q)) return; const s = SCENES.find(x => x[0] === id), c = conv(q); if (!s || c.q) return;
        if (q === 'grp') { c.qui = Monde.contacts().map((x, i) => 'g' + i).filter(x => contact(x).ami > 0).sort(() => Math.random() - .5).slice(0, 3); if (!c.qui.length) return; }
        ecrit(c, s[3], false, de(c, 0)); (s[5] || []).forEach(([k, t]) => ecrit(c, t, false, de(c, k))); c.q = id; c.non = 1; c.le = now();
        if (ici === 'conv' && ouvert && pile[pile.length - 1][1][0] === q) return aller_('conv', q);
        notify(`💬 ${nom(q)}`); son_(880, .1); son_(1175, .15, .12);
        const b = $('nav-amis'); b.classList.remove('sonne'); void b.offsetWidth; b.classList.add('sonne');
    }
    // Un message sans réponse attendue (les remarques des amis, voir showbiz.js)
    function recevoirTexte(q, t) { const c = conv(q); ecrit(c, t, false, de(c, 0)); c.non = 1; c.le = now(); badge(); }
    ECRANS.messages = () => {
        const cles = Object.keys(T().conv).filter(q => nom(q));
        Monde.contacts().forEach((c, i) => { if (c.ami > 0 && !cles.includes('g' + i)) cles.push('g' + i); });
        ['fam', 'amour', 'manager'].forEach(q => { if (nom(q) && !cles.includes(q)) cles.push(q); });
        const c = q => T().conv[q] || { l: [] };
        if (T().conv.grp || Monde.contacts().filter(x => x.ami > 0).length > 1) cles.includes('grp') || cles.push('grp');
        const enLigne = cles.filter(q => !['grp', 'fan'].includes(q)).concat((T().abo || []).slice(0, 5).map(a => 'f:' + a.n).filter(q => !cles.includes(q)));
        cles.sort((a, b) => (c(b).non || 0) - (c(a).non || 0) || (c(b).le || 0) - (c(a).le || 0));
        ecran(`💬 ${L('Messages', 'Messages', 'Mensagens', 'Chats')}`, `<div class="t-stories t-ligne">${enLigne.slice(0, 12).map(q => `<button onclick="Telephone.va('conv','${proteger(q)}')">${tete(q)}<small>${proteger(nom(q).split(' ')[0])}</small></button>`).join('')}</div><div class="t-liste">${cles.map(q => { const d = derniere(q, c(q)); return `<button class="${c(q).non ? 'is-on' : ''}" onclick="Telephone.va('conv','${proteger(q)}')">${tete(q)}<span><b>${proteger(nom(q))} ${contact(q) ? Clash.icone(contact(q)) : ''}</b><small>${d ? (d.moi ? '↪ ' : '') + dire(d.t) : L('Dis bonjour 👋', 'Say hello 👋', 'Diga oi 👋', 'Sag hallo 👋')}</small></span>${c(q).non ? '<u>1</u>' : ''}</button>`; }).join('')}</div>`);
    };
    let ecritEnCours = '';
    ECRANS.conv = q => {
        const c = conv(q), s = SCENES.find(x => x[0] === c.q), g = contact(q), i = g ? +q.slice(1) : -1;
        c.non = 0; badge(); if (window.EnLigne && EnLigne.vrai(q)) return EnLigne.conversation(q, c);
        const act = [];
        if (!s && !ecritEnCours) {
            if (/^[sfg]:?/.test(q) && q !== 'grp') act.push(['profil', `📸 ${L('Voir son profil', 'See profile', 'Ver perfil', 'Profil ansehen')}`]);
            if (q !== 'fan' && q !== 'grp') act.push(...Social.sujets(q, c));
            if (q !== 'fan' && q !== 'grp' && !q.startsWith('r:')) act.push([c.salut === S().tours ? '' : 'salut', `👋 ${L('Coucou !', 'Hey!', 'Oi!', 'Hey!')}`], [c.blague === S().tours ? '' : 'blague', `😂 ${L('Blague', 'Joke', 'Piada', 'Witz')}`]);
            if (g && Decor.ouvert(i)) act.push(['chez', `🏘️ ${L('Aller chez {lui}', 'Visit {lui}', 'Visitar {lui}', '{lui} besuchen').replace('{lui}', g.n)}`]);
            if (g) act.push(['jeu', `🎮 ${L('Jouer', 'Play', 'Jogar', 'Spielen')}`]);
            if (g && S().invite === i) act.push(['maison', `🏠 ${L('Rentrer', 'Go home', 'Ir pra casa', 'Nach Hause')}`]); else if (g && g.ami >= 50) act.push(['inviter', `🏠 ${L('Inviter', 'Invite', 'Convidar', 'Einladen')}`]);
        }
        ecran(`${tete(q)} ${proteger(nom(q))}`, `<div class="t-chat">${c.l.map(m => `<p class="${m.moi ? 'moi' : ''}">${m.de ? `<small>${proteger(nom(m.de))}</small>` : ''}${dire(m.t)}</p>`).join('') || `<p class="t-rien">👋</p>`}${ecritEnCours === q ? '<p class="t-points"><i></i><i></i><i></i></p>' : ''}</div>
            <div class="t-reponses">${s ? s[4].map((r, k) => `<button onclick="Telephone.repondre('${proteger(q)}',${k})">${L(...r[0])}</button>`).join('') : act.map(a => `<button ${a[0] ? `onclick="Telephone.action('${proteger(q)}','${a[0]}')"` : 'disabled'}>${a[1]}</button>`).join('')}</div>${s || ecritEnCours || q === 'fan' ? '' : `<form class="t-ecrire" onsubmit="event.preventDefault();Telephone.ecrire('${proteger(q)}')"><input id="t-libre" maxlength="90" autocomplete="off" placeholder="${L('Écris un message…', 'Write a message…', 'Escreva uma mensagem…', 'Nachricht schreiben…')}"><button class="rond" aria-label="${L('Envoyer', 'Send', 'Enviar', 'Senden')}">➤</button></form>`}`, 'chat');
        $('tel-corps').scrollTop = 1e6;
    };
    // L'autre réfléchit un instant, puis répond
    function suite(q, t, fin) {
        ecritEnCours = q; aller_('conv', q);
        setTimeout(() => { ecritEnCours = ''; const c = conv(q); if (Array.isArray(t[0])) t.forEach(([k, x]) => ecrit(c, x, false, de(c, k))); else ecrit(c, t, false, de(c, Math.floor(Math.random() * 3))); c.le = now(); if (fin) fin(); sauver(); son_(740, .08); if (ouvert && ici === 'conv' && pile[pile.length - 1][1][0] === q) aller_('conv', q); else { c.non = 1; badge(); } }, 1300);
    }
    function repondre(q, k) {
        const c = conv(q), s = SCENES.find(x => x[0] === c.q); if (!s || ecritEnCours) return;
        const [txt, fx, rep] = s[4][k], g = contact(q);
        c.q = ''; ecrit(c, txt, true); T().rep++;
        suite(q, rep, () => {
            if (fx.chez && g) setTimeout(() => { if (ouvert && ici === 'conv') { g.ami = Math.max(10, g.ami); fermer(); Decor.chez(+q.slice(1)); } }, 1500);
            if (fx.invite && (g || q === 'grp')) S().invite = +(g ? q : c.qui[0]).slice(1);
            if (fx.calme && g) g.jaloux = 0;
            if (fx.defi && !S().defi && !p().clashDoneThisWeek) S().defi = nom(q);
            gagner(fx, q);
        });
    }
    const BLAGUES = [[['Que fait un micro à la plage ?', 'What does a mic do at the beach?', 'O que o microfone faz na praia?', 'Was macht ein Mikro am Strand?'], ['Il prend un bain de foule !', 'It takes a sound bath!', 'Toma um banho de som!', 'Ein Soundbad!']], [['Mon piano est tombé malade', 'My piano got sick', 'Meu piano ficou doente', 'Mein Klavier ist krank'], ['Il a perdu ses clés !', 'It lost its keys!', 'Perdeu as teclas!', 'Es hat keine Tasten mehr im Schrank!']]];
    // Texte libre : la réponse dépend des mots. La première discussion du jour rapproche.
    function ecrire(q) {
        const x = nettoyer($('t-libre').value), c = conv(q); if (!x || ecritEnCours) return $('t-libre').focus();
        ecrit(c, x, true); T().rep++; const neuf = c.libre !== S().tours; c.libre = S().tours;
        suite(q, Social.libre(x), () => { if (neuf) gagner({ ami: 3, social: 4 }, q); });
    }
    function action(q, a) {
        const c = conv(q), g = contact(q), j = S().tours; if (ecritEnCours) return;
        if (a === 'jeu') return aller_('jeux');
        if (a.startsWith('suj_')) { const x = Social.sujet(q, a.slice(4), c); T().rep++; ecrit(c, x.dit, true); return suite(q, x.rep, () => gagner(x.fx, q)); }
        if (a === 'profil') return aller_('profil', q);
        if (a === 'maison') { fermer(); return aller('maison'); }
        if (a === 'chez') { fermer(); return Decor.chez(+q.slice(1)); }
        if (a === 'inviter') { S().invite = +q.slice(1); ecrit(c, ['Tu passes à la maison ?', 'Coming over?', 'Vem aqui em casa?', 'Kommst du vorbei?'], true); return suite(q, ['J’arrive !', 'On my way!', 'Tô indo!', 'Bin unterwegs!']); }
        if (a === 'salut') { c.salut = j; T().rep++; ecrit(c, ['Coucou, ça va ?', 'Hey, how are you?', 'Oi, tudo bem?', 'Hey, wie geht’s?'], true); return suite(q, g && g.fache ? ['Tiens, tu te souviens de moi…', 'Oh, you remember me…', 'Ah, lembrou de mim…', 'Ach, du erinnerst dich an mich…'] : au([['Oui, et toi ?', 'Yes, you?', 'Tudo, e você?', 'Gut, und dir?'], ['Super, je pensais à toi !', 'Great, I was thinking of you!', 'Ótimo, pensei em você!', 'Super, hab grad an dich gedacht!']]), () => { if (g) g.fache = 0; gagner({ ami: 3, social: 4 }, q); }); }
        if (a === 'blague') { c.blague = j; const b = au(BLAGUES), ok = Math.random() < .75; ecrit(c, `${L(...b[0])} ${L(...b[1])}`, true); return suite(q, ok ? ['😂😂😂', '😂😂😂', '😂😂😂', '😂😂😂'] : ['… Garde la musique', '… Stick to music', '… Fica com a música', '… Bleib bei der Musik'], () => gagner(ok ? { ami: 4, moral: 4 } : { ami: 1 }, q)); }
    }

    // ───────── ACTUS ET BANQUE ─────────
    function actu(t) { if (!S().profil) return; const l = T().actus; l.unshift({ t: String(t), j: Temps.jour() }); l.length = Math.min(l.length, 14); }
    ECRANS.actus = () => {
        const l = T().actus;
        ecran(`📰 ${L('Actus', 'News', 'Notícias', 'News')}`, `<div class="t-liste">${l.map(a => `<div class="${a.v ? '' : 'is-on'}"><i class="t-tete">📰</i><span><b>${proteger(a.t)}</b><small>${Temps.date(a.j)}</small></span></div>`).join('') || `<p class="t-rien">${L('Rien de neuf.', 'No news.', 'Sem novidades.', 'Nichts Neues.')}</p>`}</div>`);
        l.forEach(a => a.v = 1); sauver();
    };
    ECRANS.banque = () => {
        const f = n => nbCourt(n) + ' ' + symbole(), l = [['▶', L('Écoutes, par jour', 'Streams, per day', 'Streams, por dia', 'Streams, pro Tag'), '+' + f(p().revenuJour || 0)], ['🤝', L('Sponsors, par jour', 'Sponsors, per day', 'Patrocínios, por dia', 'Sponsoren, pro Tag'), '+' + f(Sponsors.parJour())], ['🌅', L('Prochaine paie', 'Next payday', 'Próximo pagamento', 'Nächster Zahltag'), L('Demain matin', 'Tomorrow', 'Amanhã', 'Morgen früh')]];
        ecran(`🏦 ${L('Banque', 'Bank', 'Banco', 'Bank')}`, `<div class="t-solde"><small>${L('Mon compte', 'My account', 'Minha conta', 'Mein Konto')}</small><b>${f(p().cash)}</b></div><div class="t-liste">${l.map(x => `<div><i class="t-tete">${x[0]}</i><span>${x[1]}</span><b>${x[2]}</b></div>`).join('')}</div>`);
    };

    // ───────── CHAQUE JOUR ─────────
    function matin() {
        const t = T(), base = (S().tours || 0) * 1440, c = Monde.contacts(), amis = c.map((x, i) => i).filter(i => c[i].ami > 0).sort(() => Math.random() - .5);
        Object.assign(t, { jour: S().tours, pubs: 0, parties: 0, direct: 0, rep: 0, defis: 0, uf: 0, file: [] });
        const deja = game.world.min || 0, dans = (a, b) => base + deja + a + Math.random() * (b - a);
        t.fil.push(...Reseau.matin(dans)); Buzz.matin(dans); Showbiz.matin(dans); Vibz.matin(dans); Createur.matin(dans); ranger();
        // Deux ou trois messages par jour
        const possibles = [], ok = s => (!s[2] || s[2]()) && s[0] !== 'record' && !(t.vus || []).includes(s[0]);
        const jaloux = c.findIndex(x => x.jaloux); if (jaloux >= 0) t.file.push(['g' + jaloux, 'jaloux', dans(15, 90)]);
        amis.slice(0, 3).forEach(i => possibles.push(['g' + i, 'g'])); if (amis.length > 1) possibles.push(['grp', 'grp']);
        t.abo.slice(0, 12).sort(() => Math.random() - .5).slice(0, 2).forEach(a => possibles.push(['f:' + a.n, 'abo']));
        // Les vieilles discussions avec des fans s'effacent
        Object.keys(t.conv).filter(q => q.startsWith('f:') && !t.conv[q].q).sort((a, b) => (t.conv[b].le || 0) - (t.conv[a].le || 0)).slice(12).forEach(q => delete t.conv[q]);
        possibles.push(['fam', 'fam']); if (!(t.vus || []).includes('dessin')) possibles.push(['fan', 'fan']); if (nom('amour')) possibles.push(['amour', 'amour']); if (nom('manager')) possibles.push(['manager', 'manager']);
        const star = Reseau.messageStar(); if (star) possibles.push([star, 'star']);
        if (p().fans > 200) possibles.push(['r:' + Clash.duJour().name, 'rival']);
        possibles.sort(() => Math.random() - .5).slice(0, R.messagesParJour).forEach(([q, type], k) => { const l = SCENES.filter(s => s[1] === type), s = au(l.filter(ok).length ? l.filter(ok) : l.filter(x => !x[2] || x[2]())); if (!s) return; t.vus = [...(t.vus || []), s[0]].slice(-26); t.file.push([q, s[0], dans(15 + k * 95, 90 + k * 105)]); });
    }
    let coms = 0;
    function tic() {
        if (!pret()) return;
        if (T().jour !== S().tours) matin();
        if (!enJeu && !cinema && !modaleOuverte) { Flux.tic(); Zyeuto.tic(); Buzz.tic(); Showbiz.tic(); }
        const t = T(), n = now(), du = t.file.filter(x => x[2] <= n);
        if (du.length && !enJeu && !cinema && !modaleOuverte) { t.file = t.file.filter(x => x[2] > n); du.forEach(x => recevoir(x[0], x[1])); }
        badge();
        if (!ouvert) return;
        $('tel-heure').textContent = Temps.texte();
        if (ici === 'accueil' && $('tel-grande')) $('tel-grande').textContent = Temps.texte();
        if (ici === 'vibz') {
            const k = parus().reduce((s, x) => s + (x.qui === 'moi' ? comVus(x).length : 1), 0);
            if (k !== coms) { coms = k; redessiner(); }
            $('tel').querySelectorAll('[data-aime]').forEach(e => { const x = t.fil[e.dataset.aime]; if (x) e.textContent = nbCourt(aimes(x)); });
        }
    }

    // ───────── SONS ─────────
    let audio = null;
    function son_(f, d = .12, a = 0) {
        if (!isMusicPlaying) return;
        try { audio = audio || new AudioContext(); const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + a; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + d + .02); } catch (e) { /* pas de son : le jeu continue */ }
    }

    window.Telephone = { FONDS, ADMIRE, GENTILS, QUESTIONS, nonLusMsg,
        visages2: () => visages(),
        ouvrir, fermer, retour, va: aller_, tic, actu, fond, nonLus, aimer, commenter, repondreCom, publier, declic, pose, vue, lancerDirect, repondre, action, recevoir, recevoirTexte,
        joue: () => enJeu, ouvert: () => ouvert, ici: () => ici,
        choix: i => { br = { no: i, f: 0, sc: br && br.sc }; redessiner(); }, filtre: i => { br.f = i; redessiner(); },
        // Pour jeux.js
        SCENES, ecrire, visages, ECRANS, ecran, gagner, T, tete, nom, now, parus, post, badge, redessiner, depenser, commentaires, tendance: () => THEMES[tendance()][0],
        lieu: sc => { br = { no: -1, f: 0, sc }; redessiner(); },
 son: son_, enJeu: (v, fin) => { enJeu = v; arret = fin || null; },
        partager: t => { scoreAPartager = t; br = { no: -1, f: 0 }; aller_('publier', t); }
    };
})();
