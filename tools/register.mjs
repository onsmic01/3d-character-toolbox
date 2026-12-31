import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
const input = process.argv[2]
if (!input) throw Error('请指定工具箱保存的 .toolbox.json 文件')
const saved = JSON.parse(fs.readFileSync(input, 'utf8'))
assert(saved.format === 'character-kit-1' && ['male-r01', 'female-r01'].includes(saved.base))
const dir = 'assets/equipment',
  catalog = path.join(dir, 'catalog.json'),
  data = JSON.parse(fs.readFileSync(catalog, 'utf8'))
const additions = []
for (let content of saved.items) {
  const { id, name, slot, fit, bytes, state } = content
  if (!bytes || data.some((x) => x.id === id)) continue
  assert(
    /^user-[0-9a-f-]{36}$/.test(id) &&
      typeof name === 'string' &&
      Number.isInteger(slot) &&
      slot >= 0 &&
      slot < 18,
  )
  const glb = Buffer.from(bytes, 'base64')
  assert(
    glb.toString('ascii', 0, 4) === 'glTF' && glb.readUInt32LE(4) === 2 && glb.readUInt32LE(8) === glb.length,
  )
  const file = id + '.glb'
  assert(!fs.existsSync(path.join(dir, file)))
  const meta = { id, name, slot, fit: !!fit, hide: state.hide, file, state: { ...state, wear: false } }
  additions.push({ glb, meta })
}
for (let { glb, meta } of additions) {
  fs.writeFileSync(path.join(dir, meta.file), glb, { flag: 'wx' })
  data.push(meta)
  console.log('已加入', meta.name, meta.file)
}
if (additions.length) fs.writeFileSync(catalog, JSON.stringify(data, null, 2) + '\n')
console.log('新增', additions.length, '件。重新构建后可在装备库选择。')
