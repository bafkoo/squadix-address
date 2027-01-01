// Isometric streets and a marker, generated deterministically for the demo.
let blocks = '',
  seed = 41
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
for (let n = -5; n <= 5; n++)
  for (let a = -5; a <= 5; a++) {
    const b = n - a,
      x = 342 + (a - b) * 73,
      y = 151 + n * 37
    if (x < -100 || x > 800 || (!n && !a)) continue
    blocks +=
      '<path fill="#d9e8ff" stroke="#fff" stroke-width="2" d="M' +
      x +
      ' ' +
      (y - 31) +
      'l61 31-61 31-61-31Z"/>'
    for (const j of [-1, 1]) {
      const X = x + 26 * j,
        h = Math.round(10 + random() * 49)
      if (random() < 0.27) {
        blocks +=
          '<g transform="translate(' +
          X +
          ' ' +
          y +
          ')"><ellipse rx="15" ry="7" fill="#b9dded"/><rect x="-2" y="-19" width="4" height="19" fill="#75afbf"/><ellipse cy="-19" rx="10" ry="15" fill="#77d7cd"/><ellipse cy="-23" cx="-3" rx="6" ry="10" fill="#abefe0"/></g>'
        continue
      }
      blocks +=
        '<g transform="translate(' +
        X +
        ' ' +
        (y - h) +
        ')"><path fill="#bad3ff" d="M-21 0l21 11v' +
        h +
        'l-21-11Z"/><path fill="#8fb5f4" d="M21 0L0 11v' +
        h +
        'l21-11Z"/><path fill="white" d="M-21 0L0-11 21 0 0 11Z"/>'
      for (let w = 6; w < h - 3; w += 8)
        blocks +=
          '<path stroke="#709fea" stroke-width="3" stroke-dasharray="3 3" d="M3 ' +
          (w + 9) +
          'l16-8M-18 ' +
          (w + 2) +
          'l16 8"/>'
      blocks += '</g>'
    }
  }
export default `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 690 270"><defs><linearGradient id="p" x2=".8" y2="1"><stop stop-color="#489aff"/><stop offset="1" stop-color="#1238ed"/></linearGradient></defs>
<rect width="690" height="270" fill="#f3f9ff"/>${blocks}
<path d="M-10 262L122 195 196 233 342 159" fill="none" stroke="#326cff" stroke-dasharray="7 6" stroke-width="4"/>
<g transform="translate(342 154)"><ellipse rx="57" ry="28" fill="#2561ff" opacity=".17"/><ellipse rx="34" ry="16" stroke="#487fff" stroke-width="2" fill="#fff"/><ellipse rx="15" ry="7" fill="#316aff"/><path fill="#1742cc" d="M0 0C-8-4-48-50-48-77A48 48 0 0 1 48-77Q48-49 5-2Z"/><path fill="url(#p)" d="M-5-2C-12-9-53-52-53-79a48 48 0 1 1 96 0Q43-49-5-2Z"/><circle cx="-5" cy="-79" r="20" fill="white"/></g></svg>`
