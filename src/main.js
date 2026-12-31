import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { TransformControls } from 'three/examples/jsm/controls/TransformControls.js'
import {
  createElement,
  FolderOpen,
  Save,
  Download,
  Plus,
  Search,
  Upload,
  UserRound,
  Scan,
  Grid3x3,
  RotateCw,
  Camera,
  Mouse,
  RotateCcw,
  X,
  Check,
  Eye,
  EyeOff,
  Trash2,
  Box,
  Move,
  Scale3d,
  ChevronRight,
} from 'lucide'
import { kit, zones, labels, slots, anchors, femaleAnchors, nameOf } from './gear.js'
const icons = {
  FolderOpen,
  Save,
  Download,
  Plus,
  Search,
  Upload,
  UserRound,
  Scan,
  Grid3x3,
  RotateCw,
  Camera,
  Mouse,
  RotateCcw,
  X,
  Check,
  Eye,
  EyeOff,
  Trash2,
  Box,
  Move,
  Scale3d,
  ChevronRight,
}
const $ = (id) => document.getElementById(id),
  all = (q) => [...document.querySelectorAll(q)],
  icon = (n) => createElement(icons[n]).outerHTML
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';')
const decorate = (txt) => txt.replace(/@([A-Z]\w*)/g, (_, s) => icon(s))
for (let e of all('button,.search,.person,.hint')) e.innerHTML = decorate(e.innerHTML)
let timer
function toast(msg) {
  $('toast').textContent = msg
  $('toast').className = 'active'
  clearTimeout(timer)
  timer = setTimeout(() => ($('toast').className = ''), 3600)
}
function modal(t, s) {
  $('title').textContent = t
  $('dialogContent').innerHTML = s
  $('pop').showModal()
}
$('close').onclick = () => $('pop').close()
function download(data, name, type = 'application/octet-stream') {
  const a = document.createElement('a')
  a.download = name
  a.href = URL.createObjectURL(new Blob([data], { type }))
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}
const scene = new T.Scene(),
  root = new T.Group(),
  surface = $('surface')
const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.001, 60)
const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
surface.append(renderer.domElement)
root.name = 'Adventurer'
scene.add(root)
const orbit = new OrbitControls(cam, renderer.domElement)
orbit.minZoom = 0.3
orbit.maxZoom = 9
orbit.autoRotateSpeed = 1.5
const gizmo = new TransformControls(cam, renderer.domElement)
gizmo.setSize(0.66)
scene.add(gizmo)
function lighting(s) {
  s.add(new T.HemisphereLight(0xfffaff, 0xd2dce9, 1.85))
  for (const [x, y, z, p, c] of [
    [-3, 5, 4, 1.7, 0xfff4e4],
    [4, 2, -3, 1.42, 0xf5fcff],
  ]) {
    let light = new T.DirectionalLight(c, p)
    light.position.set(x, y, z)
    s.add(light)
  }
}
lighting(scene)
const grid = new T.GridHelper(3.8, 38, 0x8fa4a7, 0xa5b4b9)
grid.position.y = -0.004
grid.material.transparent = true
grid.material.opacity = 0.285
scene.add(grid)
const floor = new T.Mesh(
  new T.CircleGeometry(0.33, 96),
  new T.MeshBasicMaterial({ color: 0xe6eeef, transparent: true, opacity: 0.8 }),
)
floor.rotation.x = -Math.PI / 2
floor.position.y = -0.002
scene.add(floor)
const border = new T.Mesh(
  new T.RingGeometry(0.328, 0.33, 96),
  new T.MeshBasicMaterial({ color: 0xa8bbb8, transparent: true, opacity: 0.7 }),
)
border.rotation.x = -Math.PI / 2
border.position.y = -0.001
scene.add(border)
const pad = document.createElement('canvas')
pad.width = pad.height = 128
const ctx = pad.getContext('2d'),
  grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
