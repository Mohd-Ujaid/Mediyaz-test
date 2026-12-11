"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { 
  LayoutDashboard,
  Activity,
  FileText,
  Dna,
  ShieldCheck, 
  Building2,
  HeartHandshake,
  User2,
  ChevronsUpDown,
  Clock,
  Heart,
  Users,
  FileCheck,
  Award,
  MessageSquare,
  LogOut,
  Sliders,
  ExternalLink,
  Search,
  CheckCircle2,
  Calendar,
  Receipt,
  Database,
  BookOpen,
  Stethoscope,
  ShieldAlert,
  KeyRound,
  BarChart3,
  TrendingUp,
} from "lucide-react";
import { NotificationBell } from "@/features/notifications/components/NotificationBell";
import { GlobalSearchModal } from "@/components/layout/GlobalSearchModal";
import { CustomConfirmModal } from "@/components/ui/custom-confirm-modal";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";

import { Separator } from "@/components/ui/separator";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

interface SidebarLinkItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  requiredPermission: string;
  badge?: string;
  badgeKey?: string;
}

interface SidebarGroupSection {
  title: string;
  items: SidebarLinkItem[];
}

const sidebarNavigation: SidebarGroupSection[] = [
  {
    title: "Clinical Operations",
    items: [
      { href: "/dashboard", label: "Executive Dashboard", icon: LayoutDashboard, requiredPermission: "VIEW_DASHBOARD" },
      { href: "/hospitals/leaderboard", label: "Clinic Performance", icon: Award, requiredPermission: "VIEW_HOSPITALS" },
    ]
  },
  {
    title: "Registration",
    items: [
      { href: "/donor-registrations/egg", label: "Egg Registrations", icon: Heart, requiredPermission: "VIEW_REGISTRATIONS" },
      { href: "/donor-registrations/sperm", label: "Sperm Registrations", icon: Dna, requiredPermission: "VIEW_REGISTRATIONS" },
      { href: "/hospitals", label: "ART Clinics & Hospitals", icon: Building2, requiredPermission: "VIEW_HOSPITALS" },
    ]
  },
  {
    title: "Registration Management",
    items: [
      { href: "/manage-registrations", label: "Egg Donor Management", icon: ShieldCheck, requiredPermission: "VIEW_REG_CHECKS" },
      { href: "/manage-sperm-registrations", label: "Sperm Donor Management", icon: ShieldCheck, requiredPermission: "VIEW_REG_CHECKS" },
    ]
  },
  {
    title: "Completed Files",
    items: [
      { href: "/completed-files/egg", label: "Egg Donor Files", icon: FileCheck, requiredPermission: "VIEW_REGISTRATIONS" },
      { href: "/completed-files/sperm", label: "Sperm Donor Files", icon: FileCheck, requiredPermission: "VIEW_REGISTRATIONS" },
    ]
  },
  {
    title: "Billing & Accounts",
    items: [
      { href: "/reports/cashflow", label: "Revenue & Cash Flow", icon: TrendingUp, requiredPermission: "VIEW_REGISTRATIONS" },
      { href: "/invoices", label: "Invoice Tracker", icon: Receipt, requiredPermission: "VIEW_REGISTRATIONS" },
      { href: "/reports/finance", label: "Tax & Financial Audits", icon: BarChart3, requiredPermission: "VIEW_REGISTRATIONS" },
      { href: "/ledger", label: "Accounts Ledger", icon: BookOpen, requiredPermission: "VIEW_REGISTRATIONS" },
    ]
  },
  {
    title: "Affiliates & Partners",
    items: [
      { href: "/agents", label: "Referral Partners (Agents)", icon: Users, requiredPermission: "VIEW_REFERRALS" },
    ]
  },
  {
    title: "Previous Records",
    items: [
      { href: "/previous-data", label: "Previous Donor Data", icon: Database, requiredPermission: "VIEW_REGISTRATIONS" },
    ]
  },
  {
    title: "Content & CMS",
    items: [
      { href: "/blog", label: "Blog & Editorial CMS", icon: FileText, requiredPermission: "VIEW_DASHBOARD" },
    ]
  },
  {
    title: "System & Security",
    items: [
      { href: "/deletion-requests", label: "Deletion Requests", icon: ShieldAlert, requiredPermission: "REVIEW_DELETION_REQUESTS" },
      { href: "/users", label: "User & Role Management", icon: ShieldCheck, requiredPermission: "VIEW_USERS" },
      { href: "/employees", label: "Staff & Team Directory", icon: Users, requiredPermission: "VIEW_USERS" },
      { href: "/profile", label: "Profile & Security", icon: KeyRound, requiredPermission: "VIEW_DASHBOARD" },
    ]
  },
  
  // {
  //   title: "Donor Directory",
  //   items: [
  //     { href: "/donors/egg", label: "Egg Donor Directory", icon: Users, requiredPermission: "VIEW_DONOR_REQUESTS" },
  //     { href: "/donors/sperm", label: "Sperm Donor Directory", icon: Dna, requiredPermission: "VIEW_DONOR_REQUESTS" },
  //   ]
  // },
  // {
  //   title: "Intended Parents & Orders",
  //   items: [
  //     { href: "/donor-requests", label: "Donor Allocation Requests", icon: HeartHandshake, requiredPermission: "VIEW_DONOR_REQUESTS" },
  //     { href: "/donor-requirements", label: "Parent Requirements", icon: Dna, requiredPermission: "VIEW_REQUIREMENTS" },
  //     { href: "/contact-messages", label: "Inquiries & Consultations", icon: MessageSquare, requiredPermission: "VIEW_INQUIRIES" },
  //   ]
  // },

  // {
  //   title: "ART Clinic Network",
  //   items: [
  //     { href: "/hospitals", label: "Registered ART Clinics", icon: Building2, requiredPermission: "VIEW_HOSPITALS" },
  //     { href: "/hospitals/leaderboard", label: "Clinic Performance", icon: Award, requiredPermission: "VIEW_HOSPITALS" },
  //   ]
  // },

  
  // {
  //   title: "Administration & System",
  //   items: [
  //     { href: "/employees", label: "Staff & Role Management", icon: Activity, requiredPermission: "MANAGE_STAFF" },
  //     { href: "/reports", label: "Clinical Analytics & Reports", icon: Sliders, requiredPermission: "VIEW_REPORTS" },
  //     { href: "/audit-logs", label: "Compliance & Activity Logs", icon: Clock, requiredPermission: "VIEW_REPORTS" },
  //     { href: "/blog", label: "CMS & Medical Blog", icon: FileText, requiredPermission: "MANAGE_BLOG" },
  //   ]
  // }
];

