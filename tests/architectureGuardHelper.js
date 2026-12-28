import fs from 'node:fs';
import path from 'node:path';

export const JS_EXTS = new Set(['.js', '.jsx', '.ts', '.tsx']);
export const STYLE_JS_EXTS = new Set(['.js', '.jsx']);

/**
 * Strip // and /* *\/ comments while keeping string/template literals intact
 * (so // inside URLs or strings is never treated as a comment) and preserving
 * exact line numbers by replacing comment chars with spaces.
 */
export function stripCommentsPreserveLines(code) {
  let out = '';
  let i = 0;
  const len = code.length;
  // Tracks nested `${ ... }` brace depth inside template literals.
  const templateBraceStack = [];
  let inTemplate = false;

  while (i < len) {
    const ch = code[i];
    const next = code[i + 1];

    if (inTemplate) {
      if (ch === '\\') {
        out += code.slice(i, i + 2);
        i += 2;
        continue;
      }
      if (ch === '`') {
        out += ch;
        inTemplate = false;
        i += 1;
        continue;
      }
      if (ch === '$' && next === '{') {
        out += '${';
        templateBraceStack.push(0);
        inTemplate = false;
        i += 2;
        continue;
      }
      out += ch;
      i += 1;
      continue;
    }

    if (ch === '/' && next === '/') {
      out += '  ';
      i += 2;
      while (i < len && code[i] !== '\n') {
        out += ' ';
        i += 1;
      }
      continue;
    }

    if (ch === '/' && next === '*') {
      out += '  ';
      i += 2;
      while (i < len && !(code[i] === '*' && code[i + 1] === '/')) {
        out += code[i] === '\n' ? '\n' : ' ';
        i += 1;
      }
      if (i < len) {
        out += '  ';
        i += 2;
      }
      continue;
    }

    if (ch === '\'' || ch === '"') {
      const quote = ch;
      out += ch;
      i += 1;
      while (i < len) {
        // An apostrophe in JSX text is not a string: never read past the end of the line.
        if (code[i] === '\n') break;
        if (code[i] === '\\') {
          out += code.slice(i, i + 2);
          i += 2;
          continue;
        }
        out += code[i];
        if (code[i] === quote) {
          i += 1;
          break;
        }
        i += 1;
      }
      continue;
    }

    if (ch === '`') {
      out += ch;
      inTemplate = true;
      i += 1;
      continue;
    }

    if (templateBraceStack.length > 0) {
      if (ch === '{') {
        templateBraceStack[templateBraceStack.length - 1] += 1;
      } else if (ch === '}') {
        if (templateBraceStack[templateBraceStack.length - 1] === 0) {
          templateBraceStack.pop();
          out += ch;
          inTemplate = true;
          i += 1;
          continue;
        }
        templateBraceStack[templateBraceStack.length - 1] -= 1;
      }
    }

    out += ch;
    i += 1;
  }

  return out;
}

/**
 * Replace contents of '...', "...", and `...` literals with spaces (preserving
 * quotes and newlines) so identifier/global scans ignore text inside strings.
 */
export function maskStringsPreserveLines(codeNoComments) {
  let out = '';
  let i = 0;
  const len = codeNoComments.length;
  const templateBraceStack = [];
  let inTemplate = false;

  while (i < len) {
    const ch = codeNoComments[i];
    const next = codeNoComments[i + 1];

    if (inTemplate) {
      if (ch === '\\') {
        out += codeNoComments[i + 1] === '\n' ? ' \n' : '  ';
        i += 2;
        continue;
      }
      if (ch === '`') {
        out += '`';
        inTemplate = false;
        i += 1;
        continue;
      }
      if (ch === '$' && next === '{') {
        out += '${';
        templateBraceStack.push(0);
        inTemplate = false;
        i += 2;
        continue;
      }
      out += ch === '\n' ? '\n' : ' ';
      i += 1;
      continue;
    }

    if (ch === '\'' || ch === '"') {
      const quote = ch;
      out += quote;
      i += 1;
      while (i < len) {
        if (codeNoComments[i] === '\n') break;
        if (codeNoComments[i] === '\\') {
          out += codeNoComments[i + 1] === '\n' ? ' \n' : '  ';
          i += 2;
          continue;
        }
        if (codeNoComments[i] === quote) {
          out += quote;
          i += 1;
          break;
        }
        out += codeNoComments[i] === '\n' ? '\n' : ' ';
        i += 1;
      }
      continue;
    }

    if (ch === '`') {
      out += '`';
      inTemplate = true;
      i += 1;
      continue;
    }

    if (templateBraceStack.length > 0) {
      if (ch === '{') {
        templateBraceStack[templateBraceStack.length - 1] += 1;
      } else if (ch === '}') {
        if (templateBraceStack[templateBraceStack.length - 1] === 0) {
          templateBraceStack.pop();
          out += '}';
          inTemplate = true;
          i += 1;
          continue;
        }
        templateBraceStack[templateBraceStack.length - 1] -= 1;
      }
    }

    out += ch;
    i += 1;
  }

  return out;
}

