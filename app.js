// =====================================================================
// iPhone Leve — checklist de otimizações, registro de bateria/armazenamento e atalhos.
// Roda inteiro no celular: os dados ficam no localStorage do navegador.
// O conteúdo do guia (ITENS, CATEGORIAS, ATALHOS) está em conteudo.js.
// =====================================================================
const { el, icone, toast, confirmar } = UI;

const CHAVE = 'iphone-leve-dados';
const DIA = 24 * 60 * 60 * 1000;

const PLATAFORMA = /iphone|ipad|ipod/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
  ? 'ios'
  : /android/i.test(navigator.userAgent) ? 'android' : 'outro';
const instalado = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

// ------------------------------------------------------------------
// Dados
// ------------------------------------------------------------------
// feitos:   { "<id do item>": data em ms }      → item concluído (volta a ficar pendente se tiver "repetir")
// pulados:  { "<id do item>": true }            → "não se aplica"
// registros: [{ id, data, bateria, livre, ios, nota }]
function dadosVazios() {
  return { versao: 1, feitos: {}, pulados: {}, registros: [], config: { ultimoBackup: null } };
}

function carregar() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE));
    if (salvo && salvo.versao === 1) return { ...dadosVazios(), ...salvo, config: { ...dadosVazios().config, ...salvo.config } };
  } catch {}
  return dadosVazios();
}

let dados = carregar();
function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(dados)); }
  catch { toast('Não foi possível salvar neste aparelho', 'erro'); }
}

// ------------------------------------------------------------------
// Situação de cada item
// ------------------------------------------------------------------
// 'feito' · 'vencido' (feito, mas já passou do prazo de repetir) · 'pulado' · 'pendente'
function situacao(item) {
  if (dados.pulados[item.id]) return 'pulado';
  const quando = dados.feitos[item.id];
  if (!quando) return 'pendente';
  if (item.repetir && Date.now() - quando >= item.repetir * DIA) return 'vencido';
  return 'feito';
}
const resolvido = (item) => ['feito', 'pulado'].includes(situacao(item));

function marcar(item, feito = true) {
  if (feito) dados.feitos[item.id] = Date.now();
  else delete dados.feitos[item.id];
  delete dados.pulados[item.id];
  salvar();
  render();
  if (feito) toast(item.repetir ? `Feito! Volta para a lista em ${plural(item.repetir, 'dia', 'dias')}.` : 'Feito!');
}

function pular(item) {
  dados.pulados[item.id] = true;
  delete dados.feitos[item.id];
  salvar();
  render();
  toast('Marcado como "não se aplica"', 'info');
}

const ultimoRegistro = () => dados.registros.at(-1) || null;
const bateriaFraca = () => { const r = ultimoRegistro(); return r && r.bateria != null && r.bateria < 80; };

// Próximos passos: primeiro o que venceu, depois os pendentes de maior impacto.
// "Trocar a bateria" só entra se a última medição deu menos de 80%;
// "Último recurso" só quando o resto já foi resolvido.
function proximos(limite = 4) {
  const relevante = (i) => {
    if (i.id === 'trocar-bateria') return bateriaFraca();
    if (i.cat === 'recurso') return ITENS.filter((x) => x.cat !== 'recurso').every(resolvido);
    return true;
  };
  return ITENS
    .filter((i) => !resolvido(i) && relevante(i))
    .sort((a, b) => (situacao(b) === 'vencido') - (situacao(a) === 'vencido') || b.impacto - a.impacto)
    .slice(0, limite);
}

// ------------------------------------------------------------------
// Utilidades
// ------------------------------------------------------------------
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const dataCurta = (ms) => new Date(ms).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' });
const numero = (v, casas = 0) => Number(v).toLocaleString('pt-BR', { maximumFractionDigits: casas });
const NIVEIS = { 3: ['Impacto alto', 'alto'], 2: ['Impacto médio', 'medio'], 1: ['Impacto baixo', 'baixo'] };

function textoSituacao(item) {
  const s = situacao(item);
  if (s === 'pulado') return 'Não se aplica';
  if (s === 'pendente') return item.repetir ? `Repetir a cada ${plural(item.repetir, 'dia', 'dias')}` : 'Fazer uma vez';
  const quando = dados.feitos[item.id];
  if (s === 'vencido') return `Hora de repetir (feito em ${dataCurta(quando)})`;
  if (!item.repetir) return `Feito em ${dataCurta(quando)}`;
  const falta = Math.ceil((quando + item.repetir * DIA - Date.now()) / DIA);
  return `Feito em ${dataCurta(quando)} · repetir em ${plural(falta, 'dia', 'dias')}`;
}

