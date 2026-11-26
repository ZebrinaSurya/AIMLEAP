export type LeadStatus = 'new' | 'contacted' | 'in_progress' | 'qualified' | 'converted' | 'lost';

export interface LeadNote {
  id: string;
  date: string;
  author: string;
  content: string;
}

export interface Lead {
  id: number;
  name: string;
  email: string;
  phone: string;
  company: string;
  service_id: number;
  service_name: string;
  status: LeadStatus;
  estimated_value: number;
  source: string;
  notes: LeadNote[];
  created_at: string;
  date_formatted?: string;
}

export type BillingType = 'one_time' | 'monthly' | 'hourly' | 'fixed';

export interface Service {
  id: number;
  title: string;
  description: string;
  price: number;
  billing_type: BillingType;
  category: string;
  status: 'active' | 'inactive';
  features: string[];
  delivery_days: number;
  leads_count?: number;
  created_at: string;
}

export interface AnalyticsData {
  total_leads: number;
  by_status: Record<LeadStatus, number>;
  conversion_rate: number;
  total_pipeline_value: number;
  converted_value: number;
  services_breakdown: {
    name: string;
    count: number;
    pct: number;
  }[];
  monthly_trend: {
    month: string;
    leads: number;
    converted: number;
  }[];
  recent_leads: Lead[];
}

export interface LeadFilterParams {
  page?: number;
  per_page?: number;
  search?: string;
  status?: string;
  service_id?: string | number;
  orderby?: 'date' | 'name' | 'value' | 'status';
  order?: 'asc' | 'desc';
}

export interface LeadsApiResponse {
  leads: Lead[];
  total: number;
  totalPages: number;
  page: number;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'viewer';
  capabilities: Record<string, boolean>;
}
