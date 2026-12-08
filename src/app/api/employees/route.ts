import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Employee, EmployeeDesignation } from "@/models/Employee";
import { User, UserRole } from "@/models/User";
import { auth } from "@/server/auth";
import { headers } from "next/headers";
import { getAuthenticatedActor, checkUserManagementAccess } from "@/lib/rbac/guard";
import { canAssignRole } from "@/lib/rbac/roles";
import { PERMISSIONS } from "@/lib/rbac/permissions";
import { revokeUserSessions } from "@/lib/sanitize";

const VALID_PERMISSIONS = new Set<string>(Object.values(PERMISSIONS));
const SUPER_ADMIN_ONLY_PERMISSIONS = new Set<string>([
  PERMISSIONS.DELETE_RECORDS,
  PERMISSIONS.REVIEW_DELETION_REQUESTS,
]);

function filterValidPermissions(raw: unknown, actorRole: string): string[] {
  const list = Array.isArray(raw)
    ? raw
    : typeof raw === "string"
    ? raw.split(",").map((p) => p.trim())
    : [];
  return list.filter((p): p is string => {
    if (typeof p !== "string" || p === "*" || !VALID_PERMISSIONS.has(p)) return false;
    if (actorRole !== UserRole.SUPER_ADMIN && SUPER_ADMIN_ONLY_PERMISSIONS.has(p)) return false;
    return true;
  });
}

async function generateNextEmployeeId(): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `EMP-${year}-`;
  const latest = await Employee.findOne({ employeeId: new RegExp(`^${prefix}\\d+$`) })
    .sort({ employeeId: -1 })
    .select("employeeId")
    .lean();

  let nextNum = 101;
  if (latest?.employeeId) {
    const numPart = parseInt(latest.employeeId.slice(prefix.length), 10);
    if (!Number.isNaN(numPart) && numPart >= 101) {
      nextNum = numPart + 1;
    }
  }
  return `${prefix}${String(nextNum).padStart(3, "0")}`;
}

