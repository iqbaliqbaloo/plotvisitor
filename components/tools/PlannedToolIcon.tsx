import type { SVGProps } from "react"

export type PlannedToolType =
  | "units"
  | "index"
  | "valuation"
  | "dc-calculator"
  | "dc-finder"
  | "inspection"

type Props = {
  type: PlannedToolType
  className?: string
}

export default function PlannedToolIcon({
  type,
  className = "size-10",
}: Props) {
  const props: SVGProps<SVGSVGElement> = {
    viewBox: "0 0 80 80",
    className,
    fill: "none",
    "aria-hidden": true,
  }

  switch (type) {
    case "units":
      return (
        <svg {...props}>
          <path
            d="M12 17h56v46H12z"
            fill="#102B4D"
            stroke="#D5A52A"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M12 31h56M27 17v14M43 17v14M57 17v14M23 43v10M33 43v6M43 43v10M53 43v6M63 43v10"
            stroke="#FFFFFF"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M12 63h56"
            stroke="#D5A52A"
            strokeWidth="4"
          />
        </svg>
      )

    case "index":
      return (
        <svg {...props}>
          <path
            d="M10 68V47h13v21M29 68V37h13v31M48 68V26h13v42"
            fill="#102B4D"
            stroke="#102B4D"
            strokeWidth="2"
          />
          <path
            d="M9 35l20-15 15 7L69 8"
            stroke="#D5A52A"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M58 8h11v11"
            stroke="#D5A52A"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M7 70h65"
            stroke="#102B4D"
            strokeWidth="3"
          />
        </svg>
      )

    case "valuation":
      return (
        <svg {...props}>
          <path
            d="M11 39 40 14l29 25"
            stroke="#D5A52A"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M19 36v30h42V36L40 20 19 36Z"
            fill="#102B4D"
          />
          <rect
            x="32"
            y="43"
            width="16"
            height="23"
            fill="#FFFFFF"
          />
          <circle
            cx="60"
            cy="55"
            r="15"
            fill="#D5A52A"
            stroke="#FFFFFF"
            strokeWidth="3"
          />
          <path
            d="M60 45v20M55 49h8M54 59h9"
            stroke="#FFFFFF"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      )

    case "dc-calculator":
      return (
        <svg {...props}>
          <rect
            x="19"
            y="8"
            width="42"
            height="64"
            rx="7"
            fill="#102B4D"
            stroke="#D5A52A"
            strokeWidth="3"
          />
          <rect
            x="25"
            y="16"
            width="30"
            height="15"
            rx="2"
            fill="#F2C75E"
          />
          <path
            d="M29 23h21"
            stroke="#102B4D"
            strokeWidth="3"
          />
          <path
            d="M28 41h8M44 41h8M28 52h8M44 52h8M28 63h8"
            stroke="#FFFFFF"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M45 59h8"
            stroke="#D5A52A"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </svg>
      )

    case "dc-finder":
      return (
        <svg {...props}>
          <path
            d="m8 34 21-8 22 8 21-8v35l-21 8-22-7-21 8V34Z"
            fill="#102B4D"
            stroke="#D5A52A"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M29 26v36M51 34v35M9 51l20-8 22 7 20-8"
            stroke="#FFFFFF"
            strokeWidth="2.5"
          />
          <path
            d="M32 20c0-11 8-18 18-18s18 7 18 18c0 12-18 31-18 31S32 32 32 20Z"
            fill="#D5A52A"
            stroke="#102B4D"
            strokeWidth="2"
          />
          <circle cx="50" cy="20" r="7" fill="#FFFFFF" />
        </svg>
      )

    case "inspection":
      return (
        <svg {...props}>
          <rect
            x="17"
            y="13"
            width="46"
            height="59"
            rx="5"
            fill="#102B4D"
            stroke="#D5A52A"
            strokeWidth="3"
          />
          <rect
            x="29"
            y="7"
            width="22"
            height="13"
            rx="4"
            fill="#D5A52A"
          />
          <path
            d="m26 39 5 5 9-11"
            stroke="#F2C75E"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M45 39h10M27 56h28"
            stroke="#FFFFFF"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </svg>
      )
  }
}