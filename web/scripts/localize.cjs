/* Build-time localization keeps backend identifiers and source provenance intact.
 * No translation service is contacted by the build or the running application. */
const ts = require('typescript');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const han = /\p{Script=Han}/u;
const keyOf = n => ts.isTemplateExpression(n)
  ? n.head.text + n.templateSpans.map((s, i) => `{${i}}${s.literal.text}`).join('')
  : ts.isJsxText(n) ? n.text.replace(/\s+/g, ' ').trim() : n.text;

function transform(source, filename, catalog, missing = new Set()) {
  const parsed = ts.createSourceFile(filename, source, ts.ScriptTarget.Latest, true);
  const result = ts.transform(parsed, [context => {
    const f = context.factory;
    function visit(n) {
      if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) || ts.isJsxText(n) || ts.isTemplateExpression(n)) {
        const key = keyOf(n);
        const translated = catalog[key];
        if (translated === undefined && han.test(key || '')) missing.add(key);
        if (translated !== undefined) {
          if (ts.isTemplateExpression(n)) {
            const parts = translated.split(/\{(\d+)\}/g);
            const spans = [];
            const ids = parts.filter((_, i) => i % 2).map(Number);
            if (ids.length !== n.templateSpans.length || new Set(ids).size !== ids.length || ids.some(i => !n.templateSpans[i])) {
              throw new Error(`Invalid interpolation in ${filename}: ${key}`);
            }
            for (let i = 1; i < parts.length; i += 2) {
              spans.push(f.createTemplateSpan(ts.visitNode(n.templateSpans[Number(parts[i])].expression, visit),
                i + 2 >= parts.length ? f.createTemplateTail(parts[i + 1]) : f.createTemplateMiddle(parts[i + 1])));
            }
            return f.createTemplateExpression(f.createTemplateHead(parts[0]), spans);
          }
          const value = f.createStringLiteral(translated);
          if (ts.isJsxText(n)) return f.createJsxExpression(undefined, value);
          if (n.parent && ts.isJsxAttribute(n.parent)) return f.createJsxExpression(undefined, value);
          return value;
        }
      }
      return ts.visitEachChild(n, visit, context);
    }
    return node => ts.visitNode(node, visit);
  }]);
  const output = ts.createPrinter({newLine: ts.NewLineKind.LineFeed}).printFile(result.transformed[0]);
  result.dispose();
  return output;
}

function prepare(locale) {
  if (!['en', 'el'].includes(locale)) throw new Error('Supported locales: en, el');
  const dest = path.join(root, '.localized', locale);
  fs.mkdirSync(dest, {recursive: true});
  const catalog = JSON.parse(fs.readFileSync(path.join(root, 'locales', `${locale}.json`), 'utf8'));
  const missing = new Set();
  for (const name of ['src', 'public']) {
    const target = path.resolve(dest, name);
    if (!target.startsWith(path.resolve(root, '.localized') + path.sep)) throw new Error('Invalid generated directory');
    fs.rmSync(target, {recursive: true, force: true});
    fs.cpSync(path.join(root, name), target, {recursive: true});
  }
  for (const name of ['package.json', 'tsconfig.json', 'next.config.mjs', 'postcss.config.mjs']) {
    if (fs.existsSync(path.join(root, name))) fs.copyFileSync(path.join(root, name), path.join(dest, name));
  }
  const modules = path.join(dest, 'node_modules');
  if (!fs.existsSync(modules)) fs.symlinkSync(path.join(root, 'node_modules'), modules, process.platform === 'win32' ? 'junction' : 'dir');
  function walk(dir) {
    for (const ent of fs.readdirSync(dir, {withFileTypes: true})) {
      const file = path.join(dir, ent.name);
      if (ent.isDirectory()) { if (ent.name !== 'mock') walk(file); }
      else if (/\.tsx?$/.test(file)) fs.writeFileSync(file, transform(fs.readFileSync(file, 'utf8'), file, catalog, missing));
    }
  }
  walk(path.join(dest, 'src'));
  console.log(`${locale}: ${Object.keys(catalog).length} translations; ${missing.size} untranslated source messages`);
  if (missing.size) {
    fs.writeFileSync(path.join(dest, 'untranslated.json'), JSON.stringify([...missing], null, 2));
    throw new Error(`Missing ${locale} translations; see ${dest}/untranslated.json`);
  }
  return dest;
}

if (require.main === module) {
  const mode = process.argv[2] || 'build';
  const locales = mode === 'dev' || mode === 'prepare' ? [process.env.ARTEX_UI_LOCALE || 'en'] : ['en', 'el'];
  for (const locale of locales) {
    const dest = prepare(locale);
    if (mode === 'prepare') continue;
    const env = {...process.env, NEXT_PUBLIC_UI_LOCALE: locale, NEXT_TELEMETRY_DISABLED: '1', ARTEX_WEB_ROOT: root};
    if (mode === 'build') { env.NEXT_EXPORT = '1'; env.ARTEX_ASSET_PREFIX = `/${locale}`; }
    const result = spawnSync(process.execPath, [require.resolve('next/dist/bin/next'), mode === 'dev' ? 'dev' : 'build', ...(mode === 'dev' ? process.argv.slice(3) : [])], {cwd: dest, env, stdio: 'inherit'});
    if (result.status !== 0) process.exit(result.status || 1);
    if (mode === 'build') {
      const target = path.resolve(root, 'out', locale);
      if (!target.startsWith(path.resolve(root, 'out') + path.sep)) throw new Error('Invalid output directory');
      fs.rmSync(target, {recursive: true, force: true});
      fs.cpSync(path.join(dest, 'out'), target, {recursive: true});
    }
  }
}
module.exports = {transform, keyOf};
