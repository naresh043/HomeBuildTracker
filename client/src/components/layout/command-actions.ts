import {
  BarChart3,
  Building2,
  CreditCard,
  FileSignature,
  FileBarChart2,
  FileText,
  Handshake,
  Home,
  Package,
  Plus,
  ReceiptText,
  Settings,
  Truck,
  UsersRound,
  Wallet,
} from "lucide-react";

export interface CommandItem {
  id: string;
  label: string;
  description: string;
  path: string;
  group: "Quick actions" | "Navigate";
  icon: typeof Home;
  keywords?: string;
}

export const NAV_COMMANDS: CommandItem[] = [
  { id: "nav-dashboard", label: "Dashboard", description: "Overview & KPIs", path: "/dashboard", group: "Navigate", icon: Home, keywords: "home summary" },
  { id: "nav-budgets", label: "Budgets", description: "Stage-wise limits & variance tracking", path: "/budgets", group: "Navigate", icon: Wallet, keywords: "planned allocation limit overrun" },
  { id: "nav-reports", label: "Reports & Exports", description: "Statements, audits, CSV & printable PDF", path: "/reports", group: "Navigate", icon: FileBarChart2, keywords: "export csv pdf print audit ledger summary" },
  { id: "nav-payments", label: "Payments", description: "Contractor, supplier & service payments", path: "/payments", group: "Navigate", icon: CreditCard, keywords: "money upi bank cash" },
  { id: "nav-expenses", label: "Expenses", description: "Transport, water, power & misc", path: "/expenses", group: "Navigate", icon: ReceiptText, keywords: "costs bills" },
  { id: "nav-receipts", label: "Receipts", description: "Uploaded bills & invoices", path: "/receipts", group: "Navigate", icon: FileText, keywords: "pdf image attachments" },
  { id: "nav-construction", label: "Construction Stages", description: "Track stage progress & order", path: "/construction", group: "Navigate", icon: BarChart3, keywords: "milestones timeline" },
  { id: "nav-house", label: "House", description: "Configuration, floors & budget range", path: "/house", group: "Navigate", icon: Building2, keywords: "rooms budget setup" },
  { id: "nav-materials", label: "Materials", description: "Catalog of building materials", path: "/materials", group: "Navigate", icon: Package, keywords: "cement steel sand" },
  { id: "nav-material-receipts", label: "Material Receipts", description: "Site delivery logs", path: "/material-receipts", group: "Navigate", icon: Truck, keywords: "deliveries quantity" },
  { id: "nav-vendors", label: "Vendors", description: "Contractors, suppliers & services", path: "/vendors", group: "Navigate", icon: UsersRound, keywords: "contacts phone email" },
  { id: "nav-contracts", label: "Contracts", description: "Contractor scope & balances", path: "/contracts", group: "Navigate", icon: FileSignature, keywords: "labor turnkey rate" },
  { id: "nav-agreements", label: "Supplier Agreements", description: "Material advances & commitments", path: "/supplier-agreements", group: "Navigate", icon: Handshake, keywords: "advance ledger" },
  { id: "nav-settings", label: "Settings", description: "Account, preferences & PWA status", path: "/settings", group: "Navigate", icon: Settings, keywords: "logout theme pwa" },
];

export const QUICK_ADD_ACTIONS: CommandItem[] = [
  { id: "add-payment", label: "Record payment", description: "Log a new payment", path: "/payments?action=new", group: "Quick actions", icon: Plus, keywords: "new create pay" },
  { id: "add-expense", label: "Add expense", description: "Record a site expense", path: "/expenses?action=new", group: "Quick actions", icon: Plus, keywords: "new create cost" },
  { id: "add-material-receipt", label: "Log material delivery", description: "Add a material receipt", path: "/material-receipts?action=new", group: "Quick actions", icon: Plus, keywords: "new create delivery" },
  { id: "add-receipt", label: "Upload receipt", description: "Attach a bill or invoice PDF/image", path: "/receipts?action=new", group: "Quick actions", icon: Plus, keywords: "new file pdf image" },
  { id: "add-vendor", label: "Add vendor", description: "Add contractor or supplier", path: "/vendors?action=new", group: "Quick actions", icon: Plus, keywords: "new create contact" },
  { id: "add-material", label: "Add material", description: "Add item to catalog", path: "/materials?action=new", group: "Quick actions", icon: Plus, keywords: "new create item" },
  { id: "add-contract", label: "Add contract", description: "Create contractor agreement", path: "/contracts?action=new", group: "Quick actions", icon: Plus, keywords: "new create" },
  { id: "add-agreement", label: "New supplier agreement", description: "Track supplier advance terms", path: "/supplier-agreements?action=new", group: "Quick actions", icon: Plus, keywords: "new create" },
  { id: "add-stage", label: "Add construction stage", description: "Insert a build milestone", path: "/construction?action=new", group: "Quick actions", icon: Plus, keywords: "new create milestone" },
  { id: "add-budget", label: "Set stage budget", description: "Plan spending limit for a stage", path: "/budgets?action=new", group: "Quick actions", icon: Plus, keywords: "new create allocation limit" },
];
