import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import test from 'node:test';

const distDir = join(process.cwd(), 'dist');
const codeChapterSourcePath = join(
  process.cwd(),
  'src',
  'components',
  'portfolio',
  'CodeChapter.astro',
);
const homepageSourcePath = join(process.cwd(), 'src', 'pages', 'index.astro');

function walk(dir, extension) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return walk(path, extension);
    return path.endsWith(extension) ? [path] : [];
  });
}

function htmlFiles() {
  // The redirect stubs of old addresses are not pages of the site.
  return walk(distDir, '.html').filter((path) => !readFileSync(path, 'utf8').startsWith('<!doctype html><title>Redirecting')).map((path) => ({
    path,
    label: relative(distDir, path).replaceAll('\\', '/'),
    html: readFileSync(path, 'utf8'),
  }));
}

function builtCodeDocuments() {
  return [
    ['index.html', readFileSync(join(distDir, 'index.html'), 'utf8')],
  ];
}

function tags(html, name) {
  return [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'gi'))].map((match) => match[0]);
}

function attr(tag, name) {
  const match = tag.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return match ? (match[1] ?? match[2] ?? match[3]) : null;
}

test('built homepage and case studies expose parseable canonical discovery metadata', () => {
  const documents = htmlFiles();
  const findDocument = (label) => documents.find((document) => document.label === label)?.html ?? '';
  const structuredData = (html) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map((match) => JSON.parse(match[1]));

  const home = findDocument('index.html');
  const person = structuredData(home).find((data) => data['@type'] === 'Person');
  const canonicalFrom = (html) => html.match(/<link rel="canonical" href="([^"]+)">/)?.[1];
  const homeCanonical = canonicalFrom(home);
  assert.equal(person?.url, homeCanonical);
  assert.equal(homeCanonical, 'https://ntworm.github.io/');

  const ptHome = findDocument('pt-br/index.html');
  const ptPerson = structuredData(ptHome).find((data) => data['@type'] === 'Person');
  const ptHomeCanonical = canonicalFrom(ptHome);
  assert.equal(ptPerson?.url, ptHomeCanonical);
  assert.equal(ptHomeCanonical, 'https://ntworm.github.io/pt-br/');

  const casesIn = (prefix) => documents.filter((document) => {
    const label = document.label.replaceAll('\\', '/');
    return label.startsWith(prefix + 'work/') && label !== prefix + 'work/index.html';
  });
  const cases = casesIn('');
  const ptCases = casesIn('pt-br/');
  assert.equal(cases.length, 45);
  assert.equal(ptCases.length, 45);
  const caseCanonicals = new Set();
  const projectsSourceDir = join(process.cwd(), 'src', 'content', 'projects');
  const frontmatterOf = (file) => readFileSync(join(projectsSourceDir, file), 'utf8')
    .match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
  const undatedCaseIds = new Set(readdirSync(projectsSourceDir)
    .filter((file) => file.endsWith('.md') && !/^year:/m.test(frontmatterOf(file)))
    .map((file) => file.slice(0, -3)));
  assert.deepEqual([...undatedCaseIds], ['errant-space-podcast-117']);
  for (const document of [...cases, ...ptCases]) {
    const work = structuredData(document.html).find((data) => data['@type'] === 'CreativeWork');
    assert.ok(work, document.label + ': CreativeWork metadata missing');
    assert.equal(/[?#]/.test(work.url), false, document.label + ': canonical metadata contains query or hash');
    assert.equal(work.url, canonicalFrom(document.html), document.label + ': JSON-LD URL differs from canonical');
    assert.match(work.url, /\/work\/[^/]+\/$/, document.label + ': case canonical lacks trailing slash');
    assert.equal(typeof work.creditText, 'string', document.label + ': CreativeWork needs creditText');
    const caseId = document.label.split('/').at(-2);
    if (undatedCaseIds.has(caseId)) {
      assert.equal('temporalCoverage' in work, false, document.label + ': undated case must not invent temporalCoverage');
    } else {
      assert.equal(typeof work.temporalCoverage, 'string', document.label + ': CreativeWork needs temporalCoverage');
    }
    assert.equal('role' in work, false, document.label + ': JSON-LD must not use role');
    assert.equal('dateCreated' in work, false, document.label + ': JSON-LD must not use dateCreated');
    caseCanonicals.add(work.url);
  }

  const sitemap = readFileSync(join(distDir, 'sitemap.xml'), 'utf8');
  const sitemapUrls = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]));
  assert.deepEqual(sitemapUrls, new Set([homeCanonical, ptHomeCanonical, ...caseCanonicals]));
});

