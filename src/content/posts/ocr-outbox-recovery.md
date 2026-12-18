---
title: 서버가 멈추면 처리 중이던 OCR 요청은 어디로 갈까
date: 2026-12-18
order: 1
written: 2026-12-18
description: FOWOCO에서 여권을 한 번 더 읽어야 할 때 어떤 경우에 처음 발급한 실행 번호를 그대로 쓸 수 있을까
summary:
  - OCR 실행 이력과 실행 요청을 같은 트랜잭션에 저장해 서버가 멈춰도 처리할 일이 DB에 남도록 했다
  - 워커가 중간에 멈췄을 때는 기존 실행을 이어 갔고 실패가 확정된 뒤 다시 요청하면 새 실행을 만들었다
  - 중단을 재현한 테스트에서 처음 받은 실행 번호로 여권 인식 결과를 조회할 수 있었다
categories: [트러블슈팅]
tags: [FOWOCO, Spring Boot, 트랜잭션, Outbox, OCR]
retryDiagram:
  topology: chain
  actors:
    - [DB, OCR 실행 이력과 Outbox 이벤트 저장]
    - [워커, 실행 상태를 확인하고 문서 전달]
    - [OCR 서버, 여권에서 문자 인식]
  flow:
    - [문서 접수, 실행 이력과 처리할 이벤트를 함께 저장하고 담당자에게 실행 번호를 돌려준다]
    - [작업 선점, 워커가 일정 시간 동안 이벤트를 맡고 실행 상태를 확인한다]
    - [워커 중단, 선점 기한이 지나면 다른 워커가 이벤트를 회수해 원래 실행 번호로 처리한다]
    - [실패 확정, 실패 이력을 남기고 담당자가 새 키로 다시 요청하면 별도 실행을 만든다]
  request:
    - [2, 1, 작업 선점]
    - [1, 2, 실행 A]
    - [2, 1, A 실행 중]
  retries:
    - label: 워커 중단 후 복구
      messages:
        - [2, 1, 기한이 지난 작업 회수]
        - [1, 2, 기존 실행 A]
        - [2, 3, 기존 요청 번호로 인식 요청]
        - [3, 2, 여권 인식 결과]
        - [2, 1, A 검토 대기]
      result: 처음 받은 실행 번호 A로 결과를 조회할 수 있다
    - label: 실패 후 새로 요청
      messages:
        - [2, 3, 여권 인식 요청]
        - [3, 2, 호출 오류]
        - [2, 1, A 실패 기록]
        - [2, 1, 새로 접수된 작업 선점]
        - [1, 2, 새 실행 B]
        - [2, 3, 새 요청 번호로 인식 요청]
        - [3, 2, 여권 인식 결과]
        - [2, 1, B 검토 대기]
      result: A에는 실패 원인이 남고 B에서 인식 결과를 확인한다
---

## 문제

FOWOCO에서 인사 담당자가 여권 사본을 올리고 문자 인식을 요청하면 서버는 우선 실행 번호를 돌려준다<br />
화면은 그 번호로 처리 상태를 조회하다가 결과가 나오면 담당자에게 보여 준다<br />
그런데 번호를 발급한 직후 서버가 꺼지면 담당자는 언제까지 기다려야 할까

## 원인

접수 이력은 DB에 넣고 실제 작업은 서버 메모리의 대기열에 넣었다고 해 보자<br />
작업을 꺼내기 전에 서버가 재시작하면 접수 이력만 남는다<br />
화면에서 같은 번호로 몇 번을 조회해도 상태는 계속 대기 중이다

## 해결

