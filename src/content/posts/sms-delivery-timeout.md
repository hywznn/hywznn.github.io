---
title: 문자 발송 API가 타임아웃되면 다시 보내도 될까
date: 2026-12-18
order: 2
written: 2026-12-18
description: 모의 서버는 500밀리초 뒤에 접수 성공을 알리도록 설정했고 우리 서버는 100밀리초까지만 기다렸다
summary:
  - 문자 발송 요청이 제때 돌아오지 않아도 업체가 이미 문자를 접수했을 수 있다
  - 발송 전에 DB에 진행 상태를 남기고 접수 여부를 알 수 없으면 같은 링크의 재발송을 막았다
  - 접수 결과를 알 수 없게 만든 테스트에서 API를 두 번 호출해도 발송 모듈은 한 번만 실행됐다
categories: [트러블슈팅]
tags: [FOWOCO, Spring Boot, 트랜잭션, 외부 API, WireMock]
retryDiagram:
  topology: chain
  actors:
    - [담당자, 서류 제출 링크 발송 요청]
    - [업무 서버, 링크별 발송 상태 저장]
    - [문자 업체, 발송 요청 접수]
  flow:
    - [발송 직전, 링크 행을 잠그고 발송 중 상태를 저장한 뒤 커밋한다]
    - [외부 호출, DB 잠금을 풀고 문자 업체에 발송을 요청한다]
    - [접수 확인, 업체가 접수한 경우에만 문자 발송 경로에서 완료로 기록한다]
    - [응답 지연, 접수 여부를 확인할 수 없으면 다시 보내지 않고 담당자 확인이 필요한 상태로 남긴다]
  request:
    - [1, 2, 링크 발송 요청]
    - [2, 3, 발송 중 저장 후 호출]
  retries:
    - label: 응답 시간 초과
      messages:
        - [2, 1, 409 접수 확인 필요]
        - [1, 2, 같은 링크 재요청]
        - [2, 1, 409 재발송 차단]
      result: 두 번째 요청은 문자 업체까지 가지 않는다
    - label: 접수 확인
      messages:
        - [3, 2, 접수 성공]
        - [2, 1, 200 접수 기록]
        - [1, 2, 같은 링크 재요청]
        - [2, 1, 200 기존 기록]
      result: 이미 접수한 링크는 처음 기록한 시각을 돌려준다
---

## 문제

FOWOCO에서 인사 담당자는 근로자에게 서류를 받을 때 문자로 제출 링크를 보낸다<br />
전송 버튼을 눌렀는데 한참 뒤에 오류가 떴다고 해 보자<br />
담당자가 다시 누르는 사이에 근로자의 휴대전화에 첫 번째 문자가 도착했다면 어떻게 될까

## 원인

문자 업체가 요청을 접수한 시각과 우리 서버가 접수 결과를 DB에 저장한 시각 사이에는 틈이 있다<br />
그 사이에 연결이 끊기면 우리 쪽 기록만 보고는 문자가 어디까지 갔는지 알 수 없다<br />
DB를 호출 전 상태로 되돌려도 업체가 이미 접수한 문자까지 취소되지는 않는다

## 해결

