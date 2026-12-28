import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

import { PRODUCTS, getProducts, productFacts } from '../src/data/products.mjs';

const page = (path) => readFileSync(join(process.cwd(), 'dist', path, 'index.html'), 'utf8');
// A product sold once for every platform keeps one trial per platform and one store link for all of them.
const editions = PRODUCTS.flatMap((product) => (product.editions ?? []).map((edition) => ({ id: product.id, ...edition, ...(product.onePurchase ? { buy: product.onePurchase.buy, ...(product.onePurchase.trial ? { trial: product.onePurchase.trial } : {}) } : {}) })));

// A product may carry no note.
const noteOf = (product) => product.note ?? '';

test('only editions on sale link to the store, on every built page', () => {
  const paths = ['', 'pt-br', ...['work', 'pt-br/work'].flatMap((dir) => (
    readdirSync(join(process.cwd(), 'dist', dir), { withFileTypes: true })
      .map((entry) => `${dir}/${entry.name}`)
      .filter((path) => existsSync(join(process.cwd(), 'dist', path, 'index.html')))
  ))];
  const allowed = new Set(editions.filter((edition) => edition.available).flatMap((edition) => [edition.buy, edition.trial]).filter((url) => typeof url === 'string' && url.startsWith('https://gabworm.gumroad.com/')));
  const found = new Set(paths.flatMap((path) => [...page(path).matchAll(/href="(https:\/\/gabworm\.gumroad\.com\/[^"]*)"/g)].map((match) => match[1])));
  assert.deepEqual([...found].sort(), [...allowed].sort());
});

test('each product shows its own versions, prices and links, on the home page and on its case page', () => {
  const slice = (html, start, end) => {
    const from = html.indexOf(start);
    assert.ok(from >= 0, `missing ${start}`);
    return html.slice(from, html.indexOf(end, from));
  };
  for (const [locale, prefix] of [['en', ''], ['pt', 'pt-br/']]) {
    for (const product of getProducts(locale, 'sale')) {
      const card = page(prefix).split('data-product="').find((part) => part.startsWith(`${product.id}"`))?.split('</article>')[0] ?? '';
      const facts = slice(page(`${prefix}work/${product.id}`), 'class="case__meta"', '</section>');
      assert.ok(facts.includes(productFacts(product.id, locale).production), `${product.id} ${locale}: facts line`);
      for (const [place, html] of [['home', card], ['case', facts]]) {
        const label = `${product.id} ${locale} ${place}`;
        assert.ok(html.includes(noteOf(product)), `${label}: note`);
        assert.ok(html.includes(`href="${product.page}"`), `${label}: product page in its language`);
        const rows = html.match(/<li class="edition[\s\S]*?<\/li>/g) ?? [];
        assert.equal(rows.length, product.editions.length, label);
        product.editions.forEach((edition, index) => {
          const stores = [...rows[index].matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
          assert.deepEqual(stores, edition.available && !product.purchase ? [edition.trial.url, edition.buy.url] : [], `${label} ${edition.name}`);
          const texts = !edition.available ? [edition.note] : product.purchase ? [edition.version] : [edition.version, edition.price];
          for (const text of texts) assert.ok(rows[index].includes(text), `${label} ${edition.name}: ${text}`);
        });
        if (product.purchase) {
          // One price and one store link for every platform, and one trial each.
          assert.equal(html.split(`href="${product.purchase.buy.url}"`).length - 1 >= 1, true, `${label}: store link`);
          assert.ok(html.includes(product.purchase.covers), `${label}: what one purchase covers`);
          assert.equal(html.split('class="purchase__buy"').length - 1, 1, `${label}: one store button`);
          for (const trial of product.purchase.trials) assert.ok(html.includes(`href="${trial.url}"`), `${label}: trial ${trial.label}`);
          const source = PRODUCTS.find(({ id }) => id === product.id);
          assert.equal(product.purchase.trials.length, source.onePurchase.trial ? 1 : product.editions.filter((edition) => edition.available).length, `${label}: one trial page, or one per platform`);
        }
      }
    }
  }
});

test('SplatDeck sits beside the Gaussian captures, with the app, its page and its repository', () => {
  for (const [locale, prefix] of [['en', ''], ['pt', 'pt-br/']]) {
    const [app] = getProducts(locale, 'splats');
    const html = page(prefix);
    const start = html.indexOf('data-product="splatdeck"');
    assert.ok(start > html.indexOf('class="splats-card"') && start < html.indexOf('class="gh-card"'), `${locale}: place`);
    const card = html.slice(start, html.indexOf('</article>', start));
    for (const url of [app.app, app.page, app.repo]) {
      assert.ok(card.includes(`href="${url}"`), `${locale}: ${url}`);
      assert.ok(page(`${prefix}work/splatdeck`).includes(`href="${url}"`), `${locale} case: ${url}`);
    }
    for (const text of [app.desc, app.status, app.license]) assert.ok(card.includes(text), `${locale}: ${text}`);
  }
});

test('every product has its screenshot and both languages', () => {
  for (const locale of ['en', 'pt']) {
    for (const product of getProducts(locale)) {
      assert.ok(existsSync(join(process.cwd(), 'public', product.shot)), product.shot);
      for (const key of ['name', 'kind', 'desc']) assert.equal(typeof product[key], 'string', `${product.id} ${key}`);
    }
  }
});

test('no image in a project folder weighs more than 4 MB, and card thumbnails stay under 600 KB', () => {
  const root = join(process.cwd(), 'public', 'work');
  for (const slug of readdirSync(root, { withFileTypes: true }).filter((entry) => entry.isDirectory() && !['code', 'kakofoni-orquestra'].includes(entry.name))) {
    for (const [dir, limit] of [['', 4e6], ['thumb', 6e5]]) {
      const folder = join(root, slug.name, dir);
      if (!existsSync(folder)) continue;
      for (const file of readdirSync(folder).filter((name) => /\.(jpe?g|png|webp|avif)$/.test(name))) {
        assert.ok(statSync(join(folder, file)).size <= limit, `${slug.name}/${dir}/${file}`);
      }
    }
  }
});
