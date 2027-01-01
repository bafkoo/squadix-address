import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
mkdirSync('site', { recursive: true })
for (const file of ['app.js', 'data.js', 'bench.js', 'style.css'])
  copyFileSync('demo/' + file, 'site/' + file)
copyFileSync('dist/index.js', 'site/index.js')
const font = 'node_modules/@fontsource-variable/manrope/'
for (const lang of ['cyrillic', 'latin'])
  copyFileSync(font + 'files/manrope-' + lang + '-wght-normal.woff2', 'site/' + lang + '.woff2')
copyFileSync(font + 'LICENSE', 'site/manrope-license.txt')
copyFileSync('LICENSE', 'site/license.txt')
const pkg = JSON.parse(readFileSync('package.json'))
writeFileSync(
  'site/index.html',
  readFileSync('demo/index.html', 'utf8').replaceAll('{{version}}', pkg.version),
)

import city from './city.mjs'
writeFileSync('site/city.svg', city)
