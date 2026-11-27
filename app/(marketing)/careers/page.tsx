import type { Metadata } from "next";
import CareersExperience from "@/components/careers/CareersExperience";

// New-page metadata only; existing page metadata is not changed.
export const metadata: Metadata = {
  title: "Careers at PlotVisitor | Jobs & Opportunities",
  description:
    "Explore career opportunities at PlotVisitor in web development, app development, video editing and graphic design.",
  alternates: { canonical: "https://plotvisitor.com/careers" },
};

export default function CareersPage() {
  return <CareersExperience />;
}
