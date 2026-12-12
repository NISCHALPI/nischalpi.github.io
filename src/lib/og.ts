// Link-preview images (1200×630 PNG), made at build time with satori + resvg.
import fs from 'node:fs';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

const font = (p: string) => fs.readFileSync(`node_modules/@fontsource/${p}`);
const fonts = [
  { name: 'Serif', data: font('stix-two-text/files/stix-two-text-latin-600-normal.woff'), weight: 600 as const },
  { name: 'Sans', data: font('inter/files/inter-latin-400-normal.woff'), weight: 400 as const },
  { name: 'Sans', data: font('inter/files/inter-latin-600-normal.woff'), weight: 600 as const },
];
// The ℵ₁ mark from public/favicon.svg, recoloured for the dark card.
const logo =
  'data:image/svg+xml;base64,' +
  Buffer.from(fs.readFileSync('public/favicon.svg', 'utf8').replace(/<style>.*<\/style>/, '<style>path{fill:#a8d8a0}</style>')).toString('base64');

type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, children?: unknown, extra: Record<string, unknown> = {}): Node => ({
  type,
  props: { style, children, ...extra },
});

export async function ogImage({ title, kicker, footer, site }: { title: string; kicker: string; footer: string; site: string }) {
  const size = title.length > 70 ? 54 : title.length > 40 ? 64 : 76;
  const tree = h(
    'div',
    {
      // satori adds padding outside width/height, so size the box to 1200×630 minus padding.
      width: 1200 - 144,
      height: 630 - 128,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '64px 72px',
      background: '#131916',
      backgroundImage: 'linear-gradient(#1b231f 1px, transparent 1px), linear-gradient(90deg, #1b231f 1px, transparent 1px)',
      backgroundSize: '48px 48px',
      color: '#e7ece4',
      fontFamily: 'Sans',
    },
    [
      h('div', { display: 'flex', alignItems: 'center', justifyContent: 'space-between' }, [
        h('img', { width: 64, height: 61 }, undefined, { src: logo, width: 64, height: 61 }),
        h('div', { display: 'flex', fontSize: 24, color: '#87928b' }, site),
      ]),
      h('div', { display: 'flex', flexDirection: 'column', gap: 24 }, [
        h('div', { display: 'flex', alignItems: 'center', gap: 16, fontSize: 22, fontWeight: 600, letterSpacing: 4, color: '#a8d8a0', textTransform: 'uppercase' }, [
          h('div', { width: 44, height: 2, background: '#a8d8a0' }),
          kicker,
        ]),
        h('div', { display: 'flex', fontFamily: 'Serif', fontWeight: 600, fontSize: size, lineHeight: 1.1, maxWidth: 1000 }, title),
      ]),
      h('div', { display: 'flex', alignItems: 'center', gap: 14, fontSize: 26, color: '#a3ada5' }, [
        h('div', { width: 12, height: 12, borderRadius: 6, background: '#f0d47c' }),
        footer,
      ]),
    ],
  );
  const svg = await satori(tree as never, { width: 1200, height: 630, fonts });
  return new Resvg(svg).render().asPng();
}
