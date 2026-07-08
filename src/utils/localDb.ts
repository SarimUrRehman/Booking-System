import { Service, Barber, BusinessSettings, Booking } from "../types";

const INITIAL_SERVICES: Service[] = [
  {
    id: "classic-haircut",
    name: "Classic Haircut",
    description: "A traditional cut tailored to your hair type and head shape. Includes precision razor edge finishing.",
    price: 35,
    durationMinutes: 30,
    imageUrl: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=400",
    category: "haircut"
  },
  {
    id: "executive-cut",
    name: "The Executive Cut",
    description: "Premium haircut with organic hair washing, hot towel wrap, back of neck shave, and stress-relief scalp massage.",
    price: 50,
    durationMinutes: 45,
    imageUrl: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&q=80&w=400",
    category: "haircut"
  },
  {
    id: "beard-sculpting",
    name: "Precision Beard Sculpting",
    description: "Meticulous trimming, cheek lining, neckline shaping, and conditioning with premium woodsy oils.",
    price: 25,
    durationMinutes: 30,
    imageUrl: "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&q=80&w=400",
    category: "beard"
  },
  {
    id: "hot-towel-shave",
    name: "Traditional Hot Towel Shave",
    description: "A close straight-razor shave preceded by lubricating pre-shave cream and layered hot towels, finished with cold stone rub.",
    price: 40,
    durationMinutes: 45,
    imageUrl: "https://images.unsplash.com/photo-1593702295094-aea22597af65?auto=format&fit=crop&q=80&w=400",
    category: "shave"
  },
  {
    id: "royal-treatment",
    name: "The Royal Treatment (Combo)",
    description: "Our signature service. The Executive Cut combined with either a hot towel shave or precision beard sculpting, followed by eye-soothing patches.",
    price: 80,
    durationMinutes: 75,
    imageUrl: "https://images.unsplash.com/photo-1517832606589-7a598b647192?auto=format&fit=crop&q=80&w=400",
    category: "combo"
  },
  {
    id: "classic-buzz-cut",
    name: "Classic Buzz Cut",
    description: "Even single-guard clip all around, finished with a clean perimeter line-up and relaxing hot-foam neck shave.",
    price: 25,
    durationMinutes: 20,
    imageUrl: "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&q=80&w=400",
    category: "styling"
  }
];

const INITIAL_BARBERS: Barber[] = [
  {
    id: "marcus-vance",
    name: "Marcus Vance",
    bio: "With over 12 years of experience in traditional straight-razor shaves and classic sideparts, Marcus represents the pinnacle of old-school grooming.",
    photoUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=300",
    specialties: ["classic-haircut", "executive-cut", "hot-towel-shave", "royal-treatment"],
    workingHours: {
      monday: { start: "09:00", end: "18:00", isClosed: false },
      tuesday: { start: "09:00", end: "18:00", isClosed: false },
      wednesday: { start: "09:00", end: "18:00", isClosed: false },
      thursday: { start: "09:00", end: "18:00", isClosed: false },
      friday: { start: "09:00", end: "19:00", isClosed: false },
      saturday: { start: "09:00", end: "17:00", isClosed: false },
      sunday: { start: "10:00", end: "16:00", isClosed: true }
    }
  },
  {
    id: "kaito-tanaka",
    name: "Kaito Tanaka",
    bio: "Kaito specializes in modern textured crop cuts, drop fades, and custom design graphics. He blends Tokyo streetwear styles with razor-sharp speed.",
    photoUrl: "https://images.unsplash.com/photo-1607990283143-e81e7a2c93ab?auto=format&fit=crop&q=80&w=300",
    specialties: ["classic-haircut", "executive-cut", "beard-sculpting", "classic-buzz-cut"],
    workingHours: {
      monday: { start: "10:00", end: "19:00", isClosed: false },
      tuesday: { start: "10:00", end: "19:00", isClosed: false },
      wednesday: { start: "10:00", end: "19:00", isClosed: false },
      thursday: { start: "10:00", end: "19:00", isClosed: false },
      friday: { start: "10:00", end: "20:00", isClosed: false },
      saturday: { start: "09:00", end: "18:00", isClosed: false },
      sunday: { start: "10:00", end: "16:00", isClosed: true }
    }
  },
  {
    id: "alex-rivers",
    name: "Alex Rivers",
    bio: "Alex excels at bespoke beard design, modern pompadours, and detailed scissor work. Her meticulous grooming focus keeps clients looking exceptionally sharp.",
    photoUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300",
    specialties: ["beard-sculpting", "classic-haircut", "royal-treatment", "hot-towel-shave"],
    workingHours: {
      monday: { start: "09:00", end: "18:00", isClosed: true },
      tuesday: { start: "09:00", end: "18:00", isClosed: false },
      wednesday: { start: "09:00", end: "18:00", isClosed: false },
      thursday: { start: "09:00", end: "18:00", isClosed: false },
      friday: { start: "09:00", end: "19:00", isClosed: false },
      saturday: { start: "09:00", end: "18:00", isClosed: false },
      sunday: { start: "10:00", end: "16:00", isClosed: false }
    }
  }
];

