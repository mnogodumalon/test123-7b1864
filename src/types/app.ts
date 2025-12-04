// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export interface StartupVerwaltung {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    company_name?: string;
    founding_year?: number;
    country?: string;
    city?: string;
    website?: string;
    contact_email?: string;
    contact_phone?: string;
    company_stage?: 'idea' | 'preseed' | 'seed' | 'early' | 'growth' | 'late' | 'scaleup';
    employee_count?: 'range_1_10' | 'range_11_50' | 'range_51_200' | 'range_201_500' | 'range_500_plus';
    funding_status?: 'bootstrapped' | 'angel' | 'vc' | 'series_a' | 'series_b' | 'series_c_plus' | 'unknown';
    company_description?: string;
  };
}

export interface ScoutingAktivitaeten {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    activity_date?: string; // Format: YYYY-MM-DD oder ISO String
    scout_firstname?: string;
    scout_lastname?: string;
    startup_scouted?: string; // applookup -> URL zu 'StartupVerwaltung' Record
    interaction_type?: 'conference' | 'online_research' | 'referral' | 'direct_contact' | 'pitch_event' | 'demo_day' | 'phone_call' | 'video_call' | 'other';
    evaluation_notes?: string;
    innovation_score?: string;
    market_fit_assessment?: string;
    follow_up_actions?: string;
    priority_level?: 'low' | 'medium' | 'high' | 'critical';
  };
}

export interface Loesungen {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    startup_reference?: string; // applookup -> URL zu 'StartupVerwaltung' Record
    solution_name?: string;
    solution_description?: string;
    target_market?: string;
    value_proposition?: string;
    technology_used?: string;
    maturity_level?: 'prototype' | 'mvp' | 'beta' | 'market_ready' | 'established' | 'concept';
    market_segments?: string; // applookup -> URL zu 'Marktsegmente' Record
  };
}

export interface StartupErfassung {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    new_company_name?: string;
    new_website?: string;
    new_country?: string;
    new_city?: string;
    new_company_stage?: 'idea' | 'preseed' | 'seed' | 'early' | 'growth' | 'late' | 'scaleup';
    new_company_description?: string;
    new_solution_name?: string;
    new_solution_description?: string;
    new_value_proposition?: string;
    new_market_segments?: string; // applookup -> URL zu 'Marktsegmente' Record
    discovery_date?: string; // Format: YYYY-MM-DD oder ISO String
    discovered_by_firstname?: string;
    discovered_by_lastname?: string;
  };
}

export interface Marktsegmente {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    segment_name?: string;
    industry_category?: string;
    segment_description?: string;
    technology_focus?: string;
  };
}

export const APP_IDS = {
  STARTUP_VERWALTUNG: '6931606d415f5d471b393888',
  SCOUTING_AKTIVITAETEN: '6931606ee0b0ef4c591f915c',
  LOESUNGEN: '6931606e800b36a42d8738ef',
  STARTUP_ERFASSUNG: '6931606fdcc2e78a686df832',
  MARKTSEGMENTE: '69316066e0b18bdfa5255892',
} as const;

// Helper Types for creating new records
export type CreateStartupVerwaltung = StartupVerwaltung['fields'];
export type CreateScoutingAktivitaeten = ScoutingAktivitaeten['fields'];
export type CreateLoesungen = Loesungen['fields'];
export type CreateStartupErfassung = StartupErfassung['fields'];
export type CreateMarktsegmente = Marktsegmente['fields'];