---
title: 로그인에 실패했는데 트랜잭션을 커밋해야 하는 이유
date: 2026-12-18
order: 3
written: 2026-12-18
description: 비밀번호를 다섯 번 틀린 뒤 여섯 번째 요청에는 일부러 맞는 비밀번호를 넣어 봤다
summary:
  - 비밀번호가 틀렸다는 401 응답만으로는 실패 횟수가 DB에 남았는지 알 수 없다
  - FOWOCO에서는 인증을 거절해도 실패 횟수가 남도록 로그인 메서드의 롤백 규칙을 정했다
  - 다섯 번 틀린 직후에는 맞는 비밀번호로도 423을 받았고 한 번 틀린 뒤 로그인에 성공하면 실패 횟수가 0으로 돌아왔다
categories: [기술 공부]
tags: [FOWOCO, Spring Boot, 트랜잭션, JPA]
retryDiagram:
  topology: chain
  actors:
    - [로그인 화면, 비밀번호를 다시 입력]
    - [인증 서버, 비밀번호 검증과 잠금 확인]
    - [DB, 계정별 실패 횟수와 잠금 만료 시각 저장]
  flow:
    - [비밀번호 확인, 등록된 계정의 비밀번호가 틀리면 계정 행을 잠그고 실패 횟수를 늘린다]
    - [실패 기록, 다섯 번째 실패에서 잠금 만료 시각을 15분 뒤로 설정하고 커밋한다]
    - [다음 요청, 비밀번호가 맞아도 실패 횟수를 지우기 전에 잠금이 끝났는지 확인한다]
    - [로그인 결과, 잠금 중이면 423을 반환하고 로그인에 성공하면 이전 실패 기록을 초기화한다]
  request:
    - [1, 2, 맞는 비밀번호]
    - [2, 3, 계정 행 잠금]
  retries:
    - label: 다섯 번 틀린 직후
      messages:
        - [3, 2, 실패 5회 잠금 중]
        - [2, 1, 423 잠금 유지]
      result: 비밀번호가 맞아도 잠금이 풀리기 전에는 토큰을 발급하지 않는다
    - label: 한 번 틀린 직후
      messages:
        - [3, 2, 실패 1회 잠금 없음]
        - [2, 3, 실패 횟수 초기화]
        - [2, 3, 갱신 토큰 저장]
        - [2, 1, 200 로그인 성공]
      result: 로그인이 끝난 뒤 DB에서 확인한 실패 횟수는 0이었다
---

## 문제

