/**
 * TES PERSONNAGES 3D — à compléter
 *
 * 1. Mets tes fichiers .glb dans  assets/personnages/
 * 2. Enlève les // devant la ligne du profil : ton personnage remplace aussitôt le provisoire.
 *
 * Plusieurs tenues pour un même profil ? Mets une liste :  'melodie': ['assets/personnages/melodie-1.glb', 'assets/personnages/melodie-2.glb'],
 * Elles apparaissent toutes seules dans la garde-robe du jeu.
 *
 * Avec un squelette (os Head, LeftArm, RightHand… comme Mixamo), ton personnage mange, danse, chante et porte ses accessoires.
 *
 * Le jeu s'occupe du reste : taille (1,75 m), position, ombre.
 * Animations reconnues par leur nom : « idle » (au repos), « walk » (marche), « wave » (salut), « talk » (parler), « dance » (danse).
 * Pour tester sur ton ordinateur, ouvre le jeu avec  Lancer-le-jeu.cmd  :
 * un navigateur refuse de lire un .glb quand on ouvre index.html par un double-clic.
 */
window.PERSONNAGES_3D = {
    // Filles
    // 'boss-lady': 'assets/personnages/boss-lady.glb',   // La Battante
    // 'melodie':   'assets/personnages/melodie.glb',     // La Voix d'or
    // 'etoile':    'assets/personnages/etoile.glb',      // La Danseuse
    // Garçons
    // 'prodige':   'assets/personnages/prodige.glb',     // Le Prodige
    // 'seducteur': 'assets/personnages/seducteur.glb',   // Le Charmeur
    // 'nouchi':    'assets/personnages/nouchi.glb',      // Le Showman
};

// Doublures en attendant les tiens : un habitant du jeu, habillé à la couleur du profil
window.PROVISOIRES = {
    'boss-lady': { m: 'femme1', peau: '#6B4428', chev: '#120C0A', haut: '#E23B2E', h: 1.7 },
    'melodie': { m: 'femme2', peau: '#5C3A21', chev: '#1C1310', haut: '#FFB81C', h: 1.68 },
    'etoile': { m: 'femme3', peau: '#4A2C1A', chev: '#120C0A', haut: '#8A5BD6', h: 1.68 },
    'prodige': { m: 'homme2', peau: '#6B4428', chev: '#120C0A', haut: '#1767B3', h: 1.76 },
    'seducteur': { m: 'homme3', peau: '#8A5A36', chev: '#120C0A', haut: '#8C1F2E', h: 1.8 },
    'nouchi': { m: 'homme1', peau: '#4A2C1A', chev: '#120C0A', haut: '#F77F00', h: 1.78 }
};
// Visage de départ d'un profil : il suit le teint du pays. Le joueur le change ensuite comme il veut.
window.visageDepart = id => {
    const i = Object.keys(window.PROVISOIRES).indexOf(id), f = ['boss-lady', 'melodie', 'etoile'].includes(id);
    return Object.assign(window.Visage.auHasard(f ? 'f' : 'm', i * 3 + 2), { peau: window.Visage.teintPays(i), bouche: i % 2 ? 'sourire' : 'rire', yeux: f ? 'cils' : 'amande', cheveux: ['puffs', 'long', 'tresses', 'court', 'rase', 'plat'][i], barbe: ['aucune', 'aucune', 'aucune', 'aucune', 'courte', 'bouc'][i] });
};
// Ce que porte le joueur : son visage, sa tenue, sa couleur, ses accessoires (choisis dans la garde-robe)
window.specJoueur = (id, provisoire) => {
    const s = game.sim || {}, porte = s.porte || [], a = [].concat(window.PERSONNAGES_3D[id] || []);
    if (!provisoire && a.length) return { url: a[s.tenueNo || 0] || a[0], h: 1.75, porte };
    const visage = s.visage || window.visageDepart(id);
    return Object.assign({}, window.PROVISOIRES[id] || window.PROVISOIRES.nouchi, s.tenue, { peau: visage.peau, chev: visage.chev, visage, porte });
};