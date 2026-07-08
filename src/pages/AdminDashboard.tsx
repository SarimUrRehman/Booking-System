import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  collection, getDocs, doc, addDoc, updateDoc, deleteDoc, query, where, writeBatch, setDoc 
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { Booking, Service, Barber, BusinessSettings, ServiceCategory } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { 
  Shield, Calendar, DollarSign, Users, Scissors, 
  Trash2, Plus, Edit, Check, X, ToggleLeft, 
  Clock, MapPin, Store, Sparkles, Filter 
} from "lucide-react";
import { 
  getLocalServices, saveLocalService, deleteLocalService,
  getLocalBarbers, saveLocalBarber, deleteLocalBarber,
  getLocalSettings, saveLocalSettings,
  getLocalBookings, updateLocalBookingStatus
} from "../utils/localDb";

export const AdminDashboard: React.FC = () => {
  const { user, profile } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  // Redirect if not admin
  useEffect(() => {
    if (profile && profile.role !== "admin") {
      showToast("Access Restricted. Admins Only.", "error");
      navigate("/dashboard");
    }
  }, [profile, navigate]);

  // Tab State: "overview", "bookings", "services", "barbers", "settings"
  const [activeTab, setActiveTab] = useState<"overview" | "bookings" | "services" | "barbers" | "settings">("overview");

  // Core collections data
  const [bookings, setBookings] = useState<any[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [loading, setLoading] = useState(true);

  // Filter state for Booking Management
  const [filterBarber, setFilterBarber] = useState<string>("all");
  const [filterDate, setFilterDate] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  // CRUD Forms State: Services
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [serviceForm, setServiceForm] = useState({
    name: "",
    description: "",
    price: 30,
    durationMinutes: 30,
    imageUrl: "",
    category: "haircut" as ServiceCategory
  });

  // CRUD Forms State: Barbers
  const [showBarberModal, setShowBarberModal] = useState(false);
  const [editingBarber, setEditingBarber] = useState<Barber | null>(null);
  const [barberForm, setBarberForm] = useState({
    name: "",
    bio: "",
    photoUrl: "",
    specialties: [] as string[]
  });

  // Settings form state
  const [settingsForm, setSettingsForm] = useState<BusinessSettings | null>(null);

  const loadAdminData = async () => {
    try {
      setLoading(true);
      let bookingsList: any[] = [];
      let servicesList: Service[] = [];
      let barbersList: Barber[] = [];
      let generalSettings: BusinessSettings | null = null;

      try {
        const bookingsSnap = await getDocs(collection(db, "bookings"));
        bookingsList = bookingsSnap.docs.map((d) => ({
          ...d.data(),
          firebaseDocId: d.id
        })) as any[];
      } catch (err) {
        console.warn("Firestore bookings fetch failed, falling back to local storage:", err);
        bookingsList = getLocalBookings();
      }

      try {
        const servicesSnap = await getDocs(collection(db, "services"));
        servicesList = servicesSnap.docs.map((d) => d.data() as Service);
        if (servicesList.length === 0) {
          servicesList = getLocalServices();
        }
      } catch (err) {
        console.warn("Firestore services fetch failed, falling back to local storage:", err);
        servicesList = getLocalServices();
      }

      try {
        const barbersSnap = await getDocs(collection(db, "barbers"));
        barbersList = barbersSnap.docs.map((d) => d.data() as Barber);
        if (barbersList.length === 0) {
          barbersList = getLocalBarbers();
        }
      } catch (err) {
        console.warn("Firestore barbers fetch failed, falling back to local storage:", err);
        barbersList = getLocalBarbers();
      }

      try {
        const settingsSnap = await getDocs(collection(db, "settings"));
        if (!settingsSnap.empty) {
          generalSettings = settingsSnap.docs[0].data() as BusinessSettings;
        } else {
          generalSettings = getLocalSettings();
        }
      } catch (err) {
        console.warn("Firestore settings fetch failed, falling back to local storage:", err);
        generalSettings = getLocalSettings();
      }

      bookingsList.sort((a, b) => b.date.localeCompare(a.date));
      setBookings(bookingsList);
      setServices(servicesList);
      setBarbers(barbersList);
      setSettings(generalSettings);
      setSettingsForm(generalSettings);
    } catch (err) {
      console.error("Error loading admin information:", err);
      showToast("Failed to load studio data logs. Fallback active.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  // UPDATE STATUS Trigger
  const handleUpdateStatus = async (firebaseDocId: string, newStatus: string) => {
    updateLocalBookingStatus(firebaseDocId, newStatus);
    try {
      const docRef = doc(db, "bookings", firebaseDocId);
      await updateDoc(docRef, { status: newStatus });
    } catch (err) {
      console.warn("Firestore updateDoc failed, updated locally:", err);
    }
    showToast(`Appointment status changed to ${newStatus}`, "success");
    loadAdminData();
  };

  // SERVICES CRUD
  const handleServiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceForm.name || !serviceForm.description) {
      showToast("Please provide service name & description", "error");
      return;
    }

    try {
      if (editingService) {
        const updatedService = { ...editingService, ...serviceForm };
        saveLocalService(updatedService);
        try {
          const docRef = doc(db, "services", editingService.id);
          await setDoc(docRef, updatedService as any, { merge: true });
        } catch (err) {
          console.warn("Firestore setDoc failed, updated locally:", err);
        }
        showToast("Service configuration updated", "success");
      } else {
        const id = serviceForm.name.toLowerCase().replace(/\s+/g, "-");
        const newService: Service = { id, ...serviceForm };
        saveLocalService(newService);
        try {
          const docRef = doc(db, "services", id);
          await setDoc(docRef, newService as any);
        } catch (err) {
          console.warn("Firestore setDoc failed, added locally:", err);
        }
        showToast("New service menu item added", "success");
      }
      setShowServiceModal(false);
      setEditingService(null);
      loadAdminData();
    } catch (err) {
      console.error(err);
      showToast("Error updating services", "error");
    }
  };

  const handleDeleteService = async (serviceId: string) => {
    if (!window.confirm("Are you sure you want to remove this service?")) return;
    deleteLocalService(serviceId);
    try {
      const snap = await getDocs(query(collection(db, "services"), where("id", "==", serviceId)));
      if (!snap.empty) {
        await deleteDoc(doc(db, "services", snap.docs[0].id));
      }
    } catch (err) {
      console.warn("Firestore deleteDoc failed, removed locally:", err);
    }
    showToast("Service removed successfully", "success");
    loadAdminData();
  };

  // BARBERS CRUD
  const handleBarberSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!barberForm.name || !barberForm.bio) {
      showToast("Please fill in Barber Name and biography", "error");
      return;
    }

    try {
      if (editingBarber) {
        const updatedBarber = { ...editingBarber, ...barberForm };
        saveLocalBarber(updatedBarber);
        try {
          const docRef = doc(db, "barbers", editingBarber.id);
          await setDoc(docRef, updatedBarber as any, { merge: true });
        } catch (err) {
          console.warn("Firestore setDoc failed, updated locally:", err);
        }
        showToast("Barber profile updated", "success");
      } else {
        const id = barberForm.name.toLowerCase().replace(/\s+/g, "-");
        const newBarber: Barber = {
          id,
          name: barberForm.name,
          bio: barberForm.bio,
          photoUrl: barberForm.photoUrl || "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=300",
          specialties: barberForm.specialties,
          workingHours: {
            monday: { start: "09:00", end: "18:00", isClosed: false },
            tuesday: { start: "09:00", end: "18:00", isClosed: false },
            wednesday: { start: "09:00", end: "18:00", isClosed: false },
            thursday: { start: "09:00", end: "18:00", isClosed: false },
            friday: { start: "09:00", end: "20:00", isClosed: false },
            saturday: { start: "09:00", end: "18:00", isClosed: false },
            sunday: { start: "10:00", end: "16:00", isClosed: true }
          }
        };
        saveLocalBarber(newBarber);
        try {
          const docRef = doc(db, "barbers", id);
          await setDoc(docRef, newBarber as any);
        } catch (err) {
          console.warn("Firestore setDoc failed, recruited locally:", err);
        }
        showToast("New Barber specialist recruited", "success");
      }
      setShowBarberModal(false);
      setEditingBarber(null);
      loadAdminData();
    } catch (err) {
      console.error(err);
      showToast("Error configuring barber", "error");
    }
  };

  const handleDeleteBarber = async (barberId: string) => {
    if (!window.confirm("Are you sure you want to dismiss this barber?")) return;
    deleteLocalBarber(barberId);
    try {
      const snap = await getDocs(query(collection(db, "barbers"), where("id", "==", barberId)));
      if (!snap.empty) {
        await deleteDoc(doc(db, "barbers", snap.docs[0].id));
      }
    } catch (err) {
      console.warn("Firestore deleteDoc failed, dismissed locally:", err);
    }
    showToast("Barber removed successfully", "success");
    loadAdminData();
  };

  // BUSINESS SETTINGS
  const handleSettingsUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsForm) return;

    saveLocalSettings(settingsForm);
    try {
      const docRef = doc(db, "settings", "general");
      await setDoc(docRef, settingsForm as any, { merge: true });
    } catch (err) {
      console.warn("Firestore setDoc failed, saved settings locally:", err);
    }
    showToast("Studio configurations saved successfully", "success");
    setSettings(settingsForm);
  };

  // Filter Bookings logic
  const filteredBookings = bookings.filter((b) => {
    const matchesBarber = filterBarber === "all" || b.barberId === filterBarber;
    const matchesDate = !filterDate || b.date === filterDate;
    const matchesStatus = filterStatus === "all" || b.status === filterStatus;
    return matchesBarber && matchesDate && matchesStatus;
  });

  // Calculate Overview Dashboard Statistics
  const todayStr = new Date().toISOString().split("T")[0];
  const activeBookings = bookings.filter((b) => b.status !== "cancelled");
  const todayBookings = bookings.filter((b) => b.date === todayStr && b.status !== "cancelled");
  const totalRevenueEst = activeBookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
  const mostBookedService = "Classic Haircut"; // Fallback static

  if (loading) {
    return (
      <div className="bg-white text-black py-24 text-center">
        <Shield className="w-8 h-8 animate-spin mx-auto mb-4 text-black" />
        <p className="text-neutral-500 font-light text-xs">Loading studio records...</p>
      </div>
    );
  }

  return (
    <div className="bg-white text-black min-h-[90vh] py-12 px-4 sm:px-6 lg:px-8 selection:bg-black selection:text-white">
      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* Header with Admin Shield */}
        <div className="border-b border-black/10 pb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 border border-black/10 bg-white text-black/40 px-3 py-1 text-[9px] font-bold tracking-widest uppercase">
              <Shield className="w-3 h-3 text-black" />
              Administrative Level Access
            </div>
            <h1 className="text-3xl font-black tracking-tighter uppercase leading-none">
              SLATE &amp; RAZOR <span className="text-black/40 font-light">CONSOLE</span>
            </h1>
          </div>

          {/* Navigation Tabs */}
          <div className="flex flex-wrap gap-2">
            {[
              { id: "overview", label: "Stats & Overview" },
              { id: "bookings", label: "Bookings List" },
              { id: "services", label: "Grooming Menu" },
              { id: "barbers", label: "Staff Profiles" },
              { id: "settings", label: "Studio Settings" }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`text-[10px] font-bold tracking-widest uppercase px-4 py-2.5 border transition-all cursor-pointer rounded-none ${
                  activeTab === tab.id
                    ? "bg-black text-white border-black"
                    : "bg-white text-black/50 border-black/10 hover:text-black hover:border-black/20"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* ========================================================
            TAB 1: STATS & OVERVIEW
            ======================================================== */}
        {activeTab === "overview" && (
          <div className="space-y-10">
            {/* Quick stats grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              
              {/* Stat 1 */}
              <div className="bg-white border border-black/10 p-6 space-y-4">
                <div className="flex justify-between items-center text-black/40">
                  <span className="text-[9px] font-bold tracking-widest uppercase">Estimated Revenue</span>
                  <DollarSign className="w-4 h-4 text-black/30" />
                </div>
                <div>
                  <h3 className="text-2xl font-mono font-bold">${totalRevenueEst}</h3>
                  <p className="text-black/40 text-[9px] mt-1">From all active reserved slots</p>
                </div>
              </div>

              {/* Stat 2 */}
              <div className="bg-white border border-black/10 p-6 space-y-4">
                <div className="flex justify-between items-center text-black/40">
                  <span className="text-[9px] font-bold tracking-widest uppercase">Total Bookings</span>
                  <Calendar className="w-4 h-4 text-black/30" />
                </div>
                <div>
                  <h3 className="text-2xl font-mono font-bold">{bookings.length}</h3>
                  <p className="text-black/40 text-[9px] mt-1">Historic &amp; upcoming sessions</p>
                </div>
              </div>

              {/* Stat 3 */}
              <div className="bg-white border border-black/10 p-6 space-y-4">
                <div className="flex justify-between items-center text-black/40">
                  <span className="text-[9px] font-bold tracking-widest uppercase">Reserved Slots Today</span>
                  <Clock className="w-4 h-4 text-black/30" />
                </div>
                <div>
                  <h3 className="text-2xl font-mono font-bold">{todayBookings.length}</h3>
                  <p className="text-black/40 text-[9px] mt-1">Active sessions for {todayStr}</p>
                </div>
              </div>

              {/* Stat 4 */}
              <div className="bg-white border border-black/10 p-6 space-y-4">
                <div className="flex justify-between items-center text-black/40">
                  <span className="text-[9px] font-bold tracking-widest uppercase">Master Barbers</span>
                  <Users className="w-4 h-4 text-black/30" />
                </div>
                <div>
                  <h3 className="text-2xl font-mono font-bold">{barbers.length}</h3>
                  <p className="text-black/40 text-[9px] mt-1">Recruited specialists on team</p>
                </div>
              </div>

            </div>

            {/* List of 5 Upcoming slots */}
            <div className="bg-white border border-black/10 p-6 space-y-4">
              <h3 className="text-[10px] font-bold tracking-[0.25em] uppercase text-black/40 pb-2 border-b border-black/5">
                LATEST BOOKINGS SUMMARY
              </h3>
              {bookings.length > 0 ? (
                <div className="divide-y divide-black/5">
                  {bookings.slice(0, 5).map((b) => (
                    <div key={b.firebaseDocId} className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-black uppercase tracking-wide">{b.customerName}</span>
                          <span className="text-black/40 font-light">• {b.customerEmail}</span>
                        </div>
                        <p className="text-black/50 font-light mt-1">
                          Date: <span className="font-bold text-black/80 font-mono">{b.date}</span> at <span className="font-bold text-black/80 font-mono">{b.startTime}</span> • Barber: {b.barberName}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-black font-bold">${b.totalPrice}</span>
                        <span className="text-[9px] font-bold tracking-widest uppercase bg-neutral-50 px-2 py-0.5 border border-black/10 text-black/60">
                          {b.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-black/40 text-xs font-light text-center py-6">No reservations booked yet.</p>
              )}
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 2: MANAGE BOOKINGS
            ======================================================== */}
        {activeTab === "bookings" && (
          <div className="space-y-6">
            
            {/* Filter Suite */}
            <div className="bg-white border border-black/10 p-5 flex flex-wrap items-center gap-4 text-xs">
              
              <div className="flex items-center gap-1.5 text-black/40 uppercase font-bold tracking-widest text-[9px]">
                <Filter className="w-3.5 h-3.5" />
                Filter Logs:
              </div>

              {/* Barber Filter */}
              <select
                value={filterBarber}
                onChange={(e) => setFilterBarber(e.target.value)}
                className="bg-white border border-black/10 px-3 py-2 text-black focus:outline-none focus:border-black text-xs rounded-none font-light tracking-wide"
              >
                <option value="all">All Barbers</option>
                {barbers.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>

              {/* Date Filter */}
              <input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="bg-white border border-black/10 px-3 py-1.5 text-black focus:outline-none focus:border-black text-xs rounded-none font-light"
              />

              {/* Status Filter */}
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="bg-white border border-black/10 px-3 py-2 text-black focus:outline-none focus:border-black text-xs rounded-none font-light tracking-wide"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>

              {/* Clear button */}
              {(filterBarber !== "all" || filterDate || filterStatus !== "all") && (
                <button
                  onClick={() => {
                    setFilterBarber("all");
                    setFilterDate("");
                    setFilterStatus("all");
                  }}
                  className="text-black/40 hover:text-black underline cursor-pointer text-[10px] font-bold tracking-widest uppercase"
                >
                  Clear Filters
                </button>
              )}

            </div>

            {/* List Grid */}
            <div className="space-y-4">
              {filteredBookings.length > 0 ? (
                filteredBookings.map((b) => (
                  <div
                    key={b.firebaseDocId}
                    className="bg-white border border-black/10 p-6 flex flex-col md:flex-row justify-between md:items-center gap-6"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-3">
                        <span className="text-[9px] font-mono tracking-widest uppercase bg-black text-white px-2 py-0.5 font-extrabold">
                          {b.status}
                        </span>
                        <span className="text-black/40 font-mono text-[9px]">ID: {b.id}</span>
                      </div>
                      <h4 className="text-base font-black uppercase tracking-wider text-black">
                        {b.customerName}
                      </h4>
                      <div className="space-y-1 text-xs text-black/50 font-light leading-relaxed">
                        <p>Services: <span className="text-black uppercase font-bold">{b.serviceIds?.join(", ")}</span></p>
                        <p>Date: <span className="text-black font-mono">{b.date}</span> @ <span className="text-black font-mono">{b.startTime} - {b.endTime}</span> • Specialist: <span className="text-black">{b.barberName}</span></p>
                        <p>Contact: {b.customerEmail} • <span className="font-mono text-black/60">{b.customerPhone}</span></p>
                      </div>
                    </div>

                    <div className="flex flex-row md:flex-col items-center md:items-end gap-3 justify-between md:justify-center border-t md:border-t-0 border-black/5 pt-4 md:pt-0">
                      <span className="text-lg font-mono font-bold text-black">${b.totalPrice}</span>
                      
                      <div className="flex items-center gap-2">
                        {b.status !== "completed" && b.status !== "cancelled" && (
                          <>
                            <button
                              onClick={() => handleUpdateStatus(b.firebaseDocId, "completed")}
                              className="bg-black hover:bg-neutral-800 text-white hover:text-white text-[9px] font-bold tracking-widest uppercase px-3 py-2 border border-black/10 transition-all rounded-none cursor-pointer"
                              title="Mark Session Completed"
                            >
                              Complete
                            </button>
                            <button
                              onClick={() => handleUpdateStatus(b.firebaseDocId, "cancelled")}
                              className="text-black/40 hover:text-black text-[9px] font-bold tracking-widest uppercase px-3 py-2 cursor-pointer transition-colors"
                              title="Cancel appointment slot"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-20 bg-neutral-50 border border-black/10 text-black/40">
                  <Calendar className="w-8 h-8 text-black/10 mx-auto mb-3" />
                  <p className="text-xs font-light">No bookings found matching filters.</p>
                </div>
              )}
            </div>

          </div>
        )}

            {/* ========================================================
            TAB 3: SERVICES MENU
            ======================================================== */}
        {activeTab === "services" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-[10px] font-bold tracking-[0.25em] uppercase text-black/40">
                STUDIO SERVICES MENU ({services.length})
              </h3>
              <button
                onClick={() => {
                  setEditingService(null);
                  setServiceForm({
                    name: "",
                    description: "",
                    price: 35,
                    durationMinutes: 30,
                    imageUrl: "",
                    category: "haircut"
                  });
                  setShowServiceModal(true);
                }}
                className="bg-black text-white px-4 py-2.5 text-[10px] font-bold tracking-widest uppercase hover:bg-neutral-800 transition-all rounded-none flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add Service
              </button>
            </div>

            {/* List Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {services.map((service) => (
                <div
                  key={service.id}
                  className="bg-white border border-black/10 p-6 flex gap-4 justify-between"
                >
                  <div className="space-y-2">
                    <span className="text-[9px] font-bold tracking-widest text-black/30 uppercase">
                      {service.category}
                    </span>
                    <h4 className="text-base font-black uppercase tracking-wider text-black">
                      {service.name}
                    </h4>
                    <p className="text-black/50 text-xs font-light leading-relaxed max-w-sm">
                      {service.description}
                    </p>
                    <div className="text-xs font-mono text-black/40 pt-1">
                      ${service.price} • {service.durationMinutes} minutes
                    </div>
                  </div>

                  <div className="flex flex-col justify-between items-end">
                    <button
                      onClick={() => handleDeleteService(service.id)}
                      className="text-black/20 hover:text-black p-2 transition-colors cursor-pointer"
                      title="Remove from menu"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        setEditingService(service);
                        setServiceForm({
                          name: service.name,
                          description: service.description,
                          price: service.price,
                          durationMinutes: service.durationMinutes,
                          imageUrl: service.imageUrl || "",
                          category: service.category
                        });
                        setShowServiceModal(true);
                      }}
                      className="text-[10px] font-bold tracking-widest uppercase border border-black/10 text-black/60 hover:text-black hover:border-black/30 px-3 py-1.5 rounded-none cursor-pointer transition-all"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Modal */}
            {showServiceModal && (
              <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-white border border-black/10 p-8 max-w-md w-full space-y-6">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xs font-bold tracking-widest uppercase text-black">
                      {editingService ? "EDIT SERVICE ITEM" : "NEW SERVICE ITEM"}
                    </h3>
                    <button onClick={() => setShowServiceModal(false)} className="text-black/40 hover:text-black cursor-pointer transition-colors">
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <form onSubmit={handleServiceSubmit} className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold tracking-widest text-black/40 uppercase block">Name</label>
                      <input
                        type="text"
                        required
                        value={serviceForm.name}
                        onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
                        className="w-full bg-white border border-black/10 text-black text-xs px-3 py-2.5 focus:outline-none focus:border-black rounded-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold tracking-widest text-black/40 uppercase block">Description</label>
                      <textarea
                        required
                        rows={3}
                        value={serviceForm.description}
                        onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                        className="w-full bg-white border border-black/10 text-black text-xs px-3 py-2.5 focus:outline-none focus:border-black rounded-none resize-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold tracking-widest text-black/40 uppercase block">Price ($)</label>
                        <input
                           type="number"
                           required
                           value={serviceForm.price}
                           onChange={(e) => setServiceForm({ ...serviceForm, price: Number(e.target.value) })}
                           className="w-full bg-white border border-black/10 text-black text-xs px-3 py-2.5 focus:outline-none focus:border-black rounded-none font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold tracking-widest text-black/40 uppercase block">Duration (min)</label>
                        <input
                           type="number"
                           required
                           value={serviceForm.durationMinutes}
                           onChange={(e) => setServiceForm({ ...serviceForm, durationMinutes: Number(e.target.value) })}
                           className="w-full bg-white border border-black/10 text-black text-xs px-3 py-2.5 focus:outline-none focus:border-black rounded-none font-mono"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold tracking-widest text-black/40 uppercase block">Category</label>
                      <select
                        value={serviceForm.category}
                        onChange={(e) => setServiceForm({ ...serviceForm, category: e.target.value as ServiceCategory })}
                        className="w-full bg-white border border-black/10 text-black text-xs px-3 py-2.5 focus:outline-none focus:border-black rounded-none font-light"
                      >
                        <option value="haircut">Haircut</option>
                        <option value="beard">Beard &amp; Shave</option>
                        <option value="shave">Traditional Shave</option>
                        <option value="combo">Combo Pack</option>
                        <option value="styling">Styling</option>
                      </select>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-black text-white font-bold tracking-widest uppercase text-xs py-3.5 hover:bg-neutral-800 transition-all rounded-none cursor-pointer mt-4"
                    >
                      {editingService ? "Update Item" : "Create Item"}
                    </button>
                  </form>
                </div>
              </div>
            )}

          </div>
        )}
          {/* ========================================================
            TAB 4: MANAGE STAFF
            ======================================================== */}
        {activeTab === "barbers" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-[10px] font-bold tracking-[0.25em] uppercase text-black/40">
                BARBER SPECIALISTS ({barbers.length})
              </h3>
              <button
                onClick={() => {
                  setEditingBarber(null);
                  setBarberForm({
                    name: "",
                    bio: "",
                    photoUrl: "",
                    specialties: []
                  });
                  setShowBarberModal(true);
                }}
                className="bg-black text-white px-4 py-2.5 text-[10px] font-bold tracking-widest uppercase hover:bg-neutral-800 transition-all rounded-none flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Recruits Barber
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {barbers.map((barber) => (
                <div
                  key={barber.id}
                  className="bg-white border border-black/10 p-6 flex flex-col justify-between hover:border-black/20 transition-all duration-300"
                >
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-white overflow-hidden shrink-0 border border-black/10">
                        <img
                          src={barber.photoUrl}
                          alt={barber.name}
                          className="w-full h-full object-cover grayscale contrast-125"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div>
                        <h4 className="text-base font-black uppercase tracking-wider text-black">
                          {barber.name}
                        </h4>
                        <span className="text-[9px] text-black/30 uppercase block font-mono">
                          ID: {barber.id}
                        </span>
                      </div>
                    </div>
                    <p className="text-black/50 text-xs font-light leading-relaxed">
                      {barber.bio}
                    </p>
                  </div>

                  <div className="pt-6 border-t border-black/5 mt-6 flex justify-between items-center">
                    <button
                      onClick={() => handleDeleteBarber(barber.id)}
                      className="text-black/20 hover:text-black p-2 transition-colors cursor-pointer"
                      title="Dismiss Staff Member"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        setEditingBarber(barber);
                        setBarberForm({
                          name: barber.name,
                          bio: barber.bio,
                          photoUrl: barber.photoUrl,
                          specialties: barber.specialties
                        });
                        setShowBarberModal(true);
                      }}
                      className="text-[10px] font-bold tracking-widest uppercase border border-black/10 text-black/60 hover:text-black hover:border-black/30 px-3 py-1.5 rounded-none cursor-pointer transition-all"
                    >
                      Edit Bio
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Barber Modal */}
            {showBarberModal && (
              <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-white border border-black/10 p-8 max-w-md w-full space-y-6">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xs font-bold tracking-widest uppercase text-black">
                      {editingBarber ? "EDIT BARBER PROFILE" : "NEW BARBER SPECIALIST"}
                    </h3>
                    <button onClick={() => setShowBarberModal(false)} className="text-black/40 hover:text-black cursor-pointer transition-colors">
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <form onSubmit={handleBarberSubmit} className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold tracking-widest text-black/40 uppercase block">Name</label>
                      <input
                        type="text"
                        required
                        value={barberForm.name}
                        onChange={(e) => setBarberForm({ ...barberForm, name: e.target.value })}
                        className="w-full bg-white border border-black/10 text-black text-xs px-3 py-2.5 focus:outline-none focus:border-black rounded-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold tracking-widest text-black/40 uppercase block">Biography</label>
                      <textarea
                        required
                        rows={3}
                        value={barberForm.bio}
                        onChange={(e) => setBarberForm({ ...barberForm, bio: e.target.value })}
                        className="w-full bg-white border border-black/10 text-black text-xs px-3 py-2.5 focus:outline-none focus:border-black rounded-none resize-none text-black/80"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold tracking-widest text-black/40 uppercase block">Profile Image URL (Unsplash)</label>
                      <input
                        type="text"
                        placeholder="e.g. https://images.unsplash.com/..."
                        value={barberForm.photoUrl}
                        onChange={(e) => setBarberForm({ ...barberForm, photoUrl: e.target.value })}
                        className="w-full bg-white border border-black/10 text-black text-xs px-3 py-2.5 focus:outline-none focus:border-black rounded-none font-mono"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-black text-white font-bold tracking-widest uppercase text-xs py-3.5 hover:bg-neutral-800 transition-all rounded-none cursor-pointer mt-4"
                    >
                      {editingBarber ? "Save Profile" : "Recruit"}
                    </button>
                  </form>
                </div>
              </div>
            )}

          </div>
        )}

        {/* ========================================================
            TAB 5: STUDIO SETTINGS
            ======================================================== */}
        {activeTab === "settings" && settingsForm && (
          <form onSubmit={handleSettingsUpdate} className="bg-white border border-black/10 p-8 space-y-8 max-w-2xl mx-auto">
            <h3 className="text-[10px] font-bold tracking-[0.25em] uppercase text-black/40 pb-2 border-b border-black/5 flex items-center gap-2">
              <Store className="w-4 h-4 text-black/30" />
              STUDIO GENERAL CONFIGURATION
            </h3>

            {/* Contact Information */}
            <div className="space-y-4">
              <h4 className="text-[9px] font-bold tracking-widest text-black/40 uppercase">Contact Logs</h4>
              
              <div className="space-y-1.5">
                <label className="text-[9px] text-black/30 uppercase block font-medium">Physical Address</label>
                <input
                  type="text"
                  value={settingsForm.contactInfo.address}
                  onChange={(e) => setSettingsForm({
                    ...settingsForm,
                    contactInfo: { ...settingsForm.contactInfo, address: e.target.value }
                  })}
                  className="w-full bg-white border border-black/10 text-black text-xs px-3 py-2.5 focus:outline-none focus:border-black rounded-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] text-black/30 uppercase block font-medium">Contact Phone</label>
                  <input
                    type="text"
                    value={settingsForm.contactInfo.phone}
                    onChange={(e) => setSettingsForm({
                      ...settingsForm,
                      contactInfo: { ...settingsForm.contactInfo, phone: e.target.value }
                    })}
                    className="w-full bg-white border border-black/10 text-black text-xs px-3 py-2.5 focus:outline-none focus:border-black rounded-none font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] text-black/30 uppercase block font-medium">Contact Email</label>
                  <input
                    type="email"
                    value={settingsForm.contactInfo.email}
                    onChange={(e) => setSettingsForm({
                      ...settingsForm,
                      contactInfo: { ...settingsForm.contactInfo, email: e.target.value }
                    })}
                    className="w-full bg-white border border-black/10 text-black text-xs px-3 py-2.5 focus:outline-none focus:border-black rounded-none"
                  />
                </div>
              </div>
            </div>

            {/* Standard Notice */}
            <div className="space-y-4 pt-4 border-t border-black/5">
              <h4 className="text-[9px] font-bold tracking-widest text-black/40 uppercase">Calendar Lockout Rules</h4>
              <p className="text-black/50 text-xs font-light leading-relaxed">
                To manage holiday scheduling conflicts, please configure global holidays or blocked dates in Firestore collections.
              </p>
            </div>

            <button
              type="submit"
              className="w-full bg-black text-white font-bold tracking-widest uppercase text-xs py-4 hover:bg-neutral-800 transition-all rounded-none cursor-pointer"
            >
              Save Studio Config
            </button>
          </form>
        )}

      </div>
    </div>
  );
};
