import { motion } from "framer-motion";

interface DialogueBubbleProps {
  speaker?: string;
  children: React.ReactNode;
  position?: "left" | "right" | "center";
  className?: string;
}

export const DialogueBubble = ({ 
  speaker,
  children, 
  position = "left",
  className = ""
}: DialogueBubbleProps) => {
  const positionClasses = {
    left: "self-start",
    right: "self-end",
    center: "self-center",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.3, delay: 0.4 }}
      className={`dialogue-bubble ${positionClasses[position]} max-w-[75%] ${className}`}
    >
      {speaker && (
        <span className="font-bold text-xs uppercase tracking-wider text-blood block mb-1">
          {speaker}:
        </span>
      )}
      <span>{children}</span>
    </motion.div>
  );
};
