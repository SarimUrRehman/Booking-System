import { collection, getDocs, setDoc, doc } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../firebase";
import { Service, Barber, BusinessSettings } from "../types";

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

export async function seedDatabaseIfNeeded() {
  try {
    let servicesSnap;
    try {
      servicesSnap = await getDocs(collection(db, "services"));
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, "services");
      return;
    }

    if (servicesSnap && servicesSnap.empty) {
      console.log("Seeding initial data...");

      // 1. Seed Services
      for (const service of INITIAL_SERVICES) {
        const ref = doc(db, "services", service.id);
        try {
          await setDoc(ref, service);
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `services/${service.id}`);
        }
      }

      // 2. Seed Barbers
      for (const barber of INITIAL_BARBERS) {
        const ref = doc(db, "barbers", barber.id);
        try {
          await setDoc(ref, barber);
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `barbers/${barber.id}`);
        }
      }

      // 3. Seed Settings last (this acts as the 'seeded' indicator in security rules)
      const settingsRef = doc(db, "settings", "general");
      try {
        await setDoc(settingsRef, INITIAL_SETTINGS);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, "settings/general");
      }

      console.log("Database seeded successfully!");
    }
  } catch (error) {
    console.error("Failed to seed database:", error);
  }
}