const INITIAL_SETTINGS: BusinessSettings = {
  shopHours: {
    monday: { start: "09:00", end: "18:00", isClosed: false },
    tuesday: { start: "09:00", end: "18:00", isClosed: false },
    wednesday: { start: "09:00", end: "18:00", isClosed: false },
    thursday: { start: "09:00", end: "18:00", isClosed: false },
    friday: { start: "09:00", end: "20:00", isClosed: false },
    saturday: { start: "09:00", end: "18:00", isClosed: false },
    sunday: { start: "10:00", end: "16:00", isClosed: false }
  },
  holidays: ["2026-12-25", "2026-01-01"],
  contactInfo: {
    address: "104 Slate & Razor Boulevard, Suite B, Metropolis",
    phone: "+1 (555) 323-3723",
    email: "bookings@slateandrazor.com",
    instagram: "slate.and.razor",
    facebook: "slate.and.razor"
  }
};

// Initialize localStorage with seed data if they do not exist
const initLocalStorageIfNeeded = () => {
  if (!localStorage.getItem("local_services")) {
    localStorage.setItem("local_services", JSON.stringify(INITIAL_SERVICES));
  }
  if (!localStorage.getItem("local_barbers")) {
    localStorage.setItem("local_barbers", JSON.stringify(INITIAL_BARBERS));
  }
  if (!localStorage.getItem("local_settings")) {
    localStorage.setItem("local_settings", JSON.stringify(INITIAL_SETTINGS));
  }
  if (!localStorage.getItem("local_bookings")) {
    localStorage.setItem("local_bookings", JSON.stringify([]));
  }
};

export const getLocalServices = (): Service[] => {
  initLocalStorageIfNeeded();
  try {
    return JSON.parse(localStorage.getItem("local_services") || "[]");
  } catch {
    return INITIAL_SERVICES;
  }
};

export const saveLocalService = (service: Service) => {
  const current = getLocalServices();
  const idx = current.findIndex(s => s.id === service.id);
  if (idx > -1) {
    current[idx] = service;
  } else {
    current.push(service);
  }
  localStorage.setItem("local_services", JSON.stringify(current));
};

export const deleteLocalService = (id: string) => {
  const current = getLocalServices();
  const filtered = current.filter(s => s.id !== id);
  localStorage.setItem("local_services", JSON.stringify(filtered));
};

export const getLocalBarbers = (): Barber[] => {
  initLocalStorageIfNeeded();
  try {
    return JSON.parse(localStorage.getItem("local_barbers") || "[]");
  } catch {
    return INITIAL_BARBERS;
  }
};

export const saveLocalBarber = (barber: Barber) => {
  const current = getLocalBarbers();
  const idx = current.findIndex(b => b.id === barber.id);
  if (idx > -1) {
    current[idx] = barber;
  } else {
    current.push(barber);
  }
  localStorage.setItem("local_barbers", JSON.stringify(current));
};

export const deleteLocalBarber = (id: string) => {
  const current = getLocalBarbers();
  const filtered = current.filter(b => b.id !== id);
  localStorage.setItem("local_barbers", JSON.stringify(filtered));
};

export const getLocalSettings = (): BusinessSettings => {
  initLocalStorageIfNeeded();
  try {
    return JSON.parse(localStorage.getItem("local_settings") || "{}");
  } catch {
    return INITIAL_SETTINGS;
  }
};

export const saveLocalSettings = (settings: BusinessSettings) => {
  localStorage.setItem("local_settings", JSON.stringify(settings));
};

export const getLocalBookings = (): any[] => {
  initLocalStorageIfNeeded();
  try {
    return JSON.parse(localStorage.getItem("local_bookings") || "[]");
  } catch {
    return [];
  }
};

export const addLocalBooking = (booking: any) => {
  const current = getLocalBookings();
  current.push(booking);
  localStorage.setItem("local_bookings", JSON.stringify(current));
};

export const updateLocalBookingStatus = (id: string, status: string) => {
  const current = getLocalBookings();
  const idx = current.findIndex(b => b.id === id || b.firebaseDocId === id);
  if (idx > -1) {
    current[idx].status = status;
    localStorage.setItem("local_bookings", JSON.stringify(current));
  }
};

export const deleteLocalBooking = (id: string) => {
  const current = getLocalBookings();
  const filtered = current.filter(b => b.id !== id && b.firebaseDocId !== id);
  localStorage.setItem("local_bookings", JSON.stringify(filtered));
};
