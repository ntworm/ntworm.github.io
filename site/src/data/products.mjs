/**
 * One place for the facts of every tool: version, price, trial, systems and
 * store links. The Code chapter, the archive cards and the case pages all read
 * from here, so a release changes this file and nothing else.
 *
 * To put an edition on sale, set `available: true` and its `version`, and drop
 * `returnsWith`. An edition that is not available never renders a store link.
 */
const GUMROAD = 'https://gabworm.gumroad.com/l/';
const both = (text) => ({ en: text, pt: text });

export const PRODUCTS = Object.freeze([
  {
    id: 'rc-setlist-app',
    group: 'sale',
    name: 'RC Setlist',
    kind: { en: 'Setlist app for Ableton Live', pt: 'App de setlist para o Ableton Live' },
    desc: {
      en: 'Reads the locators of the Arrangement and builds the setlist of the show: click a song or a section and Live jumps to it. Phones on the same network show the lyrics to the singer or run the setlist from the stage, and a second computer can follow the first.',
      pt: 'Lê os locators do Arrangement e monta o setlist do show: um clique na música ou na seção e o Live pula para ela. Celulares na mesma rede mostram a letra para quem canta ou comandam o setlist do palco, e um segundo computador pode seguir o primeiro.',
    },
    shot: '/work/rc-setlist-app/inline/stage.png',
    shotSize: [1040, 900],
    shotAlt: {
      en: 'RC Setlist: the setlist window on the computer and the Control page on a phone',
      pt: 'RC Setlist: a janela do setlist no computador e a página Control no celular',
    },
    page: { en: 'https://ntworm.github.io/rc-setlist-desktop/', pt: 'https://ntworm.github.io/rc-setlist-desktop/pt-br/' },
    price: 19.9,
    editions: [
      { name: both('Ableton Live'), system: both('Windows, macOS'), version: '1.0.3', available: true, trialDays: 10, buy: `${GUMROAD}rc-setlist`, trial: `${GUMROAD}rc-setlist-trial` },
    ],
  },
  {
    id: 'phaseslip',
    group: 'sale',
    name: 'PhaseSlip',
    kind: { en: 'Phase alignment for multi-mic recordings', pt: 'Alinhamento de fase para gravações com vários microfones' },
    desc: {
      en: 'Lines up the phase of clips recorded by more than one microphone, such as the boom and the lavalier on the same line. It measures each clip against a reference track, cuts where the delay changes and slides the audio into time.',
      pt: 'Alinha a fase de clips gravados por mais de um microfone, como o boom e a lapela na mesma fala. Mede cada clip contra uma faixa de referência, corta onde o atraso muda e desliza o áudio até alinhar.',
    },
    shot: '/work/phaseslip/inline/card.png',
    shotSize: [1160, 928],
    shotAlt: {
      en: 'The PhaseSlip panel: the boom as reference and four tracks with the shift measured on each clip',
      pt: 'O painel do PhaseSlip: o boom como referência e quatro faixas com o deslocamento medido em cada clip',
    },
    page: { en: 'https://ntworm.github.io/phaseslip-desktop/', pt: 'https://ntworm.github.io/phaseslip-desktop/pt-BR/' },
    price: 19.9,
    // One purchase, one key: it covers every platform listed below. One free
    // trial page serves the three of them; the days differ by platform.
    onePurchase: { buy: `${GUMROAD}phaseslip`, trial: `${GUMROAD}phaseslip-trial` },
    editions: [
      { name: both('Ableton Live'), system: both('Live 12 Suite Beta'), version: '1.0.6', available: true, trialDays: 10 },
      { name: both('LUNA'), system: { en: 'LUNA 3.1.1 or newer', pt: 'LUNA 3.1.1 ou mais novo' }, version: '1.0.6', available: true, trialDays: 20 },
      { name: both('Standalone'), system: { en: 'AAF from any program', pt: 'AAF de qualquer programa' }, version: '1.0.6', available: true, trialDays: 10 },
    ],
  },
  {
    id: 'rc-surface',
    group: 'free',
    name: 'RC Surface',
    kind: { en: 'Extension for Ableton Live', pt: 'Extensão para o Ableton Live' },
    desc: {
      en: 'Turns a phone browser into a wireless controller for Live: pads, XY pads, knobs, faders, motion sensors, camera and microphone.',
      pt: 'Transforma o navegador do celular em controlador sem fio do Live: pads, pads XY, knobs, faders, sensores de movimento, câmera e microfone.',
    },
    shot: '/work/rc-surface/inline/mix.jpg',
    version: '2.1.2',
    system: both('Live 12.4.5+ Suite'),
    license: both('PolyForm Noncommercial 1.0.0'),
    source: 'https://github.com/ntworm/rc-surface',
    page: { en: 'https://ntworm.github.io/rc-surface/', pt: 'https://ntworm.github.io/rc-surface/pt-br.html' },
    download: 'https://github.com/ntworm/rc-surface/releases/latest',
    // The paid version gets its own card under "For sale".
    paid: {
      name: { en: 'RC Surface for LUNA', pt: 'RC Surface para LUNA' },
      kind: { en: 'Add On for Universal Audio LUNA', pt: 'Add On para o LUNA, da Universal Audio' },
      desc: {
        en: 'Turns the phone into a wireless controller for LUNA: transport and markers, mixer, plug-in parameters on knobs, faders and XY pads, MIDI pads and a recording page. The phone talks to LUNA over the local network.',
        pt: 'Transforma o celular em controlador sem fio do LUNA: transporte e marcadores, mixer, parâmetros de plug-in em knobs, faders e pads XY, pads MIDI e uma página de gravação. O celular fala com o LUNA pela rede local.',
      },
      page: { en: 'https://ntworm.github.io/rc-surface/luna/', pt: 'https://ntworm.github.io/rc-surface/luna/pt-br.html' },
      shot: '/work/rc-surface/inline/luna.jpg',
      shotSize: [1600, 738],
      shotAlt: { en: 'RC Surface for LUNA on the phone: eight knobs and eight faders', pt: 'RC Surface para LUNA no celular: oito knobs e oito faders' },
    },
    editions: [
      { name: both('LUNA'), system: { en: 'LUNA 3.1.3 or newer', pt: 'LUNA 3.1.3 ou mais novo' }, version: '1.0.3', available: true, price: 19.9, trialDays: 30, buy: `${GUMROAD}rc-surface-luna`, trial: `${GUMROAD}rc-surface-luna-trial` },
    ],
  },
  {
    id: 'rc-setlist',
    group: 'free',
    name: { en: 'RC Setlist, the extension', pt: 'RC Setlist, a extensão' },
    kind: { en: 'Extension for Ableton Live', pt: 'Extensão para o Ableton Live' },
    desc: {
      en: 'The first RC Setlist, which runs inside Live: a setlist from the locators, synchronized lyrics and stage views on the local network.',
      pt: 'O primeiro RC Setlist, que roda dentro do Live: setlist a partir dos locators, letras sincronizadas e telas de palco na rede local.',
    },
    shot: '/work/rc-setlist/2.jpg',
    version: '1.4.0',
    system: both('Live 12.4.5+ Suite'),
    license: both('PolyForm Noncommercial 1.0.0'),
    source: 'https://github.com/ntworm/rc-setlist',
    page: both('https://ntworm.github.io/rc-setlist/'),
  },
  {
    id: 'ableton-mcp-server',
    group: 'free',
    name: 'Ableton MCP Server',
    kind: { en: 'Server for AI agents and Python', pt: 'Servidor para agentes de IA e Python' },
    desc: {
      en: 'Lets AI agents and Python scripts read and control Ableton Live 12: 97 tools for tracks, clips, devices, transport and mix analysis.',
      pt: 'Permite que agentes de IA e scripts em Python leiam e controlem o Ableton Live 12: 97 ferramentas para faixas, clips, devices, transporte e análise da mixagem.',
    },
    shot: '/work/ableton-mcp-server/2.jpg',
    version: '0.8.1',
    system: both('Live 12'),
    license: { en: 'MIT, open source', pt: 'MIT, código aberto' },
    source: 'https://github.com/ntworm/ableton-mcp-server',
    page: both('https://ntworm.github.io/ableton-mcp-server/'),
  },
  {
    id: 'aafton',
    group: 'unreleased',
    name: 'AAFton',
    kind: { en: 'Session converter for Windows and macOS', pt: 'Conversor de sessões para Windows e macOS' },
    desc: {
      en: 'Opens in Ableton Live 12 the AAF sessions that come from DaVinci Resolve, Premiere Pro, Media Composer and Pro Tools, and writes the Live set back to AAF for the mix.',
      pt: 'Abre no Ableton Live 12 as sessões AAF que vêm do DaVinci Resolve, do Premiere Pro, do Media Composer e do Pro Tools, e devolve o set do Live em AAF para a mixagem.',
    },
    shot: '/work/aafton/2.png',
    status: { en: 'Closed product, not on sale', pt: 'Produto fechado, fora de venda' },
  },
  {
    // Shown beside the Gaussian Splatting captures, not in the software list.
    id: 'splatdeck',
    group: 'splats',
    name: 'SplatDeck',
    kind: { en: 'Browser app for Gaussian splats', pt: 'App de navegador para Gaussian splats' },
    desc: {
      en: 'Opens Gaussian splatting captures in the browser, moves a camera through them and puts light, fog, lines, expansion and glitch on their points. You play it from the panel, from a tap on the image or from MIDI, and save a PNG photo or a WebM video. It comes with three captures and opens yours.',
      pt: 'Abre capturas em Gaussian splatting no navegador, move uma câmera por dentro delas e põe luz, névoa, linhas, expansão e glitch nos pontos delas. Você toca pelo painel, por um toque na imagem ou por MIDI, e salva foto em PNG ou vídeo em WebM. Vem com três capturas e abre a sua.',
    },
    shot: { en: '/work/splatdeck/inline/card-en.jpg', pt: '/work/splatdeck/inline/card-pt.jpg' },
    shotSize: [1560, 1128],
    shotAlt: {
      en: 'SplatDeck: an abandoned car captured in 3D, lit by an orange beam, with the light controls on the right',
      pt: 'SplatDeck: um carro abandonado capturado em 3D, iluminado por um feixe laranja, com os controles de luz à direita',
    },
    system: { en: 'Edge or Chrome, with a graphics card', pt: 'Edge ou Chrome, com placa de vídeo' },
    status: { en: 'Free for noncommercial use', pt: 'Grátis para uso não comercial' },
    license: { en: 'PolyForm Noncommercial 1.0.0, closed source', pt: 'PolyForm Noncommercial 1.0.0, código-fonte fechado' },
    app: { en: 'https://ntworm.github.io/splatdeck/app/?lang=en', pt: 'https://ntworm.github.io/splatdeck/app/?lang=pt' },
    page: { en: 'https://ntworm.github.io/splatdeck/?lang=en', pt: 'https://ntworm.github.io/splatdeck/?lang=pt' },
    repo: 'https://github.com/ntworm/splatdeck',
  },
]);

