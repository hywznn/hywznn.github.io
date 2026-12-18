---
name: AUTA
order: 3
featured: true
group: 서비스 개발
intro: Figma 시안과 실제 화면을 비교하는 UI 테스트 도구
role: 프론트엔드 개발
stack: [React, TypeScript, Axios]
links:
  - label: 프로젝트 생성 화면
    href: https://github.com/KW-AUTA/client/pull/64
  - label: 세션 만료 처리
    href: https://github.com/KW-AUTA/client/pull/100
  - label: 인증 갱신과 재시도
    href: https://github.com/KW-AUTA/client/pull/106
  - label: 로딩이 끝나지 않은 이유
    href: /posts/auta-session-refresh/
---

Figma 파일을 올려 테스트 프로젝트를 만드는 화면을 구현했습니다

인증이 만료됐을 때 로딩만 계속되던 화면에 재로그인 안내를 추가했습니다  
이후 주기적으로 토큰을 갱신하던 타이머를 끄고 조회가 401로 거절될 때 새 토큰을 받아 다시 요청하도록 했습니다  
재발급까지 거절되는 경우는 당시 코드를 로컬에서 다시 실행하며 확인했습니다
