import { excerpt, getPosts, postUrl } from '../lib/posts';
import { getProjects } from '../lib/projects';
import { menu } from '../config/site';

export async function GET() {
  const posts = await getPosts();
  const entries = posts.map(post => {
    const { title, categories, tags } = post.data;
    const labels = [...categories, ...tags].join(' · ');
    const summary = excerpt(post);
    return {
      title, labels, summary,
      href: postUrl(post),
      text: [title, labels, summary, ...post.data.summary, post.body].join(' ').normalize().toLowerCase(),
    };
  });
  for (const project of await getProjects()) {
    const { name, intro, problem, solution, result, roles, group, stack } = project.data;
    entries.push({
      title: name,
      labels: `포트폴리오  ${group}`,
      summary: intro,
      href: `${menu.portfolio.href}#${project.id}`,
      text: ['포트폴리오', name, intro, problem, solution, result, ...roles, group, ...stack, project.body].join(' ').normalize().toLowerCase(),
    });
  }
  return Response.json(entries);
}
