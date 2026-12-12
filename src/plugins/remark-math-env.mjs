// LaTeX-style environments for Markdown posts.
//
//   :::theorem[Euler's formula]{#thm-euler}   numbered box (shared counter with
//   ...                                        lemma, proposition, corollary, ...)
//   :::
//   :::proof ... :::                           ends with ∎
//   ::::problem{difficulty=2 topic="analysis"} numbered problem; put
//   :::hint ... ::: / :::solution ... :::      click-to-reveal parts inside it
//   ::::
//   $$ ... \label{eq-main} $$                  numbered equation
//   $\eqref{eq-main}$  $\ref{thm-euler}$  $\cref{thm-euler}$   cross-references
//   :sidenote[text]                            margin note
import { visit } from 'unist-util-visit';

const THEOREM_LIKE = {
  theorem: 'Theorem',
  lemma: 'Lemma',
  proposition: 'Proposition',
  corollary: 'Corollary',
  conjecture: 'Conjecture',
  definition: 'Definition',
  example: 'Example',
  remark: 'Remark',
  exercise: 'Exercise',
};
const REVEAL = { hint: 'Hint', solution: 'Solution', answer: 'Answer' };
const DOTS = { 1: '●○○', 2: '●●○', 3: '●●●' };

const text = (value) => ({ type: 'text', value });
const el = (hName, className, children = [], extra = {}) => ({
  type: 'mathEnvNode',
  data: { hName, hProperties: { className, ...extra } },
  children,
});
const plain = (nodes) =>
  nodes.map((n) => ('value' in n ? n.value : n.children ? plain(n.children) : '')).join('');

export default function remarkMathEnv() {
  return (tree, file) => {
    const labels = new Map();
    let envN = 0;
    let probN = 0;
    let eqN = 0;
    let snN = 0;
    const anchors = [];

    // Pass 1: number environments and equations in document order.
    visit(tree, (node, index, parent) => {
      if (node.type === 'math') {
        const ids = [];
        const before = node.value;
        // Only \label numbers equations: KaTeX would otherwise number every
        // row of align/equation/gather with its own counter.
        node.value = node.value.replace(/\\(begin|end)\{(equation|align|gather|multline)\}/g, '\\$1{$2*}');
        node.value = node.value.replace(/\\label\{([^}]+)\}/g, (_, id) => {
          const n = ++eqN;
          labels.set(id, { num: String(n), kind: 'equation', eq: true });
          ids.push(id);
          return `\\tag{${n}}`;
        });
        if (node.value !== before) {
          // remark-math keeps a copy of the TeX for rehype-katex; update it too.
          const code = node.data?.hChildren?.[0];
          if (code?.children?.[0]) code.children[0].value = node.value;
        }
        if (ids.length && parent) anchors.push({ parent, node, ids });
        return;
      }

      if (node.type === 'textDirective' || node.type === 'leafDirective') {
        if (node.name === 'sidenote' || node.name === 'sn') {
          const n = ++snN;
          const id = `sn-${n}`;
          parent.children.splice(
            index,
            1,
            el('label', ['sn-ref'], [text(String(n))], { htmlFor: id }),
            el('input', ['sn-toggle'], [], { type: 'checkbox', id, ariaLabel: `Show note ${n}` }),
            el('span', ['sidenote'], [el('span', ['sn-num'], [text(`${n}. `)]), ...node.children]),
          );
          return index + 3;
        }
        // Not a directive we know: put the text back (e.g. "ratio a:b").
        const label = node.children?.length ? `[${plain(node.children)}]` : '';
        parent.children.splice(index, 1, text(`:${node.name}${label}`));
        return index + 1;
      }

      if (node.type !== 'containerDirective') return;
      const name = node.name;
      const attrs = node.attributes || {};
      let title = null;
      if (node.children[0]?.data?.directiveLabel) title = node.children.shift().children;

      if (THEOREM_LIKE[name]) {
        const n = ++envN;
        const id = attrs.id || `${name}-${n}`;
        const display = `${THEOREM_LIKE[name]} ${n}`;
        labels.set(id, { num: String(n), kind: THEOREM_LIKE[name] });
        const head = [
          { type: 'strong', children: [text(display)] },
          ...(title ? [text(' ('), ...title, text(')')] : []),
          text('. '),
        ];
        prependHead(node, el('span', ['env-head'], head));
        node.data = { hName: 'div', hProperties: { className: ['env', `env-${name}`], id } };
      } else if (name === 'proof') {
        const head = title ? [{ type: 'emphasis', children: title }] : [{ type: 'emphasis', children: [text('Proof')] }];
        prependHead(node, el('span', ['env-head'], [...head, text('. ')]));
        node.data = { hName: 'div', hProperties: { className: ['env', 'env-proof'] } };
      } else if (name === 'problem') {
        const n = ++probN;
        const id = attrs.id || `problem-${n}`;
        labels.set(id, { num: String(n), kind: 'Problem' });
        const meta = [attrs.topic, DOTS[attrs.difficulty] && `difficulty ${DOTS[attrs.difficulty]}`]
          .filter(Boolean)
          .join(' · ');
        const header = el('div', ['problem-head'], [
          el('span', ['problem-label'], [text(`Problem ${n}`), ...(title ? [text(' · '), ...title] : [])]),
          ...(meta ? [el('span', ['problem-meta'], [text(meta)])] : []),
        ]);
        node.children.unshift(header);
        node.data = {
          hName: 'section',
          hProperties: { className: ['problem'], id, dataTopic: attrs.topic, dataDifficulty: attrs.difficulty },
        };
      } else if (REVEAL[name]) {
        node.children.unshift(el('summary', [], title || [text(REVEAL[name])]));
        node.data = { hName: 'details', hProperties: { className: ['reveal', `reveal-${name}`] } };
      } else {
        // Any other name becomes a callout box, e.g. :::note or :::warning
        if (title) node.children.unshift(el('p', ['callout-title'], title));
        node.data = { hName: 'div', hProperties: { className: ['callout', `callout-${name}`] } };
      }
    });

    // Anchors so equation references can link to them.
    for (const { parent, node, ids } of anchors) {
      const i = parent.children.indexOf(node);
      parent.children.splice(i, 0, ...ids.map((id) => el('span', ['eq-anchor'], [], { id })));
    }

    // Pass 2: resolve $\ref{..}$, $\eqref{..}$ and $\cref{..}$.
    visit(tree, 'inlineMath', (node, index, parent) => {
      const m = /^\s*\\(eqref|ref|cref|Cref)\{([^}]+)\}\s*$/.exec(node.value);
      if (!m) return;
      const [, cmd, id] = m;
      const target = labels.get(id);
      if (!target) file.message(`Unknown reference "${id}"`, node);
      let value = '??';
      if (target) {
        if (cmd === 'eqref') value = `(${target.num})`;
        else if (cmd === 'ref') value = target.num;
        else value = target.eq ? `equation (${target.num})` : `${target.kind} ${target.num}`;
        if (cmd === 'Cref') value = value[0].toUpperCase() + value.slice(1);
      }
      parent.children[index] = {
        type: 'link',
        url: `#${id}`,
        data: { hProperties: { className: ['xref'] } },
        children: [text(value)],
      };
    });
  };
}

function prependHead(node, head) {
  const first = node.children[0];
  if (first && first.type === 'paragraph') first.children.unshift(head);
  else node.children.unshift({ type: 'paragraph', children: [head] });
}
