import { ComicPage } from "../ComicPage";
import { ComicPanel } from "../ComicPanel";
import { NarrationBox } from "../NarrationBox";
import { DialogueBubble } from "../DialogueBubble";
import panelPortrait from "@/assets/panel-portrait.jpg";

export const Page2 = () => {
  return (
    <ComicPage pageNumber={2} title="The Portrait">
      {/* Panel 1 - Lightning reveals portrait */}
      <ComicPanel 
        image={panelPortrait} 
        alt="Portrait revealed by lightning"
        className="aspect-[4/5] max-w-lg mx-auto"
      >
        <NarrationBox position="top-center">
          A sudden flash of lightning illuminated an old portrait—a beautiful woman, her face calm, almost warm, yet deeply unsettling.
        </NarrationBox>
      </ComicPanel>

      {/* Panel 2 - Close-up and dialogue */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <ComicPanel 
          image={panelPortrait} 
          alt="Close-up on portrait's haunting eyes"
          className="aspect-square"
          delay={0.1}
        >
          <NarrationBox position="top-left" className="text-sm">
            Beneath the frame, faded writing said she had died twenty years ago at the age of thirty. The cause of death—unknown.
          </NarrationBox>
        </ComicPanel>
        
        <div className="space-y-3">
          <ComicPanel 
            image={panelPortrait} 
            alt="Sam studying the portrait"
            className="aspect-video"
            delay={0.2}
          >
            <div className="mt-auto">
              <DialogueBubble speaker="Sam">
                She would've been the admiration of most men in her time.
              </DialogueBubble>
            </div>
          </ComicPanel>
          
          <ComicPanel 
            image={panelPortrait} 
            alt="Alex looking disturbed"
            className="aspect-video"
            delay={0.3}
          >
            <div className="mt-auto">
              <DialogueBubble speaker="Alex">
                Stop. That's exactly why this place feels wrong.
              </DialogueBubble>
            </div>
          </ComicPanel>
        </div>
      </div>

      <NarrationBox variant="default" className="mx-auto text-center italic">
        They moved on, the woman's eyes seeming to follow them.
      </NarrationBox>
    </ComicPage>
  );
};
