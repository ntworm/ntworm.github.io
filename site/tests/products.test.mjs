import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

import { PRODUCTS, getProducts, productFacts } from '../src/data/products.mjs';

const page = (path) => readFileSync(join(process.cwd(), 'dist', path, 'index.html'), 'utf8');
const editions = PRODUCTS.flatMap((product) => (product.editions ?? []).map((edition) => ({ id: product.id, ...edition })));

test('only editions on sale link to the store, on every built page', () => {
  const paths = ['', 'pt-br', ...['work', 'pt-br/work'].flatMap((dir) => (
    readdirSync(join(process.cwd(), 'dist', dir), { withFileTypes: true })
      .map((entry) => `${dir}/${entry.name}`)
      .filter((path) => existsSync(join(process.cwd(), 'dist', path, 'index.html')))
  ))];
  const allowed = new Set(editions.filter((edition) => edition.available).flatMap((edition) => [edition.buy, edition.trial]));
  const found = new Set(paths.flatMap((path) => [...page(path).matchAll(/href="(https:\/\/gabworm\.gumroad\.com\/[^"]*)"/g)].map((match) => match[1])));
  assert.deepEqual([...found].sort(), [...allowed].sort());
});

test('the home page and the case page show the same version and price', () => {
  for (const [locale, prefix, price] of [['en', '', 'US$19.90'], ['pt', 'pt-br/', 'US$ 19,90']]) {
    for (const product of getProducts(locale, 'sale')) {
      for (const html of [page(prefix), page(`${prefix}work/${product.id}`)]) {
        assert.ok(html.includes(price), `${product.id} ${locale}: price`);
        for (const edition of product.editions) {
          assert.ok(html.includes(edition.available ? edition.version : edition.note), `${product.id} ${edition.name} ${locale}`);
        }
      }
      assert.ok(page(`${prefix}work/${product.id}`).includes(productFacts(product.id, locale).production));
    }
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
