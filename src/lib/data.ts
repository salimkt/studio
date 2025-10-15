export type Invoice = {
  id: number;
  user_id: string;
  customer_id: number;
  customer_name: string;
  amount: number;
  status: 'paid' | 'pending' | 'overdue';
  due_date: string;
  created_at: string;
};

export type Customer = {
  id: number;
  user_id: string;
  name: string;
  email: string;
  created_at: string;
};
