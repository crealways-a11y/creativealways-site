(() => {
const D = document, $ = (s, c = D) => c.querySelector(s), $$ = (s, c = D) => [...c.querySelectorAll(s)];
const C = JSON.parse($('#cfg').textContent), R = C.r;
D.documentElement.classList.add('js');
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const ev = (n, p = {}) => {
  (window.dataLayer = window.dataLayer || []).push({ event: n, ...p });
  if (window.gtag) gtag('event', n, p);
  if (n === 'generate_lead') {
    if (window.fbq) fbq('track', 'Lead');
    if (window.lintrk && C.li_conv) lintrk('track', { conversion_id: C.li_conv });
  }
};
const anda = f => D.startViewTransition && !calmo ? D.startViewTransition(f) : f();
const el = (t, txt) => { const e = D.createElement(t); if (txt) e.textContent = txt; return e; };

/* frase que acende com a rolagem */
const fr = $('.frase p'), ws = fr ? $$('span', fr) : [];
const frase = () => {
  if (!fr) return;
  const b = fr.getBoundingClientRect(), h = innerHeight, p = calmo ? 2 : (h * .86 - b.top) / (h * .42 + b.height * .55);
  ws.forEach((w, i) => w.classList.toggle('on', p > (i + .4) / ws.length));
};

/* topo, menu e barra fixa do celular */
const top = $('.top'), mn = $('.mn'), mb = $('.mb'), fixo = $('.fixo');
let y0 = scrollY;
const rola = () => {
  const y = scrollY;
  if (Math.abs(y - y0) > 6) { top.classList.toggle('some', y > y0 && y > 240 && !mn.classList.contains('on')); y0 = y; }
  if (fixo) fixo.classList.toggle('on', y > 520 && innerHeight + y < D.body.scrollHeight - 260);
  frase();
};
const menu = a => {
  mn.classList.toggle('on', a); mn.inert = !a;
  mb.setAttribute('aria-expanded', a); mb.firstChild.textContent = a ? 'Fechar' : 'Menu';
  D.body.style.overflow = a ? 'hidden' : '';
};
menu(false);
mb.onclick = () => menu(!mn.classList.contains('on'));
addEventListener('keydown', e => { if (e.key === 'Escape' && mn.classList.contains('on')) { menu(false); mb.focus(); } });
$$('a', mn).forEach(a => a.addEventListener('click', () => menu(false)));
matchMedia('(min-width:901px)').addEventListener('change', () => menu(false));
addEventListener('scroll', rola, { passive: true });
rola();

/* o código da NR viaja da lista para a ficha do curso */
D.addEventListener('click', e => {
  const a = e.target.closest('.cat a');
  if (!a) return;
  $$('.cat b').forEach(b => b.style.viewTransitionName = '');
  const c = $('.fic .cod');
  if (c) c.style.viewTransitionName = 'none';
  $('b', a).style.viewTransitionName = 'curso';
});
addEventListener('pagereveal', e => {
  if (!e.viewTransition || $('.fic .cod') || !window.navigation?.activation?.from) return;
  const u = navigation.activation.from.url, a = $$('.cat a').find(a => a.href === u && a.offsetParent);
  if (!a) return;
  const b = $('b', a);
  b.style.viewTransitionName = 'curso';
  e.viewTransition.finished.then(() => b.style.viewTransitionName = '');
});

/* busca de treinamentos */
let idx;
const dados = () => idx || (idx = fetch(R + 'cursos.json').then(r => r.json()).then(l => l.map(c => ({ ...c, k: ' ' + norm([c.c, c.n, c.b].join(' ')) + ' ' }))));
const acha = (l, q) => {
  const t = norm(q).replace(/\bnr ?0?(\d{1,2})\b/g, (m, n) => 'nr' + +n).split(' ').filter(w => w !== 'nr');
  return l.filter(c => {
    const nrs = [...c.k.matchAll(/ nr 0?(\d+)(?= )/g)].map(m => m[1]);
    return t.every(w => /^nr\d+$/.test(w) ? nrs.includes(w.slice(2)) : /^\d+$/.test(w) ? nrs.includes(String(+w)) : c.k.includes(w));
  });
};
if ($('[data-busca]')) addEventListener('load', () => setTimeout(dados, 300)); // lista pronta antes de digitar
$$('[data-busca]').forEach(bx => {
  const i = $('input', bx), r = $('.res', bx);
  let at = -1;
  const fecha = () => { r.hidden = true; i.setAttribute('aria-expanded', 'false'); };
  i.addEventListener('focus', dados, { once: true });
  i.addEventListener('input', async () => {
    const q = i.value.trim();
    if (q.length < 2) return fecha();
    const l = acha(await dados(), q).slice(0, 7);
    if (q !== i.value.trim()) return;
    at = -1; r.innerHTML = '';
    l.forEach(c => { const a = el('a'); a.href = R + 'treinamentos/' + c.s + '/'; a.append(el('b', c.c || 'Curso'), el('span', c.n)); r.append(a); });
    if (!l.length) { const p = el('p', 'Não achamos esse treinamento na lista. '), a = el('a', 'Pergunte à Advance'); a.href = R + 'solicitar-proposta/'; p.append(a); r.append(p); }
    r.hidden = false; i.setAttribute('aria-expanded', 'true');
  });
  bx.addEventListener('keydown', e => {
    const as = $$(':scope > a', r);
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && as.length && !r.hidden) {
      e.preventDefault();
      at = (at + (e.key === 'ArrowDown' ? 1 : -1) + as.length) % as.length;
      as.forEach((a, k) => a.classList.toggle('on', k === at));
      as[at].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && e.target === i) {
      e.preventDefault();
      const a = as[at < 0 ? 0 : at];
      if (a && !r.hidden) location.href = a.href;
    } else if (e.key === 'Escape') fecha();
  });
  D.addEventListener('click', e => { if (!bx.contains(e.target)) fecha(); });
});

/* por treinamento ou por setor */
const ex = $('[data-exp]');
if (ex) {
  const tb = $$('[role=tab]', ex), pn = $$('[role=tabpanel]', ex), ft = $('.foto', ex);
  const foto = k => {
    const n = $(`picture[data-k="${k}"]`, ft), a = $('picture.on', ft);
    if (!n || n === a) return;
    $$('.ant', ft).forEach(x => x.classList.remove('ant'));
    if (a) { a.classList.remove('on'); a.classList.add('ant'); }
    $('img', n).loading = 'eager';
    void n.offsetWidth;
    n.classList.add('on');
  };
  const aba = i => {
    tb.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; pn[k].hidden = k !== i; });
    foto($('a', pn[i]).dataset.k);
  };
  tb.forEach((t, i) => {
    t.onclick = () => aba(i);
    t.onkeydown = e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const j = (i + 1) % 2; aba(j); tb[j].focus(); } };
  });
  $$('a[data-k]', ex).forEach(a => ['mouseenter', 'focus'].forEach(n => a.addEventListener(n, () => foto(a.dataset.k))));
}

