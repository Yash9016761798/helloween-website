import { motion } from "framer-motion";

interface SFXTextProps {
  children: React.ReactNode;
  className?: string;
}

export const SFXText = ({ children, className = "" }: SFXTextProps) => {
  return (
    <motion.span
      initial={{ scale: 0, rotate: -10 }}
      whileInView={{ scale: 1, rotate: 0 }}
      viewport={{ once: true }}
      transition={{ 
        type: "spring",
        stiffness: 300,
        damping: 15,
        delay: 0.2
      }}
      className={`sfx-text text-4xl md:text-5xl font-bold inline-block ${className}`}
    >
      {children}
    </motion.span>
  );
};