export async function GET(req: Request) {
  try {
    const reqHeaders = await headers();
    const session = await auth.api.getSession({ headers: reqHeaders });
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized: Please log in." }, { status: 401 });
    }
    const userRole = (session.user as any).role;
    const userPermissions = (session.user as any).permissions || [];
    const isAuthorized = ["ADMIN", "SUPER_ADMIN", "MANAGER"].includes(userRole);

    if (!isAuthorized && !userPermissions.includes("MANAGE_STAFF")) {
      return NextResponse.json({ success: false, error: "Forbidden: Staff management access required." }, { status: 403 });
    }

    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    
    // Pagination & Search Parameters
    const search = searchParams.get("search") || "";
    const department = searchParams.get("department") || "";
    const designation = searchParams.get("designation") || "";
    const shift = searchParams.get("shift") || "";
    const status = searchParams.get("status") || "";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    const query: any = {};

    const escapeRegex = (s: string) => s.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&");
    const safeSearch = escapeRegex(search);

    // 1. Text Search Filter
    if (search) {
      query.$or = [
        { name: { $regex: safeSearch, $options: "i" } },
        { email: { $regex: safeSearch, $options: "i" } },
        { employeeId: { $regex: safeSearch, $options: "i" } },
        { phone: { $regex: safeSearch, $options: "i" } },
      ];
    }

    // 2. Exact Match Filters
    if (department) query.department = department;
    if (designation) query.designation = designation;
    if (shift) query.shift = shift;
    if (status) query.status = status;

    // 3. Query Execution
    const total = await Employee.countDocuments(query);
    const employees = await Employee.find(query)
      .populate("user", "name email role status avatar permissions")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return NextResponse.json({
      success: true,
      employees,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      }
    });

  } catch (error: any) {
    console.error("Fetch employees error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const actor = await getAuthenticatedActor();
    if (!actor) {
      return NextResponse.json({ success: false, error: "Unauthorized: Please log in." }, { status: 401 });
    }
    const isAuthorized = ["ADMIN", "SUPER_ADMIN", "MANAGER"].includes(actor.role);

    if (!isAuthorized && !actor.permissions.includes("MANAGE_STAFF") && !actor.permissions.includes(PERMISSIONS.MANAGE_EMPLOYEES)) {
      return NextResponse.json({ success: false, error: "Forbidden: Staff management access required." }, { status: 403 });
    }

    await connectToDatabase();
    const body = await req.json();
    
    const { 
      name, 
      email, 
      phone, 
      photo, 
      department, 
      designation, 
      qualification, 
      experienceYears, 
      salary, 
      shift,
      password,
      permissions
    } = body;

    // Validate fields
    if (!name || !email || !phone || !designation || !qualification || !experienceYears || !salary) {
      return NextResponse.json({ success: false, error: "Missing required fields." }, { status: 400 });
    }

    // Determine target User Role and enforce RBAC hierarchy BEFORE creating any auth user
    let role = UserRole.STAFF;
    if (designation === EmployeeDesignation.ADMIN) role = UserRole.ADMIN;
    if (designation === EmployeeDesignation.DOCTOR) role = UserRole.DOCTOR;
    if (designation === EmployeeDesignation.RECEPTIONIST) role = UserRole.RECEPTIONIST;

    const effectiveRoleForCheck = role === UserRole.ADMIN ? UserRole.ADMIN : UserRole.EMPLOYEE;
    if (!canAssignRole(actor.role, effectiveRoleForCheck)) {
      return NextResponse.json(
        { success: false, error: `Forbidden: Your role (${actor.role}) cannot create a user with role (${role}).` },
        { status: 403 }
      );
    }

    // Check for duplicate employee
    const existingEmployee = await Employee.findOne({ email: email.toLowerCase() });
    if (existingEmployee) {
      return NextResponse.json({ success: false, error: "An employee with this email already exists." }, { status: 400 });
    }

    // Validate requested permissions against allowlist (excluding wildcard "*")
    const validatedPermissions = filterValidPermissions(permissions, actor.role);
    const assignedPermissions =
      validatedPermissions.length > 0 ? validatedPermissions : [PERMISSIONS.VIEW_DASHBOARD];

    // Register User account via Better Auth for proper password hashing and login capabilities
    let userRecord = await User.findOne({ email: email.toLowerCase() });
    if (!userRecord) {
      const { randomBytes } = await import("crypto");
      const empPassword = password || `Emp#${randomBytes(6).toString("hex")}!`;
      
      const reqHeaders = await headers();
      const authResult = await auth.api.signUpEmail({
        headers: reqHeaders,
        body: {
          email: email.toLowerCase(),
          password: empPassword,
          name,
        },
      });

      if (!authResult || !authResult.user) {
        return NextResponse.json({ success: false, error: "Failed to create employee authentication login." }, { status: 500 });
      }

      userRecord = await User.findByIdAndUpdate(
        authResult.user.id,
        {
          role,
          phone,
          avatar: photo || "",
          status: "ACTIVE",
          emailVerified: true,
          permissions: assignedPermissions,
        },
        { new: true }
      );
    }

    // Create Employee record with collision-safe employeeId generation
    let employee: any = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      const employeeId =
        attempt < 4
          ? await generateNextEmployeeId()
          : `EMP-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`;
      try {
        employee = await Employee.create({
          user: userRecord?._id,
          employeeId,
          name,
          email: email.toLowerCase(),
          phone,
          photo: photo || "",
          department: department || "General Clinic",
          designation,
          qualification,
          experienceYears: Number(experienceYears),
          salary: Number(salary),
          shift: shift || "Morning",
          attendanceRate: 100,
          performanceRating: 5,
          status: "ACTIVE"
        });
        break;
      } catch (createErr: any) {
        if (createErr?.code === 11000 && attempt < 4) {
          continue;
        }
        throw createErr;
      }
    }

    return NextResponse.json({
      success: true,
      message: "Employee profile created successfully!",
      employee
    });

  } catch (error: any) {
    console.error("Create employee error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const actor = await getAuthenticatedActor();
    if (!actor) {
      return NextResponse.json({ success: false, error: "Unauthorized: Please log in." }, { status: 401 });
    }
    const userRole = actor.role;
    const isAuthorized = ["ADMIN", "SUPER_ADMIN", "MANAGER"].includes(userRole);

    if (!isAuthorized && !actor.permissions.includes("MANAGE_STAFF") && !actor.permissions.includes(PERMISSIONS.MANAGE_EMPLOYEES)) {
      return NextResponse.json({ success: false, error: "Forbidden: Staff management access required." }, { status: 403 });
    }

    await connectToDatabase();
    const body = await req.json();
    const { employeeId, ...updateFields } = body;

    const existingEmployee = await Employee.findOne({ employeeId });
    if (!existingEmployee) {
      return NextResponse.json({ success: false, error: "Employee not found." }, { status: 404 });
    }

    let linkedUser: any = null;
    if (existingEmployee.user) {
      linkedUser = await User.findById(existingEmployee.user);
      if (linkedUser) {
        const access = checkUserManagementAccess(actor.role, linkedUser.role);
        if (!access.allowed) {
          return NextResponse.json({ success: false, error: access.error }, { status: 403 });
        }
      }
    }

    const allowedEmployeeKeys = [
      "name", "phone", "photo", "department", "designation",
      "qualification", "experienceYears", "salary", "shift", "status"
    ];
    if (userRole === UserRole.SUPER_ADMIN || userRole === UserRole.ADMIN) {
      allowedEmployeeKeys.push("permissions");
    }

    const sanitizedUpdates: any = {};
    for (const key of allowedEmployeeKeys) {
      if (updateFields[key] !== undefined) {
        if (key === "permissions") {
          sanitizedUpdates.permissions = filterValidPermissions(updateFields.permissions, actor.role);
        } else {
          sanitizedUpdates[key] = updateFields[key];
        }
      }
    }

    const updatedEmployee = await Employee.findOneAndUpdate(
      { employeeId },
      { $set: sanitizedUpdates },
      { new: true }
    );

    if (!updatedEmployee) {
      return NextResponse.json({ success: false, error: "Employee not found." }, { status: 404 });
    }

    // Sync status and validated permissions to associated User if linked
    if (updatedEmployee.user && linkedUser) {
      const userUpdate: any = {};
      if (sanitizedUpdates.status) {
        userUpdate.status = sanitizedUpdates.status === "ACTIVE" ? "ACTIVE" : "INACTIVE";
      }
      if (sanitizedUpdates.permissions !== undefined) {
        userUpdate.permissions = sanitizedUpdates.permissions;
      }
      if (Object.keys(userUpdate).length > 0) {
        await User.findByIdAndUpdate(updatedEmployee.user, userUpdate);
      }
      if (userUpdate.status && userUpdate.status !== "ACTIVE") {
        await revokeUserSessions(updatedEmployee.user.toString());
      }
    }

    return NextResponse.json({
      success: true,
      message: "Employee profile updated successfully!",
      employee: updatedEmployee
    });

  } catch (error: any) {
    console.error("Update employee error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const reqHeaders = await headers();
    const session = await auth.api.getSession({ headers: reqHeaders });
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized: Please log in." }, { status: 401 });
    }
    const userRole = (session.user as any).role;

    // STRICT: Only the Super Administrator has permission to toggle/delete employee status
    if (userRole !== "SUPER_ADMIN") {
      return NextResponse.json(
        {
          success: false,
          error: "Forbidden: Only the Super Administrator has permission to delete or deactivate employee profiles. Administrators may submit a Deletion Request.",
        },
        { status: 403 }
      );
    }

    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const employeeId = searchParams.get("employeeId");

    if (!employeeId) {
      return NextResponse.json({ success: false, error: "Employee ID is required." }, { status: 400 });
    }

    const employee = await Employee.findOne({ employeeId });
    if (!employee) {
      return NextResponse.json({ success: false, error: "Employee not found." }, { status: 404 });
    }

    // Toggle status instead of hard deletion to maintain integrity of records
    const newStatus = employee.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    employee.status = newStatus;
    await employee.save();

    if (employee.user) {
      await User.findByIdAndUpdate(employee.user, {
        status: newStatus === "ACTIVE" ? "ACTIVE" : "INACTIVE"
      });
      if (newStatus !== "ACTIVE") {
        await revokeUserSessions(employee.user.toString());
      }
    }

    return NextResponse.json({
      success: true,
      message: `Employee status updated to ${newStatus}.`,
      employee
    });

  } catch (error: any) {
    console.error("Delete employee error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