/* catálogo com filtro */
const fl = $('[data-fil]');
if (fl) {
  const bs = $$('button', fl), gs = $$('.gr'), q = $('#filtro'), nada = $('#nada');
  let cat = 'nrs';
  const mostra = (k, hist) => {
    cat = k;
    bs.forEach(b => b.setAttribute('aria-pressed', b.dataset.c === k));
    gs.forEach(g => { g.hidden = g.id !== k; $$('li', g).forEach(l => l.hidden = false); });
    nada.hidden = true;
    if (hist) history.replaceState(null, '', k === 'nrs' ? location.pathname : '?c=' + k);
  };
  bs.forEach(b => b.onclick = () => { q.value = ''; anda(() => mostra(b.dataset.c, 1)); });
  q.oninput = async () => {
    const v = q.value.trim();
    if (v.length < 2) return mostra(cat);
    const ok = new Set(acha(await dados(), v).map(c => c.s)), vi = new Set();
    if (v !== q.value.trim()) return;
    bs.forEach(b => b.setAttribute('aria-pressed', 'false'));
    gs.forEach(g => {
      let m = 0;
      $$('li', g).forEach(l => { const s = l.dataset.s, h = ok.has(s) && !vi.has(s); l.hidden = !h; if (h) { vi.add(s); m++; } });
      g.hidden = !m;
    });
    nada.hidden = !!vi.size;
  };
  const k = new URLSearchParams(location.search).get('c');
  mostra(gs.some(g => g.id === k) ? k : 'nrs');
}