const COPY = {
  en: { and: ' and ', trial: (d) => `Free ${d}-day trial`, buy: (p) => `Buy, ${p}`, app: 'Open the app', page: 'Product page', back: (v) => `Back with version ${v}`, soon: 'Not released yet', free: 'Free for noncommercial use', open: 'Free and open source', gratis: 'Free', download: (name) => `Download for ${name}`, pageOf: (name) => `${name} page`, each: 'each', trials: 'Free trials', once: 'one purchase', covers: (list) => `One purchase covers ${list}.`, buyOnce: (p) => `Buy once, ${p}`, trialOf: (n, d) => `${n}, ${d} days`, trialsHead: 'Free trial:' },
  pt: { and: ' e ', trial: (d) => `Teste grátis de ${d} dias`, buy: (p) => `Comprar, ${p}`, app: 'Abrir o app', page: 'Página do produto', back: (v) => `Volta na versão ${v}`, soon: 'Ainda não lançado', free: 'Grátis para uso não comercial', open: 'Grátis e de código aberto', gratis: 'Grátis', download: (name) => `Baixar para o ${name}`, pageOf: (name) => `Página do ${name}`, each: 'cada', trials: 'Testes grátis', once: 'uma compra só', covers: (list) => `Uma compra só vale para ${list}.`, buyOnce: (p) => `Comprar uma vez, ${p}`, trialOf: (n, d) => `${n}, ${d} dias`, trialsHead: 'Teste grátis:' },
};

