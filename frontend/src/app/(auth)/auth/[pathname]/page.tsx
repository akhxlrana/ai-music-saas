import { authViewPaths } from "@daveyplate/better-auth-ui/server";
import { AuthViewWrapper } from "./auth-view-wrapper";

export function generateStaticParams() {
  return Object.values(authViewPaths).map((pathname) => ({ pathname }));
}

export default async function AuthPage({
  params,
}: {
  params: Promise<{ pathname: string }>;
}) {
  const { pathname } = await params;

  return <AuthViewWrapper pathname={pathname} />;
}
