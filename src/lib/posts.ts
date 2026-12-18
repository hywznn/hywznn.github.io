import { getCollection, type CollectionEntry } from 'astro:content';
import { site } from '../config/site';

export type Post = CollectionEntry<'posts'>;

export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', ({ data }) => !data.draft && !data.hidden);
  return posts.sort((a, b) =>
    b.data.date.getTime() - a.data.date.getTime()
    || a.data.order - b.data.order
    || a.id.localeCompare(b.id)
  );
}

// 기본 카테고리는 글이 없어도 설정 순서대로 표시한다
export function topicCounts(posts: Post[], kind: 'categories' | 'tags') {
  const counts = new Map<string, number>();
  if (kind === 'categories') {
    for (const name of site.categories) counts.set(name, 0);
  }
  for (const post of posts) {
    for (const name of new Set(post.data[kind])) counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return counts;
}

export function postUrl(post: Post): string {
  if (post.data.permalink) return post.data.permalink.replace(/\/?$/, '/').normalize('NFC');

  // 기존 날짜-제목.md 파일도 제목 부분만 주소로 사용합니다.
  const slug = post.id.normalize('NFC').replace(/^\d{4}-\d{2}-\d{2}-/, '');
  return `/posts/${slug}/`;
}

function labelSlug(label: string): string {
  return label.normalize('NFC').trim().toLowerCase().replace(/[\s/]+/g, '-');
}

export function categoryUrl(label: string): string {
  return `/categories/${labelSlug(label)}/`;
}

export function tagUrl(label: string): string {
  return `/tags/${labelSlug(label)}/`;
}

export function excerpt(post: Post): string {
  if (post.data.description) return post.data.description;

  const text = (post.body ?? '')
    .replace(/`{3}[\s\S]*?`{3}/g, ' ')
    .replace(/!?\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^\s*(?:#{1,6}|[-+*>])\s+/gm, '')
    .replace(/[*`~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  return text.length > 200 ? text.slice(0, 199).trimEnd() + '…' : text;
}

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: 'short',
  day: 'numeric',
});

export function dateLabel(date: Date): string {
  return dateFormatter.format(date);
}
