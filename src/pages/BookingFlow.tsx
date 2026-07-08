import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { collection, getDocs, addDoc, query, where, doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { Service, Barber, Booking, BookingStatus } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { 
  Scissors, User, Calendar as CalendarIcon, Clock, 
  Check, ChevronRight, ChevronLeft, ShieldAlert, BadgeInfo 
} from "lucide-react";
import { getLocalServices, getLocalBarbers, getLocalBookings, addLocalBooking } from "../utils/localDb";

export const BookingFlow: React.FC = () => {
  const { user, profile } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Load selection from query params (if any)
  const queryServiceId = searchParams.get("service");
  const queryBarberId = searchParams.get("barber");

  // State
  const [services, setServices] = useState<Service[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [loading, setLoading] = useState(true);

  // Wizard Steps: 1: Service, 2: Barber, 3: Date & Time, 4: Contact, 5: Review
  const [step, setStep] = useState(1);

  // Selection state
  const [selectedServices, setSelectedServices] = useState<Service[]>([]);
  const [selectedBarber, setSelectedBarber] = useState<Barber | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(""); // YYYY-MM-DD
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>(""); // HH:MM

  // Contact details
  const [custName, setCustName] = useState("");
  const [custEmail, setCustEmail] = useState("");
  const [custPhone, setCustPhone] = useState("");

  // Booked slots list on the selected date/barber
  const [existingBookings, setExistingBookings] = useState<Booking[]>([]);
  const [bookingLoading, setBookingLoading] = useState(false);

  // Fetch initial services & barbers
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        let servicesList: Service[] = [];
        let barbersList: Barber[] = [];

        try {
          const servicesSnap = await getDocs(collection(db, "services"));
          servicesList = servicesSnap.docs.map((d) => d.data() as Service);
        } catch (err) {
          console.warn("Firestore services fetch failed in BookingFlow:", err);
        }

        if (servicesList.length === 0) {
          servicesList = getLocalServices();
        }
        setServices(servicesList);

        // Pre-select service from query param if provided
        if (queryServiceId) {
          const match = servicesList.find((s) => s.id === queryServiceId);
          if (match) setSelectedServices([match]);
        }

        try {
          const barbersSnap = await getDocs(collection(db, "barbers"));
          barbersList = barbersSnap.docs.map((d) => d.data() as Barber);
        } catch (err) {
          console.warn("Firestore barbers fetch failed in BookingFlow:", err);
        }

        if (barbersList.length === 0) {
          barbersList = getLocalBarbers();
        }
        setBarbers(barbersList);

        // Pre-select barber from query param if provided
        if (queryBarberId) {
          const match = barbersList.find((b) => b.id === queryBarberId);
          if (match) setSelectedBarber(match);
        }
      } catch (err) {
        console.error("Error fetching data for booking:", err);
        showToast("Failed to load booking configurations. Fallback active.", "error");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [queryServiceId, queryBarberId]);

  // Sync logged in user profile to contact inputs
  useEffect(() => {
    if (user) {
      setCustName(profile?.name || user.displayName || "");
      setCustEmail(profile?.email || user.email || "");
      setCustPhone(profile?.phone || "");
    }
  }, [user, profile]);

  // Fetch busy slots when selected date or selected barber changes
  useEffect(() => {
    if (!selectedDate || !selectedBarber) return;

    const fetchBusySlots = async () => {
      try {
        let list: Booking[] = [];
        try {
          const q = query(
            collection(db, "bookings"),
            where("barberId", "==", selectedBarber.id),
            where("date", "==", selectedDate),
            where("status", "in", ["pending", "confirmed"])
          );
          const snap = await getDocs(q);
          list = snap.docs.map((d) => d.data() as Booking);
        } catch (err) {
          console.warn("Firestore fetch of busy slots failed, loading locally:", err);
          list = getLocalBookings().filter((b: any) => 
            b.barberId === selectedBarber.id && 
            b.date === selectedDate && 
            ["pending", "confirmed"].includes(b.status)
          );
        }
        setExistingBookings(list);
      } catch (err) {
        console.error("Error fetching day availability:", err);
      }
    };
    fetchBusySlots();
  }, [selectedDate, selectedBarber]);

  // Get total pricing and duration of currently selected services
  const totalCost = selectedServices.reduce((sum, s) => sum + s.price, 0);
  const totalDuration = selectedServices.reduce((sum, s) => sum + s.durationMinutes, 0);

  // Generate 15-day calendar starting tomorrow or today
  const generateDates = () => {
    const dates = [];
    const today = new Date();
    // Start offering from tomorrow to prevent scheduling past slots easily
    for (let i = 1; i <= 15; i++) {
      const nextDate = new Date(today);
      nextDate.setDate(today.getDate() + i);
      const yyyy = nextDate.getFullYear();
      const mm = String(nextDate.getMonth() + 1).padStart(2, "0");
      const dd = String(nextDate.getDate()).padStart(2, "0");
      const dayString = `${yyyy}-${mm}-${dd}`;
      
      const weekdayName = nextDate.toLocaleDateString("en-US", { weekday: "short" });
      const dayNum = nextDate.getDate();
      const monthName = nextDate.toLocaleDateString("en-US", { month: "short" });

      dates.push({
        value: dayString,
        weekday: weekdayName,
        dayNum,
        month: monthName,
        isSunday: nextDate.getDay() === 0
      });
    }
    return dates;
  };

  // Generate standard 30-minute interval slots from 09:00 to 18:00
  const generateTimeSlots = () => {
    const slots = [];
    const startHour = 9;
    const endHour = 18;

    for (let hour = startHour; hour < endHour; hour++) {
      const hh = String(hour).padStart(2, "0");
      slots.push(`${hh}:00`);
      slots.push(`${hh}:30`);
    }
    return slots;
  };

  // Check if a generated time slot is busy or overlaps with existing bookings
  const isSlotBooked = (slotTime: string) => {
    // If barber is closed on Sunday or has no schedule
    if (!selectedDate) return true;

    // Convert time string "HH:MM" to minutes for interval check
    const [sh, sm] = slotTime.split(":").map(Number);
    const slotMinutesStart = sh * 60 + sm;
    const slotMinutesEnd = slotMinutesStart + totalDuration;

    return existingBookings.some((booking) => {
      const [bhStart, bmStart] = booking.startTime.split(":").map(Number);
      const [bhEnd, bmEnd] = booking.endTime.split(":").map(Number);
      const bookingMinutesStart = bhStart * 60 + bmStart;
      const bookingMinutesEnd = bhEnd * 60 + bmEnd;

      // Overlap condition: (StartA < EndB) and (EndA > StartB)
      return slotMinutesStart < bookingMinutesEnd && slotMinutesEnd > bookingMinutesStart;
    });
  };

  const handleServiceToggle = (service: Service) => {
    if (selectedServices.some((s) => s.id === service.id)) {
      setSelectedServices(selectedServices.filter((s) => s.id !== service.id));
    } else {
      setSelectedServices([...selectedServices, service]);
    }
  };

  // Handle Wizard Steps Validation & Navigation
  const nextStep = () => {
    if (step === 1 && selectedServices.length === 0) {
      showToast("Please select at least one grooming service", "error");
      return;
    }
    if (step === 2 && !selectedBarber) {
      showToast("Please choose a barber specialist", "error");
      return;
    }
    if (step === 3 && (!selectedDate || !selectedTimeSlot)) {
      showToast("Please select an available date and time slot", "error");
      return;
    }
    if (step === 4) {
      if (!custName || !custEmail || !custPhone) {
        showToast("Please fill in your contact information", "error");
        return;
      }
      // Simple email validation regex
      if (!/\S+@\S+\.\S+/.test(custEmail)) {
        showToast("Please enter a valid email address", "error");
        return;
      }
    }
    setStep(step + 1);
  };

  const prevStep = () => {
    setStep(step - 1);
  };

  // Submit and Save Booking
  const handleConfirmBooking = async () => {
    if (!selectedBarber || selectedServices.length === 0 || !selectedDate || !selectedTimeSlot) {
      showToast("Booking parameters are incomplete", "error");
      return;
    }

    setBookingLoading(true);

    try {
      // Calculate end time
      const [sh, sm] = selectedTimeSlot.split(":").map(Number);
      const totalMinutes = sh * 60 + sm + totalDuration;
      const eh = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
      const em = String(totalMinutes % 60).padStart(2, "0");
      const endTimeString = `${eh}:${em}`;

      const bookingData: Partial<Booking> = {
        id: Math.random().toString(36).substring(2, 11),
        customerId: user?.uid || "guest-" + Math.random().toString(36).substring(2, 7),
        customerName: custName,
        customerEmail: custEmail,
        customerPhone: custPhone,
        barberId: selectedBarber.id,
        barberName: selectedBarber.name,
        serviceIds: selectedServices.map((s) => s.id),
        date: selectedDate,
        startTime: selectedTimeSlot,
        endTime: endTimeString,
        status: "confirmed", // auto-confirm for high-contrast instant booking
        totalPrice: totalCost,
        totalDuration: totalDuration,
        createdAt: new Date().toISOString()
      };

      addLocalBooking(bookingData);

      try {
        await addDoc(collection(db, "bookings"), bookingData);
      } catch (err) {
        console.warn("Firestore booking creation failed, confirmed locally:", err);
      }

      showToast("Appointment confirmed successfully!", "success");
      
      // Navigate to dashboard if logged in, or thank you screen
      if (user) {
        navigate("/dashboard");
      } else {
        navigate("/", { replace: true });
        showToast("Your guest appointment has been recorded!", "success");
      }
    } catch (err) {
      console.error("Booking error:", err);
      showToast("Could not submit booking. Please verify slots or connectivity.", "error");
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white text-black py-24 text-center">
        <Scissors className="w-8 h-8 animate-spin mx-auto mb-4 text-black" />
        <p className="text-neutral-500 font-light text-xs">Syncing studio availability...</p>
      </div>
    );
  }

  const dateCards = generateDates();
  const timeSlots = generateTimeSlots();

  return (
    <div className="bg-white text-black min-h-[85vh] py-16 px-4 sm:px-6 lg:px-8 selection:bg-black selection:text-white">
      <div className="max-w-4xl mx-auto">
        
        {/* Step Indicator Header */}
        <div className="mb-12">
          <div className="flex items-center justify-between text-black/40 text-[10px] font-bold tracking-[0.25em] uppercase mb-4">
            <span>Progress</span>
            <span>Step {step} of 5</span>
          </div>
          <div className="grid grid-cols-5 gap-2 h-1 bg-black/5 border border-black/5">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div
                key={idx}
                className={`h-full transition-all duration-350 ${
                  idx + 1 <= step ? "bg-black" : "bg-neutral-100"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Wizard Panel */}
        <div className="bg-white border border-black/10 p-8 sm:p-10 space-y-8">
          <AnimatePresence mode="wait">
            
            {/* STEP 1: SELECT SERVICES */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-6"
              >
                <div className="space-y-2.5">
                  <span className="text-[9px] uppercase tracking-[0.3em] text-black/40 font-bold block">Grooming Options</span>
                  <h2 className="text-2xl font-black uppercase tracking-tight">Select Services</h2>
                  <p className="text-black/60 text-xs font-light leading-relaxed">
                    Select one or multiple services. We will aggregate the prices and reserve an adequate duration window.
                  </p>
                </div>

                <div className="space-y-3">
                  {services.map((service) => {
                    const isSelected = selectedServices.some((s) => s.id === service.id);
                    return (
                      <div
                        key={service.id}
                        onClick={() => handleServiceToggle(service)}
                        className={`group border p-5 flex items-center justify-between cursor-pointer transition-all ${
                          isSelected 
                            ? "border-black bg-neutral-100" 
                            : "border-black/5 hover:border-black/15 bg-neutral-50"
                        }`}
                      >
                        <div className="flex items-start gap-4">
                          <div className={`w-4 h-4 flex-shrink-0 border flex items-center justify-center mt-1 rounded-none transition-all ${
                            isSelected ? "border-black bg-black text-white" : "border-black/20 bg-white group-hover:border-black/40"
                          }`}>
                            {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                          <div>
                            <h4 className="text-sm font-black uppercase tracking-wider text-black">
                              {service.name}
                            </h4>
                            <p className="text-black/50 text-xs font-light mt-1.5 max-w-lg leading-relaxed">
                              {service.description}
                            </p>
                            <span className="inline-block mt-2 font-mono text-[9px] tracking-widest text-black/30 uppercase font-semibold">
                              {service.durationMinutes} min • {service.category}
                            </span>
                          </div>
                        </div>
                        <div className="text-right pl-4 shrink-0">
                          <span className="text-sm font-mono font-bold text-black/80">${service.price}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* STEP 2: SELECT BARBER */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-6"
              >
                <div className="space-y-2.5">
                  <span className="text-[9px] uppercase tracking-[0.3em] text-black/40 font-bold block">Master Artisans</span>
                  <h2 className="text-2xl font-black uppercase tracking-tight">Choose Barber</h2>
                  <p className="text-black/60 text-xs font-light leading-relaxed">
                    Select your preferred barber specialist or find a master stylist for your cut.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {barbers.map((barber) => {
                    const isSelected = selectedBarber?.id === barber.id;
                    return (
                      <div
                        key={barber.id}
                        onClick={() => setSelectedBarber(barber)}
                        className={`group border overflow-hidden cursor-pointer transition-all flex flex-col justify-between ${
                          isSelected 
                            ? "border-black bg-neutral-100" 
                            : "border-black/5 hover:border-black/15 bg-neutral-50"
                        }`}
                      >
                        <div className="aspect-[4/5] bg-neutral-100 overflow-hidden relative border-b border-black/5">
                          <img
                            src={barber.photoUrl}
                            alt={barber.name}
                            className="w-full h-full object-cover grayscale contrast-125 transition-transform duration-500 group-hover:scale-105"
                            referrerPolicy="no-referrer"
                          />
                          {isSelected && (
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                              <div className="bg-black text-white p-3 border border-black">
                                <Check className="w-5 h-5 stroke-[3]" />
                              </div>
                            </div>
                          )}
                        </div>
                        <div className="p-5 space-y-2">
                          <h4 className="text-xs font-black uppercase tracking-wider text-black">
                            {barber.name}
                          </h4>
                          <p className="text-[10px] text-black/50 line-clamp-2 leading-relaxed font-light">
                            {barber.bio}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* STEP 3: SELECT DATE & TIME */}
            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-8"
              >
                <div className="space-y-2.5">
                  <span className="text-[9px] uppercase tracking-[0.3em] text-black/40 font-bold block">Availability Matrix</span>
                  <h2 className="text-2xl font-black uppercase tracking-tight">Date &amp; Time</h2>
                  <p className="text-black/60 text-xs font-light leading-relaxed">
                    Real-time available slots for {selectedBarber?.name}. Closed on Sundays.
                  </p>
                </div>

                {/* Calendar Date Cards List */}
                <div className="space-y-3">
                  <h4 className="text-[9px] font-bold tracking-widest text-black/40 uppercase">
                    Select Date
                  </h4>
                  <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-thin">
                    {dateCards.map((dc) => {
                      const isSelected = selectedDate === dc.value;
                      const isClosed = dc.isSunday; // Sundays closed
                      return (
                        <button
                          key={dc.value}
                          disabled={isClosed}
                          onClick={() => {
                            setSelectedDate(dc.value);
                            setSelectedTimeSlot(""); // Reset time on date change
                          }}
                          className={`flex-shrink-0 w-20 py-4 border text-center flex flex-col justify-between items-center transition-all cursor-pointer rounded-none ${
                            isClosed
                              ? "opacity-20 cursor-not-allowed border-black/5 text-neutral-300"
                              : isSelected
                              ? "border-black bg-black text-white"
                              : "border-black/10 hover:border-black/20 bg-neutral-50 text-black/80 hover:text-black"
                          }`}
                        >
                          <span className="text-[9px] font-bold tracking-widest uppercase">{dc.month}</span>
                          <span className="text-base font-extrabold my-1">{dc.dayNum}</span>
                          <span className="text-[9px] font-mono tracking-wider opacity-60">{dc.weekday}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Time Slots Selector */}
                {selectedDate && (
                  <div className="space-y-4">
                    <h4 className="text-[9px] font-bold tracking-widest text-black/40 uppercase">
                      Select Available Time
                    </h4>
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                      {timeSlots.map((slot) => {
                        const isBooked = isSlotBooked(slot);
                        const isSelected = selectedTimeSlot === slot;
                        return (
                          <button
                            key={slot}
                            disabled={isBooked}
                            onClick={() => setSelectedTimeSlot(slot)}
                            className={`py-3.5 border text-center font-mono text-xs transition-all rounded-none cursor-pointer ${
                              isBooked
                                ? "opacity-20 cursor-not-allowed bg-white border-black/5 text-neutral-300"
                                : isSelected
                                ? "border-black bg-black text-white font-bold"
                                : "border-black/10 hover:border-black/20 text-black/90 bg-neutral-50 hover:text-black"
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* STEP 4: CONTACT INFO */}
            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-6"
              >
                <div className="space-y-2.5">
                  <span className="text-[9px] uppercase tracking-[0.3em] text-black/40 font-bold block">Security Logs</span>
                  <h2 className="text-2xl font-black uppercase tracking-tight">Your Details</h2>
                  <p className="text-black/60 text-xs font-light leading-relaxed">
                    Provide your contact details. These details are used to confirm and manage your session logs.
                  </p>
                </div>

                <div className="space-y-5">
                  {/* Name */}
                  <div className="space-y-2">
                    <label className="text-[9px] font-bold tracking-widest uppercase text-black/40 block">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Liam Sterling"
                      value={custName}
                      onChange={(e) => setCustName(e.target.value)}
                      className="w-full bg-white border border-black/10 text-black text-xs px-4 py-3.5 focus:outline-none focus:border-black transition-all rounded-none font-light tracking-wide"
                    />
                  </div>

                  {/* Email */}
                  <div className="space-y-2">
                    <label className="text-[9px] font-bold tracking-widest uppercase text-black/40 block">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="liam.sterling@example.com"
                      value={custEmail}
                      onChange={(e) => setCustEmail(e.target.value)}
                      className="w-full bg-white border border-black/10 text-black text-xs px-4 py-3.5 focus:outline-none focus:border-black transition-all rounded-none font-light tracking-wide"
                    />
                  </div>

                  {/* Phone */}
                  <div className="space-y-2">
                    <label className="text-[9px] font-bold tracking-widest uppercase text-black/40 block">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. +1 (555) 012-3456"
                      value={custPhone}
                      onChange={(e) => setCustPhone(e.target.value)}
                      className="w-full bg-white border border-black/10 text-black text-xs px-4 py-3.5 focus:outline-none focus:border-black transition-all rounded-none font-light tracking-wide"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 5: REVIEW & SECURE BOOK */}
            {step === 5 && (
              <motion.div
                key="step5"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-6"
              >
                <div className="space-y-2.5">
                  <span className="text-[9px] uppercase tracking-[0.3em] text-black/40 font-bold block">Final Check</span>
                  <h2 className="text-2xl font-black uppercase tracking-tight">Review &amp; Confirm</h2>
                  <p className="text-black/60 text-xs font-light leading-relaxed">
                    Review your curated appointment schedule details before saving.
                  </p>
                </div>

                <div className="border border-black/10 bg-neutral-50 p-6 sm:p-8 space-y-6">
                  {/* Services Row */}
                  <div className="space-y-2.5">
                    <span className="text-[9px] font-bold tracking-widest text-black/40 uppercase block">
                      Booked Services
                    </span>
                    <div className="space-y-2">
                      {selectedServices.map((s) => (
                        <div key={s.id} className="flex justify-between items-center text-xs">
                          <span className="font-black text-black/95 uppercase tracking-wide">{s.name}</span>
                          <span className="font-mono text-black/60">${s.price}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Specialist & Schedule */}
                  <div className="grid grid-cols-2 gap-6 pt-5 border-t border-black/5">
                    <div className="space-y-1.5">
                      <span className="text-[9px] font-bold tracking-widest text-black/40 uppercase block">
                        Barber Specialist
                      </span>
                      <span className="text-xs font-black text-black/95 uppercase tracking-wide">{selectedBarber?.name}</span>
                    </div>
                    <div className="space-y-1.5">
                      <span className="text-[9px] font-bold tracking-widest text-black/40 uppercase block">
                        Time &amp; Date
                      </span>
                      <span className="text-xs font-black text-black/95 uppercase font-mono tracking-wide">
                        {selectedDate} at {selectedTimeSlot}
                      </span>
                    </div>
                  </div>

                  {/* Contact Summary */}
                  <div className="space-y-1.5 pt-5 border-t border-black/5">
                    <span className="text-[9px] font-bold tracking-widest text-black/40 uppercase block">
                      Client Contact
                    </span>
                    <p className="text-xs text-black/70 font-light">
                      {custName} • {custEmail} • <span className="font-mono text-black/50">{custPhone}</span>
                    </p>
                  </div>

                  {/* Grand Totals */}
                  <div className="pt-6 border-t border-black/10 flex justify-between items-end">
                    <div className="space-y-1">
                      <span className="text-[9px] font-bold tracking-widest text-black/40 uppercase block">
                        Total Duration
                      </span>
                      <span className="text-xs text-black/50 font-light">{totalDuration} minutes</span>
                    </div>
                    <div className="text-right space-y-1">
                      <span className="text-[9px] font-bold tracking-widest text-black/40 uppercase block">
                        Total Cost
                      </span>
                      <span className="text-2xl font-mono font-bold text-black">${totalCost}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3 bg-neutral-50 border border-black/5 p-4">
                  <BadgeInfo className="w-4 h-4 text-black/40 flex-shrink-0 mt-0.5" />
                  <p className="text-[10px] text-black/50 leading-relaxed font-light">
                    Cancellation policy: Please notify us at least 12 hours in advance to cancel or reschedule. Guest entries can be managed by reaching our reception desk.
                  </p>
                </div>
              </motion.div>
            )}

          </AnimatePresence>

          {/* Controls Footer */}
          <div className="border-t border-black/5 pt-6 flex items-center justify-between gap-4">
            {step > 1 ? (
              <button
                onClick={prevStep}
                className="px-6 py-3 border border-black/10 text-black/60 hover:text-black hover:border-black/30 text-[10px] font-bold tracking-widest uppercase transition-all rounded-none flex items-center gap-2 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Back
              </button>
            ) : (
              <div />
            )}

            {step < 5 ? (
              <button
                onClick={nextStep}
                className="px-8 py-3.5 border border-black bg-black text-white hover:bg-transparent hover:text-black text-[10px] font-bold tracking-widest uppercase transition-all rounded-none flex items-center gap-2 cursor-pointer ml-auto"
              >
                Continue
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                disabled={bookingLoading}
                onClick={handleConfirmBooking}
                className="px-10 py-4 bg-black text-white hover:bg-transparent hover:text-black disabled:bg-neutral-100 disabled:text-neutral-400 text-[10px] font-bold tracking-widest uppercase transition-all rounded-none flex items-center gap-2 cursor-pointer ml-auto border border-black"
              >
                {bookingLoading ? "Reserving Slot..." : "Secure Appointment"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
