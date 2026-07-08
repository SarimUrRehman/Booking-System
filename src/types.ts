export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone: string;
  role: "customer" | "admin" | "barber";
  createdAt: string;
}

export type ServiceCategory = "haircut" | "beard" | "shave" | "combo" | "styling";

export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
  imageUrl?: string;
  category: ServiceCategory;
}

export interface WorkingDayHours {
  start: string; // "HH:MM"
  end: string;   // "HH:MM"
  isClosed: boolean;
}

export interface WorkingHours {
  [dayName: string]: WorkingDayHours; // monday, tuesday, etc.
}

export interface Barber {
  id: string;
  name: string;
  bio: string;
  photoUrl: string;
  specialties: string[]; // List of Service IDs
  workingHours: WorkingHours;
}

export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled";

export interface Booking {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  barberId: string;
  barberName: string;
  serviceIds: string[];
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  status: BookingStatus;
  totalPrice: number;
  totalDuration: number;
  createdAt: string;
}

export interface BusinessSettings {
  shopHours: WorkingHours;
  holidays: string[]; // YYYY-MM-DD
  contactInfo: {
    address: string;
    phone: string;
    email: string;
    instagram: string;
    facebook: string;
  };
}
