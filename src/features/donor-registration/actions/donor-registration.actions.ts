"use server";

import { auth } from "@/server/auth";
import { headers } from "next/headers";
import { isStaffRole } from "@/lib/rbac/roles";
import {
  createDraftRegistration,
  createAdminRegistration,
  getRegistrationById,
  updateRegistrationStep,
  submitRegistration,
  deleteDraftRegistration,
  getAdminRegistrations,
  updateAdminRegistrationStatus,
  getAdminRegistrationById,
  patchAdminRegistrationFields,
} from "../services/donor-registration.service";

async function getSession() {
  try {
    const reqHeaders = await headers();
    const session = await auth.api.getSession({ headers: reqHeaders }).catch(() => null);
    return session;
  } catch (err) {
    return null;
  }
}

export async function createDraftRegistrationAction(donorType: string, bodyData: any) {
  try {
    const session = await getSession();
    const role = (session?.user as any)?.role;
    if (!session?.user || !isStaffRole(role)) {
      return { success: false, error: "Unauthorized: Staff authentication required." };
    }
    const result = await createDraftRegistration(donorType, bodyData);
    return { success: true, ...result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getRegistrationAction(id: string) {
  try {
    const session = await getSession();
    const result = await getRegistrationById(id, session);
    return { success: true, ...result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateRegistrationStepAction(id: string, bodyData: any) {
  try {
    const session = await getSession();
    const result = await updateRegistrationStep(id, bodyData, session);
    return { success: true, registration: result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function submitRegistrationAction(id: string, bodyData: any) {
  try {
    const session = await getSession();
    const result = await submitRegistration(id, bodyData, session);
    return { success: true, registration: result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function deleteDraftRegistrationAction(id: string) {
  try {
    const session = await getSession();
    const result = await deleteDraftRegistration(id, session);
    return { success: true, deleted: result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getAdminRegistrationsAction(filters: {
  search?: string;
  donorType?: string;
  status?: string;
  bloodGroup?: string;
  hospital?: string;
  branch?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}) {
  try {
    const session = await getSession();
    const result = await getAdminRegistrations(filters, session);
    return { success: true, ...result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateAdminRegistrationStatusAction(bodyData: any) {
  try {
    const session = await getSession();
    const result = await updateAdminRegistrationStatus(bodyData, session);
    return { success: true, registration: result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getAdminRegistrationByIdAction(id: string) {
  try {
    const session = await getSession();
    const result = await getAdminRegistrationById(id, session);
    return { success: true, registration: result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function patchAdminRegistrationFieldsAction(id: string, updateObj: Record<string, any>) {
  try {
    const session = await getSession();
    const result = await patchAdminRegistrationFields(id, updateObj, session);
    return { success: true, registration: result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function createAdminRegistrationAction(body: {
  donorType: string;
  fullName: string;
  aadhaarNumber: string;
  mobileNumber: string;
  dateOfBirth?: string;
  gender?: string;
  bloodGroup?: string;
  registrationSource?: "walk_in" | "admin_created";
  createdByEmployee?: string;
  adminNotes?: string;
}) {
  try {
    const session = await getSession();
    const result = await createAdminRegistration(body, session);
    return { success: true, ...result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
