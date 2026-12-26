// Os mundos: cada um desenha a cena (SVG), oferece comandos e sensores e sabe dizer se a fase foi vencida.
const sorteia = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const no = (html) => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = html; return g; };
const poe = (g, x, y, extra = '') => g.setAttribute('transform', `translate(${x} ${y}) ${extra}`);
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

// ---------- Bichinhos (pés em 0,0; uns 62 de altura) ----------
const BICHOS = {
  Nina: { cor: '#f59a3c', luz: '#ffd9a8', roupa: '#3d5bd9', orelha: 'gato' },
  Tito: { cor: '#f2f0f5', luz: '#ffc4d6', roupa: '#e8435f', orelha: 'coelho' },
  Bolota: { cor: '#9a6238', luz: '#e5b98d', roupa: '#ffc531', orelha: 'urso' },
  Juca: { cor: '#62bd4a', luz: '#d5f2a5', roupa: '#8a4fd3', orelha: 'sapo' },
  Mel: { cor: '#8d93a8', luz: '#e4e7f0', roupa: '#17a398', orelha: 'gato' },
};
function bicho(nome) {
  const b = BICHOS[nome], o = {
    gato: `<path d="M-18-46-17-66-4-56ZM18-46 17-66 4-56Z" fill="${b.cor}"/><path d="M-15-52-14-60-8-56ZM15-52 14-60 8-56Z" fill="${b.luz}"/>`,
    coelho: `<g fill="${b.cor}"><ellipse cx="-8" cy="-68" rx="5.5" ry="16" transform="rotate(-8 -8 -68)"/><ellipse cx="8" cy="-68" rx="5.5" ry="16" transform="rotate(8 8 -68)"/></g><g fill="${b.luz}"><ellipse cx="-8" cy="-67" rx="2.5" ry="11" transform="rotate(-8 -8 -67)"/><ellipse cx="8" cy="-67" rx="2.5" ry="11" transform="rotate(8 8 -67)"/></g>`,
    urso: `<g fill="${b.cor}"><circle cx="-14" cy="-56" r="7"/><circle cx="14" cy="-56" r="7"/></g><g fill="${b.luz}"><circle cx="-14" cy="-56" r="3.5"/><circle cx="14" cy="-56" r="3.5"/></g>`,
    sapo: `<g fill="${b.cor}"><circle cx="-10" cy="-56" r="8"/><circle cx="10" cy="-56" r="8"/></g>`,
  }[b.orelha];
  const oy = b.orelha === 'sapo' ? -56 : -44, ox = b.orelha === 'sapo' ? 10 : 7;
  return `<ellipse cy="0" rx="17" ry="3.5" fill="#000" opacity=".16"/>
  <path d="M-9-6v5M9-6v5" stroke="${b.cor}" stroke-width="8" stroke-linecap="round"/>
  <path d="M-14-8C-16-24-9-29 0-29S16-24 14-8Q14-4 9-4H-9Q-14-4-14-8Z" fill="${b.roupa}"/><path d="M5-28Q14-26 14-8 14-4 9-4H4Q10-14 5-28Z" fill="#000" opacity=".13"/>
  <path d="M-13-20Q-19-16-17-11M13-20Q19-16 17-11" stroke="${b.cor}" stroke-width="6" stroke-linecap="round" fill="none"/>
  ${o}<ellipse cy="-42" rx="20" ry="17" fill="${b.cor}"/><ellipse cy="-36" rx="11" ry="8" fill="${b.luz}"/>
  <g class="olhos"><circle cx="${-ox}" cy="${oy}" r="3.4" fill="#231436"/><circle cx="${ox}" cy="${oy}" r="3.4" fill="#231436"/><circle cx="${-ox + 1.2}" cy="${oy - 1.3}" r="1.2" fill="#fff"/><circle cx="${ox + 1.2}" cy="${oy - 1.3}" r="1.2" fill="#fff"/></g>
  <path d="M-2.5-39h5L0-36.5Z" fill="#231436"/><path d="M-5-34Q0-29 5-34" stroke="#231436" stroke-width="2" fill="none" stroke-linecap="round"/>
  <g fill="#ff7d8f" opacity=".55"><circle cx="-14" cy="-37" r="3"/><circle cx="14" cy="-37" r="3"/></g>`;
}
const balao = n => `<g class="balao"><rect x="-15" y="-98" width="30" height="28" rx="9" fill="#fff" stroke="#231436" stroke-width="2.5"/><path class="bico" d="M-14-80l-9 6 10 1Z" fill="#fff" stroke="#231436" stroke-width="2.5" stroke-linejoin="round"/><path class="bico" d="M-13-82v10" stroke="#fff" stroke-width="4"/><text y="-77" text-anchor="middle" font-size="20" font-weight="800" fill="#231436">${n}</text></g>`;

