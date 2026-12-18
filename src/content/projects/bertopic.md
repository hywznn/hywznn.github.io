---
name: BERTopic 기반 논문 군집화
order: 6
group: 데이터 실험
intro: 범죄심리학 논문 초록 577편의 연구 주제 분석
problem: 첫 분석에서 다섯 군집 모두 대표 단어 상위 세 개에 the나 and가 포함돼 연구 주제를 구분하는 데 한계
solution: 영문 초록을 소문자로 통일하고 불용어를 제거한 뒤 BERTopic으로 재분석해 군집별 대표 단어를 바탕으로 주제명 부여
result: 초록 577편 중 368편을 10개 군집으로 분류
roles: [텍스트 전처리, 토픽 모델링]
stack: [Python, BERTopic]
links:
  - label: 분석 노트북 보기
    href: https://github.com/hywznn/TM-criminal-psychology-bertopic
---

증거와 배심원 등 주제를 드러내는 단어가 대표어로 뽑혔지만 미분류 초록은 146편에서 209편으로 증가
