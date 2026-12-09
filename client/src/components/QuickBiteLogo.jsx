export default function QuickBiteLogo({
  size = 'md',
  showTagline = false,
  className = '',
}) {
  const sizes = {
    sm: { box: 'h-8 w-8', text: 'text-lg', tag: 'text-[8px]' },
    md: { box: 'h-9 w-9', text: 'text-xl sm:text-2xl', tag: 'text-[9px]' },
    lg: { box: 'h-11 w-11', text: 'text-2xl sm:text-3xl', tag: 'text-[10px]' },
  };
  const s = sizes[size] || sizes.md;

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <img
        src="/favicon.png?v=3"
        alt="QuickBite"
        className={`${s.box} rounded-xl object-contain shrink-0`}
      />

      <div className="leading-none">
        <span className={`${s.text} font-black tracking-tight text-[#0078AE]`}>
          Quick<span className="text-[#E31837]">Bite</span>
        </span>
        {showTagline && (
          <span
            className={`block ${s.tag} font-bold tracking-[0.2em] uppercase text-gray-400 mt-0.5`}
          >
            HOT &amp; FRESH
          </span>
        )}
      </div>
    </div>
  );
}
