// Common Types
export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    current_page: number;
    from: number;
    last_page: number;
    per_page: number;
    to: number;
    total: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

// User Types
export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  role:
    | "superadmin"
    | "admin"
    | "ketua_rt"
    | "sekretaris"
    | "bendahara"
    | "warga";
  created_at: string;
  updated_at: string;
}

// Member (Warga) Types - synced with table 'warga'
export interface Member {
  id: number;
  nama_lengkap: string; // 1. Nama Lengkap
  nik: string; // 2. NIK
  kk?: string; // 3. Nomor KK
  unit_tinggal?: string; // 4. Unit Tinggal
  status_kepemilikan: "pemilik" | "penyewa"; // 5. Status Kepemilikan
  status_kependudukan: "penduduk" | "non_penduduk"; // 6. Status Kependudukan
  sebagai?: string; // 7. Sebagai
  tempat_lahir?: string; // 8. Tempat Lahir
  tanggal_lahir?: string; // 9. Tanggal Lahir
  usia?: number; // 10. Usia (computed by backend)
  kategori?: string; // 11. Kategori (computed by backend)
  jenis_kelamin: "L" | "P"; // 12. Jenis Kelamin
  agama?: string; // 13. Agama
  status_perkawinan?: string; // 14. Status Perkawinan
  status_dalam_warga?: string; // 15. Status dalam Warga
  pekerjaan?: string; // 16. Pekerjaan
  nomor_whatsapp?: string; // 17. Nomor Whatsapp
  alamat_ktp?: string; // 18. Alamat KTP
  terhubung_aplikasi?: boolean; // 19. Terhubung Aplikasi
  tagihan?: string; // 20. Tagihan
  keterangan?: string; // 21. Keterangan
  is_active: boolean;
  created_at: string;
  updated_at: string;
  family_members?: FamilyMember[];
  familyMembers?: FamilyMember[]; // Backend alias
  bills?: Bill[];
}

export interface FamilyMember {
  id: number;
  warga_id: number;
  nama_lengkap: string;
  hubungan: string;
  jenis_kelamin: "L" | "P";
  nik?: string;
  tanggal_lahir?: string;
  pekerjaan?: string;
  created_at: string;
  updated_at: string;
}

