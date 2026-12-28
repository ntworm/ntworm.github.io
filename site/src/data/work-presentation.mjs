import { withProductFacts } from './products.mjs';

// The opening panel alternates disciplines rather than introducing a single
// specialty. Detailed chapters reuse the same projects and case routes.
export const OVERVIEW_WORK_IDS = Object.freeze([
  'ep-rinoceronte',
  'o-compositor',
  'rc-setlist-app',
  'um-certo-joao-silvino',
  'splatdeck',
  'em-agosto-chove',
  'the-invitation',
  'rc-surface',
]);

export const FEATURED_WORK_IDS = Object.freeze([
  'o-compositor',
  'um-certo-joao-silvino',
  'ep-rinoceronte',
  'arvore-seca',
  'em-agosto-chove',
  'trisal',
  'this-feminine-side',
  'lucy',
  'aguas-passadas',
  'sopru',
  'unveiling-new-futures',
  'el-tono-del-mar',
]);

export const MORE_WORK_IDS = Object.freeze([
  'her-hands',
  'about-the-echoes-we-carry',
  'prayer',
  'the-invitation',
  'unconscious-vision',
  'o-ciclo',
  'fragmentadas',
  'a-quermesse',
  'ticha-penicheiro',
  'eletronik-fields',
  'rc-surface',
  'fxhash',
]);

export const FEATURED_PRESENTATION_BY_ID = Object.freeze({
  'o-compositor': Object.freeze({
    mediaLayout: 'portrait',
    highlight: 'won Best Portuguese Horror Short at MOTELX 2025',
    summary: 'I was the Sound Director: I wrote the score with Afonso Pinto, recorded the musicians and the sound on set, and did the editing, the sound design and the final mix. The 18-minute horror short follows a renowned cellist and composer who locks up his student and turns the student’s suffering into a new piece. It screened at FESTin and won Best Portuguese Horror Short at MOTELX 2025; the score was nominated for Best Soundtrack at Prémio Curtas 2026.',
  }),
  'unveiling-new-futures': Object.freeze({
    mediaLayout: 'landscape',
    highlight: 'Universidade Lusófona’s 2025 international campaign',
    summary: 'Sound direction and music for two films of Universidade Lusófona’s 2025 international campaign. I recorded the production sound, composed the scores, mixed and delivered both.',
  }),
  'this-feminine-side': Object.freeze({
    mediaLayout: 'portrait',
    highlight: 'animated documentary about Lisbon’s LGBTQ+ artistic scene',
    summary: 'Sound direction, sound design and editing for Alice Siniscalchi’s animated documentary about Lisbon’s LGBTQ+ artistic scene and femininity beyond the binary, with assistance from Miguel Colimão. The film brings together interviews, collaborative workshops and mixed-media animation, and was in the ITFS 2026 student competition.',
  }),
  'ep-rinoceronte': Object.freeze({
    mediaLayout: 'portrait',
    highlight: 'funded through Política Nacional Aldir Blanc',
    summary: 'Directed the sound and the video of Luzo Cairo’s six-track EP, made in Palmas. I worked on the composition, recording, production, mix, master, video, distribution and live stream. The record was funded through Política Nacional Aldir Blanc.',
  }),
  trisal: Object.freeze({
    mediaLayout: 'portrait',
    highlight: 'premiered at CineSesc Araguaína on 10 June 2026',
    summary: 'Directed, recorded, and post-produced all the sound of “Isso de novo não tem nada!”, episode 2 of Artpalco’s Tocantins-made comedy about contemporary relationships. Produced with Grupo Tukan, it premiered at CineSesc Araguaína on 10 June 2026.',
  }),
  'el-tono-del-mar': Object.freeze({
    mediaLayout: 'landscape',
    highlight: 'won Pixelatl’s 2024 Best Mexican Student Short Film award',
    summary: 'Sound assistance, sound editing and sound design on Mica Bolaños Meade’s animated short. The film won Pixelatl’s 2024 Best Mexican Student Short Film award and screened at GIFF and in CINANIMA’s international student competition.',
  }),
  'em-agosto-chove': Object.freeze({
    mediaLayout: 'landscape',
    highlight: 'three singles, one album, and a live recording for Bem Ali Sessions',
    summary: 'Composer, guitarist, and producer in the Palmas band Em Agosto Chove from 2015 to 2021. We released three singles, one album, and a live recording for Bem Ali Sessions.',
  }),
  'arvore-seca': Object.freeze({
    mediaLayout: 'portrait',
    highlight: 'co-founded Festival Som na Árvore 2019',
    summary: 'I spent two and a half years at Produtora Árvore Seca as a studio and live sound engineer, producer and festival organiser. I recorded, mixed and mastered, ran FOH and monitors, worked on cultural funding calls and co-founded Festival Som na Árvore 2019.',
  }),
  lucy: Object.freeze({
    mediaLayout: 'portrait',
    highlight: 'sixteen published editions',
    summary: 'A generative audiovisual system I made in Max, Ableton Live and Hydra.js. It composes music and visuals with probabilistic MIDI, my own sample pools and section changes in real time. LUCY has sixteen published editions, on Teia and fxhash.',
  }),
  'um-certo-joao-silvino': Object.freeze({
    mediaLayout: 'portrait',
    highlight: 'screened at the 3rd CINETOCA',
    summary: 'Did the sound post-production of the version of Hélio Brito’s docudrama screened at the 3rd CINETOCA, except the music: dialogue editing, sound editing, foley, and mixing. At the festival the film won four awards, including Best Feature Film by the popular jury.',
  }),
  'aguas-passadas': Object.freeze({
    mediaLayout: 'portrait',
    highlight: 'selected in Ancine’s Novos Realizadores call',
    summary: 'Did the sound post-production of Hélio Brito’s feature documentary on the history of Boa Vista do Tocantins, a project selected in Ancine’s Novos Realizadores call: dialogue editing, sound editing, and mixing in Pro Tools, cleaning and smoothing the interviews and narration across the 89-minute film.',
  }),
  sopru: Object.freeze({
    mediaLayout: 'portrait',
    highlight: 'two Ableton sessions kept in sync by RC Setlist',
    summary: 'Designed the lighting for Soprü’s Cidade do Suor release show and built the system that runs it: the light is written as automation in Ableton Live and sent to LumiKit SHOW, with two Ableton sessions kept in sync by RC Setlist, an extension I built for the band.',
  }),
});

