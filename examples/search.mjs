import { createAddressIndex } from 'squadix-address'

const index = createAddressIndex([
  { street: 'ул. Зелёная', number: '12а', kind: 'д.', id: 'demo-1' },
  { street: 'ул. Зелёная', number: '14', kind: 'д.', id: 'demo-2' }
], { city: 'Казань' })

console.log(index.search('г. Казань, Зеленая 12A').hits)
