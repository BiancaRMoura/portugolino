// Portugolino: a linguagem. Lê o texto da criança, monta uma árvore e executa comando por comando.
class Erro extends Error { constructor(msg, linha) { super(msg); this.linha = linha; } }
class Parou extends Error {}

const semAcento = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const RESERVADAS = ['repita', 'vezes', 'enquanto', 'faca', 'se', 'entao', 'senao', 'fim', 'fimse', 'fimenquanto', 'fimrepita', 'fimpara', 'para', 'de', 'ate', 'e', 'ou', 'nao', 'inteiro', 'real', 'verdadeiro', 'falso', 'inicio', 'programa', 'escreva'];
const FINS = ['fim', 'fimse', 'fimenquanto', 'fimrepita', 'fimpara'];

function separar(texto) {
  const out = [];
  texto.split('\n').forEach((l, i) => {
    const linha = i + 1;
    const re = /\s+|\/\/.*|"([^"]*)"|(\d+(?:[.,]\d+)?)|([\p{L}_][\p{L}\d_]*)|(<-|:=|<=|>=|<>|!=|==|[-+*\/()<>=,;])|(.)/gu;
    let m;
    while ((m = re.exec(l))) {
      if (m[1] !== undefined) out.push({ t: 'txt', v: m[1], linha });
      else if (m[2]) out.push({ t: 'num', v: parseFloat(m[2].replace(',', '.')), linha });
      else if (m[3]) out.push({ t: 'nome', v: semAcento(m[3]), cru: m[3], linha });
      else if (m[4]) { if (m[4] !== ';') out.push({ t: 'op', v: m[4], linha }); }
      else if (m[5]) throw new Erro(m[5] === '"' ? 'Faltou fechar as aspas do texto.' : `Não conheço o símbolo ${m[5]}`, linha);
    }
  });
  return out;
}

function parecida(p, lista) {
  const d = (a, b) => {
    const m = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 0; j <= b.length; j++) m[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
    return m[a.length][b.length];
  };
  let melhor = null, n = 3;
  for (const x of lista) { const k = d(p, semAcento(x)); if (k < n && k < p.length) { n = k; melhor = x; } }
  return melhor;
}