grad.addColorStop(0, '#23383d66')
grad.addColorStop(1, '#23383d00')
ctx.fillStyle = grad
ctx.fillRect(0, 0, 128, 128)
const shadow = new T.Mesh(
  new T.PlaneGeometry(0.55, 0.29),
  new T.MeshBasicMaterial({ map: new T.CanvasTexture(pad), transparent: true, depthWrite: false }),
)
shadow.rotation.x = -Math.PI / 2
shadow.position.y = 0.0003
shadow.renderOrder = 4
scene.add(shadow)
let currentView = 4
function camera(i) {
  currentView = i
  orbit.autoRotate = false
  $('turn').classList.remove('checked')
  const a = i === 4 ? -0.24 : i * Math.PI * 0.5
  cam.position.set(3 * Math.sin(a), i === 4 ? 0.95 : 0.49, 3 * Math.cos(a))
  orbit.target.set(0, 0.49, 0)
  cam.zoom = 1
  cam.updateProjectionMatrix()
  orbit.update()
  highlight('views', 'v', i)
  redraw()
}
function highlight(parent, key, n) {
  for (const a of $(parent).querySelectorAll('button')) a.classList.toggle('checked', a.dataset[key] == n)
}
function resize() {
  const w = surface.clientWidth,
    h = surface.clientHeight,
    hh = Math.max(innerWidth <= 840 ? 0.72 : 0.67, (0.41 * h) / w)
  cam.left = (-hh * w) / h
  cam.right = (hh * w) / h
  cam.top = hh
  cam.bottom = -hh
  cam.updateProjectionMatrix()
  renderer.setSize(w, h)
  redraw()
}
let frame
function redraw() {
  if (frame) return
  frame = requestAnimationFrame(() => {
    frame = null
    if (orbit.autoRotate) orbit.update()
    renderer.render(scene, cam)
    if (orbit.autoRotate) redraw()
  })
}
new ResizeObserver(resize).observe(surface)
orbit.addEventListener('change', redraw)
gizmo.addEventListener('change', redraw)
orbit.addEventListener('start', () => highlight('views', 'v', 4))
gizmo.addEventListener('dragging-changed', (e) => (orbit.enabled = !e.value))
$('home').onclick = () => camera(4)
$('grid').onclick = () => {
  grid.visible = !grid.visible
  $('grid').classList.toggle('checked', grid.visible)
  redraw()
}
$('turn').onclick = () => {
  orbit.autoRotate = !orbit.autoRotate
  $('turn').classList.toggle('checked', orbit.autoRotate)
  highlight('views', 'v', 4)
  redraw()
}
$('shot').onclick = () => {
  let old = gizmo.visible
  gizmo.visible = false
  renderer.render(scene, cam)
  renderer.domElement.toBlob((b) => download(b, '角色预览.png'))
  gizmo.visible = old
  redraw()
}
$('views').onclick = (e) => {
  const a = e.target.closest('button')
  if (a) camera(+a.dataset.v)
}
const manager = new T.LoadingManager()
manager.setURLModifier((url) => {
  if (!/^(blob:|data:)/.test(url)) throw Error('请先将外部贴图打包到 GLB 中')
  return url
})
const loader = new GLTFLoader(manager)
function decode(b64) {
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer
}
function as64(file) {
  return new Promise((ok, no) => {
    let r = new FileReader()
    r.onload = () => ok(r.result.split(',')[1])
    r.onerror = no
    r.readAsDataURL(file)
  })
}
async function glb(bytes) {
  const b = decode(bytes),
    v = new DataView(b)
  if (v.getUint32(0, true) !== 0x46546c67 || v.getUint32(4, true) !== 2) throw Error('请选择 GLB 2.0 模型')
  const spec = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 20, v.getUint32(12, true))))
  if (spec.skins?.length || spec.animations?.length) throw Error('请用静态装备，先在建模软件中移除骨架和动画')
  if ([...(spec.buffers || []), ...(spec.images || [])].some((a) => a.uri && !a.uri.startsWith('data:')))
    throw Error('只支持内嵌贴图的 GLB')
  return (await loader.parseAsync(b, '')).scene
}
const bodies = new Map()
const silver = (it) => it.collection === 'silver-mist'
const compatible = (it) => !it.body || it.body === bodyKey
let silverSkin
let bodyKey = 'male-r01'
let base,
  items = [],
  chosen = '',
  tab = 0,
  mode = 0,
  tool = '',
  manual = new Set(),
  width = 1,
  height = 1,
  skin = '#ffffff',
  dirty = false
const original = new WeakMap(),
  white = new T.MeshStandardMaterial({ color: 0xe2e5e8, roughness: 0.84, side: T.DoubleSide })
