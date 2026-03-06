import { ComicPage } from "../ComicPage";
import { ComicPanel } from "../ComicPanel";
import { NarrationBox } from "../NarrationBox";
import { DialogueBubble } from "../DialogueBubble";
import panelSeance from "@/assets/panel-seance.jpg";
import { motion } from "framer-motion";

export const Page4 = () => {
  return (
    <ComicPage pageNumber={4} title="The Séance">
      {/* Panel 1 - Hands on planchette */}
      <ComicPanel 
        image={panelSeance} 
        alt="Fingers on the planchette"
        className="aspect-square max-w-xl mx-auto"
      >
        <NarrationBox position="top-center">
          They sat. Candles were lit. Shadows twisted unnaturally along the attic walls.
        </NarrationBox>
        <NarrationBox position="bottom-center">
          The board was silent.
        </NarrationBox>
      </ComicPanel>

      {/* Panel 2 - Movement */}
      <div className="grid grid-cols-3 gap-3">
        <ComicPanel 
          image={panelSeance} 
          alt="Planchette moving to YES"
          className="aspect-[3/4]"
          delay={0.1}
        >
          <div className="flex flex-col items-center justify-center h-full">
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="bg-background/90 px-4 py-2 rounded font-title text-2xl text-accent"
            >
              YES
            </motion.div>
          </div>
        </ComicPanel>
        
        <ComicPanel 
          image={panelSeance} 
          alt="Alex's nervous face"
          className="aspect-[3/4]"
          delay={0.2}
        >
          <DialogueBubble speaker="Alex" className="mt-auto">
            You're pushing it.
          </DialogueBubble>
        </ComicPanel>
        
        <ComicPanel 
          image={panelSeance} 
          alt="Sam's worried expression"
          className="aspect-[3/4]"
          delay={0.3}
        >
          <DialogueBubble speaker="Sam" className="mt-auto">
            I swear I'm not.
          </DialogueBubble>
        </ComicPanel>
      </div>

      {/* Panel 3 - MAMA */}
      <ComicPanel 
        image={panelSeance} 
        alt="Board spelling MAMA"
        className="aspect-[21/9]"
        delay={0.4}
      >
        <div className="flex items-center justify-center h-full">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="bg-shadow/90 px-8 py-4 border-2 border-accent"
          >
            <span className="font-title text-4xl md:text-6xl text-accent tracking-[0.5em]">
              M A M A
            </span>
          </motion.div>
        </div>
        <NarrationBox position="bottom-right">
          The attic grew colder. Their breath fogged the air.
        </NarrationBox>
      </ComicPanel>
    </ComicPage>
  );
};
