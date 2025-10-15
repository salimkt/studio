// This file will be used for data types and fetching logic.
export type Invoice = {
  id: number;
  user_id: string;
  customer_name: string;
  amount: number;
  status: 'paid' | 'unpaid' | 'overdue';
  due_date: string;
  created_at: string;
};