interface AdminLayoutClientProps {
  children: React.ReactNode;
  session: any;
  initialNotifications?: any[];
  initialUnreadCount?: number;
  defaultOpen?: boolean;
}

export default function AdminLayoutClient({
  children,
  session,
  initialNotifications = [],
  initialUnreadCount = 0,
  defaultOpen = true,
}: AdminLayoutClientProps) {
  const rawPathname = usePathname();
  const pathname = rawPathname || "";
  const router = useRouter();

  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Keyboard shortcut for Global Search (Ctrl+K or Cmd+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (pathname && pathname !== "/admin" && pathname !== "/login") {
      if (!session) {
        router.push("/login");
      } else {
        const role = (session?.user as any)?.role;
        const isAllowedRole = [
          "SUPER_ADMIN",
          "ADMIN",
          "MANAGER",
          "EMPLOYEE",
          "DOCTOR",
          "STAFF",
          "RECEPTIONIST",
        ].includes(role);
        if (!isAllowedRole) {
          router.push("/login");
        }
      }
    }
  }, [session, pathname, router]);

  const handleLogout = async () => {
    await authClient.signOut();
    router.push("/login");
  };

  if (pathname === "/admin" || pathname === "/login") {
    return <>{children}</>;
  }

  const userRole = (session?.user as any)?.role || "EMPLOYEE";
  const isAllowedRole = [
    "SUPER_ADMIN",
    "ADMIN",
    "MANAGER",
    "EMPLOYEE",
    "DOCTOR",
    "STAFF",
    "RECEPTIONIST",
  ].includes(userRole);
  
  if (!session || !isAllowedRole) {
    return null;
  }

  const userPermissions = (session?.user as any)?.permissions || [];
  const isSuperAdminUser = userRole === "SUPER_ADMIN";
  const isAdminUser = userRole === "ADMIN";

  const filteredLinks = sidebarNavigation.map(group => ({
    ...group,
    items: group.items.filter(item => {
      if (isSuperAdminUser) return true;
      if (item.requiredPermission === "REVIEW_DELETION_REQUESTS") return false;
      if (item.requiredPermission === "VIEW_USERS" && !isAdminUser && !isSuperAdminUser) return false;
      if (userRole === "EMPLOYEE" || userRole === "DOCTOR" || userRole === "STAFF" || userRole === "RECEPTIONIST") {
        // Clinical staff only see Dashboard, Registrations, Completed files, Hospitals
        return [
          "/dashboard",
          "/donor-registrations/egg",
          "/donor-registrations/sperm",
          "/manage-registrations",
          "/manage-sperm-registrations",
          "/completed-files/egg",
          "/completed-files/sperm",
          "/hospitals",
          "/profile",
        ].includes(item.href);
      }
      if (userRole === "MANAGER") {
        // Manager sees operations, staff/employees, registrations, and clinic performance
        return ![
          "/users",
          "/ledger",
          "/blog",
        ].includes(item.href);
      }
      return (
        isAdminUser ||
        item.requiredPermission === "VIEW_DASHBOARD" ||
        userPermissions.includes(item.requiredPermission)
      );
    })
  })).filter(group => group.items.length > 0);

  const basePath = pathname.startsWith("/admin") ? "/admin" : "";
  const extraRouteLabels: Record<string, string> = {
    "/donors": "Donors Directory",
    "/donors/egg": "Egg Donors Directory",
    "/donors/sperm": "Sperm Donors Directory",
    "/donations": "Donation Logs",
    "/donor-requests": "Donor Allocation Requests",
    "/donor-requirements": "Parent Requirements",
    "/donor-requirements/reports": "Requirements Reports",
    "/hospitals/completed-files": "Completed Files",
    "/inquiries": "Inquiries",
    "/appointments": "Appointments",
    "/reports": "Reporting Console",
    "/audit-logs": "Audit Logs",
    "/security": "Security & Access",
  };
  const activeLinkLabel =
    filteredLinks
      .flatMap((g) => g.items)
      .find((i) => (basePath + i.href) === pathname || i.href === pathname)?.label ||
    extraRouteLabels[pathname] ||
    extraRouteLabels[pathname.replace(/^\/admin/, "")] ||
    "Overview";

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <Sidebar collapsible="icon" className="border-r border-[#1d3840]/12 bg-white">
        {/* Official Brand Header */}
        <SidebarHeader className="border-b border-[#1d3840]/10 px-3.5 py-3 h-16 shrink-0 flex items-center justify-between bg-white">
          <Link
            href={`${basePath}/dashboard`}
            className="focus-ring flex items-center gap-2.5 group w-full min-h-[44px] rounded-xl group-data-[collapsible=icon]:justify-center"
            aria-label="Mediyaz Admin Console"
          >
            {/* Crisp Brand Icon */}
            <div className="flex w-9 h-9 shrink-0 items-center justify-center rounded-xl bg-[#edf5f2] border border-[#285b63]/20 transition-colors group-hover:bg-[#dcebe5]">
              <Image
                src="/logo-icon.webp"
                alt="Mediyaz ART Bank Logo"
                width={36}
                height={36}
                className="w-7 h-7 object-contain transition-transform duration-200 group-hover:scale-105"
                priority
              />
            </div>

            {/* Expanded Brand Name & Tag */}
            <div className="flex flex-col min-w-0 overflow-hidden whitespace-nowrap group-data-[collapsible=icon]:hidden">
              <span className="font-editorial text-[15px] font-semibold tracking-tight text-[#162d34] leading-tight truncate">
                Mediyaz <span className="text-[#285b63]">ART Bank</span>
              </span>
              <span className="text-[10px] font-semibold tracking-wider text-[#536c72] uppercase leading-none mt-1 truncate">
                Clinical Admin Console
              </span>
            </div>
          </Link>
        </SidebarHeader>

        {/* Navigation Content */}
        <SidebarContent className="px-3 group-data-[collapsible=icon]:px-1.5 pt-4 pb-20 space-y-5 group-data-[collapsible=icon]:space-y-2 overflow-x-hidden">
          {filteredLinks.map((group) => (
            <SidebarGroup key={group.title} className="p-0">
              <SidebarGroupLabel className="text-[11px] font-semibold tracking-wide text-[#536c72] px-3 mb-1.5 truncate whitespace-nowrap group-data-[collapsible=icon]:hidden">
                {group.title}
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu className="space-y-1">
                  {group.items.map((item) => {
                    const isActive = pathname === basePath + item.href || pathname === item.href;
                    const IconComponent = item.icon;

                    return (
                      <SidebarMenuItem key={item.href}>
                        <SidebarMenuButton
                          isActive={isActive}
                          tooltip={item.label}
                          className={`group/nav w-full min-h-[44px] sm:min-h-[38px] flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] transition-all duration-150 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0 ${
                            isActive
                              ? "bg-[#1d3840] text-white font-semibold hover:bg-[#162d34] hover:text-white"
                              : "text-[#41595f] hover:bg-[#edf5f2] hover:text-[#162d34] font-medium"
                          }`}
                          render={
                            <Link
                              href={basePath + item.href}
                              aria-label={item.label}
                              className="w-full flex items-center gap-2.5"
                            >
                              <IconComponent
                                className={`w-4 h-4 shrink-0 transition-colors ${
                                  isActive
                                    ? "text-[#e3c582]"
                                    : "text-[#536c72] group-hover/nav:text-[#285b63]"
                                }`}
                              />
                              <span className="truncate whitespace-nowrap group-data-[collapsible=icon]:hidden flex-1">
                                {item.label}
                              </span>
                            </Link>
                          }
                        />
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </SidebarContent>
      </Sidebar>

      <SidebarInset className="bg-[#f6f8f7] min-w-0 overflow-x-clip">
        {/* Sticky Executive Topbar */}
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-[#1d3840]/10 bg-white/95 backdrop-blur-md px-4 lg:px-6 z-30 sticky top-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <SidebarTrigger className="text-[#41595f] hover:text-[#162d34] hover:bg-[#edf5f2] rounded-xl min-h-[42px] min-w-[42px] inline-flex items-center justify-center shrink-0 transition-colors" />
            <span className="sm:hidden text-sm font-semibold text-[#162d34] truncate max-w-[160px]">
              {activeLinkLabel}
            </span>
            <Separator orientation="vertical" className="h-5 bg-[#1d3840]/15 hidden sm:block" />
            <Breadcrumb className="hidden sm:block">
              <BreadcrumbList className="text-xs font-medium text-[#536c72]">
                <BreadcrumbItem>
                  <BreadcrumbLink
                    href={`${basePath}/dashboard`}
                    className="hover:text-[#285b63] transition-colors"
                  >
                    Mediyaz Admin
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="text-[#536c72]/50" />
                <BreadcrumbItem>
                  <BreadcrumbPage className="font-semibold text-[#162d34]">
                    {activeLinkLabel}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Global Search Trigger (Ctrl+K / ⌘K) */}
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="focus-ring hidden sm:flex min-h-[40px] items-center gap-2.5 px-3.5 py-2 rounded-xl border border-[#1d3840]/15 bg-[#faf7f0]/70 hover:bg-[#edf5f2] hover:border-[#285b63]/35 text-[#41595f] hover:text-[#162d34] text-xs transition-all cursor-pointer"
              title="Search donors, clinics, invoices… (Ctrl+K)"
            >
              <Search className="w-3.5 h-3.5 text-[#285b63]" aria-hidden="true" />
              <span className="font-medium">Quick Search…</span>
              <kbd className="inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono text-[#536c72] bg-white border border-[#1d3840]/15 rounded-md">
                Ctrl K
              </kbd>
            </button>

            {/* Mobile Search Button */}
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Open quick search"
              className="focus-ring sm:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#41595f] hover:text-[#162d34] hover:bg-[#edf5f2] transition-colors"
              title="Search (Ctrl+K)"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
            </button>

            {/* Notification Bell */}
            <NotificationBell
              initialNotifications={initialNotifications}
              initialUnreadCount={initialUnreadCount}
            />

            {/* User Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger
                className="focus:outline-none"
                render={
                  <button
                    type="button"
                    aria-label={
                      session?.user?.name
                        ? `${session.user.name}'s account menu`
                        : "User account menu"
                    }
                    className="focus-ring min-h-[44px] min-w-[44px] flex items-center justify-center p-0.5 rounded-full hover:ring-2 hover:ring-[#285b63]/30 transition-all cursor-pointer group"
                  >
                    {session?.user?.image ? (
                      <img
                        src={session.user.image}
                        alt={session.user.name || "Profile"}
                        className="w-9 h-9 rounded-full object-cover border border-[#1d3840]/15 group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-[#1d3840] text-[#e3c582] flex items-center justify-center font-editorial font-semibold text-sm group-hover:scale-105 transition-transform">
                        {session?.user?.name?.charAt(0).toUpperCase() || "M"}
                      </div>
                    )}
                  </button>
                }
              />
              <DropdownMenuContent
                side="bottom"
                align="end"
                className="w-64 rounded-2xl p-2 shadow-xl border-[#1d3840]/15 bg-white"
              >
                {/* Account Header */}
                <div className="p-3 rounded-xl bg-[#faf7f0] border border-[#1d3840]/10 mb-1.5 flex items-center gap-3">
                  {session?.user?.image ? (
                    <img
                      src={session.user.image}
                      alt={session.user.name || "Profile"}
                      className="w-10 h-10 rounded-full object-cover border border-[#1d3840]/15 shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-[#1d3840] text-[#e3c582] flex items-center justify-center font-editorial font-semibold text-sm shrink-0">
                      {session?.user?.name?.charAt(0).toUpperCase() || "M"}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-[#162d34] truncate">
                      {session?.user?.name || "Mediyaz Administrator"}
                    </p>
                    <p className="text-[11px] text-[#536c72] font-mono truncate mt-0.5">
                      {session?.user?.email || "admin@mediyazartbank.com"}
                    </p>
                    <div className="mt-1.5">
                      {userRole === "SUPER_ADMIN" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#edf5f2] text-[#1d3840] border border-[#285b63]/20">
                          <ShieldCheck className="w-3 h-3 text-[#285b63]" aria-hidden="true" />
                          <span>Super Admin</span>
                        </span>
                      ) : userRole === "ADMIN" ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#edf5f2] text-[#285b63] border border-[#285b63]/20">
                          Admin
                        </span>
                      ) : userRole === "MANAGER" ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#faf7f0] text-[#1d3840] border border-[#1d3840]/20">
                          Operations Manager
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#edf5f2] text-[#285b63] border border-[#285b63]/20">
                          {userRole === "DOCTOR" ? "Doctor" : "Clinical Staff"}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-0.5">
                  <DropdownMenuItem
                    onClick={() => router.push(`${basePath}/profile`)}
                    className="cursor-pointer min-h-[38px] text-xs rounded-xl flex items-center gap-2.5 px-2.5 py-2 font-medium hover:bg-[#edf5f2] text-[#162d34]"
                  >
                    <User2 className="w-4 h-4 text-[#536c72]" />
                    <span>My Profile</span>
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    onClick={() => router.push(`${basePath}/dashboard`)}
                    className="cursor-pointer min-h-[38px] text-xs rounded-xl flex items-center gap-2.5 px-2.5 py-2 font-medium hover:bg-[#edf5f2] text-[#162d34]"
                  >
                    <LayoutDashboard className="w-4 h-4 text-[#536c72]" />
                    <span>Executive Dashboard</span>
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    onClick={() => router.push(`${basePath}/reports`)}
                    className="cursor-pointer min-h-[38px] text-xs rounded-xl flex items-center gap-2.5 px-2.5 py-2 font-medium hover:bg-[#edf5f2] text-[#162d34]"
                  >
                    <Sliders className="w-4 h-4 text-[#536c72]" />
                    <span>System Analytics</span>
                  </DropdownMenuItem>
                </div>

                <DropdownMenuSeparator className="my-1.5" />

                <DropdownMenuItem
                  onClick={handleLogout}
                  className="cursor-pointer min-h-[38px] text-xs rounded-xl flex items-center gap-2.5 px-2.5 py-2 font-semibold text-[#c53b2c] hover:bg-[#c53b2c]/8 hover:text-[#a82f22] focus:bg-[#c53b2c]/8 focus:text-[#a82f22]"
                >
                  <LogOut className="w-4 h-4 text-[#c53b2c]" />
                  <span>Sign Out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page Content Viewport */}
        <div className="admin-workspace flex-1 p-4 sm:p-6 lg:p-7 w-full max-w-[1600px] mx-auto min-w-0">
          {children}
        </div>

        {/* Global Ctrl+K Search Dialog */}
        <GlobalSearchModal
          isOpen={isSearchOpen}
          onClose={() => setIsSearchOpen(false)}
        />

        {/* Global Custom Confirm Modal */}
        <CustomConfirmModal />
      </SidebarInset>
    </SidebarProvider>
  );
}
