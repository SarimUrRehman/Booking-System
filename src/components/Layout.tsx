import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Menu, X, User as UserIcon, LogOut, Calendar, Shield, Scissors } from "lucide-react";

export const Navbar: React.FC = () => {
  const { user, profile, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const isActive = (path: string) => location.pathname === path;

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-black/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3.5 group">
            <Scissors className="w-5 h-5 text-black/90 group-hover:rotate-12 transition-transform duration-500" />
            <span className="font-sans font-black tracking-tighter text-xl text-black uppercase">
              Slate &amp; Razor
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-8">
            <Link
              to="/"
              className={`text-[11px] font-semibold tracking-[0.2em] uppercase transition-all duration-300 ${
                isActive("/") ? "text-black opacity-100" : "text-black/60 hover:text-black hover:opacity-100"
              }`}
            >
              Home
            </Link>
            <Link
              to="/services"
              className={`text-[11px] font-semibold tracking-[0.2em] uppercase transition-all duration-300 ${
                isActive("/services") ? "text-black opacity-100" : "text-black/60 hover:text-black hover:opacity-100"
              }`}
            >
              Services
            </Link>
            <Link
              to="/barbers"
              className={`text-[11px] font-semibold tracking-[0.2em] uppercase transition-all duration-300 ${
                isActive("/barbers") ? "text-black opacity-100" : "text-black/60 hover:text-black hover:opacity-100"
              }`}
            >
              Our Barbers
            </Link>
          </div>

          {/* Desktop Right Actions */}
          <div className="hidden md:flex items-center gap-6">
            {user ? (
              <div className="flex items-center gap-4">
                {profile?.role === "admin" ? (
                  <Link
                    to="/admin"
                    className="flex items-center gap-2 text-[10px] font-bold tracking-widest uppercase border border-black bg-black text-white px-4 py-2 hover:bg-neutral-800 transition-colors rounded-none"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    Admin Panel
                  </Link>
                ) : (
                  <Link
                    to="/dashboard"
                    className="flex items-center gap-2 text-[10px] font-bold tracking-widest uppercase border border-black/10 bg-neutral-100 text-black px-4 py-2 hover:bg-neutral-200 transition-colors rounded-none"
                  >
                    <UserIcon className="w-3.5 h-3.5" />
                    Dashboard
                  </Link>
                )}
                
                <Link
                  to="/book"
                  className="flex items-center gap-2 text-[10px] font-bold tracking-widest uppercase border border-black bg-white text-black px-5 py-2.5 hover:bg-black hover:text-white transition-all rounded-none"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  Book Now
                </Link>

                <button
                  onClick={handleLogout}
                  className="text-black/40 hover:text-black p-2 transition-colors cursor-pointer"
                  title="Log Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-6">
                <Link
                  to="/auth"
                  className="text-[11px] font-semibold tracking-[0.2em] uppercase text-black/60 hover:text-black transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/book"
                  className="text-[10px] font-bold tracking-widest uppercase border border-black bg-black text-white px-6 py-2.5 hover:bg-neutral-800 transition-colors rounded-none"
                >
                  Book Now
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-4">
            {user && (
              <Link
                to="/book"
                className="text-[10px] font-bold tracking-widest uppercase border border-black bg-black text-white px-3 py-2 rounded-none"
              >
                Book
              </Link>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-black/60 hover:text-black transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-black/10 py-5 px-6 space-y-4">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className={`block text-[11px] font-semibold tracking-[0.2em] uppercase ${
              isActive("/") ? "text-black" : "text-black/60"
            }`}
          >
            Home
          </Link>
          <Link
            to="/services"
            onClick={() => setMobileMenuOpen(false)}
            className={`block text-[11px] font-semibold tracking-[0.2em] uppercase ${
              isActive("/services") ? "text-black" : "text-black/60"
            }`}
          >
            Services
          </Link>
          <Link
            to="/barbers"
            onClick={() => setMobileMenuOpen(false)}
            className={`block text-[11px] font-semibold tracking-[0.2em] uppercase ${
              isActive("/barbers") ? "text-black" : "text-black/60"
            }`}
          >
            Our Barbers
          </Link>
          
          <div className="border-t border-black/10 pt-4 space-y-3">
            {user ? (
              <>
                {profile?.role === "admin" ? (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] uppercase text-black"
                  >
                    <Shield className="w-4 h-4" /> Admin Panel
                  </Link>
                ) : (
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] uppercase text-black"
                  >
                    <UserIcon className="w-4 h-4" /> Dashboard
                  </Link>
                )}
                
                {!isActive("/book") && (
                  <Link
                    to="/book"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-center text-[10px] font-bold tracking-widest uppercase border border-black bg-black text-white py-2.5 rounded-none"
                  >
                    Book Appointment
                  </Link>
                )}

                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] uppercase text-black/60 hover:text-black w-full text-left cursor-pointer"
                >
                  <LogOut className="w-4 h-4" /> Log Out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/auth"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-[11px] font-semibold tracking-[0.2em] uppercase text-black/60"
                >
                  Sign In
                </Link>
                <Link
                  to="/book"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-center text-[10px] font-bold tracking-widest uppercase border border-black bg-black text-white py-2.5 rounded-none"
                >
                  Book Now
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export const Footer: React.FC = () => {
  return (
    <footer className="bg-neutral-50 border-t border-black/10 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="space-y-4">
          <span className="font-sans font-black tracking-tighter text-xl text-black block uppercase">
            Slate &amp; Razor
          </span>
          <p className="text-black/70 text-xs font-light leading-relaxed max-w-xs">
            Meticulous grooming, premium cuts, and classic straight-razor experiences. Curated for those who appreciate modern precision and timeless sophistication.
          </p>
        </div>

        <div>
          <h4 className="text-black/40 text-[10px] font-semibold tracking-[0.3em] uppercase mb-5">Hours</h4>
          <ul className="space-y-2.5 text-black/70 text-xs font-light">
            <li>Mon - Thu: 9:00 AM - 6:00 PM</li>
            <li>Friday: 9:00 AM - 8:00 PM</li>
            <li>Saturday: 9:00 AM - 6:00 PM</li>
            <li>Sunday: Closed</li>
          </ul>
        </div>

        <div>
          <h4 className="text-black/40 text-[10px] font-semibold tracking-[0.3em] uppercase mb-5">Location</h4>
          <p className="text-black/70 text-xs font-light leading-relaxed">
            104 Slate &amp; Razor Boulevard<br />
            Suite B, London<br />
            <span className="inline-block mt-3 font-mono text-black/40 text-xs tracking-wider">+1 (555) 323-3723</span>
          </p>
        </div>

        <div>
          <h4 className="text-black/40 text-[10px] font-semibold tracking-[0.3em] uppercase mb-5">Links</h4>
          <ul className="space-y-2.5 text-black/70 text-xs font-light">
            <li>
              <Link to="/services" className="hover:text-black hover:underline transition-colors">Services &amp; Pricing</Link>
            </li>
            <li>
              <Link to="/barbers" className="hover:underline transition-colors text-black/70 hover:text-black">Meet the Team</Link>
            </li>
            <li>
              <Link to="/book" className="hover:underline transition-colors text-black/70 hover:text-black">Book Online</Link>
            </li>
            <li>
              <Link to="/auth" className="hover:underline transition-colors text-black/70 hover:text-black">Client Account</Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-black/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-black/40 text-[11px] tracking-wide font-light">
        <p>&copy; {new Date().getFullYear()} Slate &amp; Razor. All rights reserved.</p>
        <p className="tracking-[0.3em] uppercase text-[9px] font-bold">Pure Character.</p>
      </div>
    </footer>
  );
};

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen bg-white flex flex-col text-black">
      <Navbar />
      <main className="flex-grow">{children}</main>
      <Footer />
    </div>
  );
};
