export const options = { city: 'Казань', aliases: { 'ул. Ленина': ['Ульянова'] } }
export const rows = [
  'ул. Ленина',
  'пр-кт Ленина',
  'пер. Ленина',
  'ул. Садовая',
  'ул. Зелёная',
  'ул. Мира',
  'ул. Пушкина',
  'ул. Кирова',
  'ул. Гагарина',
  'ул. Лесная',
  'ул. Весенняя',
  'ул. Центральная',
].flatMap((street, i) =>
  Array.from({ length: 50 }, (_, j) => ({
    street,
    number: j === 49 ? '7к2' : String(((j + 11) % 49) + 1),
    kind: 'д.',
    id: String(1001 + i * 50 + j),
  })),
)
export const samples = {
  JavaScript: `import { createAddressIndex } from 'squadix-address'

const rows = [
  { street: 'ул. Ленина', number: '12', kind: 'д.' }
]
const index = createAddressIndex(rows, {
  city: 'Казань'
})

// Поиск с опечаткой
const result = index.search('Ленниа 12')
console.log(result.hits[0]?.row)`,
  TypeScript: `import { createAddressIndex, type Address }
  from 'squadix-address'

type Shop = Address & { name: string }
const rows: Shop[] = [{
  name: 'Демо',
  street: 'ул. Садовая',
  number: '7к2',
  kind: 'д.'
}]

const index = createAddressIndex(rows, {})
const { hits } = index.search('Садовая 7 корпус 2')
console.log(hits[0]?.row.name)`,
  'Варианты названия': `import { createAddressIndex } from 'squadix-address'

const rows = [
  { street: 'ул. Ленина', number: '12', kind: 'д.' }
]
const index = createAddressIndex(rows, {
  aliases: { 'ул. Ленина': ['Ульянова'] }
})

console.log(index.search('Ульянова 12').hits)`,
}
