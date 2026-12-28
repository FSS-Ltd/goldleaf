import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { PortalShell } from "@/components/portal/PortalShell";
import { PortalLoading } from "@/components/portal/loading/PortalLoading";
import { GatePanel } from "@/components/portal/forms/admin/GatePanel";
import { StatusList } from "@/components/portal/forms/admin/StatusList";
import { listAdminForms } from "@/lib/portal/forms/admin";
import { getFormsGate } from "@/lib/portal/forms/gate";
import { groupStatus } from "@/lib/portal/forms/safety";
import { site } from "@/content/site";
import { requireRole } from "@/lib/portal/require-role";
import { setFormsGate } from "./actions";

export const metadata = { title: "Family forms", robots: { index: false, follow: false } };

async function AdminForms() {
  const { identity, memberships } = await requireRole("admin");
  const { sessionId: authSessionId } = await auth();
  if (!authSessionId) redirect("/sign-in");
  const gate = await getFormsGate();
  const families = gate ? groupStatus(await listAdminForms()) : [];
  return (
    <PortalShell role="admin" userId={identity.userId} memberships={memberships} section="forms">
      <h1 className="!text-[clamp(2rem,4vw,2.6rem)]">Family forms</h1>
      {gate ? (
        <>
          <StatusList families={families} />
          <div className="mt-8">
            <GatePanel
              gate={gate}
              published={{ privacyUrl: new URL("/privacy", site.siteUrl).href, termsUrl: new URL("/terms", site.siteUrl).href }}
              actor={{ userId: identity.userId, authSessionId }}
              action={setFormsGate}
            />
          </div>
        </>
      ) : (
        <p className="mt-6">Family forms are not available right now. The database update may not have been applied yet.</p>
      )}
    </PortalShell>
  );
}

export default function AdminFormsPage() {
  return (
    <Suspense fallback={<PortalLoading label="Opening family forms…" variant="list" />}>
      <AdminForms />
    </Suspense>
  );
}
