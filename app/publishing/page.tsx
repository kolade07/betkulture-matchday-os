import { AdminShell } from "@/components/layout/AdminShell";
import { CurvedQueueAccent } from "@/components/illustrations/ReferenceAccents";
import { PublishingQueueWorkflow } from "@/components/workflow/MasterWorkflowPages";

export default function PublishingPage() {
  return (
    <AdminShell activePath="/publishing">
      <div className="relative">
        <CurvedQueueAccent className="pointer-events-none absolute right-0 top-0 h-44 w-[32rem]" />
      </div>
      <PublishingQueueWorkflow />
    </AdminShell>
  );
}
