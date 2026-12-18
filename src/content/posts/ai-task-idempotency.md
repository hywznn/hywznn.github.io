---
title: 한 번만 등록할 업무에 200을 두 번 돌려준 이유
date: 2026-08-06
written: 2026-12-18
description: FOWOCO의 업무 등록 API에서 중복 저장을 막고 첫 응답을 놓친 담당자에게 기존 업무 번호를 돌려주는 방법
summary:
  - AI가 제안한 업무를 채택하면 버전이 올라가지만 응답을 놓친 화면은 이전 버전으로 재시도한다
  - 서버는 버전을 검사하기 전에 멱등 키로 이력을 찾고 요청 내용까지 같으면 첫 처리 결과를 반환한다
  - 테스트에서 버전 검사를 앞으로 옮기자 저장 건수는 그대로인데 재시도 응답이 200에서 409로 바뀌었다
categories: [트러블슈팅]
tags: [FOWOCO, Spring Boot, 트랜잭션, 멱등성, 동시성]
retryDiagram:
  topology: chain
  actors:
    - [담당자 화면, 채택할 후보와 요청 키 전송]
    - [등록 API, 처리 이력과 버전 확인]
    - [DB, 결정 기록과 업무를 함께 저장]
  flow:
    - [채택 요청, 회사와 AI 실행 번호를 확인하고 해당 실행 행을 잠근다]
    - [처리 이력 조회, 같은 회사와 실행 번호 안에서 요청 키의 해시로 이전 결정을 찾는다]
    - [이력이 있으면, 요청 내용이 같을 때만 저장해 둔 결정 번호와 업무 번호를 돌려준다]
    - [이력이 없으면, 버전이 맞을 때만 새 업무를 만들고 결정 기록과 함께 저장한다]
  request:
    - [1, 2, 키 A와 버전 7]
    - [2, 3, 업무 저장]
    - [3, 2, 버전 8로 갱신]
  lost: [2, 1, 200 응답 유실]
  retries:
    - label: 같은 키로 재요청
      messages:
        - [1, 2, 키 A와 버전 7]
        - [2, 3, 키 A 조회]
        - [3, 2, 기존 업무 번호]
        - [2, 1, 200 같은 번호]
      result: 처음 만든 업무 번호를 다시 받는다
    - label: 새 키로 요청
      messages:
        - [1, 2, 키 B와 버전 7]
        - [2, 3, 키 B 조회]
        - [3, 2, 이력 없음]
        - [2, 1, 409 버전 충돌]
      result: 현재 버전이 8이라 버전 7로는 등록할 수 없다
---

## 문제

체류 연장 업무를 등록한 직후 응답이 끊기면 서버에는 업무가 있어도 화면에는 업무 번호가 없다  
이 상태에서 채택을 다시 눌렀을 때 이미 처리했다는 안내만 뜨면 어떨까  
중복 등록은 막았지만 담당자는 목록을 뒤져 방금 만든 업무를 직접 찾아야 한다

## 원인

그림에서 버전을 7에서 8로 올린 건 방금 성공한 첫 요청이다  
응답을 놓친 담당자도 옆자리에서 같은 화면을 열어 둔 담당자도 여전히 버전 7을 보고 있다  
두 사람이 같은 후보를 채택하면 버전과 후보 번호만으로는 어느 쪽이 재시도인지 구분할 수 없다

## 해결

처음 채택할 때 쓴 멱등 키를 그대로 보내면 서버는 그 키로 내린 결정부터 찾는다  
이미 결정한 내용과 이번 요청이 같다면 버전이 뒤처져 있어도 그때 만든 업무 번호를 돌려준다  
옆자리 담당자가 보낸 새 키에는 돌려줄 결과가 없으니 그때 버전을 검사한다

## 결과

키의 영향만 보려고 테스트에서는 한 계정에서 같은 본문으로 두 요청을 보냈다  
키가 같으면 두 요청 모두 같은 업무 번호를 받았고 키가 다르면 한쪽에서만 409가 왔다  
두 경우 모두 DB에는 업무 묶음이 하나만 남아서 저장 건수만 확인했다면 이 차이를 놓쳤을 거다

## 업무가 한 번만 생겼는데 테스트는 왜 깨질까

