---
title: AI가 같은 요청을 두 번 분류하던 코드를 걷어낸 이유
date: 2026-12-18
order: 4
written: 2026-12-18
description: 체류 만료일을 조회해 왔는데 AI가 근로계약 종료일을 물어본다면 어느 쪽을 고쳐야 할까
summary:
  - 체류 연장과 재계약은 같은 의도로 분류돼도 서버가 조회할 날짜가 다르다
  - 처음 고른 업무 절차를 서버에 남기고 분석 결과가 그 절차를 따르는지 확인했다
  - PLAN과 ANALYZE를 한 번씩 실행할 때 의도 분류 함수 호출이 2회에서 1회로 줄었다
flowchart:
  title: 체류 연장 요청 한 건이 검토 화면에 오기까지
  steps:
    - [PLAN, 업무 선택, 지원 범위 밖, 분석 종료]
    - [서버, 절차 확인 후 조회, 의도와 맞지 않는 절차, 조회 중단]
    - [ANALYZE, 조회한 값 점검, 추가 답변 필요, 담당자에게 질문]
    - [서버, 절차 ID 대조, 처음과 다른 절차, 후보 거절]
  end: 처음 고른 절차의 업무 후보를 담당자가 검토
categories: [프로젝트]
tags: [FOWOCO, Spring Boot, Python, 의도 분류]
---

## 문제

FOWOCO에서 담당자가 체류 연장을 준비해 달라고 하면 서버는 근로자의 체류 만료일을 조회한다<br />
그런데 다음 화면에서 근로계약 종료일을 입력해 달라고 한다면 어떨까<br />
담당자는 날짜 하나가 빠진 건지 중간에 업무가 재계약으로 바뀐 건지 알기 어렵다

## 원인

