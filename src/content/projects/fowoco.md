---
name: FOWOCO
order: 1
featured: true
group: 서비스 개발
intro: 외국인 근로자의 체류 연장과 서류 안내를 돕는 서비스
role: TPM과 백엔드 개발
stack: [Java, Spring Boot, PostgreSQL]
links:
  - label: 이름 검색 코드
    href: https://github.com/fowoco/server/pull/191
  - label: 중복 요청 테스트
    href: /posts/ai-task-idempotency/
  - label: KT 에이블스쿨 회고
    href: /posts/kt-aivle/
---

팀과 체류 연장 절차를 정리하고 AI가 제안한 업무를 인사 담당자가 검토하고 승인하는 과정을 구현했습니다

이름의 공백을 지우자 만료일이 서로 다른 두 사람이 같은 이름으로 검색됐습니다  
입력한 표기 그대로 먼저 찾고 공백을 지워도 한 명을 특정할 수 없으면 업무 생성을 멈추도록 했습니다
