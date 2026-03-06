import { ComicPage } from "../ComicPage";
import { ComicPanel } from "../ComicPanel";
import { NarrationBox } from "../NarrationBox";
import { DialogueBubble } from "../DialogueBubble";
import { SFXText } from "../SFXText";
import panelSeance from "@/assets/panel-seance.jpg";
import { motion } from "framer-motion";

export const Page5 = () => {
  return (
    <ComicPage pageNumber={5} title="Refusal">
      {/* Panel 1 - Candles flickering */}
      <ComicPanel 
        image={panelSeance} 
        alt="Candles flickering wildly"
        className="aspect-video candle-flicker"
      >
        <NarrationBox position="top-left">
          The board began answering without being asked. The planchette circled faster, impatient, alive.
        </NarrationBox>
        <DialogueBubble speaker="Alex" className="mt-auto">
          We're done. Goodbye.
        </DialogueBubble>
      </ComicPanel>

      {/* Panel 2 - SLAM to NO */}
      <div className="grid grid-cols-2 gap-3">
        <ComicPanel 
          image={panelSeance} 
          alt="Planchette slamming to NO"
          className="aspect-square"
          delay={0.1}
        >
          <div className="flex flex-col items-center justify-center h-full gap-4">
            <SFXText>SLAM!</SFXText>
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 0.5, repeat: Infinity }}
              className="bg-accent text-accent-foreground px-6 py-3 font-title text-3xl"
            >
              NO
            </motion.div>
          </div>
        </ComicPanel>
        
        <ComicPanel 
          image={panelSeance} 
          alt="Board spelling STAY"
          className="aspect-square"
          delay={0.2}
        >
          <div className="flex flex-col items-center justify-center h-full">
            <motion.div
              animate={{ 
                textShadow: [
                  "0 0 10px hsl(var(--blood-red))",
                  "0 0 30px hsl(var(--blood-red))",
                  "0 0 10px hsl(var(--blood-red))"
                ]
              }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="font-title text-5xl md:text-6xl text-accent tracking-[0.3em]"
            >
              S T A Y
            </motion.div>
          </div>
          <NarrationBox position="bottom-center" className="text-sm">
            It was no longer answering. It was commanding.
          </NarrationBox>
        </ComicPanel>
      </div>

      {/* Panel 3 - Door slams */}
      <ComicPanel 
        image={panelSeance} 
        alt="Thunder and door slamming"
        className="aspect-[21/9]"
        delay={0.3}
      >
        <div className="flex items-center justify-between h-full px-8">
          <NarrationBox>
            Thunder cracked overhead.
          </NarrationBox>
          <div className="text-center">
            <SFXText className="animate-pulse-glow">SLAM!</SFXText>
          </div>
          <NarrationBox>
            The attic door slammed shut.
          </NarrationBox>
        </div>
      </ComicPanel>
    </ComicPage>
  );
};
