// Portugolino: a tela. Troca de mundo e fase, editor colorido, botão Rodar e progresso salvo.
{
const $ = i => document.getElementById(i), esc = t => t.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const CHAVE = 'portugolino', calmo = matchMedia('(prefers-reduced-motion:reduce)');
let S = { v: 'mapa', m: 0, mod: 0, at: 0, nome: '', bicho: 'Nina', pronto: false, aberto: false, cod: {}, ok: {}, tent: {}, vel: 1, som: true, tema: null };
let A, passo = 0, cfg, mundo, rodando = null, dicas = 0;
const M = () => MUNDOS[A ? A.m : 0], F = () => A, id = () => A.id;
const feitas = i => TRILHA[i].ats.filter(a => S.ok[a.id]).length, completo = i => feitas(i) === TRILHA[i].ats.length;
const liberado = i => S.aberto || i === 0 || feitas(i) > 0 || completo(i - 1);
const nome = () => esc(S.nome.trim() || 'amigo');
const guarda = () => { try { localStorage.setItem(CHAVE, JSON.stringify(S)); } catch {} };
const salva = () => { guarda(); window.claude?.hot?.snapshot(() => S); agenda(); };

// ----- conta: login e progresso na planilha -----
let espera = 0, enviando = false, zerar = false;
const progresso = () => ({ ok: S.ok, tent: S.tent, cod: S.cod });
const resumo = () => JSON.stringify([progresso(), S.bicho]);
const nuvem = t => { $('nuvem').textContent = t; };
async function pede(corpo) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 30000);
  try { const r = await fetch(API, { method: 'POST', body: JSON.stringify(corpo), signal: c.signal }); return await r.json(); }
  catch { return { erro: 'Sem conexão agora. Confira a internet e tente de novo.', rede: true }; }
  finally { clearTimeout(t); }
}
const cred = () => ({ usuario: S.conta.usuario, token: S.conta.token });
// S.enviado = o que a planilha já tem; só envia quando muda
function agenda() { if (!API || !S.conta || resumo() === S.enviado) return; nuvem('Salvando…'); clearTimeout(espera); espera = setTimeout(envia, 2500); }
async function envia() {
  clearTimeout(espera);
  if (!S.conta || (resumo() === S.enviado && !zerar)) return true;
  if (enviando) { espera = setTimeout(envia, 1500); return false; }
  enviando = true; const foi = resumo(), quem = S.conta.token, z = zerar;
  const r = await pede({ acao: 'salvar', ...cred(), estado: progresso(), bicho: S.bicho, zerar: z }); enviando = false;
  if (S.conta?.token !== quem) return false;
  if (r.fora) { saiu(r.erro); return false; }
  if (!r.ok) { nuvem('Sem conexão: guardado neste aparelho'); espera = setTimeout(envia, 20000); return false; }
  if (z) zerar = false; S.enviado = foi; guarda(); nuvem('Progresso salvo'); agenda(); return true;
}
addEventListener('pagehide', () => { if (API && S.conta && resumo() !== S.enviado) navigator.sendBeacon?.(API, JSON.stringify({ acao: 'salvar', ...cred(), estado: progresso(), bicho: S.bicho, zerar })); });
function recebe(a, token) {
  S.conta = { usuario: a.usuario, token }; S.nome = a.nome; if (BICHOS[a.bicho]) S.bicho = a.bicho;
  S.ok = a.estado.ok || {}; S.tent = a.estado.tent || {}; S.cod = a.estado.cod || {}; S.pronto = true; S.enviado = resumo(); guarda(); nuvem('Progresso salvo');
}
let recado = '';
function saiu(msg = '') { clearTimeout(espera); S = { ...S, conta: null, enviado: '', nome: '', bicho: 'Nina', pronto: false, aberto: false, ok: {}, tent: {}, cod: {}, mod: 0, at: 0 }; zerar = false; recado = msg; modo = 'entrar'; guarda(); ir('oi'); }
async function retoma() {
  const antes = resumo(), pendente = antes !== S.enviado, r = await pede({ acao: 'carregar', ...cred() });
  if (r.fora) return saiu(r.erro);
  if (!r.ok) return nuvem('Sem conexão: guardado neste aparelho');
  if (pendente || resumo() !== antes) { S.ok = { ...r.aluno.estado.ok, ...S.ok }; S.cod = { ...r.aluno.estado.cod, ...S.cod }; for (const [k, v] of Object.entries(r.aluno.estado.tent || {})) S.tent[k] = Math.max(v, S.tent[k] || 0); salva(); }
  else recebe(r.aluno, S.conta.token);
  if (S.v === 'mapa') mapa();
}
let modo = 'criar';

