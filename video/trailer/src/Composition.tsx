import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const INK = "#261b26";
const PLUM = "#75425f";
const PINK = "#f3a9cb";
const CREAM = "#fffdf9";
const YELLOW = "#ffe976";
const BLUE = "#dff3f6";
const FONT = "'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif";

type SceneProps = {readonly durationInFrames: number};

const Backdrop = ({children, color = CREAM}: {readonly children: React.ReactNode; readonly color?: string}) => (
  <AbsoluteFill style={{backgroundColor: color, color: INK, fontFamily: FONT, overflow: "hidden"}}>
    <div style={{position: "absolute", inset: 0, opacity: 0.34, backgroundImage: "linear-gradient(90deg,rgba(230,140,180,.16) 1px,transparent 1px),linear-gradient(rgba(230,140,180,.16) 1px,transparent 1px)", backgroundSize: "54px 54px"}} />
    <div style={{position: "absolute", inset: 18, border: `2px solid ${INK}`, borderRadius: 26, pointerEvents: "none"}} />
    {children}
  </AbsoluteFill>
);

const Sparkle = ({x, y, size = 32, color = YELLOW}: {readonly x: number; readonly y: number; readonly size?: number; readonly color?: string}) => (
  <svg style={{position: "absolute", left: x, top: y}} width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
    <path d="M20 0Q23 15 40 20Q24 23 20 40Q17 24 0 20Q16 17 20 0" fill={color} stroke={INK} strokeWidth="1.5" />
  </svg>
);

const Brand = () => (
  <div style={{position: "absolute", top: 54, left: 76, display: "flex", alignItems: "center", gap: 18, fontSize: 31, fontWeight: 900, letterSpacing: -1}}>
    <span style={{color: "#e54791", fontSize: 42}}>✿</span> 우리 반, 새로고침
  </div>
);

const Caption = ({text, top = 790, delay = 0, color = INK}: {readonly text: string; readonly top?: number; readonly delay?: number; readonly color?: string}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame - delay, [0, 10, 84, 100], [0, 1, 1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const rise = interpolate(frame - delay, [0, 14], [22, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad)});
  return <div style={{position: "absolute", left: 95, right: 95, top, textAlign: "center", fontSize: 44, fontWeight: 900, color, opacity, translate: `0px ${rise}px`, lineHeight: 1.35, letterSpacing: -1}}>{text}</div>;
};

const SceneOne = ({durationInFrames}: SceneProps) => {
  const frame = useCurrentFrame();
  const scale = spring({frame, fps: 30, config: {damping: 15}});
  return <Backdrop color="#fff5f9"><Brand /><Sparkle x={1540} y={130} size={72} /><Sparkle x={260} y={720} size={38} color="#f3a9cb" />
    <div style={{position: "absolute", left: 110, top: 235, fontSize: 23, letterSpacing: 7, fontWeight: 800, color: PLUM}}>담임 선생님의 매달 반복 업무</div>
    <div style={{position: "absolute", left: 100, top: 320, width: 800, fontSize: 86, lineHeight: 1.18, fontWeight: 950, letterSpacing: -5}}>이번 달도<br />자리 바꾸는 날?</div>
    <div style={{position: "absolute", left: 115, top: 555, fontSize: 31, color: PLUM}}>자리 뽑고, 청소구역 나누고…</div>
    <div style={{position: "absolute", left: 1020, top: 235, width: 530, height: 390, borderRadius: 30, backgroundColor: CREAM, border: `3px solid ${INK}`, boxShadow: `12px 14px 0 ${PINK}`, padding: 28, scale: scale * 0.92 + 0.08}}>
      <div style={{fontSize: 28, fontWeight: 900}}>우리 반 · 이번 달 자리표</div>
      <div style={{display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginTop: 28}}>{Array.from({length: 12}, (_, i) => <div key={i} style={{height: 72, border: `2px solid ${INK}`, borderRadius: 13, backgroundColor: i % 4 === 1 ? BLUE : "#fff9fc", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 21}}>{i + 1}번</div>)}</div>
      <div style={{position: "absolute", left: 150, top: 315, width: 230, padding: 13, textAlign: "center", backgroundColor: "#fff", border: `2px solid ${INK}`, borderRadius: 12, fontSize: 21}}>명단 다시 확인…</div>
    </div>
    <Caption text="자리표, 청소구역표… 또 만들고 출력하고." top={825} />
    <div style={{position: "absolute", right: 74, bottom: 56, fontSize: 18, color: PLUM}}>{Math.round(durationInFrames / 30)}초 광고</div>
  </Backdrop>;
};

