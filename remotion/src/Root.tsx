import { Composition } from "remotion";
import { Tank808 } from "./Tank808";
import { Scene10 } from "./Scene10";
import { Scene15, Scene17 } from "./Scenes1517";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Tank808" component={Tank808} durationInFrames={66 * 60} fps={60} width={1920} height={1080} />
    <Composition id="Scene10" component={Scene10} durationInFrames={15 * 60} fps={60} width={1920} height={1080} />
    <Composition id="Scene15" component={Scene15} durationInFrames={16 * 60} fps={60} width={1920} height={1080} />
    <Composition id="Scene17" component={Scene17} durationInFrames={16 * 60} fps={60} width={1920} height={1080} />
  </>
);