// ----- tema -----
const escuroPadrao = matchMedia('(prefers-color-scheme:dark)');
const tema = () => { const t = S.tema || document.documentElement.dataset.theme || (escuroPadrao.matches ? 'dark' : 'light'); document.documentElement.classList.toggle('dark', t === 'dark'); };
const obsTema = new MutationObserver(tema); obsTema.observe(document.documentElement, { attributeFilter: ['data-theme'] });
escuroPadrao.addEventListener('change', tema);
$('theme-btn').onclick = () => { S.tema = document.documentElement.classList.contains('dark') ? 'light' : 'dark'; tema(); salva(); };

// ----- som (só efeitos curtos) -----
let ac;
function som(tipo) {
  if (!S.som) return;
  try {
    ac ||= new AudioContext();
    ({ ding: [880], venceu: [523, 659, 784, 1047], erro: [220, 175] })[tipo].forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .12;
      o.type = 'triangle'; o.frequency.value = f; o.connect(g).connect(ac.destination);
      g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .35); o.start(t); o.stop(t + .36);
    });
  } catch {}
}

// ----- animação -----
function anda(ms, fn) {
  const r = rodando; ms = calmo.matches ? Math.min(ms, 120) : ms / S.vel;
  return new Promise((ok, no) => {
    let t0; const q = t => {
      if (r && r.parou) return no(new Parou());
      t0 ??= t; const k = Math.min(1, (t - t0) / ms);
      fn(k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);
      k < 1 ? requestAnimationFrame(q) : ok();
    }; requestAnimationFrame(q);
  });
}
const treme = () => { const c = $('cena'); c.classList.remove('treme'); void c.offsetWidth; c.classList.add('treme'); };
function cena() { $('palco').setAttribute('viewBox', M().vb); $('cena').className = 'cena ' + M().id; $('fala').textContent = ''; $('confete').innerHTML = ''; mundo = M().criar($('palco'), cfg, { anda, treme, som }); }

// ----- editor -----
const ed = $('codigo');
const CHAVES = new Set(RESERVADAS);
function pinta() {
  $('cor').innerHTML = ed.value.split('\n').map(l => l.replace(/(\/\/.*)|("[^"]*"?)|(\d+)|([\p{L}_][\p{L}\d_]*)|([^\p{L}\d_"/]+|.)/gu, (t, o, s, n, w) => {
    const k = o ? 'o' : s ? 's' : n ? 'n' : w ? (CHAVES.has(semAcento(w)) ? 'k' : Object.keys({ ...mundo.comandos, ...mundo.sensores, ...mundo.constantes }).some(x => semAcento(x) === semAcento(w)) ? 'c' : '') : '';
    return k ? `<span class="${k}">${esc(t)}</span>` : esc(t);
  })).join('\n') + '\n';
  $('nums').textContent = ed.value.split('\n').map((_, i) => i + 1).join('\n') + '\n';
  ed.parentNode.style.minHeight = Math.min(14, Math.max(7, ed.value.split('\n').length + 1)) * 28 + 'px'; rola();
}
let marcada = 0;
function marca(n, ruim) { marcada = n; $('marca').style.display = n ? 'block' : 'none'; $('marca').classList.toggle('ruim', !!ruim); rola(); }
function rola() { $('cor').scrollTop = $('nums').scrollTop = ed.scrollTop; $('cor').scrollLeft = ed.scrollLeft; $('marca').style.top = (marcada - 1) * 28 - ed.scrollTop + 'px'; }
ed.onscroll = rola;
ed.oninput = () => { if (A.tipo === 'fase') S.cod[id()] = ed.value; marca(0); pinta(); guia(); salva(); };
const toque = matchMedia('(pointer:coarse)');
function insere(t) { if (!toque.matches) ed.focus(); if (toque.matches || !document.execCommand('insertText', false, t)) { ed.setRangeText(t, ed.selectionStart, ed.selectionEnd, 'end'); ed.oninput(); } }
ed.onkeydown = e => {
  if (e.key !== 'Enter' || e.isComposing) return;
  e.preventDefault();
  if (e.ctrlKey || e.metaKey) return rodar();
  const l = ed.value.slice(0, ed.selectionStart).split('\n').pop(), r = l.match(/^ */)[0];
  insere('\n' + r + (/^\s*(repita|enquanto|se|sen[aã]o|para)\b/i.test(l) ? '  ' : ''));
};
function poeComando(t) {
  if (rodando) return;
  const v = ed.value, i = ed.selectionStart, ini = v.lastIndexOf('\n', i - 1) + 1; let fim = v.indexOf('\n', i); if (fim < 0) fim = v.length;
  const l = v.slice(ini, fim), rec = l.match(/^ */)[0], bloco = t.split('\n').map(x => rec + x).join('\n');
  ed.setSelectionRange(l.trim() ? fim : ini, fim); insere((l.trim() ? '\n' : '') + bloco);
  if (t.includes('\n')) { const p = ed.selectionStart - (rec + 'fim').length - 1; ed.setSelectionRange(p, p); }
}