const SceneTwo = () => {
  const frame = useCurrentFrame();
  const cards = ["자리 다시 뽑기", "청소구역 나누기", "표 만들고 출력"];
  return <Backdrop color="#fffdf9"><Brand /><Sparkle x={1490} y={150} size={58} />
    <div style={{position: "absolute", top: 180, width: "100%", textAlign: "center", fontSize: 23, letterSpacing: 6, color: PLUM, fontWeight: 800}}>선생님의 매달 반복 업무</div>
    <div style={{position: "absolute", top: 250, width: "100%", textAlign: "center", fontSize: 70, fontWeight: 950, letterSpacing: -3}}>하나씩 하면, 생각보다 오래 걸리죠.</div>
    {cards.map((label, i) => {
      const reveal = spring({frame: frame - i * 13, fps: 30, config: {damping: 14}});
      return <div key={label} style={{position: "absolute", left: 145 + i * 535, top: 430, width: 420, height: 250, border: `3px solid ${INK}`, borderRadius: 28, backgroundColor: ["#fff3cb", "#e4f4f7", "#fbe7f0"][i], boxShadow: `9px 10px 0 ${INK}`, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 26, scale: reveal, opacity: reveal}}>
        <div style={{fontSize: 58}}>{["↻", "✦", "▤"][i]}</div><div style={{fontSize: 31, fontWeight: 900}}>{label}</div>
      </div>;
    })}
    <Caption text="매달의 작은 번거로움, 줄일 수 있다면?" top={790} />
  </Backdrop>;
};

const AppSidebar = ({active}: {readonly active: "자리뽑기" | "청소구역"}) => (
  <div style={{position: "absolute", left: 68, top: 145, width: 260, height: 665, borderRadius: 24, backgroundColor: "#fff0f7", border: `2px solid ${INK}`, boxShadow: `6px 7px 0 ${PINK}`, padding: 21}}>
    <div style={{display: "flex", flexDirection: "column", gap: 13}}>{["자리뽑기", "청소구역"].map((label, i) => <div key={label} style={{padding: "17px 18px", border: `2px solid ${INK}`, borderRadius: 17, backgroundColor: label === active ? PINK : "white", fontSize: 23, fontWeight: 900}}>{i === 0 ? "✿" : "✦"} {label}</div>)}</div>
    <div style={{fontSize: 27, fontWeight: 900, textAlign: "center", marginTop: 27}}>{active}</div>
    <div style={{fontSize: 47, textAlign: "center", marginTop: 16}}>🐻💗🌼</div>
    <div style={{marginTop: 35, padding: 12, border: `2px solid ${INK}`, borderRadius: 13, backgroundColor: "white", textAlign: "center", fontSize: 17}}>2026년 11월  다음 달</div>
    <div style={{marginTop: 12, padding: 12, border: `2px solid ${INK}`, borderRadius: 13, backgroundColor: YELLOW, textAlign: "center", fontSize: 17, fontWeight: 850}}>이미지 저장 인쇄 / PDF</div>
  </div>
);

const SceneThree = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return <Backdrop color="#fff6fa"><Brand /><AppSidebar active="자리뽑기"/><Sparkle x={1645} y={650} size={55} color="#e7f8fb" />
    <div style={{position: "absolute", left: 390, top: 150, right: 78, bottom: 125, background: "#fff", border: `2px solid #decdd8`, borderRadius: 26, padding: 34, boxShadow: `7px 8px 0 #efdee8`}}>
      <div style={{fontSize: 31, fontWeight: 900}}>우리 반 · 2026-11</div><div style={{fontSize: 20, color: PLUM, marginTop: 5}}>저장된 월별 배치</div>
      <div style={{margin: "35px 120px 22px", padding: 12, textAlign: "center", background: YELLOW, border: `2px solid ${INK}`, borderRadius: 13, fontSize: 21, fontWeight: 850}}>칠 판</div>
      <div style={{display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 13}}>{["16번", "14번", "7번", "19번", "21번", "15번", "8번", "3번", "5번", "25번", "18번", "2번", "4번", "6번", "28번", "12번", "9번", "22번", "27번", "17번", "13번", "24번", "23번", "10번"].map((name, i) => {
        const pop = spring({frame: frame - i * 2, fps, config: {damping: 13}});
        return <div key={`${name}-${i}`} style={{height: 92, border: `2px solid ${INK}`, borderRadius: 14, backgroundColor: i === 2 ? YELLOW : i % 2 ? BLUE : "#fff9fc", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 29, fontWeight: 900, scale: pop}}>{name}</div>;
      })}</div>
      <div style={{position: "absolute", right: 27, bottom: 22, padding: "14px 26px", border: `2px solid ${INK}`, borderRadius: 18, background: PINK, fontWeight: 900, fontSize: 21}}>두근두근, 뽑기! ✦</div>
    </div>
    <div style={{position: "absolute", left: 430, bottom: 52, fontSize: 29, fontWeight: 900}}>명단을 올리고, 우리 반 자리를 한눈에!</div>
  </Backdrop>;
};

