---
name: 딥소각
order: 4
featured: true
group: 서비스 개발
intro: 웹에서 찾은 사진과 등록한 얼굴을 비교하는 서비스
problem: 저화질 사진 6000장 중 1268장은 SCRFD가 얼굴을 검출하지 못해 ArcFace로 유사도를 계산하기 전에 비교 대상에서 제외
solution: 검출에 실패한 사진만 임계값을 0.60에서 0.50으로 낮춰 다시 처리하고 입력 크기는 640에서 최대 1280까지 단계적으로 확대
result: SCRFD 재검출로 저화질 사진의 얼굴 검출률 78.87%에서 86.65%로 향상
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

6000장 중 얼굴을 검출한 사진이 4732장에서 5199장으로 늘어 7.78%p 개선<br />
입력 크기 960에서 455장을 더 찾고 1280에서는 12장만 추가 검출해 기본 재시도는 한 번으로 제한할 것을 제안
