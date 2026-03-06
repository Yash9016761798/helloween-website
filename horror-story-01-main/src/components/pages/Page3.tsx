import { ComicPage } from "../ComicPage";
import { ComicPanel } from "../ComicPanel";
import { NarrationBox } from "../NarrationBox";
import { DialogueBubble } from "../DialogueBubble";
import panelAttic from "@/assets/panel-attic.jpg";

export const Page3 = () => {
  return (
    <ComicPage pageNumber={3} title="The Attic">
      {/* Panel 1 - Attic entrance */}
      <ComicPanel 
        image={panelAttic} 
        alt="Dusty attic with long shadows"
        className="aspect-[16/9]"
      >
        <NarrationBox position="top-left">
          The stairs groaned as they climbed to the attic. The air grew colder with every step.
        </NarrationBox>
      </ComicPanel>

      {/* Panel 2 - Discovery */}
      <div className="grid grid-cols-2 gap-3">
        <ComicPanel 
          image={panelAttic} 
          alt="Ouija board uncovered"
          className="aspect-[4/5]"
          delay={0.1}
        >
          <NarrationBox position="top-center" className="text-sm">
            Beneath torn cloth and thick dust, they found a wooden Ouija board. Beside it sat a sealed silver box.
          </NarrationBox>
        </ComicPanel>
        
        <ComicPanel 
          image={panelAttic} 
          alt="Silver box with pentagram"
          className="aspect-[4/5]"
          delay={0.2}
        >
          <NarrationBox position="bottom-center" className="text-sm">
            Inside lay a dark wooden planchette, resting within an etched pentagram carved into the base.
          </NarrationBox>
        </ComicPanel>
      </div>

      {/* Panel 3 - Dialogue */}
      <ComicPanel 
        image={panelAttic} 
        alt="Alex looking nervous, Sam confident"
        className="aspect-[21/9]"
        delay={0.3}
      >
        <div className="flex justify-between items-end h-full">
          <DialogueBubble speaker="Alex" position="left">
            This isn't funny. Let's leave.
          </DialogueBubble>
          <DialogueBubble speaker="Sam" position="right">
            It's just a game.
          </DialogueBubble>
        </div>
      </ComicPanel>
    </ComicPage>
  );
};
