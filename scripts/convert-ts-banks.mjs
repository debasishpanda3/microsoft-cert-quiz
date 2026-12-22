// One-off: converts the TypeScript question banks under data/ to <id>-questions.json files.
// Usage: node scripts/convert-ts-banks.mjs   (deletes each .ts file after writing its .json)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const dataDir = path.join(process.cwd(), 'data');

// bank file name (no extension) -> exam id used by the registry
const IDS = {
  'databricks-data-engineer-assoc': 'databricks-data-engineer-assoc',
  'databricks-genai-engineer': 'databricks-genai-engineer',
  'sap-s4hana-fund': 'sap-s4hana-fund',
  'sap-btp-dev': 'sap-btp-dev',
  'salesforce-ai-assoc': 'salesforce-ai-assoc',
  'salesforce-ai-spec': 'salesforce-ai-spec',
  'salesforce-admin': 'salesforce-admin',
  'servicenow-csa': 'servicenow-csa',
  'servicenow-cad': 'servicenow-cad',
  'servicenow-now-assist': 'servicenow-now-assist',
};

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]
  );
}

for (const file of walk(dataDir).filter((f) => f.endsWith('.ts'))) {
  const name = path.basename(file, '.ts');
  const examId = IDS[name];
  if (!examId) {
    console.log(`skip (not in registry): ${path.relative(process.cwd(), file)}`);
    continue;
  }
  const js = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;

  const mod = { exports: {} };
  new Function('module', 'exports', 'require', js)(mod, mod.exports, require);
  const arrays = Object.values(mod.exports).filter(Array.isArray);
  if (arrays.length !== 1) throw new Error(`${file}: expected exactly one exported array`);

  const out = path.join(path.dirname(file), `${examId}-questions.json`);
  fs.writeFileSync(out, JSON.stringify({ certificationId: examId, questions: arrays[0] }, null, 2) + '\n');
  fs.unlinkSync(file);
  console.log(`${path.relative(process.cwd(), out)}  (${arrays[0].length} questions)`);
}
