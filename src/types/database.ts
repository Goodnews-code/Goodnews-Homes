export type UserRole = 'seeker' | 'owner' | 'admin';

export type VerificationStatus = 'unverified' | 'pending' | 'verified' | 'rejected';

export type PropertyType = 'Duplex' | 'Flat' | 'Bungalow' | 'Self-Contain' | 'Terrace';

export type RoadCondition = 'Paved' | 'Graded' | 'Untarred';

export type PropertyStatus = 'available' | 'under_offer' | 'rented_sold' | 'suspended';

export type BidStatus = 'pending' | 'accepted' | 'declined' | 'withdrawn';

export interface Profile {
  id: string;
  full_name: string;
  phone: string;
  email: string;
  role: UserRole;
  avatar_url: string;
  created_at: string;
}

export interface OwnerVerification {
  id: string;
  owner_id: string;
  gov_id_number: string;
  c_of_o_path: string;
  c_of_o_filename?: string;
  survey_plan_path: string;
  survey_plan_filename?: string;
  status: VerificationStatus;
  reviewer_note?: string;
  verified_at?: string;
  created_at: string;
}

export interface PropertyImage {
  id: string;
  property_id: string;
  image_url: string;
  caption?: string;
  category: 'Exterior' | 'Living Room' | 'Kitchen' | 'Bedroom' | 'Compound & Road';
  is_cover: boolean;
  display_order: number;
}

export interface Property {
  id: string;
  owner_id: string;
  title: string;
  description: string;
  property_type: PropertyType;
  address: string;
  city: string;
  state: string;
  price_per_annum: number;
  caution_deposit: number;
  bedrooms: number;
  bathrooms: number;
  size_sqm?: number;
  power_supply: string;
  power_hours_per_day: number;
  has_solar_backup: boolean;
  water_supply: string;
  distance_to_road_meters: number;
  road_condition: RoadCondition;
  has_parking: boolean;
  is_gated_security: boolean;
  status: PropertyStatus;
  created_at: string;
  images: PropertyImage[];
}

export interface Bid {
  id: string;
  property_id: string;
  bidder_id: string;
  bid_amount_per_annum: number;
  proposed_move_in: string;
  message: string;
  status: BidStatus;
  created_at: string;
}
