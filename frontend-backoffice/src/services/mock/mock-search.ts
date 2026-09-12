export type SearchCategory =
  | 'Products'
  | 'Orders'
  | 'Customers'
  | 'Suppliers'
  | 'Employees'
  | 'Purchase orders'
  | 'Inventory documents';

export interface SearchEntry {
  id: string;
  label: string;
  meta: string;
  category: SearchCategory;
  path: string;
}

/**
 * Client-side index for the command palette.
 *
 * Once the backend exposes search, this becomes a debounced request; the
 * palette's grouping and keyboard behaviour stay exactly the same.
 */
export const SEARCH_INDEX: SearchEntry[] = [
  { id: 'p1', label: 'Classic Burger', meta: 'Burgers · EGP 200.00', category: 'Products', path: '/catalog/products' },
  { id: 'p2', label: 'Chicken Burger', meta: 'Burgers · EGP 189.00', category: 'Products', path: '/catalog/products' },
  { id: 'p3', label: 'Margherita Pizza', meta: 'Pizza · EGP 200.00', category: 'Products', path: '/catalog/products' },
  { id: 'p4', label: 'Coca Cola 330ml', meta: 'Beverages · EGP 25.00', category: 'Products', path: '/catalog/products' },
  { id: 'p5', label: 'Mineral Water 600ml', meta: 'Beverages · EGP 10.00', category: 'Products', path: '/catalog/products' },
  { id: 'o1', label: 'Order #10482', meta: 'Main Branch · EGP 820.00 · Visa', category: 'Orders', path: '/orders' },
  { id: 'o2', label: 'Order #10481', meta: 'Downtown · EGP 240.00 · Cash', category: 'Orders', path: '/orders' },
  { id: 'o3', label: 'Order #10471', meta: 'Airport · payment declined', category: 'Orders', path: '/orders' },
  { id: 'c1', label: 'Ahmed Mohamed', meta: 'Cairo · 42 orders · EGP 18,240 lifetime', category: 'Customers', path: '/customers' },
  { id: 'c2', label: 'Omar Hassan', meta: 'Giza · 27 orders · EGP 9,150 lifetime', category: 'Customers', path: '/customers' },
  { id: 'c3', label: 'Sara Ali', meta: 'Alexandria · 31 orders · EGP 12,480 lifetime', category: 'Customers', path: '/customers' },
  { id: 's1', label: 'Cairo Foods', meta: 'Dry goods · 5 day lead time', category: 'Suppliers', path: '/purchasing/suppliers' },
  { id: 's2', label: 'Delta Fresh', meta: 'Produce · 2 day lead time', category: 'Suppliers', path: '/purchasing/suppliers' },
  { id: 'e1', label: 'Mona Adel', meta: 'Cashier · Main Branch', category: 'Employees', path: '/workforce/employees' },
  { id: 'e2', label: 'Youssef Kamal', meta: 'Kitchen · Downtown', category: 'Employees', path: '/workforce/employees' },
  { id: 'po1', label: 'PO #10482', meta: 'Cairo Foods · EGP 24,600 · awaiting approval', category: 'Purchase orders', path: '/purchasing/orders' },
  { id: 'po2', label: 'PO #10476', meta: 'Delta Fresh · EGP 8,240 · sent', category: 'Purchase orders', path: '/purchasing/orders' },
  { id: 'i1', label: 'Stock adjustment ADJ-2214', meta: 'Warehouse A · variance 4.2%', category: 'Inventory documents', path: '/inventory/adjustments' },
  { id: 'i2', label: 'Transfer TR-1091', meta: 'Main Branch → Airport · 18 lines', category: 'Inventory documents', path: '/inventory/transfers' },
];

export const SEARCH_CATEGORY_ORDER: SearchCategory[] = [
  'Products',
  'Orders',
  'Customers',
  'Suppliers',
  'Purchase orders',
  'Inventory documents',
  'Employees',
];
