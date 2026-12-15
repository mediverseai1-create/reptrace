/** The approved RepTrace mark with the wordmark. Used in the header, footer, auth pages and app. */
export function Logo({ size = 30 }: { size?: number }) {
  return (
    <span className="flex items-center gap-2.5 text-[21px] font-bold tracking-tight text-[#16294d]">
      <img src="/art/logo.png" alt="" width={Math.round(size * 1.48)} height={size} style={{ height: size, width: "auto" }} />
      RepTrace
    </span>
  );
}