// ================= ELEVADOR =================
const G = (nome, de, para, st = 'espera') => ({ nome, de, para, st });
const Elevador = {
  id: 'elevador', nome: 'Elevador', vb: '0 0 640 740',
  botoes: { 'subir(1)': 'sobe essa quantidade de andares', 'descer(1)': 'desce essa quantidade de andares', 'pararNoAndar(3)': 'vai até esse andar e para', 'abrirPorta()': 'abre: quem chegou sai, quem espera entra', 'fecharPorta()': 'fecha a porta para poder andar' },
  sensores: { andar: 'número do andar onde o elevador está', temGente: 'verdadeiro se alguém espera neste andar', ultimoAndar: 'número do andar mais alto' },
  fases: [
    { t: 'Primeira viagem', x: 'A Nina está no elevador e quer ir ao andar <b>3</b>. Use <code>subir</code> com o número de andares dentro dos parênteses.', b: ['subir(1)'], cfg: () => ({ andar: 0, gente: [G('Nina', 0, 3, 'dentro')], auto: 1 }), sol: 'subir(3)', d: 'O elevador está no andar 0. Quantos andares faltam até o 3?' },
    { t: 'Hora de descer', x: 'O Tito está no andar <b>5</b> e quer ir ao andar <b>1</b>. Agora use <code>descer</code>.', b: ['subir(1)', 'descer(1)'], cfg: () => ({ andar: 5, gente: [G('Tito', 5, 1, 'dentro')], auto: 1 }), sol: 'descer(4)', d: 'Conte os andares do 5 até o 1.' },
    { t: 'Abre a porta!', x: 'O Bolota espera no andar <b>2</b>. O balão mostra para onde ele vai: andar <b>4</b>. Busque o Bolota, abra a porta, feche e leve ele até lá. Abra de novo para ele sair.', b: ['subir(1)', 'descer(1)', 'abrirPorta()', 'fecharPorta()'], cfg: () => ({ andar: 0, gente: [G('Bolota', 2, 4)] }), sol: 'subir(2)\nabrirPorta()\nfecharPorta()\nsubir(2)\nabrirPorta()', d: 'São cinco linhas: subir, abrir, fechar, subir e abrir.' },
    { t: 'Parar no andar certo', x: 'Com <code>pararNoAndar(4)</code> o elevador vai direto ao andar 4, subindo ou descendo. Leve a Mel e o Juca para onde eles querem ir.', b: ['pararNoAndar(3)', 'abrirPorta()', 'fecharPorta()'], cfg: () => ({ andar: 0, gente: [G('Mel', 4, 1), G('Juca', 2, 5)] }), usa: ['pararNoAndar'], sol: 'pararNoAndar(4)\nabrirPorta()\nfecharPorta()\npararNoAndar(1)\nabrirPorta()\nfecharPorta()\npararNoAndar(2)\nabrirPorta()\nfecharPorta()\npararNoAndar(5)\nabrirPorta()', d: 'Leve primeiro a Mel do 4 ao 1. Depois busque o Juca no 2.' },
    { t: 'De novo, de novo', x: 'Tem um amigo em cada andar e todos querem descer para o <b>0</b>. Em vez de escrever tudo cinco vezes, use <code>repita</code>. O que fica entre <code>repita</code> e <code>fim</code> acontece várias vezes.', b: ['repita 5 vezes\n  \nfim', 'subir(1)', 'pararNoAndar(3)', 'abrirPorta()', 'fecharPorta()'], cfg: () => ({ andar: 0, gente: Object.keys(BICHOS).map((n, i) => G(n, i + 1, 0)) }), usa: ['repita'], max: 8, sol: 'repita 5 vezes\n  subir(1)\n  abrirPorta()\n  fecharPorta()\nfim\npararNoAndar(0)\nabrirPorta()', d: 'Dentro do repita: suba 1, abra e feche. Depois do fim: pare no andar 0 e abra.' },
    { t: 'A caixinha da festa', x: 'A festa é no andar <b>4</b>. Guarde esse número em uma <b>variável</b>, que é uma caixinha com nome: <code>festa &lt;- 4</code>. Depois use <code>pararNoAndar(festa)</code> para levar os dois.', b: ['festa <- 4', 'pararNoAndar(festa)', 'pararNoAndar(3)', 'abrirPorta()', 'fecharPorta()'], cfg: () => ({ andar: 0, gente: [G('Nina', 1, 4), G('Juca', 5, 4)] }), usa: ['variavel'], sol: 'festa <- 4\npararNoAndar(1)\nabrirPorta()\nfecharPorta()\npararNoAndar(5)\nabrirPorta()\nfecharPorta()\npararNoAndar(festa)\nabrirPorta()', d: 'Busque a Nina no 1 e o Juca no 5. Só depois vá para a festa.' },
    { t: 'Só se tiver gente', x: 'Abrir a porta em andar vazio gasta energia e não vale nesta fase. O <code>se</code> faz uma pergunta: <code>se temGente então</code>. Todos querem ir para o <b>0</b>.', b: ['repita 5 vezes\n  \nfim', 'se temGente então\n  \nfim', 'subir(1)', 'pararNoAndar(3)', 'abrirPorta()', 'fecharPorta()'], cfg: () => ({ andar: 0, gente: [G('Nina', 1, 0), G('Bolota', 3, 0), G('Mel', 4, 0)], economia: 1 }), usa: ['se'], sol: 'repita 5 vezes\n  subir(1)\n  se temGente então\n    abrirPorta()\n    fecharPorta()\n  fim\nfim\npararNoAndar(0)\nabrirPorta()', d: 'Coloque o "se" dentro do "repita". Cada um precisa do seu próprio "fim".' },
    { t: 'Prédio surpresa', x: 'O prédio muda de tamanho cada vez que a fase recomeça! Use <code>enquanto andar &lt; ultimoAndar faça</code> para subir até o topo em qualquer prédio. Leve todos ao <b>0</b>, sem abrir em andar vazio.', b: ['enquanto andar < ultimoAndar faça\n  \nfim', 'se temGente então\n  \nfim', 'subir(1)', 'pararNoAndar(3)', 'abrirPorta()', 'fecharPorta()'], cfg: () => { const topo = sorteia(3, 5), n = Object.keys(BICHOS); const g = [G(n[topo - 1], topo, 0)]; for (let a = 1; a < topo; a++) if (Math.random() < .6) g.push(G(n[a - 1], a, 0)); return { andar: 0, topo, gente: g, economia: 1 }; }, usa: ['enquanto'], sol: 'enquanto andar < ultimoAndar faça\n  subir(1)\n  se temGente então\n    abrirPorta()\n    fecharPorta()\n  fim\nfim\npararNoAndar(0)\nabrirPorta()', d: 'É igual à fase anterior, trocando o "repita" pelo "enquanto".' },
    { t: 'Modo livre', livre: 1, x: 'Agora o prédio é seu! Invente o programa que quiser. Os balões mostram para onde cada um vai.', b: null, cfg: () => { const n = Object.keys(BICHOS); return { andar: 0, gente: [1, 2, 3, 5].map((a, i) => G(n[i], a, (a + sorteia(1, 5)) % 6)) }; } },
  ],
  criar(svg, cfg, c) {
    const H = 104, BASE = 690, topo = cfg.topo ?? 5, y = a => BASE - a * H;
    let andar = cfg.andar, porta = 0;
    const gente = cfg.gente.map(g => ({ ...g }));
    const papel = ['#ffe3b8', '#c9ecdf', '#ffd0cf', '#cfe3ff', '#e6d6fb', '#fff0a8'];
    const moveis = [
      '<path d="M22 0V-26M14 0H30" stroke="#8b5a3c" stroke-width="5"/><path d="M6-26H38L34-52Q22-60 10-52Z" fill="#e8435f"/>',
      '<rect x="8" y="-14" width="28" height="14" rx="3" fill="#d9713c"/><path d="M22-14Q2-24 8-48 22-40 22-14 22-46 38-50 42-24 22-14Z" fill="#3f9b57"/>',
      '<path d="M2-30Q2-38 10-38H40Q48-38 48-30V-6H2Z" fill="#3d5bd9"/><path d="M-4-22Q-4-26 0-26T5-22V-14H46V-22Q46-26 50-26T54-22V-4H-4Z" fill="#5876ee"/>',
      '<rect x="4" y="-58" width="38" height="58" rx="3" fill="#9a6238"/><path d="M8-40H38M8-22H38" stroke="#6d4226" stroke-width="3"/><path d="M11-42V-54M17-42V-52M23-42V-54M12-24V-36M19-24V-34M27-24V-36M13-4V-18M22-4V-16" stroke-width="5" stroke="#ffc531"/><path d="M30-42V-53M34-24V-35M31-4V-17" stroke-width="5" stroke="#17a398"/>',
    ];
    let p = `<ellipse cx="320" cy="${BASE + 18}" rx="420" ry="34" fill="var(--chao)"/>
      <path d="M40 ${y(topo + 1) - 4}H600L574 ${y(topo + 1) - 42}H66Z" fill="#c23f3a"/><path d="M320 ${y(topo + 1) - 42}H574L600 ${y(topo + 1) - 4}H320Z" fill="#000" opacity=".12"/>
      <rect x="252" y="${y(topo + 1) - 64}" width="136" height="60" rx="8" fill="#ffc531"/><circle cx="320" cy="${y(topo + 1) - 34}" r="17" fill="#4b3a6b"/><g id="roda"><path d="M0-15V15M-15 0H15" stroke="#ffc531" stroke-width="4"/></g>
      <rect x="40" y="${y(topo + 1) - 4}" width="560" height="${(topo + 1) * H + 12}" rx="6" fill="#ee6352"/>`;
    for (let a = 0; a <= topo; a++) {
      const t = y(a + 1) + 6, h = H - 12;
      p += `<rect x="54" y="${t}" width="188" height="${h}" fill="${papel[a]}"/><rect x="398" y="${t}" width="188" height="${h}" fill="${papel[a]}"/>
      <rect x="54" y="${t}" width="188" height="9" fill="#000" opacity=".1"/><rect x="398" y="${t}" width="188" height="9" fill="#000" opacity=".1"/>
      <g class="janela"><rect x="66" y="${t + 20}" width="40" height="38" rx="4" fill="var(--vidro)" stroke="#fff" stroke-width="4"/><path d="M86 ${t + 20}v38" stroke="#fff" stroke-width="3"/></g>
      <g transform="translate(530 ${y(a) - 6})">${moveis[a % 4]}</g>
      <circle cx="418" cy="${t + 26}" r="14" fill="#4b3a6b"/><text x="418" y="${t + 33}" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">${a}</text>`;
    }
    p += `<rect x="250" y="${y(topo + 1)}" width="140" height="${(topo + 1) * H}" fill="#38285a"/><path d="M262 ${y(topo + 1)}V${BASE}M378 ${y(topo + 1)}V${BASE}" stroke="#5a4585" stroke-width="5"/>`;
    for (let a = 0; a <= topo; a++) p += `<path d="M250 ${y(a)}h12M378 ${y(a)}h12" stroke="#ffc531" stroke-width="5"/>`;
    p += `<path id="cabo" stroke="#c9bfe0" stroke-width="4"/>
      <g id="cab"><rect x="268" y="-96" width="104" height="96" rx="6" fill="#ffe9a8"/><path d="M268-30H372" stroke="#e0b84a" stroke-width="4"/><g id="dentro"></g></g>
      <g id="cab2"><g id="pe"><rect x="272" y="-92" width="49" height="88" fill="#bfe6f5" fill-opacity=".62" stroke="#8a7cab" stroke-width="4"/><path d="M282-80l14 0-14 24Z" fill="#fff" opacity=".6"/></g><g id="pd"><rect x="319" y="-92" width="49" height="88" fill="#bfe6f5" fill-opacity=".62" stroke="#8a7cab" stroke-width="4"/><path d="M329-80l14 0-14 24Z" fill="#fff" opacity=".6"/></g>
      <path d="M268-96H372V0H268Z" fill="none" stroke="#ffc531" stroke-width="7" stroke-linejoin="round"/><rect x="300" y="-112" width="40" height="22" rx="5" fill="#231436"/><text id="visor" x="320" y="-95" text-anchor="middle" font-size="17" font-weight="800" fill="#7dffb2">0</text></g><g id="fora"></g>`;
    svg.innerHTML = p;
    const $ = i => svg.querySelector('#' + i), fora = $('fora'), dentro = $('dentro');
    poe($('roda'), 320, y(topo + 1) - 34);
    const desenha = () => {
      poe($('cab'), 0, y(andar)); poe($('cab2'), 0, y(andar));
      $('cabo').setAttribute('d', `M320 ${y(topo + 1) - 17}V${y(andar) - 96}`);
      $('visor').textContent = Math.round(andar); poe($('roda'), 320, y(topo + 1) - 34, `rotate(${andar * 260})`);
    };
    const portas = k => { $('pe').setAttribute('transform', `translate(${272 * k} 0) scale(${1 - .8 * k} 1) translate(${0} 0)`.replace(`translate(${272 * k} 0)`, `translate(${272 * .8 * k} 0)`)); $('pd').setAttribute('transform', `translate(${368 * .8 * k} 0) scale(${1 - .8 * k} 1)`); };
    const la = () => gente.filter(g => g.st === 'dentro');
    const arruma = () => la().forEach((g, i, l) => poe(g.el, 320 + (i - (l.length - 1) / 2) * Math.min(26, 60 / l.length), -4, 'scale(.86)'));
    const fila = {};
    gente.forEach(g => {
      g.el = no(bicho(g.nome) + balao(g.para)); g.el.id = 'b-' + g.nome;
      if (g.st === 'dentro') dentro.append(g.el); else { const n = fila[g.de] = (fila[g.de] || 0) + 1; fora.append(g.el); poe(g.el, 410 + n * 44, y(g.de) - 6); }
    });
    arruma(); desenha(); portas(0);
    const ate = async (n, linha) => {
      if (porta) throw new Erro('Opa! O elevador não anda de porta aberta. Use fecharPorta() antes.', linha);
      const de = andar, alvo = Math.max(0, Math.min(topo, n));
      if (alvo !== de) await c.anda(330 * Math.abs(alvo - de) + 260, k => { andar = de + (alvo - de) * k; desenha(); });
      andar = alvo;
      if (n !== alvo) { c.treme(); throw new Erro(n > topo ? `Bateu no teto! O último andar é o ${topo}.` : 'Bateu no chão! O andar mais baixo é o 0.', linha); }
    };
    const abre = async (linha) => {
      if (porta) return;
      const saem = la().filter(g => g.para === andar), entram = gente.filter(g => g.st === 'espera' && g.de === andar);
      if (cfg.economia && !saem.length && !entram.length) throw new Erro(`Andar ${andar} vazio! A porta só pode abrir se tiver gente.`, linha);
      c.som('ding'); await c.anda(300, portas); porta = 1;
      for (const g of saem) {
        const k0 = gente.filter(o => o.st === 'chegou' && o.para === andar).length, x = 218 - k0 * 34;
        g.st = 'chegou'; fora.append(g.el); g.el.querySelector('.balao')?.remove();
        await c.anda(420, k => poe(g.el, 320 + (x - 320) * k, y(andar) - 6 - Math.abs(Math.sin(k * 9)) * 7)); arruma();
      }
      for (const g of entram) {
        await c.anda(420, k => poe(g.el, 454 + (320 - 454) * k, y(andar) - 6 - Math.abs(Math.sin(k * 9)) * 7));
        g.st = 'dentro'; dentro.append(g.el); arruma();
      }
    };
    return {
      constantes: {},
      sensores: { andar: () => andar, temGente: () => gente.some(g => g.st === 'espera' && g.de === andar), ultimoAndar: () => topo },
      comandos: {
        subir: { args: 1, ex: 'subir(2)', fn: ([n], l, int) => ate(andar + int(n, l), l) },
        descer: { args: 1, ex: 'descer(2)', fn: ([n], l, int) => ate(andar - int(n, l), l) },
        pararNoAndar: { args: 1, ex: 'pararNoAndar(3)', fn: ([n], l, int) => ate(int(n, l), l) },
        abrirPorta: { args: 0, ex: 'abrirPorta()', fn: (_, l) => abre(l) },
        fecharPorta: { args: 0, ex: 'fecharPorta()', fn: async () => { if (porta) { await c.anda(300, k => portas(1 - k)); porta = 0; } } },
      },
      async confere() {
        if (cfg.auto && gente.every(g => g.para === andar)) await abre();
        const f = gente.find(g => g.st !== 'chegou');
        if (!f) return null;
        if (cfg.auto) return `O elevador parou no andar ${andar}, mas ${f.nome} quer ir ao andar ${f.para}.`;
        return f.st === 'espera' ? `${f.nome} ainda está esperando no andar ${f.de}.` : f.para === andar ? `${f.nome} chegou, mas a porta está fechada!` : `${f.nome} ainda está no elevador e quer ir ao andar ${f.para}.`;
      },
    };
  },
};

