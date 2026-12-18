import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const label = z.string().trim().min(1);
// 시퀀스의 각 줄은 보내는 쪽 번호와 받는 쪽 번호 그리고 화살표에 쓸 문구
const actor = z.number().int().min(1).max(3);
const message = z.tuple([actor, actor, label]).refine(([from, to]) => from !== to);
const retryDiagram = z.object({
  topology: z.enum(['branch', 'chain']),
  actors: z.array(z.tuple([label, label])).length(3),
  flow: z.array(z.tuple([label, label])).min(1),
  request: z.array(message).min(1),
  lost: message.optional(),
  retries: z.array(z.object({
    label,
    messages: z.array(message).min(1),
    result: label,
  })).length(2),
});

const posts = defineCollection({
  loader: glob({ base: './src/content/posts', pattern: '**/*.md' }),
  schema: z.object({
    title: label,
    date: z.coerce.date(),
    written: z.coerce.date().optional(),
    description: z.string().trim().optional(),
    summary: z.array(label).length(3, '요약은 세 줄로 적어주세요'),
    flowchart: z.object({
      title: label,
      steps: z.array(z.tuple([label, label, label, label])).min(1),
      end: label,
    }).optional(),
    chart: z.literal('fall-threshold').optional(),
    categories: z.array(label).default([]),
    tags: z.array(label).default([]),
    diagrams: z.array(z.object({ label, src: label, alt: label })).optional(),
    retryDiagram: retryDiagram.optional(),
    draft: z.boolean().default(false),
    hidden: z.boolean().default(false),
    permalink: z.string().regex(/^\/(?:notes|posts)\/[\p{L}\p{M}\p{N}_-]+\/?$/u).optional(),
  }),
});

// 프로젝트마다 Markdown 파일 하나로 소개와 포트폴리오를 함께 관리합니다
const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '*.md' }),
  schema: z.object({
    name: label,
    order: z.number().int(),
    featured: z.boolean().default(false),
    group: label,
    intro: label,
    problem: label,
    solution: label,
    result: label,
    roles: z.array(label).min(1),
    stack: z.array(label),
    links: z.array(z.object({ label, href: label })),
  }),
});

export const collections = { posts, projects };
