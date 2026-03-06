import { ComicPage } from "../ComicPage";
import { ComicPanel } from "../ComicPanel";
import { NarrationBox } from "../NarrationBox";
import { DialogueBubble } from "../DialogueBubble";
import { SFXText } from "../SFXText";
import panelEntity from "@/assets/panel-entity.jpg";

export const Page8 = () => {
  return (
    <ComicPage pageNumber={8} title="Sam">
      {/* Letter conclusion */}
      <div className="max-w-2xl mx-auto mb-6">
        <div className="letter-text rounded-sm p-6 space-y-4">
          <p className="leading-relaxed italic">
            Something entered me—cold, endless, cruel. My heart stopped… then beat again, wrong and heavy.
          </p>
          
          <p className="leading-relaxed italic">
            They buried what remained of me behind the house before dawn. But death did not take me. The house did.
          </p>
          
          <p className="leading-relaxed font-bold text-center text-lg">
            I am no longer the woman who died here.<br/>
            I am the punishment.
          </p>
        </div>
      </div>

      {/* Panel 1 - Sam reading */}
      <ComicPanel 
        image={panelEntity} 
        alt="Sam reading the letter in horror"
        className="aspect-[4/3] max-w-xl mx-auto"
      >
        <DialogueBubble speaker="Sam" className="mt-auto">
          She… she became something else.
        </DialogueBubble>
      </ComicPanel>

      {/* Panel 2 - Entity behind Sam */}
      <div className="grid grid-cols-2 gap-3">
        <ComicPanel 
          image={panelEntity} 
          alt="Dark silhouette behind Sam"
          className="aspect-square ghost-fade"
          delay={0.1}
        >
          <NarrationBox position="top-center">
            Sam lowered the paper. His hands trembled.
          </NarrationBox>
          <NarrationBox position="bottom-center" className="font-bold">
            Something stood beside him.
          </NarrationBox>
        </ComicPanel>
        
        <ComicPanel 
          image={panelEntity} 
          alt="Candle going out"
          className="aspect-square"
          delay={0.2}
        >
          <NarrationBox position="top-center">
            A breath brushed his ear.
          </NarrationBox>
          <div className="flex items-center justify-center h-full">
            <SFXText className="text-candle">Fffsshh</SFXText>
          </div>
          <NarrationBox position="bottom-center">
            The candle went out.
          </NarrationBox>
        </ComicPanel>
      </div>
    </ComicPage>
  );
};
