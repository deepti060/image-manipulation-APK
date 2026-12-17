import { BrandLogo } from '@/components/BrandLogo'

type SiteLogoProps = {
  tagline?: string
  name: string
  className?: string
}

/** PIXORA brand mark + wordmark used in the Home and Dashboard headers. */
export function SiteLogo({ name, tagline, className = '' }: SiteLogoProps) {
  return (
    <span className={`flex min-w-0 cursor-pointer items-center gap-2 text-left ${className}`}>
      <BrandLogo size="md" className="h-8 w-8 sm:h-9 sm:w-9" />
      <span className="min-w-0 leading-tight">
        <span className="block truncate text-sm font-extrabold tracking-tight text-ink dark:text-white sm:text-base">
          {name}
        </span>
        {tagline && (
          <span className="hidden truncate text-[10px] font-medium text-slate-500 dark:text-slate-400 xl:block">
            {tagline}
          </span>
        )}
      </span>
    </span>
  )
}