export function formatPrice(value, locale) {
  return locale === 'pt' ? `US$ ${value.toFixed(2).replace('.', ',')}` : `US$${value.toFixed(2)}`;
}

/** "A, B and C" in the language of the page. */
function listNames(names, c) {
  return names.length > 1 ? `${names.slice(0, -1).join(', ')}${c.and}${names.at(-1)}` : names[0];
}

/** "A and C, 10 days · B, 20 days": the platforms of one trial page, grouped by how long each trial runs. */
function trialDaysLine(editions, c, pick) {
  const days = [...new Set(editions.map((edition) => edition.trialDays))];
  return days.map((d) => c.trialOf(listNames(editions.filter((edition) => edition.trialDays === d).map((edition) => pick(edition.name)), c), d)).join(' · ');
}

/** One price and one store link for every platform; the trials stay one per platform. */
function purchaseOf(product, editions, locale, pick) {
  const once = product.onePurchase;
  if (!once) return null;
  const c = COPY[locale];
  const price = formatPrice(product.price, locale);
  return {
    price,
    covers: c.covers(listNames(editions.map((edition) => edition.name), c)),
    buy: { url: pick(once.buy), label: c.buyOnce(price) },
    trialsLabel: c.trialsHead,
    trials: once.trial
      ? [{ url: once.trial, label: trialDaysLine(product.editions.filter((edition) => edition.available), c, pick) }]
      : product.editions.filter((edition) => edition.available).map((edition) => ({ url: edition.trial, label: c.trialOf(pick(edition.name), edition.trialDays) })),
  };
}

