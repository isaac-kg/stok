"use client";

import { useState } from "react";
import { Landmark, ShieldCheck } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Loader from "@/components/shared/loader";
import {
  useApproveStokvelBankingDetailsMutation,
  useGetStokvelBankingDetailsQuery,
  useSubmitStokvelBankingDetailsMutation,
} from "@/features/stokvel/stokvel-api";
import type {
  StokvelBankingDetails,
  StokvelBankingDetailsInput,
} from "@/features/stokvel/model/types";
import { toast } from "sonner";

const BANK_BRANCH_CODES: Record<string, string> = {
  "Absa Bank": "632005",
  "African Bank": "430000",
  "Bank Zero": "888000",
  "Bidvest Bank": "462005",
  "Capitec Bank (Personal)": "470010",
  "Capitec Business": "450105",
  "Discovery Bank": "679000",
  "FNB (First National Bank)": "250655",
  "GoTyme Bank (formerly TymeBank)": "678910",
  "Investec Bank": "580105",
  Nedbank: "198765",
  "Old Mutual": "462005",
  Postbank: "460005",
  "RMB Private Bank": "222026",
  "Standard Bank": "051001",
};

const ACCOUNT_TYPES = [
  "Current / Cheque Account",
  "Entry-Level / Pay-As-You-Transact Account",
  "Student / Youth Account",
  "Senior / Pensioner Account",
  "Private / Wealth Banking Account",
  "Instant Access Savings Account",
  "Notice Deposit Account (e.g., 7-day, 32-day)",
  "Fixed Deposit Account",
  "Money Market Account",
  "Tax-Free Savings Account (TFSA)",
  "Stokvel / Group Savings Account",
  "Credit Card Account",
  "Overdraft Facility",
  "Revolving Credit / Personal Loan Account",
  "Sole Proprietor / Freelancer Account",
  "Business Current Account (Pty Ltd / CC)",
  "Trust / Estate Account",
  "Non-Resident Account",
  "Foreign Currency Account (e.g., USD, EUR, GBP)",
];

interface BankingFormState extends StokvelBankingDetailsInput {
  branchCode: string;
}

const EMPTY_DETAILS: BankingFormState = {
  bankName: "",
  accountNumber: "",
  accountType: "",
  branchCode: "",
};

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  stokvelId: string;
  stokvelName: string;
}

function errorMessage(error: unknown): string | undefined {
  if (!error || typeof error !== "object" || !("data" in error))
    return undefined;
  const data = error.data;
  if (!data || typeof data !== "object" || !("message" in data))
    return undefined;
  return typeof data.message === "string" ? data.message : undefined;
}