[발송 API를 만들 때](https://github.com/fowoco/server/pull/134) 외부 호출에 앞서 해당 링크를 발송 중으로 저장하고 트랜잭션을 끝냈다<br />
업체가 접수를 거절했다고 확인되면 다시 보낼 수 있도록 미발송으로 돌렸다<br />
응답을 놓쳤을 때는 일단 발송을 막고 접수 결과를 확인해야 한다는 상태를 따로 남겼다

## 결과

[통합 테스트](https://github.com/fowoco/server/blob/f068c091a4d5cfe5695837a8826880b7f62afbf5/src/test/java/com/fowoco/server/workerlink/WorkerLinkSecurityIntegrationTest.java#L562-L610)에서 첫 호출의 접수 결과를 알 수 없게 만들고 같은 링크를 한 번 더 보냈다<br />
두 요청 모두 409가 돌아왔지만 **발송 모듈은 한 번만 호출됐다**<br />
담당자 확인이 필요하다는 감사 기록도 한 건만 남았다

## 성공 응답을 준비해 두고 타임아웃을 기다렸다

타임아웃을 테스트하려면 응답을 아예 주지 않아도 된다<br />
그런데 [WireMock 테스트](https://github.com/fowoco/server/blob/f068c091a4d5cfe5695837a8826880b7f62afbf5/src/test/java/com/fowoco/server/workerlink/infrastructure/sms/SolapiWorkerLinkSmsSenderWireMockTest.java#L118-L133)를 보면 굳이 성공 응답에 접수 번호까지 넣어 뒀다

```java
.withStatus(200)
.withFixedDelay(500)
.withBody("""
        {"failedMessageList":[],"groupInfo":{"groupId":"group-1"}}
        """)
```

모의 서버는 500밀리초 뒤에 이 응답을 보내도록 설정했다<br />
호출하는 쪽의 제한 시간은 100밀리초다

테스트를 작성하는 나는 뒤에 어떤 응답이 준비돼 있는지 안다<br />
하지만 100밀리초 뒤 예외를 받은 발송 코드는 아직 저 본문을 한 글자도 읽지 못했다<br />
그래서 이 테스트에서 확인한 값이 `UNKNOWN`이다

반대로 [HTTP 200이 제때 도착해도 발송을 거절한 것으로 처리하는 테스트](https://github.com/fowoco/server/blob/f068c091a4d5cfe5695837a8826880b7f62afbf5/src/test/java/com/fowoco/server/workerlink/infrastructure/sms/SolapiWorkerLinkSmsSenderWireMockTest.java#L98-L116)도 있다<br />
이 경우에는 응답 안에 실패한 메시지 목록이 들어 있었다<br />
한 건만 보내는 API라서 이 목록이 비어 있지 않으면 방금 요청한 문자가 거절됐다는 걸 알 수 있다

[응답을 파싱하는 코드](https://github.com/fowoco/server/blob/f068c091a4d5cfe5695837a8826880b7f62afbf5/src/main/java/com/fowoco/server/workerlink/infrastructure/sms/SolapiWorkerLinkSmsSender.java#L114-L124)에서는 실패 목록이 비어 있어도 접수 번호까지 확인한다<br />
번호가 비어 있으면 성공으로 기록할 근거가 부족해서 이때도 결과를 모르는 쪽에 넣었다

## 발송 전후에 트랜잭션을 나눈 이유

문자 업체가 응답할 때까지 같은 링크를 잠가 두면 어떨까<br />
그러면 두 사람이 동시에 발송 버튼을 눌렀을 때 뒷사람은 앞사람이 끝날 때까지 기다린다

그런데 앞사람의 문자를 업체가 접수한 직후 우리 서버가 멈추면 어떨까<br />
아직 커밋하지 않았으니 잠금이 풀린 뒤 뒷사람이 읽을 값은 여전히 미발송이다

[발송을 시작하는 메서드](https://github.com/fowoco/server/blob/f068c091a4d5cfe5695837a8826880b7f62afbf5/src/main/java/com/fowoco/server/workerlink/application/WorkerLinkSmsDeliveryStateService.java#L57-L88)에서 링크 행을 잠그고 `SENDING`을 먼저 저장한 이유다<br />
[실제로 문자를 보내는 코드](https://github.com/fowoco/server/blob/f068c091a4d5cfe5695837a8826880b7f62afbf5/src/main/java/com/fowoco/server/workerlink/application/WorkerLinkSmsDeliveryService.java#L46-L71)는 이 메서드가 끝난 뒤에 실행된다

<figure class="study-table">
<table>
<thead><tr><th>서버에 남은 상태</th><th>같은 링크로 다시 요청하면</th></tr></thead>
<tbody>
<tr><td><code>NOT_SENT</code></td><td>발송을 시작한다</td></tr>
<tr><td><code>SENDING</code></td><td>앞선 요청을 확인할 때까지 막는다</td></tr>
<tr><td><code>REVIEW_REQUIRED</code></td><td>업체에 다시 보내지 않고 409를 반환한다</td></tr>
<tr><td><code>SENT</code></td><td>이미 기록한 발송 시각을 돌려준다</td></tr>
</tbody>
</table>
<figcaption>링크가 유효하고 발급할 때 사용한 키와 토큰이 일치하는 경우</figcaption>
</figure>

여기서 문자 발송으로 `SENT`가 됐다는 건 업체가 요청을 접수했다는 뜻이다<br />
근로자가 실제로 문자를 받았는지는 이 응답만으로 알 수 없다

## 발송 도중 링크가 만료됐다면

[다른 통합 테스트](https://github.com/fowoco/server/blob/f068c091a4d5cfe5695837a8826880b7f62afbf5/src/test/java/com/fowoco/server/workerlink/WorkerLinkSecurityIntegrationTest.java#L513-L560)에서는 발송 모듈이 호출된 순간 DB를 조회한다<br />
먼저 상태가 `SENDING`인지 확인하고 링크의 만료 시각을 과거로 바꾼 뒤 접수 성공을 돌려준다

보내기 직전에는 링크가 유효했다<br />
그런데 [접수 결과를 기록할 때](https://github.com/fowoco/server/blob/f068c091a4d5cfe5695837a8826880b7f62afbf5/src/main/java/com/fowoco/server/workerlink/application/WorkerLinkSmsDeliveryStateService.java#L90-L115) 유효 기간을 또 검사하면 이미 접수한 사실을 남기지 못할 수 있다<br />
그래서 이 테스트의 기대값은 `SENT`다

지금 그 링크로 서류를 제출할 수 있는지와 조금 전에 링크를 문자로 보냈는지는 따로 봐야 했다

## 한 통도 보내지 못하고 멈출 수 있는 구간

`SENDING`을 커밋하고 문자 업체를 호출하기 직전에 서버가 꺼질 수도 있다<br />
이때는 실제로 나간 문자가 없어도 같은 링크로 다시 보내는 요청을 막는다

[OCR 작업](/posts/ocr-outbox-recovery/)에서는 워커가 작업을 맡은 시간이 지나면 다른 워커가 이어받게 했다<br />
문자에도 똑같이 시간을 정해 두고 미발송으로 돌린다면 접수는 됐는데 응답만 잃어버린 경우까지 다시 보내게 된다

여기서 더 개선한다면 발송 중으로 오래 남은 건을 담당자가 어떻게 확인할지부터 살펴볼 생각이다<br />
업체의 접수 번호를 받기 전에 연결이 끊겨도 **우리 쪽에서 미리 정한 번호로 발송 이력을 찾을 수 있을까**
