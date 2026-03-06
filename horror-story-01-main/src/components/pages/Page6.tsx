import { ComicPage } from "../ComicPage";
import { ComicPanel } from "../ComicPanel";
import { NarrationBox } from "../NarrationBox";
import panelEntity from "@/assets/panel-entity.jpg";

export const Page6 = () => {
  return (
    <ComicPage pageNumber={6} title="The Letter">
      {/* Panel 1 - Sam finds the letter */}
      <ComicPanel 
        image={panelEntity} 
        alt="Sam picking up stained paper"
        className="aspect-[4/3] max-w-2xl mx-auto"
      >
        <NarrationBox position="top-left">
          That was when Sam noticed the paper. It lay near the board, folded and stained.
        </NarrationBox>
        <NarrationBox position="bottom-right">
          The ink was smeared—as if written while screaming.
        </NarrationBox>
      </ComicPanel>

      {/* The Letter Content */}
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="letter-text rounded-sm p-6 space-y-4 text-center">
          <h3 className="font-title text-2xl text-blood mb-4">The Last Night of the Lady</h3>
          
          <p className="leading-relaxed">
            They locked the doors from the outside. I remember the sound of the bolt sliding into place—final, merciless.
          </p>
          
          <p className="leading-relaxed">
            The attic smelled of wax, iron, and fear. They tied my wrists with rope soaked in something dark and sticky.
          </p>
          
          <p className="leading-relaxed">
            I begged them to untie me. Some of them cried while doing this. Others watched in silence.
          </p>
        </div>
      </div>
    </ComicPage>
  );
};
