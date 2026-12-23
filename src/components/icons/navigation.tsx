import type { Icon } from "@/components/ui/icons";
import { Glyph, type IconArtName } from "./icon-art";

function symbol(name: IconArtName): Icon {
  return function SymbolIcon({ size = 24, filled = false, ...props }) {
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" {...props}>
        <Glyph name={name} active={filled} />
      </svg>
    );
  };
}

export const Home = symbol("home");
export const Campus = symbol("campus");
export const Checklist = symbol("folder");
export const Pen = symbol("essay");
export const Coin = symbol("cost");
export const Book = symbol("book");
export const Chat = symbol("chat");
export const Search = symbol("explore");
