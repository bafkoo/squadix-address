import { createAddressIndex } from './index.js'
import { rows, options, samples } from './data.js'
const $ = (s) => document.querySelector(s)
const icons = {
  search: 'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',
  clear: 'M6 6l12 12M6 18 18 6',
  copy: 'M9 9h12v12H9zM15 5V3H3v12h2',
  code: 'M7 6l-6 6 6 6M17 6l6 6-6 6M14 3l-4 18',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
  done: 'M4 12l5 5L20 6',
}
const icon = (key) =>
  `<svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[key]}"/></svg>`
for (const el of document.querySelectorAll('[data-icon]')) el.innerHTML = icon(el.dataset.icon)
const pages = {
  search: [
    'Поиск адресов',
    'Проверьте, как библиотека распознаёт адреса, исправляет опечатки и находит дома без интернета.',
  ],
  integration: [
    'Интеграция',
    'Подключите Squadix Address к своему приложению и ищите по собственным данным.',
  ],
  speed: ['Производительность', 'Измерьте скорость построения индекса и поиска на своём устройстве.'],
}
function route() {
  const id = Object.hasOwn(pages, location.hash.slice(1)) ? location.hash.slice(1) : 'search'
  for (const s of document.querySelectorAll('section')) s.hidden = s.id !== id
  for (const a of document.querySelectorAll('nav a'))
    a.setAttribute('aria-current', a.hash === '#' + id ? 'page' : 'false')
  $('h1').textContent = pages[id][0]
  $('#intro').textContent = pages[id][1]
  document.title = pages[id][0] + ' · Squadix Address'
  window.scrollTo(0, 0)
}
window.onhashchange = route
route()
function highlight(el, str) {
  el.replaceChildren()
  const tokens = str.split(
    /("[^"]*"(?=\s*:)|"[^"]*"|'[^']*'|\/\/[^\n]*|\b(?:true|false|const|import|from|type)\b)/g,
  )
  for (const [i, token] of tokens.entries()) {
    const span = document.createElement('span')
    span.textContent = token
    span.className = tokens[i + 1]?.startsWith(':')
      ? 'key'
      : token.startsWith('//')
        ? 'comment'
        : /^["']/.test(token)
          ? 'string'
          : /^[a-z]+$/.test(token)
            ? 'keyword'
            : ''
    el.append(span)
  }
  el.scrollTop = 0
}
const index = createAddressIndex(rows, options)
const q = $('#q')
$('#count').textContent = 'Демо · ' + rows.length + ' адресов'
const labels = {
  identifier: 'Идентификатор',
  exact: 'Точное',
  prefix: 'Префикс',
  alias: 'Синоним',
  typo: 'Опечатка',
  kind: 'Тип дома',
}
let result, limit
function render() {
  const list = $('#hits')
  list.replaceChildren()
  for (const { row, match } of result.hits.slice(0, limit)) {
    const item = document.createElement('div')
    item.className = 'hit'
    item.innerHTML =
      icon('pin') +
      '<div>' +
      row.street +
      ', ' +
      row.kind +
      ' ' +
      row.number +
      '<small>Казань</small></div><b class="' +
      match +
      '">' +
      labels[match] +
      '</b>'
    list.append(item)
  }
  if (!result.hits.length)
    list.textContent = !q.value.trim()
      ? 'Введите улицу или идентификатор.'
      : result.recognized
        ? 'Улица найдена, но такого дома нет в демобазе.'
        : 'Совпадений нет. Попробуйте пример выше.'
  $('#more').hidden = limit >= result.hits.length
}
function search() {
  const text = q.value
  const t = performance.now()
  result = index.search(text)
  const ms = performance.now() - t
  $('#elapsed').innerHTML =
    icon('clock') + (ms < 0.01 ? '&lt; 0,01' : ms.toLocaleString('ru', { maximumFractionDigits: 2 })) + ' мс'
  $('#summary').textContent = 'Результаты · ' + result.hits.length
  $('#clear').hidden = !text
  limit = 5
  render()
  highlight($('#json'), JSON.stringify(result, null, 2))
}
q.oninput = search
$('#clear').onclick = () => {
  q.value = ''
  search()
  q.focus()
}
$('#more').onclick = () => {
  limit += 10
  render()
}
for (const chip of document.querySelectorAll('.chips button'))
  chip.onclick = () => {
    q.value = chip.textContent
    search()
    q.focus()
  }
search()
for (const [name, code] of Object.entries(samples)) {
  const btn = document.createElement('button')
  btn.textContent = name
  btn.onclick = () => {
    for (const b of $('#examples').children) b.setAttribute('aria-pressed', String(b === btn))
    $('#lang').textContent = name
    highlight($('#sample'), code)
  }
  $('#examples').append(btn)
}
$('#examples button').click()
for (const btn of document.querySelectorAll('.copy'))
  btn.onclick = async () => {
    const el = document.getElementById(btn.dataset.target)
    try {
      await navigator.clipboard.writeText(el.textContent)
      btn.innerHTML = icon('done')
    } catch {
      window.getSelection().selectAllChildren(el)
      btn.textContent = 'Ctrl+C'
    }
    setTimeout(() => (btn.innerHTML = icon('copy')), 1800)
  }
const run = $('#run'),
  size = $('#size')
size.onchange = () => {
  $('#metrics').replaceChildren()
  $('#status').textContent = 'Запустите тест для нового размера базы.'
}
run.onclick = () => {
  const worker = new Worker(new URL('./bench.js', import.meta.url), { type: 'module' })
  run.disabled = size.disabled = true
  $('#metrics').replaceChildren()
  $('#status').textContent = 'Измеряем скорость…'
  const finish = (text) => {
    worker.terminate()
    run.disabled = size.disabled = false
    $('#status').textContent = text
  }
  worker.onerror = () => finish('Не удалось выполнить тест. Повторите в современном браузере.')
  worker.onmessage = ({ data }) => {
    finish('Готово · 1 000 запросов по ' + Number(size.value).toLocaleString('ru') + ' адресам')
    for (const [key, title] of [
      ['build', 'Построение индекса'],
      ['median', 'Поиск · медиана'],
      ['p95', 'Поиск · P95'],
    ]) {
      const cell = document.createElement('div')
      cell.innerHTML =
        title +
        '<strong>' +
        (data[key] < 0.001 ? '&lt; 0,001' : data[key].toLocaleString('ru', { maximumFractionDigits: 3 })) +
        ' мс</strong>'
      $('#metrics').append(cell)
    }
  }
  worker.postMessage(Number(size.value))
}
