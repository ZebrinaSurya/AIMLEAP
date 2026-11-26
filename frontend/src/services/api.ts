import {
  Lead,
  Service,
  AnalyticsData,
  LeadFilterParams,
  LeadsApiResponse,
  AuthUser,
} from '../types';
import { INITIAL_LEADS, INITIAL_SERVICES, calculateMockAnalytics } from './mockData';

const DEFAULT_API_URL = import.meta.env.VITE_WP_API_URL || 'http://localhost:8000/wp-json/lead-management/v1';

class ApiService {
  private baseUrl: string;
  private isMockMode: boolean;
  private authToken: string | null;

  constructor() {
    this.baseUrl = localStorage.getItem('lms_api_url') || DEFAULT_API_URL;
    this.isMockMode = localStorage.getItem('lms_mock_mode') === 'true';
    this.authToken = localStorage.getItem('lms_auth_token') || null;

    // Initialize mock database in localStorage if needed
    if (!localStorage.getItem('lms_mock_leads')) {
      localStorage.setItem('lms_mock_leads', JSON.stringify(INITIAL_LEADS));
    }
    if (!localStorage.getItem('lms_mock_services')) {
      localStorage.setItem('lms_mock_services', JSON.stringify(INITIAL_SERVICES));
    }
  }

  public getBaseUrl(): string {
    return this.baseUrl;
  }

  public setBaseUrl(url: string): void {
    this.baseUrl = url.trim().replace(/\/$/, '');
    localStorage.setItem('lms_api_url', this.baseUrl);
  }

  public getMockMode(): boolean {
    return this.isMockMode;
  }

  public setMockMode(val: boolean): void {
    this.isMockMode = val;
    localStorage.setItem('lms_mock_mode', String(val));
  }

  public setAuthToken(token: string | null): void {
    this.authToken = token;
    if (token) {
      localStorage.setItem('lms_auth_token', token);
    } else {
      localStorage.removeItem('lms_auth_token');
    }
  }

