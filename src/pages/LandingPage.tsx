import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { collection, getDocs, limit, query } from "firebase/firestore";
import { db } from "../firebase";
import { Service, Barber } from "../types";
import { motion } from "motion/react";
import { Scissors, Star, Calendar, ArrowRight, ShieldCheck, Award, Clock } from "lucide-react";
import { getLocalServices, getLocalBarbers } from "../utils/localDb";

export const LandingPage: React.FC = () => {
  const [featuredServices, setFeaturedServices] = useState<Service[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        let servicesList: Service[] = [];
        let barbersList: Barber[] = [];

        try {
          const servicesSnap = await getDocs(query(collection(db, "services"), limit(3)));
          servicesList = servicesSnap.docs.map((d) => d.data() as Service);
        } catch (err) {
          console.warn("Firestore services fetch failed on landing page:", err);
        }

        if (servicesList.length === 0) {
          servicesList = getLocalServices().slice(0, 3);
        }
        setFeaturedServices(servicesList);

        try {
          const barbersSnap = await getDocs(query(collection(db, "barbers"), limit(3)));
          barbersList = barbersSnap.docs.map((d) => d.data() as Barber);
        } catch (err) {
          console.warn("Firestore barbers fetch failed on landing page:", err);
        }

        if (barbersList.length === 0) {
          barbersList = getLocalBarbers().slice(0, 3);
        }
        setBarbers(barbersList);
      } catch (err) {
        console.error("Error loading home page content:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const testimonials = [
    {
      quote: "Slate & Razor is the epitome of master grooming. The atmosphere is quiet, minimalist, and extremely professional. The hot towel straight-shave is a ritual I now look forward to every month.",
      author: "Julian Vance",
      title: "Art Director"
    },
    {
      quote: "Kaito gave me the cleanest fade of my life. These barbers are meticulous. They don't rush, they perfect. Highly recommended for anyone who values detail.",
      author: "Sarah Sterling",
      title: "Executive Director"
    },
    {
      quote: "Booking online is effortless. The user interface matches the shop's gorgeous physical design. Pure luxury.",
      author: "Marcus Brody",
      title: "Client since 2024"
    }
  ];

  return (
    <div className="bg-white text-black selection:bg-black selection:text-white min-h-screen">
      {/* Editorial Single Column Hero Section */}
      <section className="relative border-b border-black/10 flex flex-col justify-center items-center min-h-[calc(100vh-80px)] bg-neutral-50/30">
        {/* Centered Editorial Character Pitch */}
        <div className="max-w-5xl w-full p-8 sm:p-12 lg:p-24 flex flex-col justify-center items-center text-center">
          <div className="mb-8 flex items-center gap-4">
            <span className="w-12 h-px bg-black/30"></span>
            <span className="text-[10px] uppercase tracking-[0.4em] text-black/50">Est. 1994 &bull; London</span>
            <span className="w-12 h-px bg-black/30"></span>
          </div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-6xl sm:text-7xl lg:text-[110px] leading-[0.85] font-black tracking-tighter uppercase mb-8"
          >
            Crafting<br/>Character
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-base sm:text-lg text-black/60 leading-relaxed max-w-lg font-light mb-12"
          >
            More than a haircut. A curated experience in modern grooming, timeless precision, and sophisticated character.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto"
          >
            <Link
              to="/book"
              className="w-full sm:w-auto text-center px-8 py-3.5 border border-black text-[11px] font-bold uppercase tracking-widest bg-black text-white hover:bg-transparent hover:text-black transition-all duration-350"
            >
              Book Appointment
            </Link>
            <Link
              to="/services"
              className="w-full sm:w-auto text-center px-8 py-3.5 border border-black/20 text-[11px] font-bold uppercase tracking-widest text-black/80 hover:border-black hover:text-black transition-all duration-350"
            >
              Grooming Menu
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Philosophy / Features (3 columns) */}
      <section className="py-24 max-w-7xl mx-auto px-6 sm:px-8 border-b border-black/10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-16">
          <div className="space-y-4">
            <div className="w-12 h-px bg-black/40 mb-6"></div>
            <h3 className="text-sm font-black tracking-[0.2em] uppercase text-black">Unmatched Precision</h3>
            <p className="text-black/60 text-[13px] leading-relaxed font-light">
              We focus on hair physics, head morphology, and growth patterns to deliver a bespoke cut that grows out perfectly over weeks.
            </p>
          </div>
          <div className="space-y-4">
            <div className="w-12 h-px bg-black/40 mb-6"></div>
            <h3 className="text-sm font-black tracking-[0.2em] uppercase text-black">Traditional Rituals</h3>
            <p className="text-black/60 text-[13px] leading-relaxed font-light">
              Experience the ancient luxury of the straight-razor shave with hand-whipped hot lather foam, dynamic towels, and cold-stone therapy.
            </p>
          </div>
          <div className="space-y-4">
            <div className="w-12 h-px bg-black/40 mb-6"></div>
            <h3 className="text-sm font-black tracking-[0.2em] uppercase text-black">Dedicated Attention</h3>
            <p className="text-black/60 text-[13px] leading-relaxed font-light">
              No overlapping slots. Your barber spends their full allotted booking window completely dedicated to you with absolute concentration.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Services Preview Section */}
      <section className="py-24 bg-neutral-50 border-b border-black/10">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-16 gap-4">
            <div className="space-y-2">
              <span className="text-[10px] uppercase tracking-[0.3em] text-black/40 font-bold block">Selected Craft</span>
              <h2 className="text-3xl md:text-5xl font-black tracking-tighter uppercase">FEATURED SERVICES</h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 text-[11px] font-bold tracking-widest uppercase text-black/70 hover:text-black group border-b border-black/20 pb-1"
            >
              All Services
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {loading ? (
              Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="bg-white border border-black/10 h-96 animate-pulse" />
              ))
            ) : featuredServices.length > 0 ? (
              featuredServices.map((service) => (
                <div
                  key={service.id}
                  className="group relative bg-white border border-black/10 hover:border-black/20 transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    {service.imageUrl && (
                      <div className="h-52 overflow-hidden bg-neutral-100 border-b border-black/10">
                        <img
                          src={service.imageUrl}
                          alt={service.name}
                          className="w-full h-full object-cover grayscale contrast-125 group-hover:scale-105 transition-transform duration-500"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    )}
                    <div className="p-8 space-y-4">
                      <span className="text-[9px] font-bold tracking-widest text-black/40 uppercase border border-black/10 px-2.5 py-1 inline-block">
                        {service.category}
                      </span>
                      <h3 className="text-lg font-black uppercase tracking-wider text-black">
                        {service.name}
                      </h3>
                      <p className="text-black/60 text-xs font-light leading-relaxed">
                        {service.description}
                      </p>
                    </div>
                  </div>
                  <div className="p-8 pt-0 flex items-center justify-between mt-4 border-t border-black/5 pt-4">
                    <span className="text-sm font-mono text-black/80 font-bold">${service.price}</span>
                    <span className="text-[10px] uppercase tracking-wider text-black/40 font-semibold">{service.durationMinutes} min</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-3 text-center py-12 text-black/40 text-xs">
                No services loaded yet.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Barbers / Team Snapshot */}
      <section className="py-24 max-w-7xl mx-auto px-6 sm:px-8 border-b border-black/10">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-16 gap-4">
          <div className="space-y-2">
            <span className="text-[10px] uppercase tracking-[0.3em] text-black/40 font-bold block">Master Artisans</span>
            <h2 className="text-3xl md:text-5xl font-black tracking-tighter uppercase">MEET OUR TEAM</h2>
          </div>
          <Link
            to="/barbers"
            className="inline-flex items-center gap-2 text-[11px] font-bold tracking-widest uppercase text-black/70 hover:text-black group border-b border-black/20 pb-1"
          >
            Our Staff Profiles
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {loading ? (
            Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="bg-[#fbfbfb] border border-black/10 h-96 animate-pulse" />
            ))
          ) : barbers.length > 0 ? (
            barbers.map((barber) => (
              <div
                key={barber.id}
                className="group bg-white border border-black/10 overflow-hidden hover:border-black/20 transition-all duration-300 flex flex-col"
              >
                <div className="aspect-[4/5] bg-neutral-100 overflow-hidden border-b border-black/5">
                  <img
                    src={barber.photoUrl}
                    alt={barber.name}
                    className="w-full h-full object-cover grayscale contrast-125 group-hover:scale-105 transition-all duration-500"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="p-8 space-y-4 flex-grow flex flex-col justify-between">
                  <div>
                    <h3 className="text-lg font-black uppercase tracking-wider text-black">{barber.name}</h3>
                    <p className="text-black/60 text-xs font-light leading-relaxed mt-2 line-clamp-3">
                      {barber.bio}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-black/5 flex flex-wrap gap-1.5">
                    {barber.specialties.slice(0, 2).map((specId) => (
                      <span key={specId} className="text-[9px] font-mono tracking-widest text-black/40 bg-neutral-50 border border-black/10 px-2 py-0.5 uppercase">
                        {specId.replace("-", " ")}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-3 text-center py-12 text-black/40 text-xs">
              No staff loaded yet.
            </div>
          )}
        </div>
      </section>

      {/* Testimonials Review Slider */}
      <section className="py-24 bg-neutral-50 border-b border-black/10">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-8">
          <span className="text-[10px] uppercase tracking-[0.3em] text-black/40 font-bold block">
            Client Voices
          </span>
          <p className="text-xl sm:text-2xl font-light italic leading-relaxed text-black/80">
            "{testimonials[0].quote}"
          </p>
          <div className="space-y-1">
            <h4 className="text-sm font-bold uppercase tracking-wider text-black">
              {testimonials[0].author}
            </h4>
            <p className="text-[10px] uppercase tracking-widest text-black/40">
              {testimonials[0].title}
            </p>
          </div>
          <div className="flex justify-center gap-1.5 text-black/80">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="w-3.5 h-3.5 fill-black text-black" />
            ))}
          </div>
        </div>
      </section>

      {/* Location / Shop Details Section */}
      <section className="py-24 max-w-7xl mx-auto px-6 sm:px-8 grid grid-cols-1 lg:grid-cols-2 gap-16">
        <div className="space-y-6 justify-center flex flex-col">
          <span className="text-[10px] uppercase tracking-[0.3em] text-black/40 font-bold block">Location &amp; Hours</span>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tighter uppercase">SLATE &amp; RAZOR STUDIO</h2>
          <p className="text-black/60 text-[13px] leading-relaxed font-light">
            Located in the heart of London, our modern studio features custom-forged steel and slate countertops, vintage Belmont barber chairs, and private bays designed to guarantee absolute discretion and relaxation.
          </p>
          <div className="space-y-4 pt-6 border-t border-black/10">
            <div>
              <h4 className="text-[10px] font-bold uppercase tracking-wider text-black/40 mb-1">Address</h4>
              <p className="text-sm font-light text-black/80">104 Slate &amp; Razor Boulevard, Suite B, London</p>
            </div>
            <div>
              <h4 className="text-[10px] font-bold uppercase tracking-wider text-black/40 mb-1">Contact</h4>
              <p className="text-sm font-light text-black/80">bookings@slateandrazor.com</p>
              <p className="text-sm font-mono text-black/50 tracking-wider mt-1">+1 (555) 323-3723</p>
            </div>
          </div>
        </div>

        {/* Dynamic Static Map Asset placeholder with aesthetic sketch styling */}
        <div className="bg-white border border-black/10 p-8 flex flex-col justify-between items-center text-center aspect-video sm:aspect-square lg:aspect-auto">
          <div className="space-y-4 my-auto">
            <div className="w-14 h-14 border border-black/10 bg-neutral-100 rounded-full flex items-center justify-center mx-auto text-black/95">
              <Scissors className="w-5 h-5" />
            </div>
            <h3 className="text-base font-black tracking-widest uppercase">VISIT OUR STUDIO</h3>
            <p className="text-xs text-black/50 max-w-xs mx-auto font-light leading-relaxed">
              Valet parking available at the rear entrance. Walk-ins accommodated based on barber availability. Pre-booking online is highly recommended.
            </p>
          </div>
          <Link
            to="/book"
            className="w-full text-center py-3.5 border border-black text-[11px] font-bold uppercase tracking-widest bg-black text-white hover:bg-transparent hover:text-black transition-all duration-350"
          >
            Schedule Now
          </Link>
        </div>
      </section>
    </div>
  );
};