/* mapas só carregam quando a pessoa abre a unidade */
const mapa = m => {
  if (!m || $('iframe', m)) return;
  const f = el('iframe');
  f.src = 'https://www.google.com/maps?output=embed&q=' + encodeURIComponent(m.dataset.q);
  f.title = 'Mapa da unidade ' + m.dataset.n;
  f.loading = 'lazy';
  m.append(f);
};
$$('.acc details').forEach(d => {
  if (location.hash === '#' + d.id) { $$('.acc details').forEach(x => x.open = x === d); }
  d.addEventListener('toggle', () => { if (d.open) mapa($('.mapa', d)); });
});
$$('.acc details[open] .mapa').forEach(m => new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { mapa(m); o.disconnect(); } }, { rootMargin: '200px' }).observe(m));

/* agenda: lê uma planilha simples (CSV) que a equipe atualiza */
const ag = $('[data-agenda]');
if (ag) {
  const li = $('.ag', ag), vz = $('.vaz', ag), bs = $$('.fil button', ag), cc = $('#so-curso');
  let T = [], cs = [], un = '', cu = new URLSearchParams(location.search).get('curso') || '';
  const lin = s => {
    const o = []; let v = '', a = 0;
    for (const c of s) { if (c === '"') a = !a; else if (c === ',' && !a) { o.push(v); v = ''; } else v += c; }
    o.push(v);
    return o.map(x => x.trim());
  };
  const nome = s => { const c = cs.find(x => x.s === s); return !c ? s : !c.c ? c.n : c.c + (/\d/.test(c.c) ? ' ' : ': ') + c.n; };
  const pinta = () => {
    const l = T.filter(t => (!un || t.unidade === un) && (!cu || t.treinamento === cu));
    li.innerHTML = '';
    l.forEach(t => {
      const d = new Date(t.data + 'T12:00'), a = el('a'), tm = el('time'), i = el('li');
      a.href = R + 'agendamento/?curso=' + t.treinamento + '&unidade=' + t.unidade;
      tm.dateTime = t.data + 'T' + t.hora;
      tm.textContent = d.getDate() + ' ' + ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'][d.getMonth()];
      tm.append(el('small', ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'][d.getDay()] + ', ' + t.hora.replace(/^0/, '').replace(':00', 'h').replace(':', 'h')));
      a.append(tm, el('strong', nome(t.treinamento)), el('span', C.un[t.unidade] || t.unidade), el('span', t.modalidade));
      i.append(a); li.append(i);
    });
    li.hidden = !l.length; vz.hidden = !!l.length; cc.hidden = !cu;
    if (cu) $('b', cc).textContent = nome(cu);
  };
  bs.forEach(b => b.onclick = () => { un = b.dataset.u; bs.forEach(x => x.setAttribute('aria-pressed', x === b)); anda(pinta); });
  $('button', cc).onclick = () => { cu = ''; history.replaceState(null, '', location.pathname); anda(pinta); };
  Promise.all([fetch(C.agenda || R + 'agenda.csv').then(r => r.ok ? r.text() : Promise.reject()), dados()]).then(([t, c]) => {
    cs = c;
    const [h, ...ls] = t.trim().split(/\r?\n/).map(lin), hj = new Date().toLocaleDateString('sv');
    T = ls.map(l => Object.fromEntries(h.map((k, i) => [k, l[i] || '']))).filter(t => t.data >= hj).sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora));
    pinta();
  }).catch(() => { li.hidden = true; vz.hidden = false; });
}

