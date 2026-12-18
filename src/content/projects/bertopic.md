---
name: 범죄심리학 논문 분석
order: 6
group: 데이터 실험
intro: 범죄심리학 논문 초록 577편에서 연구 주제 찾기
role: 텍스트 분석과 주제 분류
stack: [Python, BERTopic]
links:
  - label: 분석 노트북과 보고서
    href: https://github.com/hywznn/TM-criminal-psychology-bertopic
---

어느 주제에서나 자주 보이는 영어 단어를 걷어 내고 논문을 다시 묶어 봤습니다  
대표 단어에서 증거나 배심원처럼 주제를 짐작할 만한 말이 보이기 시작했지만 어느 묶음에도 들지 못한 초록은 146편에서 209편으로 늘었습니다

각 묶음의 대표 단어와 GPT가 제안한 이름을 비교하며 목격자 진술의 신뢰도처럼 독자가 구분할 수 있는 제목을 붙였습니다
