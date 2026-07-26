import { EmployeeDetailPage } from "@/components/employee/employee-detail-page";

interface Props {
  params: Promise<{ employeeId: string }>;
}

export default async function EmployeePage({ params }: Props) {
  const { employeeId } = await params;
  return <EmployeeDetailPage employeeId={employeeId} />;
}
