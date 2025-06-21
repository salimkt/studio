export type Product = {
  id: string;
  name: string;
  sku: string;
  category: string;
  stock: number;
  price: number;
  status: "In Stock" | "Low Stock" | "Out of Stock";
};

export const products: Product[] = [
  { id: "PROD001", name: "Wireless Mouse", sku: "WM-101", category: "Electronics", stock: 150, price: 25.99, status: "In Stock" },
  { id: "PROD002", name: "Mechanical Keyboard", sku: "MK-202", category: "Electronics", stock: 80, price: 79.99, status: "In Stock" },
  { id: "PROD003", name: "USB-C Hub", sku: "UH-303", category: "Accessories", stock: 25, price: 39.99, status: "Low Stock" },
  { id: "PROD004", name: "4K Webcam", sku: "WC-404", category: "Electronics", stock: 0, price: 129.99, status: "Out of Stock" },
  { id: "PROD005", name: "Ergonomic Chair", sku: "EC-505", category: "Furniture", stock: 40, price: 299.99, status: "In Stock" },
  { id: "PROD006", name: "Standing Desk", sku: "SD-606", category: "Furniture", stock: 15, price: 499.99, status: "Low Stock" },
  { id: "PROD007", name: "Laptop Stand", sku: "LS-707", category: "Accessories", stock: 200, price: 19.99, status: "In Stock" },
];

export type Purchase = {
  id: string;
  vendor: string;
  date: string;
  total: number;
  status: "Draft" | "Issued" | "Received" | "Closed";
}

export const purchases: Purchase[] = [
  { id: "PO-001", vendor: "Tech Supplies Inc.", date: "2023-10-01", total: 1500.00, status: "Received" },
  { id: "PO-002", vendor: "Office Goods Co.", date: "2023-10-05", total: 750.50, status: "Closed" },
  { id: "PO-003", vendor: "Global Electronics", date: "2023-10-12", total: 3200.75, status: "Issued" },
  { id: "PO-004", vendor: "Tech Supplies Inc.", date: "2023-10-15", total: 800.00, status: "Draft" },
];

export type Sale = {
  id: string;
  customer: string;
  date: string;
  total: number;
  status: "Draft" | "Confirmed" | "Fulfilled" | "Invoiced";
}

export const sales: Sale[] = [
  { id: "SO-101", customer: "Creative Minds LLC", date: "2023-10-02", total: 349.95, status: "Invoiced" },
  { id: "SO-102", customer: "Innovate Corp", date: "2023-10-06", total: 1299.99, status: "Fulfilled" },
  { id: "SO-103", customer: "Design Studio Pro", date: "2023-10-14", total: 79.99, status: "Confirmed" },
  { id: "SO-104", customer: "Creative Minds LLC", date: "2023-10-18", total: 25.99, status: "Draft" },
];

export type User = {
  id: string;
  name: string;
  email: string;
  role: "Admin" | "Sales Manager" | "Warehouse Staff" | "Viewer";
  lastLogin: string;
}

export const users: User[] = [
    { id: "USR001", name: "Alice Johnson", email: "alice@invenzo.com", role: "Admin", lastLogin: "2 hours ago" },
    { id: "USR002", name: "Bob Williams", email: "bob@invenzo.com", role: "Sales Manager", lastLogin: "30 minutes ago" },
    { id: "USR003", name: "Charlie Brown", email: "charlie@invenzo.com", role: "Warehouse Staff", lastLogin: "8 hours ago" },
    { id: "USR004", name: "Diana Prince", email: "diana@invenzo.com", role: "Viewer", lastLogin: "1 day ago" },
];

export type Activity = {
  id: string;
  user: string;
  action: string;
  timestamp: string;
}

export const recentActivities: Activity[] = [
  { id: "ACT001", user: "Alice Johnson", action: "created Purchase Order PO-004", timestamp: "1 hour ago" },
  { id: "ACT002", user: "Bob Williams", action: "updated Sales Order SO-103 to Confirmed", timestamp: "2 hours ago" },
  { id: "ACT003", user: "Charlie Brown", action: "adjusted stock for WM-101 (-2 damaged)", timestamp: "4 hours ago" },
  { id: "ACT004", user: "Alice Johnson", action: "added new product Standing Desk (SD-606)", timestamp: "1 day ago" },
];

export const salesData = [
  { month: "Jan", sales: 4000 },
  { month: "Feb", sales: 3000 },
  { month: "Mar", sales: 5000 },
  { month: "Apr", sales: 4500 },
  { month: "May", sales: 6000 },
  { month: "Jun", sales: 5500 },
];