const colors = [
  0xd9a774, 0xf1d4c7, 0x7a9997, 0x41879a, 0x92b8cb, 0xb4683f, 0xafa0d2, 0xafa0d2, 0xca8060, 0xca8060,
  0xf5bf77, 0xf5bf77, 0x5cab90, 0x5cab90, 0x48799a, 0x48799a, 0x334251, 0x334251,
]
function remember(node, zone = -1) {
  node.traverse((m) => {
    if (!m.isMesh) return
    let mat = m.material.clone()
    if (mat.map) mat.map.anisotropy = 4
    m.material = mat
    original.set(m, {
      mat,
      tint: mat.color.clone(),
      map: mat.map,
      zone,
      wire: new T.MeshBasicMaterial({ color: 0x344b59, wireframe: true }),
      block: new T.MeshStandardMaterial({ color: colors[zone] || 0x7caa95, side: T.DoubleSide }),
    })
  })
}
const thumbRenderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
thumbRenderer.setSize(240, 206)
function thumbnail(node) {
  const s = new T.Scene()
  lighting(s)
  const copy = node.clone()
  copy.visible = true
  copy.traverse((m) => {
    if (m.isMesh) m.material = original.get(m)?.mat || m.material
  })
  s.add(copy)
  const b = new T.Box3().setFromObject(copy),
    c = b.getCenter(new T.Vector3()),
    size = b.getSize(new T.Vector3()),
    r = Math.max(size.x * 0.55, size.y * 0.62, size.z * 0.62, 0.00001) * 1.12
  const a = new T.OrthographicCamera(-r * 1.16, r * 1.16, r, -r, r * 0.001, r * 20)
  a.position.copy(c).add(new T.Vector3(2, 1.65, 5).multiplyScalar(r))
  a.lookAt(c)
  thumbRenderer.render(s, a)
  return thumbRenderer.domElement.toDataURL()
}
function pivotPoint(it) {
  return (bodyKey === 'female-r01' ? femaleAnchors : anchors)[it.slot]
}
function add(it, wear = false) {
  const a = it.fit ? anchors[it.slot] : pivotPoint(it),
    pivot = new T.Group(),
    offset = new T.Group()
  pivot.name = 'Slot_' + it.id
  offset.position.fromArray(a).multiplyScalar(-1)
  pivot.add(offset)
  offset.add(it.g)
  it.node = pivot
  it.g.name = it.id
  it.state = it.state || {
    pos: [0, 0, 0],
    rot: [0, 0, 0],
    size: [1, 1, 1],
    color: '#ffffff',
    hide: it.hide || [],
    wear,
  }
  remember(it.g)
  it.icon = thumbnail(it.g)
  root.add(pivot)
  items.push(it)
}
function apply(it) {
  const o = it.node,
    s = it.state
  o.position.fromArray(pivotPoint(it)).add(new T.Vector3(...s.pos))
  o.rotation.set(...s.rot.map(T.MathUtils.degToRad))
  o.scale.fromArray(s.size)
  o.visible = s.wear
}
const selected = () => items.find((x) => x.id === chosen)
function sync() {
  const hidden = new Set(manual)
  for (const it of items) {
    apply(it)
    if (it.state.wear) for (const j of it.state.hide) hidden.add(j)
  }
  zones.forEach((z, i) => (base.getObjectByName(nameOf(z)).visible = !hidden.has(i)))
  root.scale.set(width, height, width)
  let tris = 0
  const head = items.find((it) => silver(it) && it.slot === 1 && it.state.wear)
  const complexion = new T.Color(skin)
  if (head) complexion.multiply(new T.Color(head.state.color))
  function surfaceMode(obj, col) {
    obj.traverse((m) => {
      if (!m.isMesh) return
      const r = original.get(m)
      if (bodyKey === 'female-r01' && r.zone >= 1) {
        r.mat.map = head ? silverSkin : r.map
      }
      r.mat.color.copy(r.tint).multiply(new T.Color(col))
      m.material = [r.mat, white, r.wire, r.block][mode]
    })
  }
  surfaceMode(base, complexion)
  for (const it of items) surfaceMode(it.g, it === head ? complexion : it.state.color)
  root.traverseVisible((m) => {
    if (m.isMesh) tris += (m.geometry.index || m.geometry.attributes.position).count / 3
  })
  $('stat').textContent =
    '已穿戴 ' +
    items.filter((i) => i.state.wear).length +
    ' 件　·　' +
    Math.round(tris).toLocaleString() +
    ' 三角面'
  let it = selected()
  if (tool && tab === 1 && it?.state.wear) {
    gizmo.attach(it.node)
    gizmo.setMode(tool)
  } else gizmo.detach()
  redraw()
}
function changed() {
  dirty = true
  $('status').innerHTML = '<i></i> 当前修改未保存'
  sync()
}
function render() {
  library()
  inspect()
  sync()
}
function wear(it, v) {
  // Slot 2 is a complete hairstyle. Slots 16 and 17 coexist.
  const part = (slot) => slot === 16 || slot === 17
  if (v) for (const j of items) {
    if (j.slot === it.slot || (part(j.slot) && it.slot === 2) || (part(it.slot) && j.slot === 2))
      j.state.wear = false
  }
  it.state.wear = v
}
function pick(it) {
  chosen = it.id
  tab = 1
  tool = ''
  render()
}
function library() {
  const filter = $('filter').value,
    query = $('search').value.toLowerCase().trim()
  const found = items.filter(
    (i) => compatible(i) && (filter === '' || i.slot === +filter) && (i.name + slots[i.slot]).toLowerCase().includes(query),
  )
  $('total').textContent = found.length + ' 件'
  $('items').innerHTML =
    found
      .map(
        (i) =>
          '<div class="tile ' +
          (chosen === i.id ? 'sel ' : '') +
          (i.state.wear ? 'worn' : '') +
          '" tabindex="0" role="button" data-id="' +
          esc(i.id) +
          '"><img src="' +
          i.icon +
          '"><button class="pin" title="' +
          (i.state.wear ? '卸下' : '穿戴') +
          '">' +
          icon(i.state.wear ? 'Check' : 'Plus') +
          '</button><strong>' +
          esc(i.name) +
          '</strong><small>' +
          slots[i.slot] +
          '</small></div>',
      )
      .join('') || '<div class="empty">没有匹配的装备</div>'
  for (const a of all('.tile')) {
    const it = items.find((i) => i.id === a.dataset.id)
    a.onclick = (e) => {
      if (e.target.closest('button')) {
        wear(it, !it.state.wear)
        changed()
      } else if (!it.state.wear) {
        wear(it, true)
        changed()
      }
      pick(it)
    }
    a.onkeydown = (e) => {
      if (e.key === 'Enter' && e.target === a) a.click()
    }
  }
}
const options = (val) =>
  slots
    .map((s, i) => '<option value="' + i + '" ' + (i === val ? 'selected' : '') + '>' + s + '</option>')
    .join('')
