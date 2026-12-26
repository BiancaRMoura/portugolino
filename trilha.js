// A trilha: 8 módulos, cada um com atividades em ordem.
// tipos: ver (assistir), quiz (perguntas), guia (tutorial passo a passo), ordem (montar com peças), fase (escrever o código)
// "de" aproveita uma fase de mundos.js. O id de cada atividade guarda o progresso: não mude os que já existem.
const E = 0, R = 1, S_ = 2;
const elev = (andar, gente = [], extra = {}) => () => ({ andar, gente, ...extra });
const jardim = (...m) => () => ({ m });
const rua = (carros, peds) => () => ({ carros, peds });

const TRILHA = [
  { id: 'ola', nome: 'Olá, computador!', fig: 'Craque do computador', aprendi: 'Um programa é uma lista de ordens. O computador faz exatamente o que está escrito.', ex: 'subir(2)', ats: [
    { k: 'ver', tipo: 'ver', m: E, t: 'O que é programar?', x: 'Oi, {nome}! Eu sou a Lila e vou ensinar você a programar. <b>Programar</b> é dar ordens para o computador. Esta ordem diz: suba 2 andares. Toque em <b>Rodar</b> e olhe o elevador!', cfg: elev(0, [G('Nina', 0, 2, 'dentro')]), sol: 'subir(2)', depois: 'Viu? Você deu a ordem e o elevador obedeceu.' },
    { k: 'quiz', tipo: 'quiz', m: E, t: 'Você entendeu?', x: 'O que é um <b>programa</b>?', op: ['Um desenho na parede', 'Uma lista de ordens para o computador', 'Um lanche da tarde'], certo: 1, depois: 'Isso! O computador lê a lista e faz cada ordem.', cfg: elev(0) },
    { k: 'guia', tipo: 'guia', m: E, t: 'Seu primeiro programa', b: ['subir(1)'], cfg: elev(0, [G('Tito', 0, 2, 'dentro')], { auto: 1 }), sol: 'subir(2)', passos: [
      { x: 'Agora é com você! O Tito quer ir ao andar <b>2</b>. Toque no botão <code>subir(1)</code> que está piscando.', alvo: '#chips button', ok: c => /subir/.test(c) },
      { x: 'A ordem apareceu no seu programa! O número diz <b>quantos andares</b> subir. Apague o <b>1</b> e escreva <b>2</b>.', alvo: '.editor', ok: c => /^\s*subir\(\s*2\s*\)\s*$/.test(c) },
      { x: 'Perfeito! Agora toque em <b>Rodar</b> para o elevador obedecer.', alvo: '#rodar' }] },
    { de: [E, 0] }] },

  { id: 'ordem', nome: 'Uma ordem de cada vez', fig: 'Mestre do elevador', aprendi: 'O computador lê de cima para baixo, uma linha de cada vez. A ordem das linhas importa!', ex: 'subir(3)\ndescer(1)', ats: [
    { k: 'ver', tipo: 'ver', m: E, t: 'De cima para baixo', x: 'O computador começa na <b>linha 1</b> e vai descendo. Rode e acompanhe a linha que acende.', cfg: elev(0, [G('Mel', 0, 2, 'dentro')]), sol: 'subir(4)\ndescer(2)', depois: 'Primeiro ele subiu 4, depois desceu 2.' },
    { k: 'quiz', tipo: 'quiz', m: E, t: 'Adivinhe o andar', x: 'O elevador começa no andar 0. Em qual andar ele vai parar?', cod: 'subir(3)\ndescer(1)', op: ['Andar 3', 'Andar 4', 'Andar 2'], certo: 2, depois: 'Isso! Sobe 3, desce 1 e para no 2.', cfg: elev(0) },
    { de: [E, 1] },
    { k: 'ordem', tipo: 'ordem', m: E, t: 'Monte o programa', x: 'As peças estão embaralhadas! Toque nelas na ordem certa: busque a Mel no andar <b>1</b> e leve até o <b>3</b>. A porta precisa abrir para ela entrar e fechar para o elevador andar.', cfg: elev(0, [G('Mel', 1, 3)]), sol: 'subir(1)\nabrirPorta()\nfecharPorta()\nsubir(2)\nabrirPorta()', d: 'Comece subindo 1 andar, onde a Mel está.' },
    { de: [E, 2] },
    { k: 'conserta', tipo: 'fase', m: E, t: 'Caça ao erro', x: 'Este programa tem um <b>erro</b>: a Nina não consegue chegar ao andar 5. Rode, veja o que acontece e conserte!', b: ['subir(1)', 'abrirPorta()', 'fecharPorta()'], ini: 'subir(3)\nabrirPorta()\nsubir(2)\nabrirPorta()', cfg: elev(0, [G('Nina', 3, 5)]), sol: 'subir(3)\nabrirPorta()\nfecharPorta()\nsubir(2)\nabrirPorta()', d: 'O elevador não anda de porta aberta. O que falta depois de abrir?' },
    { de: [E, 3] }] },

  { id: 'direcao', nome: 'Direita e esquerda', fig: 'Jardineiro robô', aprendi: 'O robô anda para onde os olhos dele apontam. Direita e esquerda são as do robô, não as suas.', ex: 'avancar(2)\nvirarDireita()', ats: [
    { k: 'ver', tipo: 'ver', m: R, t: 'Conheça o robô', x: 'Este é o robô jardineiro! Ele <b>avança</b> para onde está olhando e <b>vira</b> sem sair do lugar. Rode para ver.', cfg: jardim('......', '>.....', '......', '..f...', '......', '......'), sol: 'avancar(2)\nvirarDireita()\navancar(2)\nregar()', depois: 'Ele andou, virou, andou de novo e regou a flor.' },
    { de: [R, 0] },
    { k: 'quiz', tipo: 'quiz', m: R, t: 'Para que lado?', x: 'O robô está olhando para <b>cima</b>. Se ele virar à direita, onde vai parar?', cod: 'virarDireita()\navancar(2)', op: ['Na flor', 'Na pedra', 'Em nenhum dos dois'], certo: 0, depois: 'Isso! Olhando para cima, a direita dele é o lado da flor.', cfg: jardim('......', '......', '......', '#.^.f.', '......', '......') },
    { de: [R, 1] },
    { k: 'ordem', tipo: 'ordem', m: R, t: 'Monte o caminho', x: 'Toque nas peças para levar o robô até a flor. Cuidado com a pedra!', cfg: jardim('......', '......', '....f.', '....#.', '>.....', '......'), sol: 'avancar(3)\nvirarEsquerda()\navancar(2)\nvirarDireita()\navancar(1)\nregar()', d: 'Ande 3, vire à esquerda para subir e depois vire à direita.' },
    { de: [R, 2] }] },

  { id: 'tempo', nome: 'Na hora certa', fig: 'Guarda de trânsito', aprendi: 'Com esperar, o programa conta o tempo antes de fazer a próxima ordem.', ex: 'acender(verde)\nesperar(3)', ats: [
    { k: 'ver', tipo: 'ver', m: S_, t: 'Conheça o semáforo', x: 'Aqui você controla o sinal! <code>acender</code> troca a cor e <code>esperar</code> conta os segundos. Rode e veja os carros.', cfg: rua(2, 1), sol: 'acender(verde)\nesperar(2)\nacender(amarelo)\nesperar(1)\nacender(vermelho)\nesperar(1)', depois: 'No verde passam os carros. No vermelho passam os pedestres.' },
    { de: [S_, 0] },
    { k: 'quiz', tipo: 'quiz', m: S_, t: 'Qual cor vem agora?', x: 'O sinal está <b>verde</b> e você quer parar os carros com segurança. Qual cor acende primeiro?', op: ['Vermelho', 'Amarelo', 'Azul'], certo: 1, depois: 'Isso! O amarelo avisa que é hora de frear.', cfg: rua(3, 2) },
    { de: [S_, 1] }, { de: [S_, 2] }] },

  { id: 'repita', nome: 'De novo, de novo!', fig: 'Mestre da repetição', aprendi: 'O repita faz as linhas de dentro acontecerem várias vezes. O fim mostra onde a repetição acaba.', ex: 'repita 3 vezes\n  subir(1)\nfim', ats: [
    { k: 'ver', tipo: 'ver', m: R, t: 'Escreva menos, faça mais', x: 'Regar 3 flores precisaria de 6 linhas. Com <code>repita</code>, bastam 4! Veja a linha acesa <b>voltar</b> para o começo.', cfg: jardim('......', '......', '>fff..', '......', '......', '......'), sol: 'repita 3 vezes\n  avancar(1)\n  regar()\nfim', depois: 'O que fica entre repita e fim aconteceu 3 vezes.' },
    { k: 'quiz', tipo: 'quiz', m: E, t: 'Conte as voltas', x: 'O elevador começa no 0. Em qual andar ele vai parar?', cod: 'repita 2 vezes\n  subir(2)\nfim', op: ['Andar 2', 'Andar 4', 'Andar 5'], certo: 1, depois: 'Isso! Subiu 2, duas vezes: 4 andares.', cfg: elev(0) },
    { k: 'guia', tipo: 'guia', m: R, t: 'Sua primeira repetição', b: ['repita 4 vezes\n  \nfim', 'avancar(1)', 'regar()'], cfg: jardim('......', '......', '......', '>ffff.', '......', '......'), sol: 'repita 4 vezes\n  avancar(1)\n  regar()\nfim', passos: [
      { x: 'São 4 flores em fila. Comece tocando em <code>repita 4 vezes</code>.', alvo: '#chips button:nth-child(1)', ok: c => /repita 4/i.test(c) },
      { x: 'O <b>fim</b> já veio junto! Agora vamos colocar as ordens <b>lá dentro</b>. Toque em <code>avancar(1)</code>.', alvo: '#chips button:nth-child(2)', ok: c => /repita[^]*avancar\(1\)[^]*fim/i.test(c) },
      { x: 'Depois de andar, o robô precisa regar. Toque em <code>regar()</code>.', alvo: '#chips button:nth-child(3)', ok: c => /avancar\(1\)\s*regar\(\)\s*fim/i.test(c) },
      { x: 'Prontinho! Toque em <b>Rodar</b>.', alvo: '#rodar' }] },
    { de: [R, 3] }, { de: [E, 4] },
    { k: 'conserta', tipo: 'fase', m: R, t: 'Caça ao erro', x: 'O robô deveria regar as 5 flores, mas bate no fim do jardim. Ache o <b>erro</b> e conserte!', b: ['avancar(1)', 'regar()'], ini: 'repita 5 vezes\n  avancar(2)\n  regar()\nfim', cfg: jardim('......', '>fffff', '......', '..#...', '......', '....#.'), usa: ['repita'], sol: 'repita 5 vezes\n  avancar(1)\n  regar()\nfim', d: 'As flores estão uma do lado da outra. Quantos quadrados o robô deve andar por vez?' },
    { de: [R, 4] }, { de: [S_, 3] }] },

  { id: 'variavel', nome: 'A caixinha com nome', fig: 'Caixinha mágica', aprendi: 'Uma variável é uma caixinha com nome que guarda um valor. Você pode usar e trocar o valor quando quiser.', ex: 'numero <- 3\nsubir(numero)', ats: [
    { k: 'ver', tipo: 'ver', m: E, t: 'Guardando um número', x: 'Imagine uma caixinha com a etiqueta <b>numero</b>. A setinha <code>&lt;-</code> coloca o 3 lá dentro. Depois, é só chamar a caixinha pelo nome!', cfg: elev(0, [G('Juca', 0, 3, 'dentro')]), sol: 'numero <- 3\nescreva(numero)\nsubir(numero)', depois: 'O elevador abriu a caixinha, achou o 3 e subiu 3 andares.' },
    { k: 'quiz', tipo: 'quiz', m: E, t: 'O que tem na caixinha?', x: 'A segunda linha pega o que está na caixinha e <b>soma 1</b>. Quantos andares o elevador sobe?', cod: 'numero <- 2\nnumero <- numero + 1\nsubir(numero)', op: ['3 andares', '2 andares', '1 andar'], certo: 0, depois: 'Isso! 2 + 1 = 3, e a caixinha passou a guardar 3.', cfg: elev(0) },
    { k: 'lado', tipo: 'fase', m: R, t: 'Lados iguais', x: 'As duas flores estão à <b>mesma distância</b>. Guarde 4 na variável <code>lado</code> e use <code>avancar(lado)</code> nas duas vezes.', b: ['lado <- 4', 'avancar(lado)', 'virarDireita()', 'regar()'], cfg: jardim('>...f.', '.#....', '..#...', '......', '....f.', '.#....'), usa: ['variavel'], sol: 'lado <- 4\navancar(lado)\nregar()\nvirarDireita()\navancar(lado)\nregar()', d: 'Primeiro guarde o 4. Depois ande, regue, vire, ande e regue.' },
    { de: [E, 5] }] },

  { id: 'se', nome: 'E se...?', fig: 'Detetive do se', aprendi: 'O se faz uma pergunta. As linhas de dentro só acontecem quando a resposta é sim.', ex: 'se temGente então\n  abrirPorta()\nfim', ats: [
    { k: 'ver', tipo: 'ver', m: E, t: 'O computador pergunta', x: 'Se está chovendo, você pega o guarda-chuva. O computador também decide assim! Veja: ele só abre a porta <b>se tem gente</b>.', cfg: elev(0, [G('Bolota', 2, 0)]), sol: 'repita 3 vezes\n  subir(1)\n  se temGente então\n    abrirPorta()\n    fecharPorta()\n  fim\nfim', depois: 'Nos andares 1 e 3 a resposta foi não. No 2 foi sim!' },
    { k: 'quiz', tipo: 'quiz', m: R, t: 'Sim ou não?', x: 'O robô anda 2 quadrados e pergunta: <b>tem flor?</b> O que acontece depois?', cod: 'avancar(2)\nse temFlor então\n  regar()\nsenão\n  virarDireita()\nfim', op: ['Ele rega', 'Ele vira para a direita', 'Ele faz as duas coisas'], certo: 1, depois: 'Isso! Não tinha flor, então ele fez o que está no senão.', cfg: jardim('......', '......', '>..f..', '......', '......', '......') },
    { k: 'ordem', tipo: 'ordem', m: R, t: 'Monte a pergunta', x: 'Algumas flores faltaram! Monte o programa para o robô regar <b>só</b> onde tem flor.', cfg: jardim('......', '......', '......', '>.ff.f', '......', '......'), sol: 'repita 5 vezes\n  avancar(1)\n  se temFlor então\n    regar()\n  fim\nfim', d: 'Repita, avance, pergunte e regue. Depois feche o "se" e o "repita".' },
    { de: [R, 5] }, { de: [E, 6] }] },

  { id: 'enquanto', nome: 'Enquanto der, vai!', fig: 'Estrela da programação', aprendi: 'O enquanto repete até a resposta virar não. É ótimo quando você não sabe quantas vezes precisa.', ex: 'enquanto caminhoLivre faça\n  avancar(1)\nfim', ats: [
    { k: 'ver', tipo: 'ver', m: R, t: 'Até quando?', x: 'O <code>repita</code> precisa de um número. O <code>enquanto</code> precisa de uma <b>pergunta</b>. O robô vai andar enquanto o caminho estiver livre!', cfg: jardim('......', '......', '>...f#', '......', '......', '......'), sol: 'enquanto caminhoLivre faça\n  avancar(1)\nfim\nregar()', depois: 'Ele parou sozinho quando viu a pedra. Ninguém precisou contar!' },
    { k: 'quiz', tipo: 'quiz', m: E, t: 'Quando ele para?', x: 'Em qual andar este elevador vai parar?', cod: 'enquanto andar < 4 faça\n  subir(1)\nfim', op: ['No 3', 'No 5', 'No 4'], certo: 2, depois: 'Isso! No andar 4, "andar < 4" vira não, e ele para.', cfg: elev(0) },
    { de: [R, 6] }, { de: [S_, 4] }, { de: [E, 7] }, { de: [R, 7] }] },
];
for (const mod of TRILHA) mod.ats = mod.ats.map(a => a.de
  ? { ...MUNDOS[a.de[0]].fases[a.de[1]], tipo: 'fase', m: a.de[0], id: `${MUNDOS[a.de[0]].id}-${a.de[1]}` }
  : { ...a, id: `${mod.id}.${a.k}` });

