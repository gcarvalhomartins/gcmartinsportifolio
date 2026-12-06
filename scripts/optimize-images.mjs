// Gera as imagens otimizadas em public/img a partir dos originais (somente dev).
import sharp from 'sharp'

const out = 'public/img'

await sharp('68577454.jpg').webp({ quality: 82 }).toFile(`${out}/gabriel.webp`)

// Solo Fitt: recorta o emblema e deixa de fora o selo de IA do canto inferior direito.
  .resize(420)
  .webp({ quality: 80 })
  .toFile(`${out}/solo-fitt.webp`)

// EMI: recorta o logotipo horizontal.
await sharp('emi-projeto.png')
  .extract({ left: 20, top: 240, width: 984, height: 500 })
  .resize(640)
  .webp({ quality: 80 })
  .toFile(`${out}/emi.webp`)