$('filter').innerHTML = '<option value="">全部部位</option>' + options(-1)
$('filter').onchange = $('search').oninput = library
$('tabs').onclick = (e) => {
  let b = e.target.closest('button')
  if (b) {
    tab = +b.dataset.tab
    tool = ''
    render()
  }
}
$('modes').onclick = (e) => {
  let b = e.target.closest('button')
  if (b) {
    mode = +b.dataset.mode
    highlight('modes', 'mode', mode)
    sync()
  }
}
function block(title, html) {
  return '<div class="block"><h3>' + title + '</h3>' + html + '</div>'
}
function range(id, label, n, min, max) {
  return (
    '<label class="field"><div class="row">' +
    label +
    '<span class="num" id="' +
    id +
    'val">' +
    Math.round(n * 100) +
    '%</span></div><input id="' +
    id +
    '" type="range" min="' +
    min +
    '" max="' +
    max +
    '" value="' +
    Math.round(n * 100) +
    '"></label>'
  )
}
function zoneButtons(hide, gear = false) {
  return (
    '<div class="zones">' +
    zones
      .map((z, i) => {
        let on = gear ? hide.includes(i) : !hide.has(i)
        return (
          '<button class="chip ' +
          (on ? 'checked' : '') +
          '" data-z="' +
          i +
          '">' +
          icon(gear ? (on ? 'Check' : 'Box') : on ? 'Eye' : 'EyeOff') +
          labels[i] +
          '</button>'
        )
      })
      .join('') +
    '</div>'
  )
}
function inspect() {
  highlight('tabs', 'tab', tab)
  const el = $('inspector'),
    it = selected(),
    worn = items.filter((i) => i.state.wear)
  if (tab === 0) {
    el.innerHTML =
      block(
        '基础角色',
        '<div class="segments">' + ['male-r01','female-r01'].map((id, i) =>
          '<button data-body="' + id + '" aria-pressed="' + (id === bodyKey) + '" class="' +
            (id === bodyKey ? 'checked' : '') + '">' + (i ? '女性' : '男性') + '</button>'
        ).join('') + '</div>',
      ) +
      block(
        '试装方案',
        '<div class="segments"><button id="bare" class="' +
          (!worn.length ? 'checked' : '') +
          '">基础体型</button><button id="starter" class="' +
          (worn.length === 7 && worn.every((a) => a.sample && a.slot < 8) ? 'checked' : '') +
          '">冒险者</button><button id="silver" class="' +
          (worn.filter(silver).length === 3 ? 'checked' : '') +
          '" title="切换女性并穿戴银雾头模、前发与后发">银雾</button></div>',
      ) +
      block(
        '整体比例',
        range('height', '身高', height, 80, 120) +
          range('width', '体宽与厚度', width, 75, 125) +
          '<div class="row" style="margin-top:14px">基础体染色<input aria-label="身体染色" type="color" id="skin" value="' +
          skin +
          '"></div>',
      ) +
      block(
        '已穿戴　' + worn.length,
        worn
          .map(
            (i) =>
              '<div class="row"><span>' +
              slots[i.slot] +
              '</span><button class="equipname" data-edit="' +
              esc(i.id) +
              '">' +
              esc(i.name) +
              '</button><button title="卸下" data-remove="' +
              esc(i.id) +
              '">' +
              icon('X') +
              '</button></div>',
          )
          .join('') || '<p class="help">从装备库选择一件装备开始试穿。</p>',
      )
    for (const id of ['height', 'width'])
      $(id).oninput = () => {
        let v = +$(id).value
        if (id === 'height') height = v / 100
        else width = v / 100
        $(id + 'val').textContent = v + '%'
        changed()
      }
    $('skin').oninput = (e) => {
      skin = e.target.value
      changed()
    }
    for (let a of all('[data-edit]')) a.onclick = () => pick(items.find((i) => i.id === a.dataset.edit))
    for (let a of all('[data-remove]'))
      a.onclick = () => {
        wear(
          items.find((i) => i.id === a.dataset.remove),
          false,
        )
        changed()
        render()
      }
    for (const btn of all('[data-body]')) btn.onclick = () => {
      if (bodyKey === btn.dataset.body) return
      switchBody(btn.dataset.body)
      changed()
      render()
    }
    $('bare').onclick = () => preset(false)
    $('starter').onclick = () => preset(true)
    $('silver').onclick = () => {
      switchBody('female-r01')
      for (const item of items.filter(silver)) wear(item, true)
      chosen = tool = ''
      $('search').value = $('filter').value = ''
      changed()
      render()
    }
  } else if (tab === 2) {
    el.innerHTML =
      block(
        '手动显隐',
        '<div class="tools"><button id="allshow" class="green">全部显示</button><button id="zonesMode" class="chip">查看分区</button></div><p class="help">装备自动遮挡优先。卸下对应装备后，手动显示设置才会生效。</p>',
      ) + block('头部与身体', zoneButtons(manual))
    $('allshow').onclick = () => {
      manual.clear()
      changed()
      render()
    }
    $('zonesMode').onclick = () => {
      mode = mode === 3 ? 0 : 3
      highlight('modes', 'mode', mode)
      sync()
    }
  } else if (!it) el.innerHTML = '<div class="empty">选择左侧装备进行调整</div>'
  else {
    const s = it.state
    el.innerHTML =
      block(
        esc(it.name),
        '<div class="row"><span>' +
          slots[it.slot] +
          '</span><button class="green" id="toggle">' +
          (s.wear ? '卸下' : '穿戴') +
          '</button><input type="color" id="tint" title="装备染色" value="' +
          s.color +
          '"></div><div class="help">以部位为中心调整。位移单位为米，旋转单位为度。</div>',
      ) +
      block(
        '装备变换',
        '<div class="tools">' +
          ['translate', 'rotate', 'scale']
            .map(
              (k, i) =>
                '<button class="chip ' +
                (tool === k ? 'checked' : '') +
                '" data-tool="' +
                k +
                '">' +
                ['移动', '旋转', '缩放'][i] +
                '</button>',
            )
            .join('') +
          '</div>' +
          ['pos', 'rot', 'size']
            .map(
              (k, i) =>
                '<div class="help">' +
                ['位移', '旋转', '缩放'][i] +
                '</div><div class="xyz">' +
                s[k]
                  .map(
                    (a, j) =>
                      '<label>' +
                      'XYZ'[j] +
                      '<input type="number" step="' +
                      [0.005, 5, 0.05][i] +
                      '" data-k="' +
                      k +
                      '" data-j="' +
                      j +
                      '" value="' +
                      fix(a) +
                      '"></label>',
                  )
                  .join('') +
                '</div>',
            )
            .join('') +
          '<div class="tools" style="margin-top:10px"><button class="chip" id="clear">重置调整</button><button class="chip" id="itemout">导出单件</button>' +
          (!it.sample && !it.catalog ? '<button class="danger" id="del">删除</button>' : '') +
          '</div>',
      ) +
      block(
        '穿戴时隐藏',
        '<p class="help" style="margin:0 0 10px">勾选被这件装备完整覆盖的区域。</p>' +
          zoneButtons(s.hide, true),
      )
    $('toggle').onclick = () => {
      wear(it, !s.wear)
      changed()
      render()
    }
    $('tint').oninput = (e) => {
      s.color = e.target.value
      changed()
    }
    for (let a of all('[data-tool]'))
      a.onclick = () => {
        if (!s.wear) {
          wear(it, true)
          changed()
        }
        tool = tool === a.dataset.tool ? '' : a.dataset.tool
        render()
      }
    for (let a of all('[data-k]'))
      a.onchange = () => {
        let k = a.dataset.k,
          v = Number(a.value)
        s[k][+a.dataset.j] = k === 'size' ? clamp(v, 0.001, 100) : clamp(v, -3600, 3600)
        a.value = fix(s[k][+a.dataset.j])
        changed()
      }
    $('clear').onclick = () => {
      Object.assign(s, { pos: [0, 0, 0], size: [1, 1, 1], rot: [0, 0, 0], color: '#ffffff' })
      changed()
      render()
    }
    $('itemout').onclick = () => exportGLB(it)
    if ($('del'))
      $('del').onclick = () => {
        if (confirm('从当前工程删除该装备？')) {
          remove(it)
          chosen = ''
          changed()
          render()
        }
      }
  }
  for (let b of all('[data-z]'))
    b.onclick = () => {
      const j = +b.dataset.z
      let set = tab === 2 ? manual : new Set(it.state.hide)
      set.has(j) ? set.delete(j) : set.add(j)
      if (tab === 1) it.state.hide = [...set]
      let y = el.scrollTop
      changed()
      inspect()
      el.scrollTop = y
    }
}
const fix = (x) => +x.toFixed(4),
  clamp = (x, a, b) => Math.max(a, Math.min(b, Number(x) || 0))
