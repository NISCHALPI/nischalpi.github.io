import rss from '@astrojs/rss';
import { SITE } from '../config';
import { getPosts } from '../lib/site';

export async function GET(context) {
  const posts = await getPosts();
  return rss({
    title: SITE.name,
    description: SITE.description,
    site: context.site,
    items: posts.map((p) => ({
      title: p.data.title,
      pubDate: p.data.date,
      description: p.data.description,
      categories: p.data.tags,
      link: `/blog/${p.id}/`,
    })),
  });
}
