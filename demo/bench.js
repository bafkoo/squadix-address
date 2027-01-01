import { createAddressIndex } from './index.js'
self.onmessage = ({ data: size }) => {
  const rows = Array.from({ length: size }, (_, i) => ({
    street: 'ул. Тестовая ' + (1 + Math.floor(i / 100)),
    number: String((i % 100) + 1),
    kind: 'д.',
    id: String(i),
  }))
  const start = performance.now()
  const index = createAddressIndex(rows, {})
  const build = performance.now() - start
  const queries = Array.from({ length: 1100 }, (_, i) => {
    const row = rows[(i * 137) % size]
    return [
      row.street + ' д. ' + row.number,
      row.street.replace('Тестовая', 'Тестовя') + ' д. ' + row.number,
      'Тестов',
      row.id,
    ][i % 4]
  })
  let found = 0
  for (const q of queries.slice(0, 100)) {
    if (!index.search(q).hits.length) throw Error('Empty benchmark result')
  }
  const times = []
  for (let i = 100; i < 1100; i += 20) {
    const t = performance.now()
    for (let k = i; k < i + 20; k++) found += index.search(queries[k]).hits.length
    times.push((performance.now() - t) / 20)
  }
  times.sort((a, b) => a - b)
  postMessage({ build, median: (times[24] + times[25]) / 2, p95: times[47], found })
}
