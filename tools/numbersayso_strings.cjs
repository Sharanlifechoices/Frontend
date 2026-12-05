// Lists the text pieces in the NumberSaySo app's scripts (string literals and template-literal text), with their
// positions in the page, so tools/build_numbersayso.py can swap in translations without touching the code.
// Usage: node tools/numbersayso_strings.cjs <page.html>   (prints JSON to stdout)
const fs = require('fs')
const acorn = require('acorn')
const html = fs.readFileSync(process.argv[2], 'utf8')
const out = []
const re = /<script>([\s\S]*?)<\/script>/g
let m
while ((m = re.exec(html))) {
  const base = m.index + '<script>'.length
  const ast = acorn.parse(m[1], { ecmaVersion: 2022 })
  const walk = (n, parent, key) => {
    if (!n || typeof n.type !== 'string') return
    if (n.type === 'Literal' && typeof n.value === 'string' && !(parent && parent.type === 'Property' && key === 'key')) {
      out.push({ kind: 's', start: base + n.start, end: base + n.end, text: n.value, quote: m[1][n.start] })
    }
    if (n.type === 'TemplateElement') out.push({ kind: 't', start: base + n.start, end: base + n.end, text: n.value.raw })
    for (const k of Object.keys(n)) {
      const v = n[k]
      if (Array.isArray(v)) v.forEach((c) => walk(c, n, k))
      else if (v && typeof v.type === 'string') walk(v, n, k)
    }
  }
  walk(acorn.parse(m[1], { ecmaVersion: 2022 }), null, null)
}
process.stdout.write(JSON.stringify(out))
