// /og/site.png for most pages, /og/<post>.png for each post.
import type { APIRoute, GetStaticPaths } from 'astro';
import { getPosts, isoDate } from '../../lib/site';
import { ogImage } from '../../lib/og';
import { SITE } from '../../config';

export const getStaticPaths: GetStaticPaths = async () => {
  const posts = await getPosts();
  return [
    { params: { slug: 'site' }, props: { title: SITE.name, kicker: SITE.tagline || 'Home' } },
    ...posts.map((p) => ({
      params: { slug: p.id },
      props: { title: p.data.title, kicker: `Blog · ${isoDate(p.data.date)}` },
    })),
  ];
};

export const GET: APIRoute = async ({ props }) => {
  const png = await ogImage({
    title: props.title,
    kicker: props.kicker,
    footer: props.title === SITE.name ? SITE.description : SITE.name,
    site: new URL(SITE.url).host,
  });
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
