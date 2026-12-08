import LedgerPrintViewer from "@/features/ledger/components/LedgerPrintViewer";
import { getAuthenticatedActor } from "@/lib/rbac/guard";
import { PERMISSIONS } from "@/lib/rbac/permissions";
import { UserRole } from "@/models/User";

interface PageProps {
  searchParams: Promise<{
    type?: string;
    hospitalId?: string;
    status?: string;
    donorType?: string;
    search?: string;
    branch?: string;
    startDate?: string;
    endDate?: string;
    year?: string;
    month?: string;
  }>;
}

export default async function LedgerPrintPage({ searchParams }: PageProps) {
  const actor = await getAuthenticatedActor();

  if (!actor) {
    return (
      <div className="p-8 text-center text-red-500 font-bold">
        Unauthorized. Please log in as Administrator.
      </div>
    );
  }

  const hasFinanceAccess =
    [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER].includes(actor.role) ||
    actor.permissions.includes(PERMISSIONS.VIEW_LEDGER) ||
    actor.permissions.includes(PERMISSIONS.MANAGE_LEDGER) ||
    actor.permissions.includes("VIEW_FINANCE");

  if (!hasFinanceAccess) {
    return (
      <div className="p-8 text-center text-red-500 font-bold">
        Forbidden. Financial ledger access requires Administrator or Finance privileges.
      </div>
    );
  }

  const { type, hospitalId, status, donorType, search, branch, startDate, endDate, year, month } = await searchParams;
  const ledgerType = (type === "donor" ? "donor" : "clinic") as "clinic" | "donor";

  return (
    <LedgerPrintViewer
      type={ledgerType}
      hospitalId={hospitalId}
      status={status}
      donorType={donorType}
      search={search}
      branch={branch}
      startDate={startDate}
      endDate={endDate}
      year={year}
      month={month}
    />
  );
}
