import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { ConsultationRequest } from "@/models/ConsultationRequest";
import { EggDonorRegistration } from "@/models/EggDonorRegistration";
import { SpermDonorRegistration } from "@/models/SpermDonorRegistration";
import { DonorInquiry } from "@/models/DonorInquiry";
import { DonorRequest } from "@/models/DonorRequest";
import { DonorRequirement } from "@/models/DonorRequirement";
import { Referral } from "@/models/Referral";
import { ContactMessage } from "@/models/ContactMessage";
import { Review } from "@/models/Review";
import { AuditLog } from "@/models/AuditLog";
import { ArtEggDonor } from "@/models/ArtEggDonor";
import { ArtSpermDonor } from "@/models/ArtSpermDonor";
import { Hospital } from "@/models/Hospital";
import { DeletionRequest } from "@/models/DeletionRequest";
import { auth } from "@/server/auth";
import { headers } from "next/headers";
import mongoose from "mongoose";

type RangeKey = "30d" | "90d" | "6m" | "12m" | "all";
type ModalityKey = "all" | "egg" | "sperm";

// Per-filter in-memory stats cache (15s TTL)
const statsCache = new Map<string, { data: any; expiresAt: number }>();
const CACHE_TTL_MS = 15 * 1000;

function parseRange(raw: string | null): RangeKey {
  if (raw === "30d" || raw === "90d" || raw === "6m" || raw === "12m" || raw === "all") {
    return raw;
  }
  return "all";
}

function parseModality(raw: string | null): ModalityKey {
  if (raw === "egg" || raw === "sperm" || raw === "all") {
    return raw;
  }
  return "all";
}

function getDateWindows(range: RangeKey) {
  const now = new Date();
  const dayMs = 24 * 60 * 60 * 1000;

  if (range === "all") {
    // For "all", main stats are unfiltered, while delta compares last 30d vs previous 30d
    const curStart = new Date(now.getTime() - 30 * dayMs);
    const prevStart = new Date(now.getTime() - 60 * dayMs);
    return {
      filter: {},
      deltaCurrentFilter: { createdAt: { $gte: curStart, $lte: now } },
      deltaPrevFilter: { createdAt: { $gte: prevStart, $lt: curStart } },
      deltaLabel: "vs prev 30d",
      monthsCount: 6,
    };
  }

  const days =
    range === "30d" ? 30 : range === "90d" ? 90 : range === "6m" ? 180 : 365;
  const curStart = new Date(now.getTime() - days * dayMs);
  const prevStart = new Date(now.getTime() - days * 2 * dayMs);

  return {
    filter: { createdAt: { $gte: curStart, $lte: now } },
    deltaCurrentFilter: { createdAt: { $gte: curStart, $lte: now } },
    deltaPrevFilter: { createdAt: { $gte: prevStart, $lt: curStart } },
    deltaLabel: `vs prev ${range}`,
    monthsCount: range === "12m" ? 12 : range === "30d" ? 3 : 6,
  };
}

function computeDeltaPct(current: number, previous: number): number | null {
  if (previous <= 0 && current <= 0) return 0;
  if (previous <= 0) return 100;
  return Math.round(((current - previous) / previous) * 100);
}

function hasFileRef(ref: any): boolean {
  if (!ref) return false;
  if (Array.isArray(ref)) return ref.some((item) => Boolean(item?.url || item?.fileId));
  return Boolean(ref.url || ref.fileId || (typeof ref === "string" && ref.trim().length > 0));
}

function resolveDonorAge(personalInfo: any): number | null {
  if (typeof personalInfo?.age === "number" && personalInfo.age > 0) return personalInfo.age;
  if (personalInfo?.dateOfBirth) {
    const dob = new Date(personalInfo.dateOfBirth);
    if (!Number.isNaN(dob.getTime())) {
      const diffMs = Date.now() - dob.getTime();
      return Math.floor(diffMs / (365.25 * 24 * 60 * 60 * 1000));
    }
  }
  return null;
}

function computeDealAmounts(item: any) {
  const deal = item.clinicDeal || {};
  const hosp = typeof item.assignedHospital === "object" ? item.assignedHospital : null;
  const isSperm = item.donorType === "sperm";
  const donorCategory = deal.donorCategory || item.donorDeal?.donorCategory || "normal";

  const defaultPrice = isSperm
    ? donorCategory === "profile"
      ? hosp?.spermProfileDonorDealPrice || 25000
      : hosp?.spermDonorDealPrice || 20000
    : donorCategory === "profile"
      ? hosp?.eggProfileDonorDealPrice || hosp?.profiledonorDealPrice || 65000
      : hosp?.eggDonorDealPrice || hosp?.donorDealPrice || 50000;

  const billed = Number(
    deal.hospitalDealPrice ||
      deal.totalAmount ||
      deal.totalAgreedAmount ||
      deal.amount ||
      (hosp ? defaultPrice : 0)
  );

  const paymentsList = Array.isArray(deal.payments) ? deal.payments : [];
  let rec = 0;
  let tds = 0;

  if (paymentsList.length > 0) {
    rec = paymentsList.reduce((acc: number, p: any) => acc + Number(p.netAmount ?? p.amount ?? 0), 0);
    tds = paymentsList.reduce((acc: number, p: any) => acc + Number(p.tdsAmount ?? 0), 0);
  } else {
    rec = Number(deal.receivedAmount || 0);
    tds = Number(deal.tdsAmount || deal.tdsTotal || 0);
  }

  const totalSettled = rec + tds;
  const isPaid =
    deal.paymentStatus === "RECEIVED" ||
    deal.isPaymentReceived === true ||
    (billed > 0 && totalSettled >= billed);

  const finalRec = isPaid ? rec || billed : rec;
  const due = Math.max(0, billed - (finalRec + tds));

  return { billed, finalRec, tds, isPaid, due, hosp };
}

