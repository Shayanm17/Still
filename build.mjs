import { cpSync, mkdirSync } from 'node:fs'
mkdirSync('dist', { recursive: true })
for (const path of ['index.html', 'about.html', 'assets', 'src']) {
  cpSync(path, 'dist/' + path, { recursive: true })
}
console.log('Static web assets ready in dist/')

