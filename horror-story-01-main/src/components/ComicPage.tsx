import { ReactNode } from "react";
import { PageTitle } from "./PageTitle";

interface ComicPageProps {
  pageNumber: number;
  title: string;
  children: ReactNode;
}

export const ComicPage = ({ pageNumber, title, children }: ComicPageProps) => {
  return (
    <section className="min-h-screen py-4 md:py-8 px-4">
      <div className="max-w-5xl mx-auto">
        <PageTitle pageNumber={pageNumber} title={title} />
        <div className="space-y-3">
          {children}
        </div>
      </div>
    </section>
  );
};
