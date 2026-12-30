import type { Request, Response } from "express";
import { Types } from "mongoose";
import {
  BUDGET_STATUS,
  type BudgetStatus,
} from "../constants/budget";
import {
  computeBudgetHealth,
  computeBudgetStatus,
  computeUtilizationPercent,
} from "../services/budget.service";
import {
  computeContributorShares,
  formatReportExportCsv,
  type ReportSummaryResult,
} from "../services/report.service";
import {
  REPORT_EXPORT_TYPES,
  type ReportExportType,
} from "../validators/report.schema";
import { ApiError } from "../utils/ApiError";
import { successResponse } from "../utils/response";

export type GuestDomain =
  | "dashboard"
  | "house"
  | "stages"
  | "vendors"
  | "materials"
  | "material-receipts"
  | "payments"
  | "expenses"
  | "receipts"
  | "contracts"
  | "supplier-agreements"
  | "budgets"
  | "reports";

// Deterministic fictional ObjectId-shaped strings isolated from private family data
export const DEMO_IDS = {
  house: "69d0e0000000000000000001",
  payers: {
    primary: "69d0e0000000000000000011",
    secondary: "69d0e0000000000000000012",
  },
  stages: {
    excavation: "69d0e0000000000000000101",
    foundation: "69d0e0000000000000000102",
    structure: "69d0e0000000000000000103",
    masonry: "69d0e0000000000000000104",
    mep: "69d0e0000000000000000105",
    finishing: "69d0e0000000000000000106",
    handover: "69d0e0000000000000000107",
  },
  vendors: {
    apexBuilders: "69d0e0000000000000000201",
    deccanSteel: "69d0e0000000000000000202",
    metroAggregates: "69d0e0000000000000000203",
    kaveriElectricals: "69d0e0000000000000000204",
    vastuStudio: "69d0e0000000000000000205",
  },
  materials: {
    cement: "69d0e0000000000000000301",
    rebar: "69d0e0000000000000000302",
    sand: "69d0e0000000000000000303",
    blocks: "69d0e0000000000000000304",
    cpvc: "69d0e0000000000000000305",
    paint: "69d0e0000000000000000306",
  },
  contracts: {
    turnkeyShell: "69d0e0000000000000000401",
    masonryLabor: "69d0e0000000000000000402",
  },
  agreements: {
    deccan: "69d0e0000000000000000501",
    metro: "69d0e0000000000000000502",
  },
  receipts: {
    upiImage: "69d0e0000000000000000601",
    paperBill: "69d0e0000000000000000602",
    pdfInvoice: "69d0e0000000000000000603",
  },
  payments: {
    p1: "69d0e0000000000000000701",
    p2: "69d0e0000000000000000702",
    p3: "69d0e0000000000000000703",
    p4: "69d0e0000000000000000704",
    p5: "69d0e0000000000000000705",
    p6: "69d0e0000000000000000706",
  },
  materialReceipts: {
    mr1: "69d0e0000000000000000801",
    mr2: "69d0e0000000000000000802",
    mr3: "69d0e0000000000000000803",
    mr4: "69d0e0000000000000000804",
  },
  expenses: {
    e1: "69d0e0000000000000000901",
    e2: "69d0e0000000000000000902",
    e3: "69d0e0000000000000000903",
    e4: "69d0e0000000000000000904",
  },
  budgets: {
    b1: "69d0e0000000000000001001",
    b2: "69d0e0000000000000001002",
    b3: "69d0e0000000000000001003",
    b4: "69d0e0000000000000001004",
  },
} as const;

const makeSvgDataUrl = (title: string, amountLabel: string, ref: string): string => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320" viewBox="0 0 480 320">
    <rect width="480" height="320" fill="#F5EEEE"/>
    <rect x="24" y="24" width="432" height="272" rx="16" fill="#FFFFFF" stroke="#E9DEDE" stroke-width="2"/>
    <rect x="24" y="24" width="432" height="56" rx="16" fill="#6F1029"/>
    <text x="48" y="58" font-family="Inter, Arial, sans-serif" font-size="16" font-weight="700" fill="#FFFFFF">SAMPLE DEMO RECEIPT</text>
    <text x="48" y="114" font-family="Inter, Arial, sans-serif" font-size="18" font-weight="700" fill="#292626">${title}</text>
    <text x="48" y="144" font-family="Inter, Arial, sans-serif" font-size="13" fill="#766B6B">Reference: ${ref}</text>
    <rect x="48" y="170" width="384" height="64" rx="12" fill="#F3EBDD"/>
    <text x="64" y="196" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="600" fill="#5C492B">DEMONSTRATION AMOUNT</text>
    <text x="64" y="220" font-family="Inter, Arial, sans-serif" font-size="22" font-weight="700" fill="#6F1029">${amountLabel}</text>
    <text x="48" y="270" font-family="Inter, Arial, sans-serif" font-size="11" fill="#766B6B">Lotus Courtyard Residence (Read-Only Guest Demo)</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

const createSamplePdfBuffer = (): Buffer => {
  const lines = [
    "Lotus Courtyard Residence - Sample Demo Invoice PDF",
    "Receipt Ref: DEMO-INV-003",
    "Vendor: Deccan Steel & Cement Co. (Sample)",
    "Amount: INR 4,20,000.00",
    "Read-Only Guest Demonstration Document",
  ];
  const textCommands = lines
    .map((line, index) => `BT /F1 ${index === 0 ? 14 : 11} Tf 50 ${740 - index * 24} Td (${line}) Tj ET`)
    .join("\n");
  const contentStream = `${textCommands}\n`;
  const objects = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n",
    `4 0 obj << /Length ${Buffer.byteLength(contentStream, "utf8")} >> stream\n${contentStream}endstream endobj\n`,
    "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n",
  ];
  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += obj;
  }
  const xrefPos = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;
  return Buffer.from(pdf, "utf8");
};

const DEMO_USERS = [
  { id: DEMO_IDS.payers.primary, name: "Demo Homeowner", email: "owner.demo@example.com" },
  { id: DEMO_IDS.payers.secondary, name: "Demo Co-Payer", email: "copayer.demo@example.com" },
];

const DEMO_HOUSE = {
  _id: DEMO_IDS.house,
  singletonKey: "DEMO_HOUSE_CONFIGURATION",
  name: "Lotus Courtyard Residence (Demo)",
  location: "Indiranagar, Bengaluru",
  startDate: "2026-01-15T00:00:00.000Z",
  status: "IN_PROGRESS",
  floors: [
    {
      _id: "69d0e0000000000000000051",
      name: "Ground Floor",
      rooms: [
        { _id: "69d0e0000000000000000061", name: "Living Courtyard" },
        { _id: "69d0e0000000000000000062", name: "Kitchen & Utility" },
        { _id: "69d0e0000000000000000063", name: "Guest Bedroom" },
      ],
    },
    {
      _id: "69d0e0000000000000000052",
      name: "First Floor",
      rooms: [
        { _id: "69d0e0000000000000000064", name: "Primary Suite" },
        { _id: "69d0e0000000000000000065", name: "Study Lounge" },
        { _id: "69d0e0000000000000000066", name: "Terrace Deck" },
      ],
    },
  ],
  budgetMin: 750_000_000, // paise -> ₹75,00,000
  budgetMax: 950_000_000, // paise -> ₹95,00,000
  workingBudget: 850_000_000, // paise -> ₹85,00,000
  currentStageId: DEMO_IDS.stages.masonry,
  createdAt: "2026-01-15T08:00:00.000Z",
  updatedAt: "2026-06-10T10:30:00.000Z",
};

const DEMO_STAGES: Array<{
  _id: string;
  name: string;
  description?: string;
  status: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED" | "ON_HOLD";
  order: number;
  startDate?: string;
  completionDate?: string;
  notes?: string;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}> = [
  {
    _id: DEMO_IDS.stages.excavation,
    name: "Site Clearing & Excavation",
    description: "Plot marking, soil testing, and footing pit excavation.",
    status: "COMPLETED" as const,
    order: 1,
    startDate: "2026-01-18T00:00:00.000Z",
    completionDate: "2026-02-02T00:00:00.000Z",
    notes: "Completed ahead of schedule.",
    isDeleted: false,
    createdAt: "2026-01-15T09:00:00.000Z",
    updatedAt: "2026-02-02T17:00:00.000Z",
  },
  {
    _id: DEMO_IDS.stages.foundation,
    name: "Foundation & Plinth Beam",
    description: "PCC bed, column footings, plinth beam shuttering and concreting.",
    status: "COMPLETED" as const,
    order: 2,
    startDate: "2026-02-04T00:00:00.000Z",
    completionDate: "2026-03-08T00:00:00.000Z",
    notes: "Anti-termite treatment completed before backfill.",
    isDeleted: false,
    createdAt: "2026-01-15T09:05:00.000Z",
    updatedAt: "2026-03-08T18:00:00.000Z",
  },
  {
    _id: DEMO_IDS.stages.structure,
    name: "RCC Frame & Slab Casting",
    description: "Ground and first floor columns, beams, and roof slabs.",
    status: "COMPLETED" as const,
    order: 3,
    startDate: "2026-03-10T00:00:00.000Z",
    completionDate: "2026-05-05T00:00:00.000Z",
    notes: "Curing completed for 14 days on both slabs.",
    isDeleted: false,
    createdAt: "2026-01-15T09:10:00.000Z",
    updatedAt: "2026-05-05T16:30:00.000Z",
  },
  {
    _id: DEMO_IDS.stages.masonry,
    name: "Masonry & Plastering",
    description: "AAC block partition walls and internal/external cement plastering.",
    status: "IN_PROGRESS" as const,
    order: 4,
    startDate: "2026-05-08T00:00:00.000Z",
    notes: "First-floor parapet brickwork underway.",
    isDeleted: false,
    createdAt: "2026-01-15T09:15:00.000Z",
    updatedAt: "2026-06-10T10:30:00.000Z",
  },
  {
    _id: DEMO_IDS.stages.mep,
    name: "Electrical & Plumbing Rough-In",
    description: "Wall chasing, PVC conduits, and CPVC water supply lines.",
    status: "IN_PROGRESS" as const,
    order: 5,
    startDate: "2026-06-01T00:00:00.000Z",
    notes: "Ground floor conduit layout inspected.",
    isDeleted: false,
    createdAt: "2026-01-15T09:20:00.000Z",
    updatedAt: "2026-06-11T11:00:00.000Z",
  },
  {
    _id: DEMO_IDS.stages.finishing,
    name: "Flooring, Doors & Painting",
    description: "Tile laying, joinery installation, primer, and exterior finish.",
    status: "NOT_STARTED" as const,
    order: 6,
    isDeleted: false,
    createdAt: "2026-01-15T09:25:00.000Z",
    updatedAt: "2026-01-15T09:25:00.000Z",
  },
  {
    _id: DEMO_IDS.stages.handover,
    name: "Final Testing & Handover",
    description: "Deep cleaning, electrical load test, and punch-list closure.",
    status: "NOT_STARTED" as const,
    order: 7,
    isDeleted: false,
    createdAt: "2026-01-15T09:30:00.000Z",
    updatedAt: "2026-01-15T09:30:00.000Z",
  },
];

