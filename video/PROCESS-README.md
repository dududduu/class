# 우리 반, 새로고침 — 만든 과정 소개

screenshots의 실제 수정 전·후 화면과 프로젝트 CHECKLIST.md의 프롬프트를 바탕으로 만든 Remotion 과정 영상입니다.

- 영상: `classroom-monthly-reset-process.mp4`
- 길이: 2분 35초
- 크기: 1920 × 1080, 30fps
- 배경 음악: `public/process-documentary.wav` (155초 오리지널 연속 배경 음악)
- 구성: 디자인·문구·설정·학생 이름 표시 전후 비교 5가지, 실제 AI 요청 문장과 변경 이유

## 소스와 렌더

Remotion 소스는 `src/`, 음악 생성 스크립트는 `make-process-music.cjs`에 있습니다. 화면 비교용 캡처는 `public/`에 포함되어 있습니다.

```bash
npm install
npx remotion render ClassroomMonthlyResetProcess out/classroom-monthly-reset-process.mp4 --codec=h264 --crf=18 --pixel-format=yuv420p
```
