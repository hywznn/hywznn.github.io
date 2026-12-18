---
name: 케미체크119
order: 2
featured: true
group: 서비스 개발
intro: 화학사고 신고 중 물질명을 찾는 상황실 검색 도구
problem: 울산소방 신고 419건 중 108건은 정답에 해당하는 CAS 등록번호가 검색 목록에 없어 유사도 순위를 조정해도 찾을 수 없음을 확인
solution: CAS 등록번호별로 과거 신고 명칭을 별칭으로 추가하고 신고 기록에만 있는 물질은 유사 검색에서 제외해 표기가 정확히 일치할 때만 반환
result: 물질명 검색 1순위 적중률 32.46%에서 89.74%로 향상
roles: [백엔드 개발, 물질명 검색 엔진 구현]
stack: [Spring Boot, Python, FastAPI]
links:
  - label: 전사 연동 코드
    href: https://github.com/chemicheck119-lab/back/pull/49
  - label: 검색 엔진
    href: https://github.com/chemicheck119-lab/analysis-engine
  - label: 물질명 검색 실험
    href: /posts/chemicheck119/
---

2020년 신고 기록 419건 기준 136건에서 376건으로 늘어 57.28%p 개선<br />
이전 신고에 없던 표현 60건에서는 적용 전후 모두 17건만 일치