export function lineNumberAt(text, index) {
  let line = 1;
  for (let i = 0; i < index; i += 1) {
    if (text.charCodeAt(i) === 10) line += 1;
  }
  return line;
}

export function toPosix(filePath) {
  return filePath.split(path.sep).join('/');
}

export function walkFiles(dir, exts) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, exts));
    } else if (exts.has(path.extname(entry.name))) {
      results.push(full);
    }
  }
  return results.sort();
}

function makeViolation(rule, file, line, detail, fix) {
  return {
    rule,
    file: toPosix(file),
    line,
    message: `[${rule}] ${toPosix(file)}:${line} — ${detail}. Fix: ${fix}`,
  };
}

function resolveImportToSrcRelative(absFile, specifier, repoRoot) {
  if (specifier.startsWith('@/')) {
    return toPosix(path.join('src', specifier.slice(2)));
  }
  if (specifier.startsWith('.')) {
    const resolved = path.resolve(path.dirname(absFile), specifier);
    return toPosix(path.relative(repoRoot, resolved));
  }
  return null;
}

const IMPORT_RE =
  /(?:\b(?:import|export)\s+(?:[\s\S]*?\s+from\s+)?['"]([^'"]+)['"]|\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)|\brequire\s*\(\s*['"]([^'"]+)['"]\s*\))/g;
const FORBIDDEN_GLOBAL_RE = /(?<=globalThis\??\.|(?<![.\w$]))(document|window|localStorage|fetch)\b/g;

export function checkLogicBoundary(absFile, code, repoRoot) {
  const rule = 'logic-boundary';
  const relFile = path.relative(repoRoot, absFile);
  const noComments = stripCommentsPreserveLines(code);
  const noStrings = maskStringsPreserveLines(noComments);
  const violations = [];

  for (const match of noComments.matchAll(IMPORT_RE)) {
    const specifier = match[1] ?? match[2] ?? match[3];
    const line = lineNumberAt(noComments, match.index);
    const isReact =
      specifier === 'react' ||
      specifier === 'react-dom' ||
      specifier.startsWith('react/') ||
      specifier.startsWith('react-dom/');
    if (isReact) {
      violations.push(
        makeViolation(
          rule,
          relFile,
          line,
          `forbidden import "${specifier}" in logic layer`,
          'move React code to src/ui/ or src/App.jsx'
        )
      );
      continue;
    }
    const target = resolveImportToSrcRelative(absFile, specifier, repoRoot);
    if (target && (target.startsWith('src/ui/') || target === 'src/ui')) {
      violations.push(
        makeViolation(
          rule,
          relFile,
          line,
          `logic imports UI module "${specifier}" (${target})`,
          'keep src/logic/ pure; pass data from composition or src/ui/'
        )
      );
    } else if (target && (target.startsWith('src/io/') || target === 'src/io')) {
      violations.push(
        makeViolation(
          rule,
          relFile,
          line,
          `logic imports IO module "${specifier}" (${target})`,
          'perform storage/IO in src/io/ and pass plain data into src/logic/'
        )
      );
    }
  }

  for (const match of noStrings.matchAll(FORBIDDEN_GLOBAL_RE)) {
    const line = lineNumberAt(noStrings, match.index);
    const globalName = match[1];
    violations.push(
      makeViolation(
        rule,
        relFile,
        line,
        `forbidden browser global "${globalName}" in logic layer`,
        'move browser/network/storage access to src/io/ or src/ui/'
      )
    );
  }

  return violations;
}

const THAI_CHAR_RE = /[\u0E00-\u0E7F]/;

export function checkThaiOnlyInStrings(absFile, code, repoRoot) {
  const rule = 'thai-only-in-strings';
  const relFile = toPosix(path.relative(repoRoot, absFile));
  if (relFile === 'src/config/strings.js') return [];

  const noComments = stripCommentsPreserveLines(code);
  const lines = noComments.split('\n');
  const violations = [];
  for (let i = 0; i < lines.length; i += 1) {
    if (THAI_CHAR_RE.test(lines[i])) {
      violations.push(
        makeViolation(
          rule,
          relFile,
          i + 1,
          'Thai character (U+0E00–U+0E7F) outside src/config/strings.js',
          'move user-facing Thai text to src/config/strings.js and reference STRINGS.<KEY>'
        )
      );
    }
  }
  return violations;
}

const COLOR_LITERAL_RE =
  /(?<![&\w/])#[0-9a-fA-F]{3}(?:[0-9a-fA-F]|[0-9a-fA-F]{3}|[0-9a-fA-F]{5})?\b|\b(?:rgba?|hsla?)\s*\(/g;

export function checkColorLiterals(absFile, code, repoRoot) {
  const rule = 'color-literals-only-in-colors';
  const relFile = toPosix(path.relative(repoRoot, absFile));
  if (relFile === 'src/config/colors.js') return [];

  const noComments = stripCommentsPreserveLines(code);
  const violations = [];
  for (const match of noComments.matchAll(COLOR_LITERAL_RE)) {
    const line = lineNumberAt(noComments, match.index);
    violations.push(
      makeViolation(
        rule,
        relFile,
        line,
        `color literal "${match[0]}" outside src/config/colors.js`,
        'move the color literal to src/config/colors.js (or src/index.css theme variables) and use a token'
      )
    );
  }
  return violations;
}

