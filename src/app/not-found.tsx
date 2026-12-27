import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PublicHeader } from "@/components/public-header";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col bg-surface text-ink">
      <PublicHeader />
      <main className="flex flex-1 flex-col items-center justify-center px-5 pt-8 pb-20 text-center">
        <Image
          src="/illustrations/signpost.svg"
          data-illustration="signpost"
          alt=""
          width={240}
          height={180}
          className="mb-5 w-48 sm:w-60"
          unoptimized
        />
        <h1 className="text-[28px] font-semibold leading-tight tracking-tight sm:text-[32px]">
          Page not found
        </h1>
        <p className="mt-2 text-balance text-base text-ink-2">
          Check the address or choose where to go next.
        </p>
        <div className="mt-6 flex w-full max-w-72 flex-col gap-3 sm:w-auto sm:max-w-none sm:flex-row">
          <Button asChild>
            <Link href="/">Go home</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/colleges/explore">Explore colleges</Link>
          </Button>
        </div>
      </main>
    </div>
  );
}
