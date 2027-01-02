import { useId } from "react";
import { cn } from "@/lib/utils";

/** A cropped facade shares the card's baseline. The card colour shows through the shadows. */
export function CampusRelief({ name, compact = false }: { name: string; compact?: boolean }) {
  const id = useId();
  const metal = `url(#${id}-stone)`;
  const shade = `url(#${id}-shade)`;
  const tower = /Purdue|Michigan State|Cornell/.test(name);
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
      <path fill="#fff" opacity=".16" d="M0 144v-27h37V95h129V77h34v67Z" />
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
      ) : tower || spire ? (
        <g>
          <path fill={metal} d="M85 39h52v105H85z" />
          <path fill="#13213a" opacity=".34" d="M123 39h14v105h-14z" />
          <path fill={shade} d="M85 40h52v13H85zM85 85h52v18H85z" />
          <path fill={metal} d={spire ? "M82 40 105 0l35 40Z" : "M79 39 98 14h23l22 25Z"} />
          <path fill="#243959" opacity=".36" d={spire ? "M105 0 123 40h17Z" : "M121 14 124 39h19Z"} />
          {[90,102,114,127].map(x => <rect key={x} x={x} y="52" width="6" height="23" rx="3" fill="#283650" />)}
          <rect x="79" y="38" width="64" height="6" rx="2" fill={metal} />
          <rect x="80" y="80" width="62" height="7" rx="2" fill={metal} />
          <circle cx="104" cy="108" r="13" fill="#f7f9ff" stroke="#465571" strokeWidth="3" />
          <path d="M104 100v8l6 3" fill="none" stroke="#283650" strokeWidth="2.5" strokeLinecap="round" />
          <path fill={metal} d="M26 116h56v28H26zM141 104h64v40h-64z" />
          {[33,50,67,149,166,183].map(x => <rect key={x} x={x} y="123" width="9" height="35" rx="4" fill="#334158" />)}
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
          <rect x="22" y="89" width="168" height="11" fill={shade} />
          <rect x="21" y="78" width="170" height="13" rx="2" fill={metal} />
          <rect x="16" y="72" width="180" height="8" rx="3" fill={metal} />
          <path stroke="#fff" strokeOpacity=".68" strokeWidth="2" d="M20 73h171" />
        </g>
      )}
    </svg>
  );
}
