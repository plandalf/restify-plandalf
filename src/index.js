'use strict'
const { settings, checkElement } = require('./options.js')

function check (file, config) {
  try {
    settings(config)
  } catch (e) {
    throw Error(file + ': ' + e.message)
  }
  for (const [kind, input] of Object.entries(config?.elements ?? {})) { checkElement(file, kind, input) }
  return config
}

exports.check = check
exports.note = require('./options.js').note
exports.timerHelp = require('./options.js').timerHelp
exports.names = require('./options.js').names
exports.descriptions = require('./options.js').descriptions
exports.modes = require('./options.js').modes
exports.controls = require('./options.js').controls
exports.settings = require('./options.js').settings
exports.read = require('./options.js').read
exports.validate = require('./options.js').validate
exports.checkElement = require('./options.js').checkElement
exports.policy = require('./options.js').policy
exports.escape = require('./render.js').escape
const { page } = require('./render.js')

exports.plandalf = function plandalf (shop = {}) {
  check('Restify settings', shop)
  return function attachPlandalf (req, res, next) {
    const draw = page(shop)
    req.plandalf = {
      buy: data => draw('buy', data),
      inline: data => draw('inline', data),
      timer: data => draw('timer', data),
      script: nonce => draw('script', null, nonce)
    }
    return next()
  }
}
