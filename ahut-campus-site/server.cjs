const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')

const distDir = path.join(__dirname, 'dist')
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.glb': 'model/gltf-binary',
  '.hdr': 'application/octet-stream',
  '.ttf': 'font/ttf',
}

http
  .createServer((req, res) => {
    const clean = (req.url || '/').split('?')[0]
    const rel = clean === '/' ? '/index.html' : clean
    const file = path.join(distDir, rel)
    if (!file.startsWith(distDir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404)
      res.end('Not found')
      return
    }
    const ext = path.extname(file).toLowerCase()
    res.writeHead(200, { 'Content-Type': mime[ext] || 'application/octet-stream' })
    fs.createReadStream(file).pipe(res)
  })
  .listen(5198, '127.0.0.1', () => {
    console.log('ahut-campus-site listening on http://127.0.0.1:5198/')
  })
