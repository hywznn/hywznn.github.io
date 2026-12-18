---
title: 최현준
role: 백엔드 개발자
stack: [Java, Spring Boot, PostgreSQL, Docker, Python, FastAPI, TypeScript, React]
study:
  text: 프로그래머스에서 서킷 브레이커를 공부하다가 결제 버튼을 다시 눌러도 되는지 궁금해졌습니다
  label: 공연 예매에서 좌석 만료와 결제 승인 순서를 바꿔 본 기록
  href: /posts/payment-approval-timeout/
---

API를 설계할 때는 사용자가 버튼을 누른 뒤에 보게 될 화면부터 그려 봅니다  
[KT 에이블스쿨 9기](/posts/kt-aivle/)에서 도서 관리 서비스의 화면과 서버를 차례로 맡으면서 생긴 습관입니다

[FOWOCO의 업무 등록 API](/posts/ai-task-idempotency/)를 만들 때는 업무를 저장한 직후 연결이 끊기는 상황을 생각했습니다<br />
담당자가 등록 버튼을 다시 누르면 처음 만든 업무가 바로 열리게 하고 싶었습니다

버전부터 검사해 보니 첫 등록 때 이미 버전이 바뀌어서 같은 요청을 다시 보내도 409 오류가 났습니다<br />
그래서 멱등 키로 처리 이력을 먼저 찾고 요청 내용까지 같으면 **처음 발급한 업무 번호를 돌려주도록 했습니다**