const TYPOGRAPHY_LITERAL_RE =
  /\b(?:fontSize|fontFamily)\s*:\s*(?:'(?!var\(--)[^']*'|"(?!var\(--)[^"]*"|`(?!var\(--)[^`]*`|-?\d+(?:\.\d+)?)|\b(?:fontSize|fontFamily)\s*=\s*(?:'(?!var\(--)[^']*'|"(?!var\(--)[^"]*"|\{\s*(?:'(?!var\(--)[^']*'|"(?!var\(--)[^"]*"|`(?!var\(--)[^`]*`|-?\d+(?:\.\d+)?))/g;

export function checkTypographyLiterals(absFile, code, repoRoot) {
  const rule = 'typography-literals-only-in-typography';
  const relFile = toPosix(path.relative(repoRoot, absFile));
  if (relFile === 'src/config/typography.js') return [];

  const noComments = stripCommentsPreserveLines(code);
  const violations = [];
  for (const match of noComments.matchAll(TYPOGRAPHY_LITERAL_RE)) {
    const line = lineNumberAt(noComments, match.index);
    violations.push(
      makeViolation(
        rule,
        relFile,
        line,
        `literal font setting "${match[0]}" outside src/config/typography.js`,
        'move literal fontSize/fontFamily to src/config/typography.js (or src/index.css) and reference a token'
      )
    );
  }
  return violations;
}

const STRINGS_ACCESS_RE = /\bSTRINGS((?:\??\.[A-Za-z_$][\w$]*|\[\s*['"][^'"]+['"]\s*\])+)/g;
const SEGMENT_RE = /\??\.([A-Za-z_$][\w$]*)|\[\s*['"]([^'"]+)['"]\s*\]/g;

export function checkStringsKeys(absFile, code, repoRoot, stringsObj) {
  const rule = 'strings-key-exists';
  const relFile = toPosix(path.relative(repoRoot, absFile));
  const noComments = stripCommentsPreserveLines(code);
  const noStrings = maskStringsPreserveLines(noComments);
  const violations = [];

  for (const match of noStrings.matchAll(STRINGS_ACCESS_RE)) {
    const line = lineNumberAt(noStrings, match.index);
    const rawAccess = noComments.slice(match.index, match.index + match[0].length);
    let current = stringsObj;
    let walked = 'STRINGS';
    for (const seg of rawAccess.slice('STRINGS'.length).matchAll(SEGMENT_RE)) {
      const key = seg[1] ?? seg[2];
      walked += `.${key}`;
      if (current === null || typeof current !== 'object' || !Object.prototype.hasOwnProperty.call(current, key)) {
        violations.push(
          makeViolation(
            rule,
            relFile,
            line,
            `unknown strings key "${walked}"`,
            'add the key to src/config/strings.js or fix the property name'
          )
        );
        break;
      }
      current = current[key];
    }
  }

  return violations;
}

export function groupCountsByRuleAndFile(violations) {
  const counts = {};
  for (const v of violations) {
    counts[v.rule] ??= {};
    counts[v.rule][v.file] = (counts[v.rule][v.file] ?? 0) + 1;
  }
  return counts;
}

/**
 * Enforce a ratchet-only baseline keyed by baseline[rule][file] = count.
 * Never writes the baseline file. Fails on new files, higher counts, AND lower counts.
 */
export function evaluateBaseline(violations, baseline) {
  const actualByRule = groupCountsByRuleAndFile(violations);
  const allRules = new Set([...Object.keys(baseline), ...Object.keys(actualByRule)]);
  const errors = [];

  for (const rule of [...allRules].sort()) {
    const expectedFiles = baseline[rule] ?? {};
    const actualFiles = actualByRule[rule] ?? {};
    const allFiles = new Set([...Object.keys(expectedFiles), ...Object.keys(actualFiles)]);

    for (const file of [...allFiles].sort()) {
      const expected = expectedFiles[file] ?? 0;
      const actual = actualFiles[file] ?? 0;
      if (actual > expected) {
        const samples = violations
          .filter((v) => v.rule === rule && v.file === file)
          .map((v) => `  ${v.message}`)
          .join('\n');
        const reason = expected === 0 ? 'new violation file' : `count rose from ${expected} to ${actual}`;
        errors.push(`[${rule}] ${file}: ${reason} (baseline ${expected})\n${samples}`);
      } else if (actual < expected) {
        errors.push(
          `[${rule}] ${file}: count fell from ${expected} to ${actual} — lower baseline[${rule}][${file}] to ${actual}` +
            (actual === 0 ? ' (or remove the entry)' : '') +
            ' in tests/fixtures/architecture/baseline.json'
        );
      }
    }
  }

  return errors;
}
