/** Offline GAR lookup. No coordinates or network dependency. */
export type Address = {
  id?: string
  guid?: string
  street: string
  number: string
  kind: string
  postcode?: string
  cadastre?: string
}
export type Match = 'exact' | 'alias' | 'prefix' | 'typo' | 'identifier' | 'kind'
export type Hit<T> = { row: T; match: Match }
export type Lookup<T> = { hits: Hit<T>[]; numbered: boolean; recognized: boolean }

export type AddressOptions = {
  /** City names accepted at either end of the query. Use one index per city. */
  city?: string | readonly string[]
  /** Keys must match the original street field exactly. */
  aliases?: Readonly<Record<string, readonly string[]>>
}

export const nalchik: AddressOptions = {
  city: 'Нальчик',
  aliases: {
    'ул. Темрюка Идарова': ['Идарова', 'Т. Идарова'],
    'ул. Хмельницкого': ['Б. Хмельницкого', 'Богдана Хмельницкого'],
    'ул. Арманд': ['И. Арманд', 'Инессы Арманд'],
    'ул. А.А.Кадырова': ['Кадырова', 'А. Кадырова'],
    'ул. Мальбахова': ['пр. Мальбахова'],
    'ул. Площадь Коммунаров': ['пл. Коммунаров', 'Площадь Коммунаров'],
    'ул. Ю.А.Гагарина': ['Гагарина', 'Ю. Гагарина'],
    'ул. 2 Таманской Дивизии': ['2-й Таманской Дивизии', '2-я Таманская Дивизия', '2 Таманской див.'],
  },
}

function removeCity(input: string, names: readonly string[]) {
  for (const name of names) {
    for (const prefix of ['город ', 'г ', '']) {
      const label = prefix + name
      if (input.startsWith(label + ' ')) return input.slice(label.length + 1)
      if (input.endsWith(' ' + label)) return input.slice(0, -label.length - 1)
    }
  }
  return input
}

const kinds: Record<string, string> = {
  ул: 'ул',
  улица: 'ул',
  'пр-кт': 'пр-кт',
  просп: 'пр-кт',
  проспект: 'пр-кт',
  'пр-т': 'пр-кт',
  пр: 'пр-кт',
  пер: 'пер',
  переулок: 'пер',
  'пр-д': 'пр-д',
  проезд: 'пр-д',
  площадь: 'пл',
  пл: 'пл',
  территория: 'тер',
  тер: 'тер',
  шоссе: 'ш',
  ш: 'ш',
  стр: 'стр',
}
const clean = (s: string) =>
  s
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[–—‑]/g, '-')
    .replace(/[.,;№«»"]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
const compact = (s: string) => s.replace(/[\s-]/g, '')
function streetParts(s: string) {
  const parts = clean(s)
    .replace(/^микрорайон /, 'мкр ')
    .split(' ')
  let kind = ''
  if (parts.length > 1) {
    if (Object.hasOwn(kinds, parts[0])) kind = kinds[parts.shift()!]
    else if (Object.hasOwn(kinds, parts.at(-1)!)) kind = kinds[parts.pop()!]
  }
  return { kind, key: compact(parts.join(' ')) }
}
const house = (s: string) =>
  clean(s)
    .replace(/корпус|корп/g, 'к')
    .replace(/строение/g, 'стр')
    .replace(/([0-9а-я]) *с *(?=\d)/g, '$1стр')
    .replace(/(\d) +(?=\d)/g, '$1_')
    .replace(/сооружение/g, 'соор')
    .replace(/литера|лит /g, '')
    .replace(/\s+/g, '')
    .replace(/[abcehkmoptxy]/g, (c) => 'авсенкмортху'['abcehkmoptxy'.indexOf(c)])
const objectKinds: Record<string, string> = {
  д: 'д.',
  дом: 'д.',
  домовладение: 'двлд.',
  двлд: 'двлд.',
  зд: 'зд.',
  здание: 'зд.',
  влд: 'влд.',
  владение: 'влд.',
  'г-ж': 'г-ж',
  гараж: 'г-ж',
  стр: 'стр.',
  соор: 'соор.',
}
const natural = new Intl.Collator('ru', { numeric: true, sensitivity: 'base' })

// Bounded optimal string alignment, including a swap of adjacent letters.
function distance(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return max + 1
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i),
    older = prev
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    let best = i
    for (let j = 1; j <= b.length; j++) {
      let cost = Math.min(prev[j] + 1, next[j - 1] + 1, prev[j - 1] + Number(a[i - 1] !== b[j - 1]))
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        cost = Math.min(cost, older[j - 2] + 1)
      next.push(cost)
      best = Math.min(cost, best)
    }
    if (best > max) return max + 1
    older = prev
    prev = next
  }
  return prev[b.length]
}

function push<T>(index: Map<string, T[]>, key: string, value: T) {
  const group = index.get(key)
  if (group) group.push(value)
  else index.set(key, [value])
}

