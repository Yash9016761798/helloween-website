import { ComicPage } from "../ComicPage";
import { ComicPanel } from "../ComicPanel";
import { NarrationBox } from "../NarrationBox";
import panelEnding from "@/assets/panel-ending.jpg";
import panelDemonEnding from "@/assets/panel-demon-ending.jpg";
import { motion } from "framer-motion";

export const Page11 = () => {
  return (
    <ComicPage pageNumber={11} title="The End">
      {/* Panel 1 - Dawn, bodies on lawn */}
      <ComicPanel 
        image={panelEnding} 
        alt="Bodies of Alex and Sam on the lawn at dawn"
        className="aspect-[16/9]"
      >
        <NarrationBox position="top-left">
          At dawn, the bodies of Alex and Sam were found on the lawn outside the house.
        </NarrationBox>
      </ComicPanel>

      {/* Panel 2 - No explanation */}
      <div className="max-w-2xl mx-auto">
        <div className="narration-box text-center py-6">
          <p className="text-lg">
            There were no signs of struggle. No visible wounds. No explanation.
          </p>
        </div>
      </div>

      {/* Panel 3 - The Demon Lady in Rocking Chair */}
      <ComicPanel 
        image={panelDemonEnding} 
        alt="The demonic lady sitting in her rocking chair with an evil smile"
        className="aspect-video max-w-4xl mx-auto"
        delay={0.1}
      >
        <NarrationBox position="top-center">
          The house stood silent once more. The portrait was gone. The Ouija board was never found.
        </NarrationBox>
      </ComicPanel>

      {/* Final narration with demon reveal */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1, delay: 0.5 }}
        className="max-w-xl mx-auto text-center py-8"
      >
        <p className="font-narration text-xl italic text-ghost leading-relaxed">
          And somewhere in the attic, something waited—
        </p>
        <motion.p
          animate={{ 
            textShadow: [
              "0 0 10px hsl(var(--blood-red) / 0.5)",
              "0 0 30px hsl(var(--blood-red) / 0.8)",
              "0 0 10px hsl(var(--blood-red) / 0.5)"
            ],
            scale: [1, 1.02, 1]
          }}
          transition={{ duration: 2, repeat: Infinity }}
          className="font-title text-4xl md:text-5xl text-accent mt-4"
        >
          smiling.
        </motion.p>
      </motion.div>

      {/* THE END */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 1 }}
        className="text-center py-12"
      >
        <h2 
          className="font-title text-5xl md:text-7xl text-accent"
          style={{
            textShadow: "0 0 40px hsl(var(--blood-red) / 0.6), 0 0 80px hsl(var(--blood-red) / 0.3)"
          }}
        >
          THE END
        </h2>
        <p className="text-muted-foreground mt-4 font-dialogue text-sm tracking-wider">
          A Horror Comic Experience
        </p>
      </motion.div>
    </ComicPage>
  );
};
