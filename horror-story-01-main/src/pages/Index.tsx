import { ComicCover } from "@/components/ComicCover";
import { Page1 } from "@/components/pages/Page1";
import { Page2 } from "@/components/pages/Page2";
import { Page3 } from "@/components/pages/Page3";
import { Page4 } from "@/components/pages/Page4";
import { Page5 } from "@/components/pages/Page5";
import { Page6 } from "@/components/pages/Page6";
import { Page7 } from "@/components/pages/Page7";
import { Page8 } from "@/components/pages/Page8";
import { Page9 } from "@/components/pages/Page9";
import { Page10 } from "@/components/pages/Page10";
import { Page11 } from "@/components/pages/Page11";

const Index = () => {
  return (
    <main className="bg-background min-h-screen">
      <ComicCover />
      <div className="divide-y divide-border/30">
        <Page1 />
        <Page2 />
        <Page3 />
        <Page4 />
        <Page5 />
        <Page6 />
        <Page7 />
        <Page8 />
        <Page9 />
        <Page10 />
        <Page11 />
      </div>
    </main>
  );
};

export default Index;
