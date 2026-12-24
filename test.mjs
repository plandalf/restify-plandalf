import assert from 'node:assert/strict'
import test from 'node:test'
import { check } from './src/index.js'
import { settings, policy, checkElement } from './src/options.js'
import { readFileSync } from 'node:fs'
const expected = JSON.parse(readFileSync(new URL('./policy.json', import.meta.url)))
import { render, page } from './src/render.js'
test('configuration', () => {
  for (const host of [
    'a.plandalf.dev/',
    'plandalf.dev',
    '-a.plandalf.dev',
    'x"',
    'evil.com',
  ]) { assert.throws(() => settings({ host })) }
  assert.equal(settings(null).host, 'admin.plandalf.dev')
  const list = policy({ host: 'shop.plandalf.dev' })
  for (const [key, value] of Object.entries(expected)) { assert.deepEqual(list[key], value) }
  for (const link of [
    undefined,
    'bad link',
    'https://x/',
    '"><img>',
    '../',
    'https://x/../a',
  ]) {
    assert.throws(
      () => check('shop.ts', { elements: { inline: { link } } }),
      /shop.ts: .*Checkout link/
    )
  }
  assert.throws(() => checkElement('x', 'timer', { timer: '"' }))
  assert.throws(() => checkElement('x', 'buy', { link: 'ok' }), /Button text/)
})
test('markup and request isolation', () => {
  const d = {
    link: ' &nbsp;https://x/a/checkout/?q=1 ',
    label: '<img>',
    css: '" onclick="',
    timer: 'spring',
    align: 'center',
  }
  const html = render('buy', d, { mode: 'test' })
  for (const s of [
    '&lt;img&gt;',
    '&quot;',
    'apply-promo="spring"',
    'present="checkout"',
    'mode="test"',
    'text-align:center',
  ]) { assert.ok(html.includes(s)) }
  assert.doesNotMatch(html, /background|<img>| onclick="/)
  for (const key of ['timer', 'frame', 'size', 'mode', 'align']) { assert.throws(() => render('buy', { ...d, [key]: '"' })) }
  const p = page(null)
  assert.equal(p('script'), '')
  assert.match(p('inline', { link: 'ok' }), /mount="ok"/)
  assert.match(p('timer', { timer: 'ok', frame: 'bar' }), /frame="bar"/)
  assert.match(p('script', null, '"'), /async nonce="&quot;"/)
  assert.equal(p('script'), '')
  assert.equal(page({})('script'), '')
  assert.match(page({ everywhere: true })('script'), /admin.plandalf.dev/)
})
import restify from 'restify'
import { plandalf } from './src/index.js'
test('concurrent async and next handlers', async () => {
  assert.throws(() => plandalf({ mode: 'bad' }))
  const server = restify.createServer()
  server.use(plandalf({ mode: 'test' }))
  async function serve (req, res) {
    const p = req.plandalf
    const button = req.params.id === 'yes' ? p.buy({ link: 'ok', label: '<img>' }) : ''
    await new Promise(resolve => setImmediate(resolve))
    res.header('Content-Type', 'text/html; charset=utf-8')
    res.sendRaw('<html><body>' + button + p.script() + p.script() + '</body></html>')
  }
  server.get('/async/:id', serve)
  server.get('/legacy/:id', function legacy (req, res, next) {
    serve(req, res).then(() => next(), next)
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  try {
    for (const route of ['async', 'legacy']) {
      const results = await Promise.all(['yes', 'no'].map(async id => {
        const res = await fetch(server.url + '/' + route + '/' + id)
        assert.match(res.headers.get('content-type'), /^text\/html/)
        return res.text()
      }))
      assert.match(results[0], /<button.*mode="test".*>&lt;img&gt;<\/button>/)
      assert.equal(results[0].split('<script').length, 2)
      assert.doesNotMatch(results[1], /script|button/)
    }
  } finally { server.close() }
})
