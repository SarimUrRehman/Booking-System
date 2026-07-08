import React, { useEffect, useState } from "react";
import { collection, getDocs, query, where, doc, updateDoc, writeBatch } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { Booking, Service } from "../types";
import { motion } from "motion/react";
import { Calendar, Clock, Scissors, AlertCircle, XCircle, LogOut, CheckCircle } from "lucide-react";
import { getLocalServices, getLocalBookings, updateLocalBookingStatus } from "../utils/localDb";

export const CustomerDashboard: React.FC = () => {
  const { user, profile, logout } = useAuth();
  const { showToast } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUserBookings = async () => {
    if (!user) return;
    try {
      setLoading(true);
      let servicesList: Service[] = [];
      let list: any[] = [];

      try {
        // Load all services
        const servicesSnap = await getDocs(collection(db, "services"));
        servicesList = servicesSnap.docs.map((d) => d.data() as Service);
      } catch (err) {
        console.warn("Firestore services fetch failed in CustomerDashboard:", err);
      }

      if (servicesList.length === 0) {
        servicesList = getLocalServices();
      }
      setServices(servicesList);

      try {
        // Load user bookings
        const q = query(collection(db, "bookings"), where("customerId", "==", user.uid));
        const snap = await getDocs(q);
        list = snap.docs.map((d) => ({
          ...d.data(),
          // capture actual firestore document id for updates
          id: d.id,
          bookingId: d.data().id
        })) as any[];
      } catch (err) {
        console.warn("Firestore bookings fetch failed in CustomerDashboard:", err);
        list = getLocalBookings().filter((b: any) => b.customerId === user.uid).map((b: any) => ({
          ...b,
          id: b.id || b.firebaseDocId,
          bookingId: b.id
        }));
      }

      // Sort by date then startTime desc
      list.sort((a, b) => {
        const dateCompare = b.date.localeCompare(a.date);
        if (dateCompare !== 0) return dateCompare;
        return b.startTime.localeCompare(a.startTime);
      });

      setBookings(list);
    } catch (err) {
      console.error("Error loading customer dashboard:", err);
      showToast("Could not retrieve appointment list. Fallback active.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserBookings();
  }, [user]);

  const getServiceNames = (serviceIds: string[]) => {
    return serviceIds
      .map((id) => services.find((s) => s.id === id)?.name || id)
      .join(", ");
  };

  const handleCancelBooking = async (firebaseDocId: string, bookingDate: string, bookingTime: string) => {
    // Cancellation policy: check if booking is in less than 12 hours
    const bookingDateTime = new Date(`${bookingDate}T${bookingTime}`);
    const now = new Date();
    const differenceInHours = (bookingDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (differenceInHours < 12) {
      showToast("Cannot cancel within 12 hours of appointment time", "error");
      return;
    }

    if (!window.confirm("Are you sure you want to cancel this booking?")) return;

    updateLocalBookingStatus(firebaseDocId, "cancelled");

    try {
      const docRef = doc(db, "bookings", firebaseDocId);
      await updateDoc(docRef, { status: "cancelled" });
    } catch (err) {
      console.warn("Firestore cancel failed, cancelled locally:", err);
    }
    showToast("Appointment cancelled successfully", "success");
    fetchUserBookings();
  };

  // Divide into upcoming vs past
  const nowStr = new Date().toISOString().split("T")[0];
  const upcomingBookings = bookings.filter((b) => b.status !== "cancelled" && b.date >= nowStr);
  const pastBookings = bookings.filter((b) => b.status === "cancelled" || b.date < nowStr);

  return (
    <div className="bg-white text-black py-16 px-4 sm:px-6 lg:px-8 selection:bg-black selection:text-white">
      <div className="max-w-5xl mx-auto space-y-12">
        
        {/* Welcome Section */}
        <div className="border-b border-black/10 pb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div className="space-y-1.5">
            <span className="text-[9px] font-bold tracking-[0.3em] text-black/40 uppercase block">
              Client Area
            </span>
            <h1 className="text-3xl font-black tracking-tighter uppercase leading-none">
              WELCOME BACK, <span className="text-black">{profile?.name || user?.displayName || "Client"}</span>
            </h1>
            <p className="text-black/60 text-xs font-light leading-relaxed">
              Manage your upcoming studio slots and review historical precision cuts.
            </p>
          </div>
          <button
            onClick={() => logout()}
            className="self-start sm:self-auto text-[10px] font-bold tracking-widest uppercase border border-black/10 bg-white text-black/60 px-5 py-3 hover:text-black hover:border-black/30 transition-all rounded-none flex items-center gap-2 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>

        {/* Dash Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* Main Bookings Side */}
          <div className="lg:col-span-2 space-y-10">
            {/* Upcoming Appointments */}
            <div className="space-y-4">
              <h3 className="text-[10px] font-bold tracking-[0.25em] uppercase text-black/40 pb-2 border-b border-black/5">
                UPCOMING APPOINTMENTS ({upcomingBookings.length})
              </h3>

              {loading ? (
                Array.from({ length: 2 }).map((_, i) => (
                  <div key={i} className="h-28 bg-neutral-50 border border-black/10 animate-pulse" />
                ))
              ) : upcomingBookings.length > 0 ? (
                <div className="space-y-4">
                  {upcomingBookings.map((booking: any) => (
                    <div
                      key={booking.id}
                      className="bg-white border border-black/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6 hover:border-black/20 transition-all duration-300"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-2.5">
                          <span className="text-[9px] font-mono tracking-widest bg-black text-white px-2 py-0.5 uppercase font-extrabold">
                            {booking.status}
                          </span>
                          <span className="text-[10px] text-black/40 font-mono">ID: {booking.bookingId}</span>
                        </div>
                        <h4 className="text-base font-black uppercase tracking-wide text-black">
                          {getServiceNames(booking.serviceIds)}
                        </h4>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-black/50 font-light">
                          <span className="flex items-center gap-1.5 text-black/80">
                            <Calendar className="w-3.5 h-3.5" />
                            {booking.date}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" />
                            {booking.startTime} - {booking.endTime}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Scissors className="w-3.5 h-3.5" />
                            Barber: {booking.barberName}
                          </span>
                        </div>
                      </div>

                      <div className="flex sm:flex-col items-end justify-between sm:justify-center gap-3 border-t sm:border-t-0 border-black/5 pt-4 sm:pt-0">
                        <span className="text-lg font-mono font-bold text-black">${booking.totalPrice}</span>
                        <button
                          onClick={() => handleCancelBooking(booking.id, booking.date, booking.startTime)}
                          className="text-[9px] font-bold tracking-widest uppercase border border-black/10 bg-neutral-50 text-black/50 hover:text-black hover:border-black/30 px-3 py-2 rounded-none transition-all cursor-pointer"
                        >
                          Cancel Slot
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-neutral-50 border border-black/10 text-black/40 space-y-4">
                  <Calendar className="w-8 h-8 text-black/10 mx-auto" />
                  <p className="text-xs font-light">You have no upcoming appointments reserved.</p>
                </div>
              )}
            </div>

            {/* Historical list */}
            <div className="space-y-4">
              <h3 className="text-[10px] font-bold tracking-[0.25em] uppercase text-black/40 pb-2 border-b border-black/5">
                APPOINTMENT HISTORY
              </h3>

              {loading ? (
                <div className="h-20 bg-neutral-50 border border-black/10 animate-pulse" />
              ) : pastBookings.length > 0 ? (
                <div className="space-y-3 opacity-60 hover:opacity-100 transition-opacity duration-300">
                  {pastBookings.map((booking: any) => (
                    <div
                      key={booking.id}
                      className="bg-neutral-50 border border-black/5 p-5 flex items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-black/80">
                          {getServiceNames(booking.serviceIds)}
                        </h4>
                        <p className="text-[10px] text-black/40 font-mono">
                          {booking.date} @ {booking.startTime} • Barber: {booking.barberName}
                        </p>
                      </div>
                      <div className="text-right space-y-1">
                        <span className="text-xs font-bold font-mono text-black/80 block">${booking.totalPrice}</span>
                        <span className="text-[9px] font-bold tracking-widest uppercase text-black/30">
                          {booking.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-black/30 text-xs font-light">
                  No historical visits found.
                </div>
              )}
            </div>
          </div>

          {/* Quick Stats / Info Sidebar */}
          <div className="space-y-6">
            <div className="bg-white border border-black/10 p-6 space-y-4">
              <h4 className="text-[10px] font-bold tracking-widest uppercase text-black/40 pb-2 border-b border-black/5">
                MEMBERSHIP &amp; STATS
              </h4>
              <div className="space-y-3">
                <div className="flex justify-between text-xs">
                  <span className="text-black/50">Total Visits</span>
                  <span className="font-bold text-black font-mono">{bookings.filter(b => b.status === 'completed').length}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-black/50">Active Bookings</span>
                  <span className="font-bold text-black font-mono">{upcomingBookings.length}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-black/50">Account Role</span>
                  <span className="font-bold text-black uppercase tracking-wider">{profile?.role || "customer"}</span>
                </div>
              </div>
            </div>

            <div className="bg-white border border-black/10 p-6 space-y-4">
              <div className="flex items-center gap-2 text-black">
                <AlertCircle className="w-4 h-4 shrink-0 text-black/40" />
                <h4 className="text-[10px] font-bold tracking-widest uppercase text-black/80">
                  STUDIO NOTICES
                </h4>
              </div>
              <p className="text-xs text-black/50 leading-relaxed font-light">
                Please arrive 5-10 minutes prior to your schedule. Complimentary espresso, cold water, and premium whiskeys are served in the lounge bay.
              </p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
