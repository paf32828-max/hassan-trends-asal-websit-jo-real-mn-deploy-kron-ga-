import Image from 'next/image';

export function BrandLogo({
  logoText = 'Trends حسن',
  logoImageUrl = '',
  variant = 'light',
}: {
  logoText?: string;
  logoImageUrl?: string;
  variant?: 'light' | 'dark';
}) {
  if (logoImageUrl) {
    return (
      <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
        <Image
          src={logoImageUrl}
          alt={logoText}
          width={32}
          height={32}
          referrerPolicy="no-referrer"
          className="h-8 w-8 rounded object-contain"
        />
        <span
          className={`font-display text-xl font-bold tracking-tight whitespace-nowrap ${
            variant === 'dark' ? 'text-white' : 'text-[#14213D]'
          }`}
        >
          {logoText}
        </span>
      </span>
    );
  }

  const hasHasan = logoText.includes('حسن');
  const mainPart = hasHasan ? logoText.replace('حسن', '').trim() : logoText;

  return (
    <span className="inline-flex items-baseline gap-1.5 whitespace-nowrap shrink-0">
      <span
        className={`font-display text-xl sm:text-2xl font-bold tracking-tight whitespace-nowrap ${
          variant === 'dark' ? 'text-white' : 'text-[#14213D]'
        }`}
      >
        {mainPart}
      </span>
      {hasHasan && (
        <span className="font-sans text-lg sm:text-xl font-bold text-[#FCA311] whitespace-nowrap">
          حسن
        </span>
      )}
    </span>
  );
}
