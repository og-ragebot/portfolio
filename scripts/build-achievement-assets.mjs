/**
 * Turns the original certificate / event photos into two responsive sizes,
 * in AVIF and WebP, under public/images/achievements/.
 *
 * Usage: node scripts/build-achievement-assets.mjs
 * Add new entries to MAP, run it, then copy the printed widths into
 * src/content/milestones.ts (the page needs intrinsic dimensions).
 */
import { mkdir } from 'node:fs/promises'
import path from 'node:path'

import sharp from 'sharp'

const SRC = path.resolve('.cloud-attachments')
const OUT = path.resolve('public/images/achievements')

/** asset name -> original file (without extension) */
const MAP = {
  'hackathon-certificate': '5d980be54395056dfcb3d8765e9af6e524087676affd0b14026c633390df1d01',
  'hackathon-trophy': '9b0f733e8c6b0faea6551ed5e6e3cd7036c984480f05ea942f1b3fc1e5fc809e',
  'hackathon-stage': '46b060978d916d9e76ab9812d6d7ae6a192819bac3f283bc9fe283fdfbccf010',
  'hackathon-trophy-outdoor': '4b75a903ec4d06333fcf7e670385fa4c952200efb79140ba351e033f87398f1a',
  'hackathon-model': '4afef02539728e1b9be3f10ca57aa3767e522018e19df9a6344e42aa28f9a2b4',
  'hackathon-press': '50c4dcadd0dc129a11eae3b4f27dcfbb5e2b9cdd6aaf3d43da0e1dd4c48e147b',
  'irc-certificate': '275a6eb385e9a622dceef0d7fdf082fa7bbd806eacee21ebd29347a6617dd4bd',
  'irc-robot': '6dcfd4fc3897e78ff586941dcfc4d3b9e5da06a8b6623c8008d3d633eb844ff8',
  'irc-team': '0ac81c0ec04b30d68c5e989b1766acc37d2dd4f2f87739b547b2c90b45b99126',
  'irc-robot-detail': '6fc4b8daa56c8d6b30129489c458940ae2ee688458fb9503769032c42eef0283',
  'cbse-regional': '04f5c859d60c983ab8fff83fc23f7a6a069e0e7211ea4f105f3c727861e74172',
  'cbse-card': '2335a035932e6b0ce6553314985e0892dd5f99126437b7062b4493829760d87c',
  'cbse-fabrication': 'eb2736e8df9951e9089f64be7c9befd31516eed3a750f098d8adc2ed8f7d3bd0',
  'cbse-team': 'e6825803d574351ff03772c412e483323a096f3430191be885370d7748a2f539',
  'cbse-brochure': 'd38e0a60a7f4455b44e8f78968dfd8679498822ffe213f9abd0b18ac53c66d29',
  'cbse-booth': '58ed9c1db45287f5a96bd7165dd11998e15bfd21b352856c2ae345fbea8ef439',
  'cbse-stage': '0be4fcac79fb1a05202332dc27a05d48fcc545cc1d530873d19f683b8d3d385f',
  'cbse-national-merit': '0cc9175291fdcae6a1217221937c9f431ef1859b2a4eee73a8b8cf2a37af9c06',
  'mindspree23-team': 'a94e0c5d9843e843a3ffd146ab5c31b26d2829d5b48c1526e565a9ed3a9f7e41',
  'mindspree23-faculty': 'd94a0d123001a989bba70f3608445480abafdbe5185d3b1a9563f1badebe7a5d',
  'mindspree23-certificate': 'fc35bb39c7e257b6ce44d270bac7596cf3bf8009a896501e15d34ccd7ac6dc53',
  'mindspree24-stage': 'c4bc7a72341830d8c93eeceb6e172ec68c23163253d9fa1df185a0f689646ae6',
  'mindspree24-team': '5231926ca539a620dc4483fcb8fa3974682fc4ea1b805d5c8f1466905454a695',
  'mindspree24-demo': 'f944b495220b116c19cc1bb2beb579df0365fb2bfa27ef43b7dd2868c05b4371',
  'mindspree24-refill': '3e1800933645127cec7bc73cb05ac3af6e059a2f550250f84bedc0f1872380f5',
  'mindspree24-certificate': '2938570a05953d53d66fa608849f4e64a785bd7ea4d3869a1206de8f969e87d2',
  'samidha-press': '055e0a9238f57accbcde56a90bdd1f22da9339b29ea6aaee14ecaf5551870aed',
  'samidha-trophy': 'ba249a4a3c21a5886e824d6c2f146a185e01864e6a08af8f8700e97c4d4620dc',
  'samidha-certificate': '58940114528607ec25dbf136d73613902d6cf0031fe6acc3a084b443ae893c6e',
}

const WIDTHS = [560, 1400]

await mkdir(OUT, { recursive: true })

const report = {}

for (const [name, file] of Object.entries(MAP)) {
  const input = path.join(SRC, `${file}.webp`)
  const { width, height } = await sharp(input).rotate().metadata()
  const sizes = []

  for (const requested of WIDTHS) {
    const w = Math.min(requested, width)
    const base = sharp(input).rotate().resize({ width: w, withoutEnlargement: true })
    const meta = await base.clone().toBuffer({ resolveWithObject: true })

    await base.clone().webp({ quality: 76, effort: 5 }).toFile(path.join(OUT, `${name}-${w}.webp`))
    await base
      .clone()
      .avif({ quality: 52, effort: 4 })
      .toFile(path.join(OUT, `${name}-${w}.avif`))

    sizes.push({ width: meta.info.width, height: meta.info.height })
  }

  report[name] = sizes
}

console.log(JSON.stringify(report, null, 2))
console.log(`\nWrote ${Object.keys(MAP).length * WIDTHS.length * 2} files to ${OUT}`)