const DEMO_VENDORS = [
  {
    _id: DEMO_IDS.vendors.apexBuilders,
    name: "Apex Structural Builders",
    normalizedName: "apex structural builders",
    type: "CONTRACTOR" as const,
    status: "ACTIVE" as const,
    phone: "+91 98450 11223",
    email: "contracts@apexbuilders.demo",
    address: "100 Feet Road, Indiranagar, Bengaluru",
    notes: "Primary civil structure contractor.",
    isDeleted: false,
    createdAt: "2026-01-16T10:00:00.000Z",
    updatedAt: "2026-05-05T14:00:00.000Z",
  },
  {
    _id: DEMO_IDS.vendors.deccanSteel,
    name: "Deccan Steel & Cement Co.",
    normalizedName: "deccan steel & cement co.",
    type: "MATERIAL_SUPPLIER" as const,
    status: "ACTIVE" as const,
    phone: "+91 98860 33445",
    email: "supply@deccansteel.demo",
    address: "Peenya Industrial Estate, Bengaluru",
    notes: "Bulk rebar and OPC cement dealer.",
    isDeleted: false,
    createdAt: "2026-01-20T11:00:00.000Z",
    updatedAt: "2026-05-12T12:00:00.000Z",
  },
  {
    _id: DEMO_IDS.vendors.metroAggregates,
    name: "Metro Bricks & Aggregates",
    normalizedName: "metro bricks & aggregates",
    type: "MATERIAL_SUPPLIER" as const,
    status: "ACTIVE" as const,
    phone: "+91 99001 55667",
    email: "orders@metroaggregates.demo",
    address: "Sarjapur Outer Ring, Bengaluru",
    notes: "AAC blocks, M-sand, and 20mm jelly.",
    isDeleted: false,
    createdAt: "2026-01-22T09:30:00.000Z",
    updatedAt: "2026-06-05T15:00:00.000Z",
  },
  {
    _id: DEMO_IDS.vendors.kaveriElectricals,
    name: "Kaveri Electrical Systems",
    normalizedName: "kaveri electrical systems",
    type: "SERVICE_PROVIDER" as const,
    status: "ACTIVE" as const,
    phone: "+91 97400 77889",
    email: "service@kaverielectricals.demo",
    address: "Koramangala 4th Block, Bengaluru",
    notes: "Concealed wiring and DB panel installation.",
    isDeleted: false,
    createdAt: "2026-04-10T10:00:00.000Z",
    updatedAt: "2026-06-02T11:00:00.000Z",
  },
  {
    _id: DEMO_IDS.vendors.vastuStudio,
    name: "Vastu Architectural Studio",
    normalizedName: "vastu architectural studio",
    type: "OTHER" as const,
    status: "ACTIVE" as const,
    phone: "+91 98451 99001",
    email: "studio@vastudesign.demo",
    address: "Jayanagar 3rd Block, Bengaluru",
    notes: "Structural drawings and site supervision.",
    isDeleted: false,
    createdAt: "2026-01-10T09:00:00.000Z",
    updatedAt: "2026-03-15T16:00:00.000Z",
  },
];

const DEMO_MATERIALS = [
  {
    _id: DEMO_IDS.materials.cement,
    name: "OPC 53 Grade Cement",
    normalizedName: "opc 53 grade cement",
    category: "Building Materials",
    defaultUnit: "BAG" as const,
    isDeleted: false,
    createdAt: "2026-01-18T10:00:00.000Z",
    updatedAt: "2026-01-18T10:00:00.000Z",
  },
  {
    _id: DEMO_IDS.materials.rebar,
    name: "Fe-550D TMT Rebar 12mm",
    normalizedName: "fe-550d tmt rebar 12mm",
    category: "Steel",
    defaultUnit: "TON" as const,
    isDeleted: false,
    createdAt: "2026-01-18T10:05:00.000Z",
    updatedAt: "2026-01-18T10:05:00.000Z",
  },
  {
    _id: DEMO_IDS.materials.sand,
    name: "Manufactured Plastering Sand",
    normalizedName: "manufactured plastering sand",
    category: "Building Materials",
    defaultUnit: "TRACTOR_LOAD" as const,
    isDeleted: false,
    createdAt: "2026-01-18T10:10:00.000Z",
    updatedAt: "2026-01-18T10:10:00.000Z",
  },
  {
    _id: DEMO_IDS.materials.blocks,
    name: "AAC Lightweight Blocks 6-inch",
    normalizedName: "aac lightweight blocks 6-inch",
    category: "Construction Material",
    defaultUnit: "PIECE" as const,
    isDeleted: false,
    createdAt: "2026-01-18T10:15:00.000Z",
    updatedAt: "2026-01-18T10:15:00.000Z",
  },
  {
    _id: DEMO_IDS.materials.cpvc,
    name: "CPVC Plumbing Pipes & Elbows",
    normalizedName: "cpvc plumbing pipes & elbows",
    category: "Plumbing",
    defaultUnit: "BOX" as const,
    isDeleted: false,
    createdAt: "2026-05-01T10:00:00.000Z",
    updatedAt: "2026-05-01T10:00:00.000Z",
  },
  {
    _id: DEMO_IDS.materials.paint,
    name: "Exterior Acrylic Primer",
    normalizedName: "exterior acrylic primer",
    category: "Paint",
    defaultUnit: "LITER" as const,
    isDeleted: false,
    createdAt: "2026-05-15T10:00:00.000Z",
    updatedAt: "2026-05-15T10:00:00.000Z",
  },
];

const DEMO_CONTRACTS = [
  {
    id: DEMO_IDS.contracts.turnkeyShell,
    vendorId: DEMO_IDS.vendors.apexBuilders,
    contractType: "TURNKEY" as const,
    rate: 1650,
    rateUnit: "SQFT" as const,
    measurement: 2800,
    estimatedAmount: 4_620_000,
    advanceAmount: 450_000,
    scopeIncluded: [
      "Excavation and PCC footing bed",
      "RCC columns, beams, and two roof slabs",
      "AAC brickwork and double-coat external plaster",
    ],
    scopeExcluded: [
      "Modular kitchen joinery",
      "Electrical fixtures and decorative lighting",
    ],
    startDate: "2026-01-20T00:00:00.000Z",
    status: "ACTIVE" as const,
    notes: "Milestone payments linked to stage sign-off.",
    createdBy: DEMO_IDS.payers.primary,
    isDeleted: false,
    createdAt: "2026-01-18T12:00:00.000Z",
    updatedAt: "2026-05-10T10:00:00.000Z",
  },
  {
    id: DEMO_IDS.contracts.masonryLabor,
    vendorId: DEMO_IDS.vendors.kaveriElectricals,
    contractType: "LABOR" as const,
    rate: 285_000,
    rateUnit: "LUMP_SUM" as const,
    measurement: null,
    estimatedAmount: 285_000,
    advanceAmount: 50_000,
    scopeIncluded: [
      "Wall chasing and PVC conduit installation",
      "Main DB box earthing and circuit wiring",
    ],
    scopeExcluded: ["Copper wires and modular switch plates"],
    startDate: "2026-05-20T00:00:00.000Z",
    status: "ACTIVE" as const,
    notes: "Includes testing before plaster touch-up.",
    createdBy: DEMO_IDS.payers.primary,
    isDeleted: false,
    createdAt: "2026-05-18T11:00:00.000Z",
    updatedAt: "2026-06-01T09:00:00.000Z",
  },
];

const DEMO_AGREEMENTS = [
  {
    id: DEMO_IDS.agreements.deccan,
    vendorId: DEMO_IDS.vendors.deccanSteel,
    materialIds: [DEMO_IDS.materials.cement, DEMO_IDS.materials.rebar],
    advanceAmount: 500_000,
    startDate: "2026-02-01T00:00:00.000Z",
    status: "ACTIVE" as const,
    notes: "Locked cement price per 50kg bag for slab and masonry phases.",
    createdBy: DEMO_IDS.payers.primary,
    isDeleted: false,
    createdAt: "2026-01-30T10:00:00.000Z",
    updatedAt: "2026-05-25T15:00:00.000Z",
  },
  {
    id: DEMO_IDS.agreements.metro,
    vendorId: DEMO_IDS.vendors.metroAggregates,
    materialIds: [DEMO_IDS.materials.sand, DEMO_IDS.materials.blocks],
    advanceAmount: 200_000,
    startDate: "2026-04-15T00:00:00.000Z",
    status: "ACTIVE" as const,
    notes: "Weekly AAC block pallets and plaster sand loads.",
    createdBy: DEMO_IDS.payers.primary,
    isDeleted: false,
    createdAt: "2026-04-14T10:00:00.000Z",
    updatedAt: "2026-06-08T16:00:00.000Z",
  },
];

const DEMO_RECEIPTS = [
  {
    _id: DEMO_IDS.receipts.upiImage,
    fileUrl: makeSvgDataUrl("Apex Builders UPI Transfer", "₹4,50,000.00", "PAY-DEMO-001"),
    fileType: "IMAGE" as const,
    sourceType: "WHATSAPP_IMAGE" as const,
    originalFileName: "apex-advance-upi.svg",
    mimeType: "image/svg+xml",
    sizeBytes: 148200,
    uploadedBy: DEMO_IDS.payers.primary,
    isDeleted: false,
    createdAt: "2026-02-10T11:30:00.000Z",
    updatedAt: "2026-02-10T11:30:00.000Z",
    linkedTransaction: {
      type: "payment" as const,
      id: DEMO_IDS.payments.p1,
      label: "PAY-DEMO-001",
    },
  },
  {
    _id: DEMO_IDS.receipts.paperBill,
    fileUrl: makeSvgDataUrl("Site Diesel & Bobcat Transport", "₹18,500.00", "EXP-TRANSPORT"),
    fileType: "IMAGE" as const,
    sourceType: "PAPER_BILL" as const,
    originalFileName: "transport-voucher-demo.svg",
    mimeType: "image/svg+xml",
    sizeBytes: 94100,
    uploadedBy: DEMO_IDS.payers.secondary,
    isDeleted: false,
    createdAt: "2026-04-18T15:10:00.000Z",
    updatedAt: "2026-04-18T15:10:00.000Z",
    linkedTransaction: {
      type: "expense" as const,
      id: DEMO_IDS.expenses.e1,
      label: "TRANSPORT",
    },
  },
  {
    _id: DEMO_IDS.receipts.pdfInvoice,
    fileUrl: "/api/receipts/69d0e0000000000000000603/preview",
    fileType: "PDF" as const,
    sourceType: "DIGITAL_INVOICE" as const,
    originalFileName: "deccan-steel-invoice-demo.pdf",
    mimeType: "application/pdf",
    sizeBytes: 245000,
    uploadedBy: DEMO_IDS.payers.primary,
    isDeleted: false,
    createdAt: "2026-03-14T09:45:00.000Z",
    updatedAt: "2026-03-14T09:45:00.000Z",
    linkedTransaction: {
      type: "payment" as const,
      id: DEMO_IDS.payments.p3,
      label: "PAY-DEMO-003",
    },
  },
];

