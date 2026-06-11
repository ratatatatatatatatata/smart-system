import type { Role } from "@prisma/client";

export const ROLE_LABELS: Record<Role, string> = {
  SUPER_ADMIN: "Супер админ",
  BROKER_ADMIN: "Брокер админ",
  BRANCH_MANAGER: "Салбарын менежер",
  AGENT: "Агент",
  FINANCE: "Санхүү",
  INSURER_VIEWER: "Даатгалын компани",
};

export type NavItem = { href: string; label: string; icon: string; roles: Role[] };

const ALL: Role[] = ["SUPER_ADMIN", "BROKER_ADMIN", "BRANCH_MANAGER", "AGENT", "FINANCE", "INSURER_VIEWER"];
const STAFF: Role[] = ["SUPER_ADMIN", "BROKER_ADMIN", "BRANCH_MANAGER", "AGENT", "FINANCE"];
const ADMINS: Role[] = ["SUPER_ADMIN", "BROKER_ADMIN"];
const SALES: Role[] = ["SUPER_ADMIN", "BROKER_ADMIN", "BRANCH_MANAGER", "AGENT"];

export const NAV: { group: string; items: NavItem[] }[] = [
  {
    group: "Үндсэн",
    items: [
      { href: "/dashboard", label: "Хянах самбар", icon: "LayoutDashboard", roles: ALL },
      { href: "/contracts", label: "Гэрээ", icon: "FileText", roles: ALL },
      { href: "/contracts/new", label: "Шинэ гэрээ", icon: "FilePlus2", roles: SALES },
      { href: "/auto-insurance", label: "Жолоочийн даатгал", icon: "Car", roles: SALES },
      { href: "/gov-services", label: "Төрийн үйлчилгээ", icon: "Landmark", roles: SALES },
    ],
  },
  {
    group: "Бүртгэл",
    items: [
      { href: "/customers", label: "Харилцагч", icon: "Users", roles: STAFF },
      { href: "/vehicles", label: "Тээврийн хэрэгсэл", icon: "CarFront", roles: STAFF },
      { href: "/import", label: "Гэрээ импортлох", icon: "Upload", roles: ADMINS },
    ],
  },
  {
    group: "Санхүү",
    items: [
      { href: "/payments", label: "Төлбөр", icon: "CreditCard", roles: ["SUPER_ADMIN", "BROKER_ADMIN", "FINANCE", "BRANCH_MANAGER"] },
      { href: "/refunds", label: "Буцаалт", icon: "Undo2", roles: ["SUPER_ADMIN", "BROKER_ADMIN", "FINANCE", "BRANCH_MANAGER", "AGENT"] },
      { href: "/claims", label: "Нөхөн төлбөр", icon: "ShieldCheck", roles: STAFF },
      { href: "/reports", label: "Тайлан", icon: "BarChart3", roles: ["SUPER_ADMIN", "BROKER_ADMIN", "FINANCE", "BRANCH_MANAGER", "INSURER_VIEWER"] },
    ],
  },
  {
    group: "Удирдлага",
    items: [
      { href: "/companies", label: "Даатгалын компани", icon: "Building2", roles: ADMINS },
      { href: "/products", label: "Бүтээгдэхүүн, үнэ", icon: "Package", roles: ADMINS },
      { href: "/fees", label: "Шимтгэл, хураамж", icon: "Percent", roles: ["SUPER_ADMIN", "BROKER_ADMIN", "FINANCE"] },
      { href: "/branches", label: "Салбар", icon: "GitBranch", roles: ADMINS },
      { href: "/users", label: "Хэрэглэгч", icon: "UserCog", roles: ADMINS },
      { href: "/settings", label: "Тохиргоо", icon: "Settings", roles: ADMINS },
      { href: "/audit", label: "Аудит лог", icon: "ScrollText", roles: ["SUPER_ADMIN"] },
    ],
  },
];

export function navForRole(role: Role) {
  return NAV.map((g) => ({ ...g, items: g.items.filter((i) => i.roles.includes(role)) })).filter(
    (g) => g.items.length > 0
  );
}

export function can(role: Role, action: string): boolean {
  const map: Record<string, Role[]> = {
    "contract.create": SALES,
    "contract.edit": SALES,
    "contract.cancel": ["SUPER_ADMIN", "BROKER_ADMIN", "BRANCH_MANAGER"],
    "contract.delete": ["SUPER_ADMIN"],
    "payment.markPaid": ["SUPER_ADMIN", "BROKER_ADMIN", "FINANCE", "AGENT", "BRANCH_MANAGER"],
    "refund.request": STAFF,
    "refund.approve": ["SUPER_ADMIN", "BROKER_ADMIN", "FINANCE"],
    "claim.manage": STAFF,
    "admin.manage": ADMINS,
    "audit.view": ["SUPER_ADMIN"],
  };
  return (map[action] ?? []).includes(role);
}