// ---------- Desenhos ----------
const LILA = `<svg viewBox="-50 -98 100 102" aria-hidden="true"><path d="M-14-4v6M14-4v6" stroke="#ff9f2e" stroke-width="9" stroke-linecap="round"/><path d="M-36-40C-40-92 40-92 36-40 34 2-34 2-36-40Z" fill="#8a4fd3"/><path d="M14-78Q42-68 36-34 32 0 4 0 34-30 14-78Z" fill="#6a35ae"/><path d="M-33-66-36-94-10-79ZM33-66 36-94 10-79Z" fill="#8a4fd3"/><ellipse cy="-20" rx="21" ry="19" fill="#e9d4ff"/><path d="M-12-26q4 6 8 0M4-26q4 6 8 0M-4-15q4 6 8 0" stroke="#a987d6" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-36-44Q-50-24-34-8-26-26-36-44Z" fill="#6a35ae"/><path class="asa" d="M36-44Q52-24 34-8 26-26 36-44Z" fill="#54278f"/><circle cx="-14" cy="-55" r="15" fill="#fff"/><circle cx="14" cy="-55" r="15" fill="#fff"/><g class="olhos"><circle cx="-12" cy="-54" r="7.5" fill="#231436"/><circle cx="12" cy="-54" r="7.5" fill="#231436"/><circle cx="-9.5" cy="-57" r="2.6" fill="#fff"/><circle cx="14.5" cy="-57" r="2.6" fill="#fff"/></g><circle cx="-14" cy="-55" r="17" fill="none" stroke="#ffc531" stroke-width="4"/><circle cx="14" cy="-55" r="17" fill="none" stroke="#ffc531" stroke-width="4"/><path d="M-5-44H5L0-34Z" fill="#ff9f2e"/></svg>`;
const icone = (cor, d) => ({ cor, d });
const FIGS = [
  icone('#3d5bd9', '<rect x="-27" y="-26" width="54" height="40" rx="7" fill="#fff"/><rect x="-21" y="-20" width="42" height="28" rx="3" fill="#8fdcf2"/><circle cx="-8" cy="-9" r="3.5" fill="#231436"/><circle cx="8" cy="-9" r="3.5" fill="#231436"/><path d="M-7 0Q0 6 7 0" stroke="#231436" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-15 25H15L10 14H-10Z" fill="#cfd6f7"/>'),
  icone('#ee6352', '<rect x="-23" y="-29" width="46" height="58" rx="6" fill="#ffc531"/><rect x="-17" y="-21" width="15" height="44" fill="#bfe6f5"/><rect x="2" y="-21" width="15" height="44" fill="#bfe6f5"/><path d="M-15-2-9.500-10-4-2ZM4 2 9.500 10 15 2Z" fill="#231436"/>'),
  icone('#4fae46', '<rect x="-24" y="-20" width="48" height="42" rx="13" fill="#ff7a45"/><circle cx="-10" cy="-6" r="9" fill="#fff"/><circle cx="10" cy="-6" r="9" fill="#fff"/><circle cx="-7" cy="-5" r="4.500" fill="#231436"/><circle cx="13" cy="-5" r="4.500" fill="#231436"/><path d="M0-20V-30M-9 12H9" stroke="#4b3a6b" stroke-width="5" stroke-linecap="round"/><circle cy="-31" r="4" fill="#ffc531"/>'),
  icone('#8a7cab', '<rect x="-15" y="-32" width="30" height="64" rx="10" fill="#38285a"/><circle cy="-19" r="8" fill="#ff3b4e"/><circle r="8" fill="#ffd21f"/><circle cy="19" r="8" fill="#2fe07a"/>'),
  icone('#e8435f', '<path d="M20-12A24 24 0 1 0 23 8" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M8-12 28-8 27-28Z" fill="#fff"/><circle r="8" fill="#ffc531"/>'),
  icone('#17a398', '<path d="M-26-8H26V26H-26Z" fill="#d9914a"/><path d="M4-8H26V26H4Z" fill="#b06f30"/><path d="M-26-8-34-20H-6L0-8ZM26-8 34-20H6L0-8Z" fill="#f0b374"/><rect x="-15" y="3" width="30" height="15" rx="3" fill="#fff"/><text y="16" text-anchor="middle" font-size="15" font-weight="800" fill="#231436">3</text><path d="M0-14l0-16" stroke="#ffc531" stroke-width="5" stroke-linecap="round"/>'),
  icone('#8a4fd3', '<circle cx="-4" cy="-5" r="19" fill="#d8f3ff" stroke="#ffc531" stroke-width="7"/><path d="M11 11 25 26" stroke="#ffc531" stroke-width="10" stroke-linecap="round"/><text x="-4" y="5" text-anchor="middle" font-size="28" font-weight="800" fill="#231436">?</text>'),
  icone('#ff8a1f', '<path d="M-20-24H20V-8Q20 12 0 14-20 12-20-8Z" fill="#ffe06b"/><path d="M4-24H20V-8Q20 12 4 14Z" fill="#f2bb2c"/><path d="M-20-18H-30Q-30 0-16 2M20-18H30Q30 0 16 2" stroke="#ffe06b" stroke-width="5" fill="none"/><path d="M-4 14H4V22H14V29H-14V22H-4Z" fill="#fff"/><path d="M0-18l3.500 7 7.500 1-5.500 5 1.500 8-7-4-7 4 1.500-8-5.500-5 7.500-1Z" fill="#fff"/>'),
];
const figura = i => `<svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="47" fill="${FIGS[i].cor}"/><path d="M-37-16A40 40 0 0 1 5-40" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".4"/>${FIGS[i].d}</svg>`;
const retrato = n => `<svg viewBox="-30 -88 60 92" aria-hidden="true">${bicho(n)}</svg>`;