const DEMO_PAYMENTS = [
  {
    id: DEMO_IDS.payments.p1,
    paymentNo: "PAY-DEMO-001",
    date: "2026-02-10T00:00:00.000Z",
    amount: 450_000,
    paidByUserId: DEMO_IDS.payers.primary,
    paidToVendorId: DEMO_IDS.vendors.apexBuilders,
    paymentType: "CONTRACT_PAYMENT" as const,
    method: "BANK" as const,
    upiApp: null,
    transactionReference: "NEFT-DEMO-88421",
    relatedContractId: DEMO_IDS.contracts.turnkeyShell,
    relatedSupplierAgreementId: null,
    stageId: DEMO_IDS.stages.foundation,
    receiptId: DEMO_IDS.receipts.upiImage,
    notes: "Initial mobilization & foundation milestone disbursement.",
    verificationStatus: "VERIFIED" as const,
    createdBy: DEMO_IDS.payers.primary,
    isDeleted: false,
    createdAt: "2026-02-10T11:20:00.000Z",
    updatedAt: "2026-02-11T09:00:00.000Z",
  },
  {
    id: DEMO_IDS.payments.p2,
    paymentNo: "PAY-DEMO-002",
    date: "2026-02-22T00:00:00.000Z",
    amount: 500_000,
    paidByUserId: DEMO_IDS.payers.primary,
    paidToVendorId: DEMO_IDS.vendors.deccanSteel,
    paymentType: "ADVANCE" as const,
    method: "BANK" as const,
    upiApp: null,
    transactionReference: "RTGS-DEMO-11294",
    relatedContractId: null,
    relatedSupplierAgreementId: DEMO_IDS.agreements.deccan,
    stageId: DEMO_IDS.stages.foundation,
    receiptId: null,
    notes: "Advance deposit under steel & cement supply agreement.",
    verificationStatus: "VERIFIED" as const,
    createdBy: DEMO_IDS.payers.primary,
    isDeleted: false,
    createdAt: "2026-02-22T14:00:00.000Z",
    updatedAt: "2026-02-23T10:15:00.000Z",
  },
  {
    id: DEMO_IDS.payments.p3,
    paymentNo: "PAY-DEMO-003",
    date: "2026-03-14T00:00:00.000Z",
    amount: 420_000,
    paidByUserId: DEMO_IDS.payers.secondary,
    paidToVendorId: DEMO_IDS.vendors.deccanSteel,
    paymentType: "MATERIAL_PAYMENT" as const,
    method: "UPI" as const,
    upiApp: "GOOGLE_PAY" as const,
    transactionReference: "UPI-DEMO-552104",
    relatedContractId: null,
    relatedSupplierAgreementId: DEMO_IDS.agreements.deccan,
    stageId: DEMO_IDS.stages.structure,
    receiptId: DEMO_IDS.receipts.pdfInvoice,
    notes: "Additional batch of 12mm rebar & OPC cement for roof slab.",
    verificationStatus: "VERIFIED" as const,
    createdBy: DEMO_IDS.payers.secondary,
    isDeleted: false,
    createdAt: "2026-03-14T09:40:00.000Z",
    updatedAt: "2026-03-15T12:00:00.000Z",
  },
  {
    id: DEMO_IDS.payments.p4,
    paymentNo: "PAY-DEMO-004",
    date: "2026-04-28T00:00:00.000Z",
    amount: 1_250_000,
    paidByUserId: DEMO_IDS.payers.primary,
    paidToVendorId: DEMO_IDS.vendors.apexBuilders,
    paymentType: "CONTRACT_PAYMENT" as const,
    method: "BANK" as const,
    upiApp: null,
    transactionReference: "RTGS-DEMO-77412",
    relatedContractId: DEMO_IDS.contracts.turnkeyShell,
    relatedSupplierAgreementId: null,
    stageId: DEMO_IDS.stages.structure,
    receiptId: null,
    notes: "Ground and first-floor slab pouring completion stage tranche.",
    verificationStatus: "VERIFIED" as const,
    createdBy: DEMO_IDS.payers.primary,
    isDeleted: false,
    createdAt: "2026-04-28T16:00:00.000Z",
    updatedAt: "2026-04-29T11:30:00.000Z",
  },
  {
    id: DEMO_IDS.payments.p5,
    paymentNo: "PAY-DEMO-005",
    date: "2026-05-24T00:00:00.000Z",
    amount: 120_000,
    paidByUserId: DEMO_IDS.payers.secondary,
    paidToVendorId: DEMO_IDS.vendors.metroAggregates,
    paymentType: "ADVANCE" as const,
    method: "UPI" as const,
    upiApp: "PHONEPE" as const,
    transactionReference: "UPI-DEMO-984120",
    relatedContractId: null,
    relatedSupplierAgreementId: DEMO_IDS.agreements.metro,
    stageId: DEMO_IDS.stages.masonry,
    receiptId: null,
    notes: "Advance against AAC blocks & plastering sand loads.",
    verificationStatus: "NEEDS_VERIFICATION" as const,
    createdBy: DEMO_IDS.payers.secondary,
    isDeleted: false,
    createdAt: "2026-05-24T13:10:00.000Z",
    updatedAt: "2026-05-24T13:10:00.000Z",
  },
  {
    id: DEMO_IDS.payments.p6,
    paymentNo: "PAY-DEMO-006",
    date: "2026-06-05T00:00:00.000Z",
    amount: 75_000,
    paidByUserId: DEMO_IDS.payers.primary,
    paidToVendorId: DEMO_IDS.vendors.vastuStudio,
    paymentType: "SERVICE_PAYMENT" as const,
    method: "BANK" as const,
    upiApp: null,
    transactionReference: "IMPS-DEMO-30411",
    relatedContractId: null,
    relatedSupplierAgreementId: null,
    stageId: DEMO_IDS.stages.mep,
    receiptId: null,
    notes: "MEP working drawing revision & lighting layout consultation.",
    verificationStatus: "NEEDS_VERIFICATION" as const,
    createdBy: DEMO_IDS.payers.primary,
    isDeleted: false,
    createdAt: "2026-06-05T15:25:00.000Z",
    updatedAt: "2026-06-05T15:25:00.000Z",
  },
];

const DEMO_MATERIAL_RECEIPTS = [
  {
    id: DEMO_IDS.materialReceipts.mr1,
    receiptNo: "MR-DEMO-001",
    vendorId: DEMO_IDS.vendors.deccanSteel,
    materialId: DEMO_IDS.materials.rebar,
    stageId: DEMO_IDS.stages.structure,
    agreementId: DEMO_IDS.agreements.deccan,
    receiptId: null,
    date: "2026-03-12T00:00:00.000Z",
    quantity: 6,
    unit: "TON" as const,
    unitPrice: 68_000,
    totalAmount: 408_000,
    notes: "Weighbridge slip verified on delivery.",
    verificationStatus: "VERIFIED" as const,
    createdBy: DEMO_IDS.payers.primary,
    isDeleted: false,
    createdAt: "2026-03-12T11:00:00.000Z",
    updatedAt: "2026-03-12T16:00:00.000Z",
  },
  {
    id: DEMO_IDS.materialReceipts.mr2,
    receiptNo: "MR-DEMO-002",
    vendorId: DEMO_IDS.vendors.deccanSteel,
    materialId: DEMO_IDS.materials.cement,
    stageId: DEMO_IDS.stages.structure,
    agreementId: DEMO_IDS.agreements.deccan,
    receiptId: null,
    date: "2026-04-04T00:00:00.000Z",
    quantity: 450,
    unit: "BAG" as const,
    unitPrice: 390,
    totalAmount: 175_500,
    notes: "Delivered dry-stacked to site shed.",
    verificationStatus: "VERIFIED" as const,
    createdBy: DEMO_IDS.payers.primary,
    isDeleted: false,
    createdAt: "2026-04-04T10:30:00.000Z",
    updatedAt: "2026-04-04T15:00:00.000Z",
  },
  {
    id: DEMO_IDS.materialReceipts.mr3,
    receiptNo: "MR-DEMO-003",
    vendorId: DEMO_IDS.vendors.metroAggregates,
    materialId: DEMO_IDS.materials.blocks,
    stageId: DEMO_IDS.stages.masonry,
    agreementId: DEMO_IDS.agreements.metro,
    receiptId: null,
    date: "2026-05-26T00:00:00.000Z",
    quantity: 1400,
    unit: "PIECE" as const,
    unitPrice: 72,
    totalAmount: 100_800,
    notes: "Lot 1 AAC blocks for ground-floor partitions.",
    verificationStatus: "VERIFIED" as const,
    createdBy: DEMO_IDS.payers.secondary,
    isDeleted: false,
    createdAt: "2026-05-26T14:20:00.000Z",
    updatedAt: "2026-05-26T17:10:00.000Z",
  },
  {
    id: DEMO_IDS.materialReceipts.mr4,
    receiptNo: "MR-DEMO-004",
    vendorId: DEMO_IDS.vendors.metroAggregates,
    materialId: DEMO_IDS.materials.sand,
    stageId: DEMO_IDS.stages.masonry,
    agreementId: DEMO_IDS.agreements.metro,
    receiptId: null,
    date: "2026-06-08T00:00:00.000Z",
    quantity: 6,
    unit: "TRACTOR_LOAD" as const,
    unitPrice: 8_500,
    totalAmount: 51_000,
    notes: "Double-washed plastering sand.",
    verificationStatus: "NEEDS_VERIFICATION" as const,
    createdBy: DEMO_IDS.payers.secondary,
    isDeleted: false,
    createdAt: "2026-06-08T12:00:00.000Z",
    updatedAt: "2026-06-08T12:00:00.000Z",
  },
];

const DEMO_EXPENSES = [
  {
    id: DEMO_IDS.expenses.e1,
    date: "2026-04-18T00:00:00.000Z",
    amount: 18_500,
    category: "TRANSPORT" as const,
    paidByUserId: DEMO_IDS.payers.secondary,
    method: "UPI" as const,
    stageId: DEMO_IDS.stages.structure,
    receiptId: DEMO_IDS.receipts.paperBill,
    notes: "Debris haulage & crane hire charges.",
    createdBy: DEMO_IDS.payers.secondary,
    isDeleted: false,
    createdAt: "2026-04-18T15:00:00.000Z",
    updatedAt: "2026-04-18T15:00:00.000Z",
  },
  {
    id: DEMO_IDS.expenses.e2,
    date: "2026-05-02T00:00:00.000Z",
    amount: 14_200,
    category: "WATER" as const,
    paidByUserId: DEMO_IDS.payers.primary,
    method: "CASH" as const,
    stageId: DEMO_IDS.stages.structure,
    receiptId: null,
    notes: "Curing water tankers for roof slab.",
    createdBy: DEMO_IDS.payers.primary,
    isDeleted: false,
    createdAt: "2026-05-02T11:30:00.000Z",
    updatedAt: "2026-05-02T11:30:00.000Z",
  },
  {
    id: DEMO_IDS.expenses.e3,
    date: "2026-05-20T00:00:00.000Z",
    amount: 6_800,
    category: "ELECTRICITY" as const,
    paidByUserId: DEMO_IDS.payers.primary,
    method: "UPI" as const,
    stageId: DEMO_IDS.stages.masonry,
    receiptId: null,
    notes: "Temporary construction meter monthly bill.",
    createdBy: DEMO_IDS.payers.primary,
    isDeleted: false,
    createdAt: "2026-05-20T09:15:00.000Z",
    updatedAt: "2026-05-20T09:15:00.000Z",
  },
  {
    id: DEMO_IDS.expenses.e4,
    date: "2026-06-03T00:00:00.000Z",
    amount: 11_400,
    category: "TOOLS" as const,
    paidByUserId: DEMO_IDS.payers.secondary,
    method: "CASH" as const,
    stageId: DEMO_IDS.stages.mep,
    receiptId: null,
    notes: "Laser level, safety helmets, and wall-chaser blades.",
    createdBy: DEMO_IDS.payers.secondary,
    isDeleted: false,
    createdAt: "2026-06-03T16:40:00.000Z",
    updatedAt: "2026-06-03T16:40:00.000Z",
  },
];

const DEMO_BUDGETS = [
  {
    id: DEMO_IDS.budgets.b1,
    stageId: DEMO_IDS.stages.foundation,
    plannedAmount: 1_050_000,
    notes: "Footing excavation backfill, PCC, plinth beam, and anti-termite treatment.",
    createdBy: DEMO_IDS.payers.primary,
    isDeleted: false,
    createdAt: "2026-01-20T09:00:00.000Z",
    updatedAt: "2026-02-23T11:00:00.000Z",
  },
  {
    id: DEMO_IDS.budgets.b2,
    stageId: DEMO_IDS.stages.structure,
    plannedAmount: 1_600_000,
    notes: "RCC columns, beams, slab shuttering, curing, and rebar steel allocation.",
    createdBy: DEMO_IDS.payers.primary,
    isDeleted: false,
    createdAt: "2026-02-01T09:00:00.000Z",
    updatedAt: "2026-05-02T12:00:00.000Z",
  },
  {
    id: DEMO_IDS.budgets.b3,
    stageId: DEMO_IDS.stages.masonry,
    plannedAmount: 900_000,
    notes: "AAC blockwork, lintels, mortar sand, and internal/external plastering.",
    createdBy: DEMO_IDS.payers.primary,
    isDeleted: false,
    createdAt: "2026-04-10T09:00:00.000Z",
    updatedAt: "2026-05-24T14:00:00.000Z",
  },
  {
    id: DEMO_IDS.budgets.b4,
    stageId: DEMO_IDS.stages.mep,
    plannedAmount: 650_000,
    notes: "Concealed electrical conduits, plumbing lines, switchgear, and pressure testing.",
    createdBy: DEMO_IDS.payers.primary,
    isDeleted: false,
    createdAt: "2026-05-01T09:00:00.000Z",
    updatedAt: "2026-06-05T16:00:00.000Z",
  },
];

const computeDemoStageSpend = () => {
  const byStage = new Map<
    string,
    { paid: number; expense: number; paymentCount: number; expenseCount: number }
  >();
  const unassigned = { paid: 0, expense: 0, paymentCount: 0, expenseCount: 0 };

  const ensure = (stageId: string) => {
    const existing = byStage.get(stageId);
    if (existing) return existing;
    const created = { paid: 0, expense: 0, paymentCount: 0, expenseCount: 0 };
    byStage.set(stageId, created);
    return created;
  };

  for (const p of DEMO_PAYMENTS) {
    if (p.isDeleted) continue;
    const stageId: string | null = p.stageId;
    const amount: number = p.amount;
    if (!stageId) {
      unassigned.paid += amount;
      unassigned.paymentCount += 1;
    } else {
      const target = ensure(stageId);
      target.paid += amount;
      target.paymentCount += 1;
    }
  }

  for (const e of DEMO_EXPENSES) {
    if (e.isDeleted) continue;
    const stageId: string | null = e.stageId;
    const amount: number = e.amount;
    if (!stageId) {
      unassigned.expense += amount;
      unassigned.expenseCount += 1;
    } else {
      const target = ensure(stageId);
      target.expense += amount;
      target.expenseCount += 1;
    }
  }

  return { byStage, unassigned };
};

