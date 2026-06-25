import { GuidePage } from "@/components/GuidePage";
import { getGuide } from "@/lib/guides";
import { publicMetadata } from "@/lib/seo";

const guide = getGuide("fusionner-plusieurs-pdf");

export const metadata = publicMetadata({
  title: guide.title + " | ToolPilot",
  description: guide.description,
  path: guide.path
});

export default function Page() {
  return <GuidePage guide={guide} />;
}
