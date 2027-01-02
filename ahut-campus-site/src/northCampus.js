import { group, box, sign, batch } from './art.js'

// Positions fitted to the local dorm outlines. Neither small building has a
// verified name or height. Keep their roofs lower than the accommodation.
export const dormAnnexes = [
  [
    '',
    1,
    [
      [351, -358],
      [351, -331],
      [363, -331],
      [363, -358],
      [351, -358],
    ],
    [],
  ],
  [
    '',
    1,
    [
      [425, -120],
      [425, -113],
      [444, -113],
      [444, -120],
      [425, -120],
    ],
    [],
  ],
]
export const dormPaths = [
  // The west and north perimeter of J, the spur behind J1 and the fork by J2.
  [
    [-55, -380],
    [-178, -380],
    [-189, -371],
    [-190, -341],
    [-189, -253],
    [-188, -219],
  ],
  [
    [-189, -253],
    [-111, -251],
  ],
  [
    [-56, -290],
    [-77, -290],
    [-90, -292],
    [-101, -291],
  ],
  [
    [-77, -290],
    [-60, -269],
  ],
  // Curved path along the east ends of G1–G3, west of Fengxiang Road.
  [
    [87, -215],
    [90, -225],
    [96, -234],
    [101, -252],
    [103, -263],
    [108, -267],
    [111, -285],
    [113, -299],
    [118, -308],
    [117, -325],
    [125, -336],
  ],
  // L courtyard and the last metres between the buildings and the street.
  [
    [165, -380],
    [190, -380],
    [227, -380],
  ],
  [
    [125, -442],
    [148, -442],
  ],
  // Recess in front of the ninth canteen and short E/F connector.
  [
    [226, -239],
    [267, -239],
    [271, -244],
    [267, -249],
    [252, -249],
    [252, -239],
  ],
  [
    [281, -171],
    [309, -171],
  ],
  // N and M share a winding service lane. Keep the western dorm doors clear.
  [
    [422, -237],
    [422, -225],
    [410, -221],
    [391, -217],
    [387, -209],
    [388, -162],
    [393, -133],
    [402, -127],
    [411, -126],
    [489, -134],
  ],
  [
    [393, -133],
    [403, -119],
    [416, -119],
    [411, -101],
    [409, -91],
    [413, -79],
    [421, -76],
    [422, -83],
    [415, -87],
    [409, -91],
  ],
].map((p) => ['', 'footway', p, false])

