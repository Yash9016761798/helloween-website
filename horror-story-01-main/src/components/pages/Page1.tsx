import { ComicPage } from "../ComicPage";
import { ComicPanel } from "../ComicPanel";
import { NarrationBox } from "../NarrationBox";
import { DialogueBubble } from "../DialogueBubble";
import panelHouse from "@/assets/panel-house.jpg";

export const Page1 = () => {
  return (
    <ComicPage pageNumber={1} title="The Abandoned House">
      {/* Panel 1 - Wide establishing shot */}
      <ComicPanel 
        image={panelHouse} 
        alt="Abandoned house on stormy night"
        className="aspect-[16/9] md:aspect-[21/9]"
      >
        <NarrationBox position="top-left">
          It was a rain-soaked night when Alex and Sam reached the abandoned house at the edge of town.
        </NarrationBox>
      </ComicPanel>

      {/* Panel 2 - Dialogue at entrance */}
      <div className="grid grid-cols-2 gap-3">
        <ComicPanel 
          image={panelHouse} 
          alt="Alex and Sam at the entrance"
          className="aspect-square"
          delay={0.1}
        >
          <div className="mt-auto space-y-2">
            <DialogueBubble speaker="Alex">
              Tell me again why we're here.
            </DialogueBubble>
          </div>
        </ComicPanel>
        
        <ComicPanel 
          image={panelHouse} 
          alt="Door half open, darkness inside"
          className="aspect-square"
          delay={0.2}
        >
          <div className="mt-auto">
            <DialogueBubble speaker="Sam" position="right">
              Because it's abandoned. And allegedly haunted.
            </DialogueBubble>
          </div>
        </ComicPanel>
      </div>

      <NarrationBox variant="default" className="mx-auto text-center">
        Thunder rolled low across the sky, and the wind pressed against broken windows as if urging them to turn back.
      </NarrationBox>
    </ComicPage>
  );
};
