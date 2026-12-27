/* Real Home captures of the demo account, with the shell and personal header
 * cropped by the viewport. Each breakpoint uses its own native layout. */
export function LivePreview() {
  return (
    <figure className="mx-auto mt-10 max-w-[410px] overflow-hidden rounded-[24px] border border-line-subtle bg-surface p-3 shadow-[0_14px_40px_-20px_rgba(16,23,32,0.15)] md:mt-14 md:max-w-[1080px] md:p-6">
      <picture className="block aspect-[670/1110] md:aspect-[2048/1374]">
        <source media="(min-width: 768px)" srcSet="/landing/home-desktop.png" />
        <img
          src="/landing/home-mobile.png"
          fetchPriority="high"
          alt="Alex’s dashboard with a GPA task, college deadlines and SAT planning"
          className="block h-auto w-full"
        />
      </picture>
    </figure>
  );
}