const serializeDemoBudget = (
  budget: (typeof DEMO_BUDGETS)[number],
  byStage: ReturnType<typeof computeDemoStageSpend>["byStage"],
) => {
  const stage = DEMO_STAGES.find((s) => s._id === budget.stageId) ?? null;
  const spend = byStage.get(budget.stageId) ?? {
    paid: 0,
    expense: 0,
    paymentCount: 0,
    expenseCount: 0,
  };
  const actualAmount = spend.paid + spend.expense;
  const plannedPaise = Math.round(budget.plannedAmount * 100);
  const actualPaise = Math.round(actualAmount * 100);
  const status: BudgetStatus = computeBudgetStatus(plannedPaise, actualPaise);
  return {
    id: budget.id,
    stageId: budget.stageId,
    stage: stage
      ? {
          id: stage._id,
          name: stage.name,
          order: stage.order,
          status: stage.status,
          isDeleted: stage.isDeleted,
        }
      : null,
    plannedAmount: budget.plannedAmount,
    paidAmount: spend.paid,
    expenseAmount: spend.expense,
    actualAmount,
    remainingAmount: Math.max(budget.plannedAmount - actualAmount, 0),
    overAmount: Math.max(actualAmount - budget.plannedAmount, 0),
    utilizationPercent: computeUtilizationPercent(actualPaise, plannedPaise),
    status,
    paymentCount: spend.paymentCount,
    expenseCount: spend.expenseCount,
    notes: budget.notes,
    createdBy: budget.createdBy,
    isDeleted: budget.isDeleted,
    createdAt: budget.createdAt,
    updatedAt: budget.updatedAt,
  };
};

const buildDemoBudgetSummary = () => {
  const { byStage, unassigned } = computeDemoStageSpend();
  const activeBudgets = DEMO_BUDGETS.filter((b) => !b.isDeleted);
  const budgetedStageIds = new Set<string>(activeBudgets.map((b) => b.stageId));

  const items = activeBudgets
    .map((b) => serializeDemoBudget(b, byStage))
    .sort((a, b) => (a.stage?.order ?? 999) - (b.stage?.order ?? 999));

  const totalAllocated = items.reduce((sum, item) => sum + item.plannedAmount, 0);
  const totalBudgetedSpent = items.reduce((sum, item) => sum + item.actualAmount, 0);
  const overBudgetCount = items.filter((item) => item.status === BUDGET_STATUS.OVER_BUDGET).length;
  const nearLimitCount = items.filter((item) => item.status === BUDGET_STATUS.NEAR_LIMIT).length;

  const unbudgetedStages = DEMO_STAGES.filter(
    (s) => !s.isDeleted && !budgetedStageIds.has(s._id),
  )
    .sort((a, b) => a.order - b.order)
    .map((stage) => {
      const spend = byStage.get(stage._id) ?? {
        paid: 0,
        expense: 0,
        paymentCount: 0,
        expenseCount: 0,
      };
      return {
        stageId: stage._id,
        name: stage.name,
        order: stage.order,
        status: stage.status,
        paidAmount: spend.paid,
        expenseAmount: spend.expense,
        actualAmount: spend.paid + spend.expense,
        paymentCount: spend.paymentCount,
        expenseCount: spend.expenseCount,
      };
    });

  const totalUnbudgetedSpent = unbudgetedStages.reduce((sum, s) => sum + s.actualAmount, 0);
  const totalUnassignedSpent = unassigned.paid + unassigned.expense;
  const totalSpent = totalBudgetedSpent + totalUnbudgetedSpent + totalUnassignedSpent;

  const budgetMin = DEMO_HOUSE.budgetMin / 100;
  const budgetMax = DEMO_HOUSE.budgetMax / 100;
  const workingBudget = DEMO_HOUSE.workingBudget / 100;

  return {
    houseBudget: {
      minimum: budgetMin,
      maximum: budgetMax,
      workingBudget,
    },
    totals: {
      totalAllocated,
      totalSpent,
      totalBudgetedSpent,
      totalUnbudgetedSpent,
      totalUnassignedSpent,
      remaining: Math.max(totalAllocated - totalBudgetedSpent, 0),
      overBudgetAmount: Math.max(totalBudgetedSpent - totalAllocated, 0),
      utilizationPercent: computeUtilizationPercent(
        Math.round(totalBudgetedSpent * 100),
        Math.round(totalAllocated * 100),
      ),
      allocatedVsMaxPercent: computeUtilizationPercent(
        Math.round(totalAllocated * 100),
        Math.round(budgetMax * 100),
      ),
      allocatedVsWorkingPercent: computeUtilizationPercent(
        Math.round(totalAllocated * 100),
        Math.round(workingBudget * 100),
      ),
      budgetCount: items.length,
      overBudgetCount,
      nearLimitCount,
      unbudgetedStageCount: unbudgetedStages.length,
      health: computeBudgetHealth({
        totalPlannedPaise: Math.round(totalAllocated * 100),
        totalBudgetedSpentPaise: Math.round(totalBudgetedSpent * 100),
        overBudgetCount,
        nearLimitCount,
      }),
    },
    items,
    unbudgetedStages,
    unassigned: {
      paidAmount: unassigned.paid,
      expenseAmount: unassigned.expense,
      actualAmount: totalUnassignedSpent,
      paymentCount: unassigned.paymentCount,
      expenseCount: unassigned.expenseCount,
    },
  };
};

const parseBooleanParam = (value: unknown): boolean => value === "true" || value === true;

const parsePositiveInt = (value: unknown, fallback: number, max = 100): number => {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 1) return fallback;
  return Math.min(Math.floor(num), max);
};

const parseDateParam = (value: unknown): Date | undefined => {
  if (typeof value !== "string" || !value.trim()) return undefined;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
};

const matchesDateRange = (isoDate: string, fromDate?: Date, toDate?: Date): boolean => {
  const time = new Date(isoDate).getTime();
  if (fromDate && time < fromDate.getTime()) return false;
  if (toDate) {
    const endDate = new Date(toDate);
    endDate.setHours(23, 59, 59, 999);
    if (time > endDate.getTime()) return false;
  }
  return true;
};

const paginate = <T>(items: T[], page: number, limit: number) => {
  const total = items.length;
  const start = (page - 1) * limit;
  const slice = items.slice(start, start + limit);
  const totalPages = Math.max(Math.ceil(total / limit), 0);
  return {
    slice,
    total,
    totalPages,
    hasNextPage: page * limit < total,
    hasPreviousPage: page > 1,
  };
};

const formatMonthLabel = (monthKey: string): string => {
  const [year, month] = monthKey.split("-");
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, 1));
  return new Intl.DateTimeFormat("en-IN", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
};

