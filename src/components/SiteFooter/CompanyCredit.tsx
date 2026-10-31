import Image from 'next/image'
import Link from 'next/link'

export function CompanyCredit() {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-muted-foreground">Powered by</span>

      <Link
        href="https://www.assamlabs.com/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Assam Labs official website"
        className="flex items-center gap-2 transition-opacity hover:opacity-80"
      >
        <Image
          src="https://cdn.assamlabs.com/assam-labs-logo-1784269335569.svg"
          alt=""
          width={28}
          height={28}
          className="h-6 w-auto"
          unoptimized
        />

        <span className="text-sm font-semibold text-foreground">Assam Labs</span>
      </Link>
    </div>
  )
}
