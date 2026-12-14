import ViewInviteRequests from "@/features/stokvel/components/view-invite-requests";

interface StokvelInviteRequestsPageProps {
  params: Promise<{ id: string }>;
}

export default async function StokvelInviteRequestsPage({
  params,
}: StokvelInviteRequestsPageProps): Promise<React.ReactElement> {
  const { id } = await params;
  return <ViewInviteRequests id={id} />;
}
