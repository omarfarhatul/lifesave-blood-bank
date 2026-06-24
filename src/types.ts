// TypeScript Types and Interfaces

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'user';
  phone?: string | null;
  address?: string | null;
  profile_image?: string | null;
  blood_group?: string | null;
  created_at?: string;
}

export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export type UrgencyLevel = 'low' | 'medium' | 'high' | 'critical';

export type RequestStatus = 'pending' | 'fulfilled' | 'cancelled';

export interface Donor {
  id: number;
  user_id: number;
  name: string;
  blood_group: BloodGroup;
  age: number;
  phone: string;
  email: string;
  address: string;
  last_donation_date: string | null;
  is_available: boolean;
  created_at?: string;
}

export interface BloodRequest {
  id: number;
  requester_id: number;
  patient_name: string;
  blood_group: BloodGroup;
  hospital_name: string;
  contact_number: string;
  urgency_level: UrgencyLevel;
  status: RequestStatus;
  request_date?: string;
  notes: string;
}

export interface Donation {
  id: number;
  donor_id: number;
  request_id: number | null;
  donation_date: string;
  blood_group: string;
  units: number;
  hospital: string;
  notes: string;
}

export interface AdminStats {
  totalDonors: number;
  totalRequests: number;
  pendingRequests: number;
  totalDonations: number;
  totalUsers: number;
  bloodGroupStats: { blood_group: BloodGroup; count: number }[];
}
