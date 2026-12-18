// 블로그 이름과 브라우저 탭, 프로필, 왼쪽 메뉴를 여기에서 수정하세요.
export const site = {
  name: 'hywznn',
  author: '최현준',
  tagline: 'AI 서비스와 백엔드 개발 기록',
  title: '일상을 돕는 개발자 최현준',
  description: '백엔드 개발자 최현준의 기록입니다. AI 서비스의 장애 복구와 업무 설계에서 마주친 문제를 코드와 테스트로 설명합니다.',
  avatar: '/images/avatar.png',
  favicon: '/favicon.png',
  github: 'https://github.com/hywznn',
  postsPerPage: 10,
  // 이 목록은 글이 없을 때도 표시됩니다. 새 카테고리는 글을 쓰면 자동으로 추가됩니다.
  categories: ['트러블슈팅', '프로젝트', '기술 공부', '실험 노트'],
};

export const menu = {
  about: { label: 'About', href: '/', icon: 'fa-info-circle' },
  blog: { label: 'Blog', href: '/blog/', icon: 'fa-pen' },
  portfolio: { label: 'Portfolio', href: '/portfolio/', icon: 'fa-briefcase' },
  archives: { label: 'Archives', href: '/archives/', icon: 'fa-archive' },
};

export type Section = keyof typeof menu;
