/**
 * STARLIFE — Mon compte (facultatif) : la même partie sur tous ses appareils.
 * Sans compte, rien ne change : la partie reste sur l'appareil et le jeu marche hors ligne.
 * L'e-mail et le mot de passe ne quittent jamais l'appareil : on envoie seulement leurs empreintes.
 * Les photos (visage, dessins) restent aussi sur l'appareil.
 */
(function () {
    'use strict';
    const R = { minutes: 2, retour: 60, attente: 4500, tours: 310000 };
    const L = (...a) => window.T(a), A = !!window.AndroidBridge, CLE = 'starlife_compte', PRE = 'buzzkingSim_';
    const lire = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
    let st = lire(CLE), occupe = false, dernier = 0, fige = false;
    const garder = () => st ? localStorage.setItem(CLE, JSON.stringify(st)) : localStorage.removeItem(CLE);
    const url = () => window.EnLigne && EnLigne.serveur(), actif = () => !!(st && st.j), dispo = () => !!(url() && window.crypto && crypto.subtle && window.CompressionStream && window.DecompressionStream);

    // ───────── EMPREINTES ─────────
    const oct = t => new TextEncoder().encode(t), hexa = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
    async function lente(secret, sel) { const k = await crypto.subtle.importKey('raw', oct(secret), 'PBKDF2', false, ['deriveBits']); return hexa(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: oct(sel), iterations: R.tours }, k, 256)); }
    const propre = e => String(e).trim().toLowerCase().normalize('NFC'), bonne = e => /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length < 255;
    const cles = async (e, m) => { const [c, k] = await Promise.all([lente(e, 'starlife.adresse.1'), m === undefined ? '' : lente(m.normalize('NFC'), 'starlife.secret.1|' + e)]); return { c, m: k }; };
    const somme = t => { let a = 5381, b = 52711; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = a * 33 ^ c; b = b * 31 ^ c; } return (a >>> 0).toString(36) + (b >>> 0).toString(36) + t.length.toString(36); };

    async function demander(b, vite) {
        const c = new AbortController(), z = setTimeout(() => c.abort(), vite || 20000), corps = JSON.stringify(b);
        try { const r = await fetch(url(), { method: 'POST', body: corps, signal: c.signal, keepalive: !!document.hidden && corps.length < 6e4 }), x = await r.json(); if (x.non === 'session' && st) { st.j = ''; garder(); } return x; }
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
    const $ = q => bloc.querySelector(q), ouvert = () => !bloc.classList.contains('hidden'), montre = h => { bloc.classList.remove('hidden'); bloc.firstChild.innerHTML = h; bloc.scrollTop = 0; };
    let reponse = null; // un choix ou un code attend : le bouton retour ne le saute pas
    function fermer() { if (reponse) return; bloc.classList.add('hidden'); bloc.firstChild.innerHTML = ''; }
    const titre = (t = L('Mon compte', 'My account', 'Minha conta', 'Mein Konto')) => `<h2>☁️ ${t}</h2>`, aide = t => `<p class="aide">${t}</p>`, bouton = (t, f, c = '') => `<button type="button" class="btn large ${c}" onclick="Compte.${f}">${t}</button>`;
    const RETOUR = () => `↩️ ${L('Retour', 'Back', 'Voltar', 'Zurück')}`, POLITIQUE = () => `<a href="${A ? 'https://kwenistudio.vercel.app/confidentialite/starlife' : 'confidentialite.html'}">${L('Politique de confidentialité', 'Privacy policy', 'Política de privacidade', 'Datenschutzerklärung')}</a>`;
    const DIT = {
        faux: () => L('E-mail, mot de passe ou code incorrect.', 'Wrong email, password or code.', 'E-mail, senha ou código incorreto.', 'E-Mail, Passwort oder Code falsch.'), existe: () => L('Il y a déjà un compte avec cet e-mail. Connecte-toi.', 'There is already an account with this email. Sign in.', 'Já existe uma conta com este e-mail. Entre.', 'Mit dieser E-Mail gibt es schon ein Konto. Melde dich an.'),
        patience: () => L('Trop d’essais. Réessaie dans un quart d’heure.', 'Too many tries. Try again in 15 minutes.', 'Muitas tentativas. Tente de novo em 15 minutos.', 'Zu viele Versuche. Probier es in 15 Minuten noch mal.'), doucement: () => L('Trop d’essais. Attends une minute.', 'Too many tries. Wait a minute.', 'Muitas tentativas. Espere um minuto.', 'Zu viele Versuche. Warte eine Minute.'),
        session: () => L('Reconnecte-toi pour continuer.', 'Sign in again to continue.', 'Entre de novo para continuar.', 'Melde dich wieder an, um weiterzumachen.'), partie: () => L('Ta partie est trop grosse pour être gardée en ligne.', 'Your game is too big to be kept online.', 'Seu jogo é grande demais para ser guardado online.', 'Dein Spiel ist zu groß, um online gespeichert zu werden.'),
        place: () => L('Plus de place sur cet appareil.', 'No space left on this device.', 'Sem espaço neste aparelho.', 'Kein Platz mehr auf diesem Gerät.'), adresse: () => L('Vérifie ton adresse e-mail.', 'Check your email address.', 'Confira seu e-mail.', 'Prüfe deine E-Mail-Adresse.'), court: () => L('Il faut au moins 8 caractères.', 'At least 8 characters.', 'Pelo menos 8 caracteres.', 'Mindestens 8 Zeichen.')
    }, souci = n => (DIT[n] || (() => L('Pas de connexion. Réessaie plus tard.', 'No connection. Try again later.', 'Sem conexão. Tente mais tarde.', 'Keine Verbindung. Versuch es später.')))();
    const champs = { e: () => `<label>${L('Adresse e-mail', 'Email address', 'Endereço de e-mail', 'E-Mail-Adresse')}<input name="email" type="email" inputmode="email" autocomplete="username" autocapitalize="off" spellcheck="false" maxlength="254" required></label>`,
        m: (neuf, nom) => `<label>${nom || L('Mot de passe', 'Password', 'Senha', 'Passwort')}<span><input name="mot" type="password" autocomplete="${neuf ? 'new' : 'current'}-password" maxlength="200" required><button type="button" aria-label="${L('Voir le mot de passe', 'Show password', 'Ver a senha', 'Passwort zeigen')}" onclick="Compte.voir(this)">👁️</button></span></label>${neuf ? `<small>${souci('court')}</small>` : ''}`,
        k: () => `<label>${L('Code de secours', 'Recovery code', 'Código de recuperação', 'Notfall-Code')}<input name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="24" required></label>` };
    function formulaire(h, dedans, oui, fn, apres = '') {
        montre(`${h}<form novalidate>${dedans}<p class="cp-non" role="alert"></p><button class="btn large">${oui}</button></form>${apres}${bouton(RETOUR(), 'ouvrir()', 'second')}`);
        const f = $('form'), dire = t => { $('.cp-non').textContent = t; };
        f.onsubmit = async ev => {
            ev.preventDefault(); const b = $('form .btn'); if (b.disabled) return; const v = n => f.elements[n] ? f.elements[n].value : undefined, e = v('email') === undefined ? st && st.e : propre(v('email')), m = v('mot'); dire('');
            if (!bonne(e || '')) return dire(souci('adresse')); if (fn.neuf && m.length < 8) return dire(souci('court')); if (navigator.onLine === false) return dire(souci('reseau'));
            b.disabled = true; b.textContent = '⏳'; await new Promise(x => setTimeout(x, 30)); let non; try { non = await fn({ e, m, code: String(v('code') || '').toUpperCase().replace(/[^A-Z0-9]/g, '') }); } catch (x) { non = 'reseau'; }
            if (non && f.isConnected) { b.disabled = false; b.textContent = oui; dire(souci(non)); }
        };
    }
    const neuf = f => { f.neuf = true; return f; };

    // Le compte s'ouvre : les pièces et objets de la démo du navigateur ne suivent pas, le reste oui
    async function entrer(e, r) {
        if (window.ACTIVE_SAVE_KEY && game.sim) sauver();
        st = { j: r.j, e, v: 0, h: {}, droits: {} }; garder();
        if (!A) { window.ACTIVE_SAVE_KEY = null; localStorage.removeItem('starlife_droits'); pays().forEach(c => { try { const g = JSON.parse(localStorage.getItem(PRE + c)); if (g.sim && g.sim.demoP) { g.sim.pieces = Math.max(0, g.sim.pieces - g.sim.demoP); delete g.sim.demoP; localStorage.setItem(PRE + c, JSON.stringify(g)); } } catch (x) { /* illisible */ } }); }
        if (r.code) await montrerCode(r.code);
        montre(`${titre()}<p class="cp-gros">⏳</p>`); const s = await synchroniser(true);
        if (s === 'recharge') return; if (s === 'ok') { fige = true; location.reload(); return; }
        ouvrir(souci(s)); if (!A) { fige = true; setTimeout(() => location.reload(), 2500); }
    }
    const montrerCode = code => new Promise(ok => {
        const joli = code.match(/.{4}/g).join('-'); reponse = () => { reponse = null; ok(); };
        montre(`${titre(L('Ton code de secours', 'Your recovery code', 'Seu código de recuperação', 'Dein Notfall-Code'))}<p class="cp-code">${joli}</p>${aide(L('Note-le ou fais une capture d’écran. Si tu oublies ton mot de passe, seul ce code te rendra ta partie.', 'Write it down or take a screenshot. If you forget your password, only this code gives your game back.', 'Anote ou tire um print. Se esquecer a senha, só este código devolve seu jogo.', 'Schreib ihn auf oder mach einen Screenshot. Wenn du dein Passwort vergisst, bekommst du dein Spiel nur mit diesem Code zurück.'))}
            ${bouton(`📋 ${L('Copier', 'Copy', 'Copiar', 'Kopieren')}`, `copier('${joli}',this)`, 'second')}${bouton(`✓ ${L('C’est noté', 'I’ve saved it', 'Anotei', 'Ist notiert')}`, 'repondre()')}`);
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
        if (!actif()) return montre(`${titre()}${dit}${st && st.e ? `<p class="cp-non">${souci('session')}</p>` : ''}${aide(L('Retrouve ta partie sur ton téléphone, ta tablette et ton ordinateur. C’est gratuit et pas obligatoire : sans compte, ta partie reste sur cet appareil.', 'Find your game on your phone, tablet and computer. It’s free and optional: without an account, your game stays on this device.', 'Encontre seu jogo no celular, no tablet e no computador. É grátis e opcional: sem conta, seu jogo fica neste aparelho.', 'Dein Spiel auf Handy, Tablet und Computer. Gratis und freiwillig: Ohne Konto bleibt dein Spiel auf diesem Gerät.'))}
            ${bouton(`✨ ${L('Créer un compte', 'Create an account', 'Criar uma conta', 'Konto erstellen')}`, 'creer()')}${bouton(`🔑 ${L('J’ai déjà un compte', 'I already have an account', 'Já tenho uma conta', 'Ich habe schon ein Konto')}`, 'connecter()')}${bouton(`🎮 ${L('Jouer sans compte', 'Play without an account', 'Jogar sem conta', 'Ohne Konto spielen')}`, 'fermer()', 'second')}`);
        montre(`${titre()}${dit}<p class="cp-mail">✅ ${proteger(st.e)}</p>${aide(st.t ? `${L('Dernière sauvegarde en ligne', 'Last online save', 'Último salvamento online', 'Zuletzt online gespeichert')} : ${new Date(st.t).toLocaleString(window.LANG, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}` : '⏳')}${aide(L('Tes photos restent sur cet appareil. Tout le reste te suit.', 'Your photos stay on this device. Everything else follows you.', 'Suas fotos ficam neste aparelho. Todo o resto acompanha você.', 'Deine Fotos bleiben auf diesem Gerät. Alles andere kommt mit.'))}
            ${bouton(`🔄 ${L('Sauvegarder maintenant', 'Save now', 'Salvar agora', 'Jetzt speichern')}`, 'maintenant()')}${bouton(RETOUR(), 'fermer()', 'second')}${bouton(`🚪 ${L('Se déconnecter', 'Sign out', 'Sair da conta', 'Abmelden')}`, 'sortir()', 'second')}${bouton(`🗑️ ${L('Supprimer mon compte', 'Delete my account', 'Excluir minha conta', 'Mein Konto löschen')}`, 'supprimer()', 'second')}`);
    }
    const creer = () => formulaire(titre(L('Créer un compte', 'Create an account', 'Criar uma conta', 'Konto erstellen')), champs.e() + champs.m(true), `✨ ${L('Créer mon compte', 'Create my account', 'Criar minha conta', 'Mein Konto erstellen')}`, neuf(async ({ e, m }) => { const r = await demander({ compte: 'cree', ...await cles(e, m) }); if (!r.ok) return r.non; await entrer(e, r); }), `<p class="aide">🔒 ${L('Ton e-mail et ton mot de passe sont brouillés sur ton appareil avant l’envoi. Pas de courrier, pas de pub.', 'Your email and password are scrambled on your device before sending. No emails, no ads.', 'Seu e-mail e sua senha são embaralhados no seu aparelho antes do envio. Sem e-mails, sem anúncios.', 'E-Mail und Passwort werden vor dem Senden auf deinem Gerät verschlüsselt. Keine Mails, keine Werbung.')} ${POLITIQUE()}</p>`);
    const connecter = () => formulaire(titre(L('Se connecter', 'Sign in', 'Entrar', 'Anmelden')), champs.e() + champs.m(), `🔑 ${L('Se connecter', 'Sign in', 'Entrar', 'Anmelden')}`, async ({ e, m }) => { const r = await demander({ compte: 'entre', ...await cles(e, m) }); if (!r.ok) return r.non; await entrer(e, r); }, bouton(`🛟 ${L('Mot de passe oublié', 'Forgot password', 'Esqueci a senha', 'Passwort vergessen')}`, 'secours()', 'second'));
    const secours = () => formulaire(titre(L('Mot de passe oublié', 'Forgot password', 'Esqueci a senha', 'Passwort vergessen')), champs.e() + champs.k() + champs.m(true, L('Nouveau mot de passe', 'New password', 'Nova senha', 'Neues Passwort')), `✓ ${L('Changer le mot de passe', 'Change password', 'Mudar a senha', 'Passwort ändern')}`, neuf(async ({ e, m, code }) => { const r = await demander({ compte: 'secours', ...await cles(e, m), code }); if (!r.ok) return r.non; await entrer(e, r); }));
    const supprimer = () => formulaire(titre(L('Supprimer mon compte', 'Delete my account', 'Excluir minha conta', 'Mein Konto löschen')) + aide(L('Le compte, la partie gardée en ligne et ta fiche de joueur sont effacés pour toujours. La partie de cet appareil reste.', 'The account, the online save and your player profile are erased forever. The game on this device stays.', 'A conta, o jogo salvo online e seu perfil de jogador são apagados para sempre. O jogo deste aparelho fica.', 'Konto, Online-Spielstand und Spielerprofil werden für immer gelöscht. Das Spiel auf diesem Gerät bleibt.')), champs.m(), `🗑️ ${L('Supprimer', 'Delete', 'Excluir', 'Löschen')}`, async ({ e, m }) => {
        const r = await demander({ compte: 'efface', j: st.j, m: (await cles(e, m)).m }); if (!r.ok) return r.non; const x = lire('starlife_moi'); if (x) { await oublier(x); localStorage.removeItem('starlife_moi'); localStorage.removeItem('starlife_vue'); if (game.sim) { delete game.sim.enl; delete game.sim.enlC; sauver(); } }
        st = null; garder(); fige = true; location.reload();
    });
    async function sortir() { montre(`${titre()}<p class="cp-gros">⏳</p>`); const s = await synchroniser(); if (s === 'recharge') return; if (s !== 'ok' && s !== 'session') return ouvrir(souci(s)); await demander({ compte: 'sort', j: st.j }); st = null; garder(); ouvrir(); }
    async function maintenant() { montre(`${titre()}<p class="cp-gros">⏳</p>`); const s = await synchroniser(); if (s !== 'recharge') ouvrir(s === 'ok' || s === 'plus tard' ? '' : souci(s)); }

    window.Compte = {
        ouvrir, fermer, ouvert, creer, connecter, secours, supprimer, sortir, maintenant, synchroniser, actif, dispo, etat: () => st,
        repondre: q => reponse && reponse(q), voir(b) { const i = b.previousElementSibling; i.type = i.type === 'password' ? 'text' : 'password'; },
        copier(t, b) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { b.textContent = '✓'; }, () => { const s = getSelection(), z = document.createRange(); z.selectNodeContents($('.cp-code')); s.removeAllRanges(); s.addRange(z); }); },
        // Bouton retour d'Android
        retour() { if (!ouvert()) return false; if (!reponse) { if ($('form')) ouvrir(); else fermer(); } return true; },
        boutonPays: () => url() ? `<button class="btn second" onclick="Compte.ouvrir()">☁️ ${actif() ? L('Mon compte', 'My account', 'Minha conta', 'Mein Konto') : L('Retrouver ma partie', 'Get my game back', 'Recuperar meu jogo', 'Mein Spiel zurückholen')}</button>` : '',
        reglage: () => url() ? [{ ic: '☁️', nom: L('Mon compte', 'My account', 'Minha conta', 'Mein Konto'), note: actif() ? '✅' : L('Jouer sur tous tes appareils', 'Play on all your devices', 'Jogar em todos os aparelhos', 'Auf allen Geräten spielen'), on: !actif(), fn: () => ouvrir() }] : [],
        // Avant d'ouvrir la partie : un autre appareil l'a-t-il fait avancer ? true = la page se recharge
        async auDebut() { if (!actif() || !dispo()) return false; return await synchroniser(true) === 'recharge'; }
    };
    if (/[?&]compte\b/.test(location.search)) { const z = setInterval(() => { if (window.LANG && document.getElementById('loading-screen').style.display === 'none') { clearInterval(z); ouvrir(); } }, 300); }
    // Ensuite : au plus toutes les deux minutes quand la partie a vraiment avancé, quand on quitte, et quand on revient
    const avance = () => { const s = st.s || {}, o = parties(); return !st.v || Object.keys({ ...o, ...s }).some(c => (o[c] ? trait(o[c]) : undefined) !== s[c]); };
    const pret = () => actif() && !!game.sim && !!window.ACTIVE_SAVE_KEY && !ouvert();
    setInterval(() => { if (pret() && !document.hidden && Date.now() - dernier > R.minutes * 6e4 && avance()) synchroniser(); }, 20000);
    document.addEventListener('visibilitychange', () => { if (!pret()) return; if (document.hidden) synchroniser(); else if (Date.now() - dernier > R.retour * 1000) synchroniser(); });
})();
