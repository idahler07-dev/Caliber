import Image from "next/image";

export function ReadingArt({ className = "" }: { className?: string }) {
  return <Image src="/review-art/layers.svg" width={400} height={240} alt="" className={className + " object-contain"} />;
}

export function MathArt({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 320 256" aria-hidden="true">
      <path fill="none" stroke="#ffffff" opacity=".22" strokeWidth="1.6" d="M40 26V230M80 26V230M120 26V230M200 26V230M240 26V230M280 26V230M18 44H302M18 84H302M18 164H302M18 204H302" />
      <path stroke="#ece8df" strokeWidth="4" strokeLinecap="round" d="M12 124H300M160 238V24" />
      <path fill="#ece8df" d="M296 116L312 124L296 132ZM152 27L160 11L168 27Z" />
      <path d="M43 44Q160 364 277 44" fill="none" stroke="white" strokeWidth="11" strokeLinecap="round" />
      <g fill="#fff" stroke="#ff701f" strokeWidth="7">
        <circle cx="43" cy="44" r="10" />
        <circle cx="277" cy="44" r="10" />
        <circle cx="160" cy="204" r="10" />
      </g>
    </svg>
  );
}
