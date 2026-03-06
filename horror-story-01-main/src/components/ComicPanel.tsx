import { motion } from "framer-motion";
import { ReactNode } from "react";

interface ComicPanelProps {
  image: string;
  alt: string;
  className?: string;
  children?: ReactNode;
  delay?: number;
}

export const ComicPanel = ({ 
  image, 
  alt, 
  className = "", 
  children,
  delay = 0 
}: ComicPanelProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, delay }}
      className={`comic-panel relative ${className}`}
    >
      <img
        src={image}
        alt={alt}
        className="w-full h-full object-cover"
      />
      {children && (
        <div className="absolute inset-0 flex flex-col justify-between p-3 pointer-events-none z-10">
          {children}
        </div>
      )}
    </motion.div>
  );
};
