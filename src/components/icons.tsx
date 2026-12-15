// Drawn as SVG so no glyph can render as an emoji on any device.
const base = { width: 16, height: 16, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export const Check = ({ className = "" }: { className?: string }) => <svg {...base} className={className}><path d="M3 8.5l3.2 3L13 4.5" /></svg>;
export const Arrow = ({ className = "" }: { className?: string }) => <svg {...base} className={className}><path d="M2.5 8h11M9 3.5L13.5 8 9 12.5" /></svg>;
export const ArrowUp = ({ className = "" }: { className?: string }) => <svg {...base} className={className}><path d="M8 13.5v-11M3.5 7L8 2.5 12.5 7" /></svg>;
export const Plus = ({ className = "" }: { className?: string }) => <svg {...base} className={className}><path d="M8 3v10M3 8h10" /></svg>;
export const Chevron = ({ className = "" }: { className?: string }) => <svg {...base} width={10} height={10} className={className}><path d="M3 6l5 5 5-5" /></svg>;
export const MenuIcon = ({ className = "" }: { className?: string }) => <svg {...base} width={24} height={24} className={className}><path d="M2 4.5h12M2 8h12M2 11.5h12" /></svg>;
export const Close = ({ className = "" }: { className?: string }) => <svg {...base} width={24} height={24} className={className}><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /></svg>;
