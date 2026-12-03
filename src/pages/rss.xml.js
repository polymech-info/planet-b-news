import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';

export async function GET(context) {
  const news = await getCollection('news');
  return rss({
    title: 'Elsewhere',
    description: 'Fictional news from a parallel universe. Not a report of events in our world.',
    site: context.site,
    trailingSlash: true,
    items: news
      .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf())
      .map((entry) => ({
        title: `[Fiction] ${entry.data.title}`,
        pubDate: entry.data.date,
        description: `Fictional news from a parallel universe. ${entry.data.excerpt || entry.data.subtitle || ''}`,
        link: `/news/${entry.id}/`,
        categories: ['fiction', entry.data.category],
      })),
  });
}
