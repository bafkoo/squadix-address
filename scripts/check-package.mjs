import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const dir = mkdtempSync(join(tmpdir(), 'squadix-address-'))
const node = (args, cwd = dir) => execFileSync(process.execPath, args, { cwd, encoding: 'utf8' })
const npm = (...args) => node([process.env.npm_execpath, ...args], process.cwd())
try {
  const report = JSON.parse(npm('pack', '--ignore-scripts', '--json', '--pack-destination', dir))
  const [pkg] = Object.values(report)
  const files = pkg.files.map(f => f.path).sort()
  assert.deepEqual(files, [
    'CHANGELOG.md', 'LICENSE', 'README.md', 'README.ru.md',
    'dist/index.d.ts', 'dist/index.js', 'package.json',
  ])
  writeFileSync(join(dir, 'package.json'), '{"private":true,"type":"module"}')
  node([process.env.npm_execpath, 'install', '--offline', '--ignore-scripts',
    '--no-audit', '--no-fund', './' + pkg.filename])
  const example = readFileSync('examples/search.mjs', 'utf8')
  writeFileSync(join(dir, 'example.mjs'), example)
  assert.match(node(['example.mjs']), /demo-1/)
  writeFileSync(join(dir, 'types.ts'), `
    import { createAddressIndex, type Address } from 'squadix-address'
    const rows = [{ street: 'ул. Мира', number: '1', kind: 'д.', price: 42 }] satisfies (Address & {price:number})[]
    const price: number = createAddressIndex(rows, {}).search('Мира 1').hits[0].row.price
  `)
  node([resolve('node_modules/typescript/bin/tsc'), '--strict', '--module', 'NodeNext',
    '--target', 'ES2022', '--noEmit', 'types.ts'])
  console.log(pkg.filename, files.length, 'files, offline install, ESM and types OK')
} finally {
  rmSync(dir, { recursive: true, force: true })
}
