import {Composition} from "remotion";
import {MyComponent} from "./Composition";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="ClassroomMonthlyResetProcess"
      component={MyComponent}
      durationInFrames={4650}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{}}
    />
  );
};
