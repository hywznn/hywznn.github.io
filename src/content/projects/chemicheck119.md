---
name: 케미체크119
order: 2
featured: true
group: 서비스 개발
intro: 화학사고 신고 중 물질명을 찾는 상황실 검색 도구
problem: 울산소방 신고 419건 중 108건은 해당 물질의 CAS 등록번호가 검색 목록에 없어 순위를 바꿔도 찾을 수 없음을 확인
solution: 과거 신고에 쓰인 이름을 별칭으로 추가하고 목록에 없던 물질은 신고 당시 표기와 정확히 일치할 때만 후보에 포함
result: 첫 검색 후보 적중 건수 136건에서 376건으로 증가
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

평가에 쓴 419건 중 처음 보는 표현 60건에서는 개선 전후 모두 17건만 일치