/** Omit options for compatibility with Squadix Maps. Pass {} for a neutral index. */
export function createAddressIndex<T extends Address>(
  rows: readonly T[],
  options: AddressOptions = nalchik,
) {
  const { city = [], aliases = {} } = options
  const names = (typeof city === 'string' ? [city] : city)
    .map(clean).filter(Boolean).sort((a, b) => b.length - a.length)
  type Street = { name: string; list: T[]; houses: Map<string, T[]> }
  type Variant = { street: Street; kind: string; key: string; alias: boolean }
  const byStreet = new Map<string, Street>(),
    variants: Variant[] = [],
    identifiers = new Map<string, T[]>()
  for (const row of rows) {
    let street = byStreet.get(row.street)
    if (!street) {
      street = { name: row.street, list: [], houses: new Map() }
      byStreet.set(row.street, street)
      const leaf = row.street.split(', ').at(-1)!
      const add = (name: string, alias: boolean, defaultKind = '') => {
        const v = streetParts(name)
        variants.push({ street: street!, key: v.key, kind: v.kind || defaultKind, alias })
      }
      add(row.street, false)
      if (leaf !== row.street) add(leaf, false)
      if (Object.hasOwn(aliases, row.street)) {
        for (const alias of aliases[row.street]) add(alias, true, streetParts(leaf).kind)
      }
    }
    street.list.push(row)
    push(street.houses, house(row.number), row)
    const uniqueIds = new Set<string>()
    for (const id of [row.id, row.guid, row.postcode, row.cadastre])
      if (id) uniqueIds.add(id.toLowerCase())
    for (const id of uniqueIds) push(identifiers, id, row)
  }
  for (const street of byStreet.values()) street.list.sort((a, b) => natural.compare(a.number, b.number))
  const exact = new Map<string, Variant[]>()
  for (const v of variants) push(exact, v.key, v)
  function search(input: string): Lookup<T> {
    const empty = { hits: [], numbered: false, recognized: false }
    const text = input.trim().toLowerCase()
    if (!text || text.length > 180) return empty
    const byID = identifiers.get(text.replace(/^гар\s+/, ''))
    if (byID)
      return { hits: byID.map((row) => ({ row, match: 'identifier' })), numbered: false, recognized: true }
    let query = removeCity(clean(text), names)
    if (!/[а-я]/.test(query)) return empty
    const joined = query.match(/^(.+[а-я])(\d+.*)$/)
    if (joined && exact.has(streetParts(joined[1]).key)) query = joined[1] + ' ' + joined[2]
    let address = query,
      number = '',
      kind = ''
    // Only split a suffix beginning with a digit. Preserve numeric street names.
    const letter = query.match(/^(.+?) ([а-я]\d*(?: стр \d+)?)$/)
    if (letter && exact.get(streetParts(letter[1]).key)?.some((v) => v.street.houses.has(house(letter[2])))) {
      address = letter[1]
      number = house(letter[2])
    } else if (!exact.has(streetParts(query).key) || / \d+$/.test(query)) {
      const splits = [
        ...query.matchAll(
          / (?:((?:домовладение|двлд|дом|д|здание|зд|владение|влд|гараж|г-ж|стр|соор)) *)?(?=\d)/g,
        ),
      ]
      const cut =
        splits
          .slice()
          .reverse()
          .find((m) => exact.has(streetParts(query.slice(0, m.index)).key)) ||
        splits.find((m) => m[1] && m[1] !== 'стр' && m[1] !== 'соор') ||
        splits.find((m) => !Object.hasOwn(kinds, query.slice(0, m.index)))
      if (cut) {
        address = query.slice(0, cut.index).trim()
        kind = objectKinds[cut[1]] || ''
        number = house(query.slice(cut.index! + cut[0].length))
      }
    }
    const v = streetParts(address)
    if (!v.key) return empty
    const allowed = (item: Variant) => !v.kind || item.kind === v.kind
    const direct = (exact.get(v.key) || []).filter(allowed)
    const ranked = new Map<Street, { match: Match; score: number }>()
    const digits = v.key.replace(/\D/g, '')
    const limit = v.key.length >= 8 ? 2 : v.key.length >= 4 ? 1 : 0
    for (const item of direct.length ? direct : variants) {
      if (!allowed(item)) continue
      let match: Match = item.alias ? 'alias' : 'exact',
        score = +item.alias
      if (!direct.length) {
        if (item.key.startsWith(v.key)) {
          match = 'prefix'
          score = 3 + item.key.length / 100
        } else {
          if (!limit || digits !== item.key.replace(/\D/g, '')) continue
          const diff = distance(v.key, item.key, limit)
          if (diff > limit) continue
          match = 'typo'
          score = 5 + diff
        }
      }
      if (score < (ranked.get(item.street)?.score ?? Infinity)) ranked.set(item.street, { match, score })
    }
    const hits: Hit<T>[] = []
    for (const [street, result] of [...ranked].sort(
      ([a, x], [b, y]) => x.score - y.score || natural.compare(a.name, b.name),
    )) {
      const items = number ? street.houses.get(number) || [] : street.list
      const typed = kind ? items.filter((row) => row.kind === kind) : items
      // A generic «д.» often precedes a building registered as «зд.».
      if (!typed.length && kind === 'д.') {
        for (const row of items) hits.push({ row, match: 'kind' })
      } else for (const row of typed) hits.push({ row, match: result.match })
    }
    return { hits, numbered: !!number, recognized: ranked.size > 0 }
  }
  return { search, streetCount: byStreet.size }
}
