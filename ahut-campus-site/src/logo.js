export function drawLogo(canvas) {
  const c = canvas.getContext('2d'),
    ink = '#153450',
    gold = '#ffcf2f'
  c.lineCap = c.lineJoin = 'round'
  function shape(pts, color, stroke, w) {
    c.beginPath()
    pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y))
    c.closePath()
    c.fillStyle = color
    c.fill()
    if (stroke) {
      c.lineWidth = w
      c.strokeStyle = stroke
      c.stroke()
    }
  }
  function star(x, y, r, rot = 0) {
    let pts = Array.from({ length: 10 }, (_, i) => {
      let a = 0.6283 * i + rot
      return [x + Math.sin(a) * r * (i % 2 ? 0.49 : 1), y - Math.cos(a) * r * (i % 2 ? 0.49 : 1)]
    })
    shape(pts, gold, ink, 8)
  }
  c.beginPath()
  c.moveTo(870, 165)
  c.bezierCurveTo(1110, -2, 1190, 157, 1083, 119)
  c.bezierCurveTo(966, 76, 1245, 18, 1383, 105)
  c.setLineDash([20, 25])
  c.lineWidth = 11
  c.strokeStyle = '#fff'
  c.stroke()
  c.setLineDash([])
  c.save()
  c.translate(1410, 88)
  c.rotate(-0.26)
  shape(
    [
      [-75, -52],
      [150, -29],
      [-5, 66],
      [-17, 11],
    ],
    '#fff',
    ink,
    9,
  )
  shape(
    [
      [-17, 11],
      [150, -29],
      [-5, 66],
    ],
    '#9ee6ff',
    ink,
    7,
  )
  shape(
    [
      [-17, 11],
      [150, -29],
      [23, 32],
      [-5, 66],
    ],
    '#61aeed',
    ink,
    6,
  )
  c.restore()
  const title = '重返安工大'
  for (let k = 0; k < 4; k++) {
    for (let i = 0; i < title.length; i++) {
      c.save()
      c.translate(218 + i * 309, 316 + 12 * Math.pow(i - 2, 2) + (k === 0 ? 26 : 0))
      c.rotate([-0.097, -0.031, 0.041, 0.032, 0.1][i])
      c.transform(1, 0, -0.095, 1, 0, 0)
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = '800 296px "PingFang SC","Microsoft YaHei",sans-serif'
      const g = c.createLinearGradient(0, -117, 0, 124)
      g.addColorStop(0, i < 2 ? '#ffffff' : '#ffed76')
      g.addColorStop(0.6, i < 2 ? '#fffefa' : '#ffd02b')
      g.addColorStop(1, i < 2 ? '#d8f3ff' : '#ffb51b')
      c.strokeStyle = [ink, ink, '#fffef5', g][k]
      c.lineWidth = [59, 59, i < 2 ? 5 : 16, 4][k]
      c.strokeText(title[i], 0, 0)
      if (k === 3) {
        c.fillStyle = g
        c.fillText(title[i], 0, 0)
      }
      c.restore()
    }
  }
  shape(
    [
      [379, 500],
      [525, 516],
      [521, 610],
      [373, 634],
      [417, 560],
    ],
    '#e8653b',
    ink,
    15,
  )
  shape(
    [
      [1321, 500],
      [1175, 516],
      [1179, 610],
      [1327, 634],
      [1283, 560],
    ],
    '#e8653b',
    ink,
    15,
  )
  c.fillStyle = ink
  c.beginPath()
  c.roundRect(479, 473, 742, 159, 35)
  c.fill()
  c.fillStyle = '#fffdf1'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = '1000 78px "PingFang SC","Microsoft YaHei",sans-serif'
  c.strokeStyle = c.fillStyle
  c.lineWidth = 4
  c.fillText('军 训 第 一 天', 850, 558)
  c.strokeText('军 训 第 一 天', 850, 558)
  star(555, 553, 42, -0.18)
  star(1145, 553, 42, 0.18)
  star(142, 122, 61, -0.27)
}
