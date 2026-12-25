import { test } from 'node:test'
import assert from 'node:assert/strict'
import { collection } from '../collection.ts'
import { inquiry, portfolioFeed, readCatalog } from '../lib/catalog.ts'

const portfolio = 'https://domains.fun/p/' + 'aA1_'.repeat(6)
const privateLink = 'https://seller.example/request'
const a = { name: 'name.test', description: 'A short name', askingUSD: null }
const b = { name: 'sun.test', description: '', askingUSD: 795 }
const local = [{ ...a, url: privateLink }]
const feed = items => async () => Response.json({ version: 1, items })

test('the sample needs no account and has no external offer actions', async () => {
  const catalog = await readCatalog(undefined, collection, () => assert.fail('unexpected request'))
  assert.equal(catalog.mode, 'sample')
  assert.equal(catalog.items.length, 6)
  assert(catalog.items.every(item => item.name.endsWith('.example') && item.url === null))
  assert.match(inquiry(catalog.items[0]), /what price/)
  assert.match(inquiry(catalog.items[1]), /\$1,250 USD/)
})

test('a local collection uses the exact configured HTTPS destinations without a network call', async () => {
  const result = await readCatalog('', local, () => assert.fail('unexpected request'))
  assert.deepEqual(result, { mode: 'local', items: local })
  assert.deepEqual(await readCatalog(undefined, []), { mode: 'empty' })
})

test('configuration mistakes do not publish a partial portfolio', async () => {
  for (const bad of [
    { name: 'without-a-suffix' }, { name: 'UPPERCASE.test' }, { name: 'too long.test' },
    { name: 'label.'.repeat(50) + 'com' }, { name: '-name.test' },
    { askingUSD: 0 }, { askingUSD: '99' }, { askingUSD: 1.1 }, { askingUSD: 100000001 },
    { description: 99 }, { description: 'x'.repeat(241) },
    { url: 'http://seller.example' }, { url: null }, { url: 'mailto:hello@example.org' },
    { url: 'https://contact@seller.example' },
  ]) assert.deepEqual(await readCatalog(undefined, [{ ...local[0], ...bad }]), { mode: 'invalid' })
  assert.equal((await readCatalog('', [...local, ...local])).mode, 'invalid')
  assert.equal((await readCatalog('', [...collection, ...local])).mode, 'invalid')
  const many = Array.from({ length: 51 }, (_, i) => ({ ...local[0], name: 'item' + i + '.test' }))
  assert.equal((await readCatalog('', many.slice(1))).items.length, 50)
  assert.equal((await readCatalog('', many)).mode, 'invalid')
})

test('only a complete portfolio link configures a feed', async () => {
  assert.equal(portfolioFeed(' ' + portfolio + '/ '), portfolio + '/listings.json')
  for (const url of [
    'https://domains.fun', portfolio + '?q=1', portfolio + '#heading',
    portfolio.replace('https:', 'http:'), portfolio.replace('domains.fun', 'another.example'),
    portfolio.slice(0, -1), portfolio + 'w',
  ]) {
    assert.equal(portfolioFeed(url), null)
    assert.deepEqual(await readCatalog(url, collection, () => assert.fail('unexpected request')), { mode: 'invalid' })
  }
})

test('fresh requests preserve order and ignore unrelated fields and supplied links', async () => {
  let requests = 0
  const get = async (url, init) => {
    assert.equal(url, portfolio + '/listings.json')
    assert.equal(init.cache, 'no-store')
    assert.equal(init.credentials, 'omit')
    assert.equal(init.redirect, 'error')
    assert.deepEqual(init.headers, { Accept: 'application/json' })
    requests++
    return feed(requests === 1 ? [{ ...a, url: privateLink, extra: 'omit' }, b] : [b])()
  }
  const priced = { ...b, url: 'https://domains.fun/d/sun.test?via=storefront' }
  assert.deepEqual(await readCatalog(portfolio, local, get), {
    mode: 'live',
    items: [{ ...a, url: 'https://domains.fun/d/name.test?via=storefront&intent=price' }, priced],
  })
  assert.deepEqual(await readCatalog(portfolio, local, get), { mode: 'live', items: [priced] })
  assert.equal(requests, 2)
})

test('a withdrawn page, errors and timeouts never resurrect an old list', async () => {
  const gone = async () => new Response(null, { status: 404 })
  assert.deepEqual(await readCatalog(portfolio, collection, gone), { mode: 'empty' })
  for (const get of [
    async () => { throw Error('network') },
    async () => new Response(null, { status: 429 }),
    async () => new Response(null, { status: 503 }),
    async () => new Response('invalid'),
    async () => Response.json({ version: 2, items: [a] }),
    feed([a, a]), feed([a, { ...b, askingUSD: false }]), feed(null),
  ]) assert.deepEqual(await readCatalog(portfolio, collection, get), { mode: 'unavailable' })
})