AI가 먼저 업무를 고르는 단계를 PLAN이라고 불렀다<br />
서버가 해당 업무에 필요한 값을 DB에서 가져오면 ANALYZE에서 더 물어볼 게 있는지 확인했다<br />
[두 단계의 코드를 나란히 보면](https://github.com/fowoco/ai/blob/ef46ca98df4d4d05c01761a6ea8b6581333f4f7c/app/agents/pipeline.py#L144-L179) 두 번째 단계에서도 원문을 다시 분류해 업무를 고르고 있었다

## 해결

[서버에 PLAN이 선택한 의도와 절차 ID를 남기고](https://github.com/fowoco/server/pull/138) 조회한 값과 함께 ANALYZE에 넘겼다<br />
[분석 단계에서는](https://github.com/fowoco/ai/blob/ae91af2dfaca9c89e618a69c8c72c8696f619f1d/app/agents/pipeline.py#L203-L242) 그 절차에 필요한 항목 중 아직 비어 있는 값을 찾는다<br />
다른 절차의 후보가 돌아오면 서버에서 거절했다

## 결과

PLAN과 ANALYZE를 한 번씩 거치는 경로에서 **의도 분류 함수 호출이 2회에서 1회로 50% 줄었다**<br />
체류 연장 요청을 넣은 테스트에서는 마지막 검토 후보까지 처음 선택한 절차 ID가 유지됐다<br />
서버가 AI에 보내는 요청은 여전히 두 번이다

## 두 번째 분류에서는 만료일도 볼 수 있을까

새로 조회한 값으로 판단을 보완할 수 있다면 다시 분류할 이유가 있다<br />
수정 전 ANALYZE에서 분류기를 호출하는 부분을 꺼내 봤다

```python
ai = request.analysis_input
instruction = ai.instruction
intent_result = self._intent.classify(instruction)
workflow_id = intent_result.workflow_id or ""
```

서버가 채워 온 근로자 정보는 `ai.workers`에 들어 있다<br />
그런데 분류 함수에 건넨 건 처음에 담당자가 적은 문장 하나였다

두 번째 판단이 달라졌을 때 마음에 걸린 건 **이미 끝나 버린 DB 조회**였다<br />
PLAN에서 체류 만료일을 요청했는데 ANALYZE에서 재계약을 고르면 근로계약 종료일이 비어 있을 수 있다<br />
DB에 값이 있어도 조회 대상에서 빠진 날짜다<br />
담당자가 이미 등록해 둔 날짜를 또 물어보게 되는 셈이다

## 의도 코드 하나만 넘기면 안 될까

[당시 분류 기준](https://github.com/fowoco/ai/pull/33)에서는 체류 연장을 준비해 달라는 말도 재계약을 준비해 달라는 말도 `EXPIRY_RENEWAL`에 속했다<br />
체류 연장의 절차 ID는 `WF-STY-001`이고 재계약은 `WF-CON-001`이다<br />
의도 코드로 목록을 조회해 첫 번째 절차를 고르면 둘 중 한쪽은 틀리게 된다

그래서 [서버가 분석 요청을 조립할 때](https://github.com/fowoco/server/blob/c376f4677496f9881b2b285ca5ef47d344ae40ba/src/main/java/com/fowoco/server/airun/application/AiAnalysisContinuationService.java#L99-L135) 두 값을 함께 넣었다

```json
{
  "plannedIntent": "EXPIRY_RENEWAL",
  "plannedWorkflowId": "WF-STY-001"
}
```

담당자가 추가 질문에 답했을 때도 마찬가지다<br />
[이전 요청에 답변을 합치는 코드](https://github.com/fowoco/server/blob/c376f4677496f9881b2b285ca5ef47d344ae40ba/src/main/java/com/fowoco/server/airun/application/AiRunService.java#L430-L451)에서는 입력값이 바뀌어도 앞서 고른 절차를 그대로 넘긴다

## 허용 목록에 일부러 재계약을 넣었다

[서버 테스트](https://github.com/fowoco/server/blob/c376f4677496f9881b2b285ca5ef47d344ae40ba/src/test/java/com/fowoco/server/aiintegration/application/validation/AiRuntimeContractValidatorTest.java#L390-L426)에는 체류 연장과 재계약을 둘 다 허용해 두고 체류 연장을 선택한 요청에 재계약 후보를 돌려주는 경우가 있다

재계약을 허용 목록에서 빼면 이 테스트는 훨씬 간단해진다<br />
다만 그러면 서버가 [처음 선택한 절차와 대조하는 코드](https://github.com/fowoco/server/blob/c376f4677496f9881b2b285ca5ef47d344ae40ba/src/main/java/com/fowoco/server/aiintegration/application/validation/AiRuntimeContractValidator.java#L384-L393)를 지워도 테스트는 통과한다<br />
목록에 없는 절차를 걸러 내는 앞쪽 검사에서 이미 거절됐을 테니까

두 절차를 모두 허용해야 이번 요청에서 업무가 바뀌었다는 이유만으로 `UNEXPECTED_WORKFLOW`가 발생하는지 알 수 있다

## 두 번 불러도 같은 답을 주는 분류기

[AI 쪽 테스트](https://github.com/fowoco/ai/blob/ae91af2dfaca9c89e618a69c8c72c8696f619f1d/tests/agents/test_analysis_pipeline.py#L177-L223)에서는 체류 연장으로 답하는 가짜 분류기에 호출 횟수를 기록했다<br />
결과를 체류 연장으로 고정해 뒀으니 후보의 절차 ID만 보면 두 번 분류하더라도 테스트를 통과할 수 있다

```python
assert intent.calls == 1
assert analyze.provider_attempt_count == 0
assert analyze.outcome == "REVIEW_REQUIRED"
assert len(analyze.candidates) == 1
assert analyze.candidates[0].workflow_id == "WF-STY-001"
```

반대로 호출 횟수만 세면 분석이 중간에 끝나서 후보가 없는 경우를 놓친다<br />
그래서 마지막에는 **담당자가 검토할 체류 연장 후보가 한 건 남았는지**까지 확인했다

가짜 분류기로는 실제 추론에 걸리는 시간을 알 수 없다<br />
담당자가 결과를 얼마나 빨리 보게 됐는지 알려면 같은 요청으로 DB 조회와 두 차례의 통신까지 포함해서 재야 한다
