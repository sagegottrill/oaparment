export type UserRole = "guest" | "admin";
export type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed";
export type PaymentStatus = "unpaid" | "pending" | "paid" | "failed" | "refunded";
export type KycIdType = "nin" | "passport" | "drivers_licence";
export type KycStatus = "pending" | "approved" | "rejected";

export type ClosedDate = {
  id: string;
  start_date: string;
  end_date: string;
  reason: string;
  created_at: string;
};

export type Profile = {
  id: string;
  full_name: string | null;
  phone: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
};

export type Suite = {
  id: string;
  slug: string;
  title: string;
  price_per_night: number;
  caution_fee: number;
  max_guests: number;
  max_rooms: number;
  description: string;
  images: string[];
  offers: { icon: string; label: string }[];
  accommodation: string[];
  active: boolean;
  created_at: string;
};

export type Booking = {
  id: string;
  user_id: string | null;
  suite_id: string;
  check_in: string;
  check_out: string;
  nights: number;
  rooms: number;
  adults: number;
  children: number;
  stay_total: number;
  caution_fee: number;
  total: number;
  status: BookingStatus;
  payment_status: PaymentStatus;
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  notes: string | null;
  flutterwave_tx_ref: string | null;
  flutterwave_tx_id: string | null;
  created_at: string;
  updated_at: string;
};

export type KycSubmission = {
  id: string;
  booking_id: string | null;
  user_id: string | null;
  guest_email: string;
  guest_name: string;
  guest_phone: string | null;
  id_type: KycIdType;
  id_number: string;
  id_document_path: string | null;
  id_document_name: string | null;
  id_document_type: string | null;
  id_document_size: number | null;
  status: KycStatus;
  review_note: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Partial<Profile> & { id: string };
        Update: Partial<Profile>;
        Relationships: [];
      };
      suites: {
        Row: Suite;
        Insert: Partial<Suite> & { id: string; slug: string; title: string };
        Update: Partial<Suite>;
        Relationships: [];
      };
      kyc_submissions: {
        Row: KycSubmission;
        Insert: {
          id?: string;
          booking_id?: string | null;
          user_id?: string | null;
          guest_email: string;
          guest_name: string;
          guest_phone?: string | null;
          id_type: KycIdType;
          id_number: string;
          id_document_path?: string | null;
          id_document_name?: string | null;
          id_document_type?: string | null;
          id_document_size?: number | null;
          status?: KycStatus;
          review_note?: string | null;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<KycSubmission>;
        Relationships: [];
      };
      closed_dates: {
        Row: ClosedDate;
        Insert: {
          id?: string;
          start_date: string;
          end_date: string;
          reason?: string;
          created_at?: string;
        };
        Update: Partial<ClosedDate>;
        Relationships: [];
      };
      bookings: {
        Row: Booking;
        Insert: {
          id?: string;
          user_id?: string | null;
          suite_id: string;
          check_in: string;
          check_out: string;
          nights: number;
          rooms?: number;
          adults?: number;
          children?: number;
          stay_total: number;
          caution_fee: number;
          total: number;
          status?: BookingStatus;
          payment_status?: PaymentStatus;
          guest_name: string;
          guest_email: string;
          guest_phone: string;
          notes?: string | null;
          flutterwave_tx_ref?: string | null;
          flutterwave_tx_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Booking>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
