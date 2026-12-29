import { OsRoot } from "@/components/os/OsRoot";
import { APP_REGISTRY } from "@/lib/os/registry";

export function generateStaticParams() {
  return APP_REGISTRY.map((app) => ({ id: app.id }));
}

export default async function OsAppPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OsRoot deepLinkAppId={id} />;
}
