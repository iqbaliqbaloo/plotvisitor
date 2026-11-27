import Image from "next/image"
import Link from "next/link"

const Logo = () => {
  return (
    <Link href="/" className="relative flex h-full min-h-0 items-center">
      <Image
        src="/pv-logo.png" className="block h-full w-auto max-w-full object-contain"
        alt="PlotVisitor"
        width={100}
        height={100}
        priority
      />
    </Link>
  )
}

export default Logo

