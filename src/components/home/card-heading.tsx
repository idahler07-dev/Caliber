import { StudyArt } from "@/components/icons/study-art";
import Link from "next/link";
import { ChevronRight } from "@/components/ui/icons";

// Warm paper, muted blue-green shadows and one tangerine detail per scene.
const scenes = {
  practice: (
    <>
      <path fill="#e0e9e6" d="M6 63Q23 37 42 47T75 34Q101 17 114 62Z"/>
      <g transform="rotate(-8 55 43)">
        <rect x="15" y="43" width="75" height="22" rx="7" fill="#668b89"/>
        <path d="M90 47H24a7 7 0 0 0 0 14h66q-4-7 0-14" fill="#fff3dc"/>
        <path d="M28 54h57" stroke="#e4d4bc" strokeWidth="2"/>
        <path d="M67 53h11v18l-5.5-4-5.5 4Z" fill="#db672c"/>
        <rect x="24" y="24" width="74" height="19" rx="7" fill="#abbeba"/>
        <path d="M24 28h65a5.5 5.5 0 0 1 0 11H24q3-6 0-11" fill="#fff7ea"/>
      </g>
      <g transform="rotate(35 92 34)">
        <path d="M86 9q0-5 5-5h2q5 0 5 5v45H86Z" fill="#f4a459"/>
        <path d="M93 15h5v39h-5" fill="#da7632"/>
        <path d="M86 54h12l-6 14Z" fill="#e4c393"/>
        <path d="M90 63h4l-2 5Z" fill="#476660"/>
        <path d="M86 13h12" stroke="#fff3dc" strokeWidth="4"/>
      </g>
    </>
  ),
  scores: (
    <>
      <circle cx="49" cy="36" r="24" fill="#ffebce"/>
      <path d="M7 66 38 30 73 66M65 66l27-32 23 32" fill="#c4d7d4"/>
      <path d="M68 40V7" stroke="#496967" strokeWidth="3" strokeLinecap="round"/>
      <path d="M69 7q8-6 16-2t16 1l-5 7 5 7q-8 3-16-1t-16 1Z" fill="#e87539"/>
      <path d="M25 66 68 23l39 43Z" fill="#92b5b1"/>
      <path d="m68 23 39 43H77Z" fill="#567e79"/>
      <path d="m47 44 21-21 20 22-14-5-6 8-8-8Z" fill="#fffaf0"/>
      <path d="M10 66q22-12 51-4t48 4Z" fill="#759791"/>
    </>
  ),
  deadlines: (
    <g transform="rotate(7 60 38)">
      <path d="M35 14h52q6 0 8 8l12 40H55Z" fill="#8baaa5"/>
      <path d="M29 20q1-6 8-6h54q-5 0-6 7l-7 40q-1 6-7 6H22q-5 0-4-6Z" fill="#f8e6c9"/>
      <path d="M29 20q1-6 8-6h54q-5 0-6 7l-2 9H26Z" fill="#ea884b"/>
      <path d="M42 9v10M72 9v10" stroke="#5a7775" strokeWidth="6" strokeLinecap="round"/>
      <path d="m40 47 8 8 17-17" stroke="#567e79" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" fill="none"/>
    </g>
  ),
};

export function CardHeading({ scene, title, href, action, detail }: {
  scene: keyof typeof scenes | "analytics";
  title: string;
  href: string;
  action: string;
  detail?: string;
}) {
  return (
    <header className="flex items-center justify-between gap-2 border-b border-line-subtle bg-[#faf9f5] px-4 py-3 sm:px-5">
      <div>
        <h2 className="text-[18px] leading-6 font-semibold tracking-tight text-[#232320]">{title}</h2>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 text-sm">
          {detail && <span className="num text-[#625f56]">{detail}</span>}
          <Link href={href} className="inline-flex min-h-7 items-center gap-0.5 font-medium text-[#43443e] no-underline hover:underline">
            {action}<ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
      {scene === "analytics" ? (
        <StudyArt name="progress" className="mr-[5%] w-[20%] max-w-[68px] shrink-0 text-[#446865] opacity-85" />
      ) : (
        <svg aria-hidden="true" viewBox="0 0 120 76" className="pointer-events-none w-[31%] max-w-[116px] shrink-0 opacity-85">
          <ellipse cx="61" cy="66" rx="52" ry="5" fill="#e5e5d9" />
          {scenes[scene]}
        </svg>
      )}
    </header>
  );
}