// ----- voz: a Lila lê em voz alta quando o aparelho tem voz em português -----
const voz = () => { try { return speechSynthesis.getVoices().find(v => /^pt[-_]BR/i.test(v.lang)) || speechSynthesis.getVoices().find(v => /^pt/i.test(v.lang)); } catch {} };
const mostraVoz = () => { $('ouvir').hidden = !voz(); }; try { speechSynthesis.addEventListener('voiceschanged', mostraVoz); } catch {}
const cala = () => { try { speechSynthesis.cancel(); } catch {} };
$('ouvir').onclick = () => { cala(); const u = new SpeechSynthesisUtterance($('texto').textContent.replace(/<-/g, ' recebe ').replace(/\(\)/g, '')); u.voice = voz(); u.lang = 'pt-BR'; u.rate = .95; speechSynthesis.speak(u); };

// ----- aula -----
$('lila').innerHTML = LILA;
function aviso(txt, tipo = '', botao) {
  const a = $('aviso'); a.className = txt ? 'aviso ' + tipo : ''; a.textContent = txt;
  if (botao) { const b = document.createElement('button'); b.id = 'continuar'; b.textContent = botao[0]; b.onclick = botao[1]; a.append(b); }
  if (txt) a.scrollIntoView({ block: 'nearest' });
}
const editavel = () => A && (A.tipo === 'fase' || A.tipo === 'guia');
function para() { if (rodando) rodando.parou = true; rodando = null; $('rodar').textContent = 'Rodar'; ed.readOnly = !editavel(); }
function menus() {
  const livre = S.v === 'livre', mod = TRILHA[S.mod];
  $('mundos').hidden = !livre; $('fases').hidden = livre;
  $('modulo').textContent = livre ? 'Brincar livre' : `Módulo ${S.mod + 1}: ${mod.nome}`;
  $('mundos').innerHTML = MUNDOS.map((m, i) => `<button data-i="${i}" aria-pressed="${i === S.m}">${m.nome}</button>`).join('');
  $('fases').innerHTML = mod.ats.map((a, i) => `<button data-i="${i}" class="${S.ok[a.id] ? 'feita' : ''}" ${i === S.at ? 'aria-current="step"' : ''} ${podeAt(i) ? '' : 'disabled'} aria-label="Atividade ${i + 1}: ${a.t}${S.ok[a.id] ? ' (feita)' : ''}">${i + 1}</button>`).join('');
  $('vel').textContent = ['', 'Ritmo normal', 'Ritmo rápido', 'Ritmo turbo'][S.vel]; $('som').textContent = S.som ? 'Som ligado' : 'Som desligado';
}
const podeAt = i => { const l = TRILHA[S.mod].ats; return S.aberto || i === 0 || !!S.ok[l[i].id] || !!S.ok[l[i - 1].id]; };
const GERAIS = { 'repita 3 vezes\n  \nfim': 'repete o que está dentro', 'se andar = 3 então\n  \nsenão\n  \nfim': 'escolhe um caminho', 'enquanto andar < 3 faça\n  \nfim': 'repete enquanto for verdade', 'para i de 1 até 5 faça\n  \nfim': 'conta de um número até outro', 'numero <- 3': 'guarda um valor em uma variável', 'escreva("oi")': 'mostra um recado na cena' };
function gerais() {
  if (A.m === 0) return GERAIS;
  const s = Object.keys(M().sensores)[0]; return Object.fromEntries(Object.entries(GERAIS).map(([k, v]) => [k.replace(/andar [=<] 3/, s), v]));
}
const fala = x => { $('texto').innerHTML = x.replace('{nome}', nome()); };
const embaralha = l => { const b = l.map(v => [Math.random(), v]).sort((a, c) => a[0] - c[0]).map(v => v[1]); return l.length > 1 && b.join('\n') === l.join('\n') ? embaralha(l) : b; };
let pecas = [], usadas = [];
function chips() {
  const c = $('chips'); c.className = 'chips ' + A.tipo; c.hidden = A.tipo === 'ver';
  if (A.tipo === 'quiz') c.innerHTML = A.op.map((o, i) => `<button data-op="${i}">${o}</button>`).join('');
  else if (A.tipo === 'ordem') c.innerHTML = pecas.map((o, i) => `<button data-p="${i}" ${usadas.includes(i) ? 'disabled' : ''}>${esc(o.trim())}</button>`).join('');
  else if (A.tipo !== 'ver') c.innerHTML = (A.b || [...Object.keys(M().botoes), ...Object.keys(gerais())]).map(b => `<button data-c="${esc(b)}" aria-label="Colocar ${esc(b.split('\n')[0])}">${esc(b.split('\n')[0])}</button>`).join('');
}
function guia() {
  document.querySelectorAll('.pisca').forEach(e => e.classList.remove('pisca'));
  if (!A || A.tipo !== 'guia') return;
  while (A.passos[passo].ok && A.passos[passo].ok(ed.value)) passo++;
  const p = A.passos[passo]; fala(p.x); document.querySelector(p.alvo)?.classList.add('pisca');
}
function abreAula() {
  A = S.v === 'livre' ? { ...MUNDOS[S.m].fases.at(-1), tipo: 'fase', m: S.m, id: `${MUNDOS[S.m].id}-${MUNDOS[S.m].fases.length - 1}` } : TRILHA[S.mod].ats[S.at];
  para(); cfg = A.cfg(); dicas = 0; passo = 0; usadas = []; pecas = A.tipo === 'ordem' ? embaralha(A.sol.split('\n')) : [];
  cena(); menus(); aviso(''); marca(0); chips();
  $('titulo').textContent = A.t; if (A.x) fala(A.x);
  $('ajuda').innerHTML = Object.entries({ ...M().botoes, ...M().sensores, ...gerais() }).map(([k, v]) => `<dt><code>${esc(k.replace(/\n\s*/g, ' … ').replace(/( … )+/g, ' … '))}</code></dt><dd>${v}</dd>`).join('');
  const q = A.tipo === 'quiz';
  $('app').classList.toggle('pergunta', q); $('todos').hidden = A.tipo !== 'fase'; $('editor').hidden = q && !A.cod; $('rodar').hidden = q; $('recomecar').hidden = q || A.tipo === 'ver';
  $('desfazer').hidden = A.tipo !== 'ordem'; $('dica').hidden = !A.d;
  ed.placeholder = A.tipo === 'ordem' ? 'Toque nas peças para montar' : 'Escreva aqui ou toque nos comandos';
  ed.value = { ver: A.sol, quiz: A.cod || '', guia: '', ordem: '' }[A.tipo] ?? (S.cod[id()] || A.ini || '');
  ed.setSelectionRange(ed.value.length, ed.value.length); pinta(); guia(); salva();
}
$('mundos').onclick = e => { const b = e.target.closest('button'); if (b) { S.m = +b.dataset.i; abreAula(); } };
$('fases').onclick = e => { const b = e.target.closest('button'); if (b) { S.at = +b.dataset.i; ir('aula'); } };
const montaPecas = () => { ed.value = usadas.map(i => pecas[i]).join('\n'); marca(0); aviso(''); chips(); pinta(); };
$('chips').onclick = e => {
  const b = e.target.closest('button'); if (!b || rodando) return;
  if (b.dataset.c) return poeComando(b.dataset.c);
  if (b.dataset.p) { usadas.push(+b.dataset.p); return montaPecas(); }
  if (+b.dataset.op !== A.certo) { b.disabled = true; b.classList.add('nao'); som('erro'); tentou(); return aviso('Ainda não! Pense mais um pouquinho e tente outra.', 'erro'); }
  $('chips').querySelectorAll('button').forEach(x => { x.disabled = true; }); b.classList.add('sim');
  A.cod ? rodar() : venceu(A.depois);
};
$('desfazer').onclick = () => { if (!rodando) { usadas.pop(); montaPecas(); } };
$('recomecar').onclick = () => {
  para(); cfg = A.cfg(); cena(); marca(0); aviso('');
  if (A.tipo === 'ordem') { usadas = []; montaPecas(); }
  if (A.tipo === 'guia') { passo = 0; ed.value = ''; pinta(); guia(); }
  if (A.ini && !ed.value.trim()) { ed.value = A.ini; pinta(); }
};
$('vel').onclick = () => { S.vel = S.vel % 3 + 1; menus(); salva(); };
$('som').onclick = () => { S.som = !S.som; menus(); salva(); };
$('dica').onclick = () => dicas++ ? aviso('Uma resposta possível:\n\n' + A.sol) : aviso(A.d + '\n\nSe ainda estiver difícil, toque em Dica de novo para ver a resposta.');
$('rodar').onclick = () => rodando ? (para(), marca(0), cena(), aviso('')) : rodar();

