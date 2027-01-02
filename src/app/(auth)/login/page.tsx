import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser, homeForUser } from "@/lib/auth";
import { getI18n } from "@/lib/i18n/server";
import { LoginForm } from "../_components/auth-forms";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    title: t.auth.meta.login.title,
    description: t.auth.meta.login.description,
  };
}

function safeNext(value: string | string[] | undefined): string | undefined {
  const next = Array.isArray(value) ? value[0] : value;
  if (!next || !next.startsWith("/") || next.startsWith("//")) return undefined;
  return next;
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  const user = await getSessionUser();
  if (user) redirect(next ?? (await homeForUser(user.id)));

  return <LoginForm next={next} nextError={sp.demo === "missing"} />;
}
