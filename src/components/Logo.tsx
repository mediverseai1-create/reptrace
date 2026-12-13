export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className={`flex items-center gap-2 text-[20px] font-bold tracking-tight ${light ? "text-white" : "text-ink"}`}>
      <img src="/art/logo.svg" alt="" width={22} height={22} />RepTrace
    </span>
  );
}
