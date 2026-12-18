---
name: Peter Anchor
order: 5
group: 데이터 실험
intro: 웨어러블 센서 기록을 활용한 낙상 감지 모델 검증
problem: 센서 데이터를 50%씩 겹치게 나눈 탓에 한 번의 낙상이 여러 구간에서 중복 집계되는 문제
solution: 원본 파일 단위로 학습 데이터와 평가 데이터를 나누고 ROCKET 교차 검증 점수 중 원본별 최고점으로 낙상 감지 여부를 판정
result: 낙상 5건을 모두 감지하면서 구간 오탐률 15.28%에서 12.50%로 감소
roles: [시계열 모델링, 성능 평가]
stack: [Python, ROCKET]
links:
  - label: 모델별 평가 코드
    href: https://github.com/hywznn/peter-anchor-risk-modeling
  - label: 낙상 판정 기준 실험
    href: /posts/fall-detection-threshold/
---

임계값을 30점에서 50점으로 높이면 일상 동작 72개 구간 중 오탐이 11개에서 9개로 줄어 2.78%p 개선<br />
오탐이 줄어든 두 구간은 모두 앉는 동작
