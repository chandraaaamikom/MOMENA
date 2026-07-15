export type LeadStatus = 'new' | 'contacted' | 'deal' | 'cancelled';

export interface Profile {
  id: string;
  email: string;
  role: string;
  created_at: string;
}

export interface Template {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  thumbnail_url: string;
  preview_url: string;
  price_start: number;
  is_featured: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Package {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  features: string[];
  is_popular: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Portfolio {
  id: string;
  title: string;
  client_name: string;
  description: string;
  image_url: string;
  website_url: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Testimonial {
  id: string;
  client_name: string;
  role: string;
  message: string;
  rating: number;
  image_url: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface LandingContent {
  id: string;
  section_key: string;
  title: string;
  subtitle: string;
  content: string;
  image_url: string;
  metadata: Record<string, unknown>;
  updated_at: string;
}

export interface WhatsAppSettings {
  id: string;
  admin_phone: string;
  default_message: string;
  is_active: boolean;
  updated_at: string;
}

export interface Lead {
  id: string;
  name: string | null;
  phone: string | null;
  template_id: string | null;
  package_id: string | null;
  message: string;
  source: string;
  status: LeadStatus;
  created_at: string;
  updated_at: string;
}

export interface LeadWithRelations extends Lead {
  templates?: Pick<Template, 'title' | 'slug'> | null;
  packages?: Pick<Package, 'name' | 'slug' | 'price'> | null;
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, 'created_at'>;
        Update: Partial<Omit<Profile, 'id' | 'created_at'>>;
      };
      templates: {
        Row: Template;
        Insert: Omit<Template, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Template, 'id' | 'created_at'>>;
      };
      packages: {
        Row: Package;
        Insert: Omit<Package, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Package, 'id' | 'created_at'>>;
      };
      portfolios: {
        Row: Portfolio;
        Insert: Omit<Portfolio, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Portfolio, 'id' | 'created_at'>>;
      };
      testimonials: {
        Row: Testimonial;
        Insert: Omit<Testimonial, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Testimonial, 'id' | 'created_at'>>;
      };
      faqs: {
        Row: FAQ;
        Insert: Omit<FAQ, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<FAQ, 'id' | 'created_at'>>;
      };
      landing_content: {
        Row: LandingContent;
        Insert: Omit<LandingContent, 'id' | 'updated_at'>;
        Update: Partial<Omit<LandingContent, 'id'>>;
      };
      whatsapp_settings: {
        Row: WhatsAppSettings;
        Insert: Omit<WhatsAppSettings, 'id' | 'updated_at'>;
        Update: Partial<Omit<WhatsAppSettings, 'id'>>;
      };
      leads: {
        Row: Lead;
        Insert: Omit<Lead, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Lead, 'id' | 'created_at'>>;
      };
    };
  };
}

export type TemplateCategory = 'romantic' | 'minimal' | 'garden' | 'classic' | 'modern';

export const TEMPLATE_CATEGORIES: { value: TemplateCategory; label: string }[] = [
  { value: 'romantic', label: 'Romantic' },
  { value: 'minimal', label: 'Minimal' },
  { value: 'garden', label: 'Garden' },
  { value: 'classic', label: 'Classic' },
  { value: 'modern', label: 'Modern' },
];

export const LEAD_STATUSES: { value: LeadStatus; label: string; color: string }[] = [
  { value: 'new', label: 'Baru', color: 'blue' },
  { value: 'contacted', label: 'Dihubungi', color: 'yellow' },
  { value: 'deal', label: 'Deal', color: 'green' },
  { value: 'cancelled', label: 'Batal', color: 'red' },
];

export const LANDING_SECTIONS = [
  'hero',
  'about',
  'order_flow',
  'cta_final',
] as const;
