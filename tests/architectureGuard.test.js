import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import STRINGS from '../src/config/strings.js';
import {
  JS_EXTS,
  STYLE_JS_EXTS,
  walkFiles,
  checkLogicBoundary,
  checkThaiOnlyInStrings,
  checkColorLiterals,
  checkTypographyLiterals,
  checkStringsKeys,
  evaluateBaseline,
} from './architectureGuardHelper.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const srcRoot = path.join(repoRoot, 'src');
const fixtureDir = path.join(__dirname, 'fixtures', 'architecture');
const baselinePath = path.join(fixtureDir, 'baseline.json');

const read = (filePath) => fs.readFileSync(filePath, 'utf8');
const baseline = JSON.parse(read(baselinePath));

describe('architectureGuard', () => {
  it('[TC-ARCH-GUARD-001][BE-BL] scans every layer with a non-zero file count', () => {
    const layers = {
      logic: walkFiles(path.join(srcRoot, 'logic'), JS_EXTS),
      config: walkFiles(path.join(srcRoot, 'config'), JS_EXTS),
      io: walkFiles(path.join(srcRoot, 'io'), JS_EXTS),
      ui: walkFiles(path.join(srcRoot, 'ui'), JS_EXTS),
      srcJs: walkFiles(srcRoot, STYLE_JS_EXTS),
    };
    for (const [layer, files] of Object.entries(layers)) {
      expect(files.length, `expected ${layer} layer to have scanned files`).toBeGreaterThan(0);
    }
  });

  it('[TC-ARCH-GUARD-002][BE-BL] enforces all architecture rules against the checked-in baseline', () => {
    const logicFiles = walkFiles(path.join(srcRoot, 'logic'), JS_EXTS);
    const allSrcFiles = walkFiles(srcRoot, JS_EXTS);
    const styleJsFiles = walkFiles(srcRoot, STYLE_JS_EXTS);

    const violations = [
      ...logicFiles.flatMap((f) => checkLogicBoundary(f, read(f), repoRoot)),
      ...allSrcFiles.flatMap((f) => checkThaiOnlyInStrings(f, read(f), repoRoot)),
      ...styleJsFiles.flatMap((f) => checkColorLiterals(f, read(f), repoRoot)),
      ...styleJsFiles.flatMap((f) => checkTypographyLiterals(f, read(f), repoRoot)),
      ...allSrcFiles.flatMap((f) => checkStringsKeys(f, read(f), repoRoot, STRINGS)),
    ];

    const errors = evaluateBaseline(violations, baseline);
    expect(errors, errors.join('\n\n')).toEqual([]);
  });

  it('[TC-ARCH-GUARD-003][BE-BL] negative controls: catches bad fixtures and accepts good fixtures', () => {
    // 1. logic-boundary
    const logicBad = path.join(fixtureDir, 'logic-bad.js');
    const logicGood = path.join(fixtureDir, 'logic-good.js');
    const logicBadViolations = checkLogicBoundary(logicBad, read(logicBad), repoRoot);
    expect(logicBadViolations).toHaveLength(10);
    expect(logicBadViolations.map((v) => v.line)).toEqual([1, 2, 3, 6, 7, 9, 9, 9, 9, 11]);
    expect(logicBadViolations.every((v) => v.message.includes('logic-boundary') && v.message.includes('Fix:'))).toBe(true);
    expect(checkLogicBoundary(logicGood, read(logicGood), repoRoot)).toEqual([]);

    // 2. thai-only-in-strings
    const thaiBad = path.join(fixtureDir, 'thai-bad.js');
    const thaiGood = path.join(fixtureDir, 'thai-good.js');
    const thaiBadViolations = checkThaiOnlyInStrings(thaiBad, read(thaiBad), repoRoot);
    expect(thaiBadViolations).toHaveLength(1);
    expect(thaiBadViolations[0].line).toBe(2);
    expect(checkThaiOnlyInStrings(thaiGood, read(thaiGood), repoRoot)).toEqual([]);

    // 3. color-literals-only-in-colors
    const colorBad = path.join(fixtureDir, 'color-bad.jsx');
    const colorGood = path.join(fixtureDir, 'color-good.jsx');
    const colorBadViolations = checkColorLiterals(colorBad, read(colorBad), repoRoot);
    expect(colorBadViolations).toHaveLength(3);
    expect(colorBadViolations.map((v) => v.line)).toEqual([1, 2, 3]);
    expect(checkColorLiterals(colorGood, read(colorGood), repoRoot)).toEqual([]);

    // 4. typography-literals-only-in-typography
    const typeBad = path.join(fixtureDir, 'typography-bad.jsx');
    const typeGood = path.join(fixtureDir, 'typography-good.jsx');
    const typeBadViolations = checkTypographyLiterals(typeBad, read(typeBad), repoRoot);
    expect(typeBadViolations).toHaveLength(2);
    expect(typeBadViolations.every((v) => v.line === 2)).toBe(true);
    expect(checkTypographyLiterals(typeGood, read(typeGood), repoRoot)).toEqual([]);

    // 5. strings-key-exists
    const stringsBad = path.join(fixtureDir, 'strings-bad.js');
    const stringsGood = path.join(fixtureDir, 'strings-good.js');
    const stringsBadViolations = checkStringsKeys(stringsBad, read(stringsBad), repoRoot, STRINGS);
    expect(stringsBadViolations).toHaveLength(3);
    expect(stringsBadViolations.map((v) => v.line)).toEqual([3, 4, 6]);
    expect(checkStringsKeys(stringsGood, read(stringsGood), repoRoot, STRINGS)).toEqual([]);
  });

  it('[TC-ARCH-GUARD-004][BE-BL] baseline ratchet fails when counts rise, add a file, or fall', () => {
    const sampleBaseline = { 'thai-only-in-strings': { 'src/a.js': 2 } };
    const rose = evaluateBaseline(
      [
        { rule: 'thai-only-in-strings', file: 'src/a.js', line: 1, message: 'm1' },
        { rule: 'thai-only-in-strings', file: 'src/a.js', line: 2, message: 'm2' },
        { rule: 'thai-only-in-strings', file: 'src/a.js', line: 3, message: 'm3' },
      ],
      sampleBaseline
    );
    expect(rose[0]).toContain('count rose from 2 to 3');

    const newFile = evaluateBaseline(
      [
        { rule: 'thai-only-in-strings', file: 'src/a.js', line: 1, message: 'm1' },
        { rule: 'thai-only-in-strings', file: 'src/a.js', line: 2, message: 'm2' },
        { rule: 'thai-only-in-strings', file: 'src/b.js', line: 1, message: 'm3' },
      ],
      sampleBaseline
    );
    expect(newFile[0]).toContain('new violation file');

    const fell = evaluateBaseline(
      [{ rule: 'thai-only-in-strings', file: 'src/a.js', line: 1, message: 'm1' }],
      sampleBaseline
    );
    expect(fell[0]).toContain('lower baseline');
  });
});