[OCR 접수 코드](https://github.com/fowoco/server/blob/4a24e770bd1a49fb910bc2c2ef913948ca454da4/src/main/java/com/fowoco/server/document/application/DocumentOcrService.java#L288-L307)에서 실행 이력을 저장할 때 이 문서를 읽어야 한다는 이벤트도 같은 트랜잭션에 넣었다<br />
워커는 DB에 남은 이벤트를 일정 시간 동안 맡아서 처리한다<br />
도중에 멈추더라도 그 시간이 지나면 다른 워커가 이어받을 수 있게 했다

## 결과

통합 테스트에서 작업을 가져간 워커가 멈춘 상황을 재현했다<br />
다음 워커가 처리한 뒤 **처음 받은 실행 번호로 여권 인식 결과를 조회할 수 있었다**<br />
실행 상태는 담당자 검토를 기다리는 `READY_FOR_REVIEW`였다

## 202 응답을 받은 시점에 무엇이 남아 있을까

[복구 테스트 앞부분](https://github.com/fowoco/server/blob/4a24e770bd1a49fb910bc2c2ef913948ca454da4/src/test/java/com/fowoco/server/document/DocumentOcrApiIntegrationTest.java#L130-L143)을 보면 HTTP 202를 받은 직후 OCR 서버를 한 번도 호출하지 않았는지 확인한다<br />
그럼 담당자에게 돌려준 실행 번호로 지금 뭘 확인할 수 있을까

`document_ocr_run`에서 그 번호를 찾으면 대기 중인 실행이 나온다<br />
`event_publication`에서도 같은 번호로 찾아보면 워커가 가져갈 이벤트가 한 건 나온다

두 테이블에 따로 커밋하면 그 사이에 서버가 멈췄을 때 똑같이 접수 이력만 남는다<br />
그래서 [Transactional Outbox를 구현할 때](https://github.com/fowoco/server/pull/50) 업무 데이터를 저장하는 [트랜잭션 밖에서는 이벤트 발행을 막았다](https://github.com/fowoco/server/blob/4a24e770bd1a49fb910bc2c2ef913948ca454da4/src/main/java/com/fowoco/server/reliability/infrastructure/publishing/JpaDomainEventPublisher.java#L30-L42)<br />
[OCR에 적용할 때](https://github.com/fowoco/server/pull/112)도 두 기록이 함께 커밋돼야 실행 번호를 돌려주도록 했다

**이미 누군가 가져간 작업이면 다음 워커는 그 일을 건너뛰어야 하지 않을까**

## 테스트에서 만료 시각을 1분 전으로 바꾼 이유

워커가 일을 가져갈 때 처리 권한이 언제 만료되는지 DB에 기록한다<br />
이렇게 기한을 두고 빌려 준 권한을 lease라고 한다

[테스트](https://github.com/fowoco/server/blob/4a24e770bd1a49fb910bc2c2ef913948ca454da4/src/test/java/com/fowoco/server/document/DocumentOcrApiIntegrationTest.java#L145-L188)에서는 먼저 `stopped-ocr-server`라는 이름으로 이벤트를 가져갔다<br />
OCR 실행 상태를 `RUNNING`으로 바꾸고 이벤트의 선점 만료 시각을 현재보다 1분 전으로 옮겼다<br />
프로세스를 직접 종료하는 대신 다음 워커가 DB에서 읽게 될 상태를 만든 셈이다

이벤트를 다시 가져와도 OCR 코드가 대기 중인 작업만 받으면 어떻게 될까<br />
기껏 회수한 작업을 실행 중이라는 이유로 지나치게 된다

그래서 [실행을 준비할 때](https://github.com/fowoco/server/blob/4a24e770bd1a49fb910bc2c2ef913948ca454da4/src/main/java/com/fowoco/server/document/application/DocumentOcrService.java#L359-L370)는 결과가 있거나 실패가 확정된 경우에만 멈춘다<br />
대기 중이면 시작 시각을 기록하고 이미 실행 중이면 원래 쓰던 [OCR 서버 요청 번호](https://github.com/fowoco/server/blob/4a24e770bd1a49fb910bc2c2ef913948ca454da4/src/main/java/com/fowoco/server/document/application/DocumentOcrService.java#L325-L340)를 그대로 쓴다

## OCR은 실패했는데 이벤트 처리는 끝날 수 있다

OCR 서버를 호출하다가 오류를 받으면 [실패 원인을 실행 이력에 저장한다](https://github.com/fowoco/server/blob/4a24e770bd1a49fb910bc2c2ef913948ca454da4/src/main/java/com/fowoco/server/document/application/DocumentOcrService.java#L352-L383)<br />
저장까지 정상적으로 끝나면 [Outbox 처리기](https://github.com/fowoco/server/blob/4a24e770bd1a49fb910bc2c2ef913948ca454da4/src/main/java/com/fowoco/server/reliability/application/OutboxHandlerTransaction.java#L45-L73)는 핸들러가 일을 마쳤다고 기록할 수 있다<br />
이벤트 처리 건수만 세서는 여권을 몇 장이나 읽었는지 알 수 없는 이유다

[실패 후 다시 요청하는 테스트](https://github.com/fowoco/server/blob/4a24e770bd1a49fb910bc2c2ef913948ca454da4/src/test/java/com/fowoco/server/document/DocumentOcrApiIntegrationTest.java#L268-L294)에서는 같은 여권에 새 멱등 키를 붙여 보냈다<br />
두 번째 실행이 검토 대기까지 간 뒤 굳이 첫 번째 번호로 한 번 더 조회했다<br />
실패 이력을 덮어썼다면 두 번 요청한 이유를 나중에 알 길이 없다<br />
첫 번째 실행에는 여전히 `FAILED`가 남아 있었다

이벤트 처리 자체가 여러 번 실패한 경우를 위해 [운영자 재처리 기능](https://github.com/fowoco/server/pull/102)을 뒀다<br />
여기서는 상태만 대기 중으로 바꾸면 이미 시도 횟수를 다 써버린 이벤트가 다시 걸러진다<br />
[공통 처리기 테스트](https://github.com/fowoco/server/blob/4a24e770bd1a49fb910bc2c2ef913948ca454da4/src/test/java/com/fowoco/server/reliability/OutboxManualRetryApiIntegrationTest.java#L120-L141)에서는 이전 시도 8회를 이력에 남기고 카운터를 0으로 돌렸다<br />
다음에 핸들러가 한 번 실행되고 나니 상태는 `COMPLETED`였고 시도 횟수는 1이었다

## OCR 서버가 이미 여권을 읽었다면

앞의 복구 테스트에서 모의 OCR 서버가 받은 요청은 한 건이었다<br />
처음 워커가 여권을 보내기 전에 멈춘 상황이었으니 한 번이면 됐다

여권을 읽은 뒤 결과를 DB에 쓰기 직전에 서버가 멈췄다면 이야기가 달라진다<br />
DB에는 똑같이 실행 중이라고 남아 있을 테니 다음 워커는 같은 문서를 다시 보낼 수 있다<br />
요청 번호를 유지해도 상대 서버가 그 번호로 이전 결과를 찾아주는지까지는 이 테스트로 알 수 없다

근로자에게 서류 제출 링크를 보낼 때도 같은 고민을 했다<br />
이번에는 근로자가 같은 문자를 두 번 받을 수 있다<br />
[문자 발송 API가 타임아웃되면 다시 보내도 될까](/posts/sms-delivery-timeout/)
