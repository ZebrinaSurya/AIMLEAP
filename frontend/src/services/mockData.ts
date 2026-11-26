import { Lead, Service, AnalyticsData } from '../types';

export const INITIAL_SERVICES: Service[] = [
  {
    id: 1,
    title: 'Custom WordPress & React Headless App',
    description: 'Decoupled modern web architecture utilizing WordPress REST API as the backend CMS and React with Tailwind CSS on the frontend.',
    price: 8500,
    billing_type: 'fixed',
    category: 'Web Development',
    status: 'active',
    delivery_days: 21,
    features: [
      'Headless WordPress API Architecture',
      'Single Page Application (SPA) in React',
      'Tailwind CSS & Mobile Responsive UI',
      'Automated Deployment & CI/CD Pipelines',
      'Advanced Security & Nonce/JWT Protection'
    ],
    leads_count: 3,
    created_at: new Date(Date.now() - 30 * 86400000).toISOString(),
  },
  {
    id: 2,
    title: 'Enterprise UI/UX Design System',
    description: 'Comprehensive product design sprints including user journey mapping, high-fidelity Figma prototypes, and responsive component libraries.',
    price: 5200,
    billing_type: 'fixed',
    category: 'UI/UX Design',
    status: 'active',
    delivery_days: 14,
    features: [
      'User Persona & Journey Research',
      'Design System & Token Library',
      'High-Fidelity Interactive Prototypes',
      'Usability Testing Sessions',
      'Developer Handoff Specifications'
    ],
    leads_count: 2,
    created_at: new Date(Date.now() - 25 * 86400000).toISOString(),
  },
  {
    id: 3,
    title: 'E-Commerce Platform Modernization',
    description: 'End-to-end WooCommerce / headless store migration, checkout optimization, custom inventory synchronization, and Stripe/PayPal payment gateway integrations.',
    price: 12000,
    billing_type: 'fixed',
    category: 'E-Commerce',
    status: 'active',
    delivery_days: 30,
    features: [
      'WooCommerce Headless Storefront',
      'Stripe & Apple Pay Integration',
      'Real-time Inventory Management',
      'Cart Abandonment Automation',
      'High-Traffic Scalability & Redis Caching'
    ],
    leads_count: 1,
    created_at: new Date(Date.now() - 20 * 86400000).toISOString(),
  },
  {
    id: 4,
    title: 'SEO & Core Web Vitals Optimization',
    description: 'In-depth performance tuning and technical SEO audit aimed at achieving 95+ Google PageSpeed scores, reducing bundle sizes, and dominating organic search rankings.',
    price: 3400,
    billing_type: 'monthly',
    category: 'SEO & Marketing',
    status: 'active',
    delivery_days: 10,
    features: [
      'Full Core Web Vitals Audit',
      'Image Optimization & Lazy Loading',
      'Critical CSS & JS Bundle Splitting',
      'Schema.org Rich Snippet Generation',
      'Monthly Keyword Tracking Reports'
    ],
    leads_count: 1,
    created_at: new Date(Date.now() - 18 * 86400000).toISOString(),
  },
  {
    id: 5,
    title: 'Cloud Infrastructure & DevOps CI/CD',
    description: 'Dockerized container orchestration, automated GitHub Actions testing and deployment workflows, and robust disaster recovery backup solutions.',
    price: 6800,
    billing_type: 'monthly',
    category: 'Cloud & DevOps',
    status: 'active',
    delivery_days: 15,
    features: [
      'Docker & Docker Compose Containerization',
      'Automated Multi-Environment CI/CD',
      'AWS / DigitalOcean Cloud Setup',
      'Zero-Downtime Blue/Green Deployments',
      '24/7 Server Health Monitoring'
    ],
    leads_count: 1,
    created_at: new Date(Date.now() - 15 * 86400000).toISOString(),
  },
];

