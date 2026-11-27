import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadBarlow } from "@remotion/google-fonts/BarlowCondensed";
import { loadFont as loadPlex } from "@remotion/google-fonts/IBMPlexMono";
import { MARKUP } from "./s1517.markup";
import { createEngine } from "./s1517.engine";

const barlow = loadBarlow("normal", { weights: ["500", "600"], subsets: ["latin"] });
const plex = loadPlex("normal", { weights: ["400", "500", "600"], subsets: ["latin"] });

const CSS = `
#stage{position:absolute;inset:0;background:#07111E;overflow:hidden}
#stage>svg,#stage>canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#stage text.m{font-family:${plex.fontFamily},monospace}
#stage text.d{font-family:${barlow.fontFamily},sans-serif}
#cam .ns{vector-effect:non-scaling-stroke}
`;

const HtmlScene: React.FC<{ scene: 15 | 17 }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const engine = useRef<((t: number) => void) | null>(null);
  const [handle] = useState(() => delayRender("fonts"));
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    Promise.all([barlow.waitUntilDone(), plex.waitUntilDone(), document.fonts.ready]).then(() => {
      setFontsReady(true);
      continueRender(handle);
    });
  }, [handle]);

  useLayoutEffect(() => {
    if (!engine.current) engine.current = createEngine(scene);
    engine.current(frame / fps);
  }, [frame, fps, fontsReady, scene]);

  return (
    <AbsoluteFill>
      <style>{CSS}</style>
      <div id="stage" dangerouslySetInnerHTML={{ __html: MARKUP }} />
    </AbsoluteFill>
  );
};

export const Scene15: React.FC = () => <HtmlScene scene={15} />;
export const Scene17: React.FC = () => <HtmlScene scene={17} />;
