/**
 * STARLIFE — Les jeux de la salle et du parc
 * Basket, billard, ping-pong, fléchettes et jongles : sur place contre une partie payée, ou sur le téléphone.
 */
(function () {
    'use strict';
    const L = (...a) => window.T(a), X = window.Telephone, borne = (v, a, b) => Math.max(a, Math.min(b, v));
    const rond = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    const texte = (J, t, x, y, n, c = '#fff') => { J.g.fillStyle = c; J.g.font = `600 ${n}px Fredoka, sans-serif`; J.g.fillText(t, x, y); };

    // ───────── BASKET : 40 secondes, le panier se met à bouger ─────────
    function basket(J) {
        const { w, h, g } = J, r0 = Math.min(34, w * .085), rp = r0 * 1.5; let b, t = 40, serie = 0, hx = w / 2, mots = [], ox, oy, tenu = false, bouge = 0, fini = false;
        const hy = h * .3, neuve = () => { b = { x: w * (.3 + Math.random() * .4), y: h * .82, vx: 0, vy: 0, vol: 0, s: 1, a: 0 }; }; neuve();
        return {
            toucher: (x, y, bas) => {
                if (bas) { ox = x; oy = y; tenu = true; return; }
                if (!tenu || b.vol) return; const dx = x - ox, dy = oy - y;
                // Le geste donne la direction ; la force est aidée, sinon c'est décourageant
                if (dy > h * .09) { tenu = false; const haut = h * borne(.6 + (dy / h - .09) * .5, .6, .72); b.vol = 1; b.vy = -Math.sqrt(2 * h * 1.7 * haut); b.vx = dx / dy * h * .5; X.son(300, .08); }
            },
            pas: dt => {
                t -= dt; if (J.score() >= 10) { bouge += dt; hx = w / 2 + Math.sin(bouge * (1 + J.score() * .012)) * (w * .28); }
                const c = g.createLinearGradient(0, 0, 0, h); c.addColorStop(0, '#22356F'); c.addColorStop(1, '#5B79C9'); g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = '#C9764B'; g.fillRect(0, h * .72, w, h); g.strokeStyle = '#F4E3D6'; g.lineWidth = 4; g.beginPath(); g.ellipse(w / 2, h * .99, w * .42, h * .19, 0, 0, 7); g.stroke();
                g.fillStyle = '#5C6B75'; g.fillRect(hx - 6, hy, 12, h * .44); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(hx - rp * 1.9, hy - rp * 2.3, rp * 3.8, rp * 2.6, 8); g.fill(); g.strokeStyle = '#E23B2E'; g.strokeRect(hx - rp * .7, hy - rp * 1.3, rp * 1.4, rp);
                const balle = () => { g.save(); g.translate(b.x, b.y); g.rotate(b.a); const r = r0 * b.s; rond(g, 0, 0, r, '#F08A2C'); g.strokeStyle = '#4A2510'; g.lineWidth = 2.4; g.beginPath(); g.arc(0, 0, r, 0, 7); g.moveTo(-r, 0); g.lineTo(r, 0); g.moveTo(0, -r); g.lineTo(0, r); g.stroke(); g.restore(); };
                const anneau = av => { g.strokeStyle = '#E2542B'; g.lineWidth = 6; g.beginPath(); g.ellipse(hx, hy, rp, rp * .3, 0, av ? 0 : Math.PI, av ? Math.PI : 2 * Math.PI); g.stroke(); };
                if (b.vol) {
                    const y0 = b.y; b.vy += h * 1.7 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.vx * dt * .02; b.s = Math.max(.62, b.s - dt * .5);
                    if (b.vy > 0 && y0 < hy && b.y >= hy) { const e = Math.abs(b.x - hx); if (e < rp * .72) { serie++; const n = e < rp * .2 ? 3 : 2, p = n + Math.min(3, serie - 1); J.points(p); b.vx *= .15; b.ok = 1; mots.push({ t: `+${p}${n === 3 ? ' 🔥' : ''}`, x: hx, y: hy - 40, v: 1 }); X.son(880, .12); X.son(1175, .2, .1); } else if (e < rp * 1.35) { b.vy *= -.45; b.vx = (b.x - hx) * 4; X.son(220, .1); } }
                    if (b.y > h * .86 || b.x < -50 || b.x > w + 50) { if (!b.ok) serie = 0; neuve(); }
                }
                anneau(false); const derriere = b.vol && b.vy > 0 && b.y > hy - 6; if (derriere) balle();
                g.strokeStyle = '#ffffffcc'; g.lineWidth = 2; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(hx + i * rp / 3, hy + 3); g.lineTo(hx + i * rp / 5, hy + rp * 1.3); g.stroke(); } anneau(true); if (!derriere) balle();
                if (!b.vol && !J.score()) { g.fillStyle = '#fff'; J.emoji('👆', b.x, b.y - r0 * 2 - Math.abs(Math.sin(t * 4)) * 22, 34); }
                mots = mots.filter(m => (m.v -= dt) > 0); mots.forEach(m => texte(J, m.t, m.x, m.y - (1 - m.v) * 50, 34, '#FFB81C'));
                texte(J, `⏱ ${Math.max(0, Math.ceil(t))}`, 48, 28, 24); if (serie > 1) texte(J, `×${serie} 🔥`, w - 52, 28, 24, '#FFB81C');
                if (t <= 0 && !b.vol && !fini) { fini = true; J.perdu(); }
            }
        };
    }

    // ───────── FLÉCHETTES : neuf lancers ─────────
    function flechettes(J) {
        const { w, h, g } = J, R = Math.min(w * .42, h * .3), cx = w / 2, cy = h * .4, ANN = [[.12, 50, '#E23B2E'], [.32, 30, '#12804F'], [.56, 20, '#F4E3C1'], [.8, 10, '#10242B'], [1, 5, '#F4E3C1']]; let t = Math.random() * 6, l = [], reste = 9, mot = null, pause = 0;
        const vise = () => { const k = 1.15 + (9 - reste) * .09, s = 1 - Math.min(.35, (9 - reste) * .03); return [cx + Math.sin(t * k * 1.7) * R * s, cy + Math.sin(t * k * 2.3 + 1) * R * s]; };
        const lancer = () => { if (pause > 0 || !reste) return; const [x, y] = vise(), d = Math.hypot(x - cx, y - cy) / R, a = ANN.find(q => d <= q[0]), n = a ? a[1] : 0; reste--; l.push([x, y]); J.points(n); mot = { t: n ? '+' + n : '0', v: 1 }; pause = .45; X.son(n >= 30 ? 990 : 330, .14); if (n === 50) X.son(1320, .25, .12); if (!reste) J.perdu(); };
        return {
            toucher: (x, y, bas) => { if (bas) lancer(); }, clavier: e => { if (e.key === ' ' && !e.repeat) { e.preventDefault(); lancer(); } },
            pas: dt => {
                pause -= dt; if (pause <= 0) t += dt; g.fillStyle = '#6B3F26'; g.fillRect(0, 0, w, h); g.fillStyle = '#5C3420'; for (let i = 0; i < 9; i += 2) g.fillRect(i * w / 9, 0, w / 9, h);
                rond(g, cx, cy, R * 1.12, '#1B1B1F'); ANN.slice().reverse().forEach(([k, , c]) => rond(g, cx, cy, R * k, c)); g.strokeStyle = '#ffffff55'; g.lineWidth = 1.5; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; g.beginPath(); g.moveTo(cx + Math.cos(a) * R * .12, cy + Math.sin(a) * R * .12); g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.stroke(); }
                texte(J, '50', cx, cy, R * .1); l.forEach(([x, y]) => { rond(g, x, y, 5, '#fff'); g.strokeStyle = '#FFB81C'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 16, y + 26); g.stroke(); });
                if (reste) { const [x, y] = vise(); g.strokeStyle = '#36D6FF'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 17, 0, 7); g.moveTo(x - 26, y); g.lineTo(x + 26, y); g.moveTo(x, y - 26); g.lineTo(x, y + 26); g.stroke(); }
                for (let i = 0; i < reste; i++) J.emoji('🎯', cx + (i - (reste - 1) / 2) * Math.min(34, w / 10), h * .84, 25); g.fillStyle = '#fff'; if (l.length === 0) texte(J, L('Touche pour lancer', 'Tap to throw', 'Toque para lançar', 'Tippe zum Werfen'), cx, h * .92, 21);
                if (mot && (mot.v -= dt) > 0) texte(J, mot.t, cx, cy - R * 1.28 - (1 - mot.v) * 20, 46, '#FFB81C');
            }
        };
    }

    // ───────── PING-PONG : trois balles perdues et c'est fini ─────────
    function pingpong(J) {
        const { w, h, g } = J, tx = w * .08, tw = w * .84, haut = h * .1, bas = h * .86, r = 10, L_ = w * .2; let x = w / 2, xa = w / 2, vies = 3, echanges = 0, b, attente = 1, mot = null, points = 0;
        const servir = s => { b = { x: w / 2, y: s > 0 ? haut + 30 : bas - 30, vx: (Math.random() - .5) * w * .5, vy: s * h * .5 }; attente = .8; echanges = 0; }; servir(1);
        return {
            toucher: a => { x = borne(a, tx + L_ / 2, tx + tw - L_ / 2); }, clavier: e => { if (e.key === 'ArrowLeft') x = Math.max(tx + L_ / 2, x - 40); if (e.key === 'ArrowRight') x = Math.min(tx + tw - L_ / 2, x + 40); },
            pas: dt => {
                g.fillStyle = '#24365F'; g.fillRect(0, 0, w, h); g.fillStyle = '#1767B3'; g.beginPath(); g.roundRect(tx, haut, tw, bas - haut, 10); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke(); g.lineWidth = 2; g.beginPath(); g.moveTo(w / 2, haut); g.lineTo(w / 2, bas); g.stroke(); g.setLineDash([6, 5]); g.beginPath(); g.moveTo(tx - 8, (haut + bas) / 2); g.lineTo(tx + tw + 8, (haut + bas) / 2); g.stroke(); g.setLineDash([]);
                if (attente > 0) attente -= dt; else {
                    b.x += b.vx * dt; b.y += b.vy * dt; if (b.x < tx + r || b.x > tx + tw - r) { b.x = borne(b.x, tx + r, tx + tw - r); b.vx *= -1; X.son(420, .05); }
                    const va = w * (.42 + Math.min(.5, points * .045)), vise = b.vy < 0 ? b.x : w / 2; xa += borne(vise - xa, -va * dt, va * dt);
                    if (b.vy > 0 && b.y > bas - 16 && b.y < bas + 18 && Math.abs(b.x - x) < L_ / 2 + r) { echanges++; J.points(1); const v = h * Math.min(1.15, .5 + echanges * .035 + points * .012); b.vy = -v; b.vx = (b.x - x) / (L_ / 2) * w * .75; b.y = bas - 17; X.son(700, .06); }
                    if (b.vy < 0 && b.y < haut + 16 && b.y > haut - 18 && Math.abs(b.x - xa) < L_ / 2 + r) { b.vy = h * Math.min(1.1, .48 + echanges * .035); b.vx = (b.x - xa) / (L_ / 2) * w * .5 + (Math.random() - .5) * w * .5; b.y = haut + 17; X.son(560, .06); }
                    if (b.y < haut - 50) { points++; J.points(5); mot = { t: '+5', v: 1 }; X.son(990, .2); servir(1); } if (b.y > h + 20) { vies--; X.son(150, .3); if (vies <= 0) J.perdu(); else servir(1); }
                }
                g.fillStyle = '#E2457A'; g.beginPath(); g.roundRect(xa - L_ / 2, haut - 6, L_, 14, 7); g.fill(); g.fillStyle = '#FFB81C'; g.beginPath(); g.roundRect(x - L_ / 2, bas - 8, L_, 16, 8); g.fill(); rond(g, b.x + 3, b.y + 5, r, '#0003'); rond(g, b.x, b.y, r, '#fff'); J.tete(x, bas + 38, 44);
                g.fillStyle = '#fff'; J.emoji('❤️'.repeat(Math.max(0, vies)), 50, 24, 20); if (mot && (mot.v -= dt) > 0) texte(J, mot.t, w / 2, h * .4, 50, '#FFB81C');
            }
        };
    }

    // ───────── BILLARD : tire la queue en arrière, douze coups ─────────
    function billard(J) {
        const { w, h, g } = J, m = 24, W = Math.min(w - m * 2, (h - 90) * .56), H = Math.min(h - 90, W * 1.9), x0 = (w - W) / 2, y0 = (h - H) / 2 + 12, r = W * .037, trou = r * 1.75, COUL = ['#F2C230', '#1767B3', '#E23B2E', '#8A5BD6', '#F77F00', '#12804F', '#7A2433', '#E86AA6', '#36B8C9'];
        const TR = [[0, 0], [1, 0], [0, .5], [1, .5], [0, 1], [1, 1]].map(([a, b]) => [x0 + a * W, y0 + b * H]), depart = [x0 + W / 2, y0 + H * .76]; let coups = 12, vise = null, mot = null, rate = false;
        const b = [{ x: depart[0], y: depart[1], vx: 0, vy: 0, c: '#fff' }]; let k = 0; for (let i = 0; i < 4 && k < 9; i++) for (let j = 0; j <= i && k < 9; j++) b.push({ x: x0 + W / 2 + (j - i / 2) * r * 2.06, y: y0 + H * .27 - i * r * 1.8, vx: 0, vy: 0, c: COUL[k++] });
        const calme = () => b.every(q => q.vx === 0 && q.vy === 0);
        const pousse = () => { const dx = b[0].x - vise[0], dy = b[0].y - vise[1], d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d, Math.min(1, d / (W * .55))]; };
        function etape(dt) {
            b.forEach(q => { q.x += q.vx * dt; q.y += q.vy * dt; const v = Math.hypot(q.vx, q.vy), n = Math.max(0, v - (W * .32 + v * .35) * dt); if (v) { q.vx *= n / v; q.vy *= n / v; } });
            for (let i = b.length - 1; i >= 0; i--) {
                const q = b[i]; if (TR.some(([a, c]) => Math.hypot(a - q.x, c - q.y) < trou)) { if (i) { b.splice(i, 1); J.points(10); mot = { t: '+10', v: 1, x: q.x, y: q.y }; X.son(880, .18); } else { rate = true; J.points(-5); q.x = depart[0]; q.y = depart[1]; q.vx = q.vy = 0; while (b.some(o => o !== q && Math.hypot(o.x - q.x, o.y - q.y) < r * 2.1)) q.y += r; mot = { t: '−5', v: 1, x: q.x, y: q.y }; X.son(150, .3); } continue; }
                if (q.x < x0 + r) { q.x = x0 + r; q.vx = Math.abs(q.vx) * .82; } if (q.x > x0 + W - r) { q.x = x0 + W - r; q.vx = -Math.abs(q.vx) * .82; } if (q.y < y0 + r) { q.y = y0 + r; q.vy = Math.abs(q.vy) * .82; } if (q.y > y0 + H - r) { q.y = y0 + H - r; q.vy = -Math.abs(q.vy) * .82; }
            }
            for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) { const p = b[i], q = b[j], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy); if (d >= r * 2 || !d) continue; const nx = dx / d, ny = dy / d, e = (r * 2 - d) / 2; p.x -= nx * e; p.y -= ny * e; q.x += nx * e; q.y += ny * e; const v = (p.vx - q.vx) * nx + (p.vy - q.vy) * ny; if (v > 0) { const f = v * .97; p.vx -= f * nx; p.vy -= f * ny; q.vx += f * nx; q.vy += f * ny; if (v > W * .15) X.son(1400, .03); } }
        }
        let fini = false;
        return {
            toucher: (x, y, bas) => { if (bas) { if (calme() && coups) vise = [b[0].x, b[0].y, x, y]; } else if (vise) vise = [b[0].x + x - vise[2], b[0].y + y - vise[3], vise[2], vise[3]]; },
            lacher: () => { if (!vise) return; const [dx, dy, f] = pousse(); const tire = Math.hypot(b[0].x - vise[0], b[0].y - vise[1]) > 12; vise = null; if (!tire || f < .05) return; coups--; b[0].vx = dx * f * W * 2.9; b[0].vy = dy * f * W * 2.9; X.son(500, .06); },
            pas: dt => {
                for (let i = 0; i < 6; i++) etape(dt / 6);
                g.fillStyle = '#2B1A12'; g.fillRect(0, 0, w, h); g.fillStyle = '#7A4526'; g.beginPath(); g.roundRect(x0 - 18, y0 - 18, W + 36, H + 36, 18); g.fill(); g.fillStyle = '#16805A'; g.fillRect(x0, y0, W, H); TR.forEach(([a, c]) => rond(g, a, c, trou, '#0B1210'));
                if (vise && Math.hypot(b[0].x - vise[0], b[0].y - vise[1]) > 12) { const [dx, dy, f] = pousse(), q = b[0]; g.strokeStyle = '#ffffffaa'; g.lineWidth = 3; g.setLineDash([8, 7]); g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(q.x + dx * W * (.25 + f * .75), q.y + dy * W * (.25 + f * .75)); g.stroke(); g.setLineDash([]); g.strokeStyle = '#E8C48A'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(q.x - dx * (r + 6 + f * 46), q.y - dy * (r + 6 + f * 46)); g.lineTo(q.x - dx * (r + 170 + f * 46), q.y - dy * (r + 170 + f * 46)); g.stroke(); g.lineCap = 'butt'; }
                b.forEach(q => { rond(g, q.x + 2, q.y + 3, r, '#0004'); rond(g, q.x, q.y, r, q.c); rond(g, q.x - r * .3, q.y - r * .35, r * .28, '#fffc'); });
                texte(J, `🎱 ${coups}`, w - 46, 22, 22); if (coups === 12 && !vise) texte(J, L('Tire en arrière, puis lâche', 'Pull back, then release', 'Puxe para trás e solte', 'Zurückziehen, dann loslassen'), w / 2, y0 + H * .55, Math.min(20, W * .07));
                if (mot && (mot.v -= dt) > 0) texte(J, mot.t, borne(mot.x, 40, w - 40), mot.y - 24 - (1 - mot.v) * 26, 34, '#FFB81C');
                if (!fini && calme() && !vise && (b.length === 1 || !coups)) { fini = true; if (b.length === 1) J.points(coups * 10); J.perdu(); }
            }
        };
    }

    // ───────── JONGLES : garde le ballon en l'air ─────────
    function jongles(J) {
        const { w, h, g } = J, r = Math.min(46, w * .12), sol = h * .9; let x = w / 2, y = h * .35, vx = 0, vy = 0, a = 0, n = 0, etoile = null, mot = null, marche = false;
        return {
            toucher: (tx, ty, bas) => { if (!bas) return; const d = Math.hypot(tx - x, ty - y); if (marche && d > r * 1.75) return; marche = true; vy = -h * (1.02 + Math.min(.2, n * .003)); vx = borne((x - tx) / r, -1, 1) * w * .55; n++; J.points(1); X.son(300 + n % 8 * 40, .09); if (n % 10 === 0) { mot = { t: `${n} 🔥`, v: 1 }; X.son(990, .2); } if (n % 6 === 5) etoile = [w * (.2 + Math.random() * .6), h * (.2 + Math.random() * .25)]; },
            clavier: e => { if (e.key === ' ' && !e.repeat) { e.preventDefault(); marche = true; vy = -h * 1.02; vx = (w / 2 - x) * .8; n++; J.points(1); } },
            pas: dt => {
                if (marche) { vy += h * (1.75 + Math.min(.9, n * .012)) * dt; x += vx * dt; y += vy * dt; a += vx * dt * .02; } if (x < r || x > w - r) { x = borne(x, r, w - r); vx *= -.8; } if (y < r) { y = r; vy = Math.abs(vy) * .5; }
                const c = g.createLinearGradient(0, 0, 0, h); c.addColorStop(0, '#8FD3F0'); c.addColorStop(1, '#E3F4E0'); g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = '#7FBF7A'; for (let i = 0; i < 5; i++) rond(g, i * w / 4, sol + 10, w * .2, '#7FBF7A'); g.fillStyle = '#4FA35A'; g.fillRect(0, sol, w, h - sol);
                if (etoile) { g.fillStyle = '#fff'; J.emoji('⭐', etoile[0], etoile[1], 40); if (Math.hypot(x - etoile[0], y - etoile[1]) < r + 20) { etoile = null; J.points(5); mot = { t: '+5', v: 1 }; X.son(1175, .15); } }
                rond(g, x, sol + 8, r * borne(y / sol, .25, 1) * .8, '#0002'); g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#fff'; g.font = `${r * 2}px system-ui, sans-serif`; g.fillText('⚽', 0, r * .06); g.restore();
                if (!marche) { g.fillStyle = '#fff'; J.emoji('👆', x, y + r + 34 + Math.sin(performance.now() / 150) * 6, 38); } if (mot && (mot.v -= dt) > 0) texte(J, mot.t, w / 2, h * .16, 46, '#C2541B');
                if (y > sol) J.perdu();
            }
        };
    }

    const A = Jeux.ajouter;
    A('jongles', { ic: '🤹', nom: () => L('Jongles', 'Juggling', 'Embaixadinhas', 'Jonglieren'), aide: () => L('Touche le ballon pour le garder en l’air.', 'Tap the ball to keep it up.', 'Toque na bola e não deixe cair.', 'Tippe den Ball, damit er oben bleibt.'), base: 30, couleur: '#2E9E5B' }, jongles);
    A('basket', { ic: '🏀', nom: () => L('Basket', 'Hoops', 'Basquete', 'Basketball'), aide: () => L('Glisse vers le haut pour lancer. 40 secondes.', 'Swipe up to shoot. 40 seconds.', 'Deslize para cima. 40 segundos.', 'Wisch nach oben. 40 Sekunden.'), base: 40, couleur: '#C2541B' }, basket);
    A('billard', { ic: '🎱', nom: () => L('Billard', 'Pool', 'Sinuca', 'Billard'), aide: () => L('Tire en arrière, puis lâche. 12 coups.', 'Pull back, then release. 12 shots.', 'Puxe para trás e solte. 12 tacadas.', 'Zurückziehen, loslassen. 12 Stöße.'), base: 60, couleur: '#16805A' }, billard);
    A('pingpong', { ic: '🏓', nom: () => L('Ping-pong', 'Ping-pong', 'Pingue-pongue', 'Tischtennis'), aide: () => L('Glisse ta raquette sous la balle.', 'Slide your paddle under the ball.', 'Deslize a raquete até a bola.', 'Schieb den Schläger zum Ball.'), base: 35, couleur: '#1767B3' }, pingpong);
    A('flechettes', { ic: '🎯', nom: () => L('Fléchettes', 'Darts', 'Dardos', 'Darts'), aide: () => L('Touche quand la cible passe au centre.', 'Tap when the sight crosses the centre.', 'Toque quando a mira passar no centro.', 'Tippe, wenn das Visier in der Mitte ist.'), base: 160, couleur: '#7A4A21' }, flechettes);
    A('tirs', { cache: 1, ic: '🥅', nom: () => L('Tirs au but', 'Penalties', 'Pênaltis', 'Elfmeter'), aide: () => '', base: 60, couleur: '#1767B3', b: { forme: 6 } }, { lancer: () => Foot.tirs() });
})();
