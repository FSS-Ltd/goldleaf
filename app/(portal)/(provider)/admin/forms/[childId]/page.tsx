import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { PortalShell } from "@/components/portal/PortalShell";
import { PortalLoading } from "@/components/portal/loading/PortalLoading";
import { ChildRecord } from "@/components/portal/forms/admin/ChildRecord";
import { listAdminForms, readAdminChildForms } from "@/lib/portal/forms/admin";
import { requireRole } from "@/lib/portal/require-role";
import { setCollectorIdSeen } from "../actions";

export const metadata = { title: "Child's forms", robots: { index: false, follow: false } };

async function AdminChildForms({ params }: { params: Promise<{ childId: string }> }) {
  const { identity, memberships } = await requireRole("admin");
  const { sessionId: authSessionId } = await auth();
  if (!authSessionId) redirect("/sign-in");
  const childId = z.uuid().safeParse((await params).childId);
  if (!childId.success) notFound();
  // Looked up first, so an unknown child is never written to the access log.
  const rows = (await listAdminForms()).filter((row) => row.child_id === childId.data);
  if (!rows.length) notFound();
  const submissions = await readAdminChildForms(childId.data);
  return (
    <PortalShell role="admin" userId={identity.userId} memberships={memberships} section="forms">
      <ChildRecord
        childName={rows[0].child_name}
        familyId={rows[0].family_id}
        familyName={rows[0].family_name ?? "Unnamed family"}
        submissions={submissions}
        drafts={rows.filter((row) => row.has_draft).map((row) => row.form)}
        today={new Date()}
        save={setCollectorIdSeen.bind(null, { userId: identity.userId, authSessionId }, childId.data)}
      />
    </PortalShell>
  );
}

export default function AdminChildFormsPage({ params }: { params: Promise<{ childId: string }> }) {
  return (
    <Suspense fallback={<PortalLoading label="Opening child's forms…" variant="detail" />}>
      <AdminChildForms params={params} />
    </Suspense>
  );
}
