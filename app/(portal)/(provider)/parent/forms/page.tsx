import { Suspense } from "react";
import { FormList } from "@/components/portal/forms/parent/FormList";
import { RefreshOnReturn } from "@/components/portal/forms/parent/RefreshOnReturn";
import { PortalLoading } from "@/components/portal/loading/PortalLoading";
import { PortalShell } from "@/components/portal/PortalShell";
import { getFormsGate } from "@/lib/portal/forms/gate";
import { listParentForms } from "@/lib/portal/forms/parent";
import { requireRole } from "@/lib/portal/require-role";

export const metadata = { title: "Family forms", robots: { index: false, follow: false } };

async function Forms() {
  const { identity, memberships } = await requireRole("parent");
  const gate = await getFormsGate();
  const rows = gate ? await listParentForms() : [];
  return (
    <PortalShell role="parent" userId={identity.userId} memberships={memberships} section="forms">
      <RefreshOnReturn />
      <FormList open={gate ? gate.open : null} rows={rows} />
    </PortalShell>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<PortalLoading label="Opening your forms…" variant="detail" />}>
      <Forms />
    </Suspense>
  );
}