// mundo = { comandos: {nome: {args, fn}}, sensores: {nome: fn}, constantes: {nome: valor} }
function montar(texto, mundo) {
  const tk = separar(texto); let p = 0;
  const usa = new Set(), variaveis = new Set();
  const nomes = o => Object.keys(o);
  const acha = (o, v) => nomes(o).find(k => semAcento(k) === v);
  const ve = v => tk[p] && tk[p].t !== 'txt' && tk[p].v === v;
  const ultima = () => (tk[p] || tk[tk.length - 1] || { linha: 1 }).linha;
  const come = v => ve(v) && !!tk[p++];
  const exige = (v, msg, linha) => { if (!come(v)) throw new Erro(msg, linha || ultima()); };

  function bloco(abre, ateSenao) {
    const lista = [];
    while (true) {
      if (p >= tk.length) {
        if (abre) throw new Erro(`O "${abre.cru}" da linha ${abre.linha} precisa de um "fim" para fechar.`, abre.linha);
        return lista;
      }
      if (tk[p].t === 'nome' && FINS.includes(tk[p].v)) {
        if (!abre) throw new Erro('Tem um "fim" sobrando aqui.', tk[p].linha);
        p++; return lista;
      }
      if (ve('senao')) {
        if (!ateSenao) throw new Erro('"senão" só funciona dentro de um "se".', tk[p].linha);
        return lista;
      }
      lista.push(instrucao());
    }
  }

  function instrucao() {
    const t = tk[p++], linha = t.linha;
    if (t.t !== 'nome') throw new Erro(`Não entendi "${t.v}" aqui. Cada linha começa com um comando.`, linha);
    switch (t.v) {
      case 'inicio': case 'programa': throw new Erro('O início e o fim do programa já estão prontos. Escreva só o que vai no meio.', linha);
      case 'repita': {
        usa.add('repita'); const n = expr(linha); come('vezes'); come('faca');
        return { t: 'repita', n, corpo: bloco(t), linha };
      }
      case 'enquanto': {
        usa.add('enquanto'); const c = expr(linha); come('faca');
        return { t: 'enquanto', c, corpo: bloco(t), linha };
      }
      case 'para': {
        usa.add('para'); const v = tk[p++];
        if (!v || v.t !== 'nome') throw new Erro('Escreva assim: para i de 1 até 5 faça', linha);
        variaveis.add(v.v); exige('de', 'Escreva assim: para i de 1 até 5 faça', linha);
        const a = expr(linha); exige('ate', 'Escreva assim: para i de 1 até 5 faça', linha);
        const b = expr(linha); come('faca');
        return { t: 'para', v: v.v, a, b, corpo: bloco(t), linha };
      }
      case 'se': {
        usa.add('se'); const c = expr(linha); come('entao');
        const sim = bloco(t, true); let nao = [];
        if (come('senao')) nao = bloco(t);
        return { t: 'se', c, sim, nao, linha };
      }
      case 'escreva': {
        exige('(', 'Escreva assim: escreva("oi")', linha); const a = expr(linha); exige(')', 'Faltou fechar o parêntese ).', linha);
        return { t: 'escreva', a, linha };
      }
      case 'inteiro': case 'real': {
        const v = tk[p++];
        if (!v || v.t !== 'nome') throw new Erro('Depois de "inteiro" vem o nome da variável.', linha);
        variaveis.add(v.v);
        if (ve('<-') || ve('=') || ve(':=')) { p++; usa.add('variavel'); return { t: 'guarda', v: v.v, e: expr(linha), linha }; }
        return { t: 'guarda', v: v.v, e: { t: 'val', v: 0 }, linha };
      }
    }
    if (ve('<-') || ve('=') || ve(':=')) {
      if (acha(mundo.sensores, t.v) || acha(mundo.constantes, t.v) || RESERVADAS.includes(t.v))
        throw new Erro(`"${t.cru}" já é uma palavra do jogo. Escolha outro nome para a variável.`, linha);
      p++; usa.add('variavel'); variaveis.add(t.v);
      return { t: 'guarda', v: t.v, e: expr(linha), linha };
    }
    const nome = acha(mundo.comandos, t.v);
    if (!nome) {
      const s = parecida(t.v, [...nomes(mundo.comandos), 'repita', 'enquanto', 'se', 'fim', 'senão', 'para', 'escreva']);
      throw new Erro(`Não conheço "${t.cru}".` + (s ? ` Você quis dizer "${s}"?` : ' Veja os comandos nos botões.'), linha);
    }
    const cmd = mundo.comandos[nome];
    exige('(', `Faltaram os parênteses. Escreva assim: ${cmd.ex}`, linha);
    const args = [];
    if (!ve(')')) do args.push(expr(linha)); while (come(','));
    exige(')', `Faltou fechar o parêntese ). Escreva assim: ${cmd.ex}`, linha);
    if (args.length !== cmd.args) throw new Erro(cmd.args ? `${nome} precisa de um valor dentro dos parênteses. Escreva assim: ${cmd.ex}` : `${nome} não leva nada dentro dos parênteses. Escreva assim: ${cmd.ex}`, linha);
    usa.add(nome);
    return { t: 'cmd', nome, args, linha };
  }

  const NIVEIS = [['ou'], ['e'], ['=', '==', '<>', '!=', '<', '>', '<=', '>=', '<-'], ['+', '-'], ['*', '/']];
  function expr(linha, n = 0) {
    if (n === 2 && ve('nao')) { p++; return { t: 'nao', a: expr(linha, 2), linha }; }
    if (n === NIVEIS.length) return atomo(linha);
    let a = expr(linha, n + 1);
    while (tk[p] && tk[p].t !== 'txt' && tk[p].linha === linha && NIVEIS[n].includes(tk[p].v)) {
      const op = tk[p++].v; let b = expr(linha, n + 1);
      if (op === '<-') { b = { t: 'conta', op: '-', a: { t: 'val', v: 0 }, b, linha }; a = { t: 'conta', op: '<', a, b, linha }; }
      else a = { t: 'conta', op, a, b, linha };
    }
    return a;
  }
  function atomo(linha) {
    const t = tk[p];
    if (!t || t.linha !== linha) throw new Erro('Esta linha ficou incompleta. Faltou um valor.', linha);
    p++;
    if (t.t === 'num' || t.t === 'txt') return { t: 'val', v: t.v };
    if (t.v === '-') return { t: 'conta', op: '-', a: { t: 'val', v: 0 }, b: atomo(linha), linha };
    if (t.v === '(') { const e = expr(linha); exige(')', 'Faltou fechar o parêntese ).', linha); return e; }
    if (t.t === 'nome') {
      if (t.v === 'verdadeiro' || t.v === 'falso') return { t: 'val', v: t.v === 'verdadeiro' };
      const c = acha(mundo.constantes, t.v); if (c) return { t: 'val', v: mundo.constantes[c] };
      const s = acha(mundo.sensores, t.v); if (s) { if (come('(')) exige(')', 'Faltou fechar o parêntese ).', linha); usa.add(s); return { t: 'sensor', nome: s }; }
      if (acha(mundo.comandos, t.v)) throw new Erro(`${t.cru} é uma ordem, não uma pergunta. Coloque em uma linha só para ele.`, linha);
      if (!RESERVADAS.includes(t.v)) {
        if (!variaveis.has(t.v)) {
          const q = parecida(t.v, [...nomes(mundo.sensores), ...nomes(mundo.constantes), ...variaveis]);
          throw new Erro(`Não sei o que é "${t.cru}".` + (q ? ` Você quis dizer "${q}"?` : ' Guarde um valor nela antes de usar.'), linha);
        }
        return { t: 'var', v: t.v, cru: t.cru, linha };
      }
    }
    throw new Erro(`Não esperava "${t.cru || t.v}" aqui.`, linha);
  }
  return { corpo: bloco(null), usa };
}