gizmo.addEventListener('objectChange', () => {
  const it = selected()
  if (!it || !gizmo.object) return
  const o = it.node,
    s = it.state
  s.pos = o.position.toArray().map((x, j) => x - pivotPoint(it)[j])
  s.rot = o.rotation.toArray().slice(0, 3).map(T.MathUtils.radToDeg)
  s.size = o.scale.toArray().map((x) => clamp(x, 0.001, 100))
  for (let a of all('[data-k]')) a.value = fix(s[a.dataset.k][+a.dataset.j])
  dirty = true
  $('status').textContent = '当前修改未保存'
  redraw()
})
gizmo.addEventListener('mouseUp', () => sync())
function preset(on) {
  for (let i of items) i.state.wear = on && i.sample && i.slot < 8
  manual.clear()
  chosen = ''
  tab = 0
  tool = ''
  changed()
  render()
}
function remove(it) {
  root.remove(it.node)
  items.splice(items.indexOf(it), 1)
  it.g.traverse((m) => {
    if (m.isMesh) {
      m.geometry.dispose()
      let a = original.get(m)
      a.mat.dispose()
      a.block.dispose()
      a.wire.dispose()
    }
  })
}
$('reset').onclick = () => {
  if (confirm('恢复默认比例、分区和冒险者穿搭？导入的装备仍留在库中。')) {
    for (let it of items)
      Object.assign(it.state, {
        pos: [0, 0, 0],
        rot: [0, 0, 0],
        size: [1, 1, 1],
        color: '#ffffff',
        hide: [...it.hide],
      })
    width = height = 1
    skin = '#ffffff'
    mode = 0
    highlight('modes', 'mode', 0)
    camera(4)
    preset(true)
  }
}
async function external(info) {
  if (
    !Number.isInteger(info.slot) ||
    !slots[info.slot] ||
    typeof info.name !== 'string' ||
    typeof info.bytes !== 'string'
  )
    throw Error('装备信息无效')
  let g = await glb(info.bytes)
  const b = new T.Box3().setFromObject(g),
    size = b.getSize(new T.Vector3()),
    r = Math.max(...size.toArray())
  if (!Number.isFinite(r) || r < 1e-7) throw Error('装备为空或尺寸不正确')
  if (info.fit) {
    const group = new T.Group()
    group.add(g)
    const scl =
      [0.235, 0.17, 0.21, 0.16, 0.31, 0.49, 0.2, 0.31, 0.12, 0.12, 0.19, 0.42, 0.3, 0.4, 0.26, 0.26, 0.17, 0.24][
        info.slot
      ] / r
    group.scale.setScalar(scl)
    group.position.fromArray(anchors[info.slot]).addScaledVector(b.getCenter(new T.Vector3()), -scl)
    g = group
  }
  return {
    id: info.id,
    slot: info.slot,
    name: info.name.slice(0, 70),
    hide: validZones(info.hide),
    fit: !!info.fit,
    bytes: info.bytes,
    g,
  }
}
const validZones = (arr) => [
  ...new Set((Array.isArray(arr) ? arr : []).filter((x) => Number.isInteger(x) && zones[x])),
]
$('import').onclick = $('import2').onclick = () => $('file').click()
$('file').onchange = () => {
  let f = $('file').files[0]
  $('file').value = ''
  if (f) importDialog(f)
}
function importDialog(f) {
  if (!/\.glb$/i.test(f.name) || f.size > 64 * 1024 * 1024) return toast('请选择不超过 64 MB 的 GLB 文件')
  modal(
    '导入装备',
    '<p>装备名称</p><input id="fname" maxlength="60" value="' +
      esc(f.name.replace(/\.glb$/i, '')) +
      '"><h3>装备部位</h3><select id="slot">' +
      options(0) +
      '</select><h3>初始位置</h3><select id="fit"><option value="auto">自动缩放到部位中心</option><option value="raw">保留原始坐标和比例</option></select><p class="help">按基础体坐标制作的服装请选择保留原始坐标。同一部位一次穿戴一件。请使用静态、内嵌贴图的 GLB。</p><button class="primary" id="accept">导入并穿戴</button>',
  )
  $('accept').onclick = async () => {
    $('accept').disabled = true
    try {
      const slot = +$('slot').value,
        id = 'user-' + crypto.randomUUID(),
        name = $('fname').value.trim() || '未命名装备',
        fit = $('fit').value === 'auto'
      let it = await external({
        id,
        name,
        slot,
        fit,
        bytes: await as64(f),
        hide: { 1: [0], 5: [1] }[slot] || [],
      })
      add(it)
      wear(it, true)
      $('pop').close()
      $('filter').value = ''
      $('search').value = ''
      changed()
      pick(it)
      $('items').scrollTop = $('items').scrollHeight
      toast('已导入 ' + name)
    } catch (e) {
      $('pop').close()
      toast('导入失败 · ' + e.message)
    }
  }
}
document.ondragover = (e) => e.preventDefault()
document.ondrop = (e) => {
  e.preventDefault()
  const f = e.dataTransfer.files[0]
  if (f && !$('pop').open) importDialog(f)
}
async function exportGLB(it = null) {
  try {
    let visible = new T.Group()
    visible.name = it ? 'Equipment' : 'Adventurer'
    if (!it) visible.scale.copy(root.scale)
    root.updateMatrixWorld(true)
    for (let obj of it ? [it.node] : [base, ...items.filter((i) => i.state.wear).map((i) => i.node)]) {
      let copy = obj.clone(true),
        a = [],
        b = []
      obj.traverse((n) => a.push(n))
      copy.traverse((n) => b.push(n))
      b.forEach((n, k) => {
        if (n.isMesh) n.material = original.get(a[k]).mat
      })
      copy.visible = true
      visible.add(copy)
    }
    let count = 0
    visible.traverseVisible((o) => {
      if (o.isMesh) count++
    })
    if (!count) throw Error('没有可见物体')
    visible.updateMatrixWorld(true)
    const bin = await new GLTFExporter().parseAsync(visible, { binary: true, onlyVisible: true, trs: true })
    download(bin, (it ? it.name : bodyLabel() + '-当前穿搭') + '.glb', 'model/gltf-binary')
    toast('已导出静态 GLB')
  } catch (e) {
    console.error(e)
    toast('导出失败 · ' + e.message)
  }
}
$('export').onclick = () => exportGLB()
$('save').onclick = () => {
  const state = {
    format: 'character-kit-1',
    base: bodyKey,
    width,
    height,
    skin,
    manual: [...manual],
    items: items.map(({ id, name, slot, state, bytes, fit, hide, sample, catalog }) => ({
      id,
      name,
      slot,
      state,
      fit,
      hide,
      bytes: sample || catalog ? undefined : bytes,
    })),
  }
  download(JSON.stringify(state), bodyLabel() + '-穿搭.toolbox.json', 'application/json')
  dirty = false
  $('status').innerHTML = '<i></i> 已生成本地工程'
  toast('工程已下载，包含导入的装备')
}
function stateOf(s) {
  if (
    !s ||
    ![s.pos, s.rot, s.size].every((a) => Array.isArray(a) && a.length === 3 && a.every(Number.isFinite)) ||
    !/^#[0-9a-f]{6}$/i.test(s.color)
  )
    throw Error('无效的变换或颜色参数')
  return {
    pos: s.pos,
    rot: s.rot,
    size: s.size.map((v) => clamp(v, 0.001, 100)),
    color: s.color,
    hide: validZones(s.hide),
    wear: !!s.wear,
  }
}
$('open').onclick = () => $('project').click()
$('project').onchange = async () => {
  let f = $('project').files[0]
  $('project').value = ''
  if (!f) return
  if (dirty && !confirm('打开工程会替换当前未保存的搭配。继续吗？')) return
  try {
    const obj = JSON.parse(await f.text())
    if (
      obj.format !== 'character-kit-1' ||
      !bodies.has(obj.base) ||
      !Array.isArray(obj.items) ||
      !/^#[0-9a-f]{6}$/i.test(obj.skin)
    )
      throw Error('该文件不属于 R01 工程')
    const staged = [],
      seen = new Set()
    for (let raw of obj.items) {
      if (typeof raw.id !== 'string' || !/^[a-zA-Z0-9_-]{1,72}$/.test(raw.id) || seen.has(raw.id))
        throw Error('重复或不合法的装备 ID')
      seen.add(raw.id)
      const existing = items.find((it) => it.id === raw.id && (it.sample || it.catalog))
      staged.push({ it: existing || (await external(raw)), state: stateOf(raw.state), newItem: !existing })
    }
    for (let it of [...items])
      if (!it.sample && !it.catalog) remove(it)
      else it.state.wear = false
    for (let { it, state, newItem } of staged) {
      it.state = state
      if (newItem) add(it)
      if (state.wear) wear(it, true)
    }
    switchBody(obj.base)
    for (const it of items) if (!compatible(it)) it.state.wear = false
    width = clamp(obj.width, 0.75, 1.25)
    height = clamp(obj.height, 0.8, 1.2)
    skin = obj.skin
    manual = new Set(validZones(obj.manual))
    chosen = ''
    tool = ''
    tab = 0
    $('filter').value = ''
    $('search').value = ''
    dirty = false
    render()
    $('status').innerHTML = '<i></i> 已打开本地工程'
    toast('工程已恢复')
  } catch (e) {
    toast('打开失败 · ' + e.message)
  }
}
$('guide').onclick = () =>
  modal(
    '人物制作流程',
    [
      [
        '01　设定与四视图',
        '先定斜俯视镜头、轮廓和体型。每人独立输出正面、朝左、背面、朝右四张图，统一站姿和比例。参考图在 docs/reference。',
      ],
      [
        '02　生成网格',
        '在 Tripo 优先试用智能网格、多视图、约 5,000 四边面。先检查肩、手、腰胯和膝盖。定稿后再做 UV 和 2K 去光底色。',
      ],
      [
        '03　修复与分件',
        '在 Blender 中修补身体，分离头部和短裤。男女均有 16 个身体区域和白色底层。男性颈口 16 点，女性 14 点。使用 .blend 主文件编辑。',
      ],
      [
        '04　试装',
        '选择银雾可装上女版头模与两件头发。可单独替换前发和后发，整套发型会卸下两件。也可从左侧导入内嵌贴图的 GLB。原位服装保留原坐标，独立道具可自动居中。选择装备后调整位置、角度、大小，勾选需遮挡的身体分区。',
      ],
      [
        '05　绑定与动画',
        '以连续身体做蒙皮，头颈接口使用相同权重。服装共用骨架，武器挂手骨。测试举臂、跑跳和深蹲。此工具用于静态试装，实际绑定在 Blender 中进行。',
      ],
      [
        '06　保存与引擎',
        '保存工程可恢复搭配和装备库。导出 GLB 只包含当前可见模型。引擎中使用同一骨架与装备遮挡表。详细流程随仓库提供。',
      ],
    ]
      .map(([t, p]) => '<h3>' + t + '</h3><p>' + p + '</p>')
      .join(''),
  )