function localizeProduct(product, locale) {
  const c = COPY[locale];
  const pick = (value) => (value && typeof value === 'object' && 'en' in value ? value[locale] : value);
  const editions = (product.editions ?? []).map((edition) => {
    const price = formatPrice(edition.price ?? product.price, locale);
    return {
      name: pick(edition.name),
      system: pick(edition.system),
      version: edition.version,
      available: edition.available,
      price,
      ...(!edition.available
        ? { note: edition.returnsWith ? c.back(edition.returnsWith) : c.soon }
        : product.onePurchase
          ? {}
          : { trial: { url: edition.trial, label: c.trial(edition.trialDays) }, buy: { url: edition.buy, label: c.buy(price) } }),
    };
  });
  const purchase = purchaseOf(product, editions, locale, pick);
  const status = product.group === 'free'
    ? (product.id === 'ableton-mcp-server' ? c.open : c.free)
    : pick(product.status) ?? null;
  return {
    ...product,
    name: pick(product.name),
    kind: pick(product.kind),
    desc: pick(product.desc),
    shot: pick(product.shot),
    shotAlt: pick(product.shotAlt),
    note: pick(product.note),
    app: pick(product.app),
    page: pick(product.page),
    appLabel: c.app,
    pageLabel: c.page,
    system: pick(product.system),
    license: pick(product.license),
    status,
    price: product.price ? formatPrice(product.price, locale) : null,
    editions,
    purchase,
    paid: product.paid && Object.fromEntries(Object.entries(product.paid).map(([key, value]) => [key, pick(value)])),
  };
}

export function getProducts(locale = 'en', group) {
  return PRODUCTS.filter((product) => !group || product.group === group).map((product) => localizeProduct(product, locale));
}

/**
 * The case page of a tool with a free edition and a paid one (RC Surface) lists
 * both, each with its own version, price, download and product page.
 */
export function caseView(product, locale = 'en') {
  if (!product.paid) return null;
  const c = COPY[locale];
  const live = 'Ableton Live';
  return {
    editions: [
      { name: live, system: product.system, version: product.version, available: true, price: c.gratis, download: { url: product.download, label: c.download(live) } },
      ...product.editions.filter((edition) => edition.available),
    ],
    actions: [
      { url: product.page, label: c.pageOf(live) },
      { url: product.paid.page, label: c.pageOf('LUNA') },
      { url: product.source, label: 'GitHub' },
    ],
  };
}

/** The one-line facts of a tool, for the archive card and the case page. */
export function productFacts(id, locale = 'en') {
  const source = PRODUCTS.find((product) => product.id === id);
  if (!source) return null;
  const product = localizeProduct(source, locale);
  const c = COPY[locale];
  if (source.group === 'unreleased') return { production: product.status };
  if (source.group === 'splats') return { production: [product.status, product.license].join(' · ') };
  if (source.paid) {
    const [luna] = product.editions.filter((edition) => edition.available);
    return { production: `Ableton Live ${product.version}, ${c.gratis.toLowerCase()} · LUNA ${luna.version}, ${luna.price}` };
  }
  if (source.group === 'free') return { production: [product.version, product.license].join(' · ') };
  if (product.purchase) return { production: [listNames(product.editions.map((edition) => edition.name), c), `${product.purchase.price}, ${c.once}`].join(' · ') };
  return { production: saleLine(source, product, c) };
}

/** The facts line of a product whose editions are sold one by one. */
function saleLine(source, product, c) {
  const open = product.editions.filter((edition) => edition.available);
  if (open.length === 0) return c.soon;
  const production = source.editions.length === 1
    ? [open[0].version, open[0].system, product.price, open[0].trial.label]
    : [open.map((edition) => edition.name).join(c.and), `${product.price}${open.length > 1 ? ` ${c.each}` : ''}`, open.length > 1 ? c.trials : open[0].trial.label];
  return production.join(' · ');
}

/** Overlays the current facts of a tool on its project data. */
export function withProductFacts(id, data, locale = 'en') {
  const facts = productFacts(id, locale);
  return facts ? { ...data, ...facts } : data;
}
