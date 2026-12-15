// Purely fictional, illustrative sample dataset for public landing page previews.

export const formatInr = (amount: number): string =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

export const LANDING_MONTHLY_SPENDING = [
  { label: "Jan", amount: 340000 },
  { label: "Feb", amount: 520000 },
  { label: "Mar", amount: 465000 },
  { label: "Apr", amount: 690000 },
  { label: "May", amount: 580000 },
  { label: "Jun", amount: 485000 },
];

export const LANDING_SPENDING_BREAKDOWN = [
  { name: "Contract Installments", value: 1450000, color: "#6F1029" },
  { name: "Materials & Suppliers", value: 980000, color: "#B9A17D" },
  { name: "Service & Engineering", value: 390000, color: "#7B1530" },
  { name: "Site Expenses", value: 260000, color: "#292626" },
];

export const LANDING_RECENT_TRANSACTIONS = [
  {
    id: "tx-1",
    title: "Apex Civil Builders · Slab Stage",
    reference: "PAY-204 · Bank Transfer",
    date: "14 Jun",
    amount: 325000,
    status: "VERIFIED" as const,
  },
  {
    id: "tx-2",
    title: "Deccan Steel & Cement Co.",
    reference: "PAY-205 · UPI",
    date: "11 Jun",
    amount: 148000,
    status: "VERIFIED" as const,
  },
  {
    id: "tx-3",
    title: "Kaveri Electrical Systems",
    reference: "PAY-206 · Needs Verification",
    date: "08 Jun",
    amount: 72500,
    status: "PENDING" as const,
  },
];

export const LANDING_STAGE_TIMELINE = [
  {
    order: 1,
    name: "Site Clearing & Excavation",
    status: "COMPLETED" as const,
    dates: "18 Jan – 02 Feb",
    note: "Footing markings and soil leveling completed",
  },
  {
    order: 2,
    name: "Foundation & Plinth Beam",
    status: "COMPLETED" as const,
    dates: "04 Feb – 08 Mar",
    note: "Reinforced footings and damp-proof plinth poured",
  },
  {
    order: 3,
    name: "RCC Frame & Roof Slab",
    status: "COMPLETED" as const,
    dates: "10 Mar – 05 May",
    note: "Two-floor structural frame and curing signed off",
  },
  {
    order: 4,
    name: "Masonry & Plastering",
    status: "IN_PROGRESS" as const,
    dates: "Started 08 May",
    note: "AAC block partition walls & exterior plaster underway",
  },
  {
    order: 5,
    name: "Electrical & Plumbing Rough-In",
    status: "IN_PROGRESS" as const,
    dates: "Started 01 Jun",
    note: "Concealed conduits and CPVC pressure check active",
  },
  {
    order: 6,
    name: "Flooring, Joinery & Painting",
    status: "NOT_STARTED" as const,
    dates: "Upcoming",
    note: "Scheduled after plaster curing sign-off",
  },
];

export const LANDING_FAQ_ITEMS = [
  {
    question: "What is HomeBuild Tracker?",
    answer:
      "HomeBuild Tracker (Sanjeev's HomeTracker) is a full-stack residential construction and financial tracking workspace designed to organize construction stages, vendor records, contracts, material deliveries, expenses, payments, and supporting receipts in one unified platform.",
  },
  {
    question: "Who can use HomeBuild Tracker?",
    answer:
      "It is designed for homeowners and family contributors managing an independent home construction project who need clear financial visibility across multiple payers, contractors, and material suppliers.",
  },
  {
    question: "Can I track construction expenses?",
    answer:
      "Yes. You can record site expenses across structured categories (Transport, Water, Electricity, Tools, and Misc), filter by date ranges or amount bounds, associate expenses with construction stages, and attach supporting bills.",
  },
  {
    question: "Can I manage contractors and suppliers?",
    answer:
      "Yes. The Vendors directory organizes contractors, material suppliers, service providers, and consultants with status tracking, search, pagination, soft-archiving, and detail inspection.",
  },
  {
    question: "Can I track construction progress?",
    answer:
      "Yes. The Construction Stages module tracks ordered project milestones across Not Started, In Progress, On Hold, and Completed states, supports drag-and-drop or accessible button reordering, and displays overall progress on both the Construction page and Dashboard.",
  },
  {
    question: "Can I upload receipts and documents?",
    answer:
      "Yes. You can upload image or PDF bills (stored via Cloudinary and served securely through authenticated preview routes), preview PDFs inside the app, and link or unlink receipts directly to payments and expenses.",
  },
  {
    question: "Can I monitor payments and outstanding balances?",
    answer:
      "Yes. Payments can be linked to contracts or supplier agreements, marked as verified or pending verification, and reconciled automatically on Contract summaries, Supplier Agreement summaries, and Dashboard action panels.",
  },
  {
    question: "Is guest access available?",
    answer:
      "Yes. Visitors can click 'Explore as Guest' or 'Continue as Guest' to open an isolated, pre-populated demonstration workspace backed by a read-only authenticated guest session.",
  },
  {
    question: "Can guest users modify application data?",
    answer:
      "No. Guest sessions are strictly read-only. Backend route guards enforce HTTP 403 restrictions on all create, edit, delete, verify, upload, and configuration mutations, while keeping private owner records completely isolated.",
  },
  {
    question: "How do I access my account?",
    answer:
      "Authorized homeowners can sign in from the Login page using their email and password to manage their live house workspace via HTTP-only cookie sessions.",
  },
];