FOWOCO에서 [계정 잠금 기능](https://github.com/fowoco/server/pull/214)을 만들 때 비밀번호를 다섯 번 틀리면 15분 동안 로그인을 막기로 했다<br />
다섯 번째 요청까지는 매번 401이 돌아온다<br />
그런데 서버가 앞선 네 번을 전부 잊어버렸어도 다섯 번째 응답은 똑같지 않을까

## 원인

비밀번호가 틀리면 실패 횟수를 하나 올리고 예외를 던져 로그인 처리를 끝낸다<br />
이때 던지는 [ApiException](https://github.com/fowoco/server/blob/4a24e770bd1a49fb910bc2c2ef913948ca454da4/src/main/java/com/fowoco/server/common/error/ApiException.java#L3)은 `RuntimeException`을 상속한다<br />
[Spring의 기본 롤백 규칙](https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/rolling-back.html)을 그대로 적용하면 방금 올린 실패 횟수도 원래대로 돌아간다

## 해결

로그인 한 번을 하나의 트랜잭션으로 묶고 계정 행을 잠근 뒤 실패 횟수와 잠금 만료 시각을 갱신했다<br />
로그인 메서드에는 `noRollbackFor = ApiException.class`를 지정해 인증 거절을 이유로 이 변경을 되돌리지 않게 했다<br />
다음에 맞는 비밀번호가 들어오면 실패 횟수를 지우기 전에 잠금이 풀렸는지부터 확인했다

## 결과

[통합 테스트](https://github.com/fowoco/server/blob/4a24e770bd1a49fb910bc2c2ef913948ca454da4/src/test/java/com/fowoco/server/auth/AuthSecurityIntegrationTest.java#L379-L413)에서 여섯 번째 요청에는 일부러 맞는 비밀번호를 넣었다<br />
응답은 423이었고 DB에는 실패 횟수가 5로 남아 있었다<br />
리프레시 토큰 테이블도 비어 있었다

## 실패 횟수를 저장한 다음 줄에서 예외를 던졌다

[로그인 코드](https://github.com/fowoco/server/blob/4a24e770bd1a49fb910bc2c2ef913948ca454da4/src/main/java/com/fowoco/server/auth/application/AuthService.java#L87-L117)에서 비밀번호가 틀렸을 때 실행되는 두 줄을 가져왔다

```java
if (!passwordMatches) {
    loginProtectionTransaction.recordFailure(userAccount.userId(), userAccount.companyId());
    throw invalidCredentialsWithAudit();
}
```

실패 처리 코드를 따라가면 [저장소에서 직접 flush까지 호출한다](https://github.com/fowoco/server/blob/4a24e770bd1a49fb910bc2c2ef913948ca454da4/src/main/java/com/fowoco/server/auth/infrastructure/persistence/JpaUserAccountRepository.java#L28-L42)<br />
UPDATE까지 실행됐으면 그다음에 예외가 발생하더라도 실패 횟수는 남지 않을까

[flush](https://jakarta.ee/specifications/platform/11/apidocs/jakarta/persistence/EntityManager.html#flush())는 지금까지 엔티티에 반영한 변경을 DB에 전달하는 일이다<br />
여전히 이 변경을 커밋할지 롤백할지 결정해야 한다

[recordFailure](https://github.com/fowoco/server/blob/4a24e770bd1a49fb910bc2c2ef913948ca454da4/src/main/java/com/fowoco/server/auth/application/LoginProtectionTransaction.java#L35-L44)에도 `@Transactional`이 붙어 있다<br />
로그인 메서드에서 이미 트랜잭션을 시작했으니 [기본 전파 방식인 REQUIRED](https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/tx-propagation.html)에서는 그 트랜잭션에 참여한다<br />
실패 횟수를 DB에 써 놓고도 로그인 메서드가 끝날 때 다시 되돌릴 수 있다

비밀번호가 틀리면 `recordFailure`는 정상적으로 끝난다<br />
그다음 [로그인 거절을 기록하고 예외를 만드는 곳](https://github.com/fowoco/server/blob/4a24e770bd1a49fb910bc2c2ef913948ca454da4/src/main/java/com/fowoco/server/auth/application/AuthService.java#L225-L231)은 바깥의 로그인 서비스다<br />
예외를 던지는 쪽이 바깥이라 **롤백 규칙도 로그인 메서드에 지정해야 했다**

## 비밀번호를 맞혔을 때도 같은 설정이 붙어 있다

비밀번호가 맞을 때 호출하는 [verifyAndClear](https://github.com/fowoco/server/blob/4a24e770bd1a49fb910bc2c2ef913948ca454da4/src/main/java/com/fowoco/server/auth/application/LoginProtectionTransaction.java#L46-L65)를 열어 봤다<br />
여기에도 `noRollbackFor`가 붙어 있다

잠금 중인 계정이라면 이 메서드 안에서 예외가 발생한다<br />
안쪽에서 트랜잭션을 이미 롤백 대상으로 표시했다면 바깥의 설정으로 그 표시를 지울 수 없다

다만 이 설정은 오류 코드까지 구분하지 않는다<br />
`ApiException`과 그 하위 타입이 전부 해당된다<br />
로그인 코드에 다른 저장 작업을 추가한다면 이후 어떤 예외에서 그 값까지 남을지 다시 따져 봐야 한다

## 두 요청이 동시에 실패 횟수 3을 읽었다면

실패 횟수를 커밋하더라도 두 요청이 각각 3을 읽고 4를 저장하면 계정은 잠기지 않는다<br />
그래서 횟수를 늘릴 때와 초기화할 때 모두 [같은 계정 행에 쓰기 잠금](https://github.com/fowoco/server/blob/4a24e770bd1a49fb910bc2c2ef913948ca454da4/src/main/java/com/fowoco/server/auth/infrastructure/persistence/JpaUserAccountRepository.java#L101-L128)을 요청했다

위에서 본 테스트는 응답을 받은 다음 요청을 보내는 방식이다<br />
한 번 틀린 뒤 바로 맞히면 200이 오고 실패 횟수가 0으로 돌아오는 것도 같은 방식으로 확인했다<br />
두 요청이 겹쳤을 때도 마지막 값이 5가 되는지는 이 테스트만으로 알 수 없다

## 승인 요청에서는 무엇을 남겨야 할까

FOWOCO의 [승인 요청 코드](https://github.com/fowoco/server/blob/00b48e03f922297667b424b6ec55274c0d69cff9/src/main/java/com/fowoco/server/approval/application/ApprovalService.java#L78-L133)에는 반대로 전부 되돌아가는지를 확인하는 테스트를 뒀다

담당자가 검토를 요청하면 업무 상태를 바꾸고 승인 요청과 상태 변경 이력을 저장한다<br />
맨 마지막에는 누가 어떤 업무를 검토해 달라고 했는지 감사 기록을 남긴다<br />
감사 기록을 남길 수 없다면 업무도 검토 대기로 넘어가면 안 됐다

[감사 기록 저장소에서 예외를 던지도록 만든 테스트](https://github.com/fowoco/server/blob/00b48e03f922297667b424b6ec55274c0d69cff9/src/test/java/com/fowoco/server/approval/ApprovalAuditRollbackIntegrationTest.java#L115-L146)에서 업무는 초안 그대로였고 버전도 0이었다<br />
승인 요청과 상태 변경 이력 역시 각각 0건이었다

로그인 테스트를 다섯 번째 401에서 끝냈다면 잠금 기능이 빠져 있어도 통과했을 거다<br />
내가 실패 횟수를 제대로 저장했는지 보여 준 건 결국 **비밀번호를 맞힌 여섯 번째 요청**이었다
