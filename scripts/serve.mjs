import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
const mime = {
  html: 'text/html',
  css: 'text/css',
  js: 'text/javascript',
  woff2: 'font/woff2',
  svg: 'image/svg+xml',
  txt: 'text/plain',
}
createServer(async (req, res) => {
  const name = req.url.split('?')[0].slice(1) || 'index.html'
  const type = mime[name.split('.').pop()]
  try {
    if (!/^[\w-]+\.[a-z0-9]+$/.test(name) || !type) throw Error()
    const file = await readFile('site/' + name)
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' })
    res.end(file)
  } catch {
    res.writeHead(404).end()
  }
}).listen(4187, '127.0.0.1', () => console.log('http://127.0.0.1:4187/'))