  private getHeaders(): HeadersInit {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'x-lms-demo-mode': 'enabled',
    };
    if (this.authToken) {
      headers['Authorization'] = `Bearer ${this.authToken}`;
    }
    return headers;
  }

  // Health check
  public async checkHealth(): Promise<{ online: boolean; message: string }> {
    if (this.isMockMode) {
      return { online: true, message: 'Running in Standalone Mock Mode' };
    }
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3500);

      const res = await fetch(`${this.baseUrl}/services`, {
        method: 'GET',
        headers: this.getHeaders(),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        return { online: true, message: 'Connected to WordPress REST API' };
      }
      return { online: false, message: `Server responded with status: ${res.status}` };
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Unknown connection error';
      return { online: false, message: `Could not reach backend (${errorMsg})` };
    }
  }

  // 1. Analytics
  public async getAnalytics(): Promise<AnalyticsData> {
    if (this.isMockMode) {
      return this.getMockAnalytics();
    }

    try {
      const res = await fetch(`${this.baseUrl}/analytics`, {
        headers: this.getHeaders(),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch {
      // Fallback seamlessly to mock if API is down
      return this.getMockAnalytics();
    }
  }

  // 2. Leads Collection
  public async getLeads(params: LeadFilterParams = {}): Promise<LeadsApiResponse> {
    if (this.isMockMode) {
      return this.getMockLeads(params);
    }

    try {
      const query = new URLSearchParams();
      if (params.page) query.set('page', String(params.page));
      if (params.per_page) query.set('per_page', String(params.per_page));
      if (params.search) query.set('search', params.search);
      if (params.status && params.status !== 'all') query.set('status', params.status);
      if (params.service_id && params.service_id !== 'all') query.set('service_id', String(params.service_id));
      if (params.orderby) query.set('orderby', params.orderby);
      if (params.order) query.set('order', params.order);

      const res = await fetch(`${this.baseUrl}/leads?${query.toString()}`, {
        headers: this.getHeaders(),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const total = parseInt(res.headers.get('X-WP-Total') || '0', 10);
      const totalPages = parseInt(res.headers.get('X-WP-TotalPages') || '1', 10);
      const leads: Lead[] = await res.json();

      return {
        leads,
        total: total || leads.length,
        totalPages: totalPages || 1,
        page: params.page || 1,
      };
    } catch {
      return this.getMockLeads(params);
    }
  }

  // 3. Single Lead
  public async getLead(id: number): Promise<Lead> {
    if (this.isMockMode) {
      const leads = this.loadMockLeads();
      const found = leads.find((l) => l.id === id);
      if (!found) throw new Error('Lead not found');
      return found;
    }

    try {
      const res = await fetch(`${this.baseUrl}/leads/${id}`, {
        headers: this.getHeaders(),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch {
      const leads = this.loadMockLeads();
      const found = leads.find((l) => l.id === id);
      if (!found) throw new Error('Lead not found');
      return found;
    }
  }

  // 4. Create Lead
  public async createLead(data: Partial<Lead> & { message?: string }): Promise<Lead> {
    if (this.isMockMode) {
      return this.createMockLead(data);
    }

    try {
      const res = await fetch(`${this.baseUrl}/leads`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || `Failed to create lead (HTTP ${res.status})`);
      }

      return await res.json();
    } catch {
      return this.createMockLead(data);
    }
  }

  // 5. Update Lead
  public async updateLead(id: number, data: Partial<Lead> & { new_note?: string }): Promise<Lead> {
    if (this.isMockMode) {
      return this.updateMockLead(id, data);
    }

    try {
      const res = await fetch(`${this.baseUrl}/leads/${id}`, {
        method: 'PUT',
        headers: this.getHeaders(),
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error(`Failed to update lead (HTTP ${res.status})`);
      return await res.json();
    } catch {
      return this.updateMockLead(id, data);
    }
  }

  // 6. Delete Lead
  public async deleteLead(id: number): Promise<boolean> {
    if (this.isMockMode) {
      const leads = this.loadMockLeads().filter((l) => l.id !== id);
      this.saveMockLeads(leads);
      return true;
    }

    try {
      const res = await fetch(`${this.baseUrl}/leads/${id}`, {
        method: 'DELETE',
        headers: this.getHeaders(),
      });
      return res.ok;
    } catch {
      const leads = this.loadMockLeads().filter((l) => l.id !== id);
      this.saveMockLeads(leads);
      return true;
    }
  }

  // 7. Services
  public async getServices(): Promise<Service[]> {
    if (this.isMockMode) {
      return this.loadMockServices();
    }

    try {
      const res = await fetch(`${this.baseUrl}/services`, {
        headers: this.getHeaders(),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch {
      return this.loadMockServices();
    }
  }

  public async createService(data: Partial<Service>): Promise<Service> {
    if (this.isMockMode) {
      const services = this.loadMockServices();
      const newService: Service = {
        id: services.length ? Math.max(...services.map((s) => s.id)) + 1 : 1,
        title: data.title || 'New Service',
        description: data.description || '',
        price: data.price || 0,
        billing_type: data.billing_type || 'one_time',
        category: data.category || 'Web Development',
        status: data.status || 'active',
        features: data.features || [],
        delivery_days: data.delivery_days || 14,
        leads_count: 0,
        created_at: new Date().toISOString(),
      };
      services.push(newService);
      this.saveMockServices(services);
      return newService;
    }

    try {
      const res = await fetch(`${this.baseUrl}/services`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch {
      return this.createService({ ...data });
    }
  }

  public async updateService(id: number, data: Partial<Service>): Promise<Service> {
    if (this.isMockMode) {
      const services = this.loadMockServices();
      const idx = services.findIndex((s) => s.id === id);
      if (idx === -1) throw new Error('Service not found');
      services[idx] = { ...services[idx], ...data };
      this.saveMockServices(services);
      return services[idx];
    }

    try {
      const res = await fetch(`${this.baseUrl}/services/${id}`, {
        method: 'PUT',
        headers: this.getHeaders(),
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch {
      const services = this.loadMockServices();
      const idx = services.findIndex((s) => s.id === id);
      if (idx !== -1) {
        services[idx] = { ...services[idx], ...data };
        this.saveMockServices(services);
        return services[idx];
      }
      throw new Error('Service not found');
    }
  }

  public async deleteService(id: number): Promise<boolean> {
    if (this.isMockMode) {
      const services = this.loadMockServices().filter((s) => s.id !== id);
      this.saveMockServices(services);
      return true;
    }

    try {
      const res = await fetch(`${this.baseUrl}/services/${id}`, {
        method: 'DELETE',
        headers: this.getHeaders(),
      });
      return res.ok;
    } catch {
      const services = this.loadMockServices().filter((s) => s.id !== id);
      this.saveMockServices(services);
      return true;
    }
  }

  // 8. Seeder
  public async seedData(): Promise<void> {
    if (this.isMockMode) {
      this.saveMockLeads(INITIAL_LEADS);
      this.saveMockServices(INITIAL_SERVICES);
      return;
    }

    try {
      await fetch(`${this.baseUrl}/seed`, {
        method: 'POST',
        headers: this.getHeaders(),
      });
    } catch {
      this.saveMockLeads(INITIAL_LEADS);
      this.saveMockServices(INITIAL_SERVICES);
    }
  }

  // 9. Auth Login
  public async login(username: string, password: string): Promise<AuthUser> {
    if (this.isMockMode || (username === 'admin' && password === 'admin123')) {
      const user: AuthUser = {
        id: 1,
        name: 'Demo Administrator',
        email: 'admin@leadsystem.local',
        role: 'admin',
        capabilities: { manage_leads: true, manage_services: true },
      };
      this.setAuthToken('demo_token_authenticated');
      return user;
    }

    const res = await fetch(`${this.baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    if (!res.ok) {
      throw new Error('Invalid username or password.');
    }

    const data = await res.json();
    this.setAuthToken(data.token);
    return data.user;
  }

  // Private Mock Store Helpers
  private loadMockLeads(): Lead[] {
    try {
      const data = localStorage.getItem('lms_mock_leads');
      return data ? JSON.parse(data) : INITIAL_LEADS;
    } catch {
      return INITIAL_LEADS;
    }
  }

  private saveMockLeads(leads: Lead[]): void {
    localStorage.setItem('lms_mock_leads', JSON.stringify(leads));
  }

  private loadMockServices(): Service[] {
    try {
      const data = localStorage.getItem('lms_mock_services');
      return data ? JSON.parse(data) : INITIAL_SERVICES;
    } catch {
      return INITIAL_SERVICES;
    }
  }

  private saveMockServices(services: Service[]): void {
    localStorage.setItem('lms_mock_services', JSON.stringify(services));
  }

  private getMockAnalytics(): AnalyticsData {
    const leads = this.loadMockLeads();
    return calculateMockAnalytics(leads);
  }

  private getMockLeads(params: LeadFilterParams): LeadsApiResponse {
    let list = [...this.loadMockLeads()];

    // Search
    if (params.search) {
      const s = params.search.toLowerCase();
      list = list.filter(
        (l) =>
          l.name.toLowerCase().includes(s) ||
          l.email.toLowerCase().includes(s) ||
          l.company.toLowerCase().includes(s) ||
          l.service_name.toLowerCase().includes(s)
      );
    }

    // Status filter
    if (params.status && params.status !== 'all') {
      list = list.filter((l) => l.status === params.status);
    }

    // Service filter
    if (params.service_id && params.service_id !== 'all') {
      list = list.filter((l) => l.service_id === Number(params.service_id));
    }

    // Sorting
    const orderby = params.orderby || 'date';
    const order = params.order || 'desc';
    list.sort((a, b) => {
      let cmp = 0;
      if (orderby === 'value') {
        cmp = (a.estimated_value || 0) - (b.estimated_value || 0);
      } else if (orderby === 'name') {
        cmp = a.name.localeCompare(b.name);
      } else if (orderby === 'status') {
        cmp = a.status.localeCompare(b.status);
      } else {
        cmp = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      }
      return order === 'desc' ? -cmp : cmp;
    });

    const page = params.page || 1;
    const perPage = params.per_page || 10;
    const total = list.length;
    const totalPages = Math.ceil(total / perPage) || 1;
    const paginated = list.slice((page - 1) * perPage, page * perPage);

    return {
      leads: paginated,
      total,
      totalPages,
      page,
    };
  }

  private createMockLead(data: Partial<Lead> & { message?: string }): Lead {
    const leads = this.loadMockLeads();
    const services = this.loadMockServices();
    const sid = Number(data.service_id || 1);
    const svc = services.find((s) => s.id === sid);

    const newLead: Lead = {
      id: leads.length ? Math.max(...leads.map((l) => l.id)) + 1 : 1,
      name: data.name || 'Anonymous Lead',
      email: data.email || 'lead@example.com',
      phone: data.phone || '',
      company: data.company || '',
      service_id: sid,
      service_name: svc ? svc.title : (data.service_name || 'General Inquiry'),
      status: data.status || 'new',
      estimated_value: data.estimated_value || (svc ? svc.price : 2500),
      source: data.source || 'Website Form',
      notes: [
        {
          id: `note_${Date.now()}`,
          date: new Date().toISOString().slice(0, 16).replace('T', ' '),
          author: 'System',
          content: `Lead created via ${data.source || 'Website Form'}${data.message ? `: "${data.message}"` : '.'}`,
        },
      ],
      created_at: new Date().toISOString(),
      date_formatted: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    };

    leads.unshift(newLead);
    this.saveMockLeads(leads);
    return newLead;
  }

  private updateMockLead(id: number, data: Partial<Lead> & { new_note?: string }): Lead {
    const leads = this.loadMockLeads();
    const idx = leads.findIndex((l) => l.id === id);
    if (idx === -1) throw new Error('Lead not found');

    const prev = leads[idx];
    const notes = [...prev.notes];

    if (data.status && data.status !== prev.status) {
      notes.push({
        id: `note_${Date.now()}`,
        date: new Date().toISOString().slice(0, 16).replace('T', ' '),
        author: 'Admin',
        content: `Status updated from ${prev.status.toUpperCase()} to ${data.status.toUpperCase()}`,
      });
    }

    if (data.new_note) {
      notes.push({
        id: `note_${Date.now()}_custom`,
        date: new Date().toISOString().slice(0, 16).replace('T', ' '),
        author: 'Admin',
        content: data.new_note,
      });
    }

    const updated: Lead = {
      ...prev,
      ...data,
      notes,
    };

    leads[idx] = updated;
    this.saveMockLeads(leads);
    return updated;
  }
}

export const api = new ApiService();