const buildDemoDashboard = (fromDate?: Date, toDate?: Date) => {
  const payments = DEMO_PAYMENTS.filter((p) => !p.isDeleted && matchesDateRange(p.date, fromDate, toDate));
  const expenses = DEMO_EXPENSES.filter((e) => !e.isDeleted && matchesDateRange(e.date, fromDate, toDate));
  const receipts = DEMO_MATERIAL_RECEIPTS.filter((mr) => !mr.isDeleted && matchesDateRange(mr.date, fromDate, toDate));
  const stages = DEMO_STAGES.filter((s) => !s.isDeleted).sort((a, b) => a.order - b.order);

  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
  const totalOtherExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const totalSpending = totalPaid + totalOtherExpenses;
  const totalMaterialReceived = receipts.reduce((sum, mr) => sum + mr.totalAmount, 0);

  const contractorBalances = DEMO_CONTRACTS.filter(
    (c) =>
      !c.isDeleted &&
      (c.status as string) !== "DRAFT" &&
      (c.status as string) !== "CANCELLED",
  ).map((contract) => {
    const vendor = DEMO_VENDORS.find((v) => v._id === contract.vendorId);
    const paid = payments
      .filter(
        (p) =>
          (p.paymentType === "CONTRACT_PAYMENT" || p.paymentType === "ADVANCE") &&
          p.relatedContractId === contract.id,
      )
      .reduce((sum, p) => sum + p.amount, 0);
    const outstanding = Math.max(contract.estimatedAmount - paid, 0);
    return {
      contractId: contract.id,
      vendor: vendor
        ? {
            id: vendor._id,
            name: vendor.name,
            type: vendor.type,
            phone: vendor.phone,
            email: vendor.email,
          }
        : null,
      contractType: contract.contractType,
      status: contract.status,
      contractValue: contract.estimatedAmount,
      paid,
      outstanding,
    };
  });

  const supplierBalances = DEMO_VENDORS.filter((v) => !v.isDeleted && v.type === "MATERIAL_SUPPLIER").map((vendor) => {
    const paid = payments
      .filter((p) => p.paidToVendorId === vendor._id)
      .reduce((sum, p) => sum + p.amount, 0);
    const materialReceived = receipts
      .filter((mr) => mr.vendorId === vendor._id)
      .reduce((sum, mr) => sum + mr.totalAmount, 0);
    const diff = paid - materialReceived;
    const balanceType =
      diff > 0 ? ("UNUSED_ADVANCE" as const) : diff < 0 ? ("AMOUNT_OWED" as const) : ("SETTLED" as const);
    return {
      vendorId: vendor._id,
      vendor: {
        name: vendor.name,
        type: vendor.type,
        phone: vendor.phone,
        email: vendor.email,
      },
      paid,
      materialReceived,
      balance: Math.abs(diff),
      balanceType,
    };
  });

  const totalContractValue = contractorBalances.reduce((sum, item) => sum + item.contractValue, 0);
  const totalContractorPaid = payments
    .filter(
      (p) =>
        (p.paymentType === "CONTRACT_PAYMENT" || p.paymentType === "ADVANCE") &&
        Boolean(p.relatedContractId),
    )
    .reduce((sum, p) => sum + p.amount, 0);
  const totalContractorOutstanding = contractorBalances.reduce((sum, item) => sum + item.outstanding, 0);
  const totalSupplierPaid = supplierBalances.reduce((sum, item) => sum + item.paid, 0);
  const totalSupplierMaterialReceived = supplierBalances.reduce((sum, item) => sum + item.materialReceived, 0);
  const totalSupplierUnusedAdvance = supplierBalances
    .filter((item) => item.balanceType === "UNUSED_ADVANCE")
    .reduce((sum, item) => sum + item.balance, 0);
  const totalSupplierAmountOwed = supplierBalances
    .filter((item) => item.balanceType === "AMOUNT_OWED")
    .reduce((sum, item) => sum + item.balance, 0);

  const outstandingTotal = totalContractorOutstanding + totalSupplierAmountOwed;
  const verifiedPayments = payments.filter((p) => p.verificationStatus === "VERIFIED");
  const unverifiedPayments = payments.filter((p) => p.verificationStatus !== "VERIFIED");

  const budgetMinRupees = DEMO_HOUSE.budgetMin / 100;
  const budgetMaxRupees = DEMO_HOUSE.budgetMax / 100;
  const minimumExceeded = totalSpending > budgetMinRupees;
  const maximumExceeded = totalSpending > budgetMaxRupees;
  const budgetHealth =
    budgetMinRupees <= 0 && budgetMaxRupees <= 0
      ? ("NO_BUDGET" as const)
      : totalSpending > budgetMaxRupees
        ? ("OVER_MAXIMUM" as const)
        : totalSpending >= Math.round(budgetMaxRupees * 0.8)
          ? ("NEAR_MAXIMUM" as const)
          : totalSpending >= budgetMinRupees
            ? ("WITHIN_TARGET" as const)
            : ("BELOW_MINIMUM" as const);

  const actionRequiredItems: Array<{
    type:
      | "PAYMENT_VERIFICATION"
      | "CONTRACTOR_OUTSTANDING"
      | "SUPPLIER_AMOUNT_OWED"
      | "UNUSED_SUPPLIER_ADVANCE";
    count: number;
    amount: number;
  }> = [];
  if (unverifiedPayments.length > 0) {
    actionRequiredItems.push({
      type: "PAYMENT_VERIFICATION",
      count: unverifiedPayments.length,
      amount: unverifiedPayments.reduce((sum, p) => sum + p.amount, 0),
    });
  }
  const contractorOutstandingCount = contractorBalances.filter((c) => c.outstanding > 0).length;
  if (totalContractorOutstanding > 0) {
    actionRequiredItems.push({
      type: "CONTRACTOR_OUTSTANDING",
      count: contractorOutstandingCount,
      amount: totalContractorOutstanding,
    });
  }
  const supplierOwedCount = supplierBalances.filter((s) => s.balanceType === "AMOUNT_OWED").length;
  if (totalSupplierAmountOwed > 0) {
    actionRequiredItems.push({
      type: "SUPPLIER_AMOUNT_OWED",
      count: supplierOwedCount,
      amount: totalSupplierAmountOwed,
    });
  }
  const unusedAdvanceCount = supplierBalances.filter((s) => s.balanceType === "UNUSED_ADVANCE").length;
  if (totalSupplierUnusedAdvance > 0) {
    actionRequiredItems.push({
      type: "UNUSED_SUPPLIER_ADVANCE",
      count: unusedAdvanceCount,
      amount: totalSupplierUnusedAdvance,
    });
  }

  const completedStages = stages.filter((s) => s.status === "COMPLETED").length;
  const inProgressStages = stages.filter((s) => s.status === "IN_PROGRESS").length;
  const notStartedStages = stages.filter((s) => s.status === "NOT_STARTED").length;
  const onHoldStages = stages.filter((s) => s.status === "ON_HOLD").length;
  const stageProgress = stages.length > 0 ? Number(((completedStages / stages.length) * 100).toFixed(2)) : 0;

  const toStageSummary = (stage?: (typeof stages)[number] | null) =>
    stage
      ? {
          id: stage._id,
          name: stage.name,
          status: stage.status,
          order: stage.order,
          description: stage.description ?? null,
          startDate: stage.startDate ?? null,
          completionDate: stage.completionDate ?? null,
        }
      : null;

  const currentStage =
    stages.find((s) => s._id === DEMO_HOUSE.currentStageId) ??
    stages.find((s) => s.status === "IN_PROGRESS") ??
    null;
  const lastCompletedStage = [...stages].reverse().find((s) => s.status === "COMPLETED") ?? null;
  const nextStage = stages.find((s) => s.status === "NOT_STARTED") ?? null;

  const monthlyMap = new Map<string, number>();
  for (const payment of payments) {
    const monthKey = payment.date.slice(0, 7);
    monthlyMap.set(monthKey, (monthlyMap.get(monthKey) ?? 0) + payment.amount);
  }
  for (const expense of expenses) {
    const monthKey = expense.date.slice(0, 7);
    monthlyMap.set(monthKey, (monthlyMap.get(monthKey) ?? 0) + expense.amount);
  }
  const monthlySpending = Array.from(monthlyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, amount]) => ({
      month,
      label: formatMonthLabel(month),
      amount,
    }));

  const categoryTotals = new Map<string, { category: string; source: "PAYMENT" | "EXPENSE"; amount: number }>();
  for (const p of payments) {
    const key = `PAYMENT:${p.paymentType}`;
    const existing = categoryTotals.get(key);
    categoryTotals.set(key, {
      category: p.paymentType,
      source: "PAYMENT",
      amount: (existing?.amount ?? 0) + p.amount,
    });
  }
  for (const e of expenses) {
    const key = `EXPENSE:${e.category}`;
    const existing = categoryTotals.get(key);
    categoryTotals.set(key, {
      category: e.category,
      source: "EXPENSE",
      amount: (existing?.amount ?? 0) + e.amount,
    });
  }

  const familyPayments = DEMO_USERS.map((user) => {
    const userPayments = payments.filter((p) => p.paidByUserId === user.id);
    return {
      userId: user.id,
      user: { name: user.name, email: user.email },
      amount: userPayments.reduce((sum, p) => sum + p.amount, 0),
      paymentCount: userPayments.length,
    };
  }).filter((item) => item.paymentCount > 0);

  const recentTransactions = [
    ...payments.map((payment) => {
      const vendor = DEMO_VENDORS.find((v) => v._id === payment.paidToVendorId);
      return {
        id: payment.id,
        type: "PAYMENT" as const,
        reference: payment.paymentNo,
        date: payment.date,
        amount: payment.amount,
        category: payment.paymentType,
        method: payment.method,
        vendor: vendor ? { id: vendor._id, name: vendor.name, type: vendor.type } : null,
        notes: payment.notes,
        verificationStatus: payment.verificationStatus,
      };
    }),
    ...expenses.map((expense) => ({
      id: expense.id,
      type: "EXPENSE" as const,
      reference: null,
      date: expense.date,
      amount: expense.amount,
      category: expense.category,
      method: expense.method,
      vendor: null,
      notes: expense.notes,
      verificationStatus: null,
    })),
  ]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 10);

  return {
    house: {
      id: DEMO_HOUSE._id,
      name: DEMO_HOUSE.name,
      status: DEMO_HOUSE.status,
      startDate: DEMO_HOUSE.startDate,
      currentStage: toStageSummary(currentStage),
    },
    construction: {
      progress: stageProgress,
      completedStages,
      inProgressStages,
      notStartedStages,
      onHoldStages,
      currentStage: toStageSummary(currentStage),
      lastCompletedStage: toStageSummary(lastCompletedStage),
      nextStage: toStageSummary(nextStage),
    },
    financial: {
      totalPaid,
      totalSpending,
      totalMaterialReceived,
      totalContractorPaid,
      totalOtherExpenses,
      outstanding: {
        total: outstandingTotal,
        contractors: totalContractorOutstanding,
        suppliers: totalSupplierAmountOwed,
      },
    },
    financialHealth: {
      totalSpent: totalSpending,
      totalPaid,
      totalOutstanding: outstandingTotal,
      status:
        budgetHealth === "OVER_MAXIMUM" || (outstandingTotal > 0 && unverifiedPayments.length > 0)
          ? ("CRITICAL" as const)
          : budgetHealth === "NEAR_MAXIMUM" || unverifiedPayments.length > 0 || outstandingTotal > 0
            ? ("ATTENTION_REQUIRED" as const)
            : ("HEALTHY" as const),
    },
    budget: {
      minimum: budgetMinRupees,
      maximum: budgetMaxRupees,
      spent: totalSpending,
      remainingMinimum: Math.max(budgetMinRupees - totalSpending, 0),
      remainingMaximum: Math.max(budgetMaxRupees - totalSpending, 0),
      utilization: {
        againstMinimum: budgetMinRupees > 0 ? Number(((totalSpending / budgetMinRupees) * 100).toFixed(2)) : 0,
        againstMaximum: budgetMaxRupees > 0 ? Number(((totalSpending / budgetMaxRupees) * 100).toFixed(2)) : 0,
      },
      health: budgetHealth,
      minimumExceeded,
      minimumExceededAmount: minimumExceeded ? totalSpending - budgetMinRupees : 0,
      maximumExceeded,
      maximumExceededAmount: maximumExceeded ? totalSpending - budgetMaxRupees : 0,
    },
    verification: {
      totalPayments: payments.length,
      verified: verifiedPayments.length,
      needsVerification: unverifiedPayments.length,
      verifiedAmount: verifiedPayments.reduce((sum, p) => sum + p.amount, 0),
      needsVerificationAmount: unverifiedPayments.reduce((sum, p) => sum + p.amount, 0),
    },
    actionRequired: {
      count: actionRequiredItems.reduce((sum, item) => sum + item.count, 0),
      items: actionRequiredItems,
    },
    contractors: {
      totalContracts: contractorBalances.length,
      totalContractValue,
      totalPaid: totalContractorPaid,
      totalOutstanding: totalContractorOutstanding,
      balances: contractorBalances,
    },
    suppliers: {
      totalSuppliers: supplierBalances.length,
      totalPaid: totalSupplierPaid,
      totalMaterialReceived: totalSupplierMaterialReceived,
      totalUnusedAdvance: totalSupplierUnusedAdvance,
      totalAmountOwed: totalSupplierAmountOwed,
      balances: supplierBalances,
    },
    activity: {
      paymentCount: payments.length,
      expenseCount: expenses.length,
      transactionCount: payments.length + expenses.length,
    },
    stages: {
      total: stages.length,
      completed: completedStages,
      inProgress: inProgressStages,
      notStarted: notStartedStages,
      onHold: onHoldStages,
      progress: stageProgress,
      items: stages.map((stage) => toStageSummary(stage)),
    },
    monthly: {
      spending: monthlySpending,
    },
    categories: {
      breakdown: Array.from(categoryTotals.values()).sort((a, b) => b.amount - a.amount),
    },
    familyPayments,
    recentTransactions,
  };
};

const normalizePath = (req: Request): string => {
  const path = req.path === "/" ? "" : req.path.replace(/\/+$/, "");
  return path;
};

const assertValidId = (id: string) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new ApiError(422, "Invalid identifier format", "INVALID_OBJECT_ID");
  }
};

