import { ToolPage } from "@/components/ToolPage";
import { getToolPage } from "@/lib/tool-pages";
import { publicMetadata } from "@/lib/seo";

const page = getToolPage("supprimer-pages-pdf");

export const metadata = publicMetadata({
  title: page.title,
  description: page.description,
  path: page.path
});

export default function Page() {
  return <ToolPage page={page} />;
}
