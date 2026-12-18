---
name: Peter Anchor
order: 5
group: 데이터 실험
intro: 웨어러블 센서 기록으로 낙상과 일상 동작 구분하기
role: 시계열 모델링과 평가
stack: [Python, ROCKET]
links:
  - label: 코드와 모델별 결과
    href: https://github.com/hywznn/peter-anchor-risk-modeling
  - label: 낙상 판정 기준 실험
    href: /posts/fall-detection-threshold/
---

외벽 청소 작업자의 안전을 다룬 팀 기획 이후 공개 센서 기록으로 모델 네 가지를 비교했습니다  
한 번의 동작에서 잘라 낸 구간이 학습과 평가에 섞이지 않도록 원본 파일별로 나눴습니다

판정 기준을 낮추자 감지한 구간은 37개에서 43개로 늘었지만 원본으로 다시 세니 두 기준 모두 같은 낙상 다섯 건을 잡았습니다
