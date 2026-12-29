import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// WhatsApp, Facebook and the like read the HTML file, not the React page, so the links Sharan shares
// get their own copy of index.html with their own link-preview words and picture.
const SITE = 'https://www.my-lifechoices.com'
const PREVIEWS = {
  calculator: {
    title: 'Which book was written for you?',
    description: 'Enter your date of birth and see your karmic number, your own book, and every course and guide from Sharan Ji Baba.',
    image: { path: 'covers/books-spread.jpg', width: '800', height: '800' },
  },
  'free-tarot': {
    title: 'Your Free Vedic Tarot reading',
    description: 'Twelve cards, one for each house of your birth chart, read through your own birth sky and numbers. With Sharan Ji Baba, for a limited time.',
    image: { path: 'covers/free-tarot-preview.jpg', width: '1200', height: '630' },
  },
}

function linkPreviews() {
  let outDir
  return {
    name: 'link-previews',
    apply: 'build',
    configResolved(config) { outDir = config.build.outDir },
    async closeBundle() {
      const html = await readFile(join(outDir, 'index.html'), 'utf8')
      for (const [page, { title, description, image }] of Object.entries(PREVIEWS)) {
        const values = {
          'og:url': `${SITE}/${page}`,
          'og:title': title.replace('&', '&amp;'),
          'og:description': description,
          'og:image': `${SITE}/${image.path}`,
          'og:image:width': image.width,
          'og:image:height': image.height,
        }
        let out = html
        for (const [property, content] of Object.entries(values)) {
          const next = out.replace(new RegExp(`(<meta property="${property}" content=")[^"]*`), (_, start) => start + content)
          if (next === out) throw new Error(`link-previews: ${property} is missing from index.html`)
          out = next
        }
        await mkdir(join(outDir, page), { recursive: true })
        await writeFile(join(outDir, page, 'index.html'), out)
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  base: '/',
  plugins: [react(), linkPreviews()],
})
