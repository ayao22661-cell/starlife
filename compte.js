/**
 * STARLIFE — Mon compte (facultatif) : la même partie sur tous ses appareils.
 * Sans compte, rien ne change : la partie reste sur l'appareil et le jeu marche hors ligne.
 * Ni e-mail ni mot de passe : un code de connexion. Un nouvel appareil donne le code, puis un appareil déjà connecté l'autorise.
 * Les photos (visage, dessins) restent aussi sur l'appareil.
 */
(function () {
    'use strict';
    const R = { minutes: 2, retour: 60, attente: 4500, guet: 5 };
    const L = (...a) => window.T(a), A = !!window.AndroidBridge, CLE = 'starlife_compte', PRE = 'buzzkingSim_';
    const lire = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
    let st = lire(CLE), occupe = false, dernier = 0, fige = false, porte = []; // porte : les appareils qui demandent à entrer
    const garder = () => st ? localStorage.setItem(CLE, JSON.stringify(st)) : localStorage.removeItem(CLE);
    const url = () => window.EnLigne && EnLigne.serveur(), actif = () => !!(st && st.j), dispo = () => !!(url() && window.crypto && crypto.subtle && window.CompressionStream && window.DecompressionStream);

    // ───────── EMPREINTES ─────────
    const oct = t => new TextEncoder().encode(t), hexa = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
    const LETTRES = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', tirer = () => [...crypto.getRandomValues(new Uint8Array(12))].map(x => LETTRES[x % 32]).join(''), joli = k => k.match(/.{4}/g).join('-');
    const empreinte = async k => hexa(await crypto.subtle.digest('SHA-256', oct('starlife.code.1|' + k)));
    const somme = t => { let a = 5381, b = 52711; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = a * 33 ^ c; b = b * 31 ^ c; } return (a >>> 0).toString(36) + (b >>> 0).toString(36) + t.length.toString(36); };

    async function demander(b, vite) {
        const c = new AbortController(), z = setTimeout(() => c.abort(), vite || 20000), corps = JSON.stringify(b);
        try { const r = await fetch(url(), { method: 'POST', body: corps, signal: c.signal, keepalive: !!document.hidden && corps.length < 6e4 }), x = await r.json(); if (x.non === 'session' && st) { st.j = ''; garder(); } if (Array.isArray(x.porte)) porte = x.porte; return x; }
        catch (e) { return { non: 'reseau' }; } finally { clearTimeout(z); }
    }

    // ───────── LE PAQUET : toutes les parties, sans les photos ─────────
    const image = v => typeof v === 'string' && v.startsWith('data:image');
    const sansPhoto = t => JSON.stringify(JSON.parse(t), (k, v) => image(v) ? null : v);
    const pays = () => Object.keys(localStorage).filter(k => /^buzzkingSim_[a-z]{2}$/.test(k)).map(k => k.slice(PRE.length));
    function parties() { const o = {}; pays().forEach(c => { try { const t = sansPhoto(localStorage.getItem(PRE + c)); if (JSON.parse(t).sim) o[c] = t; } catch (e) { /* illisible : on n'envoie pas */ } }); return o; }
    const base = o => Object.fromEntries(Object.entries(o).map(([c, t]) => [c, somme(t)]));
    // Ce qui compte vraiment : l'heure ou l'énergie qui bougent toutes seules ne sont pas une avancée
    const trait = t => { try { const g = JSON.parse(t), p = g.player, s = g.sim; return somme(JSON.stringify([p.name, p.fans, Math.floor(p.cash), p.level, p.perkPoints, s.tours, s.pieces, s.etape, s.objets, s.visage, s.profil, s.talents, s.faits])); } catch (e) { return ''; } }, traits = o => Object.fromEntries(Object.entries(o).map(([c, t]) => [c, trait(t)]));
    const flux = async (b, f) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(f)).arrayBuffer());
    async function plier(o) { const b = await flux(oct(JSON.stringify(o)), new CompressionStream('gzip')); let t = ''; for (let i = 0; i < b.length; i += 8192) t += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(t); }
    async function deplier(d) { return JSON.parse(new TextDecoder().decode(await flux(Uint8Array.from(atob(d), c => c.charCodeAt(0)), new DecompressionStream('gzip')))); }
    // Les achats viennent de Google Play : seul Android les écrit, le navigateur les montre
    const paquet = p => ({ f: 1, p, pays: localStorage.getItem('buzzkingSim_pays'), moi: lire('starlife_moi'), droits: A ? lire('starlife_droits') || {} : st.droits || {} });
    // Une photo ne voyage pas : si elle est déjà sur cet appareil, on la remet à sa place
    function avecPhotos(t, avant) {
        if (!avant) return t; let n, v; try { n = JSON.parse(t); v = JSON.parse(avant); } catch (e) { return t; }
        const vus = {}, marche = (o, f) => { if (o && typeof o === 'object') { f(o); Object.values(o).forEach(x => marche(x, f)); } };
        const nom = o => o.cle || (o.t !== undefined ? 't' + o.t : ''); marche(v, o => { if (image(o.img) && nom(o)) vus[nom(o)] = o.img; });
        marche(n, o => { if (o.img === null && vus[nom(o)]) o.img = vus[nom(o)]; });
        const a = v.sim && v.sim.visage, b = n.sim && n.sim.visage; if (a && b && image(a.photo) && b.photo === null && a.peau === b.peau) b.photo = a.photo;
        return JSON.stringify(n);
    }

    // ───────── SYNCHRONISER ─────────
    const resume = t => { try { const g = JSON.parse(t); return `${g.player.name} · ⭐ ${nbCourt(g.player.fans)} · 💰 ${nbCourt(g.player.cash)} · 🪙 ${g.sim.pieces || 0} · 📅 ${L('jour', 'day', 'dia', 'Tag')} ${(g.sim.tours || 0) + 1}`; } catch (e) { return '?'; } };
    // Rend 'recharge' si la partie en ligne a remplacé celle-ci, 'ok', ou le nom du souci
    async function synchroniser(debut) {
        if (!actif() || !dispo() || occupe || fige) return 'occupe'; if (navigator.onLine === false) return 'reseau'; occupe = true; dernier = Date.now();
        try {
            if (!debut && window.ACTIVE_SAVE_KEY && game.sim) sauver();
            for (let essai = 0; essai < 3; essai++) {
                let ici = parties(), h = base(ici); const avant = st.h || {}, bouge = Object.keys({ ...h, ...avant }).some(c => h[c] !== avant[c]);
                // Rien de neuf ici : on demande juste s'il y a du neuf ailleurs
                if (!bouge || debut || essai || !st.v) {
                    const r = await demander({ compte: 'lit', j: st.j, v: st.v || 0 }, debut ? R.attente : 0); if (!r.ok) return r.non;
                    if (r.d) {
                        let loin; try { loin = await deplier(r.d); } catch (e) { return 'illisible'; } const la = {}; Object.entries(loin.p || {}).forEach(([c, t]) => { if (/^[a-z]{2}$/.test(c) && typeof t === 'string') la[c] = t; });
                        if (!debut && window.ACTIVE_SAVE_KEY && game.sim) sauver(); ici = parties(); h = base(ici);
                        const hl = base(la), fin = {}, duel = [];
                        // Pays par pays : ce qui n'a changé que d'un côté est repris tout seul, le reste se choisit
                        Object.keys({ ...ici, ...la }).forEach(c => { const mi = h[c] !== avant[c] && !(ici[c] && la[c] && avant[c] && trait(ici[c]) === (st.s || {})[c]), ml = hl[c] !== avant[c]; if (h[c] === hl[c] || !mi || (ici[c] && la[c] && trait(ici[c]) === trait(la[c]))) { if (la[c]) fin[c] = la[c]; } else if (!ml) { if (ici[c]) fin[c] = ici[c]; } else if (!ici[c]) fin[c] = la[c]; else if (!la[c]) fin[c] = ici[c]; else duel.push(c); });
                        if (duel.length) { const g = await choisir(duel, ici, la, r.t); if (!g) return 'plus tard'; duel.forEach(c => { fin[c] = (g === 'ici' ? ici : la)[c]; }); }
                        if (debut !== true && window.ACTIVE_SAVE_KEY && game.sim && duel.length === 0) ici = parties();
                        const change = Object.keys({ ...ici, ...fin }).some(c => ici[c] !== fin[c]), m0 = lire('starlife_moi'), autre = loin.moi && (!m0 || m0.id !== loin.moi.id), droits = JSON.stringify(loin.droits || {}), dr = !A && droits !== JSON.stringify(lire('starlife_droits') || {});
                        if (change || autre || dr) {
                            if (!poser(fin, loin, ici)) return 'place'; if (autre && m0) await oublier(m0);
                        }
                        st.v = r.v; st.h = base(la); st.s = traits(la); st.t = r.t; st.droits = loin.droits || {}; garder();
                        if (change || autre || dr) { fige = true; location.reload(); return 'recharge'; }
                        ici = fin; h = base(ici);
                    } else { st.v = r.v; if (!r.v) st.h = st.s = {}; }
                }
                if (!Object.keys(ici).length && !st.v) { garder(); return 'ok'; }
                if (!Object.keys({ ...h, ...st.h }).some(c => h[c] !== (st.h || {})[c]) && st.v) { st.t = Date.now(); garder(); return 'ok'; }
                const r = await demander({ compte: 'garde', j: st.j, v: st.v || 0, d: await plier(paquet(ici)) });
                if (r.ok) { st.v = r.v; st.h = h; st.s = traits(ici); st.t = Date.now(); garder(); return 'ok'; }
                if (r.non !== 'change') return r.non; // sinon : un autre appareil est passé juste avant, on relit
            }
            return 'reseau';
        } finally { occupe = false; }
    }
    // Écrit les parties d'un coup ; si la place manque, tout redevient comme avant
    function poser(fin, loin, ici) {
        const vieux = {}, met = (k, v) => { if (!(k in vieux)) vieux[k] = localStorage.getItem(k); if (v === null || v === undefined) localStorage.removeItem(k); else localStorage.setItem(k, v); };
        const cle = window.ACTIVE_SAVE_KEY; window.ACTIVE_SAVE_KEY = null;
        try {
            pays().forEach(c => { if (!fin[c] && ici[c]) met(PRE + c, null); });
            Object.entries(fin).forEach(([c, t]) => { if (t !== ici[c]) met(PRE + c, avecPhotos(t, localStorage.getItem(PRE + c))); });
            const p = localStorage.getItem('buzzkingSim_pays'); if (!p || !fin[p]) met('buzzkingSim_pays', fin[loin.pays] ? loin.pays : Object.keys(fin)[0]);
            if (loin.moi && /^[a-z2-9]{10}$/.test(loin.moi.id)) met('starlife_moi', JSON.stringify(loin.moi));
            if (!A) met('starlife_droits', JSON.stringify(loin.droits || {}));
            return true;
        } catch (e) { Object.entries(vieux).forEach(([k, v]) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (x) { /* déjà revenu */ } }); window.ACTIVE_SAVE_KEY = cle; return false; }
    }
    // Cet appareil avait sa propre fiche de joueur : elle s'efface, sinon on se verrait en double
    const oublier = m => demander({ v: 1, id: m.id, cle: m.cle, efface: 1 }, 3000);

    // ───────── L'ÉCRAN ─────────
    const bloc = document.createElement('div'); bloc.id = 'compte-ecran'; bloc.className = 'plein hidden'; bloc.innerHTML = '<div></div>'; document.getElementById('pays-ecran').after(bloc);
    const $ = q => bloc.querySelector(q), ouvert = () => !bloc.classList.contains('hidden'), montre = h => { connecte = false; bloc.classList.remove('hidden'); bloc.firstChild.innerHTML = h; bloc.scrollTop = 0; };
    let connecte = false, reponse = null; // un choix ou un code attend : le bouton retour ne le saute pas
    function fermer() { if (reponse) return; bloc.classList.add('hidden'); bloc.firstChild.innerHTML = ''; connecte = false; }
    const titre = (t = L('Mon compte', 'Account', 'Minha conta', 'Mein Konto')) => `<h2>☁️ ${t}</h2>`, aide = t => `<p class="aide">${t}</p>`, bouton = (t, f, c = '') => `<button type="button" class="btn large ${c}" onclick="Compte.${f}">${t}</button>`;
    const RETOUR = () => `↩️ ${L('Retour', 'Back', 'Voltar', 'Zurück')}`, POLITIQUE = () => `<a href="${A ? 'https://kwenistudio.vercel.app/confidentialite/starlife' : 'confidentialite.html'}">${L('Politique de confidentialité', 'Privacy policy', 'Política de privacidade', 'Datenschutzerklärung')}</a>`;
    const DIT = {
        faux: () => L('Ce code n’existe pas. Vérifie-le.', 'This code doesn’t exist. Check it.', 'Este código não existe. Confira.', 'Diesen Code gibt es nicht. Prüfe ihn.'), refuse: () => L('Ta demande a été refusée ou annulée.', 'Your request was declined or cancelled.', 'Seu pedido foi recusado ou cancelado.', 'Deine Anfrage wurde abgelehnt oder abgebrochen.'),
        doucement: () => L('Trop d’essais. Attends une minute.', 'Too many tries. Wait a minute.', 'Muitas tentativas. Espere um minuto.', 'Zu viele Versuche. Warte eine Minute.'),
        session: () => L('Reconnecte-toi pour continuer.', 'Sign in again to continue.', 'Entre de novo para continuar.', 'Melde dich wieder an, um weiterzumachen.'), partie: () => L('Ta partie est trop grosse pour être gardée en ligne.', 'Your game is too big to be kept online.', 'Seu jogo é grande demais para ser guardado online.', 'Dein Spiel ist zu groß, um online gespeichert zu werden.'),
        place: () => L('Plus de place sur cet appareil.', 'No space left on this device.', 'Sem espaço neste aparelho.', 'Kein Platz mehr auf diesem Gerät.')
    }, souci = n => (DIT[n] || (() => L('Pas de connexion. Réessaie plus tard.', 'No connection. Try again later.', 'Sem conexão. Tente mais tarde.', 'Keine Verbindung. Versuch es später.')))();
    const heure = d => new Date(d).toLocaleString(window.LANG, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }), sablier = () => montre(`${titre()}<p class="cp-gros">⏳</p>`), boite = k => `<p class="cp-code">${joli(k)}</p>`, copie = k => bouton(`📋 ${L('Copier', 'Copy', 'Copiar', 'Kopieren')}`, `copier('${joli(k)}',this)`, 'second');
    // Une vraie question avant ce qui ne se défait pas
    let suite = null; const confirmer = (t1, dedans, oui, fn) => { suite = fn; montre(`${titre(t1)}${dedans}${bouton(RETOUR(), 'ouvrir()', 'second')}${bouton(oui, 'suivre()')}`); };

    // Le compte s'ouvre : les pièces et objets de la démo du navigateur ne suivent pas, le reste oui
    async function entrer(k, j, neuf) {
        if (window.ACTIVE_SAVE_KEY && game.sim) sauver();
        st = { j, k, v: 0, h: {}, droits: {} }; garder();
        if (!A) { window.ACTIVE_SAVE_KEY = null; localStorage.removeItem('starlife_droits'); pays().forEach(c => { try { const g = JSON.parse(localStorage.getItem(PRE + c)); if (g.sim && g.sim.demoP) { g.sim.pieces = Math.max(0, g.sim.pieces - g.sim.demoP); delete g.sim.demoP; localStorage.setItem(PRE + c, JSON.stringify(g)); } } catch (x) { /* illisible */ } }); }
        if (neuf) await montrerCode(k);
        sablier(); const s = await synchroniser(true);
        if (s === 'recharge') return; if (s === 'ok') { fige = true; location.reload(); return; }
        ouvrir(souci(s)); if (!A) { fige = true; setTimeout(() => location.reload(), 2500); }
    }
    const montrerCode = k => new Promise(ok => {
        reponse = () => { reponse = null; ok(); };
        montre(`${titre(L('Ton code de connexion', 'Your sign-in code', 'Seu código de acesso', 'Dein Anmelde-Code'))}${boite(k)}${aide(L('Retiens-le ou fais une capture d’écran. Il ouvre ta partie sur un autre appareil : ne le donne à personne.', 'Remember it or take a screenshot. It opens your game on another device: never share it.', 'Guarde bem ou tire um print. Ele abre seu jogo em outro aparelho: não passe para ninguém.', 'Merk ihn dir oder mach einen Screenshot. Er öffnet dein Spiel auf einem anderen Gerät: Gib ihn niemandem.'))}
            ${copie(k)}${bouton(`✓ ${L('C’est noté', 'I’ve saved it', 'Anotei', 'Ist notiert')}`, 'repondre()')}`);
    });
    async function creer() {
        sablier(); for (let i = 0; i < 3; i++) { const k = tirer(), r = await demander({ compte: 'cree', k: await empreinte(k) }); if (r.ok) return entrer(k, r.j, true); if (r.non !== 'existe') return ouvrir(souci(r.non)); }
    }
    function connecter() {
        montre(`${titre(L('Se connecter', 'Sign in', 'Entrar', 'Anmelden'))}${aide(L('Ton code est sur ton autre appareil : menu ☰ → Mon compte.', 'Your code is on your other device: ☰ menu → Account.', 'Seu código está no outro aparelho: menu ☰ → Minha conta.', 'Dein Code steht auf deinem anderen Gerät: Menü ☰ → Mein Konto.'))}<form novalidate><label>${L('Ton code de connexion', 'Your sign-in code', 'Seu código de acesso', 'Dein Anmelde-Code')}<input name="code" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="20" placeholder="ABCD-EFGH-JKLM"></label><p class="cp-non" role="alert"></p><button class="btn large">🔑 ${L('Se connecter', 'Sign in', 'Entrar', 'Anmelden')}</button></form>${bouton(RETOUR(), 'ouvrir()', 'second')}`);
        const f = $('form'), c = f.elements.code, dire = x => { $('.cp-non').textContent = x; };
        c.oninput = () => { const v = c.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12), n = (v.match(/.{1,4}/g) || []).join('-'); if (c.value !== n && c.selectionStart === c.value.length) c.value = n; };
        f.onsubmit = async ev => {
            ev.preventDefault(); const b = $('form .btn'), k = c.value.toUpperCase().replace(/[^A-Z0-9]/g, ''), nom = b.innerHTML; if (b.disabled) return; dire('');
            if (k.length !== 12) return dire(souci('faux')); b.disabled = true; b.textContent = '⏳'; const r = await demander({ compte: 'entre', k: await empreinte(k), app: A ? 1 : 0 });
            if (r.ok && r.j) return entrer(k, r.j); if (r.ok) { st = { att: { d: r.d, n: r.n, fin: r.fin }, k }; garder(); return ouvrir(); }
            if (f.isConnected) { b.disabled = false; b.innerHTML = nom; dire(souci(r.non)); }
        };
    }
    // L'appareil qui attend : a-t-on ouvert ? Rend true si la porte s'est ouverte
    async function guetter(vite) {
        const x = st && st.att; if (!x || occupe) return false; const r = await demander({ compte: 'attend', d: x.d }, vite); if (!st || st.att !== x) return false;
        if (r.ok && r.j) { await entrer(st.k, r.j); return true; }
        if (r.non === 'refuse') { st = null; garder(); if (ouvert()) ouvrir(souci('refuse')); } return false;
    }
    const annuler = () => { st = null; garder(); ouvrir(); };

    // ───────── L'APPAREIL QUI AUTORISE ─────────
    const fiche = d => `<div class="cp-porte"><b>${d.app ? `📱 ${L('Téléphone ou tablette', 'Phone or tablet', 'Celular ou tablet', 'Handy oder Tablet')}` : `💻 ${L('Navigateur', 'Browser', 'Navegador', 'Browser')}`}</b><u>${d.n}</u><small>${heure(d.t)}</small><div class="t-duo"><button type="button" class="btn" onclick="Compte.autoriser('${d.i}',1)">✓ ${L('Autoriser', 'Allow', 'Autorizar', 'Erlauben')}</button><button type="button" class="btn second" onclick="Compte.autoriser('${d.i}',0)">⛔ ${L('Refuser', 'Decline', 'Recusar', 'Ablehnen')}</button></div></div>`;
    const demandes = () => !porte.length ? '' : `<h3>🔔 ${L('Un appareil veut ouvrir ta partie', 'A device wants to open your game', 'Um aparelho quer abrir seu jogo', 'Ein Gerät will dein Spiel öffnen')}</h3>${aide(L('Autorise seulement si c’est toi et si tu vois ce numéro sur l’autre appareil.', 'Allow it only if it’s you and you see this number on the other device.', 'Autorize só se for você e se este número aparecer no outro aparelho.', 'Erlaube es nur, wenn du es bist und diese Nummer auf dem anderen Gerät siehst.'))}${porte.map(fiche).join('')}`;
    async function autoriser(i, oui) {
        if (!porte.some(d => d.i === i)) return; sablier(); const r = await demander({ compte: 'repond', j: st.j, i, oui }); if (!r.ok) return ouvrir(souci(r.non));
        if (oui) { ouvrir(); notify(`✅ ${L('Appareil autorisé', 'Device allowed', 'Aparelho autorizado', 'Gerät erlaubt')}`, 'success'); } else changer(`<p class="cp-non">${L('Refusé. Si ce n’était pas toi, quelqu’un connaît ton code : change-le.', 'Declined. If it wasn’t you, someone knows your code: change it.', 'Recusado. Se não foi você, alguém sabe seu código: troque.', 'Abgelehnt. Wenn du es nicht warst, kennt jemand deinen Code: Ändere ihn.')}</p>`);
    }
    const changer = (note = '') => confirmer(L('Changer de code', 'Change code', 'Trocar o código', 'Code ändern'), note + aide(L('Tu reçois un nouveau code. L’ancien ne marche plus et tes autres appareils sont déconnectés. Utile si tu as perdu ou prêté un téléphone.', 'You get a new code. The old one stops working and your other devices are signed out. Handy if you lost or lent a phone.', 'Você recebe um novo código. O antigo deixa de funcionar e seus outros aparelhos são desconectados. Útil se você perdeu ou emprestou um celular.', 'Du bekommst einen neuen Code. Der alte gilt nicht mehr und deine anderen Geräte werden abgemeldet. Praktisch, wenn ein Handy verloren oder verliehen ist.')), `🔁 ${L('Changer de code', 'Change code', 'Trocar o código', 'Code ändern')}`, async () => {
        sablier(); const k = tirer(), r = await demander({ compte: 'code', j: st.j, k: await empreinte(k) }); if (!r.ok) return ouvrir(souci(r.non)); st.k = k; porte = []; garder(); await montrerCode(k); ouvrir();
    });

    const choisir = (duel, ici, la, t) => new Promise(ok => {
        reponse = q => { reponse = null; fermer(); ok(q); }; const quand = new Date(t).toLocaleString(window.LANG, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
        const carte = (ic, nom, o, q, plus) => `<button type="button" class="cp-carte" onclick="Compte.repondre('${q}')"><b>${ic} ${nom}</b>${duel.map(c => `<span>${proteger(resume(o[c]))}</span>`).join('')}<small>${plus}</small></button>`;
        montre(`${titre(L('Quelle partie garder ?', 'Which game do you keep?', 'Qual jogo você quer manter?', 'Welches Spiel behalten?'))}${aide(L('Ta partie a avancé sur deux appareils. L’autre version sera remplacée.', 'Your game moved on two devices. The other version will be replaced.', 'Seu jogo avançou em dois aparelhos. A outra versão será substituída.', 'Dein Spiel lief auf zwei Geräten weiter. Die andere Version wird ersetzt.'))}
            ${carte('📱', L('Cet appareil', 'This device', 'Este aparelho', 'Dieses Gerät'), ici, 'ici', '')}${carte('☁️', L('En ligne', 'Online', 'Online', 'Online-Version'), la, 'la', quand)}`);
    });

    function ouvrir(note = '') {
        if (reponse) return; if (window.Monde && game.sim) try { Monde.fermer(); } catch (e) { /* pas encore là */ }
        if (!dispo()) return montre(`${titre()}${aide(L('Les comptes ne marchent pas sur cet appareil : son navigateur est trop ancien.', 'Accounts don’t work on this device: its browser is too old.', 'As contas não funcionam neste aparelho: o navegador é antigo demais.', 'Konten gehen auf diesem Gerät nicht: Der Browser ist zu alt.'))}${bouton(RETOUR(), 'fermer()', 'second')}`);
        const dit = note ? `<p class="cp-non">${note}</p>` : '';
        if (st && st.att) return montre(`${titre(L('Autorise cet appareil', 'Allow this device', 'Autorize este aparelho', 'Dieses Gerät erlauben'))}<p class="cp-numero">${st.att.n}</p>${aide(L('Ouvre Starlife sur ton autre appareil, menu ☰ → Mon compte, puis autorise ce numéro. Ici, la partie s’ouvrira toute seule.', 'Open Starlife on your other device, ☰ menu → Account, then allow this number. Your game will open here by itself.', 'Abra o Starlife no outro aparelho, menu ☰ → Minha conta, e autorize este número. Aqui, o jogo abre sozinho.', 'Öffne Starlife auf deinem anderen Gerät, Menü ☰ → Mein Konto, und erlaube diese Nummer. Hier öffnet sich das Spiel dann von selbst.'))}
            ${aide(`📵 ${L('Tu n’as plus l’autre appareil ? Ton code suffira à partir du', 'Don’t have the other device anymore? Your code alone will work from', 'Não tem mais o outro aparelho? Só o código bastará a partir de', 'Du hast das andere Gerät nicht mehr? Dann reicht dein Code ab')} ${heure(st.att.fin)}.`)}${bouton(RETOUR(), 'fermer()', 'second')}${bouton(`✕ ${L('Annuler la demande', 'Cancel the request', 'Cancelar o pedido', 'Anfrage abbrechen')}`, 'annuler()', 'second')}`);
        if (!actif()) return montre(`${titre()}${dit}${st && st.k ? `<p class="cp-non">${souci('session')}</p>` : ''}${aide(L('Retrouve ta partie sur ton téléphone, ta tablette et ton ordinateur. C’est gratuit et pas obligatoire : sans compte, ta partie reste sur cet appareil.', 'Find your game on your phone, tablet and computer. It’s free and optional: without an account, your game stays on this device.', 'Encontre seu jogo no celular, no tablet e no computador. É grátis e opcional: sem conta, seu jogo fica neste aparelho.', 'Dein Spiel auf Handy, Tablet und Computer. Gratis und freiwillig: Ohne Konto bleibt dein Spiel auf diesem Gerät.'))}
            ${game.sim && window.ACTIVE_SAVE_KEY ? bouton(`✨ ${L('Créer mon compte', 'Create my account', 'Criar minha conta', 'Mein Konto erstellen')}`, 'creer()') : ''}${bouton(`🔑 ${L('J’ai un code', 'I have a code', 'Tenho um código', 'Ich habe einen Code')}`, 'connecter()')}${bouton(`🎮 ${L('Jouer sans compte', 'Play without an account', 'Jogar sem conta', 'Ohne Konto spielen')}`, 'fermer()', 'second')}<p class="aide">🔒 ${L('Pas d’e-mail, pas de mot de passe : juste un code.', 'No email, no password: just a code.', 'Sem e-mail, sem senha: só um código.', 'Keine E-Mail, kein Passwort: nur ein Code.')} ${POLITIQUE()}</p>`);
        montre(`${titre()}${dit}${demandes()}<p class="cp-mail">✅ ${L('Ta partie te suit sur tous tes appareils', 'Your game follows you on all your devices', 'Seu jogo acompanha você em todos os aparelhos', 'Dein Spiel begleitet dich auf allen Geräten')}</p>${aide(`${st.t ? `${L('Dernière sauvegarde en ligne', 'Last online save', 'Último salvamento online', 'Zuletzt online gespeichert')} : ${heure(st.t)}. ` : ''}${L('Tes photos restent sur cet appareil. Tout le reste te suit.', 'Your photos stay on this device. Everything else follows you.', 'Suas fotos ficam neste aparelho. Todo o resto acompanha você.', 'Deine Fotos bleiben auf diesem Gerät. Alles andere kommt mit.')}`)}
            ${bouton(`👁️ ${L('Voir mon code', 'Show my code', 'Ver meu código', 'Meinen Code zeigen')}`, 'code()')}${bouton(`🔄 ${L('Sauvegarder maintenant', 'Save now', 'Salvar agora', 'Jetzt speichern')}`, 'maintenant()', 'second')}${bouton(RETOUR(), 'fermer()', 'second')}${bouton(`🔁 ${L('Changer de code', 'Change code', 'Trocar o código', 'Code ändern')}`, 'changer()', 'second')}${bouton(`🚪 ${L('Se déconnecter', 'Sign out', 'Sair da conta', 'Abmelden')}`, 'sortir()', 'second')}${bouton(`🗑️ ${L('Supprimer mon compte', 'Delete my account', 'Excluir minha conta', 'Mein Konto löschen')}`, 'supprimer()', 'second')}`);
        connecte = true;
    }
    async function code() { await montrerCode(st.k); ouvrir(); }
    const supprimer = () => confirmer(L('Supprimer mon compte', 'Delete my account', 'Excluir minha conta', 'Mein Konto löschen'), aide(L('Le compte, la partie gardée en ligne et ta fiche de joueur sont effacés pour toujours. La partie de cet appareil reste.', 'The account, the online save and your player profile are erased forever. The game on this device stays.', 'A conta, o jogo salvo online e seu perfil de jogador são apagados para sempre. O jogo deste aparelho fica.', 'Konto, Online-Spielstand und Spielerprofil werden für immer gelöscht. Das Spiel auf diesem Gerät bleibt.')), `🗑️ ${L('Supprimer', 'Delete', 'Excluir', 'Löschen')}`, async () => {
        sablier(); const r = await demander({ compte: 'efface', j: st.j }); if (!r.ok) return ouvrir(souci(r.non)); const x = lire('starlife_moi'); if (x) { await oublier(x); localStorage.removeItem('starlife_moi'); localStorage.removeItem('starlife_vue'); if (game.sim) { delete game.sim.enl; delete game.sim.enlC; sauver(); } }
        st = null; garder(); fige = true; location.reload();
    });
    const sortir = () => confirmer(L('Se déconnecter', 'Sign out', 'Sair da conta', 'Abmelden'), boite(st.k) + aide(L('Garde bien ce code : sans lui, tu ne pourras plus te reconnecter. La partie reste sur cet appareil.', 'Keep this code safe: without it you can’t sign in again. The game stays on this device.', 'Guarde bem este código: sem ele, você não consegue entrar de novo. O jogo fica neste aparelho.', 'Bewahre diesen Code gut auf: Ohne ihn kannst du dich nicht mehr anmelden. Das Spiel bleibt auf diesem Gerät.')) + copie(st.k), `🚪 ${L('Se déconnecter', 'Sign out', 'Sair da conta', 'Abmelden')}`, async () => { sablier(); const s = await synchroniser(); if (s === 'recharge') return; if (s !== 'ok' && s !== 'session') return ouvrir(souci(s)); await demander({ compte: 'sort', j: st.j }); st = null; porte = []; garder(); ouvrir(); });
    async function maintenant() { sablier(); const s = await synchroniser(); if (s !== 'recharge') ouvrir(s === 'ok' || s === 'plus tard' ? '' : souci(s)); }

    window.Compte = {
        ouvrir, fermer, ouvert, creer, connecter, annuler, autoriser, code, changer: () => changer(), suivre: () => { const f = suite; suite = null; if (f) f(); }, supprimer, sortir, maintenant, synchroniser, actif, dispo, etat: () => st,
        repondre: q => reponse && reponse(q),
        copier(t, b) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { b.textContent = '✓'; }, () => { const s = getSelection(), z = document.createRange(); z.selectNodeContents($('.cp-code')); s.removeAllRanges(); s.addRange(z); }); },
        // Bouton retour d'Android
        retour() { if (!ouvert()) return false; if (!reponse) { if ($('form') || suite) { suite = null; ouvrir(); } else fermer(); } return true; },
        boutonPays: () => url() ? `<button class="btn second" onclick="Compte.ouvrir()">☁️ ${actif() ? L('Mon compte', 'Account', 'Minha conta', 'Mein Konto') : L('Retrouver ma partie', 'Get my game back', 'Recuperar meu jogo', 'Mein Spiel zurückholen')}</button>` : '',
        reglage: () => url() ? [{ ic: '☁️', nom: L('Mon compte', 'Account', 'Minha conta', 'Mein Konto'), note: actif() ? '✅' : L('Jouer sur tous tes appareils', 'Play on all your devices', 'Jogar em todos os aparelhos', 'Auf allen Geräten spielen'), on: !actif(), fn: () => ouvrir() }] : [],
        // Avant d'ouvrir la partie : un autre appareil l'a-t-il fait avancer ? true = la page se recharge
        async auDebut() { if (st && st.att && dispo() && navigator.onLine !== false && await guetter(R.attente)) return true; if (!actif() || !dispo()) return false; return await synchroniser(true) === 'recharge'; }
    };
    if (/[?&]compte\b/.test(location.search)) { const z = setInterval(() => { if (window.LANG && document.getElementById('loading-screen').style.display === 'none') { clearInterval(z); ouvrir(); } }, 300); }
    // Ensuite : au plus toutes les deux minutes quand la partie a vraiment avancé, quand on quitte, et quand on revient
    const avance = () => { const s = st.s || {}, o = parties(); return !st.v || Object.keys({ ...o, ...s }).some(c => (o[c] ? trait(o[c]) : undefined) !== s[c]); };
    // L'écran ouvert : on guette la réponse, ou les appareils qui frappent à la porte
    let guet = false; setInterval(async () => {
        if (guet || !ouvert() || document.hidden || reponse) return; guet = true;
        try { if (st && st.att) await guetter(); else if (connecte) { const a = JSON.stringify(porte); await demander({ compte: 'porte', j: st.j }); if (connecte && (JSON.stringify(porte) !== a || !st.j)) ouvrir(); } } finally { guet = false; }
    }, R.guet * 1000);
    // En pleine partie : on prévient une fois par demande, sans couper un jeu
    const prevenus = {}; setInterval(() => { const d = porte.find(x => !prevenus[x.i]); if (!d || !pret() || document.hidden || modaleOuverte || cinema || Telephone.joue()) return; porte.forEach(x => { prevenus[x.i] = 1; }); ouvrir(); }, 1500);
    const pret = () => actif() && !!game.sim && !!window.ACTIVE_SAVE_KEY && !ouvert();
    setInterval(() => { if (pret() && !document.hidden && Date.now() - dernier > R.minutes * 6e4 && avance()) synchroniser(); }, 20000);
    document.addEventListener('visibilitychange', () => { if (!pret()) return; if (document.hidden) synchroniser(); else if (Date.now() - dernier > R.retour * 1000) synchroniser(); });
})();
