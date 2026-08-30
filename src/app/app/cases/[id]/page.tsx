import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getCase } from "@/lib/db";
import { CaseView } from "@/components/CaseView";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const record = await getCase(id);
  return { title: record?.diagnosis?.title || "Case" };
}

export default async function CasePage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) redirect("/login");
  const { id } = await params;
  const record = await getCase(id);
  if (!record || record.userId !== session.id) notFound();
  return <CaseView record={record} />;
}