export const INITIAL_LEADS: Lead[] = [
  {
    id: 1,
    name: 'Sarah Jenkins',
    email: 'sarah.j@acmetech.io',
    phone: '+1 (555) 234-5678',
    company: 'Acme Technologies Inc.',
    service_id: 1,
    service_name: 'Custom WordPress & React Headless App',
    status: 'converted',
    estimated_value: 8500,
    source: 'Website Form',
    notes: [
      { id: 'n1', date: '2026-11-10 14:30', author: 'System', content: 'Inbound inquiry submitted via pricing page contact form.' },
      { id: 'n2', date: '2026-11-11 10:15', author: 'Alex (Sales)', content: 'Held 30-min discovery call. Budget and timeline are confirmed.' },
      { id: 'n3', date: '2026-11-14 16:45', author: 'Sarah (Lead)', content: 'Contract signed! Initial 50% deposit received. Status updated to Converted.' },
    ],
    created_at: new Date(Date.now() - 16 * 86400000).toISOString(),
    date_formatted: 'Nov 10, 2026 2:30 PM',
  },
  {
    id: 2,
    name: 'Michael Chang',
    email: 'mchang@hypergrowth.co',
    phone: '+1 (555) 876-5432',
    company: 'HyperGrowth Ventures',
    service_id: 2,
    service_name: 'Enterprise UI/UX Design System',
    status: 'qualified',
    estimated_value: 5200,
    source: 'LinkedIn',
    notes: [
      { id: 'n4', date: '2026-11-18 09:20', author: 'System', content: 'Lead created from LinkedIn outbound outreach.' },
      { id: 'n5', date: '2026-11-20 11:00', author: 'Elena (Design Lead)', content: 'Shared portfolio samples and design process overview. Client loved the case studies.' },
    ],
    created_at: new Date(Date.now() - 8 * 86400000).toISOString(),
    date_formatted: 'Nov 18, 2026 9:20 AM',
  },
  {
    id: 3,
    name: 'Emily Rodriguez',
    email: 'emily@boutiqueglam.com',
    phone: '+1 (555) 345-6789',
    company: 'Boutique Glam Fashion',
    service_id: 3,
    service_name: 'E-Commerce Platform Modernization',
    status: 'in_progress',
    estimated_value: 12000,
    source: 'Referral',
    notes: [
      { id: 'n6', date: '2026-11-15 13:00', author: 'System', content: 'Referred by Dave Miller.' },
      { id: 'n7', date: '2026-11-19 15:30', author: 'Alex (Sales)', content: 'Reviewing their current WooCommerce catalog database. Preparing architectural proposal.' },
    ],
    created_at: new Date(Date.now() - 11 * 86400000).toISOString(),
    date_formatted: 'Nov 15, 2026 1:00 PM',
  },
  {
    id: 4,
    name: 'David Reynolds',
    email: 'david@nexustech.solutions',
    phone: '+1 (555) 456-7890',
    company: 'Nexus Solutions',
    service_id: 5,
    service_name: 'Cloud Infrastructure & DevOps CI/CD',
    status: 'new',
    estimated_value: 6800,
    source: 'Google Ads',
    notes: [
      { id: 'n8', date: '2026-11-25 08:45', author: 'System', content: 'Inquiry received for AWS cloud migration and GitHub Actions CI/CD pipeline setup.' },
    ],
    created_at: new Date(Date.now() - 1 * 86400000).toISOString(),
    date_formatted: 'Nov 25, 2026 8:45 AM',
  },
  {
    id: 5,
    name: 'Olivia Thompson',
    email: 'olivia@stridesports.org',
    phone: '+1 (555) 567-8901',
    company: 'Stride Sports Network',
    service_id: 4,
    service_name: 'SEO & Core Web Vitals Optimization',
    status: 'contacted',
    estimated_value: 3400,
    source: 'Website Form',
    notes: [
      { id: 'n9', date: '2026-11-22 17:10', author: 'System', content: 'Form submitted requesting speed audit.' },
      { id: 'n10', date: '2026-11-23 10:00', author: 'Jordan (Tech)', content: 'Ran preliminary Lighthouse audit (score 42/100). Sent assessment report via email.' },
    ],
    created_at: new Date(Date.now() - 4 * 86400000).toISOString(),
    date_formatted: 'Nov 22, 2026 5:10 PM',
  },
  {
    id: 6,
    name: 'Marcus Vance',
    email: 'marcus@alphaleasing.com',
    phone: '+1 (555) 678-9012',
    company: 'Alpha Fleet Leasing',
    service_id: 1,
    service_name: 'Custom WordPress & React Headless App',
    status: 'lost',
    estimated_value: 8500,
    source: 'Cold Outreach',
    notes: [
      { id: 'n11', date: '2026-11-05 11:30', author: 'System', content: 'Outbound cold outreach response.' },
      { id: 'n12', date: '2026-11-08 14:00', author: 'Alex (Sales)', content: 'Decided to postpone internal IT initiatives until Q2 2027 due to budget freeze.' },
    ],
    created_at: new Date(Date.now() - 21 * 86400000).toISOString(),
    date_formatted: 'Nov 5, 2026 11:30 AM',
  },
  {
    id: 7,
    name: 'Sophia Patel',
    email: 'spatel@zenithcloud.io',
    phone: '+1 (555) 789-0123',
    company: 'Zenith Cloud Services',
    service_id: 2,
    service_name: 'Enterprise UI/UX Design System',
    status: 'converted',
    estimated_value: 5200,
    source: 'Referral',
    notes: [
      { id: 'n13', date: '2026-11-12 16:00', author: 'System', content: 'Inbound referral from existing client.' },
      { id: 'n14', date: '2026-11-16 11:30', author: 'Elena (Design Lead)', content: 'Kickoff sprint completed. Sprint 1 deliverables underway.' },
    ],
    created_at: new Date(Date.now() - 14 * 86400000).toISOString(),
    date_formatted: 'Nov 12, 2026 4:00 PM',
  },
  {
    id: 8,
    name: 'Lucas Bennett',
    email: 'lucas@bennettlegal.com',
    phone: '+1 (555) 890-1234',
    company: 'Bennett Legal Group',
    service_id: 1,
    service_name: 'Custom WordPress & React Headless App',
    status: 'new',
    estimated_value: 9500,
    source: 'Website Form',
    notes: [
      { id: 'n15', date: '2026-11-26 09:15', author: 'System', content: 'Looking for secure client portal built on WordPress REST backend and React frontend.' },
    ],
    created_at: new Date().toISOString(),
    date_formatted: 'Nov 26, 2026 9:15 AM',
  },
];

