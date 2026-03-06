import { motion } from "framer-motion";

interface NarrationBoxProps {
  children: React.ReactNode;
  position?: "top-left" | "top-right" | "bottom-left" | "bottom-right" | "top-center" | "bottom-center";
  variant?: "default" | "letter";
  className?: string;
}

export const NarrationBox = ({ 
  children, 
  position = "top-left",
  variant = "default",
  className = ""
}: NarrationBoxProps) => {
  const positionClasses = {
    "top-left": "self-start",
    "top-right": "self-end",
    "bottom-left": "self-start mt-auto",
    "bottom-right": "self-end mt-auto",
    "top-center": "self-center",
    "bottom-center": "self-center mt-auto",
  };

  const variantClasses = variant === "letter" ? "letter-text" : "narration-box";

  return (
    <motion.div
      initial={{ opacity: 0, x: position.includes("left") ? -20 : position.includes("right") ? 20 : 0 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: 0.3 }}
      className={`${variantClasses} ${positionClasses[position]} max-w-[80%] ${className}`}
    >
      {children}
    </motion.div>
  );
};
