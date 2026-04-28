import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Wrench } from "lucide-react";

const navLinks = [
  { name: "Accueil", path: "/" },
  { name: "Annonces", path: "/listings" },
  { name: "Forum", path: "/forum" },
];

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const hideOnRoutes = ['/login', '/admin'];
  
  if (hideOnRoutes.includes(location.pathname)) {
    return null; 
  }

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 z-50 w-full transition-all duration-300 ${
        isScrolled
          ? " backdrop-blur-3xl bg-transparent  shadow-md py-2"
          : "bg-transparent py-4"
      }`}
    >
      <nav className="container mx-auto px-6  lg:px-8">
        <div className="flex h-12  items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-primary to-blue-500">
              <Wrench className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl text-white font-bold text-foreground">
              Trust<span className="text-primary text-blue-600">Serv</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8 text-white">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm font-medium transition-colors duration-200 ${
                  location.pathname === link.path
                    ? isScrolled
                      ? "text-gray-700"
                      : "text-white hover:text-blue-600"
                    : isScrolled
                      ? "text-gray-700"
                      : "text-white hover:text-blue-600"
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Desktop Auth Buttons */}
          <div className="hidden md:flex items-center gap-3 text-white">
            <Link
              to="/login"
              className={`text-sm font-medium transition-colors duration-200 ${
                isScrolled
                  ? "text-gray-700 hover:text-blue-600"
                  : "text-white hover:text-blue-200"
              }`}
            >
              Sign in
            </Link>
            <Link
              to="/auth?mode=register"
              className="btn-primary  bg-blue-700 p-4 rounded-full  text-sm py-2 px-5"
            >
              Sign up
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 text-muted hover:text-foreground"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden overflow-hidden"
            >
              <div className="py-4 space-y-3">
                {navLinks.map((link) => (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setIsOpen(false)}
                    className={`block py-2 text-sm font-medium transition-colors duration-200 ${
                      location.pathname === link.path
                        ? "text-primary"
                        : "text-muted hover:text-foreground"
                    }`}
                  >
                    {link.name}
                  </Link>
                ))}
                <div className="pt-3 flex flex-col gap-2 border-t border-border">
                  <Link
                    to="/auth"
                    onClick={() => setIsOpen(false)}
                    className="py-2 text-sm font-medium text-muted hover:text-foreground"
                  >
                    Connexion
                  </Link>
                  <Link
                    to="/auth?mode=register"
                    onClick={() => setIsOpen(false)}
                    className="btn-primary text-sm py-2 text-center"
                  >
                    Inscription
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}

export default Navbar;
