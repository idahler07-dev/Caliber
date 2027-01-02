import { useId } from "react";
import { cn } from "@/lib/utils";

/** A cropped facade shares the card's baseline. The card colour shows through the shadows. */
export function CampusRelief({ name, compact = false }: { name: string; compact?: boolean }) {
  const id = useId();
  const metal = `url(#${id}-stone)`;
  const shade = `url(#${id}-shade)`;
  const bell = /Purdue/.test(name);
  const tower = /Michigan State|Cornell/.test(name);
  const spire = /Amherst College/.test(name);
  const library = /University of Rochester/.test(name);
  const dome = !name || /Massachusetts Institute of Technology/.test(name);
  const arches = /Arizona State|California/.test(name);
  return (
    <svg aria-hidden="true" viewBox="0 0 200 144" className={cn(
      "pointer-events-none absolute -bottom-px -right-2",
      compact
        ? "w-[65%] max-w-[170px] opacity-35 [mask-image:linear-gradient(90deg,transparent_15%,black_85%)] @max-[340px]:opacity-15 @max-[340px]:[mask-image:linear-gradient(0deg,transparent,black_75%)]"
        : "w-[53%] max-w-[196px] @max-[740px]:max-w-[156px]",
    )}>
      <defs>
        <linearGradient id={`${id}-stone`}>
          <stop stopColor="#fff" stopOpacity=".96" />
          <stop offset=".35" stopColor="#f5f7ff" stopOpacity=".88" />
          <stop offset=".72" stopColor="#cfdbef" stopOpacity=".75" />
          <stop offset="1" stopColor="#8b9bb3" stopOpacity=".68" />
        </linearGradient>
        <linearGradient id={`${id}-shade`} x2="0" y2="1">
          <stop stopColor="#030d21" stopOpacity=".65" />
          <stop offset="1" stopColor="#172d4d" stopOpacity=".1" />
        </linearGradient>
      </defs>
      {library ? (
        <g>
          <path fill={metal} d="M76 49a34 34 0 0 1 68 0v50H76Z" />
          <rect x="70" y="45" width="80" height="7" rx="3" fill={metal} />
          <path fill={shade} d="M76 52h68v15H76z" />
          {[82, 98, 114, 130].map(x => <rect key={x} x={x} y="58" width="8" height="24" rx="4" fill="#32405e" />)}
          <path fill={metal} d="M27 144V92h166v52Z" />
          <rect x="18" y="86" width="184" height="10" rx="2" fill={metal} />
          <path fill={shade} d="M27 96h166v18H27z" />
          {[36, 68, 100, 132, 164].map(x => <rect key={x} x={x} y="106" width="19" height="52" rx="9" fill="#26365a" />)}
        </g>
      ) : bell ? (
        <g>
          <path fill="#8e4d3f" d="M71 144V45h71v99Z" />
          <path fill="#673936" d="M124 45h18v99h-18z" />
          <path fill={metal} d="M66 45 98 14l48 31v7H66Z" />
          <path fill="#263348" opacity=".36" d="m98 14 26 31h22Z" />
          <path fill={metal} d="M96 15 99 0l3 15ZM66 45V25l5-9 5 9v20Zm52 0V25l5-9 5 9v20Zm19 0V25l5-9 5 9v20Z" />
          <path fill={shade} d="M71 52h71v12H71Zm0 48h71v13H71Z" />
          <circle cx="98" cy="76" r="17" fill="#fff9eb" stroke="#533130" strokeWidth="3" />
          <path d="M98 65v11l-7 5" stroke="#482c2b" strokeLinecap="round" strokeWidth="3" fill="none" />
          <rect x="66" y="96" width="81" height="6" rx="2" fill={metal} />
          <path fill="#36232b" d="M81 144v-16a17 17 0 0 1 34 0v16Z" />
          <path d="M81 144v-16a17 17 0 0 1 34 0v16" fill="none" stroke="#f7e4c3" strokeWidth="4" />
        </g>
      ) : tower || spire ? (
        <g>
          <path fill={metal} d="M80 39h62v105H80z" />
          <path fill="#13213a" opacity=".34" d="M126 39h16v105h-16z" />
          <path fill={shade} d="M80 40h62v13H80zM80 85h62v18H80z" />
          <path fill={metal} d={spire ? "M82 40 105 0l35 40Z" : "M79 39 98 14h23l22 25Z"} />
          <path fill="#243959" opacity=".36" d={spire ? "M105 0 123 40h17Z" : "M121 14 124 39h19Z"} />
          {[86,100,114,131].map(x => <rect key={x} x={x} y="52" width="6" height="23" rx="3" fill="#283650" />)}
          <rect x="74" y="38" width="74" height="6" rx="2" fill={metal} />
          <rect x="74" y="80" width="74" height="7" rx="2" fill={metal} />
          <circle cx="103" cy="110" r="16" fill="#19253c" opacity=".3" />
          <circle cx="103" cy="108" r="15" fill="#f7f9ff" stroke="#465571" strokeWidth="3" />
          <path d="M103 99v9l7 4" fill="none" stroke="#283650" strokeWidth="2.5" strokeLinecap="round" />
          <path fill={metal} d="M33 144v-27l52-16v43Zm104 0v-43l51 16v27Z" />
          <path d="m31 117 54-17m52 0 53 17" stroke="#d7e0f1" strokeWidth="5" strokeLinecap="round" />
          {[39,55,71,143,159,175].map(x => <rect key={x} x={x} y="121" width="9" height="34" rx="4.5" fill="#334158" />)}
        </g>
      ) : arches ? (
        <g>
          <path fill={metal} d="M15 144V85h39V61h20q32-54 64 0h22v24h40v59Z" />
          <path d="M14 85h40V61h20q32-54 64 0h22v24h40" fill="none" stroke="#fff" strokeWidth="6" strokeLinejoin="round" />
          <circle cx="106" cy="67" r="11" fill="#5a4653" stroke="#fff" strokeWidth="4" />
          {[28,61,94,127,160].map(x => <rect key={x} x={x} y="96" width="24" height="64" rx="12" fill="#523951" />)}
        </g>
      ) : (
        <g>
          {dome ? (
            <>
              <path d="M48 68a59 48 0 0 1 118 0v21H48Z" fill={metal} />
              <path d="M57 54q8-32 56-33-34 6-40 33Z" fill="white" opacity=".54" />
              <path d="M48 58h118v22H48Z" fill={shade} />
              <rect x="42" y="54" width="130" height="7" rx="3" fill={metal} />
            </>
          ) : (
            <g>
              <path fill={metal} d="M16 74 107 22l89 52Z" />
              <path fill={shade} d="M43 68 107 32l63 36Z" />
              <circle cx="107" cy="55" r="8" fill={metal} />
            </g>
          )}
          <rect x="28" y="78" width="157" height="78" fill="#41526c" />
          <path d="M28 84h157v60H28z" fill={shade} />
          {[29,55,81,107,133,159].map(x => <rect key={x} x={x} y="89" width="17" height="65" fill={metal} />)}
          {[26,52,78,104,130,156].map(x => <rect key={x} x={x} y="91" width="23" height="6" rx="2" fill={metal} />)}
          <rect x="26" y="96" width="153" height="9" fill={shade} />
          <rect x="21" y="78" width="170" height="13" rx="2" fill={metal} />
          <rect x="16" y="72" width="180" height="8" rx="3" fill={metal} />
          <path stroke="#fff" strokeOpacity=".68" strokeWidth="2" d="M20 73h171" />
        </g>
      )}
    </svg>
  );
}
