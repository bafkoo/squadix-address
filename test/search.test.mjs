import test from 'node:test'
import assert from 'node:assert/strict'
import { createAddressIndex, nalchik } from 'squadix-address'

const home = (street, number, extra = {}) => ({ street, number, kind: 'д.', ...extra })
const first = home('ул. Ленина', '2', { id: 'A1', guid: 'a1', postcode: '000000', cadastre: '00:01' })
const rows = [home('ул. Ленина', '10'), first, home('пер. Ленина', '2'), home('ул. Зелёная', '3а')]
const index = createAddressIndex(rows, { city: ['Казань', 'Казань Центр'], aliases: { 'ул. Ленина': ['Старая'] } })
const hits = q => index.search(q).hits
test('city variants and ordering by house', () => {
  for (const q of ['Казань, ул. Ленина', 'г. Казань Центр, ул Ленина', 'ул. Ленина, город Казань'])
    assert.deepEqual(hits(q).map(h => h.row.number), ['2', '10'])
  assert.equal(index.streetCount, 3)
  assert.equal(hits('Нальчик Ленина 2').length, 0)
})
test('aliases and street types', () => {
  assert.deepEqual(hits('Старая 2'), [{ row: first, match: 'alias' }])
  assert.equal(hits('переулок Ленина 2')[0].row, rows[2])
  assert.equal(hits('Ленина 2').length, 2)
})
test('ё, joined house and Latin lookalikes', () => {
  assert.equal(hits('Зеленая3A')[0].row, rows[3])
})
test('identifier collisions within a row yield one hit', () => {
  for (const q of ['ГАР a1', 'A1', '000000', '00:01'])
    assert.deepEqual(hits(q), [{ row: first, match: 'identifier' }])
})
test('prefix and transposition', () => {
  assert.equal(hits('Лен')[0].match, 'prefix')
  assert.equal(hits('Ленниа 2')[0].match, 'typo')
})
test('missing house preserves recognition without substituting houses', () => {
  assert.deepEqual(index.search('Ленина 99'), { numbered: true, recognized: true, hits: [] })
})
test('empty, invalid and oversized queries', () => {
  for (const q of ['', ' ', '.', 'Л'.repeat(181), '1234567']) assert.equal(hits(q).length, 0)
})
test('separate indexes keep equal street names apart', () => {
  const other = createAddressIndex([home('ул. Ленина', '2', { id: 'other' })], { city: 'Нижний Новгород' })
  assert.equal(other.search('г. Нижний Новгород Ленина 2').hits[0].row.id, 'other')
  assert.equal(other.search('Старая 2').hits.length, 0)
})
test('legacy defaults and neutral options', () => {
  const sample = [home('ул. Темрюка Идарова', '73')]
  for (const opts of [undefined, nalchik])
    assert.equal(createAddressIndex(sample, opts).search('Нальчик Идарова 73').hits[0].match, 'alias')
  assert.equal(createAddressIndex(sample, {}).search('Идарова 73').hits.length, 0)
})
test('corpus, structure and explicit kind fallback', () => {
  const a = createAddressIndex([home('ул. Мира', '7к2'), home('ул. Мира', '7стр3', { kind: 'зд.' })])
  assert.equal(a.search('Мира 7 корпус 2').hits[0].row.number, '7к2')
  assert.equal(a.search('Мира д. 7 с 3').hits[0].match, 'kind')
})
test('numeric suffix can be a house even with a similarly named street', () => {
  const a = createAddressIndex([home('тер. Сад', '2'), home('тер. Сад 2', '8')])
  assert.equal(a.search('тер. Сад, 2').hits[0].row.number, '2')
  assert.equal(a.search('тер. Сад 2, 8').hits[0].row.number, '8')
})
test('duplicate addresses preserve distinct rows', () => {
  const pair = [first, { ...first, id: 'B' }]
  assert.deepEqual(createAddressIndex(pair).search('Ленина 2').hits.map(h => h.row), pair)
})
