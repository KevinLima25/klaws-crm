import { CustomerDetailPage } from "@/components/customer/customer-detail-page";

interface Props {
  params: Promise<{ customerId: string }>;
}

export default async function CustomerPage({ params }: Props) {
  const { customerId } = await params;
  return <CustomerDetailPage customerId={customerId} />;
}
