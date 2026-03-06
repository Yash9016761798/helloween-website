import { ComicPage } from "../ComicPage";
import { ComicPanel } from "../ComicPanel";
import { NarrationBox } from "../NarrationBox";
import { DialogueBubble } from "../DialogueBubble";
import panelEntity from "@/assets/panel-entity.jpg";
import panelSeance from "@/assets/panel-seance.jpg";

export const Page9 = () => {
  return (
    <ComicPage pageNumber={9} title="Discovery">
      {/* Panel 1 - Alex runs in */}
      <ComicPanel 
        image={panelSeance} 
        alt="Alex rushing into the attic"
        className="aspect-video max-w-2xl mx-auto"
      >
        <DialogueBubble speaker="Alex" className="self-center">
          Sam?!
        </DialogueBubble>
      </ComicPanel>

      {/* Panel 2 - Sam's body */}
      <ComicPanel 
        image={panelEntity} 
        alt="Sam's body beside the Ouija board"
        className="aspect-[16/9]"
        delay={0.1}
      >
        <NarrationBox position="top-left">
          Alex called Sam's name and rushed back to the attic.
        </NarrationBox>
        <NarrationBox position="bottom-right" className="font-bold">
          Sam lay dead beside the Ouija board.
        </NarrationBox>
      </ComicPanel>

      {/* Panel 3 - Alex reads the letter */}
      <ComicPanel 
        image={panelEntity} 
        alt="Alex reading the letter, horrified"
        className="aspect-square max-w-md mx-auto"
        delay={0.2}
      >
        <NarrationBox position="top-center">
          The house had taken one.
        </NarrationBox>
        <DialogueBubble speaker="Alex" className="mt-auto self-center">
          Oh God…
        </DialogueBubble>
      </ComicPanel>
    </ComicPage>
  );
};
