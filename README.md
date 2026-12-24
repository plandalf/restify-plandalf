# Plandalf for Restify

Setup guide with screenshots: https://plandalf.com/docs/frameworks/restify

Place a Buy button, inline Checkout or Deadline timer on an HTML page. Sellers need a [Plandalf account](https://plandalf.com). Free for your first $2k in sales.

[Source](https://github.com/plandalf/restify-plandalf) · MIT · Tested with Restify 12.1.0 on Node 22.16.0 and 24.15.0.

## Start a Node app

```sh
mkdir school
cd school
npm init -y
npm install restify@12 https://github.com/plandalf/restify-plandalf/releases/download/v1.0.0/restify-plandalf-1.0.0.tgz
```

Create `index.js`. Replace YOUR-ORG and course with your shop and Checkout slug.

```js
const restify = require('restify')
const { plandalf, check } = require('restify-plandalf')
const server = restify.createServer()
const shop = check('index.js', {
  host: 'YOUR-ORG.plandalf.dev', mode: 'test',
  elements: { buy: { link: 'course', label: 'Buy now' } }
})
server.use(plandalf(shop))
server.get('/', async (req, res) => {
  const p = req.plandalf
  res.header('Content-Type', 'text/html; charset=utf-8')
  res.sendRaw('<html><body>' + p.buy(shop.elements.buy) + p.script() + '</body></html>')
})
server.listen(8080)
```

Run `node index.js` and open http://localhost:8080. Settings and configured elements are checked at startup. Register the middleware before your routes. In a callback handler call next() after sending the response.

## Options

Call `p.inline({ link: 'course' })` or `p.timer({ timer: 'spring', frame: 'inline' })` before the final `p.script()`. Escape visitor text separately with the exported escape function. sendRaw bypasses content formatters.

The browser loads https://HOST/js/plandalf-sdk.js asynchronously once on pages with an element. Setting everywhere to true also loads it on plain pages. There is no server request to Plandalf and no API key. The default host is admin.plandalf.dev. Use your shop’s own subdomain of plandalf.dev for Deadline timers. [Content security policy](https://plandalf.com/docs/help/troubleshooting#csp).

Mode defaults to Live. For Test, add your site’s address in Plandalf under Settings > Advanced > Test domains and connect a Stripe test account. Without both the checkout is live even when you choose Test.

Use a Checkout link or its final slug for link. Use a Timer slug for timer. For a Buy button set label (Button text), frame (modal, slideout, bottom or fullscreen), size (standard, compact, wide or fullscreen), align (left, center or right), optional timer and css (CSS class). The starter style is used until you enter your own class. For a Deadline timer choose frame inline, bar or banner. Omit mode to use the site default, or choose live or test for a Checkout.

To remove, delete helper calls, imports, shop and plugin registration, run `npm uninstall restify-plandalf`, restart and clear cached HTML.
