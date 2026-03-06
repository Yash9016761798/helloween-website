import { ComicPage } from "../ComicPage";
import { ComicPanel } from "../ComicPanel";
import { NarrationBox } from "../NarrationBox";
import { SFXText } from "../SFXText";
import panelEntity from "@/assets/panel-entity.jpg";
import panelPortrait from "@/assets/panel-portrait.jpg";

export const Page10 = () => {
  return (
    <ComicPage pageNumber={10} title="No Escape">
      {/* Panel 1 - Alex tries to escape */}
      <ComicPanel 
        image={panelEntity} 
        alt="Alex reading the paper, understanding"
        className="aspect-[4/3] max-w-xl mx-auto"
      >
        <NarrationBox position="top-left">
          Alex read the paper, understanding crashing over him too late.
        </NarrationBox>
        <NarrationBox position="bottom-center">
          He turned to run—
        </NarrationBox>
      </ComicPanel>

      {/* Panel 2 - Door slams */}
      <div className="grid grid-cols-2 gap-3">
        <ComicPanel 
          image={panelEntity} 
          alt="Attic door slamming shut"
          className="aspect-square"
          delay={0.1}
        >
          <div className="flex items-center justify-center h-full">
            <SFXText className="text-6xl">SLAM!</SFXText>
          </div>
        </ComicPanel>
        
        <ComicPanel 
          image={panelPortrait} 
          alt="Portrait closer than before, smiling"
          className="aspect-square ghost-fade"
          delay={0.2}
        >
          <NarrationBox position="bottom-center" className="text-sm">
            The portrait leaned against the wall now, closer than before—her lips curved into something almost like a smile.
          </NarrationBox>
        </ComicPanel>
      </div>

      {/* Panel 3 - Rain continues */}
      <ComicPanel 
        image={panelEntity} 
        alt="Rain falling harder outside"
        className="aspect-[21/9]"
        delay={0.3}
      >
        <NarrationBox position="bottom-center" className="font-bold text-lg">
          Rain fell harder.
        </NarrationBox>
      </ComicPanel>
    </ComicPage>
  );
};
