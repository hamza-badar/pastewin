import type { Metadata } from "next";
import { PasteViewer } from "@/components/PasteViewer";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  return {
    title: "Shared paste",
    description: `View paste ${id} on PasteWin`,
    robots: { index: false, follow: false },
  };
}

export default async function PastePage({ params }: PageProps) {
  const { id } = await params;
  return <PasteViewer pasteId={id} />;
}
