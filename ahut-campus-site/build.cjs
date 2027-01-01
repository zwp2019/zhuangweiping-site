const fs = require('node:fs')
const path = require('node:path')
const { buildSync } = require('esbuild')

const distDir = path.join(__dirname, 'dist')
const read = (file) => fs.readFileSync(path.join(__dirname, file), 'utf8')

fs.rmSync(distDir, { recursive: true, force: true })
fs.mkdirSync(distDir, { recursive: true })

buildSync({
  entryPoints: [path.join(__dirname, 'src/game.js')],
  outfile: path.join(distDir, 'game.js'),
  bundle: true,
  loader: {
    '.jpg': 'file',
    '.hdr': 'file',
    '.glb': 'file',
    '.ttf': 'binary',
  },
  assetNames: 'assets/[name]-[hash]',
  publicPath: './',
  target: 'es2020',
  minify: true,
  banner: {
    js:
      '/*!\n' +
      read('node_modules/three/LICENSE') +
      read('assets/MaShanZheng-OFL.txt') +
      '\n*/',
  },
})

fs.copyFileSync(path.join(__dirname, 'index.html'), path.join(distDir, 'index.html'))
fs.copyFileSync(path.join(__dirname, 'style.css'), path.join(distDir, 'style.css'))

console.log('[ahut-campus] Built web bundle into dist/')