// Brazilian Portuguese copy for the featured cards. Media layout is shared
// with the English entry; each highlight must appear verbatim in its summary.
export const FEATURED_COPY_PT_BY_ID = Object.freeze({
  'o-compositor': Object.freeze({
    highlight: 'venceu o prêmio de Melhor Curta de Terror Portuguesa no MOTELX 2025',
    summary: 'Fui o diretor de som: escrevi a trilha com Afonso Pinto, gravei os músicos e o som direto, e fiz a edição, o desenho de som e a mixagem final. O curta de terror de 18 minutos acompanha um violoncelista e compositor renomado que prende o próprio aluno e transforma o sofrimento dele numa nova obra. O filme passou pelo FESTin e venceu o prêmio de Melhor Curta de Terror Portuguesa no MOTELX 2025; a trilha foi indicada a Melhor Banda Sonora no Prémio Curtas 2026.',
  }),
  'unveiling-new-futures': Object.freeze({
    highlight: 'campanha internacional de 2025 da Universidade Lusófona',
    summary: 'Direção de som e trilha de dois filmes para a campanha internacional de 2025 da Universidade Lusófona. Gravei o som direto, compus as trilhas, mixei e entreguei os dois.',
  }),
  'this-feminine-side': Object.freeze({
    highlight: 'documentário animado de Alice Siniscalchi sobre a cena artística LGBTQ+ de Lisboa',
    summary: 'Direção de som, desenho e edição de som do documentário animado de Alice Siniscalchi sobre a cena artística LGBTQ+ de Lisboa e uma feminilidade para além do binário, com assistência de Miguel Colimão. O filme junta entrevistas, oficinas colaborativas e animação em técnica mista, e entrou na competição estudantil do ITFS 2026.',
  }),
  'ep-rinoceronte': Object.freeze({
    highlight: 'viabilizado pela Política Nacional Aldir Blanc',
    summary: 'Dirigi o som e o vídeo do EP de seis faixas de Luzo Cairo, feito em Palmas. Trabalhei na composição, na gravação, na produção, na mixagem, na masterização, no vídeo, na distribuição e na transmissão ao vivo. O disco foi viabilizado pela Política Nacional Aldir Blanc.',
  }),
  trisal: Object.freeze({
    highlight: 'estreou no CineSesc Araguaína em 10 de junho de 2026',
    summary: 'Dirigi, gravei e finalizei todo o som de “Isso de novo não tem nada!”, episódio 2 da comédia tocantinense da Artpalco sobre os relacionamentos de hoje. Produzido com o Grupo Tukan, o episódio estreou no CineSesc Araguaína em 10 de junho de 2026.',
  }),
  'el-tono-del-mar': Object.freeze({
    highlight: 'venceu o prêmio de Melhor Curta Estudantil Mexicano do Pixelatl 2024',
    summary: 'Assistência, edição e desenho de som no curta de animação de Mica Bolaños Meade. O filme venceu o prêmio de Melhor Curta Estudantil Mexicano do Pixelatl 2024 e foi exibido no GIFF e na competição internacional de estudantes do CINANIMA.',
  }),
  'em-agosto-chove': Object.freeze({
    highlight: 'três singles, um álbum e um registro ao vivo para o Bem Ali Sessions',
    summary: 'Compositor, guitarrista e produtor da banda palmense Em Agosto Chove, de 2015 a 2021. Lançamos três singles, um álbum e um registro ao vivo para o Bem Ali Sessions.',
  }),
  'arvore-seca': Object.freeze({
    highlight: 'cofundei o Festival Som na Árvore 2019',
    summary: 'Passei dois anos e meio na Produtora Árvore Seca como técnico de som de estúdio e de palco, produtor e organizador de festivais. Gravei, mixei e masterizei, fiz PA e monitor, trabalhei em editais de cultura e cofundei o Festival Som na Árvore 2019.',
  }),
  lucy: Object.freeze({
    highlight: 'dezesseis edições publicadas',
    summary: 'Um sistema audiovisual generativo que fiz em Max, Ableton Live e Hydra.js. Ele compõe música e visuais com MIDI probabilístico, bancos de samples próprios e mudanças de seção em tempo real. LUCY tem dezesseis edições publicadas, na Teia e no fxhash.',
  }),
  'um-certo-joao-silvino': Object.freeze({
    highlight: 'exibida no 3º CINETOCA',
    summary: 'Fiz a pós-produção de som da versão do docudrama de Hélio Brito exibida no 3º CINETOCA, menos a música: edição de diálogos, edição de som, foley e mixagem. No festival, o filme venceu quatro prêmios, entre eles Melhor Longa-metragem pelo Júri Popular.',
  }),
  'aguas-passadas': Object.freeze({
    highlight: 'selecionado no edital Novos Realizadores da Ancine',
    summary: 'Fiz a pós-produção de som do longa documental de Hélio Brito sobre a história de Boa Vista do Tocantins, projeto selecionado no edital Novos Realizadores da Ancine: edição de diálogos, edição de som e mixagem no Pro Tools, limpando e suavizando as entrevistas e a narração nos 89 minutos do filme.',
  }),
  sopru: Object.freeze({
    highlight: 'duas sessões do Ableton sincronizadas pelo RC Setlist',
    summary: 'Desenhei a luz do show de lançamento do Cidade do Suor, da Soprü, e construí o sistema que a comanda: a luz é escrita como automação no Ableton Live e enviada ao LumiKit SHOW, com duas sessões do Ableton sincronizadas pelo RC Setlist, uma extensão que fiz para a banda.',
  }),
});

