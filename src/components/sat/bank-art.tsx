import Image from "next/image";

export function ReadingArt({ className = "" }: { className?: string }) {
  return <Image src="/review-art/layers.svg" width={400} height={240} alt="" className={className + " object-contain"} />;
}

export function MathArt({ className = "" }: { className?: string }) {
  return <Image src="/review-art/graph.svg" width={320} height={256} alt="" className={className + " object-contain"} />;
}
