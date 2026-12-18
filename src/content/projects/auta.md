---
name: AUTA
order: 3
featured: true
group: 서비스 개발
intro: Figma 시안과 실제 화면을 비교하는 UI 테스트 도구
problem: Axios 응답 인터셉터가 토큰 재발급 요청의 401 응답도 가로채면서 재발급 요청이 자기 결과를 기다리는 순환 대기 발생
solution: 재발급 전용 Axios 인스턴스에는 자동 갱신 인터셉터를 빼고 재발급이 거절되면 대기 중인 모든 요청에 오류를 전달
result: 로컬 테스트에서 Axios 토큰 갱신 요청을 분리해 무한 대기 해소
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

목록과 통계를 동시에 조회할 때 토큰 갱신 한 번으로 두 요청 모두 재시도<br />
갱신이 거절되면 두 요청 모두 대기를 끝내고 재로그인 안내는 한 번만 표시
