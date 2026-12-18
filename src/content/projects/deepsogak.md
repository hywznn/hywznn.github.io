---
name: 딥소각
order: 4
featured: true
group: 서비스 개발
intro: 웹에서 찾은 사진과 등록한 얼굴을 비교하는 서비스
problem: 저화질 사진 6000장 중 1268장은 얼굴을 찾지 못해 유사도를 계산하기도 전에 비교 대상에서 빠진 사실 확인
solution: 처음에 얼굴을 놓친 사진만 입력 크기를 키우고 최소 검출 점수를 낮춰 최대 두 번 재처리
result: 처음 놓친 사진 1268장 중 467장에서 얼굴 추가 검출
roles: [얼굴 비교 API 개발, 모델 검증]
stack: [Python, FastAPI, SCRFD, ArcFace]
links:
  - label: 얼굴 비교 API
    href: https://github.com/Chunbae-A/face-image/pull/9
  - label: 재검출 실험 코드
    href: https://github.com/Chunbae-A/face-image/pull/40
  - label: 저화질 사진 실험
    href: /posts/deepsogak-face-retry/
---

추가 검출한 467장 중 455장을 첫 재시도에서 찾아 기본 재시도 횟수로 한 번을 제안