// Interrupted at the north-south road so the existing road remains a dry crossing.
export const northWater = [
  [
    [15, -505],
    [10, -424],
    [7, -391],
    [1, -362],
    [-9, -331],
    [-22, -301],
    [-37, -278],
    [-57, -258],
    [-58, -237],
    [-32, -258],
    [-13, -284],
    [2, -315],
    [13, -350],
    [22, -388],
    [27, -429],
    [33, -505],
  ],
  [
    [-70, -247],
    [-94, -230],
    [-125, -216],
    [-150, -209],
    [-175, -206],
    [-201, -205],
    [-201, -189],
    [-175, -190],
    [-147, -193],
    [-120, -200],
    [-88, -214],
    [-70, -225],
  ],
  // Continue along the north side of the graduate courtyards, stopping at the road.
  [
    [-224, -207],
    [-265, -209],
    [-312, -211],
    [-370, -211],
    [-425, -208],
    [-469, -192],
    [-511, -166],
    [-545, -142],
    [-531, -129],
    [-488, -154],
    [-453, -173],
    [-413, -185],
    [-368, -189],
    [-318, -189],
    [-265, -188],
    [-224, -188],
  ],
]
export function northDetails(s, plants, open) {
  const o = group(s)
  // On the far side of the boundary the street runs above the water surface.
  const bridge = group(o, 17, 0, -426 - (75 * 54) / 157)
  bridge.rotation.y = Math.atan2(54, 157)
  box(bridge, 0x797976, 0, 0.09, 0, 40, 0.32, 21)
  box(bridge, 0xe6c27f, 0, 0.26, 0, 40, 0.02, 0.38)
  for (const side of [-1, 1]) {
    box(bridge, 0xbfbcb2, 0, 0.47, side * 9.83, 40, 0.51, 1.34)
    box(bridge, 0x949698, 0, 1.17, side * 9.83, 40, 0.11, 0.15)
    for (let x = -20; x <= 20; x += 2)
      box(bridge, 0xa9a9a6, x, 0.96, side * 9.83, 0.16, 0.53, 0.16)
  }
  for (let i = 0; i < 20; i++) {
    const x = 53 + i * 8
    plants.tree(x, -501 + Math.abs(x - 136) * (x < 99 ? 0.26 : 0.099), 1.11 + Math.sin(i) * 0.26)
  }
  // Frame the north end of Fengxiang Road. Only the entrance position is mapped.
  for (const d of [-1, 1]) {
    const pier = group(o, 124.6 + d * 6.4, 0, -460.3)
    box(pier, 0x7c5342, 0, 1.37, 0, 1.28, 2.74, 1.28)
    box(pier, 0xbab5a9, 0, 0.26, 0, 1.4, 0.52, 1.4)
    box(pier, 0xd4caba, 0, 2.8, 0, 1.49, 0.18, 1.49)
    box(pier, 0x474f4f, 0, 2.98, 0, 0.43, 0.2, 0.43)
    box(pier, 0xffefcd, 0, 3.19, 0, 0.39, 0.32, 0.39)
    box(pier, 0x474f4f, 0, 3.38, 0, 0.51, 0.08, 0.51)
    sign(pier, '北 门', 0, 1.88, 0.65, 0.88, 0.44, '#454c4e', '#e4cf9b')
    for (let j = 0; j < 4; j++) {
      const x = 124.6 + d * (10.3 + j * 6.6)
      const z = -460.3 + (d < 0 ? j * 0.81 : Math.max(0, j - 1) * 0.7)
      plants.hedge(x, z, 6.6, d < 0 ? 0.12 : -0.085, 0.92)
    }
  }
  // Pickup cabinets just inside the northern edge, east of the gate.
  const locker = group(o, 144, 0, -445)
  box(locker, 0x414342, 0, 1.14, 0, 6.48, 2.28, 0.71)
  box(locker, 0xeab82d, 0, 2.41, 0.14, 6.77, 0.16, 1.27)
  sign(locker, '美团外卖柜', 0, 2.11, 0.37, 2.14, 0.33, '#ffcd35', '#242321')
  for (let i = -6; i <= 6; i++) {
    const x = i * 0.492
    if (i === 0) {
      box(locker, 0x222c33, 0, 1.32, 0.372, 0.44, 0.71, 0.042)
      box(locker, 0x78aebb, 0, 1.39, 0.4, 0.346, 0.45, 0.024)
      continue
    }
    for (let j = 0; j < 5; j++) {
      const y = 0.29 + j * 0.36
      box(locker, j === 4 ? 0xffc737 : 0xe4e1d2, x, y, 0.365, 0.477, 0.345, 0.048)
      box(locker, 0x3e4241, x + 0.171, y, 0.395, 0.06, 0.026, 0.013)
    }
  }
  // Low railings at the road crossing between G and J.
  for (const [x, z] of [
    [-69, -236],
    [-58, -248],
  ]) {
    for (const y of [0.45, 1.05]) box(o, 0xbfb9ac, x, y, z, 0.09, 0.09, 22)
    for (let j = -10; j <= 10; j += 2) box(o, 0x938e84, x, 0.55, z + j, 0.14, 1.1, 0.14)
  }
  batch(o)
  // Extend the tree line along the water without interrupting the gate.
  for (const bank of northWater) {
    for (let j = 0; j < bank.length - 1; j++) {
      const [x, z] = bank[j],
        [u, v] = bank[j + 1]
      const len = Math.hypot(u - x, v - z)
      for (let a = 4; a < len; a += 8.6) {
        const tx = x + ((u - x) * a - (v - z) * 4.4) / len,
          tz = z + ((v - z) * a + (u - x) * 4.4) / len
        if (tz < -420 || !open(tx, tz) || plants.trunks.some(([b, c]) => Math.hypot(b - tx, c - tz) < 5))
          continue
        plants.tree(tx, tz, 0.93 + 0.18 * Math.sin(a))
      }
    }
  }
  // Staggered tree rows; avoid trunks in front of doors or on new walkways.
  for (const [x, z, n, dx, dz] of [
    [-177, -334, 8, 7, 0.15],
    [-175, -291, 8, 7, 0.18],
    [-169, -242, 7, 7, 0],
    [-18, -362, 8, -2.6, 8],
    [26, -374, 6, -2.1, 7.6],
    [-170, -181, 10, 8, -1.88],
    [307, -132, 8, 8, 0],
    [426, -177, 6, 7, 0.1],
    [430, -78, 6, 7, 0],
    [145, -425, 9, 8, 0],
    [298, -374, 6, 8, 0],
    [14, -252, 5, 7, 0],
  ]) {
    for (let i = 0; i < n; i++) {
      const a = x + i * dx,
        b = z + i * dz + Math.sin(i * 4.6) * 0.64
      if (!open(a, b) || plants.trunks.some(([u, v]) => Math.hypot(a - u, b - v) < 4.6)) continue
      plants.tree(a, b, 0.94 + 0.17 * Math.cos(i * 3.7))
      if (dz === 0 && i % 4 !== 3) plants.hedge(a, b + 1.9, 6.9, 0, 0.62)
    }
  }
}