function localPathExists(url) {
  const pathname = decodeURIComponent(url.split(/[?#]/, 1)[0]);
  const direct = join(distDir, pathname.replace(/^\/+/, ''));
  try {
    if (statSync(direct).isFile()) return true;
  } catch { /* try directory index */ }
  try {
    return statSync(join(direct, 'index.html')).isFile();
  } catch {
    return false;
  }
}

test('build dependencies are direct and Astro is on the audited release line', () => {
  const packageJson = JSON.parse(readFileSync(join(process.cwd(), 'package.json'), 'utf8'));
  const packageLock = JSON.parse(readFileSync(join(process.cwd(), 'package-lock.json'), 'utf8'));
  const rootPackage = packageLock.packages?.[''];
  const isAtLeast = (actual, minimum) => {
    const parse = (version) => {
      const match = version?.match(/^(\d+)\.(\d+)\.(\d+)$/);
      return match?.slice(1).map(Number);
    };
    const actualParts = parse(actual);
    const minimumParts = parse(minimum);
    if (!actualParts || !minimumParts) return false;

    for (let index = 0; index < minimumParts.length; index += 1) {
      if (actualParts[index] !== minimumParts[index]) {
        return actualParts[index] > minimumParts[index];
      }
    }
    return true;
  };

  assert.equal(packageJson.dependencies?.astro, '^7.2.1');
  assert.equal(packageJson.devDependencies?.sharp, '^0.35.3');
  assert.equal(rootPackage?.dependencies?.astro, packageJson.dependencies.astro);
  assert.equal(rootPackage?.devDependencies?.sharp, packageJson.devDependencies.sharp);
  assert.ok(isAtLeast(packageLock.packages?.['node_modules/astro']?.version, '7.2.1'));
  assert.ok(isAtLeast(packageLock.packages?.['node_modules/sharp']?.version, '0.35.3'));
});

function assertDeploymentWorkflowContract(workflow) {
  const jobBody = (name) => {
    const match = workflow.match(new RegExp(`^  ${name}:\\r?\\n([\\s\\S]*?)(?=^  [^\\s].*:\\r?$|$(?![\\s\\S]))`, 'm'));
    assert.ok(match, `deployment workflow must define the ${name} job`);
    return match[1];
  };
  const stepsIn = (job) => [...job.matchAll(/^      - name: ([^\r\n]+)\r?\n([\s\S]*?)(?=^      - name:|$(?![\s\S]))/gm)]
    .map((match) => ({ name: match[1], body: match[2] }));
  const exactValue = (body, indentation, key) => {
    const siblingKey = `^${' '.repeat(indentation)}[^\\s\\r\\n][^:\\r\\n]*:(?:[\\t ]|$)`;
    const matches = [...body.matchAll(new RegExp(
      `^${' '.repeat(indentation)}${key}:[\\t ]*([\\s\\S]*?)(?=${siblingKey}|$(?![\\s\\S]))`,
      'gm',
    ))];
    assert.equal(matches.length, 1, `${key} must appear exactly once`);
    const scalar = matches[0][1];
    assert.doesNotMatch(
      scalar.replace(/[\r\n]+$/, ''),
      /[\r\n]/,
      `${key} must use a single-line scalar`,
    );
    return scalar.trim();
  };
  const onlyNamedStep = (steps, name) => {
    const matches = steps.filter((step) => step.name === name);
    assert.equal(matches.length, 1, `build job must contain exactly one ${name} step`);
    return matches[0];
  };
  const buildSteps = stepsIn(jobBody('build'));
  const install = onlyNamedStep(buildSteps, 'Install dependencies');
  const testStep = onlyNamedStep(buildSteps, 'Test and build Astro site');
  const upload = onlyNamedStep(buildSteps, 'Upload Pages artifact');
  const installIndex = buildSteps.indexOf(install);
  const testIndex = buildSteps.indexOf(testStep);
  const uploadIndex = buildSteps.indexOf(upload);

  assert.equal(exactValue(install.body, 8, 'working-directory'), 'site');
  assert.equal(exactValue(install.body, 8, 'run'), 'npm ci');
  assert.equal(exactValue(testStep.body, 8, 'working-directory'), 'site');
  assert.equal(exactValue(testStep.body, 8, 'run'), 'npm test');
  const continueOnError = [...testStep.body.matchAll(/^        continue-on-error:\s*([^\r\n]+)\s*$/gm)];
  const testStepKeys = [
    'name',
    ...[...testStep.body.matchAll(/^        ([^:\r\n]+):(?:\s|$)/gm)].map((match) => match[1].trim()),
  ].sort();
  assert.deepEqual(
    testStepKeys,
    continueOnError.length === 0
      ? ['name', 'run', 'working-directory']
      : ['continue-on-error', 'name', 'run', 'working-directory'],
    'test step must use only its required keys and an optional continue-on-error: false',
  );
  if (continueOnError.length === 1) {
    assert.equal(continueOnError[0][1].trim(), 'false', 'test step must not continue after an error');
  }
  assert.equal(exactValue(upload.body, 8, 'uses'), 'actions/upload-pages-artifact@v3');
  assert.equal(exactValue(upload.body, 10, 'path').replace(/^\.\//, ''), 'site/dist');
  assert.ok(installIndex < testIndex, 'npm ci must run before npm test');
  assert.ok(testIndex < uploadIndex, 'artifact upload must run after npm test');
  assert.equal(
    buildSteps.slice(testIndex + 1).some((step) => /\bnpm run build\b/.test(step.body)),
    false,
    'deployment workflow must not build again after npm test',
  );

  const deployJob = jobBody('deploy');
  assert.equal(exactValue(deployJob, 4, 'needs'), 'build');
  const deployStep = onlyNamedStep(stepsIn(deployJob), 'Deploy to GitHub Pages');
  assert.equal(exactValue(deployStep.body, 8, 'uses'), 'actions/deploy-pages@v4');
}

test('deployment workflow tests the site before uploading its artifact', () => {
  const workflow = readFileSync(join(process.cwd(), '..', '.github', 'workflows', 'deploy.yml'), 'utf8');

  assertDeploymentWorkflowContract(workflow);
});

test('deployment workflow contract rejects bypass and artifact mutations', () => {
  const workflow = readFileSync(join(process.cwd(), '..', '.github', 'workflows', 'deploy.yml'), 'utf8');
  const uploadStep = `      - name: Upload Pages artifact\n        uses: actions/upload-pages-artifact@v3\n        with:\n          path: ./site/dist\n`;
  const sabotages = [
    ['allows test failures', workflow.replace('run: npm test', 'run: npm test || true')],
    ['uses a multiline run that hides a test failure', workflow.replace(
      '        run: npm test',
      '        run: npm test\n          || true',
    )],
    ['runs a filtered test suite', workflow.replace('run: npm test', 'run: npm test -- --test-name-pattern=deployment')],
    ['continues when the test fails', workflow.replace(
      '        run: npm test',
      '        continue-on-error: true\n        run: npm test',
    )],
    ['uses a string continue-on-error value', workflow.replace(
      '        run: npm test',
      '        continue-on-error: "true"\n        run: npm test',
    )],
    ['conditionally skips the test', workflow.replace(
      '        run: npm test',
      '        if: ${{ always() }}\n        run: npm test',
    )],
    ['uses a shell that hides a test failure', workflow.replace(
      '        run: npm test',
      '        shell: bash {0} || true\n        run: npm test',
    )],
    ['sets NODE_OPTIONS that filters the test suite', workflow.replace(
      '        run: npm test',
      '        env:\n          NODE_OPTIONS: --test-name-pattern=deployment\n        run: npm test',
    )],
    ['includes an unexpected test-step key', workflow.replace(
      '        run: npm test',
      '        timeout-minutes: 1\n        run: npm test',
    )],
    ['runs the test from another directory', workflow.replace(
      '      - name: Test and build Astro site\n        working-directory: site',
      '      - name: Test and build Astro site\n        working-directory: site/tests',
    )],
    ['omits the upload action', workflow.replace('        uses: actions/upload-pages-artifact@v3\n', '')],
    ['uses a different upload action', workflow.replace('actions/upload-pages-artifact@v3', 'actions/upload-pages-artifact@v2')],
    ['uploads a different artifact path', workflow.replace('path: ./site/dist', 'path: ./site/preview')],
    ['moves upload outside the build job', workflow
      .replace(uploadStep, '')
      .replace('        uses: actions/deploy-pages@v4\n', `        uses: actions/deploy-pages@v4\n${uploadStep}`)],
    ['does not make deployment depend on build', workflow.replace('needs: build', 'needs: test')],
    ['uses a different deploy action', workflow.replace('actions/deploy-pages@v4', 'actions/deploy-pages@v3')],
  ];

  for (const [label, mutatedWorkflow] of sabotages) {
    assert.throws(() => assertDeploymentWorkflowContract(mutatedWorkflow), label);
  }
});

test('Hydra uses a disposable parent lifecycle and a decorative non-focusable iframe', () => {
  const component = readFileSync(join(process.cwd(), 'src', 'components', 'HydraBackground.astro'), 'utf8');
  const controller = readFileSync(join(process.cwd(), 'src', 'scripts', 'hydra-frame-controller.mjs'), 'utf8');

  assert.doesNotMatch(component.match(/^---([\s\S]*?)---/)?.[1] ?? '', /createHydraFrameController/);
  assert.match(component, /<script>\s*import \{ createHydraFrameController \} from '\.\.\/scripts\/hydra-frame-controller\.mjs';/s);
  assert.match(component, /tabindex="-1"/);
  assert.match(component, /createHydraFrameController\(\{\s*host: background,\s*iframe,\s*source: iframe\.dataset\.hydraSrc,\s*\}\)/s);
  assert.match(component, /document\.addEventListener\('astro:before-swap'/);
  assert.doesNotMatch(component, /requestAnimationFrame/);
  assert.match(controller, /insideRange\s*&&\s*!documentRef\.hidden\s*&&\s*!motionQuery\?\.matches\s*&&\s*connection\?\.saveData !== true/s);
  assert.match(controller, /iframe\.addEventListener\('load', onIframeLoad\)/);
  assert.match(controller, /observer\?\.disconnect\(\)/);
  assert.match(controller, /send\(false\);/);
});

test('Hydra parent controller is bundled into a browser module instead of called as a free symbol', () => {
  const index = readFileSync(join(distDir, 'index.html'), 'utf8');
  const externalModuleSources = [...index.matchAll(/<script type="module" src="([^\"]+\.js)"><\/script>/g)]
    .map(([, src]) => readFileSync(join(distDir, src.replace(/^\//, '')), 'utf8'));
  const inlineModuleSources = [...index.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)]
    .map(([, source]) => source);
  const moduleSources = [...externalModuleSources, ...inlineModuleSources];

  assert.equal(/<script type="module">[^<]*createHydraFrameController/s.test(index), false);
  assert.ok(moduleSources.some((source) => source.includes('Hydra host and iframe are required')));
});

test('every anchor has a non-empty href', () => {
  const failures = [];
  for (const file of htmlFiles()) {
    for (const tag of tags(file.html, 'a')) {
      const href = attr(tag, 'href');
      if (href === null || href.trim() === '') failures.push(`${file.label}: ${tag}`);
    }
  }
  assert.deepEqual(failures, []);
});

test('every root-relative link resolves to a built file or page', () => {
  const failures = [];
  for (const file of htmlFiles()) {
    for (const tag of tags(file.html, 'a')) {
      const href = attr(tag, 'href');
      if (href?.startsWith('/') && !localPathExists(href)) failures.push(`${file.label}: ${href}`);
    }
  }
  assert.deepEqual(failures, []);
});

test('every root-relative image resolves to a built asset', () => {
  const failures = [];
  for (const file of htmlFiles()) {
    for (const tag of tags(file.html, 'img')) {
      const src = attr(tag, 'src');
      if (src?.startsWith('/') && !localPathExists(src)) failures.push(`${file.label}: ${src}`);
    }
  }
  assert.deepEqual(failures, []);
});

test('featured-work copy contains only the confirmed credits', () => {
  const projectsDir = join(process.cwd(), 'src', 'content', 'projects');
  const trisal = readFileSync(join(projectsDir, 'trisal.md'), 'utf8');
  const ticha = readFileSync(join(projectsDir, 'ticha-penicheiro.md'), 'utf8');
  const clube = readFileSync(join(projectsDir, 'o-clube.md'), 'utf8');
  const feminine = readFileSync(join(projectsDir, 'this-feminine-side.md'), 'utf8');
  const compositor = readFileSync(join(projectsDir, 'o-compositor.md'), 'utf8');
  const aiAm = readFileSync(join(projectsDir, 'ai-am.md'), 'utf8');
  const agosto = readFileSync(join(projectsDir, 'em-agosto-chove.md'), 'utf8');
  const tono = readFileSync(join(projectsDir, 'el-tono-del-mar.md'), 'utf8');
  const combined = [trisal, ticha, clube, feminine, compositor, aiAm, agosto, tono].join('\n');

  assert.doesNotMatch(combined, /In post for episode 3/i);
  assert.doesNotMatch(ticha, /dialogue cleanup|archival mix|shaping the score/i);
  assert.doesNotMatch(clube, /dialogue cleanup|dialogue editorial|ADR matching|final premix|7\.1|Ambeo/i);
  assert.doesNotMatch(trisal, /documentary \/ fictional hybrid|closer to an anthology/i);
  assert.doesNotMatch(compositor, /composer (?:who )?can(?:not|'t) hear|unable to hear his own work/i);
  assert.doesNotMatch(aiAm, /no synth pads|reverb tails longer than a breath|orchestral doubling/i);
  assert.doesNotMatch(aiAm, /Universidade Lusófona/i);
  assert.match(aiAm, /production:\s*"Independent project"/i);
  assert.doesNotMatch(agosto, /four standalone singles|one music video/i);
  assert.doesNotMatch(tono, /granular synthesis|dialogue-free|library construction/i);

  assert.match(agosto, /three singles, one album, and a live recording made for/i);
  assert.match(ticha, /Foley, ambiences, and sound-effects editing/);
  assert.match(clube, /recording surround ambiences across Lisbon, editing ambiences, and creating sound effects/i);
  assert.doesNotMatch(clube, /Foley/i);
  assert.match(trisal, /“Isso de novo não tem nada!”/);
  assert.match(trisal, /premiered at CineSesc Araguaína on 10 June 2026/);
  assert.match(ticha, /Tribeca Festival Lisboa 2025/);
  assert.match(tono, /sound assistance, sound editing, and sound design/i);
  assert.doesNotMatch(tono, /Foley/i);
  assert.match(tono, /Best Mexican Student Short Film at Pixelatl 2024/i);
  assert.match(clube, /2025 seasons available on OPTO \/ SIC/i);
  assert.match(feminine, /animated documentary/i);
  assert.match(feminine, /ITFS 2026 Student Competition/i);
  assert.match(compositor, /FESTin 2025/i);
  assert.match(compositor, /won[\s\S]*?Best Portuguese Horror Short at MOTELX 2025/i);
  assert.match(aiAm, /Alpha-30 and Mew/i);
  assert.match(aiAm, /directed by Danny J/i);
});

test('public identity, chapter links, and media documentation match verified site copy', () => {
  const rootReadme = readFileSync(join(process.cwd(), '..', 'README.md'), 'utf8');
  const mediaReadme = readFileSync(join(process.cwd(), 'public', 'work', 'README.md'), 'utf8');
  const code = readFileSync(codeChapterSourcePath, 'utf8');
  const work = readFileSync(join(process.cwd(), 'src', 'components', 'portfolio', 'WorkChapter.astro'), 'utf8');
  const ableton = readFileSync(join(process.cwd(), 'src', 'content', 'projects', 'ableton-mcp-server.md'), 'utf8');
  const arvoreSeca = readFileSync(join(process.cwd(), 'src', 'content', 'projects', 'arvore-seca.md'), 'utf8');
  const publishedCopy = [rootReadme, mediaReadme, code, work, ableton, arvoreSeca].join('\n');

  assert.match(
    code,
    /Sound director working between cinema, music, and code\. Building creative tools for live performance\./,
  );
  assert.doesNotMatch(
    code,
    /Building tools for Ableton Live, real-time systems, and audiovisual work\./,
  );
  assert.doesNotMatch(code, /97 tools in v0\.7\.0|grouped batch commands/);
  assert.doesNotMatch(code, /atomic batch|with rollback/i);
  assert.match(
    work,
    /Selected work across cinema, television, music, generative art, performance, and tools\./,
  );
  assert.doesNotMatch(publishedCopy, /65 tools|Generalist programmer|Spotify URL has not yet been discovered/i);
  assert.doesNotMatch(
    publishedCopy,
    /Spotify[\s\S]{0,160}(?:isn't currently discoverable|direct link here)/i,
  );

  assert.match(rootReadme, /^# ntworm\.github\.io$/m);
  assert.doesNotMatch(rootReadme, /gabrielworm\.github\.io/i);
  assert.match(
    rootReadme,
    /\[About\]\(https:\/\/ntworm\.github\.io\/#about\)[\s\S]*\[Projects\]\(https:\/\/ntworm\.github\.io\/#projects\)[\s\S]*\[Code\]\(https:\/\/ntworm\.github\.io\/#code\)[\s\S]*\[Audiovisual\]\(https:\/\/ntworm\.github\.io\/#work\)[\s\S]*\[Archive\]\(https:\/\/ntworm\.github\.io\/#archive\)[\s\S]*\[Contact\]\(https:\/\/ntworm\.github\.io\/#contact\)/,
  );

  assert.match(mediaReadme, /site\/src\/utils\/project-images\.ts/);
  assert.match(mediaReadme, /site\/src\/pages\/work\/\[slug\]\.astro/);
  assert.match(mediaReadme, /first image[\s\S]*cover/i);
  assert.match(mediaReadme, /first video[\s\S]*trailer/i);
  assert.match(mediaReadme, /one primary visual[\s\S]*right/i);
  assert.match(mediaReadme, /other gallery item[\s\S]*after the project prose/i);
  assert.match(mediaReadme, /non-media files[\s\S]*links\.txt[\s\S]*ignored/i);
  assert.match(mediaReadme, /\| o-compositor \| 1\.jpg \| trailer\.mp4 \| 2\.jpg[^\n]*7\.jpg \|/);
  assert.match(mediaReadme, /\| el-tono-del-mar \| 2\.jpg \| trailer1\.mp4 \| 3\.jpg[^\n]*trailer2\.mp4[^\n]*trailermain\.mp4 \|/);
  assert.match(mediaReadme, /\| rc-setlist \| 1\.jpg \| — \| 2\.jpg[^\n]*5\.jpg \|/);
});

test('code page stacks two scroll-bound borderless Gaussians', () => {
  for (const [label, code] of builtCodeDocuments()) {
    const heroStart = code.indexOf('<header class="code__hero"');
    const heroEnd = code.indexOf('</header>', heroStart);
    assert.ok(heroStart >= 0 && heroEnd > heroStart, `${label}: code hero not found`);

    const hero = code.slice(heroStart, heroEnd);
    assert.match(hero, /class="code__hero-copy"/);
    assert.match(hero, /data-placement="hero-right"/);
    assert.match(hero, /data-contained="1"/);
    assert.match(hero, /luzoebreno\.splat/);
    assert.doesNotMatch(hero, /carro\.splat/);

    const lowerStart = code.indexOf('<section class="code__lower-showcase"');
    const lowerEnd = code.indexOf('</article>', lowerStart);
    assert.ok(lowerStart >= 0 && lowerEnd > lowerStart, `${label}: lower Gaussian showcase not found`);
    const lower = code.slice(lowerStart, lowerEnd);
    assert.match(lower, /class="code__lower-copy"/);
    assert.match(lower, /data-placement="section-left"/);
    assert.match(lower, /data-contained="1"/);
    assert.match(lower, /carro\.splat/);
    assert.doesNotMatch(lower, /luzoebreno\.splat/);
    assert.doesNotMatch(code, /class="splat-stage/);
    assert.equal((code.match(/class="gs-bg"/g) ?? []).length, 2);
  }

  const css = walk(join(distDir, '_astro'), '.css')
    .map((path) => readFileSync(path, 'utf8'))
    .join('\n');
  const js = walk(join(distDir, '_astro'), '.js')
    .map((path) => readFileSync(path, 'utf8'))
    .join('\n');
  assert.match(css, /mask-image:\s*radial-gradient/);
  assert.match(css, /\.code__hero-copy/);
  assert.match(css, /\.code__lower-showcase/);
  assert.match(css, /inset:\s*-52vh auto -52vh 50%/);
  assert.match(css, /\.code__lower-copy[^,{]*\{[^}]*grid-column:2/);
  assert.match(css, /width:132%!important/);
  assert.match(css, /height:132%!important/);
  assert.match(css, /inset:-16%!important/);
  assert.match(css, /transform:translateX\(8%\)\s*translateY\(calc\(-18%\s*\+\s*var\(--gs-scroll-y,\s*0%\)\)\)\s*scale\(1\.3\)/);
  assert.match(css, /transform:translateX\(-8%\)\s*translateY\(calc\(-8%\s*\+\s*var\(--gs-scroll-y,\s*0%\)\)\)\s*scale\(1\.24\)/);
  assert.match(css, /\.gs-bg__live-canvas/);
  assert.doesNotMatch(css, /\.gs-bg__live-canvas\[data-astro-cid-/);
  assert.match(css, /\.gs-bg__live-canvas\{[^}]*pointer-events:none/);
  assert.match(js, /gs-bg__live-canvas/);
});

test('live Gaussian canvas overrides the renderer black surface', () => {
  const source = readFileSync(join(process.cwd(), 'src', 'components', 'GaussianBackground.astro'), 'utf8');

  assert.match(
    source,
    /\.gs-bg > :global\(\.gs-bg__live-canvas\)\s*\{[^}]*background:\s*transparent !important;/s,
  );
});

test('Gaussian runtime exposes an idempotent pausable and disposable controller', () => {
  const source = readFileSync(join(process.cwd(), 'src', 'components', 'GaussianBackground.astro'), 'utf8');
  const renderFrameStart = source.indexOf('"  const renderFrame =');
  const renderFrameGuard = source.slice(
    renderFrameStart,
    source.indexOf('"    if (hasCameraMotion', renderFrameStart),
  );

  assert.match(source, /import \{ createPausableFrameLoop \} from '\.\.\/scripts\/gaussian-frame-loop\.mjs';/);
  assert.match(source, /interface GaussianRuntimeController\s*\{[^}]*setActive\(active: boolean\): void;[^}]*dispose\(\): void;[^}]*getState\(\): \{[^}]*active: boolean;[^}]*disposed: boolean;[^}]*activeSeconds: number;[^}]*frameCount: number;[^}]*\};[^}]*\}/s);
  assert.match(
    source,
    /__gsBgStart\?: \(\s*src: string,\s*stage: HTMLElement,\s*options\?: \{[^}]*canvasClass\?: string;[^}]*particleEffects\?: boolean;[^}]*initialActiveSeconds\?: number;[^}]*cameraState\?: GaussianCameraState \| null;[^}]*\},\s*\) => Promise<GaussianRuntimeController \| null>/s,
  );
  assert.match(source, /initialActiveSeconds: options\.initialActiveSeconds \|\| 0/);
  assert.match(source, /window\.__gsBgLifecycle = \{ createPausableFrameLoop \};/);
  assert.match(source, /const lifecycle = window\.__gsBgLifecycle;/);
  assert.match(source, /lifecycle\.createPausableFrameLoop\(\{/);
  assert.match(source, /const renderFrame = \(\{ deltaSeconds, activeSeconds \}\) => \{/);
  assert.match(
    renderFrameGuard,
    /if \(!stage\.isConnected \|\| stage\.dataset\.gsDisposed === '1'\) \{",\s*"      controller\.dispose\(\);",\s*"      return;",\s*"    }",/,
  );
  assert.match(source, /onFrame: \(\{ deltaSeconds, activeSeconds \}\) => renderFrame\(\{ deltaSeconds, activeSeconds \}\)/);
  assert.match(source, /timeSeconds: activeSeconds/);
  assert.match(source, /setActive\(active\) \{ if \(isFullScene\) quality\.reset\(\); frameLoop\.setActive\(active\); \}/);
  assert.match(source, /if \(disposed\) return;[^]*disposed = true;[^]*frameLoop\.dispose\(\);[^]*renderer\.dispose\(\);[^]*renderer\.canvas\.remove\(\);/);
  assert.match(source, /stage\.dataset\.gsDisposed === '1'/);
  assert.match(source, /const runtime = await window\.__gsBgStart\(src, bg, options\);/);
  assert.match(source, /if \(!supportsGaussianWebGL\(bg\) \|\| !bg\.isConnected \|\| bg\.dataset\.gsDisposed === '1'\) \{\s*runtime\?\.dispose\(\);\s*return null;/);
  assert.doesNotMatch(source, /runtime\?\.setActive\(true\);/);
  assert.doesNotMatch(source, /requestAnimationFrame\(frame\)/);
});

test('continuous Gaussians load predictively without document-head splat preload', () => {
  const gaussianSource = readFileSync(join(process.cwd(), 'src', 'components', 'GaussianBackground.astro'), 'utf8');
  const homepageSource = readFileSync(homepageSourcePath, 'utf8');
  const layoutSource = readFileSync(join(process.cwd(), 'src', 'layouts', 'Layout.astro'), 'utf8');

  assert.doesNotMatch(homepageSource, /const SPLATS|preload=\{/);
  assert.doesNotMatch(layoutSource, /preload\?: string\[\]|as="fetch" type="application\/octet-stream"/);
  assert.match(gaussianSource, /rootMargin: loadRootMargin/);
  assert.match(gaussianSource, /rootMargin: '20% 0px'/);
  assert.match(gaussianSource, /closest\('\.code__hero, \.code__lower-showcase'\)/);
  assert.match(gaussianSource, /location\.hash === '#code'/);
  assert.match(
    gaussianSource,
    /url\.origin === location\.origin &&\s*url\.pathname === location\.pathname &&\s*url\.search === location\.search &&\s*url\.hash === '#code'/s,
  );
  assert.match(gaussianSource, /document\.addEventListener\('astro:before-swap', cleanupGaussianBackgrounds\)/);
});

test('constrained devices defer Gaussian loading and obsolete PLY viewer assets are absent', () => {
  const gaussianSource = readFileSync(join(process.cwd(), 'src', 'components', 'GaussianBackground.astro'), 'utf8');
  const sourceFiles = walk(join(process.cwd(), 'src'), '').filter((path) => /\.(astro|js|mjs|ts|tsx)$/.test(path));
  const legacyViewerPath = join(process.cwd(), 'src', 'components', 'GaussianViewer.astro');
  const legacyPlyPath = join(process.cwd(), 'public', 'work', 'code', 'splats', 'carro', 'carro.compressed.ply');

  assert.match(gaussianSource, /import \{ shouldDelayHeavyMedia, shouldLoadHeavyMediaForIntent, shouldUseGaussianWebGL \} from '\.\.\/scripts\/heavy-media-policy\.mjs';/);
  assert.match(
    gaussianSource,
    /shouldDelayHeavyMedia\(\{\s*saveData: navigator\.connection\?\.saveData,\s*deviceMemory: navigator\.deviceMemory,\s*\}\)/s,
  );
  assert.match(
    gaussianSource,
    /const delayHeavyMedia = shouldDelayHeavyMedia\([^]*?\);\s*const loadRootMargin = delayHeavyMedia \? '0px' : '60% 0px';/,
  );
  assert.match(gaussianSource, /\}, \{ rootMargin: loadRootMargin \}\);/);
  assert.match(gaussianSource, /shouldLoadHeavyMediaForIntent\(\{[^]*?delayHeavyMedia,[^]*?hostTop: hostRect\.top,[^]*?hostBottom: hostRect\.bottom,[^]*?viewportHeight: window\.innerHeight,/);
  assert.match(gaussianSource, /loadForIntent: \(\) => void/);
  assert.match(gaussianSource, /firstCodeGaussian\(\)\?\.loadForIntent\(\)/);
  assert.ok(sourceFiles.every((path) => {
    const source = readFileSync(path, 'utf8');
    return !source.includes('GaussianViewer') && !source.includes('.ply');
  }));
  assert.equal(existsSync(legacyViewerPath), false);
  assert.equal(existsSync(legacyPlyPath), false);
  assert.deepEqual(walk(join(process.cwd(), 'public'), '.ply'), []);
});

test('predictive Gaussian controllers load once and preserve poster continuity', () => {
  const source = readFileSync(join(process.cwd(), 'src', 'components', 'GaussianBackground.astro'), 'utf8');
  const posterStyle = source.indexOf("bg.style.setProperty('--gs-poster'");
  const posterClass = source.indexOf("bg.classList.add('gs-bg--poster')");
  const observerSetup = source.indexOf('loadObserver = new IntersectionObserver');

  // Single-load and runtime ownership moved into the level-of-detail
  // controller, which guards `requestFull` with its own promise.
  assert.match(source, /import \{ createGaussianLodController \} from '\.\.\/scripts\/gaussian-lod-controller\.mjs'/);
  const lodSource = readFileSync(join(process.cwd(), 'src', 'scripts', 'gaussian-lod-controller.mjs'), 'utf8');
  assert.match(lodSource, /let fullPromise = null;/, 'the LOD controller must own single-load');
  assert.match(lodSource, /if \(disposed \|\| fullPromise \|\| !supported\(\)\) return;/);
  assert.ok(posterStyle >= 0 && posterStyle < observerSetup, 'poster style must be assigned before observers');
  assert.ok(posterClass >= 0 && posterClass < observerSetup, 'poster class must be assigned before observers');
  assert.match(source, /lod\.setActive\(insideActiveZone && !document\.hidden\)/);
  assert.match(source, /lod\.dispose\(\)/);
  assert.match(source, /bg\.dataset\.gsDisposed = '1'/);
  assert.match(source, /window\.__gsBgDebug = \(\) => \[\.\.\.gaussianControllers\]\.map\(\(controller\) => \(\{ \.\.\.controller\.getState\(\), quality: quality\.getState\(\) \}\)\)/);
});

test('code cards stay above softened Gaussian spill', () => {
  const source = readFileSync(codeChapterSourcePath, 'utf8');

  const products = readFileSync(join(process.cwd(), 'src', 'components', 'portfolio', 'ProductsShowcase.astro'), 'utf8');
  assert.match(source, /\.gh-card\s*\{[^}]*position:\s*relative;[^}]*z-index:\s*2;/s);
  assert.match(products, /\.products\s*\{[^}]*position:\s*relative;[^}]*z-index:\s*2;/s);
  assert.match(source, /background:\s*rgba\(11, 11, 12, 0\.64\)/);
  assert.match(source, /backdrop-filter:\s*blur\(18px\) brightness\(0\.72\) saturate\(0\.75\)/);
  assert.match(source, /-webkit-backdrop-filter:\s*blur\(18px\) brightness\(0\.72\) saturate\(0\.75\)/);
});

test('code hero keeps the layout flow while navigation owns its backing', () => {
  const codeSource = readFileSync(codeChapterSourcePath, 'utf8');
  const homepageSource = readFileSync(homepageSourcePath, 'utf8');
  const layoutSource = readFileSync(join(process.cwd(), 'src', 'layouts', 'Layout.astro'), 'utf8');
  const gaussianSource = readFileSync(join(process.cwd(), 'src', 'components', 'GaussianBackground.astro'), 'utf8');

  assert.match(homepageSource, /<Layout[^>]*mode="continuous"/);
  assert.match(layoutSource, /:global\(body\[data-immersive="true"\] main\)\s*\{\s*padding-top:\s*0;/);
  assert.doesNotMatch(layoutSource, /body\[data-immersive="true"\] \.nav/);
  assert.match(codeSource, /\.code__hero\s*\{[^}]*background:\s*transparent;/s);
  assert.match(gaussianSource, /data-placement="hero-right"\]\[data-contained="1"\][^{]*\{[^}]*bottom:\s*-88vh;/s);
});

test('Gaussian placements keep their independent raised compositions and overscan', () => {
  const source = readFileSync(join(process.cwd(), 'src', 'components', 'GaussianBackground.astro'), 'utf8');

  assert.match(source, /left:\s*50%;/);
  assert.match(source, /transform:\s*translateX\(-50%\);/);
  assert.match(source, /inset:\s*-16% !important;/);
  assert.match(source, /width:\s*132% !important;/);
  assert.match(source, /translateX\(8%\) translateY\(calc\(-18% \+ var\(--gs-scroll-y, 0%\)\)\) scale\(1\.30\)/);
  assert.match(source, /translateX\(10%\) translateY\(calc\(-18% \+ var\(--gs-scroll-y, 0%\)\)\) scale\(1\.36\)/);
  assert.match(source, /translateX\(-8%\) translateY\(calc\(-8% \+ var\(--gs-scroll-y, 0%\)\)\) scale\(1\.24\)/);
});

test('both Gaussians opt into smoothed camera motion around the fixed origin', () => {
  const gaussianSource = readFileSync(join(process.cwd(), 'src', 'components', 'GaussianBackground.astro'), 'utf8');

  for (const [, code] of builtCodeDocuments()) {
    const heroStart = code.indexOf('<header class="code__hero"');
    const heroEnd = code.indexOf('</header>', heroStart);
    const lowerStart = code.indexOf('<section class="code__lower-showcase"');
    const lowerEnd = code.indexOf('</article>', lowerStart);
    const hero = code.slice(heroStart, heroEnd);
    const lower = code.slice(lowerStart, lowerEnd);

    assert.match(hero, /data-camera-motion="1"/);
    assert.match(lower, /data-camera-motion="1"/);
  }
  assert.match(gaussianSource, /sampleGaussianCamera/);
  assert.match(gaussianSource, /createGaussianAutopilot/);
  assert.match(gaussianSource, /gaussianFocusPoint/);
  assert.match(gaussianSource, /gaussianFocusProximity/);
  assert.match(gaussianSource, /gaussianPointerLook/);
  assert.match(gaussianSource, /let pointerClientX = null;/);
  assert.match(gaussianSource, /let pointerClientY = null;/);
  assert.match(gaussianSource, /const focusX = stage\.dataset\.placement === 'section-left' \? 0\.28 : 0\.72;/);
  assert.match(gaussianSource, /focusProximity = settle\(focusProximity, focusTarget, 5\.5\);/);
  assert.match(gaussianSource, /const zoomScale = stage\.dataset\.placement === 'section-left' \? 2\.5 : 1\.75;/);
  assert.match(gaussianSource, /let radius = 6 \/ zoomScale;/);
  assert.match(gaussianSource, /scrollProgress, focusProximity, zoomScale: subjectZoom, timeSeconds:/);
  assert.match(gaussianSource, /hostTop: rect\.top/);
  assert.match(gaussianSource, /sampled\.verticalOffset/);
  assert.match(gaussianSource, /--gs-scroll-y/);
  assert.doesNotMatch(gaussianSource, /pointerX|pointerY/);
  assert.doesNotMatch(gaussianSource, /OrbitControls|controls\./);
});

test('both Gaussians run independent autonomous camera gestures with roll', () => {
  const source = readFileSync(join(process.cwd(), 'src', 'components', 'GaussianBackground.astro'), 'utf8');

  assert.match(source, /const autopilotSeed = .*Math\.random/);
  assert.match(source, /const autopilot = .*createGaussianAutopilot\(autopilotSeed\)/);
  assert.match(source, /sampled\.angularSpeed \* autonomous\.speedScale/);
  assert.match(source, /pitch = settle\(pitch, sampled\.pitch, 2\.2\);/);
  assert.doesNotMatch(source, /autonomous\.pitchOffset/);
  assert.match(source, /sampled\.phaseOffset \+ autonomous\.phaseOffset/);
  assert.match(source, /setCameraOnOrbit\(angle \+ phaseOffset, roll, lookYaw, lookPitch, aimOffsetX, aimOffsetY\)/);
  assert.match(source, /new SPLAT\.Vector3\(pch, yaw, cameraRoll\)/);
});

test('both Gaussians opt into independent reduced-motion-safe digital dust', () => {
  const gaussianSource = readFileSync(join(process.cwd(), 'src', 'components', 'GaussianBackground.astro'), 'utf8');
  const codeSource = readFileSync(codeChapterSourcePath, 'utf8');

  assert.equal((codeSource.match(/particleEffects=\{true\}/g) ?? []).length, 2);
  assert.match(gaussianSource, /particleEffects\?: boolean/);
  assert.match(gaussianSource, /data-particle-effects=\{particleEffects \? '1' : undefined\}/);
  assert.match(gaussianSource, /https:\/\/esm\.sh\/gsplat@1\.2\.9/);
  assert.match(gaussianSource, /installGaussianParticleShaderPatch/);
  assert.match(gaussianSource, /createGaussianParticleAutopilot/);
  assert.match(gaussianSource, /createGaussianLightAutopilot/);
  assert.match(gaussianSource, /createGaussianParticleUniformController/);
  assert.doesNotMatch(gaussianSource, /createGaussianPointerDissolve/);
  assert.match(gaussianSource, /calculateParticleBounds/);
  // The preview mount opts out of the dust explicitly; the stage attribute
  // still decides for every other caller.
  assert.match(gaussianSource, /particlesRequested = options\.particleEffects === false \? false : stage\.dataset\.particleEffects === '1'/);
  assert.match(gaussianSource, /hasParticleEffects = particlesRequested && !reducedMotion/);
  assert.match(gaussianSource, /finally\s*\{\s*particleShaderHook\.restore\(\);\s*\}/s);
  assert.match(gaussianSource, /particleController\.update/);
  assert.match(gaussianSource, /coreRadius: 1\.5/);
  assert.match(gaussianSource, /worldReveal: worldReveal/);
  assert.match(gaussianSource, /gaussianToggleHotspot/);
  assert.match(gaussianSource, /window\.addEventListener\('click', onWorldToggle/);
  assert.match(gaussianSource, /worldRevealTarget = worldRevealTarget > 0\.5 \? 0 : 1/);
  assert.match(gaussianSource, /createGaussianWorldTransition/);
  assert.match(gaussianSource, /worldTransition\.sample\(worldRevealTarget, deltaSeconds\)/);
  assert.match(gaussianSource, /transitionActivity: transitionFrame\.activity/);
  assert.match(gaussianSource, /transitionDirection: transitionFrame\.direction/);
  assert.match(gaussianSource, /const particleProfile = particles\.gaussianParticleProfile\(stage\.dataset\.placement\)/);
  assert.match(gaussianSource, /const lightAutopilot = particleShaderActive \? particles\.createGaussianLightAutopilot\(particleSeed \^ 0x51f15e, stage\.dataset\.placement\) : null/);
  assert.match(gaussianSource, /const lightFrame = lightAutopilot\.sample\(deltaSeconds\)/);
  assert.match(gaussianSource, /transitionOpacity: particleProfile\.transitionOpacity/);
  assert.match(gaussianSource, /displacement: particleProfile\.displacement/);
  assert.match(gaussianSource, /\.\.\.lightFrame/);
  assert.match(gaussianSource, /flowTime: transitionFrame\.time/);
  assert.doesNotMatch(gaussianSource, /window\.addEventListener\('pointerdown', onPointerDown|pointerDissolve|pointerFrame/);
});

test('pointer gently biases camera aim without owning the autonomous orbit', () => {
  const source = readFileSync(join(process.cwd(), 'src', 'components', 'GaussianBackground.astro'), 'utf8');

  assert.match(source, /const pointerLookTarget = motion\.gaussianPointerLook/);
  assert.match(source, /aimOffsetX = settle\(aimOffsetX, pointerLookTarget\.targetX \* 0\.4, 1\.15\);/);
  assert.match(source, /aimOffsetY = settle\(aimOffsetY, pointerLookTarget\.targetY \* 0\.4, 1\.15\);/);
  assert.match(source, /const targetDistanceX = cameraAimX \* radius;/);
  assert.match(source, /const targetDistanceY = cameraAimY \* radius;/);
  assert.match(source, /setCameraOnOrbit\(angle \+ phaseOffset, roll, lookYaw, lookPitch, aimOffsetX, aimOffsetY\)/);
  assert.match(source, /const yaw = Math\.atan2\(ux, uz\) \+ cameraLookYaw;/);
  assert.match(source, /const pch = .* \+ cameraLookPitch;/);
});

test('Gaussian masks open farther into the page while copy protection remains', () => {
  const source = readFileSync(join(process.cwd(), 'src', 'components', 'GaussianBackground.astro'), 'utf8');

  assert.match(source, /ellipse 82% 98% at 50% 48%/);
  assert.match(source, /rgba\(11, 11, 12, 0\.86\) 12%/);
  assert.match(source, /rgba\(11, 11, 12, 0\.55\) 28%/);
  assert.match(source, /\.gs-bg__veil\s*\{[^}]*z-index:\s*2;/s);
});

test('primary navigation labels have no individual surface behind them', () => {
  const source = readFileSync(join(process.cwd(), 'src', 'components', 'Nav.astro'), 'utf8');

  assert.doesNotMatch(source, /\.nav__link::before/);
  assert.doesNotMatch(source, /\.nav__link\s*\{[^}]*background:/s);
  assert.doesNotMatch(source, /\.nav__link\s*\{[^}]*backdrop-filter:/s);
  assert.doesNotMatch(source, /\.nav__link\s*\{[^}]*box-shadow:/s);
  assert.doesNotMatch(source, /\.nav__link\s*\{[^}]*padding:/s);
  assert.doesNotMatch(source, /\.nav\[data-scrolled="true"\]/);
  assert.doesNotMatch(source, /syncNavScrollState/);
  assert.match(source, /\.nav::before\s*\{[^}]*z-index:\s*0;[^}]*linear-gradient/s);
  assert.match(source, /background:\s*linear-gradient\(to bottom,/);
  assert.match(source, /\.nav__inner\s*\{[^}]*position:\s*relative;[^}]*z-index:\s*1;/s);
  assert.match(source, /@media \(max-width: 640px\)[\s\S]*?\.nav__link\s*\{[^}]*min-height:\s*44px;[^}]*font-size:\s*11px;/s);
});

test('scroll progress resets safely after Astro page navigation', () => {
  const source = readFileSync(join(process.cwd(), 'src', 'scripts', 'scroll-progress.ts'), 'utf8');

  assert.match(source, /Math\.min\(100,\s*Math\.max\(0,/);
  assert.match(source, /document\.addEventListener\('astro:page-load'/);
});

test('Kakofoni case lazy-loads the live fxhash work and foregrounds the museum acquisition', () => {
  const schema = readFileSync(join(process.cwd(), 'src', 'content.config.ts'), 'utf8');
  const template = readFileSync(join(process.cwd(), 'src', 'pages', 'work', '[slug].astro'), 'utf8');
  const project = readFileSync(join(process.cwd(), 'src', 'content', 'projects', 'kakofoni-orquestra.md'), 'utf8');

  assert.match(schema, /interactiveEmbed:\s*z\.object/);
  assert.match(template, /data-interactive-launch/);
  assert.match(template, /document\.addEventListener\('astro:page-load'/);
  assert.match(project, /url: "\/live\/kakofoni-orquestra\/index\.html\?fxhash=/);
  assert.match(project, /Madison Museum of Art and Technology/);
  assert.match(project, /16 loops/);
  assert.match(project, /89 BPM/);
  assert.match(project, /Web Audio API/);
  assert.match(project, /FFT/);
});

test('interactive Kakofoni case shows its artwork beside the text without gallery spill', () => {
  const schema = readFileSync(join(process.cwd(), 'src', 'content.config.ts'), 'utf8');
  const template = readFileSync(join(process.cwd(), 'src', 'pages', 'work', '[slug].astro'), 'utf8');
  const project = readFileSync(join(process.cwd(), 'src', 'content', 'projects', 'kakofoni-orquestra.md'), 'utf8');

  assert.match(schema, /hideGallery:\s*z\.boolean\(\)\.optional\(\)/);
  assert.match(project, /hideGallery:\s*true/);
  assert.match(template, /entry\.id\s*===\s*'kakofoni-orquestra'\s*\|\|\s*data\.hideGallery\s*===\s*true/);
  // The artwork sits in the media column beside the text, and the metadata
  // in the facts strip beside the title (02/12/2026 layout).
  assert.match(template, /<aside class="case__media">/);
  assert.match(template, /\.case__layout\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*min\(46rem,\s*58%\)\)\s+minmax\(0,\s*1fr\)/s);
  assert.match(template, /!hideGallery\s*&&\s*galleryItems\.length/);
});

test('interactive artwork receives global iframe sizing and fills the media column', () => {
  const template = readFileSync(join(process.cwd(), 'src', 'pages', 'work', '[slug].astro'), 'utf8');

  assert.match(template, /\.case__media \.case__cover,[^{]*\{[^}]*width:\s*100%;/s);
  assert.match(template, /:global\(\.case__interactive-frame\)\s*\{[^}]*width:\s*100%;[^}]*height:\s*100%;/s);
  assert.match(template, /:global\(\.case__interactive-frame\.is-ready\)/);
});

test('case-study media keeps motion, gallery labels, and interactive focus safe', () => {
  const template = readFileSync(join(process.cwd(), 'src', 'pages', 'work', '[slug].astro'), 'utf8');
  const motionController = readFileSync(join(process.cwd(), 'src', 'scripts', 'case-media-controller.mjs'), 'utf8');

  assert.match(template, /<video src=\{media\.trailer\} controls autoplay muted loop playsinline preload="metadata"/);
  assert.match(template, /<video src=\{media\.cover\} controls autoplay muted loop playsinline preload="metadata"/);
  assert.match(template, /data-case-motion-video/);
  assert.match(template, /document\.addEventListener\('DOMContentLoaded', attachCaseMedia/);
  assert.match(template, /document\.addEventListener\('astro:page-load', attachCaseMedia/);
  assert.match(template, /import \{ createCaseMediaMotionController \} from '\.\.\/\.\.\/scripts\/case-media-controller\.mjs';/);
  assert.match(template, /createCaseMediaMotionController\(\{\s*documentRef: document,\s*motionQuery,\s*\}\)/s);
  assert.match(motionController, /const originalMotionStates = new WeakMap\(\);/);
  assert.match(motionController, /const existingState = originalMotionStates\.get\(video\);\s*if \(existingState\) return existingState;/s);
  assert.match(motionController, /autoplay: video\.autoplay,/);
  assert.match(motionController, /loop: video\.loop,/);
  assert.match(motionController, /shouldPlay: video\.autoplay,/);
  assert.match(motionController, /motionQuery\.addEventListener\('change', syncReducedMotion\)/);
  assert.match(motionController, /video\.autoplay = false;/);
  assert.match(motionController, /video\.loop = false;/);
  assert.match(motionController, /video\.pause\(\);/);
  assert.match(motionController, /video\.autoplay = state\.autoplay;/);
  assert.match(motionController, /video\.loop = state\.loop;/);
  assert.match(motionController, /if \(state\.shouldPlay && !documentRef\.hidden\) \{/);
  assert.match(motionController, /void video\.play\(\)\.catch\(\(\) => \{\}\);/);
  assert.match(template, /document\.addEventListener\('astro:before-swap', \(\) => disposeCaseMedia\(\)\)/);
  assert.doesNotMatch(template, /document\.addEventListener\('astro:before-swap', disposeCaseMedia\)/);
  assert.match(template, /alt=\{`\$\{data\.title\} \\u2014 \$\{t\('case\.visual'\)\} \$\{m\.visualIndex\}`\}/);
  assert.doesNotMatch(template, /case__gallery-item[\s\S]*?alt=""/);
  assert.match(template, /role="status" aria-live="polite" data-interactive-status/);
  assert.match(template, /if \(!event\.isTrusted \|\| button\.disabled\) return;/);
  const beforeLoad = template.slice(
    template.indexOf('const nextFrame = document.createElement'),
    template.indexOf("nextFrame.addEventListener('load'"),
  );
  const onLoad = template.slice(
    template.indexOf("nextFrame.addEventListener('load'"),
    template.indexOf("nextFrame.addEventListener('error'"),
  );
  assert.match(beforeLoad, /nextFrame\.tabIndex = -1;/);
  assert.match(beforeLoad, /nextFrame\.style\.pointerEvents = 'none';/);
  assert.doesNotMatch(beforeLoad, /nextFrame\.tabIndex = 0;/);
  assert.match(onLoad, /nextFrame\.tabIndex = 0;/);
  assert.match(onLoad, /nextFrame\.style\.pointerEvents = 'auto';/);
  assert.match(template, /nextFrame\.focus\(\);/);
  assert.match(template, /nextFrame\.sandbox\.add\('allow-scripts', 'allow-same-origin'\);/);
  assert.match(template, /nextFrame\.referrerPolicy = 'no-referrer';/);
  assert.match(template, /window\.setTimeout\(\(\) => restoreRetry\(token\), 12000\)/);
  assert.match(template, /nextFrame\.addEventListener\('error', \(\) => restoreRetry\(token\), \{ once: true \}\);/);
  assert.doesNotMatch(template, /button\.remove\(\);/);
  assert.doesNotMatch(template, /function attachInteractiveCases\(\): void/);
});

test('each homepage chapter keeps its own hero copy and reveal language', () => {
  const work = readFileSync(join(process.cwd(), 'src', 'components', 'portfolio', 'WorkChapter.astro'), 'utf8');
  const about = readFileSync(join(process.cwd(), 'src', 'components', 'portfolio', 'AboutChapter.astro'), 'utf8');
  const code = readFileSync(codeChapterSourcePath, 'utf8');

  assert.match(work, /<h2[^>]*[\s\S]*?data-work-title-reveal/);
  assert.match(work, /Sound, music,/);
  assert.match(work, /code,/);
  assert.match(work, /and moving image\./);

  assert.match(about, /<h1[^>]*data-reveal="focus"/);
  assert.match(about, /Sound direction, music production, and software/);
  assert.match(about, /and software\./);

  assert.match(code, /<h2[^>]*data-reveal="typewriter"/);
  assert.match(code, /Tools/);
  assert.match(code, /audiovisual/);
  assert.match(code, /performance\./);
});

test('title reveals are owned by the shared Astro navigation lifecycle', () => {
  const script = readFileSync(join(process.cwd(), 'src', 'scripts', 'title-reveal.ts'), 'utf8');
  const layout = readFileSync(join(process.cwd(), 'src', 'layouts', 'Layout.astro'), 'utf8');

  assert.match(script, /document\.addEventListener\('astro:page-load', init\)/);
  assert.match(script, /el\.dataset\.revealInitialized/);
  assert.match(script, /function cutReveal\(/);
  assert.match(script, /function focusReveal\(/);
  assert.match(script, /new IntersectionObserver\(/);
  assert.match(script, /if \(!entry\.isIntersecting\) return;/);
  assert.match(script, /startReveal\(entry\.target as HTMLElement\)/);
  assert.match(script, /revealObserver\?\.observe\(el\)/);
  assert.match(layout, /import '\.\.\/scripts\/title-reveal\.ts'/);
});

test('scroll fades attach to content after Astro client navigation', () => {
  const script = readFileSync(join(process.cwd(), 'src', 'scripts', 'scroll-fade.ts'), 'utf8');

  assert.match(script, /function initScrollFades\(\)/);
  assert.match(script, /document\.addEventListener\('astro:page-load', initScrollFades\)/);
  assert.match(script, /const observed = new WeakSet<Element>\(\)/);
  assert.match(script, /reducedMotion[^}]*classList\.add\('is-visible'\)/s);
});

test('preview and full canvases share the placement geometry but not the opacity gate', () => {
  const component = readFileSync(
    join(process.cwd(), 'src', 'components', 'GaussianBackground.astro'),
    'utf8',
  );

  assert.doesNotMatch(
    component,
    /\.gs-bg--live > :global\(\.gs-bg__live-canvas\)/,
    'a placement rule still gates shared geometry on the opacity class',
  );
  assert.match(component, /\.gs-bg--mounted > :global\(\.gs-bg__live-canvas\)/);
  assert.match(component, /\.gs-bg--preview > :global\(\.gs-bg__preview-canvas\) \{ opacity: 0\.92; \}/);
  assert.match(component, /\.gs-bg--live > :global\(\.gs-bg__full-canvas\) \{ opacity: 0\.92; \}/);
  assert.match(component, /\.gs-bg--live > :global\(\.gs-bg__preview-canvas\) \{ opacity: 0; \}/);

  const previewFade = component.indexOf('.gs-bg--preview > :global(.gs-bg__preview-canvas)');
  const liveFade = component.indexOf('.gs-bg--live > :global(.gs-bg__preview-canvas)');
  assert.ok(liveFade > previewFade, 'the live rule must come last to win on equal specificity');
});

test('the Gaussian mount wires previews, the cross-fade guard, and a resize re-check', () => {
  const component = readFileSync(
    join(process.cwd(), 'src', 'components', 'GaussianBackground.astro'),
    'utf8',
  );

  assert.match(component, /canvasClass: 'gs-bg__preview-canvas',\s*particleEffects: false,/s);
  assert.match(component, /canvasClass: 'gs-bg__full-canvas',\s*initialActiveSeconds,/s);
  assert.match(component, /const timeoutId = window\.setTimeout\(finish, 1200\);/);
  assert.match(component, /canvas\.addEventListener\('transitionend', finish\);/);
  assert.match(component, /window\.addEventListener\('resize', handleViewportResize, \{ passive: true \}\)/);
  assert.match(component, /controller\.setViewportSupported\(supportsGaussianWebGL\(controller\.bg\)\)/);
  assert.match(component, /void lod\.start\(\);/);
});

test('every splat entry declares a committed preview source', () => {
  const chapter = readFileSync(codeChapterSourcePath, 'utf8');
  const previews = chapter.match(/preview: '/g) ?? [];

  assert.equal(previews.length, 2, 'both scenes must declare a preview');
  assert.match(chapter, /\/work\/code\/splats\/carro\/carro\.preview\.splat/);
  assert.match(chapter, /\/work\/code\/splats\/luzoebreno\/luzoebreno\.preview\.splat/);
});

test('a renderer disposal never flags the stage shared with its sibling renderer', () => {
  const component = readFileSync(
    join(process.cwd(), 'src', 'components', 'GaussianBackground.astro'),
    'utf8',
  );
  const disposeStart = component.indexOf('"    dispose() {"');
  const disposeEnd = component.indexOf('"    getState() { return frameLoop.getState(); },"', disposeStart);
  const disposeBlock = component.slice(disposeStart, disposeEnd);

  assert.ok(disposeStart >= 0 && disposeEnd > disposeStart, 'the runtime dispose block must be locatable');
  assert.doesNotMatch(
    disposeBlock,
    /stage\.dataset\.gsDisposed = '1'/,
    'per-renderer disposal must not flag the shared stage; it would take the sibling renderer down with it',
  );
  // The mount controller still owns the kill switch, and renderFrame still obeys it.
  assert.match(component, /bg\.dataset\.gsDisposed = '1'/);
  assert.match(component, /if \(!stage\.isConnected \|\| stage\.dataset\.gsDisposed === '1'\) \{",\s*"      controller\.dispose\(\);/);
});

test('a mounted Gaussian settles its camera instead of gliding in from a cold start', () => {
  const component = readFileSync(
    join(process.cwd(), 'src', 'components', 'GaussianBackground.astro'),
    'utf8',
  );

  assert.match(component, /const seededCamera = options\.cameraState \|\| null;/);
  assert.match(component, /let cameraSettled = seededCamera !== null;/);
  assert.match(
    component,
    /const settle = \(current, target, response\) => \(motion && cameraSettled \? motion\.damp\(current, target, response, deltaSeconds\) : target\);/,
  );
  assert.match(component, /"    cameraSettled = true;",/);
  assert.match(component, /getCameraState\(\) \{/);

  // Nothing inside renderFrame may damp directly any more; a direct call would
  // bring the cold-start zoom back for that variable alone.
  const renderFrameStart = component.indexOf('"  const renderFrame =');
  const renderFrameEnd = component.indexOf('"  const frameLoop =', renderFrameStart);
  assert.ok(renderFrameStart >= 0 && renderFrameEnd > renderFrameStart);
  const renderFrame = component
    .slice(renderFrameStart, renderFrameEnd)
    .split('\n')
    .filter((line) => !line.includes('const settle ='))
    .join('\n');
  assert.doesNotMatch(
    renderFrame,
    /motion\.damp\(/,
    'camera variables must go through settle() so a fresh mount does not zoom in',
  );
});

test('Soprü case pages embed the three vertical show videos lazily, without autoplay', () => {
  const ids = ['I8gjhhnX5dw', 'Nj3ahroct6M', 'xW3KL8fANdI'];
  for (const page of ['work/sopru/index.html', 'pt-br/work/sopru/index.html']) {
    const html = readFileSync(join(distDir, page), 'utf8');
    const frames = [...html.matchAll(/<iframe[^>]*youtube-nocookie\.com\/embed\/([A-Za-z0-9_-]{11})[^>]*>/g)];
    assert.deepEqual(frames.map((m) => m[1]), ids, `${page}: videos and order`);
    for (const [tag] of frames) {
      assert.match(tag, /loading="lazy"/, `${page}: lazy iframe`);
      assert.doesNotMatch(tag, /autoplay=1/, `${page}: no autoplay`);
    }
    assert.match(html, /class="case__shorts"/, `${page}: shorts section`);
  }
});

test('youtubeShorts ids use the shared validator, which rejects anything but an eleven-character id', async () => {
  const { isYoutubeId } = await import('../src/data/youtube-id.mjs');
  const config = readFileSync(join(process.cwd(), 'src', 'content.config.ts'), 'utf8');
  assert.match(config, /id: z\.string\(\)\.regex\(YOUTUBE_ID_PATTERN,/);
  assert.equal(isYoutubeId('I8gjhhnX5dw'), true);
  for (const bad of ['short', 'javascript:x', 'I8gjhhnX5dw?autoplay=1', 'https://youtu.be/I8gjhhnX5dw', '', null]) {
    assert.equal(isYoutubeId(bad), false, String(bad));
  }
});

test('the About opening stacks into one column on a phone', () => {
  const about = readFileSync(join(process.cwd(), 'src', 'components', 'portfolio', 'AboutChapter.astro'), 'utf8');
  const phone = about.slice(about.indexOf('@media (max-width: 760px)'));
  assert.match(phone, /\.portfolio-about__hero\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/s);
});

test('every area button under Selected projects points at its own place on the home page', () => {
  for (const file of ['index.html', join('pt-br', 'index.html')]) {
    const html = readFileSync(join(process.cwd(), 'dist', file), 'utf8');
    const list = html.match(/<ul class="portfolio-work__practice"[^>]*data-area-links[^>]*>[\s\S]*?<\/ul>/)?.[0] ?? '';
    const targets = [...list.matchAll(/href="[^"#]*#([^"]+)"/g)].map((match) => match[1]);
    assert.equal(targets.length, 4, `${file}: four buttons`);
    assert.equal(new Set(targets).size, 4, `${file}: four different places`);
    for (const id of targets) assert.ok(html.includes(`id="${id}"`), `${file}: #${id} exists`);
  }
});

test('Kino Eyes films play their official trailers in both languages', () => {
  const trailers = {
    'the-invitation': 'player.vimeo.com/video/1153999283',
    'her-hands': 'player.vimeo.com/video/1075638897',
    prayer: 'player.vimeo.com/video/1126470612',
    'about-the-echoes-we-carry': 'youtube-nocookie.com/embed/uUg9cDjp8ho',
  };
  for (const [slug, player] of Object.entries(trailers)) {
    for (const prefix of ['', 'pt-br/']) {
      const page = `${prefix}work/${slug}/index.html`;
      const frames = readFileSync(join(distDir, page), 'utf8').match(/<iframe[^>]*>/g) ?? [];
      assert.equal(frames.length, 1, `${page}: one video`);
      assert.ok(frames[0].includes(player), `${page}: official trailer`);
    }
  }
});