// h = { linha(n), falar(txt), confere() }: confere lança Parou quando a criança aperta Parar
async function executar(arvore, mundo, h) {
  const mem = {}; let passos = 0;
  const val = e => {
    switch (e.t) {
      case 'val': return e.v;
      case 'var': if (!(e.v in mem)) throw new Erro(`A variável "${e.cru}" ainda está vazia.`, e.linha); return mem[e.v];
      case 'sensor': return mundo.sensores[e.nome]();
      case 'nao': return !val(e.a);
    }
    const a = val(e.a);
    if (e.op === 'e') return !!a && !!val(e.b);
    if (e.op === 'ou') return !!a || !!val(e.b);
    const b = val(e.b);
    switch (e.op) {
      case '+': return a + b; case '-': return a - b; case '*': return a * b;
      case '/': if (b === 0) throw new Erro('Não dá para dividir por zero.', e.linha); return a / b;
      case '=': case '==': return a === b; case '<>': case '!=': return a !== b;
      case '<': return a < b; case '>': return a > b; case '<=': return a <= b; case '>=': return a >= b;
    }
  };
  const inteiro = (v, linha) => {
    if (typeof v !== 'number' || v < 0 || v % 1) throw new Erro('Aqui precisa ser um número inteiro, como 1, 2 ou 3.', linha);
    return v;
  };
  const passo = async linha => {
    h.confere();
    if (++passos > 3000) throw new Erro('Seu programa está repetindo sem parar! Confira a condição do "enquanto".', linha);
    if (passos % 100 === 0) await new Promise(r => setTimeout(r));
    h.linha(linha);
  };
  async function roda(lista) {
    for (const i of lista) {
      await passo(i.linha);
      if (i.t === 'cmd') { await mundo.comandos[i.nome].fn(i.args.map(val), i.linha, inteiro); h.confere(); }
      else if (i.t === 'guarda') mem[i.v] = val(i.e);
      else if (i.t === 'escreva') { const v = val(i.a); await h.falar(v === true ? 'verdadeiro' : v === false ? 'falso' : String(v)); }
      else if (i.t === 'se') await roda(val(i.c) ? i.sim : i.nao);
      else if (i.t === 'repita') { const n = inteiro(val(i.n), i.linha); for (let k = 0; k < n; k++) { await passo(i.linha); await roda(i.corpo); } }
      else if (i.t === 'enquanto') { while (val(i.c)) { await passo(i.linha); await roda(i.corpo); } }
      else if (i.t === 'para') { const b = inteiro(val(i.b), i.linha); for (let k = inteiro(val(i.a), i.linha); k <= b; k++) { mem[i.v] = k; await passo(i.linha); await roda(i.corpo); } }
    }
  }
  await roda(arvore.corpo);
}
if (typeof module !== 'undefined') module.exports = { montar, executar, Erro, Parou };
