import test from 'node:test'
import assert from 'node:assert/strict'
import { createAddressIndex } from 'squadix-address'
import { rows, options } from '../demo/data.js'

test('demo examples exercise the advertised match types', () => {
  const index = createAddressIndex(rows, options)
  assert.equal(new Set(rows.map((r) => r.id)).size, rows.length)
  for (const [q, count, match] of [
    ['Ленина 12', 3, 'exact'],
    ['Ленниа 12', 3, 'typo'],
    ['Садовая 7к2', 1, 'exact'],
    ['Зелёная', 50, 'exact'],
    ['ГАР 1001', 1, 'identifier'],
    ['Ульянова 12', 1, 'alias'],
  ]) {
    const { hits } = index.search(q)
    assert.equal(hits.length, count, q)
    assert.ok(
      hits.every((hit) => hit.match === match),
      q,
    )
  }
})
