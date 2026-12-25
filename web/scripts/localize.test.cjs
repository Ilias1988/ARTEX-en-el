const {test} = require('node:test');
const assert = require('node:assert/strict');
const ts = require('typescript');
const {transform} = require('./localize.cjs');
test('localizes text, quoted attributes and interpolation without changing API identifiers', () => {
  const source = 'const api="/api/tasks"; const status="running"; const x=<p title="密码">登录{`共 ${count} 个`}</p>;';
  const out = transform(source, 'sample.tsx', {'密码':'Κωδικός "πρόσβασης"', '登录':'Σύνδεση', '共 {0} 个':'Σύνολο {0}'}).replace(/\\u([0-9a-f]{4})/gi, (_,hex)=>String.fromCharCode(parseInt(hex,16)));
  assert.match(out, /Σύνδεση/);
  assert.match(out, /Σύνολο \$\{count\}/);
  assert.match(out, /"\/api\/tasks"/);
  assert.match(out, /"running"/);
  const parsed = ts.createSourceFile('sample.tsx', out, ts.ScriptTarget.Latest, true);
  assert.equal(parsed.parseDiagnostics.length, 0);
});
test('rejects missing or duplicated template parameters', () => {
  for (const bad of ['Total', '{0}{0}']) assert.throws(() => transform('const x=`共 ${count} 个`;', 'sample.ts', {'共 {0} 个':bad}), /interpolation/);
});
test('records untranslated text explicitly', () => {
  const missing = new Set();
  transform('const x="密码";', 'sample.ts', {}, missing);
  assert.deepEqual([...missing], ['密码']);
});