8월에 만든 [후보 채택 코드](https://github.com/fowoco/server/blob/4a24e770bd1a49fb910bc2c2ef913948ca454da4/src/main/java/com/fowoco/server/airun/application/AiCandidateDecisionService.java#L70-L100)를 다시 열어 봤다  
버전을 검사하는 `validateRun`은 처리 이력을 읽은 뒤에야 나온다  
어차피 버전이 안 맞으면 DB를 한 번 덜 읽고 바로 거절해도 되지 않을까

서버 복사본에서 이 한 줄을 처리 이력 조회 앞으로 옮겼다  
[기존 테스트](https://github.com/fowoco/server/blob/4a24e770bd1a49fb910bc2c2ef913948ca454da4/src/test/java/com/fowoco/server/airun/AiRunApiIntegrationTest.java#L420-L479)처럼 첫 번째 응답을 받은 뒤 똑같은 요청을 한 번 더 보냈다  
위 그림에서는 첫 응답을 놓친 상황을 가정했지만 테스트에서 실제로 연결을 끊지는 않았다

<figure class="study-table">
<table>
<thead><tr><th>먼저 확인한 것</th><th>첫 요청</th><th>같은 키로 재전송</th></tr></thead>
<tbody>
<tr><td>기존 처리 이력</td><td>200</td><td>200<br>같은 결정 번호</td></tr>
<tr><td>현재 버전</td><td>200</td><td>409 버전 충돌</td></tr>
</tbody>
</table>
<figcaption>같은 요청을 순서대로 두 번 보낸 로컬 실험</figcaption>
</figure>

줄이려고 했던 조회 한 번이 바로 키 A로 만든 업무 번호를 다시 읽는 자리였다  
버전 검사에서 먼저 걸리면 그 번호를 꺼낼 기회가 없다  
테스트에서 두 응답의 결정 번호가 같은지까지 비교하는 이유다

## 키가 같은데 채택을 제외로 바꿨다면

권한과 입력값을 확인한 뒤 [실제 코드](https://github.com/fowoco/server/blob/4a24e770bd1a49fb910bc2c2ef913948ca454da4/src/main/java/com/fowoco/server/airun/application/AiCandidateDecisionService.java#L76-L95)에서 검사하는 순서만 추렸다

```java
var run = repository.lockRun(runId, companyId);
var saved = repository.findBatch(runId, companyId, keyHash);

if (saved.isPresent()) {
    if (!saved.get().payloadHash().equals(payloadHash)) {
        throw new ApiException(AI_RUN_IDEMPOTENCY_CONFLICT);
    }
    return saved.get().result();
}

validateRun(run, expectedVersion);
```

키 A로 채택한 뒤 같은 키로 제외를 보내면 이력은 찾아진다  
여기서 저장한 응답을 그대로 주면 제외를 누른 사람에게 채택에 성공했다고 알려주는 셈이다

그래서 [요청 내용의 해시](https://github.com/fowoco/server/blob/4a24e770bd1a49fb910bc2c2ef913948ca454da4/src/main/java/com/fowoco/server/airun/application/AiCandidateDecisionService.java#L235-L248)도 비교한다  
후보 번호순으로 정렬한 뒤 각 후보에 내린 결정과 화면이 보낸 버전을 함께 넣는다  
후보 순서만 바뀌면 같은 요청이고 채택을 제외로 바꾸면 충돌이다

화면에서 재시도 버튼을 만들 때 놓치기 쉬운 게 버전이다  
새로고침해서 받은 버전 8을 원래 요청에 덮어쓰면 같은 키를 보내도 해시가 달라진다  
이번에도 409가 오는데 에러 코드는 `AI_RUN_IDEMPOTENCY_CONFLICT`다  
새 키로 예전 버전을 보냈을 때는 `AI_RUN_VERSION_CONFLICT`가 온다

## 같은 키가 처음부터 두 번 들어오면

지금까지는 한 요청이 끝나고 다음 요청을 보냈다  
두 요청이 동시에 출발하면 둘 다 이력이 없다고 읽을 수도 있다

아직 생기지도 않은 결정 행을 잠글 수는 없다  
대신 두 요청이 공통으로 가리키는 [AI 실행 행](https://github.com/fowoco/server/blob/4a24e770bd1a49fb910bc2c2ef913948ca454da4/src/main/java/com/fowoco/server/airun/infrastructure/persistence/JdbcAiCandidateDecisionRepository.java#L37-L54)은 이미 있다

```sql
SELECT status, analysis_outcome, detected_intent, version
FROM ai_run
WHERE ai_run_id = ? AND company_id = ?
FOR UPDATE
```

먼저 [행 잠금](https://www.postgresql.org/docs/current/explicit-locking.html#LOCKING-ROWS)을 잡은 트랜잭션이 끝날 때까지 다른 채택 요청은 같은 행에서 기다린다  
[PostgreSQL의 Read Committed](https://www.postgresql.org/docs/current/transaction-iso.html#XACT-READ-COMMITTED)를 가정하면 잠금을 얻고 나서 별도로 실행하는 이력 조회는 앞선 요청이 커밋한 결정을 볼 수 있다

대신 같은 분석 결과에서 나온 후보라면 서로 다른 후보를 골라도 한쪽이 기다려야 한다  
이 시점에는 이미 AI가 제안을 다 만들어 놨다  
모델이 답할 때까지 행을 잠가 둘 필요는 없다

[DB의 유일 제약](https://github.com/fowoco/server/blob/4a24e770bd1a49fb910bc2c2ef913948ca454da4/src/main/resources/db/migration/V22__create_ai_candidate_decision.sql#L15-L56)도 두 군데에 걸려 있다

한 회사의 같은 실행 안에서는 키 해시를 한 번만 저장할 수 있다  
같은 회사에서 이미 결정한 후보는 다른 키로도 다시 결정할 수 없다

두 번째 제약만 두면 중복 저장은 막을 수 있겠지만 재시도한 사람에게 어떤 결과를 돌려줘야 할지는 여전히 남는다  
그래서 [처리 결과를 다시 읽는 코드](https://github.com/fowoco/server/blob/4a24e770bd1a49fb910bc2c2ef913948ca454da4/src/main/java/com/fowoco/server/airun/infrastructure/persistence/JdbcAiCandidateDecisionRepository.java#L241-L285)는 기존 결정에 연결된 업무 묶음 번호와 세부 업무 번호까지 찾아온다

## 같은 시각에 출발시킨 두 요청

AI 응답을 고정하고 H2에서 두 요청을 함께 보냈다  
같은 키를 쓰는 경우와 서로 다른 키를 쓰는 경우를 다섯 번씩 돌렸다

같은 키로 보낸 두 요청은 결정 번호도 같았고 업무 묶음 번호도 같았다  
DB에는 재계약과 체류기간 연장과 취업활동기간 연장 업무가 한 건씩 생겼다  
열 번 모두 채택 이력은 하나였다

두 요청이 HTTP 호출을 시작하는 시점만 맞췄다  
두 번째 요청이 DB에 도착했을 때 첫 번째가 이미 끝났을 수도 있다  
실제로 잠금을 기다린 시간은 측정하지 않았다

<details>
<summary>동시에 출발시킨 테스트와 재현 방법</summary>

[서버 코드](https://github.com/fowoco/server/blob/4a24e770bd1a49fb910bc2c2ef913948ca454da4/src/test/java/com/fowoco/server/airun/AiRunApiIntegrationTest.java#L420-L592)를 기준으로 [추가 테스트 파일](/examples/FowocoDecisionRace.patch)을 만들었다  
두 스레드가 모두 준비된 뒤에 HTTP 요청을 보내도록 `CyclicBarrier`를 넣었다

```java
var start = new CyclicBarrier(2);
var left = pool.submit(() -> {
    start.await(5, TimeUnit.SECONDS);
    return post(url, decisionBody, tokenA, key);
});
var right = pool.submit(() -> {
    start.await(5, TimeUnit.SECONDS);
    return post(url, decisionBody, tokenA, otherKey ? "second-key" : key);
});
```

자바 17 환경에서 [실험에 쓴 커밋](https://github.com/fowoco/server/tree/4a24e770bd1a49fb910bc2c2ef913948ca454da4)의 새 복사본을 열고 루트에 패치 파일을 둔다  
기존 순차 테스트를 두 병렬 테스트와 같은 조건으로 실행할 수 있게 묶었다  
버전 검사 순서를 바꿔 본 비교 실험은 별도로 진행했다

```sh
git apply --check FowocoDecisionRace.patch
git apply FowocoDecisionRace.patch
./gradlew test \
  --tests '*AiRunApiIntegrationTest.acceptedCandidateCreatesOneCaseAndThreeTasksIdempotently' \
  --tests '*AiRunApiIntegrationTest.sameDecisionInParallel' \
  --tests '*AiRunApiIntegrationTest.differentKeysInParallel'
```

</details>

다음에는 PostgreSQL에서 첫 요청이 행을 잠근 채로 잠시 멈추게 해 보고 싶다  
두 번째 요청이 기다리는 걸 확인하고 첫 요청을 롤백하면 어떻게 될까  
저장한 이력도 같이 사라지니 이번에는 뒤늦게 들어온 요청이 업무를 만들어야 한다

## 업무가 네 건이면 중복일까

앞에서는 업무가 세 건인지 확인했다  
그런데 똑같이 체류 연장을 준비해도 외국인등록증이 아직 제출되지 않았다면 서류를 요청하는 일이 하나 더 생긴다

[등록증이 누락된 테스트](https://github.com/fowoco/server/blob/4a24e770bd1a49fb910bc2c2ef913948ca454da4/src/test/java/com/fowoco/server/airun/AiRunApiIntegrationTest.java#L596-L661)에서는 첫 응답에 업무 번호가 네 개 들어 있었다  
같은 요청을 한 번 더 보낸 뒤 그 업무 묶음에서 서류 요청만 꺼내 보니 초안은 한 건이었다

업무가 세 건이어야 한다고 정해 뒀으면 정상적으로 등록돼도 테스트가 깨졌을 거다  
이 경우에 내가 막고 싶은 건 담당자 앞에 똑같은 서류 요청 초안이 두 장 뜨는 일이었다