// ================= ROBÔ JARDINEIRO =================
// Mapa: . grama, # pedra, f flor com sede, > v < ^ robô
const Robo = {
  id: 'robo', nome: 'Robô jardineiro', vb: '0 0 640 640',
  botoes: { 'avancar(1)': 'anda essa quantidade de quadrados', 'virarDireita()': 'gira para a direita do robô', 'virarEsquerda()': 'gira para a esquerda do robô', 'regar()': 'molha a flor onde o robô está' },
  sensores: { caminhoLivre: 'verdadeiro se dá para avançar', temFlor: 'verdadeiro se há uma flor com sede aqui' },
  fases: [
    { t: 'Flor com sede', x: 'O robô precisa chegar na flor e regar. Conte os quadrados e use <code>avancar</code>. Depois use <code>regar()</code>.', b: ['avancar(1)', 'regar()'], m: ['......', '.#....', '>..f..', '......', '....#.', '......'], sol: 'avancar(3)\nregar()', d: 'São 3 quadrados até a flor.' },
    { t: 'Virando a esquina', x: 'O robô só anda para a frente, para onde os olhos dele apontam. Use <code>virarDireita()</code> para mudar de direção.', b: ['avancar(1)', 'virarDireita()', 'regar()'], m: ['......', '>...#.', '.##...', '.#....', '...f..', '......'], sol: 'avancar(3)\nvirarDireita()\navancar(3)\nregar()', d: 'Avance 3, vire, avance mais 3 e regue.' },
    { t: 'Duas flores', x: 'Agora são duas flores. Imagine que você está sentado no robô: qual é a direita e qual é a esquerda dele?', b: ['avancar(1)', 'virarDireita()', 'virarEsquerda()', 'regar()'], m: ['......', '..f...', '.#.#..', '......', '>.f...', '......'], sol: 'avancar(2)\nregar()\nvirarEsquerda()\navancar(3)\nregar()', d: 'Depois da primeira flor, vire para a esquerda.' },
    { t: 'Fileira de flores', x: 'Cinco flores em fila! Use <code>repita</code> para não escrever tudo cinco vezes. Você tem só <b>4 linhas</b>.', b: ['repita 5 vezes\n  \nfim', 'avancar(1)', 'regar()'], m: ['..#...', '......', '......', '>fffff', '......', '.#..#.'], max: 4, usa: ['repita'], sol: 'repita 5 vezes\n  avancar(1)\n  regar()\nfim', d: 'Dentro do repita ficam só duas linhas: avançar e regar.' },
    { t: 'Escadinha', x: 'As flores formam uma escada. Descubra o pedaço que se repete e termine com o robô olhando para o mesmo lado em que começou. Máximo de <b>7 linhas</b>.', b: ['repita 5 vezes\n  \nfim', 'avancar(1)', 'virarDireita()', 'virarEsquerda()', 'regar()'], m: ['>...#.', '.f....', '..f...', '...f..', '#...f.', '..#..f'], max: 7, usa: ['repita'], sol: 'repita 5 vezes\n  avancar(1)\n  virarDireita()\n  avancar(1)\n  regar()\n  virarEsquerda()\nfim', d: 'Um degrau é: avançar, virar à direita, avançar, regar e virar à esquerda.' },
    { t: 'Sem desperdiçar', x: 'Regar onde não tem flor desperdiça água! Pergunte antes: <code>se temFlor então</code>.', b: ['repita 5 vezes\n  \nfim', 'se temFlor então\n  \nfim', 'avancar(1)', 'regar()'], m: ['.#....', '......', '>f.ff.', '......', '...#..', '......'], usa: ['se'], sol: 'repita 5 vezes\n  avancar(1)\n  se temFlor então\n    regar()\n  fim\nfim', d: 'Coloque o "se" dentro do "repita".' },
    { t: 'Até a pedra', x: 'A pedra muda de lugar cada vez que a fase recomeça. Avance <code>enquanto caminhoLivre faça</code> e regue a flor que está bem antes dela.', b: ['enquanto caminhoLivre faça\n  \nfim', 'avancar(1)', 'regar()'], m: () => { const n = sorteia(2, 5); return ['......', '..#...', ('>' + '.'.repeat(n - 1) + 'f#.....').slice(0, 6), '......', '#...#.', '......']; }, usa: ['enquanto'], sol: 'enquanto caminhoLivre faça\n  avancar(1)\nfim\nregar()', d: 'O regar() vem depois do fim.' },
    { t: 'Volta no jardim', x: 'Uma flor em cada canto. Coloque um <code>enquanto</code> dentro de um <code>repita</code> e dê a volta completa. Máximo de <b>7 linhas</b>.', b: ['repita 4 vezes\n  \nfim', 'enquanto caminhoLivre faça\n  \nfim', 'avancar(1)', 'virarDireita()', 'regar()'], m: ['>....f', '.#..#.', '..##..', '..##..', '.#..#.', 'f....f'], canto: 1, max: 7, usa: ['repita', 'enquanto'], sol: 'repita 4 vezes\n  enquanto caminhoLivre faça\n    avancar(1)\n  fim\n  regar()\n  virarDireita()\nfim', d: 'Cada lado do jardim é igual: ande até o fim, regue e vire à direita.' },
    { t: 'Modo livre', livre: 1, x: 'O jardim é seu! Passeie, regue e invente caminhos. Recomeçar cria um jardim novo.', b: null, m: () => { const g = Array.from({ length: 6 }, () => Array.from({ length: 6 }, () => { const r = Math.random(); return r < .14 ? '#' : r < .32 ? 'f' : '.'; })); g[0][0] = '>'; g[0][1] = g[1][0] = '.'; g[3][3] = 'f'; return g.map(l => l.join('')); } },
  ].map(f => ({ ...f, cfg: () => ({ m: typeof f.m === 'function' ? f.m() : f.m, canto: f.canto }) })),
  criar(svg, cfg, c) {
    const T = 92, O = 44, X = v => O + v * T + T / 2, D = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    let x = 0, y = 0, dir = 0, ang = 0; const flores = {}, pedra = {};
    let p = `<rect x="22" y="26" width="596" height="600" rx="30" fill="#000" opacity=".16"/><rect x="22" y="18" width="596" height="598" rx="30" fill="#8d5a34"/><rect x="34" y="28" width="572" height="572" rx="20" fill="#a86f42"/>`;
    cfg.m.forEach((l, j) => [...l].forEach((q, i) => {
      p += `<rect x="${O + i * T}" y="${O + j * T}" width="${T}" height="${T}" fill="${(i + j) % 2 ? '#8ed05a' : '#a2dd69'}"/>`;
      if ((i * 7 + j * 5) % 4 === 0) p += `<path d="M${X(i) - 30} ${X(j) + 34}q2-10-3-14M${X(i) - 26} ${X(j) + 34}q1-12 5-15" stroke="#5fa83a" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      if ('>v<^'.includes(q)) { x = i; y = j; dir = '>v<^'.indexOf(q); ang = dir * 90; }
    }));
    const flor = (i, j) => { flores[i + ',' + j] = 0; p += `<g id="f${i}-${j}" class="flor" transform="translate(${X(i)} ${X(j)})"></g>`; };
    cfg.m.forEach((l, j) => [...l].forEach((q, i) => {
      if (q === 'f' || (cfg.canto && !i && !j)) flor(i, j);
      if (q === '#') { pedra[i + ',' + j] = 1; p += `<g transform="translate(${X(i)} ${X(j)})"><ellipse cx="4" cy="26" rx="38" ry="12" fill="#000" opacity=".16"/><path d="M-36 24Q-42-6-20-22 4-38 24-20 44-2 36 24 0 34-36 24Z" fill="#a7a3b8"/><path d="M24-20Q44-2 36 24 14 30-4 28 24 14 24-20Z" fill="#7d7893"/><path d="M-24-6Q-18-18-6-22" stroke="#d6d3e0" stroke-width="6" stroke-linecap="round" fill="none"/></g>`; }
    }));
    svg.innerHTML = p + `<g id="gotas"></g><g id="robo"><ellipse cx="2" cy="6" rx="36" ry="33" fill="#000" opacity=".2"/><g id="corpo"><rect x="-27" y="-36" width="42" height="13" rx="6" fill="#4b3a6b"/><rect x="-27" y="23" width="42" height="13" rx="6" fill="#4b3a6b"/><path d="M-24-31v4M-14-31v4M-4-31v4M6-31v4M-24 28v4M-14 28v4M-4 28v4M6 28v4" stroke="#8a7cab" stroke-width="3"/>
      <rect x="-31" y="-26" width="56" height="52" rx="16" fill="#ff7a45"/><path d="M-31 6V10Q-31 26-15 26H9Q25 26 25 10V6Q24 14 9 14H-15Q-31 14-31 6Z" fill="#c94f22"/><circle cx="-13" r="13" fill="#3fa7e0"/><circle cx="-16" cy="-3" r="5" fill="#b5e6ff"/><path d="M24 0H38" stroke="#4b3a6b" stroke-width="7" stroke-linecap="round"/>
      <circle cx="16" cy="-14" r="11" fill="#fff"/><circle cx="16" cy="14" r="11" fill="#fff"/><circle cx="20" cy="-14" r="5.5" fill="#231436"/><circle cx="20" cy="14" r="5.5" fill="#231436"/></g></g>`;
    const $ = i => svg.querySelector('#' + i);
    const pinta = (k, bem) => {
      const cores = ['#ff5d8f', '#ffc531', '#a35be8', '#ff7a45'], cor = cores[(k.charCodeAt(0) + k.charCodeAt(2)) % 4];
      $('f' + k.replace(',', '-')).innerHTML = bem
        ? `<path d="M0 34V0" stroke="#2f8a43" stroke-width="6"/><path d="M0 26Q-20 24-22 10-4 10 0 26 4 10 22 10 20 24 0 26Z" fill="#3fa656"/>${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-22" rx="10" ry="13" fill="${cor}" transform="translate(0 -8) rotate(${a})"/>`).join('')}<circle cy="-8" r="9" fill="${cor === '#ffc531' ? '#a8551b' : '#ffe06b'}"/>`
        : `<ellipse cy="32" rx="26" ry="8" fill="#8d5a34"/><path d="M0 32Q2-4 20-2" stroke="#8a9a3e" stroke-width="6" fill="none"/><path d="M2 20Q-14 22-18 32 0 34 2 20Z" fill="#8a9a3e"/><g fill="#b98a72" transform="translate(23 4) rotate(35)"><ellipse cx="-8" cy="6" rx="6" ry="11"/><ellipse cx="8" cy="6" rx="6" ry="11"/><ellipse cy="9" rx="6" ry="12"/></g><circle cx="23" cy="0" r="7" fill="#8f6047"/>`;
    };
    Object.keys(flores).forEach(k => pinta(k, 0));
    const pos = (a, b) => poe($('robo'), X(a), X(b)), gira = a => $('corpo').setAttribute('transform', `rotate(${a})`);
    pos(x, y); gira(ang);
    const livre = () => { const a = x + D[dir][0], b = y + D[dir][1]; return a >= 0 && b >= 0 && a < 6 && b < 6 && !pedra[a + ',' + b]; };
    const vira = async s => { const a0 = ang; await c.anda(260, k => gira(a0 + s * 90 * k)); ang = a0 + s * 90; dir = (dir + s + 4) % 4; };
    return {
      constantes: {}, sensores: { caminhoLivre: livre, temFlor: () => flores[x + ',' + y] === 0 },
      comandos: {
        avancar: { args: 1, ex: 'avancar(2)', fn: async ([n], l, int) => {
          for (let i = int(n, l); i > 0; i--) {
            const [a, b] = D[dir], x0 = x, y0 = y;
            if (!livre()) { await c.anda(220, k => { const s = Math.sin(k * Math.PI) * .2; pos(x0 + a * s, y0 + b * s); }); c.treme(); throw new Erro(pedra[(x + a) + ',' + (y + b)] ? 'Bum! Tem uma pedra na frente.' : 'Bum! O jardim acaba aqui.', l); }
            await c.anda(330, k => pos(x0 + a * k, y0 + b * k)); x += a; y += b;
          }
        } },
        virarDireita: { args: 0, ex: 'virarDireita()', fn: () => vira(1) },
        virarEsquerda: { args: 0, ex: 'virarEsquerda()', fn: () => vira(-1) },
        regar: { args: 0, ex: 'regar()', fn: async (_, l) => {
          const k = x + ',' + y;
          if (flores[k] === undefined) throw new Erro('Não tem flor aqui. A água foi desperdiçada!', l);
          const g = $('gotas'); poe(g, X(x), X(y));
          await c.anda(450, t => { g.innerHTML = Array.from({ length: 9 }, (_, i) => { const a = i * .7, r = 14 + 36 * t; return `<circle cx="${Math.cos(a) * r}" cy="${Math.sin(a) * r}" r="${7 * (1 - t) + 1}" fill="#3fa7e0"/>`; }).join(''); });
          g.innerHTML = ''; if (!flores[k]) { flores[k] = 1; pinta(k, 1); c.som('ding'); }
        } },
      },
      async confere() { const n = Object.values(flores).filter(v => !v).length; return n ? `Ainda ${n === 1 ? 'tem 1 flor' : `têm ${n} flores`} com sede.`.replace('têm', 'há') : null; },
    };
  },
};

// ================= SEMÁFORO =================
const Semaforo = {
  id: 'semaforo', nome: 'Semáforo', vb: '0 20 640 580',
  botoes: { 'acender(verde)': 'carros passam', 'acender(amarelo)': 'carros freiam', 'acender(vermelho)': 'carros param, pedestres passam', 'esperar(1)': 'espera esses segundos' },
  sensores: { temCarro: 'verdadeiro se há carro na fila', temPedestre: 'verdadeiro se há pedestre esperando' },
  fases: [
    { t: 'Sinal verde', x: 'Três carros querem passar. Acenda o <b>verde</b> e use <code>esperar</code>. Passa <b>um carro por segundo</b>.', b: ['acender(verde)', 'esperar(1)'], c: [3, 0], sol: 'acender(verde)\nesperar(3)', d: 'Três carros precisam de três segundos.' },
    { t: 'Freando com cuidado', x: 'Deixe os 3 carros passarem e termine no <b>vermelho</b>. Antes do vermelho vem o <b>amarelo</b>, por pelo menos 1 segundo, para dar tempo de frear.', b: ['acender(verde)', 'acender(amarelo)', 'acender(vermelho)', 'esperar(1)'], c: [3, 0], fim: 'vermelho', sol: 'acender(verde)\nesperar(3)\nacender(amarelo)\nesperar(1)\nacender(vermelho)', d: 'Verde, espera, amarelo, espera, vermelho.' },
    { t: 'Hora do pedestre', x: 'No vermelho, atravessa <b>um pedestre por segundo</b>. Faça passar os 2 carros e depois os 3 pedestres.', b: ['acender(verde)', 'acender(amarelo)', 'acender(vermelho)', 'esperar(1)'], c: [2, 3], sol: 'acender(verde)\nesperar(2)\nacender(amarelo)\nesperar(1)\nacender(vermelho)\nesperar(3)', d: 'Depois de acender o vermelho, espere 3 segundos.' },
    { t: 'Sem parar', x: 'São 6 carros e 3 pedestres, mas ninguém gosta de esperar: cada <code>esperar</code> pode ter no máximo <b>2 segundos</b>. Use <code>repita</code> para o sinal funcionar várias vezes.', b: ['repita 3 vezes\n  \nfim', 'acender(verde)', 'acender(amarelo)', 'acender(vermelho)', 'esperar(1)'], c: [6, 3], maxE: 2, usa: ['repita'], max: 8, sol: 'repita 3 vezes\n  acender(verde)\n  esperar(2)\n  acender(amarelo)\n  esperar(1)\n  acender(vermelho)\n  esperar(1)\nfim', d: 'Em cada volta passam 2 carros e 1 pedestre.' },
    { t: 'Fila surpresa', x: 'Ninguém sabe o tamanho da fila! Deixe o verde <code>enquanto temCarro faça</code> e o vermelho <code>enquanto temPedestre faça</code>.', b: ['enquanto temCarro faça\n  \nfim', 'enquanto temPedestre faça\n  \nfim', 'acender(verde)', 'acender(amarelo)', 'acender(vermelho)', 'esperar(1)'], c: () => [sorteia(3, 8), sorteia(2, 5)], usa: ['enquanto'], sol: 'acender(verde)\nenquanto temCarro faça\n  esperar(1)\nfim\nacender(amarelo)\nesperar(1)\nacender(vermelho)\nenquanto temPedestre faça\n  esperar(1)\nfim', d: 'Dentro de cada "enquanto" vai um esperar(1).' },
    { t: 'Modo livre', livre: 1, x: 'A rua é sua! Controle o sinal do seu jeito. Recomeçar muda a quantidade de carros e pedestres.', b: null, c: () => [sorteia(4, 9), sorteia(3, 5)] },
  ].map(f => ({ ...f, cfg: () => { const [carros, peds] = typeof f.c === 'function' ? f.c() : f.c; return { carros, peds, fim: f.fim, maxE: f.maxE }; } })),
  criar(svg, cfg, c) {
    const cores = ['#e8435f', '#3d5bd9', '#ffc531', '#17a398', '#8a4fd3', '#ff7a45'], FAIXA = 318;
    let luz = 'vermelho', amarelo = 0;
    const carro = k => `<ellipse cx="0" cy="26" rx="54" ry="7" fill="#000" opacity=".22"/><path d="M-52 18Q-56-4-38-8L-26-30Q-22-36-14-36H12Q20-36 25-29L36-9Q54-7 54 8V18Q54 22 49 22H-47Q-52 22-52 18Z" fill="${k}"/><path d="M-52 10H54V18Q54 22 49 22H-47Q-52 22-52 18Z" fill="#000" opacity=".16"/><path d="M-29-10-19-28H-3V-10ZM3-10V-28H12Q17-28 19-24L27-10Z" fill="#d8f3ff"/><rect x="46" y="-3" width="8" height="8" rx="3" fill="#fff3b0"/><g fill="#231436"><circle cx="-28" cy="20" r="12"/><circle cx="30" cy="20" r="12"/></g><g fill="#cfc8de"><circle cx="-28" cy="20" r="5"/><circle cx="30" cy="20" r="5"/></g>`;
    const casa = (x, w, h, k, t) => `<g transform="translate(${x} 262)"><rect y="${-h}" width="${w}" height="${h}" fill="${k}"/><rect x="${w * .72}" y="${-h}" width="${w * .28}" height="${h}" fill="#000" opacity=".1"/><path d="M-8 ${-h}H${w + 8}L${w - 10} ${-h - 34}H10Z" fill="${t}"/>${[0, 1, 2].filter(i => h > 70 + i * 52).map(i => `<rect x="${w * .16}" y="${-h + 16 + i * 52}" width="${w * .24}" height="28" rx="3" fill="var(--vidro)" stroke="#fff" stroke-width="4"/><rect x="${w * .58}" y="${-h + 16 + i * 52}" width="${w * .24}" height="28" rx="3" fill="var(--vidro)" stroke="#fff" stroke-width="4"/>`).join('')}<path d="M${w / 2 - 13} 0V-36Q${w / 2}-50 ${w / 2 + 13}-36V0Z" fill="#6d4226"/></g>`;
    const arv = x => `<g transform="translate(${x} 266)"><path d="M0 0V-46" stroke="#8b5a3c" stroke-width="11"/><circle cy="-70" r="33" fill="#3f9b57"/><circle cx="-9" cy="-78" r="20" fill="#5cb870"/></g>`;
    svg.innerHTML = `<g>${casa(-60, 130, 150, '#ffd0a1', '#c23f3a')}${casa(92, 120, 186, '#f7899a', '#8a4fd3')}${casa(236, 104, 124, '#ffe08a', '#e2703a')}${casa(556, 150, 168, '#a9c8ff', '#c23f3a')}${arv(76)}${arv(222)}</g>
      <rect x="-700" y="258" width="2040" height="44" fill="#d9d2e6"/><rect x="-700" y="296" width="2040" height="8" fill="#a99fc0"/><rect x="-700" y="304" width="2040" height="170" fill="#574a72"/><path d="M-690 389H${FAIXA - 20}M${FAIXA + 130} 389H1340" stroke="#ffe08a" stroke-width="7" stroke-dasharray="38 26"/>
      ${[0, 1, 2, 3].map(i => `<rect x="${FAIXA + 6}" y="${314 + i * 40}" width="96" height="22" rx="2" fill="#fff"/>`).join('')}<rect x="${FAIXA - 18}" y="308" width="9" height="162" fill="#fff"/>
      <rect x="-700" y="474" width="2040" height="8" fill="#a99fc0"/><rect x="-700" y="482" width="2040" height="70" fill="#e6e0f0"/><rect x="-700" y="552" width="2040" height="500" fill="var(--chao)"/>
      <g id="chegou"></g><g id="carros"></g><g id="peds"></g>
      <g transform="translate(492 512)"><ellipse rx="34" ry="8" fill="#000" opacity=".2"/><rect x="-8" y="-240" width="16" height="240" fill="#4b3a6b"/><rect x="-20" y="-10" width="40" height="12" rx="4" fill="#38285a"/><rect x="-46" y="-452" width="92" height="232" rx="24" fill="#38285a"/><rect x="-46" y="-452" width="74" height="232" rx="24" fill="#4b3a6b"/>
      ${['vermelho', 'amarelo', 'verde'].map((n, i) => `<circle id="halo-${n}" cy="${-408 + i * 71}" r="44" opacity="0"/><circle id="l-${n}" cy="${-408 + i * 71}" r="28"/><path d="M-32 ${-414 + i * 71}Q-30 ${-442 + i * 71} 0 ${-442 + i * 71}T32 ${-414 + i * 71}Q20 ${-432 + i * 71} 0 ${-432 + i * 71}T-32 ${-414 + i * 71}Z" fill="#231436"/>`).join('')}
      <g transform="translate(0 -176)"><rect x="-30" y="-26" width="60" height="46" rx="10" fill="#231436"/><text id="tempo" y="8" text-anchor="middle" font-size="30" font-weight="800" fill="#7dffb2">0</text></g></g>`;
    const $ = i => svg.querySelector('#' + i), ON = { vermelho: '#ff3b4e', amarelo: '#ffd21f', verde: '#2fe07a' }, OFF = { vermelho: '#6b2740', amarelo: '#6b5530', verde: '#24574d' };
    const pinta = () => Object.keys(ON).forEach(k => { const a = k === luz; $('l-' + k).setAttribute('fill', a ? ON[k] : OFF[k]); $('halo-' + k).setAttribute('fill', ON[k]); $('halo-' + k).setAttribute('opacity', a ? .3 : 0); });
    pinta();
    const cx = i => 236 - i * 122, px = i => FAIXA + 54 - i * 44, nomes = Object.keys(BICHOS);
    const carros = Array.from({ length: cfg.carros }, (_, i) => { const e = no(carro(cores[i % 6])); $('carros').append(e); poe(e, cx(i), 432); return e; });
    const peds = Array.from({ length: cfg.peds }, (_, i) => { const e = no(bicho(nomes[i % 5])); $('peds').append(e); poe(e, px(i), 540); return e; });
    let tempo = 0, foi = 0;
    return {
      constantes: { verde: 'verde', amarelo: 'amarelo', vermelho: 'vermelho' },
      sensores: { temCarro: () => carros.length > 0, temPedestre: () => peds.length > 0 },
      comandos: {
        acender: { args: 1, ex: 'acender(verde)', fn: async ([k], l) => {
          if (!ON[k]) throw new Erro('As cores são verde, amarelo e vermelho.', l);
          if (k === 'vermelho' && (luz === 'verde' || (luz === 'amarelo' && !amarelo))) { c.treme(); throw new Erro(luz === 'verde' ? 'Iiiih! Do verde direto para o vermelho não dá tempo de frear. Use o amarelo antes.' : 'O amarelo foi rápido demais! Use esperar(1) antes do vermelho.', l); }
          luz = k; amarelo = 0; pinta(); await c.anda(250, () => {});
        } },
        esperar: { args: 1, ex: 'esperar(2)', fn: async ([n], l, int) => {
          int(n, l);
          if (cfg.maxE && n > cfg.maxE) throw new Erro(`Muito tempo! Nesta fase cada esperar vai até ${cfg.maxE}.`, l);
          for (let i = 0; i < n; i++) {
            tempo = i + 1; $('tempo').textContent = tempo;
            if (luz === 'verde' && carros.length) { const f = carros.shift(); await c.anda(720, k => { poe(f, cx(0) + 900 * k * k, 432); carros.forEach((e, j) => poe(e, cx(j + 1) + 122 * k, 432)); }); f.remove(); }
            else if (luz === 'vermelho' && peds.length) { const f = peds.shift(), m = foi++; await c.anda(720, k => { poe(f, px(0) + (m * 40 - 60) * k, 540 - 250 * k - Math.abs(Math.sin(k * 12)) * 7); peds.forEach((e, j) => poe(e, px(j + 1) + 44 * k, 540)); }); $('chegou').append(f); }
            else await c.anda(600, () => {});
            if (luz === 'amarelo') amarelo++;
          }
          $('tempo').textContent = 0;
        } },
      },
      async confere() {
        if (carros.length) return `Ainda ${carros.length === 1 ? 'falta' : 'faltam'} ${plural(carros.length, 'carro', 'carros')} na fila.`;
        if (peds.length) return `Ainda ${peds.length === 1 ? 'falta' : 'faltam'} ${plural(peds.length, 'pedestre', 'pedestres')} atravessar.`;
        return cfg.fim && luz !== cfg.fim ? `O sinal precisa terminar no ${cfg.fim}.` : null;
      },
    };
  },
};
const MUNDOS = [Elevador, Robo, Semaforo];