export const DISCIPLINE_LABELS_PT = Object.freeze({
  cinema: 'cinema',
  production: 'produção',
  music: 'música',
  generative: 'arte generativa',
  tools: 'ferramentas',
  'sound art': 'arte sonora',
  performance: 'performance',
});

export const DISCIPLINE_BY_ID = Object.freeze({
  'her-hands': 'cinema',
  'about-the-echoes-we-carry': 'cinema',
  'prayer': 'cinema',
  'the-invitation': 'cinema',
  'o-ciclo': 'cinema',
  'fragmentadas': 'cinema',
  'vivos-em-sucupira-gotham-city': 'music',
  'luzo-cairo-trabalhos-carnivoros': 'music',
  'a-quermesse': 'cinema',
  'aguas-passadas': 'cinema',
  'ai-am': 'cinema',
  'bed-time': 'cinema',
  caio: 'cinema',
  'el-tono-del-mar': 'cinema',
  'futuro-realizado': 'cinema',
  'o-clube': 'cinema',
  'o-compositor': 'cinema',
  'this-feminine-side': 'cinema',
  'ticha-penicheiro': 'cinema',
  trisal: 'cinema',
  'um-certo-joao-silvino': 'cinema',
  'unconscious-vision': 'cinema',
  'unveiling-new-futures': 'cinema',
  'arvore-seca': 'production',
  'conservatorio-orchestra-binaural': 'production',
  'bem-ali-sessions': 'music',
  'em-agosto-chove': 'music',
  'ep-rinoceronte': 'music',
  'errant-space-podcast-117': 'music',
  'invasao-do-pequi': 'music',
  'eletronik-fields': 'generative',
  fxhash: 'generative',
  'kakofoni-orquestra': 'generative',
  lucy: 'generative',
  'rc-surface': 'tools',
  'rc-setlist': 'tools',
  'rc-setlist-app': 'tools',
  'ableton-mcp-server': 'tools',
  phaseslip: 'tools',
  aafton: 'tools',
  splatdeck: 'tools',
  'soundwalking-lisboa': 'sound art',
  'noise-machine': 'sound art',
  'lusofona-av-performance': 'sound art',
  sopru: 'performance',
});

