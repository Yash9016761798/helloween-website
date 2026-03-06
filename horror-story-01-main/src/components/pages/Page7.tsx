import { ComicPage } from "../ComicPage";
import { ComicPanel } from "../ComicPanel";
import { NarrationBox } from "../NarrationBox";
import panelRitual from "@/assets/panel-ritual.jpg";

export const Page7 = () => {
  return (
    <ComicPage pageNumber={7} title="The Ritual">
      {/* Panel 1 - Hooded figures */}
      <ComicPanel 
        image={panelRitual} 
        alt="Hooded figures chanting around the woman"
        className="aspect-[16/9]"
      >
        <NarrationBox position="top-center">
          The candles were lit one by one. Each flame felt like an eye staring into my soul.
        </NarrationBox>
      </ComicPanel>

      {/* Letter content continues */}
      <div className="max-w-2xl mx-auto">
        <div className="letter-text rounded-sm p-6 space-y-4">
          <p className="leading-relaxed italic">
            They carved symbols into the floor, not knowing what they meant—only that the book told them to. 
            They said the ritual would free me.
          </p>
          
          <p className="leading-relaxed italic font-semibold">
            But when they began chanting, the air changed. The shadows stretched. 
            The walls groaned like something alive was waking up inside them.
          </p>
        </div>
      </div>

      {/* Panel 2 - Entity enters */}
      <ComicPanel 
        image={panelRitual} 
        alt="Dark entity emerging from shadows"
        className="aspect-video max-w-3xl mx-auto ghost-fade"
        delay={0.2}
      >
        <NarrationBox position="top-left">
          That was when it arrived.
        </NarrationBox>
        <div className="letter-text mx-auto mt-auto max-w-md text-center">
          <p className="text-sm">
            A voice filled the attic—low, ancient, hungry. It spoke my name from inside my head.
          </p>
        </div>
      </ComicPanel>

      <div className="letter-text max-w-xl mx-auto p-4 text-center">
        <p className="font-semibold text-lg">
          "Do you want them to suffer as you have?"
        </p>
        <p className="mt-2 text-sm italic">
          I didn't answer. My silence was enough.
        </p>
      </div>
    </ComicPage>
  );
};