function caminho(partes) {
  return el('ol', { className: 'caminho', 'aria-label': 'Caminho' }, partes.map((p) => el('li', {}, p)));
}

function botaoMarcar(item) {
  const s = situacao(item);
  const ok = s === 'feito' || s === 'pulado';
  return el('button', {
    type: 'button', className: `marcar ${s}`, 'aria-pressed': String(ok),
    'aria-label': ok ? `Desmarcar: ${item.titulo}` : `Marcar como feito: ${item.titulo}`,
    // Dentro do <summary>: sem preventDefault o toque também abriria/fecharia o item
    onclick: (ev) => { ev.preventDefault(); ev.stopPropagation(); marcar(item, !ok); },
  }, icone(s === 'pulado' ? 'x' : 'check', 16));
}

// Anel de progresso em SVG (r = 15.915 → circunferência de 100: o dasharray já é a porcentagem)
function anel(pct) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 36 36');
  svg.classList.add('anel');
  svg.innerHTML = `<circle cx="18" cy="18" r="15.915" class="anel-fundo"/>
    <circle cx="18" cy="18" r="15.915" class="anel-valor" ${pct ? '' : 'opacity="0"'} stroke-dasharray="${pct} ${100 - pct}" stroke-dashoffset="25"/>`;
  return el('div', { className: 'anel-caixa' }, svg, el('strong', { className: 'num' }, `${pct}%`));
}

// ------------------------------------------------------------------
// Navegação
// ------------------------------------------------------------------
const conteudo = document.getElementById('conteudo');
let tela = 'inicio';
let filtroGuia = 'todos';
const abertos = new Set(); // itens do guia expandidos (sobrevivem ao redesenho)

function irPara(nova, focoItem) {
  tela = nova;
  if (focoItem) { abertos.add(focoItem); filtroGuia = 'todos'; }
  render();
  window.scrollTo(0, 0);
  if (focoItem) document.getElementById(`item-${focoItem}`)?.scrollIntoView({ block: 'start' });
}