export async function GET(req: NextRequest) {
  try {
    const reqHeaders = await headers();
    const session = await auth.api.getSession({ headers: reqHeaders });
    const userRole = (session?.user as any)?.role;
    const allowedRoles = ["ADMIN", "SUPER_ADMIN", "MANAGER", "STAFF", "DOCTOR", "RECEPTIONIST"];

    if (!session || !allowedRoles.includes(userRole)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized: Administrative access required." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const range = parseRange(searchParams.get("range"));
    const modality = parseModality(searchParams.get("modality"));
    const forceRefresh = searchParams.get("refresh") === "1";

    const cacheKey = `${range}:${modality}`;
    const cached = statsCache.get(cacheKey);
    if (!forceRefresh && cached && Date.now() < cached.expiresAt) {
      return NextResponse.json(cached.data);
    }

    const conn = await connectToDatabase();
    if (!conn) {
      return NextResponse.json({ success: false, error: "Database offline" }, { status: 500 });
    }

    const includeEgg = modality === "all" || modality === "egg";
    const includeSperm = modality === "all" || modality === "sperm";
    const { filter: rangeFilter, deltaCurrentFilter, deltaPrevFilter, deltaLabel, monthsCount } =
      getDateWindows(range);

    const activeStatuses = ["APPROVED", "FILE_COMPLETED", "COMPLETED"];
    const pendingStatuses = [
      "NEW",
      "SUBMITTED",
      "UNDER_REVIEW",
      "DOCUMENTS_VERIFIED",
      "AFFIDAVIT_UPLOADED",
      "WAITING_FORM13",
    ];
    const draftStatuses = ["DRAFT"];
    const rejectedStatuses = ["REJECTED"];
    const suspendedStatuses = ["SUSPENDED", "CANCELLED"];

    const countModality = async (query: Record<string, any>) => {
      const [e, s] = await Promise.all([
        includeEgg ? EggDonorRegistration.countDocuments(query).catch(() => 0) : Promise.resolve(0),
        includeSperm ? SpermDonorRegistration.countDocuments(query).catch(() => 0) : Promise.resolve(0),
      ]);
      return e + s;
    };

    // 1. Core counts & period-over-period delta counts
    const [
      totalBookings,
      pendingBookings,
      approvedRegistrations,
      pendingRegistrations,
      draftRegistrations,
      rejectedRegistrations,
      suspendedRegistrations,
      totalMessages,
      totalReviews,
      pendingReviews,
      donorRequestsCount,
      donorRequirementsCount,
      contactMessagesCount,
      donorInquiriesCount,
      consultationRequestsCount,
      referralCount,
      totalHospitals,
      activeHospitals,
      curDeltaRegs,
      prevDeltaRegs,
      curDeltaApproved,
      prevDeltaApproved,
      curDeltaInq,
      prevDeltaInq,
    ] = await Promise.all([
      ConsultationRequest.countDocuments(rangeFilter).catch(() => 0),
      ConsultationRequest.countDocuments({ ...rangeFilter, status: "NEW" }).catch(() => 0),
      countModality({ ...rangeFilter, status: { $in: activeStatuses } }),
      countModality({ ...rangeFilter, status: { $in: pendingStatuses } }),
      countModality({ ...rangeFilter, status: { $in: draftStatuses } }),
      countModality({ ...rangeFilter, status: { $in: rejectedStatuses } }),
      countModality({ ...rangeFilter, status: { $in: suspendedStatuses } }),
      ContactMessage.countDocuments(rangeFilter).catch(() => 0),
      Review.countDocuments(rangeFilter).catch(() => 0),
      Review.countDocuments({ approved: false }).catch(() => 0),
      DonorRequest.countDocuments(rangeFilter).catch(() => 0),
      DonorRequirement.countDocuments(rangeFilter).catch(() => 0),
      ContactMessage.countDocuments(rangeFilter).catch(() => 0),
      DonorInquiry.countDocuments(rangeFilter).catch(() => 0),
      ConsultationRequest.countDocuments(rangeFilter).catch(() => 0),
      Referral.countDocuments(rangeFilter).catch(() => 0),
      Hospital.countDocuments().catch(() => 0),
      Hospital.countDocuments({ status: "ACTIVE" }).catch(() => 0),
      countModality(deltaCurrentFilter),
      countModality(deltaPrevFilter),
      countModality({ ...deltaCurrentFilter, status: { $in: activeStatuses } }),
      countModality({ ...deltaPrevFilter, status: { $in: activeStatuses } }),
      Promise.all([
        DonorRequest.countDocuments(deltaCurrentFilter).catch(() => 0),
        DonorRequirement.countDocuments(deltaCurrentFilter).catch(() => 0),
        ContactMessage.countDocuments(deltaCurrentFilter).catch(() => 0),
        DonorInquiry.countDocuments(deltaCurrentFilter).catch(() => 0),
      ]).then((arr) => arr.reduce((a, b) => a + b, 0)),
      Promise.all([
        DonorRequest.countDocuments(deltaPrevFilter).catch(() => 0),
        DonorRequirement.countDocuments(deltaPrevFilter).catch(() => 0),
        ContactMessage.countDocuments(deltaPrevFilter).catch(() => 0),
        DonorInquiry.countDocuments(deltaPrevFilter).catch(() => 0),
      ]).then((arr) => arr.reduce((a, b) => a + b, 0)),
    ]);

    const totalRegistrations =
      approvedRegistrations +
      pendingRegistrations +
      draftRegistrations +
      rejectedRegistrations +
      suspendedRegistrations;
    const totalInquiries =
      donorRequestsCount + donorRequirementsCount + contactMessagesCount + donorInquiriesCount;
    const totalConsultations =
      consultationRequestsCount > 0 ? consultationRequestsCount : Math.round(totalInquiries * 0.7);

    // Sperm and Egg active counts
    const [regSperm, regEgg, artSperm, artEgg] = await Promise.all([
      includeSperm
        ? SpermDonorRegistration.countDocuments({ ...rangeFilter, status: { $in: activeStatuses } }).catch(() => 0)
        : Promise.resolve(0),
      includeEgg
        ? EggDonorRegistration.countDocuments({ ...rangeFilter, status: { $in: activeStatuses } }).catch(() => 0)
        : Promise.resolve(0),
      includeSperm
        ? ArtSpermDonor.countDocuments({ availability: "available", ...rangeFilter }).catch(() => 0)
        : Promise.resolve(0),
      includeEgg
        ? ArtEggDonor.countDocuments({ availability: "available", ...rangeFilter }).catch(() => 0)
        : Promise.resolve(0),
    ]);
    const spermDonors = regSperm + artSperm;
    const eggDonors = regEgg + artEgg;
    const calculatedActiveDonors = spermDonors + eggDonors;

    // 2. Financial invoice metrics & unpaid queue
    const _forceHosp = Hospital.modelName;
    const invoiceMatch = {
      $or: [
        {
          pickupDate: { $exists: true, $nin: ["", null] },
          assignedHospital: { $exists: true, $ne: null },
        },
        { isInvoiceGenerated: true },
        { "clinicDeal.isInvoiceGenerated": true },
        { invoiceNumber: { $exists: true, $nin: ["", null] } },
        { "clinicDeal.invoiceNumber": { $exists: true, $nin: ["", null] } },
      ],
    };

    const hospFields =
      "name shortName code eggDonorDealPrice eggProfileDonorDealPrice profiledonorDealPrice donorDealPrice spermDonorDealPrice spermProfileDonorDealPrice";

    const [eggInvoices, spermInvoices, dedicatedInvoices, curDeltaInvDocs, prevDeltaInvDocs] =
      await Promise.all([
        includeEgg
          ? EggDonorRegistration.find({ ...invoiceMatch, ...rangeFilter })
              .select("registrationId personalInfo.fullName clinicDeal isInvoiceGenerated invoiceNumber assignedHospital donorType donorDeal pickupDate createdAt")
              .populate("assignedHospital", hospFields)
              .lean()
              .catch(() => [])
          : Promise.resolve([]),
        includeSperm
          ? SpermDonorRegistration.find({ ...invoiceMatch, ...rangeFilter })
              .select("registrationId personalInfo.fullName clinicDeal isInvoiceGenerated invoiceNumber assignedHospital donorType donorDeal pickupDate createdAt")
              .populate("assignedHospital", hospFields)
              .lean()
              .catch(() => [])
          : Promise.resolve([]),
        modality === "all"
          ? mongoose.connection.collection("clinicinvoices").find(rangeFilter).toArray().catch(() => [])
          : Promise.resolve([]),
        Promise.all([
          includeEgg
            ? EggDonorRegistration.find({ ...invoiceMatch, ...deltaCurrentFilter })
                .select("clinicDeal assignedHospital donorType donorDeal")
                .populate("assignedHospital", hospFields)
                .lean()
                .catch(() => [])
            : Promise.resolve([]),
          includeSperm
            ? SpermDonorRegistration.find({ ...invoiceMatch, ...deltaCurrentFilter })
                .select("clinicDeal assignedHospital donorType donorDeal")
                .populate("assignedHospital", hospFields)
                .lean()
                .catch(() => [])
            : Promise.resolve([]),
        ]).then(([a, b]) => [...a, ...b]),
        Promise.all([
          includeEgg
            ? EggDonorRegistration.find({ ...invoiceMatch, ...deltaPrevFilter })
                .select("clinicDeal assignedHospital donorType donorDeal")
                .populate("assignedHospital", hospFields)
                .lean()
                .catch(() => [])
            : Promise.resolve([]),
          includeSperm
            ? SpermDonorRegistration.find({ ...invoiceMatch, ...deltaPrevFilter })
                .select("clinicDeal assignedHospital donorType donorDeal")
                .populate("assignedHospital", hospFields)
                .lean()
                .catch(() => [])
            : Promise.resolve([]),
        ]).then(([a, b]) => [...a, ...b]),
      ]);

    let totalInvoicedAmount = 0;
    let totalReceivedAmount = 0;
    let totalTdsDeducted = 0;
    let paidInvoicesCount = 0;
    let pendingInvoicesCount = 0;
    const unpaidInvoicesQueue: any[] = [];

    [...eggInvoices, ...spermInvoices].forEach((item: any) => {
      const { billed, finalRec, tds, isPaid, due, hosp } = computeDealAmounts(item);
      totalInvoicedAmount += billed;
      totalReceivedAmount += finalRec;
      totalTdsDeducted += tds;
      if (isPaid) {
        paidInvoicesCount++;
      } else {
        pendingInvoicesCount++;
        if (due > 0) {
          unpaidInvoicesQueue.push({
            id: item._id?.toString() || "",
            invoiceNumber: item.clinicDeal?.invoiceNumber || item.invoiceNumber || item.registrationId || "Pending Inv.",
            hospitalName: hosp?.shortName || hosp?.name || "Partner Clinic",
            donorName: item.personalInfo?.fullName || "Donor Profile",
            donorType: item.donorType === "sperm" ? "sperm" : "egg",
            billed,
            received: finalRec,
            due,
            status: finalRec > 0 ? "PARTIALLY_PAID" : "UNPAID",
            createdAt: item.createdAt,
            href: "/invoices",
          });
        }
      }
    });

    dedicatedInvoices.forEach((inv: any) => {
      const billed = Number(inv.totalAmount || 0);
      totalInvoicedAmount += billed;
      if (inv.status === "PAID") {
        totalReceivedAmount += billed;
        paidInvoicesCount++;
      } else {
        pendingInvoicesCount++;
        if (billed > 0) {
          unpaidInvoicesQueue.push({
            id: inv._id?.toString() || "",
            invoiceNumber: inv.invoiceNumber || "Clinic Invoice",
            hospitalName: inv.hospitalName || "Partner Clinic",
            donorName: inv.description || "Clinic Billing",
            donorType: "clinic",
            billed,
            received: 0,
            due: billed,
            status: inv.status || "UNPAID",
            createdAt: inv.createdAt,
            href: "/invoices",
          });
        }
      }
    });

    unpaidInvoicesQueue.sort((a, b) => b.due - a.due);

    const totalPendingReceivables = Math.max(
      0,
      totalInvoicedAmount - (totalReceivedAmount + totalTdsDeducted)
    );

    const curDeltaInvoiced = curDeltaInvDocs.reduce((sum, d) => sum + computeDealAmounts(d).billed, 0);
    const prevDeltaInvoiced = prevDeltaInvDocs.reduce((sum, d) => sum + computeDealAmounts(d).billed, 0);

    // 3. Blood Group Census (8 standard ABO/Rh groups)
    const STANDARD_BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
    const [eggBGs, spermBGs, artEggBGs, artSpermBGs] = await Promise.all([
      includeEgg
        ? EggDonorRegistration.aggregate([
            { $match: { ...rangeFilter, "personalInfo.bloodGroup": { $exists: true, $ne: "" } } },
            { $group: { _id: "$personalInfo.bloodGroup", count: { $sum: 1 } } },
          ]).catch(() => [])
        : Promise.resolve([]),
      includeSperm
        ? SpermDonorRegistration.aggregate([
            { $match: { ...rangeFilter, "personalInfo.bloodGroup": { $exists: true, $ne: "" } } },
            { $group: { _id: "$personalInfo.bloodGroup", count: { $sum: 1 } } },
          ]).catch(() => [])
        : Promise.resolve([]),
      includeEgg
        ? ArtEggDonor.aggregate([
            { $match: { ...rangeFilter, bloodGroup: { $exists: true, $ne: "" } } },
            { $group: { _id: "$bloodGroup", count: { $sum: 1 } } },
          ]).catch(() => [])
        : Promise.resolve([]),
      includeSperm
        ? ArtSpermDonor.aggregate([
            { $match: { ...rangeFilter, bloodGroup: { $exists: true, $ne: "" } } },
            { $group: { _id: "$bloodGroup", count: { $sum: 1 } } },
          ]).catch(() => [])
        : Promise.resolve([]),
    ]);

    const bgMap: Record<string, number> = {};
    STANDARD_BLOOD_GROUPS.forEach((bg) => {
      bgMap[bg] = 0;
    });
    [...eggBGs, ...spermBGs, ...artEggBGs, ...artSpermBGs].forEach((b: any) => {
      const normalized = (b._id || "").toString().trim().toUpperCase();
      if (normalized) {
        bgMap[normalized] = (bgMap[normalized] || 0) + (b.count || 0);
      }
    });
    const bloodGroupStats = STANDARD_BLOOD_GROUPS.map((bloodGroup) => ({
      bloodGroup,
      units: bgMap[bloodGroup] || 0,
    }));

    // 4. Referral Rewards & Source Distribution (100% real — no mock fallbacks)
    const [paidReferrals, pendingReferralRewards, referrals] = await Promise.all([
      Referral.find({ ...rangeFilter, rewardStatus: "Paid" }).lean().catch(() => []),
      Referral.find({ ...rangeFilter, rewardStatus: "Approved" }).lean().catch(() => []),
      Referral.find(rangeFilter).lean().catch(() => []),
    ]);

    const totalRewardsPaid = paidReferrals.reduce((sum: number, r: any) => sum + (r.rewardAmount || 0), 0);
    const pendingRewards = pendingReferralRewards.reduce(
      (sum: number, r: any) => sum + (r.rewardAmount || 0),
      0
    );

    const sourceTypes = [
      "Existing Patient",
      "Existing Donor",
      "Friend / Family",
      "Doctor / Clinic",
      "Staff Member",
      "Website",
      "Google Search",
      "Facebook",
      "Instagram",
      "WhatsApp",
      "Advertisement",
      "Walk-in",
      "Other",
    ];
    const referralDistribution = sourceTypes
      .map((type) => ({
        name: type,
        value: referrals.filter((r: any) => r.sourceReferralType === type).length,
      }))
      .filter((item) => item.value > 0);

    // 5. Monthly trends (adapts to monthsCount & modality)
    const now = new Date();
    const monthOffsets = Array.from({ length: monthsCount }, (_, idx) => monthsCount - 1 - idx);

    const monthlyAnalytics = await Promise.all(
      monthOffsets.map(async (i) => {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthLabel = d.toLocaleString("en-US", { month: "short" });
        const startOfMonth = new Date(d.getFullYear(), d.getMonth(), 1);
        const endOfMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);
        const dateFilter = { createdAt: { $gte: startOfMonth, $lte: endOfMonth } };

        const [
          inqCount,
          eggRegCount,
          spermRegCount,
          bookingCount,
          referralsPaid,
          monthEggInvoices,
          monthSpermInvoices,
          monthDedInvoices,
        ] = await Promise.all([
          Promise.all([
            DonorRequest.countDocuments(dateFilter).catch(() => 0),
            DonorRequirement.countDocuments(dateFilter).catch(() => 0),
            ContactMessage.countDocuments(dateFilter).catch(() => 0),
            DonorInquiry.countDocuments(dateFilter).catch(() => 0),
          ]).then((arr) => arr.reduce((acc, c) => acc + c, 0)),
          includeEgg ? EggDonorRegistration.countDocuments(dateFilter).catch(() => 0) : Promise.resolve(0),
          includeSperm ? SpermDonorRegistration.countDocuments(dateFilter).catch(() => 0) : Promise.resolve(0),
          ConsultationRequest.countDocuments(dateFilter).catch(() => 0),
          Referral.aggregate([
            { $match: { rewardStatus: "Paid", ...dateFilter } },
            { $group: { _id: null, total: { $sum: "$rewardAmount" } } },
          ]).catch(() => []),
          includeEgg
            ? EggDonorRegistration.find({ ...invoiceMatch, ...dateFilter })
                .select("clinicDeal assignedHospital donorType donorDeal")
                .populate("assignedHospital", hospFields)
                .lean()
                .catch(() => [])
            : Promise.resolve([]),
          includeSperm
            ? SpermDonorRegistration.find({ ...invoiceMatch, ...dateFilter })
                .select("clinicDeal assignedHospital donorType donorDeal")
                .populate("assignedHospital", hospFields)
                .lean()
                .catch(() => [])
            : Promise.resolve([]),
          modality === "all"
            ? mongoose.connection.collection("clinicinvoices").find(dateFilter).toArray().catch(() => [])
            : Promise.resolve([]),
        ]);

        const totalMonthRegs = eggRegCount + spermRegCount;
        const totalMonthConsults = bookingCount > 0 ? bookingCount : Math.round(inqCount * 0.7);
        const rewardsPaidVal = referralsPaid && referralsPaid.length > 0 ? referralsPaid[0].total : 0;

        let monthInvoiced = 0;
        let monthReceived = 0;
        [...monthEggInvoices, ...monthSpermInvoices].forEach((rec: any) => {
          const { billed, finalRec } = computeDealAmounts(rec);
          monthInvoiced += billed;
          monthReceived += finalRec;
        });
        monthDedInvoices.forEach((inv: any) => {
          const billed = Number(inv.totalAmount || 0);
          monthInvoiced += billed;
          if (inv.status === "PAID") monthReceived += billed;
        });

        return {
          month: monthLabel,
          inquiries: inqCount,
          registrations: totalMonthRegs,
          bookings: totalMonthConsults,
          eggCycles: eggRegCount,
          spermCycles: spermRegCount,
          invoicedAmount: monthInvoiced,
          receivedAmount: monthReceived,
          rewardsPaid: rewardsPaidVal,
          netMargin: Math.max(0, monthReceived - rewardsPaidVal),
        };
      })
    );

    // 6. Action Required Queues (Pending Donor Reviews + Pending Deletion Requests)
    const [pendingEggReviews, pendingSpermReviews, pendingDeletionsRaw] = await Promise.all([
      includeEgg
        ? EggDonorRegistration.find({ status: { $in: pendingStatuses } })
            .select("registrationId personalInfo.fullName personalInfo.bloodGroup status createdAt")
            .sort({ createdAt: -1 })
            .limit(8)
            .lean()
            .catch(() => [])
        : Promise.resolve([]),
      includeSperm
        ? SpermDonorRegistration.find({ status: { $in: pendingStatuses } })
            .select("registrationId personalInfo.fullName personalInfo.bloodGroup status createdAt")
            .sort({ createdAt: -1 })
            .limit(8)
            .lean()
            .catch(() => [])
        : Promise.resolve([]),
      DeletionRequest.find({ status: "PENDING" })
        .populate("requestedBy", "name email")
        .sort({ createdAt: -1 })
        .limit(8)
        .lean()
        .catch(() => []),
    ]);

    const pendingReviewsQueue = [
      ...pendingEggReviews.map((r: any) => ({
        id: r._id?.toString() || "",
        registrationId: r.registrationId || "EGG-REG",
        fullName: r.personalInfo?.fullName || "Egg Donor Applicant",
        bloodGroup: r.personalInfo?.bloodGroup || "—",
        donorType: "egg" as const,
        status: r.status,
        createdAt: r.createdAt,
        href: `/manage-registrations/${r._id?.toString()}`,
      })),
      ...pendingSpermReviews.map((r: any) => ({
        id: r._id?.toString() || "",
        registrationId: r.registrationId || "SPERM-REG",
        fullName: r.personalInfo?.fullName || "Sperm Donor Applicant",
        bloodGroup: r.personalInfo?.bloodGroup || "—",
        donorType: "sperm" as const,
        status: r.status,
        createdAt: r.createdAt,
        href: "/manage-sperm-registrations",
      })),
    ]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 8);

    const pendingDeletionsQueue = pendingDeletionsRaw.map((d: any) => ({
      id: d._id?.toString() || "",
      resourceType: d.resourceType || "RECORD",
      resourceTitle: d.resourceTitle || "Untitled Record",
      reason: d.reason || "No reason specified",
      requestedByName:
        typeof d.requestedBy === "object" && d.requestedBy?.name
          ? d.requestedBy.name
          : "Staff Member",
      createdAt: d.createdAt,
      href: "/deletion-requests",
    }));

    // 7. Recent Activity Feed
    const recentActivities: any[] = [];
    const [lastEggRegs, lastSpermRegs, lastDonorRequests, lastInquiries, lastReferrals, lastAuditLogs] =
      await Promise.all([
        includeEgg
          ? EggDonorRegistration.find(rangeFilter).sort({ createdAt: -1 }).limit(4).lean().catch(() => [])
          : Promise.resolve([]),
        includeSperm
          ? SpermDonorRegistration.find(rangeFilter).sort({ createdAt: -1 }).limit(4).lean().catch(() => [])
          : Promise.resolve([]),
        DonorRequest.find(rangeFilter).sort({ createdAt: -1 }).limit(3).lean().catch(() => []),
        DonorInquiry.find(rangeFilter).sort({ createdAt: -1 }).limit(3).lean().catch(() => []),
        Referral.find(rangeFilter).sort({ createdAt: -1 }).limit(3).lean().catch(() => []),
        AuditLog.find(rangeFilter).sort({ createdAt: -1 }).limit(5).lean().catch(() => []),
      ]);

    [...lastEggRegs, ...lastSpermRegs]
      .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 4)
      .forEach((r: any) => {
        recentActivities.push({
          type: "registration",
          title: `Donor Intake: ${r.donorType === "sperm" ? "Sperm" : "Egg"} Profile`,
          details: `${r.personalInfo?.fullName || "Altruistic Donor"} (${r.registrationId || "ID Generated"})`,
          status: r.status,
          timestamp: r.createdAt,
        });
      });

    [...lastDonorRequests, ...lastInquiries].forEach((inq: any) => {
      recentActivities.push({
        type: "inquiry",
        title: `Donor Request: ${inq.bloodGroup ? inq.bloodGroup + " Specimen" : "Pre-Screening"}`,
        details: `${inq.fullName || "Candidate"} (${inq.contactNumber || inq.city || "Query on file"})`,
        status: inq.status || "NEW",
        timestamp: inq.createdAt,
      });
    });

    lastReferrals.forEach((ref: any) => {
      recentActivities.push({
        type: "referral",
        title: `Referral Rewards: ${ref.rewardStatus}`,
        details: `${ref.referrerName} referred ${ref.referredDonorName}`,
        status: ref.rewardStatus,
        timestamp: ref.createdAt,
      });
    });

    lastAuditLogs.forEach((log: any) => {
      let auditStatus = "LOGGED";
      if (typeof log.newValue === "string" && log.newValue !== "ACTIVE") {
        auditStatus = log.newValue;
      } else if (log.newValue && typeof log.newValue === "object") {
        const rawStatus = typeof log.newValue.status === "string" ? log.newValue.status : "";
        auditStatus = rawStatus && rawStatus !== "ACTIVE" ? rawStatus : "LOGGED";
      }

      let auditDetails = "";
      if (typeof log.details === "string" && log.details.trim()) {
        auditDetails = log.details.trim();
      } else if (log.details && typeof log.details === "object") {
        auditDetails = log.details.name || log.details.fullName || log.details.registrationId || "";
      }
      if (!auditDetails && log.newValue && typeof log.newValue === "object") {
        auditDetails = log.newValue.name || log.newValue.shortName || log.newValue.fullName || "";
      }

      const entityPrefix = auditDetails ? `: ${auditDetails}` : "";
      const baseAction = typeof log.action === "string" ? log.action : "System Audit";

      recentActivities.push({
        type: "audit",
        title: `${baseAction}${entityPrefix}`,
        details: `Action by ${log.performedBy || "System"}`,
        status: auditStatus,
        timestamp: log.createdAt,
      });
    });

    recentActivities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    // 8. Partner Clinic Allocations & Live ART Compliance Computation
    const complianceSelect =
      "assignedHospital clinicDeal hospitalId donorType documentVerification personalInfo.aadhaarNumber personalInfo.bloodGroup personalInfo.height personalInfo.weight personalInfo.age personalInfo.dateOfBirth medicalInfo.geneticDisorders labReports documents form13 form14 managementDocs consent";

    const [allHospitalsList, allEggForHosp, allSpermForHosp] = await Promise.all([
      Hospital.find({}).select("name shortName city status").lean().catch(() => []),
      includeEgg
        ? EggDonorRegistration.find(rangeFilter).select(complianceSelect).lean().catch(() => [])
        : Promise.resolve([]),
      includeSperm
        ? SpermDonorRegistration.find(rangeFilter).select(complianceSelect).lean().catch(() => [])
        : Promise.resolve([]),
    ]);

    const hospMap = new Map();
    allHospitalsList.forEach((h: any) => {
      hospMap.set(h._id.toString(), {
        id: h._id.toString(),
        name: h.name,
        shortName:
          h.shortName ||
          h.name.replace(/(Fertility|Centre|Clinic|Institute|Bloom|IVF|&|\s+)/gi, " ").trim().slice(0, 16),
        city: h.city || "Delhi NCR",
        eggDonors: 0,
        spermDonors: 0,
        totalDonors: 0,
        billed: 0,
        received: 0,
      });
    });

    const allDonorDocs = [...allEggForHosp, ...allSpermForHosp];

    // Live ART Act Compliance Counters
    let kycPass = 0;
    let serologyPass = 0;
    let bloodGeneticsPass = 0;
    let consentFormPass = 0;
    let vitalsPass = 0;
    let ageEligiblePass = 0;

    allDonorDocs.forEach((d: any) => {
      const hospId = (d.assignedHospital || d.clinicDeal?.hospitalId || d.hospitalId)?.toString();
      const isEgg = d.donorType !== "sperm";
      if (hospId && hospMap.has(hospId)) {
        const entry = hospMap.get(hospId);
        if (isEgg) entry.eggDonors++;
        else entry.spermDonors++;
        entry.totalDonors++;
        const deal = d.clinicDeal || {};
        entry.billed += Number(deal.hospitalDealPrice || deal.totalAmount || 0);
        entry.received += Number(deal.receivedAmount || 0);
      }

      // Compute real compliance flags
      if (
        d.documentVerification?.isVerified ||
        (Boolean(d.personalInfo?.aadhaarNumber) && hasFileRef(d.documents?.aadhaarFront))
      ) {
        kycPass++;
      }
      if (
        hasFileRef(d.labReports?.viralMarkers) ||
        hasFileRef(d.labReports?.viralMarkersReport) ||
        hasFileRef(d.managementDocs?.viralMarkers)
      ) {
        serologyPass++;
      }
      if (
        Boolean(d.personalInfo?.bloodGroup) &&
        (hasFileRef(d.labReports?.bloodReport) ||
          hasFileRef(d.managementDocs?.bloodReport) ||
          Boolean(d.medicalInfo?.geneticDisorders))
      ) {
        bloodGeneticsPass++;
      }
      if (
        hasFileRef(d.documents?.form13) ||
        hasFileRef(d.documents?.form14) ||
        hasFileRef(d.form13) ||
        hasFileRef(d.form14) ||
        hasFileRef(d.documents?.affidavit) ||
        d.consent?.agreeVoluntary === true
      ) {
        consentFormPass++;
      }
      if (Boolean(d.personalInfo?.height) && Boolean(d.personalInfo?.weight)) {
        vitalsPass++;
      }
      const age = resolveDonorAge(d.personalInfo);
      if (age !== null) {
        if ((isEgg && age >= 21 && age <= 35) || (!isEgg && age >= 21 && age <= 55)) {
          ageEligiblePass++;
        }
      }
    });

    const totalComplianceSample = allDonorDocs.length;
    const pct = (n: number) =>
      totalComplianceSample > 0 ? Math.round((n / totalComplianceSample) * 100) : 0;

    const complianceRadar =
      totalComplianceSample > 0
        ? [
            { subject: "Identity & KYC", score: pct(kycPass), fullMark: 100 },
            { subject: "Serology Screen", score: pct(serologyPass), fullMark: 100 },
            { subject: "Blood & Genetics", score: pct(bloodGeneticsPass), fullMark: 100 },
            { subject: "Form 13/14 Consent", score: pct(consentFormPass), fullMark: 100 },
            { subject: "Clinical Vitals", score: pct(vitalsPass), fullMark: 100 },
            { subject: "Age Eligibility", score: pct(ageEligiblePass), fullMark: 100 },
          ]
        : [];

    const topPartnerClinics = Array.from(hospMap.values())
      .filter((h: any) => h.totalDonors > 0)
      .sort((a: any, b: any) => b.totalDonors - a.totalDonors || b.billed - a.billed)
      .slice(0, 5);

    const totalAllocatedDonors = Array.from(hospMap.values()).reduce(
      (sum: number, h: any) => sum + h.totalDonors,
      0
    );

    const eggBilledTotal = allEggForHosp.reduce(
      (sum: number, d: any) => sum + Number(d.clinicDeal?.hospitalDealPrice || d.clinicDeal?.totalAmount || 0),
      0
    );
    const spermBilledTotal = allSpermForHosp.reduce(
      (sum: number, d: any) => sum + Number(d.clinicDeal?.hospitalDealPrice || d.clinicDeal?.totalAmount || 0),
      0
    );

    const totalModalityDocs = allEggForHosp.length + allSpermForHosp.length;
    const donorModalityStats = [
      {
        name: "Egg Donors (Oocyte)",
        type: "egg",
        count: allEggForHosp.length,
        billed: eggBilledTotal,
        fill: "#285b63",
        share: totalModalityDocs > 0 ? Math.round((allEggForHosp.length / totalModalityDocs) * 100) : 0,
      },
      {
        name: "Sperm Donors (Semen)",
        type: "sperm",
        count: allSpermForHosp.length,
        billed: spermBilledTotal,
        fill: "#1d3840",
        share: totalModalityDocs > 0 ? Math.round((allSpermForHosp.length / totalModalityDocs) * 100) : 0,
      },
    ];

    // Real screening funnel (no placeholder floor)
    const baseInquiriesCount = Math.max(totalInquiries, totalRegistrations);
    const screeningFunnel =
      baseInquiriesCount > 0 || totalRegistrations > 0
        ? [
            {
              stage: "Pre-Screening Inquiries",
              count: baseInquiriesCount,
              rate: "100%",
            },
            {
              stage: "Intake Applications",
              count: totalRegistrations,
              rate: `${Math.round((totalRegistrations / Math.max(baseInquiriesCount, 1)) * 100)}%`,
            },
            {
              stage: "Clinical & Blood Review",
              count: pendingRegistrations + approvedRegistrations,
              rate: `${Math.round(((pendingRegistrations + approvedRegistrations) / Math.max(totalRegistrations, 1)) * 100)}%`,
            },
            {
              stage: "ART Approved (Form 13/14)",
              count: approvedRegistrations,
              rate: `${Math.round((approvedRegistrations / Math.max(totalRegistrations, 1)) * 100)}%`,
            },
            {
              stage: "IVF Clinic Allocated",
              count: totalAllocatedDonors,
              rate: `${Math.round((totalAllocatedDonors / Math.max(approvedRegistrations, 1)) * 100)}%`,
            },
          ]
        : [];

    const responseData = {
      success: true,
      filters: { range, modality },
      stats: {
        totalBookings,
        pendingBookings,
        totalRegistrations,
        pendingRegistrations,
        approvedRegistrations,
        draftRegistrations,
        rejectedRegistrations,
        suspendedRegistrations,
        totalServices: 0,
        totalMessages,
        totalReviews,
        pendingReviews,
        totalInquiries,
        totalConsultations,
        activeDonors: calculatedActiveDonors,
        spermDonors,
        eggDonors,
        totalHospitals,
        activeHospitals,
        totalInvoicedAmount,
        totalReceivedAmount,
        totalPendingReceivables,
        paidInvoicesCount,
        pendingInvoicesCount,
        bloodGroupStats,
        conversionRate:
          totalInquiries > 0 ? ((totalRegistrations / totalInquiries) * 100).toFixed(1) : "0.0",
        referralCount,
        totalRewardsPaid,
        pendingRewards,
        referralDistribution,
        complianceRadar,
        complianceSampleSize: totalComplianceSample,
        screeningFunnel,
        monthlyAnalytics,
        recentActivities: recentActivities.slice(0, 10),
        topPartnerClinics,
        totalAllocatedDonors,
        donorModalityStats,
        deltas: {
          label: deltaLabel,
          activeDonorsPct: computeDeltaPct(curDeltaApproved, prevDeltaApproved),
          registrationsPct: computeDeltaPct(curDeltaRegs, prevDeltaRegs),
          invoicedPct: computeDeltaPct(curDeltaInvoiced, prevDeltaInvoiced),
          inquiriesPct: computeDeltaPct(curDeltaInq, prevDeltaInq),
        },
        actionQueues: {
          pendingReviews: pendingReviewsQueue,
          pendingReviewsTotal: pendingRegistrations,
          unpaidInvoices: unpaidInvoicesQueue.slice(0, 8),
          unpaidInvoicesTotal: unpaidInvoicesQueue.length,
          pendingDeletions: pendingDeletionsQueue,
          pendingDeletionsTotal: pendingDeletionsQueue.length,
        },
      },
    };

    statsCache.set(cacheKey, {
      data: responseData,
      expiresAt: Date.now() + CACHE_TTL_MS,
    });

    return NextResponse.json(responseData);
  } catch (error: any) {
    console.error("Dashboard stats generation error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
