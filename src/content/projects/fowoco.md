---
name: FOWOCO
order: 1
featured: true
group: 서비스 개발
intro: 외국인 근로자의 체류 연장 업무를 돕는 서비스
problem: 첫 등록으로 버전이 바뀐 뒤에는 버전만으로 정상적인 재시도와 다른 담당자의 중복 요청을 구분할 수 없는 문제
solution: AI 실행 기록에 행 잠금을 걸고 버전 검사에 앞서 멱등 키로 처리 이력을 조회한 뒤 요청 본문 해시를 대조
result: 멱등 키로 재시도를 식별해 중복 저장 없이 기존 업무 번호 반환
roles: [TPM, 백엔드 개발]
stack: [Java, Spring Boot, PostgreSQL]
links:
  - label: 멱등성 처리 코드
    href: https://github.com/fowoco/server/blob/4a24e770bd1a49fb910bc2c2ef913948ca454da4/src/main/java/com/fowoco/server/airun/application/AiCandidateDecisionService.java#L70-L94
  - label: 이름 검색 코드
    href: https://github.com/fowoco/server/pull/191
  - label: 중복 요청 테스트
    href: /posts/ai-task-idempotency/
  - label: KT 에이블스쿨 회고
    href: /posts/kt-aivle/
---

H2 동시 요청 테스트 10회에서 중복 등록 0건<br />
같은 멱등 키로 보낸 두 요청은 모두 HTTP 200으로 처리하고 다른 키로 들어온 이전 버전의 요청은 HTTP 409로 거절