const SceneFour = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const rolls = spring({frame, fps, config: {damping: 13}});
  const zones = [{name: "분리수거", people: ["3번 박나무", "8번 윤서연"], fixed: true}, {name: "교실", people: ["9번 장하준", "22번 고서아", "17번 안유준"], fixed: false}, {name: "복도", people: ["14번 신다은", "26번 배하린", "28번 허은우"], fixed: false}, {name: "특별실", people: ["13번 서준우", "15번 권시우", "7번 조도윤"], fixed: false}];
  return <Backdrop color="#f4fbfc"><Brand /><AppSidebar active="청소구역"/><Sparkle x={1640} y={730} size={45} />
    <div style={{position: "absolute", left: 390, top: 150, right: 78, bottom: 125, padding: 34, backgroundColor: "white", border: `2px solid #decdd8`, borderRadius: 26, boxShadow: `7px 8px 0 #efdee8`}}>
      <div style={{fontSize: 30, fontWeight: 900, marginBottom: 25}}>우리 반 · 이번 달 청소구역</div>
      <div style={{display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 18}}>{zones.map((zone, i) => <div key={zone.name} style={{height: 198, padding: 23, boxSizing: "border-box", border: `2px solid ${i === 0 ? PLUM : "#90c9d3"}`, borderRadius: 19, backgroundColor: ["#fff3f9", BLUE, "#fff9de", BLUE][i], boxShadow: `4px 5px 0 ${i === 0 ? PINK : "#c8e8ec"}`, opacity: rolls, translate: `0px ${interpolate(frame - i * 5, [0, 14], [18, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"})}px`}}>
        <span style={{fontSize: 18, border: `1px solid ${PLUM}`, borderRadius: 22, padding: "5px 12px", backgroundColor: zone.fixed ? "#ffe0ed" : "white"}}>{zone.fixed ? "고정 담당" : "이번 달 담당"}</span>
        <div style={{fontSize: 29, fontWeight: 900, marginTop: 14, marginBottom: 11}}>{zone.name}</div>
        <div style={{fontSize: 21, fontWeight: 750, lineHeight: 1.6}}>{zone.people.join(" · ")}</div>
      </div>)}</div>
    </div>
    <div style={{position: "absolute", left: 430, bottom: 54, fontSize: 29, fontWeight: 900}}>고정 담당자는 유지하고, 가변구역은 랜덤 배정!</div>
  </Backdrop>;
};

const SceneFive = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame, fps, config: {damping: 12}});
  return <Backdrop color="#fff5fa"><Brand /><Sparkle x={270} y={220} size={58} /><Sparkle x={1520} y={700} size={75} color={PINK} />
    <div style={{position: "absolute", top: 210, width: "100%", textAlign: "center", fontSize: 25, letterSpacing: 6, color: PLUM, fontWeight: 850}}>매달의 담임 업무를, 조금 더 가볍게</div>
    <div style={{position: "absolute", top: 310, width: "100%", textAlign: "center", fontSize: 79, fontWeight: 950, letterSpacing: -5}}>자리와 청소구역, 한 번에 새로고침</div>
    <div style={{position: "absolute", top: 450, width: "100%", textAlign: "center", fontSize: 34, color: PLUM}}>우리 반, 새로고침</div>
    <div style={{position: "absolute", left: 585, top: 570, width: 750, height: 112, borderRadius: 28, border: `3px solid ${INK}`, backgroundColor: YELLOW, boxShadow: `8px 9px 0 ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, fontWeight: 900, scale: pop}}>뽑기는 설레게, 준비는 간편하게 ✦</div>
    <div style={{position: "absolute", bottom: 100, width: "100%", textAlign: "center", fontSize: 25, color: PLUM}}>우리 반, 새로고침 · 선생님의 매달 작은 업무를 덜어주는 도구</div>
  </Backdrop>;
};

export const MyComponent: React.FC = () => {
  const {fps} = useVideoConfig();
  return <AbsoluteFill style={{backgroundColor: CREAM}}>
    <AbsoluteFill name="Opening · 매달 반복되는 번거로움" durationInFrames={7 * fps}><SceneOne durationInFrames={7 * fps} /></AbsoluteFill>
    <AbsoluteFill name="공감 · 세 가지 준비" from={7 * fps} durationInFrames={6 * fps}><SceneTwo /></AbsoluteFill>
    <AbsoluteFill name="자리뽑기 · 이름과 앞자리" from={13 * fps} durationInFrames={8 * fps}><SceneThree /></AbsoluteFill>
    <AbsoluteFill name="청소구역 · 고정과 가변" from={21 * fps} durationInFrames={8 * fps}><SceneFour /></AbsoluteFill>
    <AbsoluteFill name="마무리 · 우리 반, 새로고침" from={29 * fps} durationInFrames={6 * fps}><SceneFive /></AbsoluteFill>
  </AbsoluteFill>;
};
