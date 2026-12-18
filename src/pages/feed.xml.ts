import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { site } from '../config/site';
import { getPosts, postUrl, excerpt } from '../lib/posts';

export const GET: APIRoute = async ({ site: origin }) => {
  const posts = await getPosts();
  return rss({
    title: site.name,
    site: origin!,
    description: site.description,
    items: posts.map(post => ({
      title: post.data.title,
      link: postUrl(post),
      pubDate: post.data.written ?? post.data.date,
      description: excerpt(post),
      categories: post.data.categories,
    })),
  });
};
