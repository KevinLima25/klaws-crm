import { DocumentDetailPage } from "@/components/documents/document-detail-page"

interface Props {
  params: Promise<{ documentId: string }>
}

export default async function DocumentPage({ params }: Props) {
  const { documentId } = await params
  return <DocumentDetailPage documentId={documentId} />
}
