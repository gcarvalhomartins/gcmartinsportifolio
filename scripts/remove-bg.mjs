// Recorta o fundo da foto de perfil (somente dev). Gera gabriel-cutout.png (transparente).
// Uso: npm i --no-save @imgly/background-removal-node && node scripts/remove-bg.mjs && node scripts/optimize-images.mjs
// Obs.: roda em processo separado do `sharp` do projeto, porque o pacote traz o próprio sharp (conflito de libvips).
import { readFile, writeFile } from 'node:fs/promises'
import { removeBackground } from '@imgly/background-removal-node'

const src = await readFile('foto-perfil.webp')
const blob = await removeBackground(new Blob([src], { type: 'image/webp' }), { model: 'medium', output: { format: 'image/png' } })
await writeFile('gabriel-cutout.png', Buffer.from(await blob.arrayBuffer()))
console.log('ok')
