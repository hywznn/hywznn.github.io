---
name: Peter Anchor
order: 5
group: 데이터 실험
intro: 웨어러블 센서 기록을 활용한 낙상 감지 모델 검증
problem: 판정 기준을 50점에서 30점으로 낮춰 추가로 감지한 여섯 구간 중 다섯 구간이 한 번의 낙상에서 나온 사실 확인
solution: 서로 겹치는 구간에서 같은 낙상을 여러 번 세지 않도록 원본 기록별로 최고점만 뽑아 두 기준을 비교
result: 두 기준 모두 낙상 5건 감지하고 50점에서 오탐 구간 2개 감소
roles: [시계열 모델링, 성능 평가]
stack: [Python, ROCKET]
links:
  - label: 모델별 평가 코드
    href: https://github.com/hywznn/peter-anchor-risk-modeling
  - label: 낙상 판정 기준 실험
    href: /posts/fall-detection-threshold/
---

30점에서 낙상으로 잘못 분류한 11개 구간 중 앉는 동작 두 구간을 50점에서 정상으로 판별