function render() {
  const y = window.scrollY;
  document.querySelectorAll('.abas button').forEach((b) => {
    if (b.dataset.tela === tela) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  const pct = Math.round((ITENS.filter(resolvido).length / ITENS.length) * 100);
  document.getElementById('subtitulo').textContent = `${pct}% otimizado`;
  const telas = { inicio: telaInicio, guia: telaGuia, atalhos: telaAtalhos, registro: telaRegistro, ajustes: telaAjustes };
  conteudo.replaceChildren(...[telas[tela]()].flat(Infinity).filter(Boolean));
  window.scrollTo(0, y);
}

document.querySelectorAll('.abas button').forEach((b) => b.addEventListener('click', () => irPara(b.dataset.tela)));

// ------------------------------------------------------------------
// Tela: Início
// ------------------------------------------------------------------
function telaInicio() {
  const total = ITENS.length;
  const feitos = ITENS.filter(resolvido).length;
  const vencidos = ITENS.filter((i) => situacao(i) === 'vencido').length;
  const pct = Math.round((feitos / total) * 100);
  const reg = ultimoRegistro();
  const lista = proximos();

  return [
    el('section', { className: 'cartao resumo' },
      anel(pct),
      el('div', {},
        el('h2', {}, pct === 100 ? 'Tudo em dia!' : pct >= 60 ? 'Quase lá' : pct > 0 ? 'Bom começo' : 'Vamos deixar o iPhone leve'),
        el('p', { className: 'mudo' }, `${feitos} de ${total} ajustes resolvidos.`),
        vencidos ? el('p', { className: 'aviso-linha' }, icone('relogio', 14), ` ${plural(vencidos, 'item precisa', 'itens precisam')} ser repetido${vencidos > 1 ? 's' : ''}.`) : null)),

    alertaBateria(reg),

    !reg ? el('section', { className: 'cartao' },
      el('div', { className: 'cartao-cabecalho' }, icone('atividade', 20), el('h2', {}, 'Comece medindo')),
      el('p', { className: 'mudo paragrafo' }, 'Anote a saúde da bateria e o espaço livre. Com isso o app sabe o que vale mais a pena no seu aparelho.'),
      el('button', { className: 'botao primario largo', onclick: () => irPara('registro') }, icone('plus', 18), 'Registrar agora')) : null,

    el('h2', { className: 'secao' }, 'Próximos passos'),
    lista.length
      ? el('ul', { className: 'cartao lista-proximos' }, lista.map((i) => el('li', {},
          botaoMarcar(i),
          el('button', { type: 'button', className: 'proximo-texto', onclick: () => irPara('guia', i.id) },
            el('strong', {}, i.titulo),
            el('span', { className: `mudo ${situacao(i) === 'vencido' ? 'aviso-texto' : ''}` },
              situacao(i) === 'vencido' ? 'Hora de repetir' : i.caminho.join(' › '))),
          icone('direita', 16))))
      : el('div', { className: 'cartao vazio' },
          el('div', { className: 'vazio-icone' }, icone('trofeu', 26)),
          el('strong', {}, 'Nada pendente'),
          el('p', {}, 'Os itens que precisam ser repetidos voltam para cá sozinhos.')),

    el('section', { className: 'cartao atalho-inicio' },
      el('div', { className: 'cartao-cabecalho' }, icone('fogo', 20), el('h2', {}, 'Modo Leve'),
        el('a', { className: 'botao secundario pequeno', href: 'shortcuts://run-shortcut?name=Modo%20Leve' }, icone('play', 14), 'Rodar')),
      el('p', { className: 'mudo nota' }, 'Liga o Modo Pouca Energia e baixa o brilho com um toque. Precisa criar o atalho antes: ',
        el('a', { href: '#', onclick: (e) => { e.preventDefault(); irPara('atalhos'); } }, 'veja como'), '.')),
  ];
}

function alertaBateria(reg) {
  if (!reg || reg.bateria == null) return null;
  if (reg.bateria < 80) {
    return el('div', { className: 'alerta erro' }, icone('alerta', 18),
      el('div', {}, el('strong', {}, `Bateria em ${reg.bateria}%. `),
        'Abaixo de 80% o iOS limita o processador. Trocar a bateria é o que mais vai acelerar o seu iPhone. ',
        el('a', { href: '#', onclick: (e) => { e.preventDefault(); irPara('guia', 'trocar-bateria'); } }, 'Ver detalhes')));
  }
  return el('div', { className: 'alerta sucesso' }, icone('check', 18),
    el('div', {}, el('strong', {}, `Bateria em ${reg.bateria}%. `), 'Ainda não está limitando o desempenho.'));
}

// ------------------------------------------------------------------
// Tela: Guia
// ------------------------------------------------------------------
function telaGuia() {
  const pendentes = ITENS.filter((i) => !resolvido(i)).length;
  const seg = (id, nome, n) => el('button', {
    type: 'button', role: 'tab', 'aria-selected': String(filtroGuia === id),
    onclick: () => { filtroGuia = id; render(); },
  }, nome, n != null ? el('span', { className: 'contagem' }, n) : null);

  return [
    el('div', { className: 'segmentado largo', role: 'tablist' }, seg('todos', 'Todos', ITENS.length), seg('pendentes', 'Pendentes', pendentes)),
    CATEGORIAS.map((c) => {
      const itens = ITENS.filter((i) => i.cat === c.id && (filtroGuia === 'todos' || !resolvido(i)));
      if (!itens.length) return null;
      const daCat = ITENS.filter((i) => i.cat === c.id);
      return [
        el('h2', { className: 'secao com-icone' }, icone(c.icone, 14), c.nome,
          el('span', { className: 'secao-conta' }, `${daCat.filter(resolvido).length}/${daCat.length}`)),
        el('p', { className: 'mudo nota secao-resumo' }, c.resumo),
        itens.map(cartaoItem),
      ];
    }),
    filtroGuia === 'pendentes' && !pendentes ? el('div', { className: 'cartao vazio' },
      el('div', { className: 'vazio-icone' }, icone('trofeu', 26)), el('strong', {}, 'Tudo feito!')) : null,
  ];
}

function cartaoItem(item) {
  const s = situacao(item);
  const [nivel, classe] = NIVEIS[item.impacto];
  const det = el('details', { className: `cartao item ${s}`, id: `item-${item.id}`, open: abertos.has(item.id) },
    el('summary', {},
      botaoMarcar(item),
      el('div', { className: 'item-titulo' },
        el('strong', {}, item.titulo),
        el('span', { className: `mudo ${s === 'vencido' ? 'aviso-texto' : ''}` }, textoSituacao(item))),
      el('span', { className: `selo impacto ${classe}`, title: nivel }, nivel.replace('Impacto ', '')),
      el('span', { className: 'seta-item' }, icone('setaBaixo', 16))),
    el('div', { className: 'item-corpo' },
      caminho(item.caminho),
      el('ol', { className: 'passos' }, item.passos.map((p) => el('li', {}, p))),
      el('p', { className: 'porque' }, el('b', {}, 'Por que ajuda: '), item.porque),
      el('div', { className: 'item-acoes' },
        s === 'feito' || s === 'pulado'
          ? el('button', { className: 'botao secundario', onclick: () => marcar(item, false) }, icone('reiniciar', 16), 'Desmarcar')
          : el('button', { className: 'botao primario', onclick: () => marcar(item) }, icone('check', 16), s === 'vencido' ? 'Fiz de novo' : 'Marcar como feito'),
        s !== 'pulado' && s !== 'feito'
          ? el('button', { className: 'botao fantasma', onclick: () => pular(item) }, 'Não se aplica')
          : null)));
  det.addEventListener('toggle', () => (det.open ? abertos.add(item.id) : abertos.delete(item.id)));
  return det;
}

// ------------------------------------------------------------------
// Tela: Atalhos
// ------------------------------------------------------------------
function telaAtalhos() {
  return [
    el('div', { className: 'alerta info' }, icone('info', 18),
      el('div', {}, 'Nenhum app consegue mudar os Ajustes do iPhone sozinho, mas o app ', el('b', {}, 'Atalhos'),
        ' (já vem instalado) consegue algumas coisas. Crie uma vez e use com um toque.')),
    ATALHOS.map((a) => el('section', { className: 'cartao' },
      el('div', { className: 'cartao-cabecalho' }, icone(a.icone, 20), el('h2', {}, a.titulo)),
      el('p', { className: 'mudo paragrafo' }, a.resumo),
      el('ol', { className: 'passos' }, a.passos.map((p) => el('li', {}, p))),
      el('div', { className: 'item-acoes' },
        el('a', { className: 'botao secundario', href: 'shortcuts://' }, icone('externo', 16), 'Abrir Atalhos'),
        a.rodar ? el('a', { className: 'botao primario', href: `shortcuts://run-shortcut?name=${encodeURIComponent(a.rodar)}` }, icone('play', 16), `Rodar ${a.rodar}`) : null))),
    el('p', { className: 'mudo nota centro' }, 'Os nomes das ações podem variar um pouco entre versões do iOS. Use a busca dentro de "Adicionar Ação".'),
  ];
}

// ------------------------------------------------------------------
// Tela: Registro
// ------------------------------------------------------------------
function telaRegistro() {
  const ult = ultimoRegistro();
  const campo = (rotulo, dica, attrs) => el('label', { className: 'campo' }, rotulo,
    el('div', { className: 'entrada' }, el('input', attrs)),
    dica ? el('span', { className: 'dica' }, dica) : null);

  const form = el('form', { className: 'cartao pilha-form', onsubmit: salvarRegistro },
    el('div', { className: 'cartao-cabecalho' }, icone('plus', 20), el('h2', {}, 'Nova medição')),
    el('div', { className: 'grade-2' },
      campo('Saúde da bateria (%)', 'Ajustes › Bateria › Saúde e Carregamento',
        { name: 'bateria', inputMode: 'numeric', pattern: '[0-9]*', maxLength: 3, placeholder: String(ult?.bateria ?? '85') }),
      campo('Espaço livre (GB)', 'Ajustes › Geral › Armazenamento do iPhone',
        { name: 'livre', inputMode: 'decimal', maxLength: 6, placeholder: ult?.livre != null ? numero(ult.livre, 1) : '20' })),
    campo('Versão do iOS', 'Ajustes › Geral › Sobre', { name: 'ios', value: ult?.ios || '', placeholder: 'ex.: 18.6', maxLength: 12 }),
    campo('Anotação (opcional)', null, { name: 'nota', placeholder: 'ex.: depois de limpar o WhatsApp', maxLength: 120 }),
    el('button', { className: 'botao primario largo' }, icone('check', 18), 'Salvar medição'));

  const regs = dados.registros;
  return [
    form,
    regs.length >= 2 ? [
      grafico('Saúde da bateria', regs.filter((r) => r.bateria != null).map((r) => [r.data, r.bateria]), '%', 80, 'Abaixo de 80% o desempenho é limitado'),
      grafico('Espaço livre', regs.filter((r) => r.livre != null).map((r) => [r.data, r.livre]), ' GB', 15, 'Ideal: 15 GB livres ou mais'),
    ] : null,
    el('h2', { className: 'secao' }, 'Histórico'),
    regs.length
      ? el('ul', { className: 'cartao lista-registros' }, [...regs].reverse().map((r) => el('li', {},
          el('div', {},
            el('strong', {}, dataCurta(r.data)),
            el('span', { className: 'mudo' }, [r.ios ? `iOS ${r.ios}` : null, r.nota].filter(Boolean).join(' · '))),
          r.bateria != null ? el('span', { className: `selo ${r.bateria < 80 ? 'ruim' : 'bom'}` }, icone('atividade', 12), `${r.bateria}%`) : null,
          r.livre != null ? el('span', { className: `selo ${r.livre < 10 ? 'ruim' : r.livre < 15 ? 'medio' : 'bom'}` }, icone('disco', 12), `${numero(r.livre, 1)} GB`) : null,
          el('button', { className: 'botao fantasma pequeno icone', 'aria-label': 'Apagar medição', onclick: () => apagarRegistro(r) }, icone('trash', 15)))))
      : el('div', { className: 'cartao vazio' },
          el('div', { className: 'vazio-icone' }, icone('grafico', 26)),
          el('strong', {}, 'Nenhuma medição ainda'),
          el('p', {}, 'Meça hoje e de novo daqui a um mês para ver a evolução.')),
  ];
}

function salvarRegistro(ev) {
  ev.preventDefault();
  const f = new FormData(ev.target);
  // Campos de texto com teclado numérico: aceita "18,5" (vírgula do teclado em pt-BR) e "18.5"
  const num = (n) => { const t = String(f.get(n)).trim().replace(',', '.'); return t === '' ? null : Number(t); };
  const bateria = num('bateria');
  const livre = num('livre');
  if (bateria == null && livre == null) { toast('Preencha a bateria ou o espaço livre', 'erro'); return; }
  if (Number.isNaN(bateria) || Number.isNaN(livre) || (bateria != null && (bateria < 1 || bateria > 100)) || (livre != null && (livre < 0 || livre > 512))) {
    toast('Confira os números', 'erro');
    return;
  }
  dados.registros.push({
    id: crypto.randomUUID?.() || String(Date.now()), data: Date.now(),
    bateria, livre, ios: String(f.get('ios')).trim(), nota: String(f.get('nota')).trim(),
  });
  // A medição já é o próprio item do guia: marca como feito
  const agora = Date.now();
  if (bateria != null) dados.feitos['saude-bateria'] = agora;
  if (livre != null && livre >= 15) dados.feitos['espaco-livre'] = agora;
  salvar();
  render();
  toast(bateria != null && bateria < 80 ? 'Salvo. A bateria está limitando o desempenho: veja o Início.' : 'Medição salva');
}

async function apagarRegistro(r) {
  const ok = await confirmar({ titulo: 'Apagar medição?', mensagem: `Medição de ${dataCurta(r.data)}.`, perigoso: true, textoOk: 'Apagar' });
  if (!ok) return;
  dados.registros = dados.registros.filter((x) => x.id !== r.id);
  salvar();
  render();
}

// Gráfico de linha simples em SVG, com uma linha tracejada de referência (limite)
function grafico(titulo, pontos, unidade, limite, legenda) {
  if (pontos.length < 2) return null;
  const L = 320, A = 110, m = { e: 30, d: 10, c: 10, b: 20 };
  const valores = pontos.map((p) => p[1]).concat(limite);
  let min = Math.min(...valores), max = Math.max(...valores);
  const folga = Math.max((max - min) * 0.15, 2);
  min = Math.max(0, min - folga); max += folga;
  const t0 = pontos[0][0], t1 = pontos.at(-1)[0];
  const x = (t) => m.e + ((t - t0) / (t1 - t0 || 1)) * (L - m.e - m.d);
  const y = (v) => m.c + (1 - (v - min) / (max - min)) * (A - m.c - m.b);
  const linha = pontos.map(([t, v]) => `${x(t).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `0 0 ${L} ${A}`);
  svg.classList.add('grafico');
  svg.innerHTML = `
    <line class="g-limite" x1="${m.e}" x2="${L - m.d}" y1="${y(limite)}" y2="${y(limite)}"/>
    <text class="g-rotulo" x="${m.e - 4}" y="${y(limite) + 3}" text-anchor="end">${limite}</text>
    <text class="g-rotulo" x="${m.e - 4}" y="${y(max) + 8}" text-anchor="end">${Math.round(max)}</text>
    <text class="g-rotulo" x="${m.e - 4}" y="${y(min)}" text-anchor="end">${Math.round(min)}</text>
    <polyline class="g-linha" points="${linha}"/>
    ${pontos.map(([t, v]) => `<circle class="g-ponto" cx="${x(t)}" cy="${y(v)}" r="3"/>`).join('')}
    <text class="g-rotulo" x="${m.e}" y="${A - 4}">${dataCurta(t0)}</text>
    <text class="g-rotulo" x="${L - m.d}" y="${A - 4}" text-anchor="end">${dataCurta(t1)}</text>`;
  const ultimo = pontos.at(-1)[1], primeiro = pontos[0][1];
  const dif = ultimo - primeiro;
  return el('section', { className: 'cartao' },
    el('div', { className: 'cartao-cabecalho' },
      el('h2', {}, titulo),
      el('strong', { className: 'num' }, `${numero(ultimo, 1)}${unidade}`),
      dif ? el('span', { className: 'mudo num' }, `(${dif > 0 ? '+' : ''}${numero(dif, 1)})`) : null),
    svg,
    el('p', { className: 'mudo nota' }, legenda));
}

// ------------------------------------------------------------------
// Tela: Ajustes
// ------------------------------------------------------------------
function telaAjustes() {
  const ultimoBackup = dados.config.ultimoBackup ? `Último backup: ${dataCurta(dados.config.ultimoBackup)}.` : 'Nenhum backup feito ainda.';
  return [
    cartaoInstalar(),
    el('section', { className: 'cartao' },
      el('h2', {}, 'O que este app faz (e o que nenhum app faz)'),
      el('p', { className: 'mudo paragrafo' }, 'O iOS não deixa nenhum app mexer nos Ajustes, limpar o cache de outros apps, fechar apps em segundo plano ou ler a saúde da bateria. Os apps "Cleaner" e "Booster" da App Store também não conseguem: no máximo acham fotos duplicadas.'),
      el('p', { className: 'mudo paragrafo' }, 'Por isso este app é um guia: mostra o que realmente funciona, onde fica cada ajuste, lembra do que precisa ser repetido e guarda o histórico da bateria e do espaço livre.')),
    el('section', { className: 'cartao' },
      el('h2', {}, 'Backup'),
      el('p', { className: 'mudo paragrafo' }, `Tudo fica só neste aparelho (${plural(dados.registros.length, 'medição', 'medições')}, ${plural(ITENS.filter(resolvido).length, 'item marcado', 'itens marcados')}). ${ultimoBackup}`),
      el('div', { className: 'item-acoes' },
        el('button', { className: 'botao primario', onclick: exportar }, icone('download', 16), 'Exportar'),
        el('label', { className: 'botao secundario' }, icone('pasta', 16), 'Restaurar',
          el('input', { type: 'file', accept: 'application/json,.json', hidden: true, onchange: importar })))),
    el('section', { className: 'cartao' },
      el('h2', {}, 'Recomeçar'),
      el('p', { className: 'mudo paragrafo' }, 'Desmarca todos os itens do guia (as medições continuam). Útil depois de trocar de aparelho ou restaurar o iPhone.'),
      el('div', { className: 'item-acoes' },
        el('button', { className: 'botao secundario pequeno', onclick: recomecar }, icone('reiniciar', 16), 'Desmarcar o guia'),
        el('button', { className: 'botao perigo pequeno', onclick: apagarTudo }, icone('trash', 16), 'Apagar tudo'))),
  ];
}

const PASSOS_INSTALAR = {
  ios: ['iPhone', [
    ['Abra este endereço no ', el('b', {}, 'Safari'), '.'],
    ['Toque em ', el('b', {}, 'Compartilhar'), ' (quadrado com a seta para cima; em versões novas, fica no menu ', el('b', {}, '⋯'), ').'],
    ['Escolha ', el('b', {}, 'Adicionar à Tela de Início'), '.'],
  ]],
  android: ['Android', [
    ['Abra este endereço no ', el('b', {}, 'Chrome'), '.'],
    ['Toque no menu ', el('b', {}, '⋮'), ' e escolha ', el('b', {}, 'Instalar app'), '.'],
  ]],
};

function cartaoInstalar() {
  if (instalado()) {
    return el('section', { className: 'cartao' },
      el('h2', {}, 'App instalado'),
      el('p', { className: 'mudo paragrafo' }, 'Você está usando o app pelo ícone da Tela de Início. Ele funciona sem internet.'));
  }
  const [nome, passos] = PASSOS_INSTALAR[PLATAFORMA === 'android' ? 'android' : 'ios'];
  return el('section', { className: 'cartao' },
    el('h2', {}, `Instalar no ${nome}`),
    el('ol', { className: 'passos' },
      passos.map((p) => el('li', {}, ...p.map((x) => (x instanceof Node ? x.cloneNode(true) : x)))),
      el('li', {}, 'Abra pelo ícone: o app fica em tela cheia e funciona sem internet.')));
}

async function exportar() {
  const texto = JSON.stringify({ ...dados, exportadoEm: new Date().toISOString() }, null, 2);
  const nome = `iphone-leve-backup-${new Date().toISOString().slice(0, 10)}.json`;
  const arquivo = new File([texto], nome, { type: 'application/json' });
  // No iPhone abre a folha de compartilhamento ("Salvar em Arquivos", iCloud Drive, WhatsApp...)
  if (navigator.canShare?.({ files: [arquivo] })) {
    try { await navigator.share({ files: [arquivo], title: 'Backup do iPhone Leve' }); } catch { return; }
  } else {
    const a = el('a', { href: URL.createObjectURL(arquivo), download: nome });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  dados.config.ultimoBackup = Date.now();
  salvar();
  render();
  toast('Backup exportado');
}

async function importar(ev) {
  const arquivo = ev.target.files[0];
  ev.target.value = '';
  if (!arquivo) return;
  let novo;
  try {
    novo = JSON.parse(await arquivo.text());
    if (novo.versao !== 1 || typeof novo.feitos !== 'object' || !Array.isArray(novo.registros)) throw new Error();
  } catch {
    toast('Este arquivo não é um backup do iPhone Leve', 'erro');
    return;
  }
  const ok = await confirmar({
    titulo: 'Restaurar backup?',
    mensagem: `O arquivo tem ${plural(novo.registros.length, 'medição', 'medições')}. Os dados atuais deste aparelho serão substituídos.`,
    perigoso: true, textoOk: 'Restaurar',
  });
  if (!ok) return;
  delete novo.exportadoEm;
  dados = { ...dadosVazios(), ...novo, config: { ...dadosVazios().config, ...novo.config } };
  salvar();
  render();
  toast('Backup restaurado');
}

async function recomecar() {
  const ok = await confirmar({ titulo: 'Desmarcar o guia?', mensagem: 'Todos os itens voltam a ficar pendentes. As medições não são apagadas.', textoOk: 'Desmarcar' });
  if (!ok) return;
  dados.feitos = {};
  dados.pulados = {};
  salvar();
  render();
}

async function apagarTudo() {
  const ok = await confirmar({ titulo: 'Apagar todos os dados?', mensagem: 'Medições e itens marcados deste aparelho serão apagados. Isso não tem volta, a não ser que você tenha um backup.', perigoso: true, textoOk: 'Apagar tudo' });
  if (!ok) return;
  dados = dadosVazios();
  salvar();
  irPara('inicio');
}

// ------------------------------------------------------------------
// Início
// ------------------------------------------------------------------
render();

// Ao voltar para o app (ele fica aberto em segundo plano), atualiza os prazos de "repetir"
document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