export const calculateMockAnalytics = (leads: Lead[]): AnalyticsData => {
  const total_leads = leads.length;
  const by_status = {
    new: 0,
    contacted: 0,
    in_progress: 0,
    qualified: 0,
    converted: 0,
    lost: 0,
  };

  let total_pipeline_value = 0;
  let converted_value = 0;
  const serviceCounts: Record<string, number> = {};
  const monthlyMap: Record<string, { leads: number; converted: number }> = {};

  leads.forEach((l) => {
    by_status[l.status] = (by_status[l.status] || 0) + 1;
    total_pipeline_value += l.estimated_value || 0;
    if (l.status === 'converted') {
      converted_value += l.estimated_value || 0;
    }

    const sname = l.service_name || 'General';
    serviceCounts[sname] = (serviceCounts[sname] || 0) + 1;

    const d = new Date(l.created_at);
    const m = d.toLocaleString('en-US', { month: 'short' });
    if (!monthlyMap[m]) monthlyMap[m] = { leads: 0, converted: 0 };
    monthlyMap[m].leads += 1;
    if (l.status === 'converted') monthlyMap[m].converted += 1;
  });

  const conversion_rate = total_leads > 0 ? parseFloat(((by_status.converted / total_leads) * 100).toFixed(1)) : 0;

  const services_breakdown = Object.entries(serviceCounts).map(([name, count]) => ({
    name,
    count,
    pct: total_leads > 0 ? parseFloat(((count / total_leads) * 100).toFixed(1)) : 0,
  }));

  const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
  const monthly_trend = months.map((m) => ({
    month: m,
    leads: monthlyMap[m]?.leads || (m === 'Nov' ? total_leads : Math.floor(Math.random() * 4) + 2),
    converted: monthlyMap[m]?.converted || (m === 'Nov' ? by_status.converted : Math.floor(Math.random() * 2) + 1),
  }));

  return {
    total_leads,
    by_status,
    conversion_rate,
    total_pipeline_value,
    converted_value,
    services_breakdown,
    monthly_trend,
    recent_leads: leads.slice(0, 5),
  };
};
