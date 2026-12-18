# 최현준의 개발 기록

[블로그](https://hywznn.github.io/)는 Astro와 Tailwind CSS로 만들었습니다

## 로컬에서 열기

Node.js 26 환경에서 처음에는 `npm ci`로 설치하고 `npm start`로 개발 서버를 실행합니다  
[로컬 미리보기](http://127.0.0.1:4321/)에서 파일을 저장한 결과를 확인할 수 있습니다

## 수정할 파일

[첫 화면](src/content/about.md)에서 소개와 요즘 공부하는 내용을 바꿉니다  
[프로젝트](src/content/projects)에는 프로젝트마다 마크다운 파일을 하나씩 둡니다  
`featured`를 `true`로 설정하면 첫 화면에도 나오고 `order`가 작을수록 앞에 나옵니다

`roles: [TPM, 백엔드 개발]`처럼 역할을 나눠 적으면 포트폴리오에 한 줄씩 표시됩니다

프로젝트의 문제는 `problem`에 해결 방법은 `solution`에 적습니다
성과를 `result`에 한 줄로 쓰면 포트폴리오의 결과 항목과 첫 화면의 대표 프로젝트에 함께 표시됩니다
마크다운 본문에는 결과를 확인한 조건이나 한계를 덧붙입니다
한 프로젝트에서 여러 문제를 다뤘다면 [FOWOCO](src/content/projects/fowoco.md)처럼 첫 사례의 제목을 `heading`에 적고 나머지 사례를 `cases`에 추가합니다

[글 예시](src/content/posts/example.md)를 [글 폴더](src/content/posts)에 다른 이름으로 복사하고 발행할 때 `draft`를 `false`로 바꿉니다  
같은 날짜의 글은 `order`가 작을수록 먼저 나오고 순서를 생략한 글은 그 뒤에 나옵니다

공개 저장소에 올린 초안은 사이트에 표시하지 않아도 GitHub에서 읽을 수 있습니다  
[사이트 설정](src/config/site.ts)에서 메뉴와 프로필을 수정합니다

## 배포

`npm run check`와 `npm run build`로 확인합니다  
`master`에 푸시하면 [배포 작업](.github/workflows/pages-deploy.yml)이 `dist`를 GitHub Pages에 올립니다

## 라이선스

[Chirpy](https://github.com/cotes2020/jekyll-theme-chirpy)의 디자인을 참고했습니다  
[MIT 라이선스](LICENSE)와 [Pretendard](public/fonts/pretendard/OFL.txt) 및 [Font Awesome](public/fonts/fontawesome/LICENSE.txt) 라이선스를 포함합니다
