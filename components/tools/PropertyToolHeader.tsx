// PV_SEARCH_BACK_HOME_V1
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default function PropertyToolHeader({ title,
    description, backHref = "/tools", backLabel = "All Property Tools" }: {
    title: string
    description: string
    backHref?: string
    backLabel?: string
}) {
    return (
        <header className="pv-tool-header">
            <Link href={backHref} className="pv-tool-back">
                <ArrowLeft size={16} />
                {backLabel}
            </Link>
            <p className="pv-tool-eyebrow">Plot Visitor Property Tools</p>
            <h1>{title}</h1>
            <p className="pv-tool-description">{description}</p>
        </header>
    )
}