import { motion } from "framer-motion";

interface PageTitleProps {
  pageNumber: number;
  title: string;
}

export const PageTitle = ({ pageNumber, title }: PageTitleProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="text-center py-6 md:py-8"
    >
      <span className="text-muted-foreground font-narration text-sm uppercase tracking-[0.3em]">
        Page {pageNumber}
      </span>
      <h2 className="page-title text-2xl md:text-4xl mt-2 uppercase">
        {title}
      </h2>
    </motion.div>
  );
};
