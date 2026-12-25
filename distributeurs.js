/**
 * STARLIFE — Distributeurs
 * On enregistre jusqu’à deux sons par jour, mais c’est le distributeur qui les met en ligne.
 * Plus il est cher, plus il sort de sons par semaine. L'abonnement se paie tous les sept jours.
 * Noms fictifs. prix : en francs CFA par semaine, converti pour chaque pays.
 */
window.REGLAGES_DISTRIBUTEURS = [
    { ic: '🛵', nom: ['Taxi-Musique', 'Scooter Sound', 'Moto Som', 'Roller Sound'], prix: 0, sons: 5 },
    { ic: '🚐', nom: ['Onde Libre', 'Free Wave', 'Onda Livre', 'Freie Welle'], prix: 40000, sons: 7 },
    { ic: '🚚', nom: ['Grand Tempo', 'Big Tempo', 'Grande Tempo', 'Großes Tempo'], prix: 400000, sons: 9 },
    { ic: '🚄', nom: ['Mégason', 'Megasound', 'Megassom', 'Megasound'], prix: 5000000, sons: 12 },
    { ic: '🚀', nom: ['Planète Hits', 'Planet Hits', 'Planeta Hits', 'Planet Hits'], prix: 80000000, sons: 21 }
];

(function () {
    'use strict';
    const L = (...a) => window.T(a), D = window.REGLAGES_DISTRIBUTEURS, p = () => game.player, S = () => Sim.etat();
    const moi = () => S().distrib = S().distrib || { i: 0, n: 0 }; // n : sons sortis cette semaine
    const actuel = () => D[moi().i], reste = () => Math.max(0, actuel().sons - moi().n);
    const jours = () => 7 - (game.world.week - 1) % 7; // avant la prochaine semaine
    const cout = d => convertPrice(d.prix);

    // Nouvelle semaine : le compteur repart et l'abonnement est payé. Sans argent, on revient au gratuit.
    function semaine() {
        const m = moi(), d = actuel(); m.n = 0;
        if (!d.prix) return;
        if (p().cash >= cout(d)) { p().cash -= cout(d); addNews(`${d.ic} ${L(...d.nom)} : −${enMonnaie(cout(d))}`, 'info'); }
        else { m.i = 0; addNews(L('Abonnement impayé : retour au distributeur gratuit.', 'Unpaid plan: back to the free distributor.', 'Plano não pago: volta ao grátis.', 'Abo nicht bezahlt: zurück zum Gratis-Vertrieb.'), 'danger'); }
    }
    function choisir() {
        const m = moi();
        Monde.feuille(actuel().ic, L('Distributeur', 'Distributor', 'Distribuidora', 'Vertrieb'), Monet.sortie(() => { m.n = Math.min(m.n, actuel().sons) - 1; updateUI(); sauver(); choisir(); }).concat(D.map((d, i) => {
            const on = i === m.i, c = cout(d);
            return { ic: d.ic, nom: L(...d.nom), note: `💿 ${d.sons} / ${L('semaine', 'week', 'semana', 'Woche')}`, on, off: !on && p().cash < c, aide: () => Guide.manque('argent', c),
                v: on ? '✓' : c ? `${nbCourt(c)} ${symbole()}` : L('Gratuit', 'Free', 'Grátis', 'Gratis'),
                fn: () => { if (on) return; p().cash -= c; m.i = i; notify(`${d.ic} 💿 ${reste()}`, 'success'); updateUI(); sauver(); choisir(); } };
        })), `<p class="aide">${reste()
            ? L(`Encore ${reste()} sorties cette semaine.`, `${reste()} releases left this week.`, `Ainda ${reste()} lançamentos esta semana.`, `Noch ${reste()} Songs diese Woche.`)
            : L(`Plus de sortie avant ${jours()} j. Un distributeur plus cher en sort plus.`, `No releases for ${jours()} d. A pricier distributor puts out more.`, `Sem lançamentos por ${jours()} d. Uma distribuidora mais cara lança mais.`, `Erst in ${jours()} T. wieder. Ein teurerer Vertrieb bringt mehr raus.`)} ${L('L’abonnement se paie chaque semaine.', 'The plan is paid weekly.', 'O plano é pago por semana.', 'Das Abo zahlst du pro Woche.')}</p>`);
    }
    window.Distrib = { actuel, reste, jours, semaine, choisir, sorti: () => { moi().n++; }, tuile: () => ({ ic: actuel().ic, nom: L(...actuel().nom), note: L('Distributeur', 'Distributor', 'Distribuidora', 'Vertrieb'), jauge: moi().n / actuel().sons * 100, v: `💿 ${Math.min(moi().n, actuel().sons)}/${actuel().sons}`, fn: choisir }) };
})();
