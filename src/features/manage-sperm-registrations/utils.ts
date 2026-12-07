export {
  getForm13Info,
  getForm14Info,
  formatDateForInput,
  formatDisplayDate,
} from "@/features/manage-egg-registrations/utils";

export const getSpermDonorDealInfo = (reg: any) => {
  if (!reg) {
    return {
      category: "normal",
      amount: 0,
      terms: "",
      paymentStatus: "PENDING",
      isPaid: false,
      paidAt: null,
      paidBy: null,
      paymentReference: "",
    };
  }
  const category = (
    reg.donorDeal?.donorCategory ||
    reg.donorDeal?.category ||
    reg.clinicDeal?.donorCategory ||
    reg.category ||
    "normal"
  ).toLowerCase();

  const rawAmount =
    reg.donorDeal?.compensationAmount ??
    reg.donorDeal?.totalAgreedAmount ??
    reg.donorDeal?.amount;

  const defaultComp = category === "profile" ? 10000 : 5000;
  const hospDealPrice =
    category === "profile"
      ? reg.assignedHospital?.profiledonorDealPrice || reg.assignedHospital?.donorDealPrice
      : reg.assignedHospital?.donorDealPrice;

  const amount =
    typeof rawAmount === "number" && rawAmount > 0
      ? rawAmount
      : hospDealPrice && hospDealPrice > 0
      ? hospDealPrice
      : defaultComp;

  const terms = reg.donorDeal?.paymentTerms || "On Sample Collection";
  const isPaid = reg.donorDeal?.paymentStatus === "PAID" || reg.isDonorPaid === true;
  const paymentStatus = reg.donorDeal?.paymentStatus || (reg.isDonorPaid ? "PAID" : "PENDING");
  const paidAt = reg.donorDeal?.paidAt || reg.paidAt || null;
  const paidBy = reg.donorDeal?.paidBy || reg.paidBy || null;
  const paymentReference = reg.donorDeal?.paymentReference || "";

  return { category, amount, terms, paymentStatus, isPaid, paidAt, paidBy, paymentReference };
};

export function extractBranchDoctors(hosp: any, branchObj: any | null): string[] {
  const branchDocs: string[] = [];
  const addDocName = (raw: string) => {
    if (!raw) return;
    raw.split(/[,;/]+|\band\b/i).forEach((p) => {
      const clean = p.replace(/^Dr\.?\s*/i, "").trim();
      if (clean && !branchDocs.some((d) => d.toLowerCase() === clean.toLowerCase())) {
        branchDocs.push(clean);
      }
    });
  };

  if (branchObj) {
    if (Array.isArray(branchObj.doctors)) {
      branchObj.doctors.forEach((d: any) => {
        const name = typeof d === "string" ? d : d?.name;
        if (name) addDocName(name);
      });
    }
    if (branchObj.doctorName) {
      addDocName(branchObj.doctorName);
    }
  } else if (hosp && (!hosp.branches || hosp.branches.length === 0)) {
    if (Array.isArray(hosp.doctors)) {
      hosp.doctors.forEach((d: any) => {
        const name = typeof d === "string" ? d : d?.name;
        if (name) addDocName(name);
      });
    }
    if (hosp.doctorName) {
      addDocName(hosp.doctorName);
    }
  }
  return branchDocs;
}
