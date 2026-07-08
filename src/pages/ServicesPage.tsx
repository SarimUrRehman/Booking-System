import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import { Service, ServiceCategory } from "../types";
import { Search, Filter, Sparkles, Scissors, Clock, ArrowRight } from "lucide-react";
import { getLocalServices } from "../utils/localDb";

export const ServicesPage: React.FC = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        setLoading(true);
        let list: Service[] = [];
        try {
          const snap = await getDocs(collection(db, "services"));
          list = snap.docs.map((d) => d.data() as Service);
        } catch (err) {
          console.warn("Firestore services fetch failed on ServicesPage:", err);
        }

        if (list.length === 0) {
          list = getLocalServices();
        }
        setServices(list);
      } catch (err) {
        console.error("Error loading services:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, []);

  const categories: { label: string; value: ServiceCategory | "all" }[] = [
    { label: "All Services", value: "all" },
    { label: "Haircuts", value: "haircut" },
    { label: "Beard & Shaves", value: "beard" },
    { label: "Traditional Shaves", value: "shave" },
    { label: "Signature Combos", value: "combo" },
    { label: "Styling & Finish", value: "styling" }
  ];

  const filteredServices = services.filter((service) => {
    const matchesCategory = selectedCategory === "all" || service.category === selectedCategory;
    const matchesSearch = service.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          service.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="bg-white text-black py-16 px-4 sm:px-6 lg:px-8 selection:bg-black selection:text-white">
      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* Page Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-[10px] uppercase tracking-[0.4em] text-black/50 block font-bold">
            Signature Menu
          </span>
          <h1 className="text-4xl sm:text-6xl font-black tracking-tighter uppercase leading-none">
            OUR GROOMING MENU
          </h1>
          <p className="text-black/60 text-xs sm:text-sm font-light leading-relaxed max-w-lg mx-auto">
            Meticulously structured services tailored to offer the ultimate relaxing grooming ritual. Each haircut and shave includes specialized hot or cold-towel preparation.
          </p>
        </div>

        {/* Filter and Search Bar */}
        <div className="border-t border-b border-black/10 py-6 flex flex-col lg:flex-row items-center justify-between gap-6">
          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2 justify-center">
            {categories.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setSelectedCategory(cat.value)}
                className={`text-[10px] font-bold tracking-widest uppercase px-4 py-2 border transition-all cursor-pointer rounded-none ${
                  selectedCategory === cat.value
                    ? "bg-black text-white border-black"
                    : "bg-white text-black/60 border-black/10 hover:text-black hover:border-black/30"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-3.5 h-3.5 text-black/40" />
            <input
              type="text"
              placeholder="Search services..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-black/10 text-black text-[11px] pl-10 pr-4 py-3.5 focus:outline-none focus:border-black transition-all rounded-none tracking-wide"
            />
          </div>
        </div>

        {/* Services List Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="bg-neutral-50 border border-black/10 h-48 animate-pulse" />
            ))}
          </div>
        ) : filteredServices.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredServices.map((service) => (
              <div
                key={service.id}
                className="group bg-white border border-black/10 p-6 flex flex-col sm:flex-row gap-6 hover:border-black/25 transition-all duration-300"
              >
                {/* Optional Service image */}
                {service.imageUrl && (
                  <div className="w-full sm:w-36 h-36 flex-shrink-0 bg-neutral-100 overflow-hidden border border-black/5">
                    <img
                      src={service.imageUrl}
                      alt={service.name}
                      className="w-full h-full object-cover grayscale contrast-125 group-hover:scale-105 transition-all duration-500"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                )}
                
                <div className="flex-grow flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="text-base font-black uppercase tracking-wider text-black">
                        {service.name}
                      </h3>
                      <span className="text-base font-mono font-bold text-black/80 shrink-0">
                        ${service.price}
                      </span>
                    </div>
                    <p className="text-black/60 text-xs font-light leading-relaxed">
                      {service.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-black/5">
                    <div className="flex items-center gap-2 text-black/40 text-[10px] font-semibold tracking-wider uppercase">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{service.durationMinutes} min</span>
                    </div>
                    <Link
                      to={`/book?service=${service.id}`}
                      className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-widest uppercase text-black/80 hover:text-black hover:underline"
                    >
                      Book This
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-neutral-50 border border-black/10">
            <Scissors className="w-8 h-8 text-black/30 mx-auto mb-4" />
            <p className="text-black/40 text-xs font-light tracking-wide">No services match your search criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
};
