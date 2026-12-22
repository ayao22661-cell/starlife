/**
 * STARLIFE — Sponsors
 * Une marque te remarque : c'est un sponsor potentiel. Tu as sept jours pour la convaincre.
 * Le contrat dure quatre semaines, puis il faut la reconquérir. Il paie un peu chaque jour.
 */
(function () {
    'use strict';
    const L = (...a) => window.T(a), p = () => game.player, S = () => Sim.etat();
    const DELAI = 7, CONTRAT = 28, PAUSE = 4; // en jours
    const trouver = id => window.SPONSORS.find(x => x.id === id), rang = c => window.SPONSORS.indexOf(c);
    const actifs = () => (p().sponsors = p().sponsors || []);

    // Ce que la marque veut voir : du buzz, de l'activité, et un son ou un concert
    function preuves() {
        const q = S().prospect, c = q && trouver(q.id);
        if (!c) return [];
        const n = rang(c);
        return [
            ['🔥', L('Buzz', 'Buzz', 'Buzz', 'Buzz'), Math.floor(p().buzz), Math.min(70, 25 + n * 5), () => Guide.comment('buzz')],
            ['📣', L('Activités', 'Activities', 'Atividades', 'Aktivitäten'), (S().activites || 0) - q.act, 4 + Math.min(4, n), () => Guide.comment('fans')],
            n % 2 ? ['🎤', L('Concert', 'Concert', 'Show', 'Konzert'), game.stats.concertsDone - q.conc, 1, () => Guide.comment('concerts')]
                : ['💿', L('Nouveau son', 'New song', 'Nova música', 'Neuer Song'), p().inventory.released.length - q.sons, 1, () => Monde.guider('studio', 'enregistrer')]
        ];
    }
    const convaincu = () => { const l = preuves(); return l.length > 0 && l.every(x => x[2] >= x[3]); };
    const reste = () => S().prospect ? DELAI - (S().tours - S().prospect.j) : 0;

    // Chaque matin : contrats finis, marques lassées, nouvelle marque intéressée
    function matin() {
        const s = S(), t = s.tours;
        p().sponsors = actifs().filter(c => {
            if (c.fin === undefined) c.fin = t + CONTRAT; // contrats signés dans une ancienne partie
            if (t < c.fin) return true;
            addNews(`🤝 ${c.name} : ${L('contrat terminé', 'contract ended', 'contrato encerrado', 'Vertrag beendet')}`, 'info'); return false;
        });
        if (s.prospect) {
            if (!trouver(s.prospect.id)) s.prospect = null;
            else if (reste() <= 0) { addNews(`${trouver(s.prospect.id).name} ${L('a choisi un autre artiste', 'picked another artist', 'escolheu outro artista', 'hat sich anders entschieden')}`, 'danger'); s.prospect = null; s.marque = t; }
            return;
        }
        if (s.tuto !== 'fini' || (s.marque !== undefined && t - s.marque < PAUSE)) return;
        const refus = p().declinedContracts || [], libres = window.SPONSORS.filter(c => p().fans >= c.reqFans && !refus.includes(c.id) && !actifs().some(x => x.id === c.id));
        const c = libres.pop();
        if (!c) return;
        s.prospect = { id: c.id, j: t, act: s.activites || 0, conc: game.stats.concertsDone, sons: p().inventory.released.length };
        addNews(`👀 ${c.name} ${L("s'intéresse à toi", 'is interested in you', 'está de olho em você', 'interessiert sich für dich')}`, 'success');
        showEventModal(L('Sponsor potentiel', 'Potential sponsor', 'Possível patrocinador', 'Möglicher Sponsor'), `${c.name} ${L('t’observe pendant 7 jours. Montre ce que tu vaux !', 'is watching you for 7 days. Show what you can do!', 'vai te observar por 7 dias. Mostre seu valor!', 'beobachtet dich 7 Tage. Zeig, was du kannst!')}`,
            [{ val: `💰 ${enMonnaie(jour(c))} / ${L('jour', 'day', 'dia', 'Tag')}` }], 'star');
    }
    function signer() {
        const c = trouver(S().prospect.id);
        Monde.fermer();
        S().prospect = null; S().marque = S().tours;
        offerContract(Object.assign({}, c, { fin: S().tours + CONTRAT }), 'sponsor');
    }

    function fiche() {
        const q = S().prospect, l = [];
        if (q && trouver(q.id)) {
            preuves().forEach(([ic, nom, v, but, fn]) => l.push({ ic, nom, jauge: v / but * 100, on: v >= but, v: v >= but ? '✓' : `${Math.max(0, v)}/${but}`, fn: v >= but ? null : fn }));
            l.push({ ic: '✍️', nom: L('Signer', 'Sign', 'Assinar', 'Unterschreiben'), on: convaincu(), v: convaincu() ? L('Bravo !', 'Well done!', 'Parabéns!', 'Super!') : `${reste()} ${L('j', 'd', 'd', 'T.')}`, off: !convaincu(), fn: signer });
        }
        actifs().forEach(c => l.push({ ic: '🤝', nom: c.name, note: `${nbCourt(jour(c))} ${symbole()} / ${L('jour', 'day', 'dia', 'Tag')}`, on: true, v: `${Math.max(0, (c.fin || 0) - S().tours)} ${L('j', 'd', 'd', 'T.')}`, fn: () => {} }));
        const suivant = window.SPONSORS.find(c => c.reqFans > p().fans);
        if (suivant) l.push({ ic: '🔒', nom: suivant.name, note: `⭐ ${nbCourt(p().fans)}/${nbCourt(suivant.reqFans)}`, jauge: p().fans / suivant.reqFans * 100, v: '👆', fn: () => Guide.comment('fans') });
        Monde.feuille('🤝', q ? trouver(q.id).name : 'Sponsors', l, `<p class="aide">${q ? L('Convaincs la marque avant la fin du délai.', 'Convince the brand before time runs out.', 'Convença a marca antes do prazo.', 'Überzeuge die Marke rechtzeitig.') : L('Les marques te remarquent quand tu gagnes des fans.', 'Brands notice you as you gain fans.', 'As marcas te notam quando você ganha fãs.', 'Marken werden mit mehr Fans aufmerksam.')} ${L('Elle te paie chaque jour.', 'It pays you every day.', 'Ela paga todo dia.', 'Sie zahlt jeden Tag.')}</p>`);
    }
    const jour = c => Math.round(c.weekly / 7), parJour = () => actifs().reduce((a, c) => a + jour(c), 0);
    window.Sponsors = { matin, fiche, convaincu, reste, jour, parJour, preuves, signer };
})();
