const fs = require('node:fs')
const path = require('node:path')
const { buildSync } = require('esbuild')

const distDir = path.join(__dirname, 'dist')
fs.rmSync(distDir, { recursive: true, force: true })
fs.mkdirSync(distDir, { recursive: true })

buildSync({
  entryPoints: [path.join(__dirname, 'src/server.cjs')],
  outfile: path.join(distDir, 'server.cjs'),
  bundle: true,
  platform: 'node',
  target: 'node18',
  minify: false,
  legalComments: 'none',
})

console.log('[ahut-campus-server] Built standalone bundle into dist/server.cjs')