// Bill Types
export interface BillType {
  id: number;
  name: string;
  amount: number;
  description?: string;
  is_recurring: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Bill {
  id: number;
  warga_id: number;
  bill_type_id: number;
  periode: string;
  amount: number;
  paid_amount: number;
  remaining_amount: number;
  status: "pending" | "partial" | "paid" | "overdue";
  due_date: string;
  paid_at?: string;
  payment_proof?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  member?: Member;
  bill_type?: BillType;
}

// Cash Balance Types
export interface CashBalance {
  id: number;
  transaction_date: string;
  type: "income" | "expense";
  category: string;
  description: string;
  amount: number;
  balance: number;
  proof?: string;
  created_by: number;
  created_at: string;
  updated_at: string;
  creator?: User;
}

// Withdrawal Types
export interface BankAccount {
  id: number;
  bank_name: string;
  account_number: string;
  account_name: string;
  is_primary: boolean;
  created_at: string;
  updated_at: string;
}

export interface Withdrawal {
  id: number;
  bank_account_id: number;
  amount: number;
  fee: number;
  net_amount: number;
  purpose: string;
  status: "pending" | "processing" | "completed" | "rejected";
  requested_by: number;
  approved_by?: number;
  processed_by?: number;
  processed_at?: string;
  rejection_reason?: string;
  proof?: string;
  created_at: string;
  updated_at: string;
  bank_account?: BankAccount;
  requester?: User;
  approver?: User;
  processor?: User;
}

// News Types
export interface News {
  id: number;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  image?: string;
  type: "news" | "event" | "announcement";
  status: "draft" | "published" | "archived";
  is_pinned: boolean;
  views: number;
  published_at?: string;
  event_date?: string;
  event_location?: string;
  created_by?: number;
  created_at: string;
  updated_at: string;
}

// Important Number Types
export interface ImportantNumber {
  id: number;
  name: string;
  phone: string;
  whatsapp?: string;
  status: "published" | "archived";
  created_at: string;
  updated_at: string;
}

// Ticket Types
export interface Ticket {
  id: number;
  ticket_number: string;
  warga_id?: number;
  user_id?: number;
  category: string;
  subject: string;
  description: string;
  attachments?: string[];
  priority: "low" | "medium" | "high" | "urgent";
  status: "open" | "in_progress" | "resolved" | "closed";
  assigned_to?: number;
  resolved_at?: string;
  resolution_notes?: string;
  created_at: string;
  updated_at: string;
  member?: Member;
  user?: User;
  assignee?: User;
  replies?: TicketReply[];
}

export interface TicketReply {
  id: number;
  ticket_id: number;
  user_id: number;
  message: string;
  attachments?: string[];
  created_at: string;
  updated_at: string;
  user?: User;
}

// Notification Types
export interface Notification {
  id: number;
  user_id: number;
  title: string;
  message: string;
  type: string;
  link?: string | null;
  read_at?: string | null;
  created_at: string;
  updated_at: string;
}

// Settings Types
export interface RtSettings {
  id: number;
  rt_name: string;
  rt_number: string;
  rw_number: string;
  village: string;
  district: string;
  city: string;
  province: string;
  postal_code?: string;
  address?: string;
  phone?: string;
  email?: string;
  logo?: string;
  nama_ruang_tinggal?: string;
  alamat?: string;
  provinsi?: string;
  kabupaten_kota?: string;
  kecamatan?: string;
  desa_kelurahan?: string;
  kode_pos?: string;
  pin_location?: string;
  ketua_name?: string;
  ketua_phone?: string;
  sekretaris_name?: string;
  sekretaris_phone?: string;
  bendahara_name?: string;
  bendahara_phone?: string;
  bank_name?: string;
  bank_account_number?: string;
  bank_account_name?: string;
  payment_info?: string;
  created_at: string;
  updated_at: string;
}

// Administrator type (from user table)
export interface Administrator {
  id: number;
  name: string;
  fullname?: string;
  email: string;
  phone?: string;
  avatar?: string;
  role: "superadmin" | "admin" | "ketua_rt" | "sekretaris" | "bendahara";
  status: number; // 0=inactive, 1=active, 2=default
  last_login_at?: string;
  created: string;
}

// Address settings (subset of rt_settings)
export interface AddressSettings {
  id?: number;
  nama_ruang_tinggal?: string;
  alamat?: string;
  provinsi?: string;
  kabupaten_kota?: string;
  kecamatan?: string;
  desa_kelurahan?: string;
  kode_pos?: string;
  pin_location?: string;
}

// Settings Bank Account (from bank_accounts table)
export interface SettingsBankAccount {
  id: number;
  bank_name: string;
  account_number: string;
  account_name: string;
  is_primary: boolean;
  created_at: string;
  updated_at: string;
}

// Notification Settings
export interface NotificationSettings {
  id: number;
  user_id: number;
  transaction: boolean;
  user_activity: boolean;
  chat: boolean;
  system_update: boolean;
  created_at: string;
  updated_at: string;
}

// Activity Log
export interface ActivityLog {
  id: number;
  user_id?: number;
  action: string;
  model_type?: string;
  model_id?: number;
  description: string;
  old_values?: any;
  new_values?: any;
  ip_address?: string;
  user_agent?: string;
  user_name?: string;
  user_role?: string;
  created_at: string;
  updated_at: string;
}

// RTSettings alias for hooks compatibility
export type RTSettings = RtSettings;

// Dashboard Types
export interface DashboardStats {
  total_members: number;
  active_members: number;
  total_houses: number;
  cash_balance: number;
  income_this_month: number;
  expense_this_month: number;
  pending_bills: number;
  overdue_bills: number;
  open_tickets: number;
  monthly_income: { month: string; amount: number }[];
  monthly_expense: { month: string; amount: number }[];
  recent_transactions: CashBalance[];
  recent_news: News[];
}