window.addEventListener('beforeunload', (e) => {
  if (dirty) {
    e.preventDefault()
    e.returnValue = true
  }
})
function bodyLabel() {
  return bodyKey === 'male-r01' ? '男性基础体' : '女性基础体'
}
function switchBody(id) {
  if (base && id === bodyKey) return
  // Keep imported items, per-slot adjustments and manual masks across body changes.
  const samples = items.filter((it) => it.sample)
  const stored = new Map(samples.map((it) => [it.id, it.state]))
  for (const it of samples) remove(it)
  if (base) root.remove(base)
  bodyKey = id
  base = bodies.get(id)
  for (const it of items) if (!compatible(it)) it.state.wear = false
  // Raw GLBs stay at their authored coordinates, auto-fit props follow the slot.
  for (const it of items) {
    if (!it.fit) it.node.children[0].position.fromArray(pivotPoint(it)).multiplyScalar(-1)
  }
  $('activeBody').textContent = bodyLabel()
  root.add(base)
  for (const it of kit(base, id === 'female-r01')) {
    it.state = stored.get(it.id)
    add(it, false)
  }
  items.sort((a,b) => Number(!!b.sample) - Number(!!a.sample))
}
async function init() {
  await Promise.all([['male-r01', window.BASE], ['female-r01', window.FEMALE]].map(async ([id, bytes]) => {
    const body = await glb(bytes)
    zones.forEach((z, i) => remember(body.getObjectByName(nameOf(z)), i))
    bodies.set(id, body)
  }))
  silverSkin = await new T.TextureLoader(manager).loadAsync('data:image/png;base64,' + window.SILVER_SKIN)
  silverSkin.colorSpace = T.SRGBColorSpace
  silverSkin.flipY = false
  silverSkin.anisotropy = 4
  switchBody('male-r01')
  for (const raw of window.CATALOG) {
    let it = await external(raw)
    it.catalog = true
    it.collection = raw.collection
    it.body = raw.body
    if (raw.state) it.state = stateOf({ ...raw.state, wear: false })
    add(it)
  }
  $('loading').hidden = true
  resize()
  camera(4)
  render()
}
init().catch((e) => {
  console.error(e)
  $('loading').textContent = '加载失败 · ' + e.message
})
