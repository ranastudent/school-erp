// Types for the student/guardian fee statement and online payment. Safe anywhere.
export type InvoiceStatus = "PAID" | "PARTIAL" | "UNPAID" | "CANCELLED";
export type InvoiceView = {
  id: string;
  invoiceNo: string;
  title: string;
  dueOn: string;
  amount: number;
  paid: number;
  waived: number;
  due: number;
  status: InvoiceStatus;
  overdue: boolean;
};
export type Statement = { studentId: string; totals: { invoiced: number; paid: number; waived: number; due: number }; invoices: InvoiceView[] };
export type PaymentConfig = { enabled: boolean; sandbox: boolean; minAmount: number; demoRevertMinutes: number };
export type OnlinePaymentStatus = "INITIATED" | "SUCCESS" | "FAILED" | "CANCELLED" | "REVERTED";
export type OnlinePaymentView = {
  tranId: string;
  status: OnlinePaymentStatus;
  amount: number;
  receiptNo: string | null;
  sandbox: boolean;
  isDemo: boolean;
  invoice: { id: string; invoiceNo: string; title: string };
};
