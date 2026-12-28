import { auth } from "@clerk/nextjs/server";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { FormList } from "@/components/portal/forms/parent/FormList";
import { afterSending } from "@/components/portal/forms/parent/logic";
import { ParentForm } from "@/components/portal/forms/parent/ParentForm";
import { PortalLoading } from "@/components/portal/loading/PortalLoading";
import { PortalShell } from "@/components/portal/PortalShell";
import { familyForms, formKeys } from "@/lib/portal/forms/definition";
import { getFormsGate } from "@/lib/portal/forms/gate";
import { FormError, listParentForms, readParentForm } from "@/lib/portal/forms/parent";
import { uuid } from "@/lib/portal/learning-schemas";
import { requireRole } from "@/lib/portal/require-role";
import { saveDraft, signForm } from "../../actions";

export const metadata = { title: "Family form", robots: { index: false, follow: false } };

type Params = Promise<{ childId: string; form: string }>;

async function Form({ params }: { params: Params }) {
  const { identity, memberships } = await requireRole("parent");
  const { sessionId } = await auth();
  if (!sessionId) redirect("/sign-in");
  const parsed = z.object({ childId: uuid, form: z.enum(formKeys) }).safeParse(await params);
  if (!parsed.success) notFound();
  const { childId, form } = parsed.data;
  const gate = await getFormsGate();
  const stored = gate
    ? await readParentForm(childId, form).catch((error: unknown) => {
        if (error instanceof FormError && error.reason === "access") notFound();
        throw error;
      })
    : null;
  // Only for the "what next" offer, so it never stops the form opening.
  const rows = gate ? await listParentForms().catch(() => []) : [];
  const definition = familyForms[form];
  const actor = { userId: identity.userId, authSessionId: sessionId };
  const target = { childId, form, version: definition.version };
  return (
    <PortalShell role="parent" userId={identity.userId} memberships={memberships} section="forms" live={false}>
      {gate && stored ? (
        <ParentForm
          key={`${identity.userId}:${childId}:${form}`}
          form={definition}
          childId={childId}
          childName={stored.child_name}
          after={afterSending(rows, childId, form)}
          // An unticked agreement leaves an empty draft, which must not hide the signed answers.
          draftAnswers={stored.draft_answers && Object.keys(stored.draft_answers).length ? stored.draft_answers : null}
          draftRevision={stored.draft_revision}
          submittedAnswers={stored.submitted_answers}
          submittedAt={stored.submitted_at}
          familySubmittedAt={stored.family_submitted_at}
          open={gate.open}
          privacyUrl={gate.privacyUrl}
          termsUrl={gate.termsUrl}
          save={saveDraft.bind(null, actor, target)}
          sign={signForm.bind(null, actor, target)}
        />
      ) : (
        <FormList open={null} rows={[]} />
      )}
    </PortalShell>
  );
}

export default function Page({ params }: { params: Params }) {
  return (
    <Suspense fallback={<PortalLoading label="Opening your form…" variant="detail" />}>
      <Form params={params} />
    </Suspense>
  );
}
