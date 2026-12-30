import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { FormList } from "@/components/portal/forms/parent/FormList";
import { RefreshOnReturn } from "@/components/portal/forms/parent/RefreshOnReturn";
import { PortalLoading } from "@/components/portal/loading/PortalLoading";
import { PortalShell } from "@/components/portal/PortalShell";
import { getFormsGate } from "@/lib/portal/forms/gate";
import { listParentForms } from "@/lib/portal/forms/parent";
import { readFamily } from "@/lib/portal/families";
import { requireRole } from "@/lib/portal/require-role";
import { addChild, changeChildName } from "./actions";

export const metadata = { title: "Family forms", robots: { index: false, follow: false } };

async function Forms() {
  const { identity, memberships } = await requireRole("parent");
  const families = await Promise.all(
    memberships.filter((membership) => membership.role === "parent").map((membership) => readFamily(membership.family_id)),
  );
  const { sessionId } = await auth();
  if (!sessionId) redirect("/sign-in");
  const actor = { userId: identity.userId, authSessionId: sessionId };
  const gate = await getFormsGate();
  const rows = gate ? await listParentForms() : [];
  return (
    <PortalShell role="parent" userId={identity.userId} memberships={memberships} section="forms">
      <RefreshOnReturn />
      <FormList
        open={gate ? gate.open : null}
        rows={rows}
        add={{
          action: addChild,
          actor,
          families: families.flatMap((family) => (family ? [{ id: family.id, name: family.display_name }] : [])),
        }}
        rename={{ action: changeChildName, actor }}
      />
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