/* formulários */
$$('input[type=tel]').forEach(i => i.addEventListener('input', () => {
  const v = i.value.replace(/\D/g, '').slice(0, 11);
  i.value = v.length > 10 ? v.replace(/(..)(.{5})(.+)/, '($1) $2-$3') : v.length > 6 ? v.replace(/(..)(.{4})(.+)/, '($1) $2-$3') : v.length > 2 ? v.replace(/(..)(.+)/, '($1) $2') : v;
}));
const msg = i => {
  const v = i.value.trim();
  if (i.required && !v) return i.dataset.m || 'Preencha este campo.';
  if (v && i.type === 'email' && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v)) return 'Confira o e-mail. O formato é nome@empresa.com.br.';
  if (v && i.type === 'tel' && v.replace(/\D/g, '').length < 10) return 'Digite o telefone com DDD.';
  return '';
};
const ver = i => {
  const m = msg(i);
  let e = $('#e-' + i.id);
  if (m && !e) { e = el('p'); e.className = 'er'; e.id = 'e-' + i.id; i.after(e); i.setAttribute('aria-describedby', e.id); }
  if (e) { e.textContent = m; e.hidden = !m; }
  i.setAttribute('aria-invalid', !!m);
  return !m;
};
const valida = f => {
  const r = $$('input,select,textarea', f).filter(i => i.id && !ver(i));
  if (r[0]) r[0].focus();
  return !r.length;
};
// o aviso some ao corrigir o campo, nunca ao sair dele: sumir no clique tiraria o botão do lugar
['input', 'change'].forEach(t => D.addEventListener(t, e => { if (e.target.matches('.fo [aria-invalid=true]') && !msg(e.target)) ver(e.target); }));
const q0 = new URLSearchParams(location.search);
['curso', 'unidade'].forEach(k => { const s = $(`select[name=${k}]`), v = q0.get(k); if (s && v && [...s.options].some(o => o.value === v)) s.value = v; });
$$('form[data-api]').forEach(f => f.addEventListener('submit', async e => {
  e.preventDefault();
  if (!valida(f)) return;
  const b = $('button[type=submit]', f), t = b.textContent, ok = $('#' + f.dataset.ok), er = $('.geral', f);
  b.disabled = true; b.textContent = 'Enviando'; er.hidden = true;
  try {
    if (C.previa) await new Promise(r => setTimeout(r, 500));
    else {
      const d = new FormData(f);
      d.append('tipo', f.dataset.api);
      const r = await fetch(R + 'api/enviar.php', { method: 'POST', body: d });
      if (!r.ok || !(await r.json()).ok) throw 0;
      ev('generate_lead', { form: f.dataset.api });
    }
    anda(() => { f.hidden = true; ok.hidden = false; ok.focus(); });
  } catch { er.hidden = false; }
  b.disabled = false; b.textContent = t;
}));
$$('input[name=quer]').forEach(i => i.onchange = () => anda(() => { $('#f-prog').hidden = i.value !== 'sim'; $('#n-prog').hidden = i.value !== 'nao'; }));

