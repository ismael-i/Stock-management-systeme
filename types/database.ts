export type UserRole = "admin" | "commercial" | "gestionnaire"

export type RequestStatus = "pending" | "approved" | "rejected" | "processing" | "completed" | "cancelled"

export type RequestPriority = "low" | "normal" | "high" | "urgent"

export type AlertType = "low_stock" | "out_of_stock" | "expiring_soon"

export interface Profile {
  id: string
  email: string
  full_name: string
  role: UserRole
  avatar_url?: string
  created_at: string
  updated_at: string
}

export interface Supplier {
  id: string
  name: string
  contact_name?: string
  email?: string
  phone?: string
  address?: string
  created_at: string
  updated_at: string
}

export interface Category {
  id: string
  name: string
  description?: string
  created_at: string
}

export interface Product {
  id: string
  sku: string
  name: string
  description?: string
  category_id?: string
  category?: Category
  unit: string
  min_stock_level: number
  current_stock: number
  unit_price: number
  image_url?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface StockEntry {
  id: string
  product_id: string
  product?: Product
  supplier_id?: string
  supplier?: Supplier
  lot_number?: string
  quantity: number
  unit_cost?: number
  entry_date: string
  expiry_date?: string
  notes?: string
  created_by?: string
  creator?: Profile
  created_at: string
}

export interface StockRequest {
  id: string
  request_number: string
  requested_by: string
  requester?: Profile
  status: RequestStatus
  priority: RequestPriority
  reason?: string
  notes?: string
  approved_by?: string
  approver?: Profile
  approved_at?: string
  rejection_reason?: string
  items?: StockRequestItem[]
  created_at: string
  updated_at: string
}

export interface StockRequestItem {
  id: string
  request_id: string
  product_id: string
  product?: Product
  requested_quantity: number
  approved_quantity?: number
  delivered_quantity: number
  created_at: string
}

export interface StockExit {
  id: string
  request_id?: string
  request?: StockRequest
  request_item_id?: string
  product_id: string
  product?: Product
  quantity: number
  exit_date: string
  confirmed_by?: string
  confirmer?: Profile
  notes?: string
  created_at: string
}

export interface AuditLog {
  id: string
  user_id?: string
  user?: Profile
  action: string
  entity_type: string
  entity_id?: string
  old_values?: Record<string, unknown>
  new_values?: Record<string, unknown>
  ip_address?: string
  user_agent?: string
  created_at: string
}

export interface StockAlert {
  id: string
  product_id: string
  product?: Product
  alert_type: AlertType
  message: string
  is_read: boolean
  resolved_at?: string
  created_at: string
}

export interface DashboardStats {
  totalProducts: number
  lowStockProducts: number
  pendingRequests: number
  totalValue: number
  recentExits: StockExit[]
  recentEntries: StockEntry[]
  topProducts: { product: Product; total_exits: number }[]
}
