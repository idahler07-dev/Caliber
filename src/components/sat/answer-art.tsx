import Image from "next/image";

export function AnswerArt({ className }: { className: string }) {
  return <Image src="/review-art/test.svg" width={400} height={240} alt="" className={className} />;
}
