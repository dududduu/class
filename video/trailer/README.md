# 트레일러 영상 소스

`classroom-monthly-reset-trailer.mp4`를 Remotion으로 제작한 프로젝트 소스입니다. 1920×1080, 30fps, 35초 구성입니다.

## 렌더링

이 폴더에서 아래 명령을 실행하면 상위 `video` 폴더에 MP4를 렌더링합니다.

```bash
npm ci
npx remotion render ClassroomMonthlyResetTrailer ../classroom-monthly-reset-trailer.mp4 --codec=h264 --crf=18 --pixel-format=yuv420p
```

장면은 담임교사의 매달 반복 업무를 먼저 보여주고, 자리뽑기와 청소구역 배정으로 줄어드는 번거로움을 소개합니다.
