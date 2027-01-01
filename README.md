# Squadix Address

[Live demo](https://bafkoo.github.io/squadix-address/) · [Browser benchmark](https://bafkoo.github.io/squadix-address/#speed)

[Русский](README.ru.md) · [Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md)

Search Russian street addresses in your own records, offline. The TypeScript index
handles abbreviations, house numbers, street aliases and small spelling mistakes.
It keeps your original objects and custom fields. Zero runtime dependencies.

## Try it

From a checkout with Node.js 22 or 24, run `npm ci` and `npm run example`.
Registry installation (once available): `npm install squadix-address@0.1.0`.
Alternatively, download [the release archive](https://github.com/bafkoo/squadix-address/releases/download/v0.1.0/squadix-address-0.1.0.tgz)
and run `npm install ./squadix-address-0.1.0.tgz`. ESM, ES2022.

```js
import { createAddressIndex } from 'squadix-address'

const index = createAddressIndex([
  { street: 'ул. Зелёная', number: '12а', kind: 'д.', id: 'demo-1' },
  { street: 'ул. Зелёная', number: '14', kind: 'д.', id: 'demo-2' }
], { city: 'Казань' })

console.log(index.search('г. Казань, Зеленая 12A').hits)
```

The first hit is the original demo-1 row with match `exact`.

## API

`createAddressIndex(rows, options)` returns `{ streetCount, search }`.
Build once per city and rebuild after changing a row. The library does not supply
address records, infer a city, geocode or verify that an address exists in real life.

| Input | Meaning |
| --- | --- |
| street, number, kind | Required strings. Include the street type and use a house kind such as `д.` or `зд.` |
| id, guid, postcode, cadastre | Optional strings for case-insensitive lookup. A GAR ID can be prefixed with `ГАР ` |
| options.city | City name or array of equivalent names stripped from the start or end of queries |
| options.aliases | Record mapping exact street field values to arrays of alternative names |

Pass `{}` for a neutral index. Omitting options selects the exported `nalchik`
preset for Squadix Maps compatibility. City labels are a parsing aid. Partition
mixed-city data yourself before indexing.

`search(text)` returns `{ hits, numbered, recognized }`. Each hit has `row` and
`match`. Identifiers are checked first. Exact street names and aliases take
priority over prefixes and typos. A generic house marker may fall back to another
building kind. Match values are `identifier`, `exact`, `alias`, `prefix`,
`typo` and `kind`. A recognized street with a missing house returns
`recognized: true`, `numbered: true` and an empty array. Ambiguous matches
are preserved. Ask users to select a result before using it for delivery.

Queries longer than 180 trimmed characters return no hits. Street search expects
Cyrillic. Fuzzy searches scan street variants. Test latency on your own data.
The MIT license covers the code. Check redistribution rights for your data separately.

## Interactive demo
After npm ci, run `npm run demo` and open http://127.0.0.1:4187/. To serve a static build run `npm run demo:build` and host the contents of `site/` over HTTP(S). The demo uses synthetic data and runs benchmarks in a browser worker.
