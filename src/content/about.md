---
title: 최현준
role: 백엔드 개발자
stack: [Java, Spring Boot, Python, FastAPI, PostgreSQL, TypeScript, React, Docker, GitHub Actions]
study:
  text: 프로그래머스에서 서킷 브레이커를 공부하다가 결제 버튼을 다시 눌러도 되는지 궁금해졌습니다
  label: 공연 예매에서 좌석 만료와 결제 승인 순서를 바꿔 본 기록
  href: /posts/payment-approval-timeout/
---

API를 설계할 때는 요청이 실패한 뒤 사용자가 무엇을 할 수 있을지부터 생각합니다<br />
[KT 에이블스쿨 9기](/posts/kt-aivle/)에서 외국인 근로자의 체류 연장을 돕는 FOWOCO의 백엔드를 맡았습니다

여권을 읽던 서버가 멈췄다고 담당자가 서류를 다시 올려야 하는 건 피하고 싶었습니다<br />
그래서 [OCR 실행 이력](/posts/ocr-outbox-recovery/)과 처리할 작업을 Transactional Outbox로 함께 저장했습니다<br />
다른 서버가 작업을 이어받아도 **처음 받은 실행 번호로 결과를 확인**할 수 있습니다

[서류 제출 링크를 문자로 보낼 때](/posts/sms-delivery-timeout/)는 같은 방식을 쓰면 근로자가 문자를 두 번 받을 수 있었습니다<br />
발송 업체의 접수 여부가 불분명하면 재발송을 막고 담당자가 확인할 수 있도록 기록을 남겼습니다
