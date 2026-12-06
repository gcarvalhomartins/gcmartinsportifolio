// Gera as imagens otimizadas em public/img a partir dos originais (somente dev).
import { existsSync } from 'node:fs'
import sharp from 'sharp'

const out = 'public/img'

// Foto de perfil: usa o recorte sem fundo (scripts/remove-bg.mjs) quando existir; senão, a foto inteira.
const portrait = existsSync('gabriel-cutout.png') ? 'gabriel-cutout.png' : 'foto-perfil.webp'
// recorte justo na pessoa (caixa medida no recorte 1080x1080), sem margens transparentes
await sharp(portrait)
  .extract({ left: 200, top: 90, width: 680, height: 990 })
  .resize({ width: 640, withoutEnlargement: true })
  .modulate({ brightness: 1.04, saturation: 1.08 })
  .sharpen({ sigma: 0.6 })
  .webp({ quality: 90, alphaQuality: 95 })
  .toFile(`${out}/gabriel.webp`)

// Solo Fitt: recorta o emblema e deixa de fora o selo de IA do canto inferior direito.
await sharp('solo-fitt-logo.png')
  .extract({ left: 150, top: 140, width: 724, height: 740 })
  .resize(420)
  .webp({ quality: 80 })
  .toFile(`${out}/solo-fitt.webp`)

// EMI: recorta o logotipo horizontal.
await sharp('emi-projeto.png')
  .extract({ left: 20, top: 240, width: 984, height: 500 })
  .resize(640)
  .webp({ quality: 80 })
  .toFile(`${out}/emi.webp`)

console.log('ok')
