import { api, type Paginated } from "../http";

/**
 * حسابداری — docs/api/backoffice.md § Accounting.
 * خواندن: `accounting.view`، نوشتن: `accounting.manage`. مبالغ همه تومان صحیح.
 */

export type FinanceAccountKind = "cash" | "bank" | "gateway";
export type FinanceTxnType = "income" | "expense" | "transfer";
export type FinanceTxnSource = "manual" | "order_sale" | "order_refund";
export type PaymentMethodCode = "online" | "cash";

export type FinanceAccount = {
  id: string;
  title: string;
  kind: FinanceAccountKind;
  accountNumber: string | null;
  openingBalance: number;
  /** موجودی اولیه + درآمد − هزینه − انتقال خروجی + انتقال ورودی */
  balance: number;
  /** درآمد سفارش‌های پرداخت‌شده با این روش روی این حساب ثبت می‌شود */
  salesPaymentMethod: PaymentMethodCode | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
};

export type AccountInput = {
  title: string;
  kind: FinanceAccountKind;
  accountNumber: string | null;
  openingBalance: number;
  salesPaymentMethod: PaymentMethodCode | null;
  isActive: boolean;
  sortOrder: number;
};

export type FinanceCategory = {
  id: string;
  title: string;
  type: "income" | "expense";
  /** false یعنی پول جابه‌جا می‌شود ولی در سود و زیان حساب نمی‌شود (مثل خرید کالا) */
  affectsProfit: boolean;
  isSystem: boolean;
  systemKey: string | null;
  isActive: boolean;
  sortOrder: number;
};

export type CategoryInput = {
  title: string;
  type: "income" | "expense";
  affectsProfit: boolean;
  isActive: boolean;
  sortOrder: number;
};

export type FinanceTransaction = {
  id: string;
  type: FinanceTxnType;
  source: FinanceTxnSource;
  amount: number;
  occurredAt: string;
  description: string | null;
  reference: string | null;
  account: { id: string; title: string } | null;
  toAccount: { id: string; title: string } | null;
  category: { id: string; title: string; type: FinanceTxnType } | null;
  orderId: string | null;
  orderNumber: string | null;
  /** فقط تراکنش‌های دستی قابل ویرایش/حذف‌اند */
  editable: boolean;
  createdAt: string;
  updatedAt: string;
};

export type TransactionInput = {
  type: FinanceTxnType;
  amount: number;
  accountId: string;
  toAccountId: string | null;
  categoryId: string | null;
  /** ISO */
  occurredAt: string;
  description: string | null;
  reference: string | null;
};

export type TransactionFilters = {
  from?: string;
  to?: string;
  type?: FinanceTxnType;
  source?: FinanceTxnSource;
  accountId?: string;
  categoryId?: string;
  q?: string;
};

export type TransactionList = Paginated<FinanceTransaction> & {
  totals: Record<FinanceTxnType, number>;
};

export type CategoryAmount = { categoryId: string | null; title: string; amount: number };
type CategoryGroup = { total: number; byCategory: CategoryAmount[] };

export type ProfitLoss = {
  from: string;
  to: string;
  sales: { gross: number; refunds: number; net: number; orderCount: number };
  cogs: { amount: number; linesWithoutCost: number };
  grossProfit: number;
  otherIncome: CategoryGroup;
  expenses: CategoryGroup;
  netProfit: number;
  nonProfitExpenses: CategoryGroup;
  nonProfitIncome: CategoryGroup;
  cashFlow: {
    granularity: "day" | "month";
    /** key = تاریخ شمسی با ارقام لاتین: `1405/08/23` یا `1405/08` */
    buckets: Array<{ key: string; income: number; expense: number; net: number }>;
  };
};

export type SyncResult = { scanned: number; salesPosted: number; refundsPosted: number };

const BASE = "/backoffice/accounting";

export function listAccounts(): Promise<FinanceAccount[]> {
  return api.get(`${BASE}/accounts`);
}
export function createAccount(input: AccountInput): Promise<FinanceAccount> {
  return api.post(`${BASE}/accounts`, input);
}
export function updateAccount(id: string, input: Partial<AccountInput>): Promise<FinanceAccount> {
  return api.patch(`${BASE}/accounts/${id}`, input);
}
export function removeAccount(id: string): Promise<void> {
  return api.delete(`${BASE}/accounts/${id}`);
}

export function listCategories(type?: "income" | "expense"): Promise<FinanceCategory[]> {
  return api.get(`${BASE}/categories`, { query: { type } });
}
export function createCategory(input: CategoryInput): Promise<FinanceCategory> {
  return api.post(`${BASE}/categories`, input);
}
export function updateCategory(
  id: string,
  input: Partial<CategoryInput>,
): Promise<FinanceCategory> {
  return api.patch(`${BASE}/categories/${id}`, input);
}
export function removeCategory(id: string): Promise<void> {
  return api.delete(`${BASE}/categories/${id}`);
}

export function listTransactions(
  filters: TransactionFilters & { skip: number; take: number },
): Promise<TransactionList> {
  return api.get(`${BASE}/transactions`, { query: filters });
}
export function exportTransactions(filters: TransactionFilters): Promise<string> {
  return api.get(`${BASE}/transactions/export`, { query: filters, responseType: "text" });
}
export function getTransaction(id: string): Promise<FinanceTransaction> {
  return api.get(`${BASE}/transactions/${id}`);
}
export function createTransaction(input: TransactionInput): Promise<FinanceTransaction> {
  return api.post(`${BASE}/transactions`, input);
}
export function updateTransaction(
  id: string,
  input: Partial<TransactionInput>,
): Promise<FinanceTransaction> {
  return api.patch(`${BASE}/transactions/${id}`, input);
}
export function removeTransaction(id: string): Promise<void> {
  return api.delete(`${BASE}/transactions/${id}`);
}

export function syncOrders(): Promise<SyncResult> {
  return api.post(`${BASE}/sync-orders`);
}

export function profitLoss(range: { from: string; to: string }): Promise<ProfitLoss> {
  return api.get(`${BASE}/reports/profit-loss`, { query: range });
}
export function exportProfitLoss(range: { from: string; to: string }): Promise<string> {
  return api.get(`${BASE}/reports/profit-loss/export`, { query: range, responseType: "text" });
}
