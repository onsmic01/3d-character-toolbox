import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const args = [
  'src/main.js',
  '--bundle',
  '--minify',
  '--format=iife',
  '--legal-comments=inline',
  '--target=es2020',
  '--charset=utf8',
]
const js = process.env.PREBUNDLE
  ? fs.readFileSync(process.env.PREBUNDLE, 'utf8')
  : process.env.ESBUILD_BIN
    ? execFileSync(process.env.ESBUILD_BIN, args, { maxBuffer: 1e7 }).toString()
    : require('esbuild').buildSync({
        entryPoints: ['src/main.js'],
        bundle: true,
        minify: true,
        format: 'iife',
        legalComments: 'inline',
        target: 'es2020',
        charset: 'utf8',
        write: false,
      }).outputFiles[0].text
const read = (p) => fs.readFileSync(p, 'utf8')
const model = fs.readFileSync('assets/characters/male-r01/Adventurer_Zones.glb').toString('base64')
const female = fs.readFileSync('assets/characters/female-r01/Adventurer_Zones.glb').toString('base64')
const silverSkin = fs.readFileSync('assets/equipment/silver-mist/SilverBody.png').toString('base64')
const eq = JSON.parse(read('assets/equipment/catalog.json')).map(({ file, ...meta }) => ({
  ...meta,
  bytes: fs.readFileSync('assets/equipment/' + file).toString('base64'),
}))
const html = read('src/index.html')
  .replace('/*STYLE*/', () => read('src/style.css'))
  .replace(
    '/*APPLICATION*/',
    () =>
      'window.SILVER_SKIN="' + silverSkin + '";window.FEMALE="' + female + '";window.BASE="' +
      model +
      '";window.CATALOG=' +
      JSON.stringify(eq).replaceAll('<', '\\u003c') +
      ';' +
      js.replace(/<\/script/gi, '<\\/script'),
  )
  .replace(
    '<!--LICENSE-->',
    () =>
      '<!--' +
      ['three', 'lucide']
        .map((n) => read('licenses/' + n + '.txt'))
        .join('\n')
        .replaceAll('--', '- -') +
      '-->',
  )
fs.writeFileSync('3d人物编辑工具箱.html', html)
