import { Building2, CreditCard, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type {
  ContractorSummary,
  FamilyPayment,
  SupplierSummary,
} from "@/features/dashboard/dashboard.types";

function MiniMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-xl border border-border/70 bg-muted/35 p-3.5">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="tabular-nums mt-1 break-words text-sm font-semibold text-foreground sm:text-base">
        {value}
      </p>
    </div>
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
            <div className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2">
              <MiniMetric label="Paid" value={formatCurrency(suppliers.totalPaid)} />
              <MiniMetric label="Material received" value={formatCurrency(suppliers.totalMaterialReceived)} />
              <MiniMetric label="Unused advances" value={formatCurrency(suppliers.totalUnusedAdvance)} />
              <MiniMetric label="Amount owed" value={formatCurrency(suppliers.totalAmountOwed)} />
            </div>

            {suppliers.balances.length > 0 ? (
              <div className="space-y-2.5">
                {suppliers.balances.map((supplier) => {
                  const isAdvance = supplier.balanceType === "UNUSED_ADVANCE";
                  const isSettled = supplier.balance === 0;
                  return (
                    <div
                      key={supplier.vendorId}
                      className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-border bg-background px-3.5 py-2.5 sm:flex-nowrap sm:gap-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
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
                      <p className="tabular-nums shrink-0 text-sm font-bold text-foreground">
                        {formatCurrency(supplier.balance)}
                      </p>
                    </div>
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
            <div className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2">
              <MiniMetric label="Contract value" value={formatCurrency(contractors.totalContractValue)} />
              <MiniMetric label="Outstanding" value={formatCurrency(contractors.totalOutstanding)} />
              <MiniMetric label="Total contracts" value={String(contractors.totalContracts)} />
              <MiniMetric label="Paid" value={formatCurrency(contractors.totalPaid)} />
            </div>

            {contractors.balances.length > 0 ? (
              <div className="space-y-2.5">
                {contractors.balances.map((contract) => (
                  <div
                    key={contract.contractId}
                    className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-border bg-background px-3.5 py-2.5 sm:flex-nowrap sm:gap-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {contract.vendor?.name ?? "Vendor unavailable"}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {contract.contractType.replaceAll("_", " ")} · {contract.status}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="tabular-nums text-sm font-bold text-foreground">
                        {formatCurrency(contract.outstanding)}
                      </p>
                      <p className="text-xs text-muted-foreground">outstanding</p>
                    </div>
                  </div>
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
                Payments recorded by household members in the selected range.
              </CardDescription>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
              <Users className="h-4 w-4" aria-hidden="true" />
            </span>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {familyPayments.map((member, index) => (
                <div
                  key={member.userId ?? `member-${index}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/25 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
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
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
