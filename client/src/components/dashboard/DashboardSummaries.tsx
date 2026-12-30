import { ArrowRight, Building2, CreditCard, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type {
  ContractorSummary,
  FamilyPayment,
  SupplierSummary,
} from "@/features/dashboard/dashboard.types";

function MiniMetric({ label, value, to }: { label: string; value: string; to: string }) {
  return (
    <Link
      to={to}
      className="group min-w-0 rounded-xl border border-border/70 bg-muted/35 p-3 transition-colors hover:border-brand/40 hover:bg-muted/60 sm:p-3.5"
    >
      <p className="break-words text-xs font-medium text-muted-foreground group-hover:text-foreground">
        {label}
      </p>
      <p className="tabular-nums mt-1 break-words text-sm font-semibold text-foreground sm:text-base">
        {value}
      </p>
    </Link>
  );
}

export function DashboardSummaries({
  suppliers,
  contractors,
  familyPayments,
  formatCurrency,
}: {
  suppliers: SupplierSummary;
  contractors: ContractorSummary;
  familyPayments: FamilyPayment[];
  formatCurrency: (amount: number) => string;
}) {
  return (
    <div className="space-y-5">
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Suppliers */}
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0">
            <div className="min-w-0">
              <CardTitle>Supplier summary</CardTitle>
              <CardDescription>
                {suppliers.totalSuppliers} active{" "}
                {suppliers.totalSuppliers === 1 ? "supplier" : "suppliers"} · Payments vs materials received
              </CardDescription>
            </div>
            <Link
              to="/supplier-agreements"
              className="inline-flex min-h-10 shrink-0 items-center gap-1 rounded-lg border border-border px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:min-h-9"
            >
              <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
              Agreements
            </Link>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-2.5 min-[400px]:grid-cols-2 sm:gap-3">
              <MiniMetric
                label="Paid"
                value={formatCurrency(suppliers.totalPaid)}
                to="/payments?paymentType=MATERIAL_PAYMENT"
              />
              <MiniMetric
                label="Material received"
                value={formatCurrency(suppliers.totalMaterialReceived)}
                to="/material-receipts"
              />
              <MiniMetric
                label="Unused advances"
                value={formatCurrency(suppliers.totalUnusedAdvance)}
                to="/supplier-agreements?status=ACTIVE"
              />
              <MiniMetric
                label="Amount owed"
                value={formatCurrency(suppliers.totalAmountOwed)}
                to="/supplier-agreements?status=ACTIVE"
              />
            </div>

            {suppliers.balances.length > 0 ? (
              <div className="space-y-2.5">
                {suppliers.balances.map((supplier) => {
                  const isAdvance = supplier.balanceType === "UNUSED_ADVANCE";
                  const isSettled = supplier.balance === 0;
                  return (
                    <Link
                      key={supplier.vendorId}
                      to={`/supplier-agreements?vendorId=${encodeURIComponent(supplier.vendorId)}`}
                      className="group flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-background px-3 py-2.5 transition-all hover:border-brand/40 hover:bg-muted/30 sm:gap-3 sm:px-3.5"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="break-words text-sm font-semibold text-foreground group-hover:text-brand">
                          {supplier.vendor.name}
                        </p>
                        <div className="mt-1 flex items-center gap-2">
                          <Badge
                            variant={
                              isSettled ? "neutral" : isAdvance ? "info" : "warning"
                            }
                          >
                            {isSettled
                              ? "Settled"
                              : isAdvance
                                ? "Unused advance"
                                : "Amount owed"}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <p className="tabular-nums text-sm font-bold text-foreground">
                          {formatCurrency(supplier.balance)}
                        </p>
                        <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-brand" aria-hidden="true" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                No material supplier balances yet.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Contractors */}
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0">
            <div className="min-w-0">
              <CardTitle>Contractor summary</CardTitle>
              <CardDescription>
                {contractors.totalContracts}{" "}
                {contractors.totalContracts === 1 ? "contract" : "contracts"} · Value and outstanding balances
              </CardDescription>
            </div>
            <Link
              to="/contracts"
              className="inline-flex min-h-10 shrink-0 items-center gap-1 rounded-lg border border-border px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:min-h-9"
            >
              <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
              Contracts
            </Link>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-2.5 min-[400px]:grid-cols-2 sm:gap-3">
              <MiniMetric
                label="Contract value"
                value={formatCurrency(contractors.totalContractValue)}
                to="/contracts?status=ACTIVE"
              />
              <MiniMetric
                label="Outstanding"
                value={formatCurrency(contractors.totalOutstanding)}
                to="/contracts?status=ACTIVE"
              />
              <MiniMetric
                label="Total contracts"
                value={String(contractors.totalContracts)}
                to="/contracts"
              />
              <MiniMetric
                label="Paid"
                value={formatCurrency(contractors.totalPaid)}
                to="/payments?paymentType=CONTRACT_PAYMENT"
              />
            </div>

            {contractors.balances.length > 0 ? (
              <div className="space-y-2.5">
                {contractors.balances.map((contract) => (
                  <Link
                    key={contract.contractId}
                    to={`/contracts?open=${encodeURIComponent(contract.contractId)}`}
                    className="group flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-background px-3 py-2.5 transition-all hover:border-brand/40 hover:bg-muted/30 sm:gap-3 sm:px-3.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="break-words text-sm font-semibold text-foreground group-hover:text-brand">
                        {contract.vendor?.name ?? "Vendor unavailable"}
                      </p>
                      <p className="mt-0.5 break-words text-xs text-muted-foreground">
                        {contract.contractType.replaceAll("_", " ")} · {contract.status}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <div className="text-right">
                        <p className="tabular-nums text-sm font-bold text-foreground">
                          {formatCurrency(contract.outstanding)}
                        </p>
                        <p className="text-xs text-muted-foreground">outstanding</p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-brand" aria-hidden="true" />
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                No active contractor agreements yet.
              </p>
            )}
          </CardContent>
        </Card>
      </section>

      {familyPayments.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0">
            <div className="min-w-0">
              <CardTitle>Family payment contributions</CardTitle>
              <CardDescription>
                Payments recorded by household members in the selected range. Click a member to view their payments.
              </CardDescription>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
              <Users className="h-4 w-4" aria-hidden="true" />
            </span>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {familyPayments.map((member, index) => {
                const href = member.userId
                  ? `/payments?paidByUserId=${encodeURIComponent(member.userId)}`
                  : "/payments";
                return (
                  <Link
                    key={member.userId ?? `member-${index}`}
                    to={href}
                    className="group flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/25 px-4 py-3 transition-all hover:border-brand/40 hover:bg-muted/50"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground group-hover:text-brand">
                        {member.user?.name ?? "Household member"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {member.paymentCount}{" "}
                        {member.paymentCount === 1 ? "payment" : "payments"}
                      </p>
                    </div>
                    <p className="tabular-nums shrink-0 text-sm font-bold text-foreground">
                      {formatCurrency(member.amount)}
                    </p>
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
