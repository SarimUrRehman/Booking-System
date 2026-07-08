import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import { Barber, Service } from "../types";
import { Scissors, Calendar, UserCheck, Star, Award, MapPin } from "lucide-react";
import { getLocalBarbers, getLocalServices } from "../utils/localDb";

export const BarbersPage: React.FC = () => {
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        let barbersList: Barber[] = [];
        let servicesList: Service[] = [];

        try {
          const barbersSnap = await getDocs(collection(db, "barbers"));
          barbersList = barbersSnap.docs.map((d) => d.data() as Barber);
        } catch (err) {
          console.warn("Firestore barbers fetch failed on BarbersPage:", err);
        }

        if (barbersList.length === 0) {
          barbersList = getLocalBarbers();
        }
        setBarbers(barbersList);

        try {
          const servicesSnap = await getDocs(collection(db, "services"));
          servicesList = servicesSnap.docs.map((d) => d.data() as Service);
        } catch (err) {
          console.warn("Firestore services fetch failed on BarbersPage:", err);
        }

        if (servicesList.length === 0) {
          servicesList = getLocalServices();
        }
        setServices(servicesList);
      } catch (err) {
        console.error("Error loading barbers team:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getServiceNames = (specialtyIds: string[]) => {
    return specialtyIds
      .map((id) => services.find((s) => s.id === id)?.name || id.replace("-", " "))
      .join(", ");
  };

  return (
    <div className="bg-white text-black py-16 px-4 sm:px-6 lg:px-8 selection:bg-black selection:text-white">
      <div className="max-w-7xl mx-auto space-y-16">
        
        {/* Page Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-[10px] uppercase tracking-[0.4em] text-black/50 block font-bold">
            Master Craftspeople
          </span>
          <h1 className="text-4xl sm:text-6xl font-black tracking-tighter uppercase leading-none">
            MEET THE ARTISANS
          </h1>
          <p className="text-black/60 text-xs sm:text-sm font-light leading-relaxed max-w-lg mx-auto">
            Our barbers are highly vetted professionals with years of specialized training in traditional straight razor work, custom clipper designs, and scissor texturing.
          </p>
        </div>

        {/* Barbers Presentation */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="bg-neutral-50 border border-black/10 h-[450px] animate-pulse" />
            ))}
          </div>
        ) : barbers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {barbers.map((barber) => (
              <div
                key={barber.id}
                className="group bg-white border border-black/10 overflow-hidden flex flex-col justify-between hover:border-black/25 transition-all duration-300"
              >
                <div>
                  {/* Photo with vintage black-and-white filter */}
                  <div className="aspect-[4/5] bg-neutral-100 overflow-hidden relative border-b border-black/5">
                    <img
                      src={barber.photoUrl}
                      alt={barber.name}
                      className="w-full h-full object-cover grayscale contrast-125 brightness-95 group-hover:scale-105 transition-all duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-4 right-4 bg-white/85 backdrop-blur-md border border-black/10 px-3 py-1 text-[9px] font-bold tracking-widest uppercase text-black/90">
                      ★ 4.9 Rating
                    </div>
                  </div>

                  {/* Body Info */}
                  <div className="p-8 space-y-4">
                    <div className="space-y-1">
                      <h3 className="text-lg font-black uppercase tracking-wider text-black">
                        {barber.name}
                      </h3>
                      <p className="text-[10px] font-bold tracking-widest text-black/40 uppercase">
                        {barber.id === "marcus-vance" ? "Senior Barber & Shop Manager" : "Master Stylist"}
                      </p>
                    </div>

                    <p className="text-black/60 text-xs font-light leading-relaxed">
                      {barber.bio}
                    </p>

                    <div className="pt-4 border-t border-black/5">
                      <h4 className="text-[9px] font-bold tracking-widest text-black/40 uppercase mb-2">
                        Specialties
                      </h4>
                      <p className="text-black/70 text-xs font-light leading-relaxed">
                        {getServiceNames(barber.specialties)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Booking Button footer */}
                <div className="p-8 pt-0 mt-4">
                  <Link
                    to={`/book?barber=${barber.id}`}
                    className="w-full text-center block text-[11px] font-bold tracking-widest uppercase border border-black bg-black text-white py-4 hover:bg-transparent hover:text-black transition-all duration-350"
                  >
                    Book with {barber.name.split(" ")[0]}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-neutral-50 border border-black/10">
            <Scissors className="w-8 h-8 text-black/30 mx-auto mb-4" />
            <p className="text-black/40 text-xs font-light tracking-wide">No barber records found in the database.</p>
          </div>
        )}
      </div>
    </div>
  );
};
