export const getForm13Info = (reg: any) => {
  if (!reg) return { isUploaded: false, url: null, name: "", uploadedAt: null };
  const doc = reg.documents?.form13 || reg.form13 || null;
  const url = (typeof doc === "object" ? doc?.url : doc) || null;
  const name = (typeof doc === "object" ? doc?.name : null) || "Form-13.pdf";
  const uploadedAt = typeof doc === "object" ? doc?.uploadedAt : null;
  const isUploaded = Boolean(url && typeof url === "string" && url.trim().length > 0);
  return { isUploaded, url, name, uploadedAt };
};

export const getForm14Info = (reg: any) => {
  if (!reg) return { isUploaded: false, url: null, name: "", uploadedAt: null };
  const doc = reg.documents?.form14 || reg.form14 || null;
  const url = (typeof doc === "object" ? doc?.url : doc) || null;
  const name = (typeof doc === "object" ? doc?.name : null) || "Form-14.pdf";
  const uploadedAt = typeof doc === "object" ? doc?.uploadedAt : null;
  const isUploaded = Boolean(url && typeof url === "string" && url.trim().length > 0);
  return { isUploaded, url, name, uploadedAt };
};

export const getDonorDealInfo = (reg: any) => {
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
  const isSperm = reg.donorType === "sperm" || reg.registrationId?.startsWith("SPM-");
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

  const defaultComp =
    category === "profile" ? (isSperm ? 10000 : 60000) : isSperm ? 5000 : 40000;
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

  const terms =
    reg.donorDeal?.paymentTerms || (isSperm ? "On Sample Collection" : "Full on Retrieval");
  const isPaid = reg.donorDeal?.paymentStatus === "PAID" || reg.isDonorPaid === true;
  const paymentStatus = reg.donorDeal?.paymentStatus || (reg.isDonorPaid ? "PAID" : "PENDING");
  const paidAt = reg.donorDeal?.paidAt || reg.paidAt || null;
  const paidBy = reg.donorDeal?.paidBy || reg.paidBy || null;
  const paymentReference = reg.donorDeal?.paymentReference || "";

  return { category, amount, terms, paymentStatus, isPaid, paidAt, paidBy, paymentReference };
};

export const formatDateForInput = (d: any) => {
  if (!d) return "";
  const str = String(d).trim();
  if (!str) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  if (str.length >= 10 && /^\d{4}-\d{2}-\d{2}/.test(str)) return str.slice(0, 10);
  try {
    const dt = new Date(str);
    if (isNaN(dt.getTime())) return "";
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, "0");
    const day = String(dt.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  } catch {
    return "";
  }
};

export const formatDisplayDate = (d: any) => {
  if (!d) return null;
  const str = String(d).trim();
  if (!str) return null;
  try {
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
      const [y, m, day] = str.split("-").map(Number);
      const dt = new Date(y, m - 1, day);
      return dt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    }
    const dt = new Date(str);
    if (isNaN(dt.getTime())) return str;
    return dt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return str;
  }
};

export const checkCanUploadForm13 = (reg: any) => {
  if (!reg) {
    return {
      canUpload: false,
      missing: [] as string[],
      hasViralMarker: false,
      hasBloodReport: false,
      hasInsurance: false,
      hasHealthInsurance: false,
      hasPickup: false,
    };
  }
  const hasViralMarker = !!(
    reg.labReports?.viralMarkersReport?.url ||
    (Array.isArray(reg.labReports?.viralMarkers)
      ? reg.labReports?.viralMarkers[0]?.url
      : reg.labReports?.viralMarkers?.url)
  );
  const hasBloodReport = !!reg.labReports?.bloodReport?.url;
  const hasInsurance = !!(
    reg.labReports?.insurance?.url ||
    reg.documents?.insurance?.url ||
    reg.labReports?.lifeInsurance?.url
  );
  const hasHealthInsurance = !!reg.labReports?.healthInsurance?.url;
  const hasPickup = !!reg.pickupDate;
  const missing: string[] = [];
  if (!hasViralMarker) missing.push("Viral Markers Report");
  if (!hasBloodReport) missing.push("Blood Test Report");
  if (!hasInsurance) missing.push("Life / Medical Insurance Policy");
  if (!hasHealthInsurance) missing.push("Health Insurance Policy");
  if (!hasPickup) missing.push("Pickup Date");
  return {
    canUpload: missing.length === 0,
    missing,
    hasViralMarker,
    hasBloodReport,
    hasInsurance,
    hasHealthInsurance,
    hasPickup,
  };
};
