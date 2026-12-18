---
name: FOWOCO
order: 1
featured: true
group: 서비스 개발
intro: 외국인 근로자의 체류 연장 업무를 돕는 서비스
heading: OCR 작업은 재개하고 문자 발송은 멈춘 이유
problem: 서버가 멈추면 서류 인식 작업이 대기 상태에 남고 문자 발송은 응답이 없을 때 다시 시도하면 중복 발송될 위험
solution: Transactional Outbox로 OCR 실행 이력과 처리 요청을 함께 저장하고 문자는 외부 호출 전에 발송 중 상태를 먼저 커밋
result: 중단된 OCR 작업 자동 복구 및 접수 여부가 불분명한 문자 재발송 차단
roles: [TPM, 백엔드 개발]
stack: [Java, Spring Boot, PostgreSQL]
links:
  - label: OCR 복구 과정
    href: /posts/ocr-outbox-recovery/
  - label: 문자 발송 타임아웃
    href: /posts/sms-delivery-timeout/
  - label: Outbox 구현
    href: https://github.com/fowoco/server/pull/50
cases:
  - heading: 체류 연장 요청이 분석 도중 재계약으로 바뀌지 않도록
    problem: 체류 만료일을 조회한 뒤 AI가 같은 문장을 다시 분류하면 재계약에 필요한 근로계약 종료일을 요구할 가능성
    solution: 처음 선택한 의도와 워크플로 ID를 분석 단계에 전달하고 같은 ID를 가진 업무 후보만 서버에서 허용
    result: 의도 분류 함수 호출 횟수 2회에서 1회로 50% 감소
    note: 업무 선택 단계인 PLAN과 누락 정보를 확인하는 ANALYZE를 한 번씩 실행한 경우로 AI 서버에 보낸 HTTP 요청은 두 번으로 동일
    links:
      - label: 재분류를 없앤 과정
        href: /posts/ai-plan-reuse/
      - label: 서버 응답 검증
        href: https://github.com/fowoco/server/pull/138
      - label: AI 분류 결과 재사용
        href: https://github.com/fowoco/ai/pull/33
  - heading: 서류를 받기 전에 OCR 검토를 요구하던 승인 절차
    problem: 승인 후에야 서류 제출 링크를 보낼 수 있는데 OCR 값이 비어 있다는 이유로 승인 전에 서류 검토를 요구
    solution: 서류 수집 전에는 승인 요청을 허용하고 제출 후에는 OCR 검토를 유지하도록 서버에서 다음 행동을 계산
    result: 서류 제출과 승인 요청 사이의 순환 의존 해소
    note: 통합 테스트에서 초안을 저장한 직후 같은 업무 버전으로 승인을 요청해 HTTP 201과 검토 대기 상태 확인
    links:
      - label: 허용 행동 설계
        href: https://github.com/fowoco/server/pull/221
      - label: 승인 순서 수정
        href: https://github.com/fowoco/server/pull/225
      - label: 화면 연동
        href: https://github.com/fowoco/client/pull/374
---

통합 테스트에서 중단된 OCR은 같은 실행 번호로 검토 단계까지 복구<br />
문자 접수 여부를 알 수 없는 상태에서 두 번 요청해도 모의 발송 모듈은 한 번만 호출
