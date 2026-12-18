---
name: AUTA
order: 3
featured: true
group: 서비스 개발
intro: Figma 시안과 실제 화면을 비교하는 UI 테스트 도구
problem: 토큰 재발급까지 거절되면 재발급 요청도 새 토큰을 기다리는 대기열에 들어가 로딩이 끝나지 않는 현상 재현
solution: 당시 코드에서 재발급 요청만 별도 Axios 인스턴스로 분리해 오류가 대기열을 거치지 않고 호출한 쪽에 바로 전달되도록 변경
result: 로컬 테스트에서 조회 두 건의 무한 대기 해소
roles: [프론트엔드 개발, 인증 만료 처리]
stack: [React, TypeScript, Axios]
links:
  - label: 프로젝트 생성 화면
    href: https://github.com/KW-AUTA/client/pull/64
  - label: 세션 만료 처리
    href: https://github.com/KW-AUTA/client/pull/100
  - label: 토큰 갱신 후 재시도
    href: https://github.com/KW-AUTA/client/pull/106
  - label: 로딩이 끝나지 않은 이유
    href: /posts/auta-session-refresh/
---

재발급 성공 시 두 조회 모두 완료하고 실패 시 재로그인 안내를 한 번만 표시
