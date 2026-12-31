import * as T from 'three'
export const zones = [
  'Head',
  'Shorts',
  'Neck',
  'Chest',
  'Waist',
  'Hips',
  'UpperArm_L',
  'UpperArm_R',
  'Forearm_L',
  'Forearm_R',
  'Hand_L',
  'Hand_R',
  'Thigh_L',
  'Thigh_R',
  'Shin_L',
  'Shin_R',
  'Foot_L',
  'Foot_R',
]
export const labels = [
  '头部',
  '内搭短裤',
  '颈部',
  '胸背',
  '腰腹',
  '胯部',
  '左上臂',
  '右上臂',
  '左前臂',
  '右前臂',
  '左手',
  '右手',
  '左大腿',
  '右大腿',
  '左小腿',
  '右小腿',
  '左脚',
  '右脚',
]
export const slots = [
  '帽子',
  '头模',
  '发型',
  '颈饰',
  '上衣',
  '下装',
  '腰带',
  '鞋靴',
  '手套',
  '护腕',
  '肩甲',
  '披风',
  '背包',
  '主手',
  '副手',
  '其他',
  '前发',
  '后发',
]
export const anchors = [
  [0, 0.966, -0.018],
  [0, 0.84, -0.025],
  [0, 0.964, -0.015],
  [0, 0.824, -0.026],
  [0, 0.696, -0.009],
  [0, 0.433, -0.012],
  [0, 0.582, 0],
  [0, 0.154, 0],
  [0, 0.482, 0],
  [0, 0.544, 0],
  [0, 0.788, -0.02],
  [0, 0.74, -0.085],
  [0, 0.695, -0.1],
  [-0.142, 0.46, 0.007],
  [0.142, 0.46, 0.007],
  [0, 0.5, 0],
  [0, 0.94, 0.035],
  [0, 0.91, -0.045],
]
export const nameOf = (z) => (z === 'Head' || z === 'Shorts' ? z : 'Body_' + z)
// Waist, shoulders and head on the revised female mesh sit 42 mm lower.
const drop = 0.042
export const femaleAnchors = anchors.map(([x, y, z], slot) => {
  const offset = { 5: 0.0342, 6: 0.009, 7: 0.0084, 8: 0.01, 9: 0.012, 13: 0, 14: 0, 15: 0.021 }
  return [x, y - (offset[slot] ?? drop), z]
})
export function kit(base, female = false) {
  const list = []
  let g
  function start(id, name, slot, hide = []) {
    g = new T.Group()
    g.name = id
    list.push({ id, name, slot, hide, g, sample: true })
  }
  function put(geo, col, x = 0, y = 0, z = 0, parent = g) {
    const m = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({ color: col, roughness: 0.78, metalness: 0.03, side: T.DoubleSide }),
    )
    m.position.set(x, y, z)
    parent.add(m)
    return m
  }
  const ring = (x, z, rows, col, ratio = 1, parent = g) => {
    let mesh = put(
      new T.LatheGeometry(
        rows.map(([y, r]) => new T.Vector2(r, y)),
        36,
      ),
      col,
      x,
      0,
      z,
      parent,
    )
    mesh.scale.z = ratio
    return mesh
  }
  const box = (x, y, z, w, h, d, col, parent) => put(new T.BoxGeometry(w, h, d), col, x, y, z, parent)
  const ball = (x, y, z, w, h, d, col, parent) => {
    let m = put(new T.SphereGeometry(1, 20, 12), col, x, y, z, parent)
    m.scale.set(w, h, d)
    return m
  }
  const rust = 0xb54024,
    amber = 0xe9ac48,
    hide = 0x683620,
    leather = 0x934d2a,
    gold = 0xe6b45d,
    green = 0x236961,
    cream = 0xffdfac,
    ink = 0x24384d
  function cloth(zs, col, rad, cy = 0, ys = 1) {
    for (const n of zs) {
      base.getObjectByName(nameOf(zones[n])).traverse((o) => {
        if (!o.isMesh) return
        const geo = o.geometry.clone(),
          attr = geo.attributes.position
        const upper = n < 10 && !(female && n === 5)
        for (let j = 0; j < attr.count; j++) {
          const x = attr.getX(j),
            // The shirt is built in the original shoulder frame, the trousers directly on the new legs.
            y = attr.getY(j) + (female && upper ? drop : 0),
            z = attr.getZ(j)
          const arm = T.MathUtils.smoothstep(Math.abs(x), 0.078, 0.101)
          const cx =
            upper
              ? Math.sign(x) * arm * (0.082 + (0.79 - y) * 0.205)
              : Math.sign(x) * T.MathUtils.smoothstep((female ? 0.515 - drop : 0.515) - y, 0, 0.075) * (female ? 0.05 : 0.05 + (0.46 - y) * 0.035)
          const cz = upper ? -0.008 - arm * 0.014 : -0.015
          const r = upper ? 1.11 + 0.16 * arm : 1.09
          const y2 = upper ? y + (y - 0.697) * 0.034 - 0.011 * arm : y
          attr.setXYZ(j, cx + (x - cx) * r, y2, cz + (z - cz) * r)
        }
        geo.computeBoundingSphere()
        put(geo, col)
      })
    }
  }
  start('field', '麦穗旅帽', 0)
  ring(
    0,
    -0.018,
    [
      [0.954, 0.052],
      [0.946, 0.103],
      [0.951, 0.117],
      [0.957, 0.12],
      [0.956, 0.101],
      [0.961, 0.078],
      [0.998, 0.071],
      [1.009, 0.062],
      [1.013, 0.044],
      [1.013, 0],
    ],
    0xdda14c,
    0.94,
  )
  ring(
    0,
    -0.018,
    [
      [0.953, 0.1195],
      [0.956, 0.121],
      [0.958, 0.119],
      [0.957, 0.114],
    ],
    0x965226,
    0.94,
  )
  ring(
    0,
    -0.018,
    [
      [0.96, 0.08],
      [0.978, 0.077],
      [0.98, 0.074],
    ],
    rust,
    0.95,
  )
  for (let i = 0; i < 3; i++) {
    let f = ball(
      0.063 + i * 0.007,
      0.997 - i * 0.005,
      0.018,
      0.009,
      0.043 - i * 0.005,
      0.004,
      [green, 0x409b84, 0xf3c96b][i],
    )
    f.rotation.z = -0.28 - 0.16 * i
  }
  ball(0.055, 0.969, 0.035, 0.008, 0.008, 0.006, gold)
  start('scarf', '赤陶领巾', 3)
  ring(
    0,
    -0.024,
    [
      [0.788, 0.056],
      [0.797, 0.064],
      [0.806, 0.064],
      [0.817, 0.055],
      [0.829, 0.047],
      [0.834, 0.036],
      [0.828, 0.023],
    ],
    rust,
    0.87,
  )
  ring(
    0,
    -0.024,
    [
      [0.799, 0.064],
      [0.803, 0.066],
      [0.812, 0.061],
    ],
    0xd54b29,
    0.88,
  )
  const flap = box(0.011, 0.783, 0.039, 0.034, 0.052, 0.008, rust)
  flap.rotation.z = 0.27
  flap.rotation.x = -0.43
  ball(0, 0.8, 0.033, 0.015, 0.014, 0.012, 0xe25a31)
  start('linen', '亚麻短衫', 4, [3, 4, 6, 7])
  cloth([3, 4], cream, 1.094, 0.686, 1.075)
  cloth([6, 7], cream, 1.19, 0.725, 1.045)
  for (let s of [-1, 1]) {
    let cup = new T.Group()
    cup.position.set(s * (female ? 0.119 : 0.117), female ? 0.66 : 0.636, -0.026)
    cup.rotation.z = s * 0.245
    g.add(cup)
    ring(
      0,
      0,
      [
        [-0.016, 0.024],
        [-0.013, 0.035],
        [0.011, 0.035],
        [0.014, 0.029],
      ],
      0xb57639,
      0.97,
      cup,
    )
    const strap = box(s * 0.051, female ? 0.709 : 0.695, female ? 0.049 : 0.052, 0.015, female ? 0.159 : 0.173, 0.008, hide)
    strap.rotation.z = -s * 0.075
    strap.rotation.x = female ? 0.14 : 0.035
    box(s * 0.051, 0.685, female ? 0.051 : 0.057, 0.018, 0.011, 0.006, gold)
    const shoulder = ball(s * 0.057, 0.78, -0.01, 0.009, 0.032, 0.065, hide)
    shoulder.rotation.x = -0.12
  }
  for (let i = 0; i < 3; i++) ball(0, 0.73 - i * 0.028, female ? [0.067, 0.053, 0.041][i] : 0.058, 0.004, 0.004, 0.003, hide)
  start('pants', '靛蓝长裤', 5, [1, 5, 12, 13, 14, 15])
  cloth([5], ink, 1.095, 0.52, 1.13)
  cloth([12, 13, 14, 15], ink, 1.047, 0.31, 1.028)
  start('satchel', '旅人腰包', 6)
  ring(
    0,
    -0.005,
    [
      [0.563, 0.078],
      [0.563, 0.088],
      [0.6, 0.083],
      [0.601, 0.068],
    ],
    hide,
    0.74,
  )
  for (let y of [0.569, 0.596])
    ring(
      0,
      -0.005,
      [
        [y, 0.089 - (y - 0.569) * 0.16],
        [y + 0.002, 0.089 - (y - 0.569) * 0.16],
      ],
      leather,
      0.75,
    )
  box(0, 0.583, 0.062, 0.043, 0.032, 0.008, gold)
  box(0, 0.583, 0.067, 0.029, 0.02, 0.005, hide)
  box(-0.064, 0.556, 0.042, 0.048, 0.058, 0.033, leather).rotation.z = -0.1
  box(-0.064, 0.571, 0.059, 0.05, 0.026, 0.006, hide).rotation.z = -0.1
  ball(-0.064, 0.565, 0.064, 0.005, 0.005, 0.003, gold)
  start('boots', '栗色长靴', 7, [16, 17])
  for (let s of [-1, 1]) {
    let q = new T.Group()
    q.position.set(s * 0.063, 0, -0.022)
    g.add(q)
    ring(
      0,
      0,
      [
        [0.027, 0.037],
        [0.065, 0.032],
        [0.124, 0.044],
        [0.206, 0.051],
        [0.244, 0.049],
        [0.25, 0.039],
      ],
      leather,
      1.14,
      q,
    )
    ring(
      0,
      0,
      [
        [0.215, 0.052],
        [0.219, 0.054],
        [0.253, 0.054],
        [0.254, 0.038],
      ],
      hide,
      1.14,
      q,
    )
    ring(
      0,
      0,
      [
        [0.243, 0.055],
        [0.247, 0.055],
      ],
      0xc48948,
      1.14,
      q,
    )
    ball(0, 0.032, 0.028, 0.045, 0.032, 0.079, leather, q)
    ball(0, 0.013, 0.028, 0.046, 0.014, 0.08, 0x44261e, q)
    ring(
      0,
      0,
      [
        [0.062, 0.035],
        [0.075, 0.035],
      ],
      hide,
      1.08,
      q,
    )
    box(0, 0.07, 0.039, 0.016, 0.013, 0.005, gold, q)
  }
  start('hair', '栗棕短发', 2)
  const dark = 0x342225,
    mid = 0x482f2a
  ball(0, 0.933, -0.031, 0.062, 0.061, 0.055, dark)
  ball(0, 0.955, -0.014, 0.061, 0.051, 0.067, mid)
  function lock(a, b, r, color) {
    const first = new T.Vector3(...a),
      last = new T.Vector3(...b),
      dir = last.clone().sub(first)
    const m = put(new T.ConeGeometry(r, dir.length(), 8), color)
    m.position.lerpVectors(first, last, 0.5)
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize())
  }
  for (let j = 0; j < 11; j++) {
    const a = (j / 10) * 2.5 - 1.25,
      co = Math.cos(a),
      si = Math.sin(a)
    lock(
      [0.055 * si, 0.963, -0.014 + 0.051 * co],
      [0.07 * si - 0.011, 0.916 + 0.014 * co + 0.007 * Math.cos(j * 4), -0.012 + 0.069 * co],
      0.013,
      [mid, dark, 0x53372c][j % 3],
    )
  }
  for (let sign of [-1, 1]) {
    lock([sign * 0.05, 0.948, 0.01], [sign * 0.053, 0.882, 0.021], 0.016, dark)
    for (let j = 0; j < 5; j++)
      lock(
        [sign * (0.057 - j * 0.009), 0.932, -0.033 - j * 0.011],
        [sign * (0.068 - j * 0.01), 0.865 + 0.013 * Math.cos(j * 5), -0.037 - j * 0.012],
        0.019,
        j % 2 ? mid : dark,
      )
  }
  start('sword', '青铜短剑', 13)
  let q = new T.Group()
  q.position.set(-0.141, 0.462, 0.006)
  q.rotation.z = -0.42
  q.rotation.x = -0.15
  g.add(q)
  box(0, 0, 0, 0.016, 0.125, 0.019, hide, q)
  ball(0, 0.064, 0, 0.017, 0.017, 0.015, gold, q)
  box(0, -0.06, 0, 0.102, 0.016, 0.023, gold, q)
  ball(0, -0.06, 0.012, 0.012, 0.012, 0.008, green, q)
  const blade = new T.BufferGeometry(),
    ps = []
  for (let s of [-1, 1])
    for (let side of [-1, 1]) {
      const a = [0, -0.066, 0.009 * s],
        b = [side * 0.025, -0.066, 0],
        c = [side * 0.02, -0.322, 0],
        d = [0, -0.382, 0],
        e = [0, -0.322, 0.006 * s]
      ps.push(...a, ...b, ...c, ...a, ...c, ...e, ...e, ...c, ...d)
    }
  blade.setAttribute('position', new T.Float32BufferAttribute(ps, 3))
  blade.computeVertexNormals()
  put(blade, 0xb3ccdc, 0, 0, 0, q)
  start('shield', '风车圆盾', 14)
  q = new T.Group()
  q.position.set(0.165, 0.477, 0.047)
  q.rotation.y = 0.6
  g.add(q)
  box(0, 0, -0.041, 0.015, 0.094, 0.017, leather, q)
  for (let y of [-0.044, 0.044]) box(0, y, -0.023, 0.018, 0.015, 0.05, hide, q)
  for (let [radius, z, col] of [
    [0.123, 0, hide],
    [0.118, 0.01, gold],
    [0.107, 0.017, green],
  ]) {
    let disc = put(new T.CylinderGeometry(radius, radius, 0.015, 36), col, 0, 0, z, q)
    disc.rotation.x = Math.PI / 2
  }
  for (let i = 0; i < 4; i++) {
    let a = (i * Math.PI) / 2 + 0.65
    box(0.056 * Math.sin(a), 0.056 * Math.cos(a), 0.028, 0.019, 0.072, 0.004, cream, q).rotation.z = -a
  }
  ball(0, 0, 0.03, 0.028, 0.028, 0.014, gold, q)
  for (let i = 0; i < 12; i++) {
    let a = (i * Math.PI) / 6
    ball(0.113 * Math.sin(a), 0.113 * Math.cos(a), 0.021, 0.005, 0.005, 0.005, 0xd29142, q)
  }
  if (female) {
    const gear = (id) => list.find((it) => it.id === id).g
    gear('hair').position.y += 0.006
    gear('field').position.y += 0.006
    gear('scarf').position.y += 0.013
    gear('satchel').position.y += 0.033
    gear('satchel').scale.x = 0.95
    for (const id of ['field', 'scarf', 'linen', 'satchel', 'hair']) gear(id).position.y -= drop
    for (const part of gear('satchel').children) {
      if (part.geometry.type !== 'LatheGeometry') continue
      const attr = part.geometry.attributes.position
      for (let j = 0; j < attr.count; ++j) {
        const z = attr.getZ(j)
        if (z < 0) attr.setZ(j, z * 1.23)
      }
      part.geometry.computeVertexNormals()
    }
    for (const shoe of gear('boots').children) {
      shoe.position.x *= 0.82
      for (const part of shoe.children) {
        if (part.geometry.type !== 'LatheGeometry') continue
        const attr = part.geometry.attributes.position
        for (let j = 0; j < attr.count; ++j) {
          const y = attr.getY(j)
          if (y > 0.08) attr.setY(j, 0.08 + (y - 0.08) * 0.886)
        }
        part.geometry.computeVertexNormals()
      }
    }
  }
  return list
}
