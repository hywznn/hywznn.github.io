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

[FOWOCO의 업무 등록 API](/posts/ai-task-idempotency/)를 만들 때는 등록 직후에 연결이 끊기는 상황을 고민했습니다  
서버에는 업무가 저장됐지만 정작 담당자는 등록이 끝났는지 알 수 없습니다

등록 버튼을 다시 눌러도 방금 만든 업무가 열리도록 처음 발급한 업무 번호를 돌려주게 했습니다<br />
같은 요청 두 건이 동시에 들어오는 상황도 테스트했습니다<br />
다섯 번 모두 **업무는 한 번만 등록됐고** 두 응답에 담긴 업무 번호도 같았습니다
