import { motion } from "framer-motion";
import panelHouse from "@/assets/panel-house.jpg";

export const ComicCover = () => {
  return (
    <section className="min-h-screen relative flex items-center justify-center overflow-hidden">
      {/* Background image with overlay */}
      <div className="absolute inset-0">
        <img
          src={panelHouse}
          alt="Abandoned house on stormy night"
          className="w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/60 to-transparent" />
      </div>

      {/* Content */}
      <div className="relative z-10 text-center px-4 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2 }}
        >
          <span className="text-candle font-narration text-lg md:text-xl tracking-[0.4em] uppercase">
            A Horror Comic Experience
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, delay: 0.5 }}
          className="font-title text-5xl md:text-7xl lg:text-8xl text-accent mt-6 mb-8 leading-tight animate-pulse-glow"
          style={{
            textShadow: "0 0 40px hsl(var(--blood-red) / 0.6), 0 0 80px hsl(var(--blood-red) / 0.3)"
          }}
        >
          The Last Night<br />of the Lady
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1 }}
          className="font-narration text-lg md:text-xl text-ghost/80 italic max-w-2xl mx-auto leading-relaxed"
        >
          "She never left. And somewhere in the attic, something waited—smiling."
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.5 }}
          className="mt-12"
        >
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="text-muted-foreground"
          >
            <span className="font-dialogue text-sm tracking-wider">SCROLL TO BEGIN</span>
            <div className="mt-2 text-2xl">↓</div>
          </motion.div>
        </motion.div>
      </div>

      {/* Candle flicker effect */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-candle/5 to-transparent candle-flicker pointer-events-none" />
    </section>
  );
};
