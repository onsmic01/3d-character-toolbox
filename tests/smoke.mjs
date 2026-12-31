import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
const require = createRequire(import.meta.url)
const { chromium } = require(process.env.PLAYWRIGHT_LIB || 'playwright-core')
const b = await chromium.launch({
  executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
})
const tmp = await fs.mkdtemp(path.resolve('.cache-'))
const errors = []
try {
  const p = await b.newPage({ viewport: { width: 1360, height: 856 }, acceptDownloads: true })
  p.on('pageerror', (e) => {
    console.log('error', e.message)
    errors.push(e.message)
  })
  p.on('console', (e) => {
    if (e.type() === 'error') console.log('error', e.text().slice(0, 260))
  })
  p.on('dialog', (d) => d.accept())
  p.setDefaultTimeout(12000)
  await p.goto(pathToFileURL(path.resolve('3d人物编辑工具箱.html')).href)
  await p.waitForSelector('#bare')
  async function pic(file) {
    if (process.env.CAP) {
      await p.waitForTimeout(400)
      await p.screenshot({ path: path.join(process.env.CAP, file + '.png') })
    }
  }
  async function get(selector, file) {
    let [d] = await Promise.all([p.waitForEvent('download'), p.click(selector)])
    const loc = path.join(tmp, file)
    await d.saveAs(loc)
    return loc
  }
  function parse(buf) {
    assert.equal(buf.toString('ascii', 0, 4), 'glTF')
    return JSON.parse(buf.toString('utf8', 20, 20 + buf.readUInt32LE(12)))
  }
  await pic('start')
  await p.click('[data-body="female-r01"]')
  assert.match(await p.innerText('#stat'), /10,?236/)
  await pic('female')
  const girl = parse(await fs.readFile(await get('#export', 'female.glb')))
  assert(girl.images?.length >= 2)
  assert(girl.nodes.some((n) => n.name === 'Head'))
  const heights = girl.meshes.flatMap((mesh) =>
    mesh.primitives.map((prim) => girl.accessors[prim.attributes.POSITION]))
  assert(Math.abs(Math.max(...heights.map((a) => a.max[1])) - 0.958) < 0.00001)
  assert(Math.abs(Math.min(...heights.map((a) => a.min[1]))) < 0.00001)
  await p.click('#starter')
  await pic('girlGear')
  const outfit = parse(await fs.readFile(await get('#export', 'female-dressed.glb')))
  const pants = outfit.nodes.find((n) => n.name === 'pants')
  const sections = pants.children.map((i) => outfit.meshes[outfit.nodes[i].mesh].primitives[0])
    .map((prim) => outfit.accessors[prim.attributes.POSITION])
  assert(sections[0].max[1] < 0.62, 'waist must follow the female hip height')
  for (const leg of sections.slice(1, 3))
    assert(Math.abs(leg.max[1] - sections[0].min[1]) < 0.02, 'trousers must join at the hip')
  await p.click('[data-v="2"]')
  await pic('girlBack')
  await p.click('[data-v="1"]')
  await pic('girlSide')
  await p.click('#home')
  const lookF = await get('#save', 'female.json')
  assert.equal(JSON.parse(await fs.readFile(lookF, 'utf8')).base, 'female-r01')
  await p.click('[data-body="male-r01"]')
  assert.equal(await p.locator('.tile.worn').count(), 7)
  await p.setInputFiles('#project', lookF)
  await p.waitForSelector('[data-body="female-r01"].checked')
  assert.equal(await p.locator('.tile.worn').count(), 7)
  await p.click('[data-body="male-r01"]')
  await p.click('#bare')
  assert.match(await p.innerText('#stat'), /9,?546/)
  await p.click('[data-tab="2"]')
  await p.click('[data-z="0"]')
  assert.match(await p.innerText('#stat'), /7,?170/)
  await p.click('#allshow')
  await p.click('#zonesMode')
  await pic('zones')
  await p.click('#zonesMode')
  await p.click('[data-tab="0"]')
  await p.click('#starter')
  await p.click('[data-id="sword"]')
  await p.click('[data-id="shield"]')
  await pic('gear')
  await p.click('[data-v="2"]')
  await pic('back')
  await p.click('[data-v="3"]')
  await pic('side')
  await p.click('#home')
  await p.click('[data-tool="translate"]')
  await p.fill('[data-k="pos"][data-j="0"]', '0.062')
  await p.keyboard.press('Tab')
  const glb = await get('#itemout', 'gear.glb')
  const part = parse(await fs.readFile(glb))
  assert(part.meshes.length > 0)
  await p.setInputFiles('#file', glb)
  await p.selectOption('#slot', '14')
  await p.selectOption('#fit', 'raw')
  await p.click('#accept')
  await p.waitForSelector('#del')
  assert.equal(await p.locator('.tile').count(), 10)
  await p.click('[data-z="10"]')
  const json = await get('#save', 'look.json')
  const config = JSON.parse(await fs.readFile(json, 'utf8'))
  assert(config.items.at(-1).bytes)
  assert(config.items.at(-1).state.hide.includes(10))
  await p.click('#del')
  assert.equal(await p.locator('.tile').count(), 9)
  await p.setInputFiles('#project', json)
  await p.waitForSelector('.tile:nth-child(10)')
  assert.equal(await p.locator('.tile.worn').count(), 9)
  const model = parse(await fs.readFile(await get('#export', 'dressed.glb')))
  assert(model.images?.length >= 2)
  assert(!model.nodes.some((n) => n.name === 'Body_Hand_L'))
  assert(model.nodes.some((n) => n.name === 'Body_Hand_R'))
  await p.click('#guide')
  await p.click('#close')
  await p.setViewportSize({ width: 390, height: 844 })
  await pic('mobile')
  assert.deepEqual(errors, [])
  console.log(
    'Passed: offline load, both characters, masks, equipment, transform, GLB export, reimport, project round trip, image embedding, visibility',
  )
} finally {
  await b.close()
  await fs.rm(tmp, { recursive: true, force: true })
}
