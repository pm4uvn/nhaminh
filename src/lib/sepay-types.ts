export interface SyncedTransaction {
  id: string;
  date: string; // ISO date (yyyy-mm-dd)
  amount: number;
  content: string;
  bankBrandName: string;
  accountNumber: string;
}
