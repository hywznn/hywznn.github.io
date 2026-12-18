---
name: FOWOCO
order: 1
featured: true
group: 서비스 개발
intro: 외국인 근로자의 체류 연장 업무를 돕는 서비스
problem: 담당자가 등록 응답을 받지 못해 같은 요청을 다시 보내면 첫 등록 때 바뀐 버전 때문에 409 오류가 발생하는 상황 재현
solution: 버전 검사 전에 멱등 키로 처리 이력을 찾고 요청 내용까지 같을 때만 처음 발급한 업무 번호 반환
result: 동시 요청 테스트 5회 모두 업무 묶음 한 건만 생성
roles: [TPM, 백엔드 개발]
stack: [Java, Spring Boot, PostgreSQL]
links:
  - label: 이름 검색 코드
    href: https://github.com/fowoco/server/pull/191
  - label: 중복 요청 테스트
    href: /posts/ai-task-idempotency/
  - label: KT 에이블스쿨 회고
    href: /posts/kt-aivle/
---

H2에서 같은 요청을 두 건씩 보냈을 때 두 응답의 업무 번호도 매번 일치