export const handleGuestGetRequest = async (
  domain: GuestDomain,
  req: Request,
  res: Response,
) => {
  const subPath = normalizePath(req);
  const query = req.query;

  switch (domain) {
    case "dashboard": {
      const fromDate = parseDateParam(query.fromDate);
      const toDate = parseDateParam(query.toDate);
      return res.status(200).json(
        successResponse(buildDemoDashboard(fromDate, toDate), "Dashboard loaded (guest demo)"),
      );
    }

    case "house": {
      return res.status(200).json(
        successResponse(DEMO_HOUSE, "Demo house configuration fetched successfully"),
      );
    }

    case "stages": {
      if (subPath === "/active") {
        const active = DEMO_STAGES.filter((s) => !s.isDeleted).sort((a, b) => a.order - b.order);
        return res.status(200).json(successResponse(active, "Active construction stages fetched"));
      }
      if (subPath === "") {
        const includeDeleted = parseBooleanParam(query.includeDeleted);
        const deletedOnly = parseBooleanParam(query.deletedOnly);
        const status = typeof query.status === "string" ? query.status : "";
        const items = DEMO_STAGES.filter(
          (s) =>
            (deletedOnly ? s.isDeleted : includeDeleted ? true : !s.isDeleted) &&
            (!status || s.status === status),
        ).sort((a, b) => a.order - b.order);
        return res.status(200).json(successResponse(items, "Construction stages fetched"));
      }
      const stageId = subPath.slice(1);
      assertValidId(stageId);
      const stage = DEMO_STAGES.find((s) => s._id === stageId);
      if (!stage) throw new ApiError(404, "Construction stage not found", "STAGE_NOT_FOUND");
      return res.status(200).json(successResponse(stage, "Construction stage fetched"));
    }

    case "vendors": {
      if (subPath === "/active") {
        const type = typeof query.type === "string" ? query.type : "";
        const active = DEMO_VENDORS.filter(
          (v) => !v.isDeleted && v.status === "ACTIVE" && (!type || v.type === type),
        );
        return res.status(200).json(successResponse(active, "Active vendors fetched"));
      }
      if (subPath === "") {
        const page = parsePositiveInt(query.page, 1);
        const limit = parsePositiveInt(query.limit, 10);
        const includeDeleted = parseBooleanParam(query.includeDeleted);
        const deletedOnly = parseBooleanParam(query.deletedOnly);
        const q = typeof query.q === "string" ? query.q.trim().toLowerCase() : "";
        const type = typeof query.type === "string" ? query.type : "";
        const status = typeof query.status === "string" ? query.status : "";
        const sortBy = typeof query.sortBy === "string" ? query.sortBy : "createdAt";
        const sortOrder = query.sortOrder === "asc" ? 1 : -1;
        const filtered = DEMO_VENDORS.filter(
          (v) =>
            (deletedOnly ? v.isDeleted : includeDeleted ? true : !v.isDeleted) &&
            (!type || v.type === type) &&
            (!status || v.status === status) &&
            (!q ||
              v.name.toLowerCase().includes(q) ||
              (v.phone ?? "").toLowerCase().includes(q) ||
              (v.email ?? "").toLowerCase().includes(q) ||
              (v.address ?? "").toLowerCase().includes(q) ||
              (v.notes ?? "").toLowerCase().includes(q)),
        ).sort((a, b) => {
          const av = String((a as Record<string, unknown>)[sortBy] ?? "");
          const bv = String((b as Record<string, unknown>)[sortBy] ?? "");
          return av.localeCompare(bv) * sortOrder;
        });
        const p = paginate(filtered, page, limit);
        return res.status(200).json(
          successResponse(
            {
              vendors: p.slice,
              pagination: {
                page,
                limit,
                total: p.total,
                totalPages: p.totalPages,
                hasNextPage: p.hasNextPage,
                hasPreviousPage: p.hasPreviousPage,
              },
            },
            "Vendors fetched",
          ),
        );
      }
      const vendorId = subPath.slice(1);
      assertValidId(vendorId);
      const vendor = DEMO_VENDORS.find((v) => v._id === vendorId);
      if (!vendor) throw new ApiError(404, "Vendor not found", "VENDOR_NOT_FOUND");
      return res.status(200).json(successResponse(vendor, "Vendor fetched"));
    }

    case "materials": {
      if (subPath === "") {
        const page = parsePositiveInt(query.page, 1);
        const limit = parsePositiveInt(query.limit, 10);
        const includeDeleted = parseBooleanParam(query.includeDeleted);
        const deletedOnly = parseBooleanParam(query.deletedOnly);
        const q = typeof query.q === "string" ? query.q.trim().toLowerCase() : "";
        const category = typeof query.category === "string" ? query.category : "";
        const filtered = DEMO_MATERIALS.filter(
          (m) =>
            (deletedOnly ? m.isDeleted : includeDeleted ? true : !m.isDeleted) &&
            (!category || m.category.toLowerCase() === category.toLowerCase()) &&
            (!q || m.name.toLowerCase().includes(q) || m.category.toLowerCase().includes(q)),
        );
        const p = paginate(filtered, page, limit);
        return res.status(200).json(
          successResponse(
            {
              materials: p.slice,
              pagination: {
                page,
                limit,
                total: p.total,
                totalPages: p.totalPages,
                hasNextPage: p.hasNextPage,
                hasPreviousPage: p.hasPreviousPage,
              },
            },
            "Materials fetched",
          ),
        );
      }
      const materialId = subPath.slice(1);
      assertValidId(materialId);
      const material = DEMO_MATERIALS.find((m) => m._id === materialId);
      if (!material) throw new ApiError(404, "Material not found", "MATERIAL_NOT_FOUND");
      return res.status(200).json(successResponse(material, "Material fetched"));
    }

    case "material-receipts": {
      if (subPath === "") {
        const page = parsePositiveInt(query.page, 1);
        const limit = parsePositiveInt(query.limit, 20);
        const includeDeleted = parseBooleanParam(query.includeDeleted);
        const deletedOnly = parseBooleanParam(query.deletedOnly);
        const q = typeof query.q === "string" ? query.q.trim().toLowerCase() : "";
        const vendorId = typeof query.vendorId === "string" ? query.vendorId : "";
        const materialId = typeof query.materialId === "string" ? query.materialId : "";
        const stageId = typeof query.stageId === "string" ? query.stageId : "";
        const agreementId = typeof query.agreementId === "string" ? query.agreementId : "";
        const verificationStatus =
          typeof query.verificationStatus === "string" ? query.verificationStatus : "";
        const hasReceipt =
          query.hasReceipt === "true" ? true : query.hasReceipt === "false" ? false : undefined;
        const fromDate = parseDateParam(query.fromDate);
        const toDate = parseDateParam(query.toDate);
        const filtered = DEMO_MATERIAL_RECEIPTS.filter(
          (r) =>
            (deletedOnly ? r.isDeleted : includeDeleted ? true : !r.isDeleted) &&
            (!vendorId || r.vendorId === vendorId) &&
            (!materialId || r.materialId === materialId) &&
            (!stageId || r.stageId === stageId) &&
            (!agreementId || r.agreementId === agreementId) &&
            (!verificationStatus || r.verificationStatus === verificationStatus) &&
            (hasReceipt === undefined || (hasReceipt ? Boolean(r.receiptId) : !r.receiptId)) &&
            matchesDateRange(r.date, fromDate, toDate) &&
            (!q ||
              r.receiptNo.toLowerCase().includes(q) ||
              (r.notes ?? "").toLowerCase().includes(q)),
        ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        const p = paginate(filtered, page, limit);
        return res.status(200).json(
          successResponse(
            {
              items: p.slice,
              pagination: {
                page,
                limit,
                total: p.total,
                totalPages: p.totalPages,
                hasNextPage: p.hasNextPage,
                hasPreviousPage: p.hasPreviousPage,
              },
            },
            "Material receipts fetched",
          ),
        );
      }
      const receiptId = subPath.slice(1);
      assertValidId(receiptId);
      const mr = DEMO_MATERIAL_RECEIPTS.find((item) => item.id === receiptId);
      if (!mr) throw new ApiError(404, "Material receipt not found", "MATERIAL_RECEIPT_NOT_FOUND");
      return res.status(200).json(successResponse(mr, "Material receipt fetched"));
    }

    case "payments": {
      if (subPath === "") {
        const page = parsePositiveInt(query.page, 1);
        const limit = parsePositiveInt(query.limit, 10);
        const includeDeleted = parseBooleanParam(query.includeDeleted);
        const deletedOnly = parseBooleanParam(query.deletedOnly);
        const q = typeof query.q === "string" ? query.q.trim().toLowerCase() : "";
        const vendorId = typeof query.vendorId === "string" ? query.vendorId : "";
        const paidByUserId = typeof query.paidByUserId === "string" ? query.paidByUserId : "";
        const stageId = typeof query.stageId === "string" ? query.stageId : "";
        const relatedContractId =
          typeof query.relatedContractId === "string" ? query.relatedContractId : "";
        const relatedSupplierAgreementId =
          typeof query.relatedSupplierAgreementId === "string"
            ? query.relatedSupplierAgreementId
            : "";
        const paymentType = typeof query.paymentType === "string" ? query.paymentType : "";
        const method = typeof query.method === "string" ? query.method : "";
        const verificationStatus =
          typeof query.verificationStatus === "string" ? query.verificationStatus : "";
        const fromDate = parseDateParam(query.fromDate);
        const toDate = parseDateParam(query.toDate);
        const minAmount = query.minAmount !== undefined ? Number(query.minAmount) : undefined;
        const maxAmount = query.maxAmount !== undefined ? Number(query.maxAmount) : undefined;
        const hasReceipt =
          query.hasReceipt === "true" ? true : query.hasReceipt === "false" ? false : undefined;
        const filtered = DEMO_PAYMENTS.filter((pay) => {
          if (deletedOnly ? !pay.isDeleted : !includeDeleted && pay.isDeleted) return false;
          if (vendorId && pay.paidToVendorId !== vendorId) return false;
          if (paidByUserId && pay.paidByUserId !== paidByUserId) return false;
          if (stageId && pay.stageId !== stageId) return false;
          if (relatedContractId && pay.relatedContractId !== relatedContractId) return false;
          if (
            relatedSupplierAgreementId &&
            pay.relatedSupplierAgreementId !== relatedSupplierAgreementId
          ) {
            return false;
          }
          if (paymentType && pay.paymentType !== paymentType) return false;
          if (method && pay.method !== method) return false;
          if (verificationStatus && pay.verificationStatus !== verificationStatus) return false;
          if (!matchesDateRange(pay.date, fromDate, toDate)) return false;
          if (minAmount !== undefined && Number.isFinite(minAmount) && pay.amount < minAmount) return false;
          if (maxAmount !== undefined && Number.isFinite(maxAmount) && pay.amount > maxAmount) return false;
          if (hasReceipt === true && !pay.receiptId) return false;
          if (hasReceipt === false && pay.receiptId) return false;
          if (
            q &&
            !pay.paymentNo.toLowerCase().includes(q) &&
            !(pay.notes ?? "").toLowerCase().includes(q) &&
            !(pay.transactionReference ?? "").toLowerCase().includes(q)
          ) {
            return false;
          }
          return true;
        }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        const p = paginate(filtered, page, limit);
        return res.status(200).json(
          successResponse(
            {
              items: p.slice,
              pagination: {
                page,
                limit,
                total: p.total,
                totalPages: p.totalPages,
                hasNextPage: p.hasNextPage,
                hasPreviousPage: p.hasPreviousPage,
              },
            },
            "Payments fetched",
          ),
        );
      }
      const paymentId = subPath.slice(1);
      assertValidId(paymentId);
      const payment = DEMO_PAYMENTS.find((p) => p.id === paymentId);
      if (!payment) throw new ApiError(404, "Payment not found", "PAYMENT_NOT_FOUND");
      return res.status(200).json(successResponse(payment, "Payment fetched"));
    }

    case "expenses": {
      if (subPath === "") {
        const page = parsePositiveInt(query.page, 1);
        const limit = parsePositiveInt(query.limit, 10);
        const includeDeleted = parseBooleanParam(query.includeDeleted);
        const deletedOnly = parseBooleanParam(query.deletedOnly);
        const q = typeof query.q === "string" ? query.q.trim().toLowerCase() : "";
        const category = typeof query.category === "string" ? query.category : "";
        const method = typeof query.method === "string" ? query.method : "";
        const stageId = typeof query.stageId === "string" ? query.stageId : "";
        const paidByUserId = typeof query.paidByUserId === "string" ? query.paidByUserId : "";
        const fromDate = parseDateParam(query.fromDate);
        const toDate = parseDateParam(query.toDate);
        const minAmount = query.minAmount !== undefined ? Number(query.minAmount) : undefined;
        const maxAmount = query.maxAmount !== undefined ? Number(query.maxAmount) : undefined;
        const hasReceipt =
          query.hasReceipt === "true" ? true : query.hasReceipt === "false" ? false : undefined;
        const filtered = DEMO_EXPENSES.filter((exp) => {
          if (deletedOnly ? !exp.isDeleted : !includeDeleted && exp.isDeleted) return false;
          if (category && exp.category !== category) return false;
          if (method && exp.method !== method) return false;
          if (stageId && exp.stageId !== stageId) return false;
          if (paidByUserId && exp.paidByUserId !== paidByUserId) return false;
          if (!matchesDateRange(exp.date, fromDate, toDate)) return false;
          if (minAmount !== undefined && Number.isFinite(minAmount) && exp.amount < minAmount) return false;
          if (maxAmount !== undefined && Number.isFinite(maxAmount) && exp.amount > maxAmount) return false;
          if (hasReceipt === true && !exp.receiptId) return false;
          if (hasReceipt === false && exp.receiptId) return false;
          if (
            q &&
            !exp.category.toLowerCase().includes(q) &&
            !(exp.notes ?? "").toLowerCase().includes(q)
          ) {
            return false;
          }
          return true;
        }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        const p = paginate(filtered, page, limit);
        return res.status(200).json(
          successResponse(
            {
              items: p.slice,
              pagination: {
                page,
                limit,
                total: p.total,
                totalPages: p.totalPages,
                hasNextPage: p.hasNextPage,
                hasPreviousPage: p.hasPreviousPage,
              },
            },
            "Expenses fetched",
          ),
        );
      }
      const expenseId = subPath.slice(1);
      assertValidId(expenseId);
      const expense = DEMO_EXPENSES.find((e) => e.id === expenseId);
      if (!expense) throw new ApiError(404, "Expense not found", "EXPENSE_NOT_FOUND");
      return res.status(200).json(successResponse(expense, "Expense fetched"));
    }

    case "receipts": {
      if (subPath === "") {
        const page = parsePositiveInt(query.page, 1);
        const limit = parsePositiveInt(query.limit, 12);
        const includeDeleted = parseBooleanParam(query.includeDeleted);
        const deletedOnly = parseBooleanParam(query.deletedOnly);
        const q = typeof query.q === "string" ? query.q.trim().toLowerCase() : "";
        const sourceType = typeof query.sourceType === "string" ? query.sourceType : "";
        const fileType = typeof query.fileType === "string" ? query.fileType : "";
        const fromDate = parseDateParam(query.fromDate);
        const toDate = parseDateParam(query.toDate);
        const filtered = DEMO_RECEIPTS.filter(
          (r) =>
            (deletedOnly ? r.isDeleted : includeDeleted ? true : !r.isDeleted) &&
            (!sourceType || r.sourceType === sourceType) &&
            (!fileType || r.fileType === fileType) &&
            matchesDateRange(r.createdAt, fromDate, toDate) &&
            (!q || r.originalFileName.toLowerCase().includes(q)),
        );
        const p = paginate(filtered, page, limit);
        return res.status(200).json(
          successResponse(
            {
              items: p.slice,
              pagination: {
                page,
                limit,
                total: p.total,
                pages: Math.ceil(p.total / limit),
              },
            },
            "Receipts fetched",
          ),
        );
      }
      if (subPath.endsWith("/preview")) {
        const receiptId = subPath.slice(1, -"/preview".length);
        assertValidId(receiptId);
        const receipt = DEMO_RECEIPTS.find((r) => r._id === receiptId && r.fileType === "PDF");
        if (!receipt) {
          throw new ApiError(404, "Demo PDF receipt not found", "RECEIPT_NOT_FOUND");
        }
        const pdfBuffer = createSamplePdfBuffer();
        res.set({
          "Content-Type": "application/pdf",
          "Content-Disposition": `inline; filename="${receipt.originalFileName}"`,
          "Cache-Control": "private, no-store",
          "X-Content-Type-Options": "nosniff",
        });
        return res.send(pdfBuffer);
      }
      const receiptId = subPath.slice(1);
      assertValidId(receiptId);
      const receipt = DEMO_RECEIPTS.find((r) => r._id === receiptId);
      if (!receipt) throw new ApiError(404, "Receipt not found", "RECEIPT_NOT_FOUND");
      return res.status(200).json(successResponse(receipt, "Receipt fetched"));
    }

    case "contracts": {
      if (subPath === "") {
        const page = parsePositiveInt(query.page, 1);
        const limit = parsePositiveInt(query.limit, 12);
        const includeDeleted = parseBooleanParam(query.includeDeleted);
        const deletedOnly = parseBooleanParam(query.deletedOnly);
        const q = typeof query.q === "string" ? query.q.trim().toLowerCase() : "";
        const vendorId = typeof query.vendorId === "string" ? query.vendorId : "";
        const contractType = typeof query.contractType === "string" ? query.contractType : "";
        const rateUnit = typeof query.rateUnit === "string" ? query.rateUnit : "";
        const status = typeof query.status === "string" ? query.status : "";
        const fromDate = parseDateParam(query.fromDate);
        const toDate = parseDateParam(query.toDate);
        const minAmount = query.minAmount !== undefined ? Number(query.minAmount) : undefined;
        const maxAmount = query.maxAmount !== undefined ? Number(query.maxAmount) : undefined;
        const filtered = DEMO_CONTRACTS.filter((c) => {
          if (deletedOnly ? !c.isDeleted : !includeDeleted && c.isDeleted) return false;
          if (vendorId && c.vendorId !== vendorId) return false;
          if (contractType && c.contractType !== contractType) return false;
          if (rateUnit && c.rateUnit !== rateUnit) return false;
          if (status && c.status !== status) return false;
          if (!matchesDateRange(c.startDate, fromDate, toDate)) return false;
          if (minAmount !== undefined && Number.isFinite(minAmount) && c.estimatedAmount < minAmount) return false;
          if (maxAmount !== undefined && Number.isFinite(maxAmount) && c.estimatedAmount > maxAmount) return false;
          if (
            q &&
            !(c.notes ?? "").toLowerCase().includes(q) &&
            !c.scopeIncluded.some((s) => s.toLowerCase().includes(q)) &&
            !c.scopeExcluded.some((s) => s.toLowerCase().includes(q))
          ) {
            return false;
          }
          return true;
        });
        const p = paginate(filtered, page, limit);
        return res.status(200).json(
          successResponse(
            {
              items: p.slice,
              pagination: {
                page,
                limit,
                total: p.total,
                totalPages: p.totalPages,
                hasNextPage: p.hasNextPage,
                hasPreviousPage: p.hasPreviousPage,
              },
            },
            "Contracts fetched",
          ),
        );
      }
      if (subPath.endsWith("/summary")) {
        const contractId = subPath.slice(1, -"/summary".length);
        assertValidId(contractId);
        const contract = DEMO_CONTRACTS.find((c) => c.id === contractId && !c.isDeleted);
        if (!contract) throw new ApiError(404, "Contract not found", "CONTRACT_NOT_FOUND");
        const payments = DEMO_PAYMENTS.filter(
          (p) =>
            !p.isDeleted &&
            (p.paymentType === "CONTRACT_PAYMENT" || p.paymentType === "ADVANCE") &&
            p.relatedContractId === contract.id,
        );
        const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
        const remainingBalance = Math.max(contract.estimatedAmount - totalPaid, 0);
        return res.status(200).json(
          successResponse(
            {
              contract,
              financials: {
                contractValue: contract.estimatedAmount,
                advanceAmount: contract.advanceAmount,
                totalPaid,
                remainingBalance,
                paymentCount: payments.length,
                paymentPercentage:
                  contract.estimatedAmount > 0
                    ? Number(((totalPaid / contract.estimatedAmount) * 100).toFixed(2))
                    : 0,
              },
              payments: payments.map((p) => ({
                id: p.id,
                paymentNo: p.paymentNo,
                date: p.date,
                amount: p.amount,
                method: p.method,
                verificationStatus: p.verificationStatus,
                receiptId: p.receiptId,
                notes: p.notes,
              })),
            },
            "Contract summary fetched",
          ),
        );
      }
      const contractId = subPath.slice(1);
      assertValidId(contractId);
      const contract = DEMO_CONTRACTS.find((c) => c.id === contractId);
      if (!contract) throw new ApiError(404, "Contract not found", "CONTRACT_NOT_FOUND");
      return res.status(200).json(successResponse(contract, "Contract fetched"));
    }

    case "supplier-agreements": {
      if (subPath === "") {
        const page = parsePositiveInt(query.page, 1);
        const limit = parsePositiveInt(query.limit, 20);
        const includeDeleted = parseBooleanParam(query.includeDeleted);
        const deletedOnly = parseBooleanParam(query.deletedOnly);
        const q = typeof query.q === "string" ? query.q.trim().toLowerCase() : "";
        const vendorId = typeof query.vendorId === "string" ? query.vendorId : "";
        const status = typeof query.status === "string" ? query.status : "";
        const fromDate = parseDateParam(query.fromDate);
        const toDate = parseDateParam(query.toDate);
        const filtered = DEMO_AGREEMENTS.filter((a) => {
          if (deletedOnly ? !a.isDeleted : !includeDeleted && a.isDeleted) return false;
          if (vendorId && a.vendorId !== vendorId) return false;
          if (status && a.status !== status) return false;
          if (!matchesDateRange(a.startDate, fromDate, toDate)) return false;
          if (q && !(a.notes ?? "").toLowerCase().includes(q)) return false;
          return true;
        });
        const p = paginate(filtered, page, limit);
        return res.status(200).json(
          successResponse(
            {
              items: p.slice,
              pagination: {
                page,
                limit,
                total: p.total,
                pages: Math.ceil(p.total / limit),
              },
            },
            "Supplier agreements fetched",
          ),
        );
      }
      if (subPath.endsWith("/summary")) {
        const agreementId = subPath.slice(1, -"/summary".length);
        assertValidId(agreementId);
        const agreement = DEMO_AGREEMENTS.find((a) => a.id === agreementId && !a.isDeleted);
        if (!agreement) {
          throw new ApiError(404, "Supplier agreement not found", "SUPPLIER_AGREEMENT_NOT_FOUND");
        }
        const linkedPayments = DEMO_PAYMENTS.filter(
          (p) =>
            !p.isDeleted &&
            (p.paymentType === "ADVANCE" || p.paymentType === "MATERIAL_PAYMENT") &&
            p.relatedSupplierAgreementId === agreement.id,
        );
        const linkedReceipts = DEMO_MATERIAL_RECEIPTS.filter(
          (mr) => !mr.isDeleted && mr.agreementId === agreement.id,
        );
        const totalPaid = linkedPayments.reduce((sum, p) => sum + p.amount, 0);
        const totalMaterialReceived = linkedReceipts.reduce((sum, mr) => sum + mr.totalAmount, 0);
        const balance = totalPaid - totalMaterialReceived;
        return res.status(200).json(
          successResponse(
            {
              agreement,
              financials: {
                agreementAdvanceAmount: agreement.advanceAmount,
                totalPaid,
                totalMaterialReceived,
                balance,
                balanceType:
                  balance > 0
                    ? "UNUSED_ADVANCE"
                    : balance < 0
                      ? "AMOUNT_OWED_TO_SUPPLIER"
                      : "SETTLED",
              },
              counts: {
                paymentCount: linkedPayments.length,
                materialReceiptCount: linkedReceipts.length,
              },
            },
            "Supplier agreement summary fetched",
          ),
        );
      }
      const agreementId = subPath.slice(1);
      assertValidId(agreementId);
      const agreement = DEMO_AGREEMENTS.find((a) => a.id === agreementId);
      if (!agreement) {
        throw new ApiError(404, "Supplier agreement not found", "SUPPLIER_AGREEMENT_NOT_FOUND");
      }
      return res.status(200).json(successResponse(agreement, "Supplier agreement fetched"));
    }

    case "budgets": {
      if (subPath === "/summary") {
        return res
          .status(200)
          .json(successResponse(buildDemoBudgetSummary(), "Budget summary fetched"));
      }
      if (subPath === "") {
        const includeDeleted = parseBooleanParam(query.includeDeleted);
        const deletedOnly = parseBooleanParam(query.deletedOnly);
        const stageId = typeof query.stageId === "string" ? query.stageId : "";
        const status = typeof query.status === "string" ? query.status : "";
        const q = typeof query.q === "string" ? query.q.trim().toLowerCase() : "";
        const { byStage } = computeDemoStageSpend();
        const items = DEMO_BUDGETS.filter((b) =>
          deletedOnly ? b.isDeleted : includeDeleted ? true : !b.isDeleted,
        )
          .filter((b) => !stageId || b.stageId === stageId)
          .map((b) => serializeDemoBudget(b, byStage))
          .filter((item) => {
            if (status && item.status !== status) return false;
            if (q) {
              const hay = `${item.stage?.name ?? ""} ${item.notes ?? ""}`.toLowerCase();
              if (!hay.includes(q)) return false;
            }
            return true;
          })
          .sort((a, b) => (a.stage?.order ?? 999) - (b.stage?.order ?? 999));
        return res
          .status(200)
          .json(successResponse({ items }, "Budget allocations fetched"));
      }
      const budgetId = subPath.slice(1);
      assertValidId(budgetId);
      const budget = DEMO_BUDGETS.find((b) => b.id === budgetId);
      if (!budget) {
        throw new ApiError(404, "Budget allocation not found", "BUDGET_NOT_FOUND");
      }
      const { byStage } = computeDemoStageSpend();
      return res
        .status(200)
        .json(successResponse(serializeDemoBudget(budget, byStage), "Budget allocation fetched"));
    }

    case "reports": {
      const fromDate = parseDateParam(query.fromDate);
      const toDate = parseDateParam(query.toDate);
      if (fromDate && toDate && fromDate > toDate) {
        throw new ApiError(422, "fromDate cannot be later than toDate", "INVALID_DATE_RANGE");
      }

      const stageMap = new Map<string, (typeof DEMO_STAGES)[number]>(
        DEMO_STAGES.map((s) => [s._id, s]),
      );
      const vendorMap = new Map<string, (typeof DEMO_VENDORS)[number]>(
        DEMO_VENDORS.map((v) => [v._id, v]),
      );
      const materialMap = new Map<string, (typeof DEMO_MATERIALS)[number]>(
        DEMO_MATERIALS.map((m) => [m._id, m]),
      );
      const userMap = new Map<string, (typeof DEMO_USERS)[number]>(
        DEMO_USERS.map((u) => [u.id, u]),
      );
      const budgetMap = new Map<string, number>(
        DEMO_BUDGETS.filter((b) => !b.isDeleted).map((b) => [b.stageId, b.plannedAmount]),
      );

      const payments = DEMO_PAYMENTS.filter(
        (p) => !p.isDeleted && matchesDateRange(p.date, fromDate, toDate),
      );
      const expenses = DEMO_EXPENSES.filter(
        (e) => !e.isDeleted && matchesDateRange(e.date, fromDate, toDate),
      );
      const materialReceipts = DEMO_MATERIAL_RECEIPTS.filter(
        (mr) => !mr.isDeleted && matchesDateRange(mr.date, fromDate, toDate),
      );

      const stageAgg = new Map<
        string,
        { paid: number; expense: number; paymentCount: number; expenseCount: number }
      >();
      const vendorAgg = new Map<
        string,
        { paid: number; delivered: number; paymentCount: number; deliveryCount: number }
      >();
      const contribAgg = new Map<
        string,
        { paid: number; expense: number; paymentCount: number; expenseCount: number }
      >();

      const ensureStage = (id: string) => {
        let entry = stageAgg.get(id);
        if (!entry) {
          entry = { paid: 0, expense: 0, paymentCount: 0, expenseCount: 0 };
          stageAgg.set(id, entry);
        }
        return entry;
      };
      const ensureVendor = (id: string) => {
        let entry = vendorAgg.get(id);
        if (!entry) {
          entry = { paid: 0, delivered: 0, paymentCount: 0, deliveryCount: 0 };
          vendorAgg.set(id, entry);
        }
        return entry;
      };
      const ensureContrib = (id: string) => {
        let entry = contribAgg.get(id);
        if (!entry) {
          entry = { paid: 0, expense: 0, paymentCount: 0, expenseCount: 0 };
          contribAgg.set(id, entry);
        }
        return entry;
      };

      const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
      const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
      const totalMaterialDelivered = materialReceipts.reduce((sum, mr) => sum + mr.totalAmount, 0);

      for (const p of payments) {
        const s = ensureStage(p.stageId);
        s.paid += p.amount;
        s.paymentCount += 1;
        const v = ensureVendor(p.paidToVendorId);
        v.paid += p.amount;
        v.paymentCount += 1;
        const c = ensureContrib(p.paidByUserId);
        c.paid += p.amount;
        c.paymentCount += 1;
      }

      for (const e of expenses) {
        const s = ensureStage(e.stageId);
        s.expense += e.amount;
        s.expenseCount += 1;
        const c = ensureContrib(e.paidByUserId);
        c.expense += e.amount;
        c.expenseCount += 1;
      }

      for (const mr of materialReceipts) {
        const v = ensureVendor(mr.vendorId);
        v.delivered += mr.totalAmount;
        v.deliveryCount += 1;
      }

      const stageBreakdown = [...DEMO_STAGES]
        .filter((s) => !s.isDeleted)
        .sort((a, b) => a.order - b.order)
        .map((s) => {
          const agg = stageAgg.get(s._id) ?? {
            paid: 0,
            expense: 0,
            paymentCount: 0,
            expenseCount: 0,
          };
          const actual = agg.paid + agg.expense;
          const planned = budgetMap.get(s._id);
          return {
            stageId: s._id,
            order: s.order,
            name: s.name,
            stageStatus: s.status,
            plannedAmount: planned ?? null,
            paidAmount: agg.paid,
            expenseAmount: agg.expense,
            actualAmount: actual,
            variance: planned !== undefined ? planned - actual : null,
            utilizationPercent:
              planned !== undefined
                ? computeUtilizationPercent(Math.round(actual * 100), Math.round(planned * 100))
                : null,
            budgetStatus:
              planned !== undefined
                ? computeBudgetStatus(Math.round(planned * 100), Math.round(actual * 100))
                : "UNBUDGETED",
            paymentCount: agg.paymentCount,
            expenseCount: agg.expenseCount,
          };
        });

      const vendorLedger = DEMO_VENDORS.filter((v) => !v.isDeleted)
        .map((v) => {
          const agg = vendorAgg.get(v._id) ?? {
            paid: 0,
            delivered: 0,
            paymentCount: 0,
            deliveryCount: 0,
          };
          return {
            vendorId: v._id,
            name: v.name,
            type: v.type,
            status: v.status,
            phone: v.phone ?? null,
            totalPaid: agg.paid,
            materialDelivered: agg.delivered,
            netBalance: agg.paid - agg.delivered,
            paymentCount: agg.paymentCount,
            deliveryCount: agg.deliveryCount,
          };
        })
        .sort((a, b) => b.totalPaid + b.materialDelivered - (a.totalPaid + a.materialDelivered));

      let totalContractorRemainingAllTime = 0;
      const contracts = DEMO_CONTRACTS.filter((c) => !c.isDeleted).map((c) => {
        const paidAll = DEMO_PAYMENTS.filter((p) => {
          const paymentType: string = p.paymentType;
          return (
            !p.isDeleted &&
            p.relatedContractId === c.id &&
            (paymentType === "ADVANCE" || paymentType === "CONTRACT_PAYMENT")
          );
        }).reduce((sum, p) => sum + p.amount, 0);
        const paidInRange = payments
          .filter((p) => {
            const paymentType: string = p.paymentType;
            return (
              p.relatedContractId === c.id &&
              (paymentType === "ADVANCE" || paymentType === "CONTRACT_PAYMENT")
            );
          })
          .reduce((sum, p) => sum + p.amount, 0);
        const remaining = Math.max(c.estimatedAmount - paidAll, 0);
        totalContractorRemainingAllTime += remaining;
        return {
          contractId: c.id,
          vendorName: vendorMap.get(c.vendorId)?.name ?? "Unknown Vendor",
          contractType: c.contractType,
          status: c.status,
          estimatedAmount: c.estimatedAmount,
          paidInRange,
          paidAllTime: paidAll,
          remainingBalanceAllTime: remaining,
        };
      });

      let totalSupplierOwedAllTime = 0;
      let totalSupplierUnusedAdvanceAllTime = 0;
      const supplierAgreements = DEMO_AGREEMENTS.filter((a) => !a.isDeleted).map((a) => {
        const paidAll = DEMO_PAYMENTS.filter(
          (p) =>
            !p.isDeleted &&
            p.relatedSupplierAgreementId === a.id &&
            (p.paymentType === "ADVANCE" || p.paymentType === "MATERIAL_PAYMENT"),
        ).reduce((sum, p) => sum + p.amount, 0);
        const deliveredAll = DEMO_MATERIAL_RECEIPTS.filter(
          (mr) => !mr.isDeleted && mr.agreementId === a.id,
        ).reduce((sum, mr) => sum + mr.totalAmount, 0);
        const net = paidAll - deliveredAll;
        const balanceType: "UNUSED_ADVANCE" | "AMOUNT_OWED" | "SETTLED" =
          net > 0 ? "UNUSED_ADVANCE" : net < 0 ? "AMOUNT_OWED" : "SETTLED";
        if (net > 0) totalSupplierUnusedAdvanceAllTime += net;
        if (net < 0) totalSupplierOwedAllTime += Math.abs(net);
        return {
          agreementId: a.id,
          vendorName: vendorMap.get(a.vendorId)?.name ?? "Unknown Vendor",
          status: a.status,
          advanceAmount: a.advanceAmount,
          paidAllTime: paidAll,
          materialReceivedAllTime: deliveredAll,
          netBalanceAllTime: net,
          balanceType,
        };
      });

      const familyContributors = computeContributorShares(
        Array.from(contribAgg.entries())
          .map(([userId, agg]) => ({
            userId,
            name: userMap.get(userId)?.name ?? "Demo User",
            email: userMap.get(userId)?.email ?? null,
            paidAmount: agg.paid,
            expenseAmount: agg.expense,
            totalAmount: agg.paid + agg.expense,
            paymentCount: agg.paymentCount,
            expenseCount: agg.expenseCount,
          }))
          .sort((a, b) => b.totalAmount - a.totalAmount),
      );

      const unverifiedPayments = payments
        .filter((p) => p.verificationStatus !== "VERIFIED")
        .map((p) => ({
          id: p.id,
          paymentNo: p.paymentNo,
          date: p.date,
          amount: p.amount,
          paymentType: p.paymentType,
          method: p.method,
          vendorName: vendorMap.get(p.paidToVendorId)?.name ?? null,
          stageName: stageMap.get(p.stageId)?.name ?? null,
          hasReceipt: Boolean(p.receiptId),
        }));

      const unverifiedMaterialReceipts = materialReceipts
        .filter((mr) => mr.verificationStatus !== "VERIFIED")
        .map((mr) => ({
          id: mr.id,
          receiptNo: mr.receiptNo,
          date: mr.date,
          totalAmount: mr.totalAmount,
          quantity: mr.quantity,
          unit: mr.unit,
          vendorName: vendorMap.get(mr.vendorId)?.name ?? null,
          materialName: materialMap.get(mr.materialId)?.name ?? null,
          stageName: stageMap.get(mr.stageId)?.name ?? null,
          hasReceipt: Boolean(mr.receiptId),
        }));

      const missingReceiptPayments = payments
        .filter((p) => !p.receiptId)
        .map((p) => ({
          id: p.id,
          paymentNo: p.paymentNo,
          date: p.date,
          amount: p.amount,
          paymentType: p.paymentType,
          method: p.method,
          vendorName: vendorMap.get(p.paidToVendorId)?.name ?? null,
          stageName: stageMap.get(p.stageId)?.name ?? null,
          verificationStatus: p.verificationStatus,
        }));

      const missingReceiptExpenses = expenses
        .filter((e) => !e.receiptId)
        .map((e) => ({
          id: e.id,
          date: e.date,
          amount: e.amount,
          category: e.category,
          method: e.method,
          stageName: stageMap.get(e.stageId)?.name ?? null,
          notes: e.notes ?? null,
        }));

      const ledger = [
        ...payments.map((p) => ({
          id: p.id,
          type: "PAYMENT" as const,
          reference: p.paymentNo,
          date: p.date,
          category: p.paymentType,
          method: p.method,
          vendorName: vendorMap.get(p.paidToVendorId)?.name ?? null,
          stageName: stageMap.get(p.stageId)?.name ?? null,
          paidByName: userMap.get(p.paidByUserId)?.name ?? "Demo User",
          amount: p.amount,
          verificationStatus: p.verificationStatus,
          hasReceipt: Boolean(p.receiptId),
          notes: p.notes ?? null,
        })),
        ...expenses.map((e) => ({
          id: e.id,
          type: "EXPENSE" as const,
          reference: "EXPENSE",
          date: e.date,
          category: e.category,
          method: e.method,
          vendorName: null,
          stageName: stageMap.get(e.stageId)?.name ?? null,
          paidByName: userMap.get(e.paidByUserId)?.name ?? "Demo User",
          amount: e.amount,
          verificationStatus: null,
          hasReceipt: Boolean(e.receiptId),
          notes: e.notes ?? null,
        })),
      ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

      const summary: ReportSummaryResult = {
        range: {
          fromDate: fromDate ? fromDate.toISOString().slice(0, 10) : null,
          toDate: toDate ? toDate.toISOString().slice(0, 10) : null,
          generatedAt: new Date().toISOString(),
        },
        house: {
          name: DEMO_HOUSE.name,
          location: DEMO_HOUSE.location,
          status: DEMO_HOUSE.status,
          budgetMin: DEMO_HOUSE.budgetMin / 100,
          budgetMax: DEMO_HOUSE.budgetMax / 100,
          workingBudget: DEMO_HOUSE.workingBudget / 100,
        },
        overview: {
          totalPaid,
          totalExpenses,
          totalSpent: totalPaid + totalExpenses,
          totalMaterialDelivered,
          totalAllocatedBudget: DEMO_BUDGETS.filter((b) => !b.isDeleted).reduce(
            (sum, b) => sum + b.plannedAmount,
            0,
          ),
          paymentCount: payments.length,
          expenseCount: expenses.length,
          materialReceiptCount: materialReceipts.length,
          unverifiedPaymentCount: unverifiedPayments.length,
          unverifiedPaymentAmount: unverifiedPayments.reduce((s, p) => s + p.amount, 0),
          unverifiedMaterialReceiptCount: unverifiedMaterialReceipts.length,
          unverifiedMaterialReceiptAmount: unverifiedMaterialReceipts.reduce(
            (s, mr) => s + mr.totalAmount,
            0,
          ),
          missingReceiptPaymentCount: missingReceiptPayments.length,
          missingReceiptExpenseCount: missingReceiptExpenses.length,
          totalContractorRemainingAllTime,
          totalSupplierOwedAllTime,
          totalSupplierUnusedAdvanceAllTime,
        },
        stageBreakdown,
        vendorLedger,
        contracts,
        supplierAgreements,
        familyContributors,
        audit: {
          unverifiedPayments,
          unverifiedMaterialReceipts,
          missingReceiptPayments,
          missingReceiptExpenses,
        },
        ledger,
        totalLedgerCount: ledger.length,
        ledgerTruncated: false,
      };

      if (subPath === "/summary") {
        return res
          .status(200)
          .json(successResponse(summary, "Report summary fetched (guest demo)"));
      }

      if (subPath === "/export") {
        const rawType = typeof query.type === "string" ? query.type : "ledger";
        const exportType: ReportExportType = (REPORT_EXPORT_TYPES as readonly string[]).includes(
          rawType,
        )
          ? (rawType as ReportExportType)
          : "ledger";
        const { filename, content } = formatReportExportCsv(summary, exportType);
        res.set({
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="${filename}"`,
          "Cache-Control": "private, no-store",
          "X-Content-Type-Options": "nosniff",
        });
        return res.status(200).send(content);
      }

      throw new ApiError(404, "Report endpoint not found", "ROUTE_NOT_FOUND");
    }
  }
};
