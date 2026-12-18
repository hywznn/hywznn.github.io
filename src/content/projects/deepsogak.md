---
name: 딥소각
order: 4
featured: true
group: 서비스 개발
intro: 웹에서 찾은 사진과 등록한 얼굴을 비교하는 서비스
role: 얼굴 비교 API 개발과 모델 검증
stack: [Python, FastAPI, SCRFD, ArcFace]
links:
  - label: 얼굴 비교 API
    href: https://github.com/Chunbae-A/face-image/pull/9
  - label: 재검출 실험 코드
    href: https://github.com/Chunbae-A/face-image/pull/40
  - label: 저화질 사진 실험
    href: /posts/deepsogak-face-retry/
---

사진에서 얼굴을 찾지 못하면 비교할 수 없다는 응답을 따로 돌려줬습니다

저화질 사진 6000장 중 처음에 놓친 사진만 다시 처리해 467장에서 얼굴을 더 찾았습니다  
그중 455장을 첫 재시도에서 찾아 평소에는 한 번만 더 돌리는 방안을 제안했습니다
