// THE LANGUAGES AN ELEMENT IS BUILT WITH (core step 1030). Run: node lib/web4-items/element-languages.test.mjs — a scratch folder.
// The negative: the same element without `"languages": "own"` in its passport takes CONFIG's set, as every other one does.
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { elementLanguages } from './element-languages.mjs'

const root = mkdtempSync(join(tmpdir(), 'languages-')), dir = join(root, 'el')
const put = (p, v) => { mkdirSync(dirname(join(root, p)), { recursive: true }); writeFileSync(join(root, p), JSON.stringify(v)) }
const passport = (v) => put('el/OWN-SERVICE-PROPS/OWN-SERVICE-PROPS.json', v)
try {
  put('el/APP-CONFIG/app-config.json', { languages: { supported: ['en'], default: 'en', indexed: ['en'] } })
  put('data/services/mail/project-settings.json', { patches: { app: { languages: { supported: ['en', 'ru'], default: 'ru', indexed: ['ru'] } } } })
  passport({ id: 'mail', languages: 'own' })
  assert.deepEqual(elementLanguages(dir, 'mail', root), { supported: ['en'], default: 'en', indexed: ['en'], from: 'own' })
  passport({ id: 'mail' })
  assert.deepEqual(elementLanguages(dir, 'mail', root), { supported: ['en', 'ru'], default: 'ru', indexed: ['ru'], from: 'config' })
  // the word without a set of its own changes nothing: an element is never left without languages
  put('el/APP-CONFIG/app-config.json', {}); passport({ id: 'mail', languages: 'own' })
  assert.equal(elementLanguages(dir, 'mail', root).from, 'config')
  console.log('===ELEMENT_LANGUAGES_OK===')
} finally { rmSync(root, { recursive: true, force: true }) }
