// A small BibTeX reader: enough for papers exported from arXiv,
// MathSciNet, Google Scholar or a DOI lookup.

/**
 * @param {string} src
 * @returns {{ type: string; key: string; fields: Record<string, string | undefined>; raw: string }[]}
 */
export function parseBibtex(src) {
  const entries = [];
  let i = 0;
  while ((i = src.indexOf('@', i)) !== -1) {
    const start = i;
    const head = /^@(\w+)\s*[{(]\s*/.exec(src.slice(i));
    if (!head) {
      i++;
      continue;
    }
    const type = head[1].toLowerCase();
    i += head[0].length;
    if (type === 'comment' || type === 'preamble' || type === 'string') {
      i = skipBalanced(src, start + head[0].length - 1);
      continue;
    }
    const comma = src.indexOf(',', i);
    if (comma === -1) break;
    const key = src.slice(i, comma).trim();
    i = comma + 1;
    const fields = {};
    for (;;) {
      while (i < src.length && /[\s,]/.test(src[i])) i++;
      if (i >= src.length || src[i] === '}' || src[i] === ')') {
        i++;
        break;
      }
      const f = /^([\w:.-]+)\s*=\s*/.exec(src.slice(i));
      if (!f) break;
      i += f[0].length;
      let value;
      if (src[i] === '{') {
        const end = skipBalanced(src, i);
        value = src.slice(i + 1, end - 1);
        i = end;
      } else if (src[i] === '"') {
        let j = i + 1;
        let depth = 0;
        for (; j < src.length; j++) {
          if (src[j] === '{') depth++;
          else if (src[j] === '}') depth--;
          else if (src[j] === '"' && depth === 0) break;
        }
        value = src.slice(i + 1, j);
        i = j + 1;
      } else {
        value = /^[^,}\s]*/.exec(src.slice(i))[0];
        i += value.length;
      }
      fields[f[1].toLowerCase()] = value.replace(/\s+/g, ' ').trim();
    }
    entries.push({ type, key, fields, raw: src.slice(start, i).trim() });
  }
  return entries;
}

function skipBalanced(src, open) {
  let depth = 0;
  for (let j = open; j < src.length; j++) {
    if (src[j] === '\\') {
      j++;
      continue;
    }
    if (src[j] === '{' || src[j] === '(') depth++;
    else if (src[j] === '}' || src[j] === ')') {
      depth--;
      if (depth === 0) return j + 1;
    }
  }
  return src.length;
}

const ACCENTS = { '"': '̈', "'": '́', '`': '̀', '^': '̂', '~': '̃', '=': '̄', '.': '̇', c: '̧', v: '̌', u: '̆', H: '̋' };

// Turn LaTeX text (outside $...$) into plain Unicode.
export function latexToText(s) {
  return s
    .replace(/\\([cvuH])\s*\{(\w)\}|\\([cvuH])\s+(\w)/g, (_, a, b, c, d) => (b || d) + ACCENTS[a || c])
    .replace(/\\(["'`^~=.])\s*\{?(\w)\}?/g, (_, a, b) => b + ACCENTS[a])
    .replace(/\\ss\b/g, 'ß')
    .replace(/\\([oO]|ae|AE|l|L)\b/g, (_, c) => ({ o: 'ø', O: 'Ø', ae: 'æ', AE: 'Æ', l: 'ł', L: 'Ł' })[c])
    .replace(/\\&/g, '&')
    .replace(/---/g, '—')
    .replace(/--/g, '–')
    .replace(/~/g, ' ')
    .replace(/\\(textit|emph|textbf|mathrm|textrm|url)\{([^}]*)\}/g, '$2')
    .replace(/[{}]/g, '')
    .normalize('NFC');
}

// "Bhattarai, Nischal and Doe, J." -> ["Nischal Bhattarai", "J. Doe"]
export function splitAuthors(s = '') {
  return s
    .split(/\s+and\s+/)
    .map((a) => {
      const name = latexToText(a.trim());
      const [last, first] = name.split(/\s*,\s*/);
      return first ? `${first} ${last}` : last;
    })
    .filter(Boolean);
}
