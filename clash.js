/**
 * STARLIFE — Rivaux et jalousies
 * Plus tu montes, plus on vient te défier : d'abord les artistes du pays, puis ceux du monde entier.
 * Tes amis aussi peuvent jalouser ton succès. On se clashe en musique, puis on peut faire la paix.
 */
(function () {
    'use strict';
    const L = (...a) => window.T(a), p = () => game.player, S = () => Sim.etat(), au = l => l[Math.floor(Math.random() * l.length)];
    const R = window.REGLAGES_CLASH = {
        defi: n => Math.min(.6, .12 + n * .03),      // chance, chaque matin, qu'un rival te défie (n : ton niveau)
        jaloux: e => Math.min(.22, .05 + e * .02),   // chance qu'un ami devienne jaloux (e : ton étape de carrière)
        repos: 5,                                    // jours de calme entre deux jalousies
        forceMax: 13
    };
    // Piques drôles, jamais méchantes
    const PIQUES = [
        ['Même ton micro a demandé une pause !', 'Even your mic asked for a break!', 'Até seu microfone pediu uma pausa!', 'Sogar dein Mikro will Pause!'],
        ['Ton dernier son ? Mon chat a zappé !', 'Your last song? My cat skipped it!', 'Sua última música? Meu gato pulou!', 'Dein letzter Song? Meine Katze hat weitergeschaltet!'],
        ['Tu danses comme une chaise pliante !', 'You dance like a folding chair!', 'Você dança como cadeira dobrável!', 'Du tanzt wie ein Klappstuhl!'],
        ['Ma grand-mère a plus de flow !', 'My grandma has more flow!', 'Minha avó tem mais flow!', 'Meine Oma hat mehr Flow!'],
        ['J’ai apporté des bouchons d’oreilles !', 'I brought earplugs!', 'Trouxe protetor de ouvido!', 'Ich hab Ohrstöpsel dabei!'],
        ['Ce soir, le public rentre avec moi !', 'Tonight the crowd is mine!', 'Hoje o público é meu!', 'Heute gehört das Publikum mir!'],
        ['Ton refrain a demandé l’asile chez moi !', 'Your chorus moved in with me!', 'Seu refrão se mudou lá pra casa!', 'Dein Refrain ist zu mir gezogen!'],
        ['Tu rappes en pantoufles, ça s’entend !', 'You rap in slippers, I can tell!', 'Você canta de pantufa, dá pra ouvir!', 'Du rappst in Hausschuhen, das hört man!'],
        ['Même le vestiaire a préféré partir !', 'Even the cloakroom left early!', 'Até a chapelaria foi embora!', 'Sogar die Garderobe ist gegangen!'],
        ['J’ai vu des escargots avec plus de rythme !', 'I have seen snails with more rhythm!', 'Já vi caracol com mais ritmo!', 'Ich kenne Schnecken mit mehr Rhythmus!'],
        ['Mon thé refroidit moins vite que tes fans !', 'My tea cools slower than your fans!', 'Meu chá esfria mais devagar que seus fãs!', 'Mein Tee wird langsamer kalt als deine Fans!'],
        ['Tu cherches la note ? Elle est partie par là !', 'Looking for the note? It went that way!', 'Procurando a nota? Ela foi por ali!', 'Suchst du den Ton? Der ist da lang!']
    ];
    const JALOUX = [
        ['Depuis que tu es célèbre, tu m’oublies…', 'Since you got famous, you forget me…', 'Desde que ficou famoso, me esquece…', 'Seit du berühmt bist, vergisst du mich…'],
        ['Moi aussi, je sais chanter !', 'I can sing too!', 'Eu também sei cantar!', 'Ich kann auch singen!'],
        ['C’est toujours toi sur les affiches…', 'It is always you on the posters…', 'É sempre você nos cartazes…', 'Immer nur du auf den Plakaten…']
    ];
    const dit = t => `<span class="dit">${t}</span>`, pique = () => dit(L(...au(PIQUES))), plainte = () => dit(L(...au(JALOUX)));

    // ───────── LES ADVERSAIRES ─────────
    const SEUILS = [1, 1, 2, 3, 5, 7], BASE = [1, 2, 3, 4, 5, 6];
    let monde = null;
    const ordre = s => { let n = 7; for (const c of s) n = Math.imul(n ^ c.charCodeAt(0), 16777619) >>> 0; return n; }; // les 212 pays, mélangés toujours pareil
    function adversaires() {
        const n = p().level, ici = window.PAYS_ACTIF;
        // Les autres pays arrivent un par un dès le niveau 8
        monde = monde || [0, 1, 2, 3, 4, 5].flatMap(k => window.Regions.PAYS.filter(x => x.id !== ici.id).sort((a, b) => ordre(a.id + k) - ordre(b.id + k)).map(x => ({ name: Artistes.de(x.id)[k].n, pays: x.id, base: 4 + k })));
        const l = ici.rivaux.map((name, i) => ({ name, base: BASE[i], req: SEUILS[i] })).concat(monde.map((r, i) => Object.assign({ req: 8 + i }, r)));
        const duels = S().duels || {};
        return [...(window.EnLigne ? EnLigne.adversaires() : []), ...l.filter(r => r.req <= n).map(r => { const d = duels[r.name] || { v: 0, d: 0 }; // battu, il revient plus fort
            return Object.assign({}, r, { d, power: Math.min(R.forceMax, r.base + Math.floor(n / 4) + Math.min(3, d.v)) }); })];
    }
    const ami = i => { const c = Monde.contacts()[i]; return { name: c.n, ami: i, d: (S().duels || {})['ami:' + c.n] || { v: 0, d: 0 }, power: Math.min(R.forceMax, 3 + Math.floor(p().level / 3)) }; };
    const amisEnClash = () => Monde.contacts().map((c, i) => i).filter(i => Monde.contacts()[i].clash);
    // Celui qui t'attend aujourd'hui : un défi s'il y en a un, sinon un rival au hasard du jour
    function duJour() { const l = adversaires(); return l.find(r => r.name === S().defi) || l[(S().tours || 0) % l.length]; }
    const defie = () => !!S().defi && !p().clashDoneThisWeek;
    const score = d => d.v + d.d ? `${d.v} – ${d.d}` : '';

    // ───────── CHAQUE MATIN ─────────
    function matin() {
        const s = S(), n = p().level, c = Monde.contacts(), amour = p().relations.partner.name;
        // Un défi laissé sans réponse : on parle un peu moins de toi
        if (s.defi) { p().buzz = Math.max(0, p().buzz - 3); s.defi = ''; }
        if (s.tuto !== 'fini') return;
        const l = adversaires();
        if (Math.random() < R.defi(n)) { s.defi = au(l.slice(-8)).name; addNews(L(`${s.defi} te défie !`, `${s.defi} challenges you!`, `${s.defi} desafia você!`, `${s.defi} fordert dich heraus!`), 'info'); }
        // Une jalousie qu'on laisse traîner trois jours devient un clash
        c.forEach(x => { if (x.jaloux && s.tours - x.jaloux >= 3) { x.jaloux = 0; x.clash = 1; x.ami = Math.max(5, x.ami - 10); addNews(L(`${x.n} te lance un clash !`, `${x.n} calls you out!`, `${x.n} te chama para o duelo!`, `${x.n} will ein Battle!`), 'danger'); } });
        const libres = c.filter(x => x.ami >= 30 && !x.fache && !x.jaloux && !x.clash && !x.paix && x.n !== amour);
        if (s.etape >= 1 && libres.length && !c.some(x => x.jaloux || x.clash) && s.tours - (s.jalousie || 0) >= R.repos && Math.random() < R.jaloux(s.etape)) {
            const x = au(libres); x.jaloux = s.tours; s.jalousie = s.tours;
            addNews(L(`${x.n} est un peu jaloux de ton succès…`, `${x.n} is a bit jealous of your success…`, `${x.n} está com ciúmes do seu sucesso…`, `${x.n} ist etwas neidisch auf deinen Erfolg…`), 'info');
        }
    }

    // ───────── LA LISTE ─────────
    function choisir() {
        if (p().clashDoneThisWeek) return Guide.manque('demain');
        const jour = S().defi, l = amisEnClash().map(ami).concat(adversaires().reverse().sort((a, b) => (b.name === jour) - (a.name === jour)));
        Monde.feuille('🔥', 'Battle', l.map(t => ({ img: Monde.VIDE, nom: t.name, note: `${'★'.repeat(Math.ceil(t.power / 3))} ${score(t.d)}`, on: t.ami !== undefined || t.name === jour,
            v: t.ami !== undefined ? '😤' : t.name === jour ? L('Te défie !', 'Challenge!', 'Desafio!', 'Fordert dich!') : '⚔️', fn: () => { Monde.fermer(); Monde.battle(t); } })),
        `<p class="aide">${L(`${l.length} adversaires. Il en arrive à chaque niveau.`, `${l.length} opponents. More come with each level.`, `${l.length} adversários. Chegam mais a cada nível.`, `${l.length} Gegner. Mit jedem Level kommen neue.`)}</p>`);
        Monde.portraits(l.slice(0, 24).map((t, i) => [i, Monde.specRival(t)]));
    }

    // Après la battle : le score, la revanche, et les amis à consoler
    function fin(t, gagne) {
        const s = S(), cle = t.ami !== undefined ? 'ami:' + t.name : t.name, d = (s.duels = s.duels || {})[cle] = s.duels[cle] || { v: 0, d: 0 };
        d[gagne ? 'v' : 'd']++; if (window.EnLigne) EnLigne.clashFini(t, gagne); Buzz.presse(gagne ? 'victoire' : 'defaite', t.name);
        if (t.ami !== undefined) { const c = Monde.contacts()[t.ami]; c.clash = 0; c.paix = 1; }
        else if (t.name === s.defi) { s.defi = ''; if (gagne) { p().buzz += 6; s.pieces += 3; notify('🔥 +6 🪙 +3', 'success'); } }
    }
    const icone = c => c.clash ? '🔥' : c.jaloux ? '😒' : c.paix ? '💔' : '';

    window.Clash = { adversaires, duJour, defie, matin, choisir, fin, icone, ami, amisEnClash, pique, plainte };
})();
