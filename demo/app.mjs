import restify from 'restify'
import { plandalf, escape } from 'restify-plandalf'
import { edit, state, csp } from './editor.mjs'

const server = restify.createServer()
server.use(restify.plugins.bodyParser({ mapParams: false }))
server.use(plandalf(state.shop))
function send (res, status, html) {
  res.header('Cache-Control', 'no-store')
  res.header('Content-Type', 'text/html; charset=utf-8')
  res.sendRaw(status, html)
}
function editor (req, res, next) {
  const [status, html] = edit(req.params.slug, req.headers.authorization, req.headers.origin,
    req.method === 'POST' ? (req.body ?? {}) : undefined)
  if (status === 401) res.header('WWW-Authenticate', 'Basic realm="Aperture School"')
  send(res, status, html)
  return next()
}
for (const path of ['/editor', '/editor/:slug']) {
  server.get(path, editor)
  server.post(path, editor)
}
server.get('/:slug', async (req, res) => {
  if (!Object.hasOwn(state.pages, req.params.slug)) return send(res, 404, 'Page not found')
  const item = state.pages[req.params.slug]
  const p = req.plandalf
  res.header('Content-Security-Policy', csp())
  send(res, 200, '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Aperture School</title><style>body{font:16px system-ui;margin:3em auto;max-width:48em;padding:1em}</style></head><body><h1>' +
      escape(item.title) + '</h1><p>Photography course · $249</p>' +
      p.buy(item.buy) + p.inline(item.inline) + p.timer(item.timer) +
      escape(item.comment ?? '') + p.script() + '</body></html>')
})
server.listen(19331, '127.0.0.1')
