/**
 * STARLIFE — Les régions du monde
 * Pour chacun des 212 pays : sa région, ses coiffures, et ses artistes (96 par pays, plus de 20 000 en tout, tous inventés).
 * Chargé juste après paysdumonde.js. Les tenues, elles, sont dans modes.js.
 */
(function () {
    'use strict';
    const P = window.PaysDuMonde;
    // Les treize pays de départ, rangés dans les mêmes régions que les autres
    const BASE = { ci: 'golfe', ng: 'golfe', fr: 'france2', us: 'anglo', uk: 'irlande', de: 'alpes', br: 'bresil', jp: 'japon', kr: 'coree2', cn: 'chine2', in: 'inde', th: 'mekong', id: 'malais' }, DE = {};
    P.LIGNES.forEach(l => { DE[l[0].toLowerCase()] = l[1]; });
    const region = id => BASE[id] || DE[id] || 'golfe';
    const OCEANIE = ['au', 'nz'], continent = id => { const r = region(id); return r === 'pacifique' || OCEANIE.includes(id) ? 'oc' : r === 'bresil' ? 'am' : ['japon', 'inde'].includes(r) ? 'as' : P.REGIONS[r][0]; };

    // ───────── PRÉNOMS : en plus de ceux de paysdumonde.js ─────────
    const NOMS = {
        sahel: ['Kadiatou,Rokia,Ramata,Assétou,Coumba,Oumou,Djeneba,Salimata', 'Boubacar,Seydou,Cheikh,Modibo,Mamadou,Abdoulaye,Idrissa,Demba'], golfe: ['Adjoua,Abena,Efua,Akua,Folake,Yewande,Sika,Enyonam', 'Kwabena,Kojo,Kossi,Koffi,Femi,Segun,Yaw,Edem'],
        lusoaf: ['Dulce,Edna,Ivete,Celeste,Neusa,Zuleica,Lurdes,Nilza', 'Adilson,Nélson,Zeca,Gilson,Mauro,Helder,Osvaldo,Valdemar'], centre: ['Clarisse,Chantal,Solange,Bijou,Estelle,Rosine,Blandine,Ornella', 'Fabrice,Serge,Rodrigue,Landry,Trésor,Héritier,Arsène,Cédric'],
        est: ['Achieng,Njeri,Subira,Rehema,Nakato,Furaha,Zawadi,Makena', 'Kamau,Okello,Mosi,Jabari,Musa,Kato,Hamisi,Kiprono'], corne: ['Tigist,Almaz,Meron,Hodan,Ifrah,Senait,Makda,Saba', 'Bereket,Tesfaye,Abebe,Farah,Yusuf,Haile,Kidane,Guled'],
        sud: ['Nomsa,Zanele,Precious,Tsitsi,Mpho,Ayanda,Nandi,Boitumelo', 'Mandla,Farai,Kabelo,Bongani,Lwazi,Themba,Mulenga,Tatenda'], ocean: ['Noro,Lalaina,Marie-Lou,Faïza,Mahery,Sandrine,Hanta,Zoé', 'Hery,Tojo,Ibrahim,Jean-Noël,Fidy,Solo,Mathieu,Nassim'],
        maghreb: ['Lina,Meriem,Houda,Sanaa,Ghita,Amel,Rym,Wafa', 'Walid,Anis,Bilel,Hicham,Zakaria,Reda,Sofiane,Nassim'], orient: ['Hala,Dina,Jana,Mariam,Reem,Farida,Lulwa,Maha', 'Tarek,Fahad,Khaled,Sami,Hassan,Majed,Rami,Bassem'],
        israel: ['Shira,Yarden,Liora,Michal,Adi,Hila,Roni,Talia', 'Eitan,Amit,Yonatan,Lior,Nadav,Gil,Ari,Tomer'], turquie: ['Defne,Ece,Melis,Selin,Günel,Nigar,Aysel,Deniz', 'Ozan,Baris,Murat,Elvin,Rauf,Kaan,Arda,Orhan'],
        steppe: ['Zarina,Gulnara,Malika,Aizada,Nilufar,Kamila,Aynur,Sholpan', 'Bekzat,Jasur,Daniyar,Farrukh,Azamat,Sherzod,Maksat,Batyr'], perse: ['Roya,Mina,Golnar,Taraneh,Freshta,Zahra,Setareh,Pari', 'Kian,Babak,Siavash,Arash,Jawad,Kaveh,Behnam,Sina'],
        iberie: ['Noa,Paula,Inés,Triana,Rocío,Laia,Carla,Vera', 'Adrián,Iker,Diego,Jordi,Rafael,Nacho,Mario,Sergi'], portugal: ['Mariana,Carolina,Joana,Francisca,Rita,Marta,Lara,Teresa', 'Afonso,João,Martim,Miguel,Tiago,Vasco,Henrique,Nuno'],
        italie: ['Aurora,Alice,Greta,Elisa,Bianca,Ginevra,Serena,Noemi', 'Leonardo,Riccardo,Tommaso,Filippo,Simone,Pietro,Nicolò,Enzo'], egee: ['Ioanna,Despina,Zoe,Danae,Irini,Christina,Thalia,Myrto', 'Kostas,Dimitris,Stavros,Petros,Alexis,Panos,Leonidas,Marios'],
        benelux: ['Sanne,Fleur,Noor,Elise,Femke,Zoë,Charlotte,Amina', 'Sem,Thijs,Bram,Jules,Mats,Ayoub,Arthur,Ruben'], alpes: ['Mia,Hannah,Marie,Johanna,Greta,Lina,Ida,Clara', 'Paul,Maximilian,Moritz,Emil,Anton,Ben,Elias,Matteo'],
        france2: ['Jade,Louise,Alice,Chloé,Lou,Romane,Sarah,Zoé', 'Gabriel,Jules,Raphaël,Adam,Ethan,Nathan,Tom,Mathis'], irlande: ['Fiona,Isla,Orla,Megan,Eilidh,Rhiannon,Maisie,Freya', 'Callum,Rory,Declan,Owen,Dylan,Angus,Harvey,Eoin'],
        nord: ['Maja,Linnea,Signe,Aino,Solveig,Birta,Tuva,Paninnguaq', 'Sven,Leif,Mikko,Aksel,Jón,Nils,Eetu,Malik'], slave: ['Olga,Zofia,Tereza,Jelena,Oksana,Petra,Kateryna,Vesna', 'Dmytro,Pavel,Marko,Tomasz,Luka,Alexei,Boris,Jakub'],
        balkan: ['Ana,Andreea,Dora,Zsófia,Besa,Ilinca,Reka,Drita', 'Mihai,Radu,Balázs,Gergő,Ilir,Vlad,Dritan,Bence'], caucase: ['Tamar,Salome,Gayane,Nare,Keti,Anahit,Natia,Sona', 'Davit,Irakli,Hayk,Armen,Luka,Zurab,Gevorg,Sandro'],
        balte: ['Greta,Elina,Maarja,Rasa,Ilze,Kadri,Egle,Liga', 'Jonas,Andris,Rasmus,Lukas,Martins,Tanel,Mantas,Juris'], anglo: ['Ava,Harper,Madison,Zoe,Grace,Maya,Brooklyn,Aria', 'Ethan,Mason,Logan,Tyler,Marcus,Lachlan,Jayden,Wyatt'],
        latino: ['Isabella,Ximena,Daniela,Renata,Paola,Catalina,Marisol,Yolanda', 'Alejandro,Javier,Emilio,Joaquín,Camilo,Facundo,Rodrigo,Ramón'], bresil: ['Larissa,Thaís,Iara,Jussara,Raíssa,Yasmin,Helena,Mayara', 'Thiago,Wesley,Davi,Kauã,Enzo,Murilo,Jorge,Renan'],
        caraibe: ['Tanisha,Alicia,Kezia,Simone,Tamika,Renée,Jada,Candace', 'Dwayne,Kareem,Jermaine,Delroy,Shaquille,Tyrone,Kyle,Nigel'], antilles: ['Marie-Ange,Laurie,Widline,Kétia,Maëva,Nadège,Lovely,Sherline', 'Kevens,Teddy,Loïc,Wendy-Jo,Steeve,Rudy,Mackenson,Yohan'],
        indus: ['Hira,Maryam,Tahmina,Rukhsana,Farzana,Aisha,Mehreen,Shirin', 'Usman,Fahim,Tanvir,Salman,Arif,Zeeshan,Kamran,Asif'], inde: ['Kavya,Ishita,Lakshmi,Riya,Sneha,Pooja,Tara,Nandini', 'Vikram,Aditya,Rahul,Harsh,Karthik,Manish,Ishaan,Gurpreet'],
        himalaya: ['Pema,Asmita,Sunita,Tharushi,Karma,Ruwani,Manisha,Dolma', 'Suman,Kasun,Dorji,Prakash,Lakshan,Ugyen,Roshan,Sanjay'], vietnam: ['Lan,Hoa,Ngoc,Trang,Phuong,Yen,Chi,Hanh', 'Duc,Hung,Khoa,Quang,Phuc,Bao,Hieu,Son'],
        philippines: ['Bea,Kristine,Mayumi,Tala,Ligaya,Rica,Joy,Hazel', 'Jun-jun,Renz,Carlo,Bayani,Jomar,Dante,Emman,Rico'], malais: ['Siti,Dewi,Ratna,Wulan,Hui Min,Kartika,Intan,Lestari', 'Faiz,Bayu,Adi,Joko,Zul,Hendra,Jia Hao,Ketut'],
        mekong: ['Bopha,Kanya,Phailin,Thiri,Malee,Sreymom,Noy,Ratana', 'Somchai,Bora,Kyaw,Anan,Prasert,Zaw,Khamphet,Rithy'], chine2: ['Xia,Jing,Hui,Yan,Fang,Ling,Qing,Rou', 'Bo,Feng,Lei,Ming,Peng,Yi,Zhen,Kai'],
        mongolie: ['Khulan,Bolor,Tuya,Naran,Enkhtuya,Solongo,Tsetseg,Zaya', 'Erdene,Munkh,Batu,Dorj,Tuvshin,Otgon,Sukh,Gantulga'], coree2: ['Bo-ra,Chae-won,Mi-rae,So-dam,Ye-rin,Da-hye,Ga-eul,Na-ri', 'Tae-yang,Woo-bin,Ji-hoon,Seung-ho,Dong-su,Kang-min,Haneul,Baram'],
        japon: ['Mio,Rin,Akari,Honoka,Emi,Kotone,Nana,Chiyo', 'Riku,Daiki,Takumi,Shun,Kenji,Tsubasa,Naoki,Hayato'], pacifique: ['Lani,Mele,Losa,Vaiana,Mereana,Teuila,Kalena,Ana', 'Keoni,Tevita,Mose,Lagi,Teiva,Ratu,Pita,Kimo']
    };
    // Noms de scène : des mots qu'on comprend partout
    const MOTS = 'Nova,Confetti,Melody,Comet,Mango,Papaya,Turbo,Pixel,Tempo,Cosmo,Jupiter,Zigzag,Velvet,Sunset,Echo,Mistral,Safari,Bamba,Koko,Disco,Domino,Zenith,Limbo,Tango,Magma,Bongo,Marimba,Kazoo,Banjo,Ukulele,Sonata,Lumen,Prisma,Radio,Stereo,Bolero,Galaxy,Meteor,Orbit,Saturn,Neptune,Cactus,Vanilla,Caramel,Lotus,Coral,Lagoon,Monsoon,Sirocco,Boomerang,Karaoke,Fiesta,Piccolo,Allegro,Presto,Vibrato,Falsetto,Crescendo,Groove,Chorus,Cymbal,Cadenza,Tambour,Kalimba,Maracas,Flamingo,Toucan,Pamplemousse,Ananas,Parasol,Trampoline,Bubblegum'.split(',');

    // ───────── LES ARTISTES ─────────
    const N = 96, graine = s => { let n = 2166136261; for (let i = 0; i < s.length; i++) n = Math.imul(n ^ s.charCodeAt(i), 16777619) >>> 0; return n; };
    const prenoms = r => { const x = P.REGIONS[r] || (r === 'bresil' ? P.REGIONS.portugal : r === 'japon' ? P.REGIONS.coree2 : P.REGIONS.indus), propre = !!P.REGIONS[r]; return [0, 1].map(k => [...(propre ? x[4 + k].split(',') : []), ...NOMS[r][k].split(',')]); };
    // Un pays : léger tant qu'on ne l'ouvre pas ; ses textes et ses styles arrivent quand on les demande
    class Pays {
        constructor(id, ligne) { this.id = id; this.ligne = ligne; }
        get tout() { if (!this._t) { this._t = window.PAYS.find(x => x.id === this.id) || P.creer(this.ligne); if (this._t.regler && !window.PAYS.includes(this._t)) this._t.regler(Math.max(0, window.PAYS_TEXTES.langues.indexOf(window.LANG))); } return this._t; }
        get nom() { return this.tout.name; }
        get drapeau() { return this.ligne ? P.drapeau(this.ligne[0]) : this.tout.flag; }
    }
    class Artiste {
        constructor(n, k, P_, s) { this.q = 'r:' + n; this.n = n; this.k = k; this.P = P_; this.s = s; const g = graine(n); this.f0 = g % 90; this.f1 = (g >>> 8) % 60; this.gr = g; }
        get pays() { return this.P.tout; }
    }
    const SEXES = { ci: 'fmmfmf', fr: 'mfmfmm', us: 'fmffmf', uk: 'fmffmf', br: 'mfmffm', ng: 'mfmfmf', de: 'fmfmff', jp: 'ffmffm', kr: 'fmmfmf', cn: 'ffmfmm', in: 'mfmmfm', th: 'fmffmm', id: 'fmfmfm' };
    const PAYS = [...window.PAYS.filter(x => !x.monde).map(x => new Pays(x.id)), ...P.LIGNES.map(l => new Pays(l[0].toLowerCase(), l))], PAR = {}, DU = {}, LISTE = [];
    function remplir() {
        // Le pays de la partie d'abord : ses six rivaux gardent leur nom
        const ici = localStorage.getItem('buzzkingSim_pays'), pris = PAR, G = {};
        [...PAYS].sort((a, b) => (b.id === ici) - (a.id === ici)).forEach(c => {
            const r = region(c.id), [F, M] = G[r] = G[r] || prenoms(r), l = DU[c.id] = [], s0 = graine('pays' + c.id), sx = SEXES[c.id] || 'fmfmfm';
            const ajoute = (n, s) => { if (pris['r:' + n]) return false; const a = new Artiste(n, l.length, c, s); pris[a.q] = a; l.push(a); LISTE.push(a); return true; };
            (c.ligne ? P.rivaux(c.ligne) : window.PAYS.find(x => x.id === c.id).rivaux).forEach((n, k) => { const p = n.split(' ').slice(0, -1).join(' '); for (let j = 0; !ajoute(j ? `${p} ${MOTS[(s0 + k * 7 + j) % MOTS.length]}` : n, sx[k]) && j < 60; j++); });
            for (let i = 0; l.length < N && i < 4000; i++) {
                const g = Math.imul(s0 + i * 2654435 | 0, 1597334677) >>> 0, f = (g >>> 3) % 2, L = f ? F : M, p = L[(g >>> 5) % L.length], w = MOTS[(g >>> 11) % MOTS.length], t = (g >>> 19) % 12, q = (f ? M : F)[(g >>> 23) % M.length];
                ajoute(t === 0 ? `DJ ${p}` : t === 1 ? `MC ${p} ${w}` : t === 2 ? `${w} ${p}` : t === 3 ? `${p} & ${q}` : t === 4 ? `${w} Trio` : `${p} ${w}`, f ? 'f' : 'm');
            }
        });
    }
    remplir();

    // ───────── COIFFURES : celles qu'on croise dans chaque région (femmes, hommes) ─────────
    const AF_F = ['tresses', 'puffs', 'afro', 'nattes', 'bantu', 'perles', 'couronnetresse', 'afropuff'], AF_M = ['rase', 'degrade', 'court', 'nattes', 'locks', 'plat'], EU_F = ['long', 'carre', 'queue', 'ondule', 'frange', 'chignon', 'couronnetresse'], EU_M = ['court', 'meche', 'degrade', 'boucles', 'mulet'];
    const AS_F = ['long', 'frange', 'epingle', 'macarons', 'carre', 'queue'], AS_M = ['meche', 'court', 'degrade', 'mulet'], LA_F = ['ondule', 'long', 'deuxtresses', 'boucles', 'queuebasse'], LA_M = ['court', 'degrade', 'meche', 'boucles'];
    const COIFFES = {
        sahel: [['foulard', 'tresses', 'perles', 'nattes', 'gele', 'voile'], ['rase', 'cheche', 'court', 'degrade', 'locks']], golfe: [['gele', ...AF_F], AF_M], lusoaf: [['foulard', ...AF_F], AF_M], centre: [AF_F, AF_M], est: [['nattes', 'perles', 'rase', 'foulard', ...AF_F], ['rase', 'court', 'nattes', 'locks']],
        corne: [['nattes', 'boucles', 'afro', 'voile', 'queuebasse'], ['afro', 'boucles', 'court', 'turban']], sud: [['bantu', 'gele', ...AF_F], AF_M], ocean: [['couronnetresse', 'macarons', 'ondule', 'tresses', 'chignonbas', 'foulard'], ['court', 'boucles', 'degrade', 'rase']],
        maghreb: [['ondule', 'voile', 'long', 'boucles', 'queuebasse', 'fichu'], ['court', 'degrade', 'boucles', 'cheche']], orient: [['voile', 'long', 'ondule', 'voile', 'chignonbas'], ['keffieh', 'court', 'degrade', 'meche']], israel: [['boucles', 'ondule', 'long', 'queue'], ['court', 'boucles', 'degrade']],
        turquie: [['ondule', 'long', 'voile', 'queue', 'frange'], ['court', 'degrade', 'meche']], steppe: [['deuxtresses', 'long', 'fichu', 'chignonbas'], ['court', 'degrade', 'meche']], perse: [['fichu', 'ondule', 'voile', 'long'], ['court', 'meche', 'turban', 'boucles']],
        iberie: [['chignonbas', 'ondule', 'long', 'queue'], EU_M], portugal: [['ondule', 'fichu', 'chignonbas', 'carre'], EU_M], italie: [['ondule', 'chignonbas', 'long', 'carre'], EU_M], egee: [['ondule', 'couronnetresse', 'long', 'boucles'], ['boucles', 'court', 'degrade']],
        benelux: [EU_F, EU_M], alpes: [['couronnetresse', 'deuxtresses', ...EU_F], EU_M], france2: [['carre', 'frange', ...EU_F, 'afro', 'tresses'], EU_M], irlande: [['ondule', 'boucles', ...EU_F], EU_M], nord: [['couronnetresse', 'deuxtresses', 'long', 'frange', 'carre'], ['mulet', 'meche', 'court', 'degrade']],
        slave: [['couronnetresse', 'fichu', 'long', 'queue', 'frange'], EU_M], balkan: [['deuxtresses', 'fichu', 'ondule', 'long'], EU_M], caucase: [['deuxtresses', 'ondule', 'long', 'chignonbas'], ['court', 'boucles', 'degrade']], balte: [['couronnetresse', 'long', 'deuxtresses', 'frange'], EU_M],
        anglo: [['ondule', 'afropuff', 'tresses', 'nattes', ...EU_F], ['degrade', 'mulet', 'locks', ...EU_M]], latino: [LA_F, LA_M], bresil: [['boucles', 'afro', 'ondule', 'tresses', 'afropuff', 'long'], ['degrade', 'boucles', 'court', 'locks']],
        caraibe: [['locks', ...AF_F], ['locks', ...AF_M]], antilles: [['foulard', 'gele', ...AF_F], AF_M], indus: [['fichu', 'long', 'queuebasse', 'ondule'], ['court', 'meche', 'turban']], inde: [['chignonbas', 'queuebasse', 'long', 'ondule'], ['court', 'meche', 'turban', 'degrade']], himalaya: [['deuxtresses', 'long', 'chignonbas', 'queuebasse'], ['court', 'meche', 'degrade']],
        vietnam: [['long', 'queuebasse', 'frange', 'epingle'], AS_M], philippines: [['ondule', 'long', 'chignonbas', 'frange'], AS_M], malais: [['voile', 'chignonbas', 'long', 'ondule', 'voile'], AS_M], mekong: [['epingle', 'chignonbas', 'long', 'queue'], AS_M], chine2: [['macarons', ...AS_F], AS_M],
        mongolie: [['deuxtresses', 'long', 'queue'], ['court', 'queuebasse', 'meche']], coree2: [['frange', 'queuebasse', ...AS_F], AS_M], japon: [['epingle', 'frange', ...AS_F], AS_M], pacifique: [['ondule', 'long', 'boucles', 'afro', 'afropuff'], ['queuebasse', 'boucles', 'court', 'afro']]
    };
    const coiffes = (id, s) => COIFFES[region(id)][s === 'f' ? 0 : 1];
    window.Regions = { DU, region, continent, coiffes, COIFFES, PAYS, LISTE, PAR, de: id => DU[id] || [], pays: id => PAYS.find(x => x.id === id), CONTINENTS: [['af', '🌍'], ['am', '🌎'], ['as', '🌏'], ['eu', '🏰'], ['oc', '🏝️']] };
})();
