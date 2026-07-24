import { AppointmentDetail } from "@/components/scheduling/appointment-detail"

interface Props {
  params: Promise<{ id: string }>
}

export default async function AppointmentPage({ params }: Props) {
  const { id } = await params
  return <AppointmentDetail appointmentId={id} />
}
