---
name: BERTopic 기반 논문 군집화
order: 6
group: 데이터 실험
intro: 범죄심리학 논문 초록 577편의 연구 주제 분석
problem: 첫 분석에서 다섯 군집 모두 상위 세 단어에 the나 and 같은 불용어가 포함돼 대표어만으로 연구 주제를 구분하는 데 한계
solution: spaCy로 영어 불용어를 제거하고 BERTopic으로 다시 군집화한 뒤 c-TF-IDF로 각 군집을 구별하는 대표어 추출
result: 초록 577편 중 368편을 10개 군집으로 분류하고 연구 주제 도출
roles: [텍스트 전처리, 토픽 모델링]
stack: [Python, BERTopic, spaCy]
links:
  - label: 분석 노트북 보기
    href: https://github.com/hywznn/TM-criminal-psychology-bertopic
---

군집별 대표어를 검토해 목격자 진술의 신뢰도 등 구체적인 주제명 부여<br />
어느 군집에도 속하지 않은 초록은 146편에서 209편으로 증가