// The index reads by area, art first; inside each area the newest comes first.
export const ARCHIVE_GROUPS = Object.freeze([
  { id: 'cinema', disciplines: ['cinema'], en: 'Film and television', pt: 'Cinema e televisão' },
  { id: 'music', disciplines: ['music', 'production', 'performance'], en: 'Music and stage', pt: 'Música e palco' },
  { id: 'generative', disciplines: ['generative', 'sound art'], en: 'Generative and sound art', pt: 'Arte generativa e sonora' },
  { id: 'tools', disciplines: ['tools'], en: 'Software', pt: 'Programas' },
]);

const REQUIRED_WORK_IDS = [...new Set([...OVERVIEW_WORK_IDS, ...FEATURED_WORK_IDS, ...MORE_WORK_IDS])];

// Undated work (no confirmed year) sorts after every dated entry.
function latestYear(year) {
  const years = String(year ?? '').match(/\d{4}/g)?.map(Number) ?? [];
  return years.length > 0 ? Math.max(...years) : -Infinity;
}

function compareLatestYearDescending(left, right) {
  const leftYear = latestYear(left);
  const rightYear = latestYear(right);
  if (leftYear === rightYear) return 0;
  return rightYear > leftYear ? 1 : -1;
}

/**
 * Groups projects into the homepage tiers. Pass `{ locale: 'pt' }` with
 * already-localized project data to get the Portuguese card copy and
 * discipline labels; tiers and archive order are the same in both languages.
 */
export function buildWorkPresentation(projects, { locale = 'en' } = {}) {
  const projectsById = new Map();

  for (const project of projects) {
    if (projectsById.has(project.id)) {
      throw new Error(`Duplicate work ID: ${project.id}`);
    }
    projectsById.set(project.id, project);
  }

  for (const id of REQUIRED_WORK_IDS) {
    if (!projectsById.has(id)) {
      throw new Error(`Missing required work ID: ${id}`);
    }
  }

  for (const id of Object.keys(DISCIPLINE_BY_ID)) {
    if (!projectsById.has(id)) {
      throw new Error(`Missing archive project: ${id}`);
    }
  }

  const decoratedById = new Map();
  for (const project of projects) {
    if (!Object.hasOwn(DISCIPLINE_BY_ID, project.id)) {
      throw new Error(`Missing discipline: ${project.id}`);
    }
    const discipline = locale === 'pt'
      ? DISCIPLINE_LABELS_PT[DISCIPLINE_BY_ID[project.id]]
      : DISCIPLINE_BY_ID[project.id];

    const featuredPresentation = Object.hasOwn(FEATURED_PRESENTATION_BY_ID, project.id)
      ? {
          ...FEATURED_PRESENTATION_BY_ID[project.id],
          ...(locale === 'pt' ? FEATURED_COPY_PT_BY_ID[project.id] : {}),
        }
      : {};

    decoratedById.set(project.id, Object.freeze({
      ...project,
      data: Object.freeze({ ...withProductFacts(project.id, project.data, locale === 'pt' ? 'pt' : 'en') }),
      presentation: Object.freeze({ discipline, ...featuredPresentation }),
    }));
  }

  const archive = Object.freeze(
    [...decoratedById.values()].sort((left, right) => (
      compareLatestYearDescending(left.data.year, right.data.year)
      || left.data.title.localeCompare(right.data.title, 'en')
      || left.id.localeCompare(right.id, 'en')
    )),
  );

  const featured = Object.freeze(FEATURED_WORK_IDS.map((id) => decoratedById.get(id)));
  const more = Object.freeze(MORE_WORK_IDS.map((id) => decoratedById.get(id)));
  const archiveGroups = Object.freeze(ARCHIVE_GROUPS.map((group) => Object.freeze({
    id: group.id,
    title: locale === 'pt' ? group.pt : group.en,
    projects: Object.freeze(archive.filter(({ id }) => group.disciplines.includes(DISCIPLINE_BY_ID[id]))),
  })));
  const isAudiovisual = (project) => !['tools', 'generative'].includes(DISCIPLINE_BY_ID[project.id]);

  return Object.freeze({
    overview: Object.freeze(OVERVIEW_WORK_IDS.map((id) => decoratedById.get(id))),
    featured,
    more,
    audiovisual: Object.freeze({
      featured: Object.freeze(featured.filter(isAudiovisual)),
      more: Object.freeze(more.filter(isAudiovisual)),
    }),
    archive,
    archiveGroups,
  });
}