function festa() { const c = ['#e8435f', '#ffc531', '#3d5bd9', '#17a398', '#fff']; return Array.from({ length: 50 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${c[i % 5]};--dx:${sorteia(-80, 80)}px;animation-delay:${Math.random() * .8}s"></i>`).join(''); }
const tentou = () => { S.tent[id()] = (S.tent[id()] || 0) + 1; salva(); };
const falhou = t => { tentou(); som('erro'); aviso(t, 'erro'); };
function venceu(txt) {
  const nova = !completo(S.mod); S.ok[id()] = 1; salva(); menus(); som('venceu');
  if (A.tipo !== 'ver') $('confete').innerHTML = festa();
  guiaFim();
  const fim = S.at === TRILHA[S.mod].ats.length - 1;
  aviso(txt, 'certo', [fim ? (completo(S.mod) && nova ? 'Pegar minha figurinha' : 'Terminar módulo') : 'Continuar', () => { if (fim) ir(completo(S.mod) ? 'figurinha' : 'mapa'); else { S.at++; ir('aula'); } }]);
}
const guiaFim = () => document.querySelectorAll('.pisca').forEach(e => e.classList.remove('pisca'));
async function rodar() {
  if (rodando) return;
  const f = A, r = { parou: false }; cala(); cena(); marca(0); aviso('');
  if (!ed.value.trim()) return aviso('Coloque pelo menos uma ordem antes de rodar.', 'erro');
  try {
    const arv = montar(ed.value, mundo);
    rodando = r; $('rodar').textContent = 'Parar'; ed.readOnly = true;
    if (innerWidth <= 820) scrollTo({ top: 0 });
    await executar(arv, mundo, {
      linha: n => { marca(n); const y = (n - 1) * 28; if (y < ed.scrollTop || y > ed.scrollTop + ed.clientHeight - 28) ed.scrollTop = y - 56; },
      confere: () => { if (r.parou) throw new Parou(); },
      falar: async t => { $('fala').textContent = t; await anda(1100, () => {}); },
    });
    marca(0);
    if (f.livre || f.tipo === 'ver' || f.tipo === 'quiz') {
      await anda(200, () => {}); para();
      return f.livre ? aviso('Seu programa terminou! Mude alguma coisa e rode de novo.', 'certo') : venceu(f.depois);
    }
    const falta = await mundo.confere(), linhas = ed.value.split('\n').filter(l => l.trim() && !l.trim().startsWith('//')).length;
    para();
    if (falta) return falhou('Quase! ' + falta);
    if (f.max && linhas > f.max) return falhou(`Funcionou, mas com ${linhas} linhas. Aqui o máximo é ${f.max}. Dá para encurtar?`);
    const u = (f.usa || []).find(x => !arv.usa.has(x));
    if (u) return falhou(`Funcionou! Agora tente de novo usando ${u === 'variavel' ? 'uma variável' : `"${u}"`}.`);
    venceu('Muito bem! Seu programa funcionou.');
  } catch (e) {
    if (e instanceof Parou || r.parou) return;
    para(); if (!(e instanceof Erro)) { console.error(e); return aviso('Alguma coisa deu errado. Toque em Recomeçar.', 'erro'); }
    marca(e.linha, true); falhou((e.linha ? `Linha ${e.linha}: ` : '') + e.message);
  }
}

// ----- mapa -----
function mapa() {
  const tot = TRILHA.reduce((n, m) => n + m.ats.length, 0), fez = TRILHA.reduce((n, _, i) => n + feitas(i), 0);
  let atual = TRILHA.findIndex((_, i) => !completo(i)); if (atual < 0) atual = 7;
  $('quem').innerHTML = retrato(S.bicho); $('oi').textContent = fez === tot ? `${S.nome || 'Amigo'}, você completou a trilha toda!` : fez ? `Oi, ${S.nome}! Vamos continuar?` : `Oi, ${S.nome}! Toque no computador para começar.`;
  $('barra').style.width = fez / tot * 100 + '%'; $('conta').textContent = `${fez} de ${tot} atividades`;
  const t = $('terra'), W = t.clientWidth, col = W > 760 ? 4 : 2, lin = 8 / col, H = Math.max(t.clientHeight, lin * (col === 4 ? 270 : 215) + 30), dx = W / col, dy = (H - 20) / lin;
  const p = TRILHA.map((_, i) => { const l = Math.floor(i / col), c = l % 2 ? col - 1 - i % col : i % col; return [dx * (c + .5), dy * (l + .5) + (c % 2 ? 16 : -6)]; });
  let d = `M${p[0][0] - dx} ${p[0][1] + 40}Q${p[0][0] - dx / 2} ${p[0][1] + 40} ${p[0]}`;
  for (let i = 1; i < 8; i++) { const [a, b] = p[i - 1], [x, y] = p[i]; if (Math.floor(i / col) === Math.floor((i - 1) / col)) d += `C${(a + x) / 2} ${b - 34} ${(a + x) / 2} ${y + 34} ${x} ${y}`; else { const k = x > W / 2 ? 1 : -1, f = x + k * dx * .62; d += `C${f} ${b} ${f} ${y} ${x} ${y}`; } }
  const arv = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cy="2" rx="28" ry="7" fill="#000" opacity=".14"/><path d="M0 0V-30" stroke="#8b5a3c" stroke-width="9"/><circle cy="-52" r="28" fill="var(--arv)"/><circle cx="-8" cy="-59" r="17" fill="var(--arv2)"/></g>`;
  const flor = (x, y, c) => `<g transform="translate(${x} ${y})" fill="${c}"><circle cx="-5" r="4.500"/><circle cx="5" r="4.500"/><circle cy="-5" r="4.500"/><circle cy="5" r="4.500"/><circle r="3.500" fill="#fff3b0"/></g>`;
  let deco = ''; for (let l = 0; l <= lin; l++) for (let c = 0; c <= col; c++) { const x = dx * c, y = dy * l; if (c === col && l) continue; if ((l + c) % 2 && l) deco += arv(x + (c ? c === col ? -30 : 8 : 34), y + 4, col === 4 ? 1 : .66); else deco += flor(x + 26, y - 14, '#fff') + flor(x - 28, y + 10, '#ff8fb1') + flor(x + 46, y + 12, '#ffcf33'); }
  t.innerHTML = `<svg width="${W}" height="${H}" aria-hidden="true"><path d="M0 ${H * .2}Q${W * .25} ${H * .02} ${W * .55} ${H * .22}T${W} ${H * .1}V${H * .62}Q${W * .7} ${H * .8} ${W * .4} ${H * .6}T0 ${H * .7}Z" fill="var(--gra2)"/><path d="M${W * .3} ${H}Q${W * .6} ${H * .78} ${W} ${H * .86}V${H}Z" fill="var(--gra3)"/><path d="${d}" fill="none" stroke="#000" opacity=".13" stroke-width="50" transform="translate(0 7)"/><path d="${d}" fill="none" stroke="var(--rua)" stroke-width="46"/><path d="${d}" fill="none" stroke="var(--rua2)" stroke-width="5" stroke-dasharray="4 22" stroke-linecap="round"/>${deco}</svg>`
    + TRILHA.map((m, i) => { const ok = completo(i), pode = liberado(i); return `<button class="no ${ok ? 'pronto' : pode ? 'pode' : 'tranca'} ${i === atual ? 'atual' : ''}" data-mod="${i}" style="left:${p[i][0]}px;top:${p[i][1]}px" ${pode ? '' : 'disabled'} aria-label="Módulo ${i + 1}: ${m.nome}. ${pode ? `${feitas(i)} de ${m.ats.length} atividades` : 'Trancado'}"><span class="bola">${figura(i)}${pode ? '' : '<svg class="cad" viewBox="0 0 24 24"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="#fff" stroke-width="3"/><rect x="4" y="10" width="16" height="12" rx="3" fill="#fff"/><circle cx="12" cy="16" r="2" fill="#4b3a6b"/></svg>'}</span><b>${m.nome}</b><small>${pode ? ok ? 'Completo' : `${feitas(i)} de ${m.ats.length}` : 'Trancado'}</small>${i === atual ? `<span class="aqui">${retrato(S.bicho)}</span>` : ''}</button>`; }).join('');
}
$('terra').onclick = e => { const b = e.target.closest('[data-mod]'); if (!b) return; S.mod = +b.dataset.mod; const i = TRILHA[S.mod].ats.findIndex(a => !S.ok[a.id]); S.at = Math.max(0, i); ir('aula'); };
const obsMapa = new ResizeObserver(() => { if (S.v === 'mapa' && S.pronto) mapa(); }); obsMapa.observe($('mapa'));

// ----- outras páginas -----
const volta = '<button class="sec" data-ir="mapa">Voltar ao mapa</button>', codigo = t => `<pre>${esc(t)}</pre>`;
const PAGS = {
  oi: () => { const novo = !API || modo === 'criar' || S.conta; return `<div class="oi"><div class="grande">${LILA}</div><form id="entrada" novalidate><h1>${S.conta ? 'Quem vai com você?' : novo ? 'Oi! Eu sou a Lila.' : 'Que bom ver você!'}</h1>
    ${S.conta ? '' : `<p>${novo ? 'Vou ensinar você a programar brincando. Como você quer se chamar?' : 'Escreva seu nome e sua senha para continuar de onde parou.'}</p>
    <label for="nome">Seu nome ou apelido</label><input id="nome" maxlength="20" autocomplete="${API ? 'username' : 'off'}" value="${esc(S.nome)}">
    ${API ? `<label for="senha">Senha de 4 números</label><input id="senha" type="password" inputmode="numeric" maxlength="4" autocomplete="${novo ? 'new-password' : 'current-password'}">${novo ? '<p class="mini">Use só o primeiro nome ou um apelido. Anote a senha com um adulto.</p>' : ''}` : ''}`}
    ${novo ? `<p>Escolha seu bichinho:</p><div class="bichos">${Object.keys(BICHOS).map(n => `<button type="button" data-bicho="${n}" aria-pressed="${n === S.bicho}">${retrato(n)}<b>${n}</b></button>`).join('')}</div>` : ''}
    <div id="erroConta" role="alert">${esc(recado)}</div>
    <div class="acoes"><button class="cheio" id="comecar">${S.conta ? 'Pronto' : novo ? (API ? 'Criar conta e começar' : 'Começar a aventura') : 'Entrar'}</button>${API && !S.conta ? `<button type="button" class="sec" id="trocaModo">${novo ? 'Já tenho conta' : 'Criar conta nova'}</button>` : ''}</div></form></div>`; },
  figurinha: () => { const m = TRILHA[S.mod], ult = TRILHA.every((_, i) => completo(i)); return `<div class="oi premio"><div class="grande fig">${figura(S.mod)}</div><div><h1>${m.fig}</h1><p>Você completou o módulo e ganhou esta figurinha!</p><p class="nota"><b>Agora você sabe:</b> ${m.aprendi}</p>
    <div class="acoes">${ult ? '<button class="cheio" data-ir="caderno">Ver meu certificado</button>' : S.mod < 7 ? '<button class="cheio" id="proximo">Próximo módulo</button>' : ''}${volta}</div></div></div><div class="confete">${festa()}</div>`; },
  caderno: () => { const n = TRILHA.filter((_, i) => completo(i)).length; return `<div class="cab"><h1>Meu caderno</h1>${volta}</div>${n === 8 ? `<section class="certo-papel"><div>${retrato(S.bicho)}</div><div><h2>Certificado da trilha Portugolino</h2><p class="nomao">${nome()}</p><p>completou os 8 módulos e já sabe usar ordens, repetições, variáveis e perguntas em um programa.</p></div><div>${LILA}</div></section>` : `<p>Você tem ${n} de 8 figurinhas. ${n ? 'Junte todas para ganhar o certificado!' : 'Complete um módulo para ganhar a primeira!'}</p>`}
    <div class="album">${TRILHA.map((m, i) => { const ok = completo(i); return `<article class="${ok ? '' : 'falta'}"><div class="fig">${figura(i)}</div><div><h2>${ok ? m.fig : m.nome}</h2>${ok ? `<p>${m.aprendi}</p>${codigo(m.ex)}` : '<p>Ainda por descobrir</p>'}</div></article>`; }).join('')}</div>`; },
  adulto: () => `<div class="cab"><h1>Para adultos</h1>${volta}</div><p>Acompanhe por aqui o que ${nome()} já fez. Muitas tentativas em um módulo mostram onde vale sentar junto e conversar.</p>
    <div class="linhas">${TRILHA.map((m, i) => { const te = m.ats.reduce((n, a) => n + (S.tent[a.id] || 0), 0), f = feitas(i); return `<div><b>${i + 1}. ${m.nome}</b><div class="trilho"><i style="width:${f / m.ats.length * 100}%"></i></div><span>${f} de ${m.ats.length} feitas</span><span>${te} ${te === 1 ? 'erro' : 'erros'} no caminho</span></div>`; }).join('')}</div>
    <p>${API ? 'O progresso fica salvo na conta da criança. Em outro aparelho, é só entrar com o mesmo nome e senha.' : 'O progresso fica guardado só neste navegador. Em outro aparelho, a trilha começa do zero.'}</p>
    <div class="acoes"><button class="sec" id="abrir">${S.aberto ? 'Voltar a trancar os módulos' : 'Liberar todos os módulos'}</button><button class="sec" data-ir="oi">${API ? 'Trocar bichinho' : 'Trocar nome ou bichinho'}</button>${API ? '<button class="sec" id="sair">Sair da conta</button>' : ''}<button class="sec" id="zerar">Apagar progresso</button></div>`,
};
let certeza = false;
$('pag').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.bicho) { S.bicho = b.dataset.bicho; $('pag').querySelectorAll('[data-bicho]').forEach(x => x.setAttribute('aria-pressed', x === b)); salva(); }
  if (b.id === 'trocaModo') { modo = modo === 'criar' ? 'entrar' : 'criar'; recado = ''; ir('oi'); $('nome').focus(); }
  if (b.id === 'sair') { b.disabled = true; b.textContent = 'Saindo…'; const c = cred(); envia().then(ok => { if (!S.conta) return; if (!ok) { b.disabled = false; b.textContent = 'Ainda salvando. Tente de novo'; return; } pede({ acao: 'sair', ...c }); saiu(); }); }
  if (b.id === 'proximo') { S.mod++; S.at = Math.max(0, TRILHA[S.mod].ats.findIndex(a => !S.ok[a.id])); ir('aula'); }
  if (b.id === 'abrir') { S.aberto = !S.aberto; ir('adulto'); }
  if (b.id === 'zerar') { if (!certeza) { certeza = true; b.textContent = 'Apagar tudo mesmo? Toque de novo'; return; } S.ok = {}; S.cod = {}; S.tent = {}; if (API) zerar = true; ir('adulto'); }
};
$('pag').oninput = e => { if (e.target.id === 'nome') { S.nome = e.target.value; salva(); } };
$('pag').onsubmit = async e => {
  e.preventDefault(); const er = $('erroConta'), b = $('comecar'); recado = '';
  if (S.conta) return ir('mapa');
  if (!S.nome.trim()) { er.textContent = 'Escreva seu nome.'; return $('nome').focus(); }
  if (!API) { S.pronto = true; return ir('mapa'); }
  const senha = $('senha').value; if (!/^\d{4}$/.test(senha)) { er.textContent = 'A senha precisa ter 4 números.'; return $('senha').focus(); }
  const t = b.textContent; b.disabled = true; b.textContent = 'Só um instante…'; er.textContent = '';
  const r = await pede({ acao: modo, usuario: S.nome, senha, bicho: S.bicho });
  if (!r.ok) { b.disabled = false; b.textContent = t; er.textContent = r.erro; return; }
  S.mod = S.at = 0; recebe(r.aluno, r.token); ir('mapa');
};
document.addEventListener('click', e => { const b = e.target.closest('[data-ir]'); if (b) ir(b.dataset.ir); });
function ir(v) {
  if (!S.pronto || (API && !S.conta)) v = 'oi';
  para(); cala(); certeza = false; S.v = v; const aula = v === 'aula' || v === 'livre';
  $('app').hidden = !aula; $('mapa').hidden = v !== 'mapa'; $('pag').hidden = !PAGS[v];
  if (aula) abreAula(); else if (v === 'mapa') mapa(); else $('pag').innerHTML = PAGS[v]();
  document.querySelector('.painel').scrollTop = 0; scrollTo(0, 0); salva();
}
function comeca(d) {
  const quente = d && d.cod; let g = quente ? d : null; if (!g) try { g = JSON.parse(localStorage.getItem(CHAVE)); } catch {}
  if (g && g.cod && g.ok) S = { ...S, ...g };
  if (!MUNDOS[S.m]) S.m = 0; if (!TRILHA[S.mod]?.ats[S.at]) S.mod = S.at = 0; if (!BICHOS[S.bicho]) S.bicho = 'Nina';
  tema(); mostraVoz(); ir(quente && (S.v === 'aula' || S.v === 'livre' || PAGS[S.v]) ? S.v : 'mapa');
  if (API && S.conta) retoma();
}
window.claude?.hot?.ready ? window.claude.hot.ready(comeca) : comeca(window.claude?.hot?.data);
}