/* agendamento em três etapas */
const gd = $('[data-etapas]');
if (gd) {
  const et = $$('.et', gd), mk = $$('.eta li', gd), f = $('form', et[0]);
  let at = 0;
  const tx = n => { const s = f.elements[n]; return s.tagName === 'SELECT' ? s.options[s.selectedIndex].text : s.value.trim(); };
  const monta = () => {
    const a = 'Solicitação de treinamento: ' + tx('curso') + ', ' + tx('empresa'), E = encodeURIComponent;
    const c = ['Olá, equipe de Agendamentos.', '', 'Solicitamos o treinamento abaixo. A planilha padrão preenchida segue em anexo.', '', 'Empresa: ' + tx('empresa'), 'Treinamento: ' + tx('curso'), 'Unidade: ' + tx('unidade'), 'Modalidade: ' + tx('modalidade'), 'Contato: ' + tx('contato') + ', ' + tx('telefone'), '', 'Aguardamos a confirmação da turma.'].join('\r\n');
    $('#ab').href = `mailto:${C.ag}?subject=${E(a)}&body=${E(c)}`;
    $('#gm').href = `https://mail.google.com/mail/?view=cm&fs=1&to=${C.ag}&su=${E(a)}&body=${E(c)}`;
    $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(`Para: ${C.ag}\nAssunto: ${a}\n\n${c}`); $('#cp').textContent = 'Texto copiado'; } catch { $('#cp').textContent = 'Não foi possível copiar'; } };
    $('#resumo').textContent = [tx('curso'), tx('unidade'), tx('modalidade')].join(', ');
  };
  const vai = n => {
    at = n;
    et.forEach((x, i) => { x.hidden = i !== n; x.classList.toggle('entra', i === n); });
    mk.forEach((m, i) => { m.className = i < n ? 'ok' : i === n ? 'on' : ''; i === n ? m.setAttribute('aria-current', 'step') : m.removeAttribute('aria-current'); });
    if (n === 2) monta();
    gd.scrollIntoView({ block: 'start' });
    $('h2', et[n]).focus({ preventScroll: true });
  };
  f.onsubmit = e => { e.preventDefault(); if (valida(f)) vai(1); };
  const ck = $('#cheia'), px = $('#prox');
  ck.onchange = () => px.disabled = !ck.checked;
  px.disabled = !ck.checked;
  px.onclick = () => vai(2);
  $$('[data-volta]', gd).forEach(b => b.onclick = () => vai(at - 1));
  $('#bx').addEventListener('click', () => ev('download_planilha'));
  $$('#ab,#gm').forEach(a => a.addEventListener('click', () => { ev('abrir_email_agendamento'); $('#dep').hidden = false; }));
}
D.addEventListener('click', e => {
  const a = e.target.closest('a');
  if (!a) return;
  if (a.href.includes('wa.me')) ev('click_whatsapp');
  else if (a.href.startsWith('tel:')) ev('click_telefone');
});

/* medição (Google, Meta, LinkedIn): só liga depois do aceite */
const js = u => { const s = el('script'); s.async = true; s.src = u; D.head.append(s); };
const liga = () => {
  if (C.gtag) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date()); gtag('config', C.gtag);
    js('https://www.googletagmanager.com/gtag/js?id=' + C.gtag);
  }
  if (C.meta) {
    const n = window.fbq = function () { n.callMethod ? n.callMethod(...arguments) : n.queue.push(arguments); };
    window._fbq = n; n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
    js('https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', C.meta); fbq('track', 'PageView');
  }
  if (C.linkedin) {
    window._linkedin_data_partner_ids = [C.linkedin];
    window.lintrk = function (a, b) { lintrk.q.push([a, b]); };
    lintrk.q = [];
    js('https://snap.licdn.com/li.lms-analytics/insight.min.js');
  }
};
const lg = $('.lgpd');
if (!C.previa && (C.gtag || C.meta || C.linkedin)) {
  const v = localStorage.getItem('medicao');
  if (v === 'sim') liga(); else if (!v) lg.hidden = false;
  $$('button', lg).forEach(b => b.onclick = () => { localStorage.setItem('medicao', b.value); lg.hidden = true; if (b.value === 'sim') liga(); });
}
})();