function DetailsList({
  details,
}: {
  details: StokvelBankingDetails;
}): React.ReactElement {
  const items = [
    ["Bank", details.bankName],
    ["Account holder", details.accountHolderName],
    ["Account number", details.accountNumber],
    ["Branch code", details.branchCode],
    ["Account type", details.accountType],
  ];

  return (
    <dl className="grid gap-3 sm:grid-cols-2">
      {items.map(([label, value]) => (
        <div key={label} className="min-w-0 rounded-lg bg-slate-50 p-3">
          <dt className="text-xs font-medium text-slate-500">{label}</dt>
          <dd className="mt-1 break-words text-sm font-semibold text-slate-900">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default function StokvelBankingModal({
  open,
  onOpenChange,
  stokvelId,
  stokvelName,
}: Props): React.ReactElement {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<BankingFormState>(EMPTY_DETAILS);
  const { data, isLoading, isError, refetch } =
    useGetStokvelBankingDetailsQuery(stokvelId, { skip: !open });
  const [submitDetails, { isLoading: isSubmitting }] =
    useSubmitStokvelBankingDetailsMutation();
  const [approveDetails, { isLoading: isApproving }] =
    useApproveStokvelBankingDetailsMutation();

  function handleClose(nextOpen: boolean): void {
    onOpenChange(nextOpen);
    if (!nextOpen) {
      setIsFormOpen(false);
      setForm(EMPTY_DETAILS);
    }
  }

  function handleChange(event: React.ChangeEvent<HTMLInputElement>): void {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();
    try {
      await submitDetails({
        stokvelId,
        details: {
          bankName: form.bankName,
          accountNumber: form.accountNumber,
          accountType: form.accountType,
        },
      }).unwrap();
      setIsFormOpen(false);
      setForm(EMPTY_DETAILS);
      toast.success("Banking details submitted for approval");
    } catch (error: unknown) {
      toast.error(errorMessage(error) ?? "Could not submit banking details");
    }
  }

  async function handleApprove(): Promise<void> {
    try {
      await approveDetails(stokvelId).unwrap();
      toast.success("Banking details approval recorded");
    } catch (error: unknown) {
      toast.error(errorMessage(error) ?? "Could not approve banking details");
    }
  }

  const pending = data?.isAdmin ? data.pendingBankingDetails : null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <div className="border-b border-slate-100 bg-gradient-to-br from-emerald-50 via-white to-teal-50/60 px-6 pb-5 pt-6">
          <DialogHeader className="space-y-3">
            <div className="hidden h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 sm:flex">
              <Landmark className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-xl tracking-tight text-slate-900">
                {stokvelName} banking details
              </DialogTitle>
              <DialogDescription className="mt-1.5 text-slate-500">
                Approved account details for stokvel payments.
              </DialogDescription>
            </div>
          </DialogHeader>
        </div>

        <div className="space-y-5 px-6 py-5">
          {isLoading ? (
            <Loader message="Loading banking details…" />
          ) : isError ? (
            <div className="space-y-3 rounded-lg border border-red-200 bg-red-50 p-4">
              <p className="text-sm text-red-700">
                Banking details could not be loaded.
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={() => void refetch()}
              >
                Try again
              </Button>
            </div>
          ) : (
            <>
              {data?.bankingDetails ? (
                <section className="space-y-3">
                  <h3 className="font-semibold text-slate-900">
                    Approved banking details
                  </h3>
                  <DetailsList details={data.bankingDetails} />
                </section>
              ) : (
                <p className="rounded-lg border border-dashed border-slate-300 p-4 text-sm text-slate-600">
                  No banking details have been approved for this stokvel yet.
                </p>
              )}

              {pending && (
                <section className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4">
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-slate-900">
                        Banking proposal awaiting approval
                      </h3>
                      <p className="mt-1 text-sm text-slate-600">
                        Status:{" "}
                        <span className="font-semibold capitalize">
                          {pending.status}
                        </span>
                        . Submitted by {pending.proposedByName}.{" "}
                        {pending.approvalsReceived} of{" "}
                        {pending.approvalsRequired} other administrators have
                        approved.
                      </p>
                    </div>
                  </div>
                  <DetailsList details={pending.details} />
                  {pending.canApprove ? (
                    <Button
                      type="button"
                      onClick={() => void handleApprove()}
                      disabled={isApproving}
                    >
                      {isApproving ? "Approving…" : "Approve banking details"}
                    </Button>
                  ) : pending.approvedByMe ? (
                    <p className="text-sm font-medium text-emerald-800">
                      Your approval has been recorded.
                    </p>
                  ) : (
                    <p className="text-sm text-slate-600">
                      You submitted this proposal and cannot approve it
                      yourself.
                    </p>
                  )}
                </section>
              )}

              {data?.isAdmin && (
                <div className="space-y-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      if (isFormOpen) {
                        setIsFormOpen(false);
                        return;
                      }
                      const source = pending?.details ?? data.bankingDetails;
                      setForm(
                        source
                          ? {
                              bankName: source.bankName,
                              accountNumber: source.accountNumber,
                              accountType: source.accountType,
                              branchCode: source.branchCode,
                            }
                          : EMPTY_DETAILS,
                      );
                      setIsFormOpen(true);
                    }}
                  >
                    {isFormOpen
                      ? "Cancel banking details form"
                      : pending
                        ? "Replace pending proposal"
                        : data.bankingDetails
                          ? "Propose banking details update"
                          : "Add banking details"}
                  </Button>
                  {pending && (
                    <p className="text-sm text-slate-500">
                      Replacing this proposal resets its approvals and notifies
                      the other administrators again.
                    </p>
                  )}
                  {!pending && data.activeOtherAdminCount < 2 && (
                    <p className="text-sm text-slate-500">
                      You can submit the proposal now, but two other active
                      administrators must approve it before members can see the
                      details. This stokvel currently has{" "}
                      {data.activeOtherAdminCount} other active administrator
                      {data.activeOtherAdminCount === 1 ? "" : "s"}.
                    </p>
                  )}
                </div>
              )}

              {isFormOpen && (
                <form
                  onSubmit={handleSubmit}
                  className="space-y-4 rounded-xl border border-slate-200 p-4"
                >
                  <div>
                    <h3 className="font-semibold text-slate-900">
                      Submit banking details
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      The details will only become visible to members after
                      approval by two other active administrators.
                    </p>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="banking-bankName">Bank</Label>
                      <select
                        id="banking-bankName"
                        required
                        value={form.bankName}
                        onChange={(event) => {
                          const bankName = event.target.value;
                          setForm((current) => ({
                            ...current,
                            bankName,
                            branchCode: BANK_BRANCH_CODES[bankName] ?? "",
                          }));
                        }}
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:border-primary"
                      >
                        <option value="" disabled>
                          Select a bank
                        </option>
                        {Object.entries(BANK_BRANCH_CODES).map(([name]) => (
                          <option key={name} value={name}>
                            {name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="banking-accountHolder">
                        Account holder
                      </Label>
                      <Input
                        id="banking-accountHolder"
                        value={stokvelName}
                        readOnly
                        aria-readonly="true"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="banking-accountNumber">
                        Account number
                      </Label>
                      <Input
                        id="banking-accountNumber"
                        name="accountNumber"
                        value={form.accountNumber}
                        onChange={handleChange}
                        placeholder="Account number"
                        required
                        autoComplete="off"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="banking-branchCode">Branch code</Label>
                      <Input
                        id="banking-branchCode"
                        value={form.branchCode}
                        placeholder="Select a bank"
                        readOnly
                        aria-readonly="true"
                      />
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="banking-accountType">Account type</Label>
                      <select
                        id="banking-accountType"
                        required
                        value={form.accountType}
                        onChange={(event) => {
                          const accountType = event.target.value;
                          setForm((current) => ({ ...current, accountType }));
                        }}
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:border-primary"
                      >
                        <option value="" disabled>
                          Select an account type
                        </option>
                        {ACCOUNT_TYPES.map((accountType) => (
                          <option key={accountType} value={accountType}>
                            {accountType}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isSubmitting}
                      onClick={() => setIsFormOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={isSubmitting}>
                      {isSubmitting ? "Submitting…" : "Submit for approval"}
                    </Button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
