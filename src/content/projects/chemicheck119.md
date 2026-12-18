---
name: 케미체크119
order: 2
featured: true
group: 서비스 개발
intro: 화학사고 신고 중 물질명을 찾는 상황실 검색 도구
role: 백엔드 개발과 물질명 검색
stack: [Spring Boot, Python, FastAPI]
links:
  - label: 전사 연동 코드
    href: https://github.com/chemicheck119-lab/back/pull/49
  - label: 검색 엔진
    href: https://github.com/chemicheck119-lab/analysis-engine
  - label: 물질명 검색 실험
    href: /posts/chemicheck119/
---

신고 통화를 글로 옮긴 내용을 상황실 화면에 전달하고 담당자가 확인한 물질명으로 등록번호를 찾는 기능을 만들었습니다

과거 신고에 쓰인 이름을 반영하자 울산소방 기록 419건에서 첫 후보가 맞은 건수가 136건에서 376건으로 늘었습니다  
처음 보는 표현 60건에서는 전후 모두 17건만 맞혔습니다
