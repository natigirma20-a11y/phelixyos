"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";
import { Info, Image, Calendar, CalendarCheck, Music, Settings } from "lucide-react";

interface NavItem {
  path: string;
  icon: React.ReactNode;
  label: string;
}

const ICON_SIZE_MOBILE = 18;
const ICON_SIZE_DESKTOP = 20;

const NAV_ITEMS: NavItem[] = [
  {
    path: "/",
    icon: (
      <img
        src="/assets/logo/logo.svg"
        alt="Phelixyos"
        className="w-4 h-4 md:w-5 md:h-5"
      />
    ),
    label: "Home",
  },
  { path: "/about", icon: <Info size={ICON_SIZE_MOBILE} className="md:w-5 md:h-5" />, label: "About" },
  { path: "/gallery", icon: <Image size={ICON_SIZE_MOBILE} className="md:w-5 md:h-5" />, label: "Gallery" },
  { path: "/events", icon: <Calendar size={ICON_SIZE_MOBILE} className="md:w-5 md:h-5" />, label: "Events" },
  { path: "/booking", icon: <CalendarCheck size={ICON_SIZE_MOBILE} className="md:w-5 md:h-5" />, label: "Booking" },
  { path: "/dj", icon: <Music size={ICON_SIZE_MOBILE} className="md:w-5 md:h-5" />, label: "DJ" },
  { path: "/admin", icon: <Settings size={ICON_SIZE_MOBILE} className="md:w-5 md:h-5" />, label: "Admin" },
];

export default function LumaBar() {
  const navigate = useNavigate();
  const location = useLocation();

  const activeFromPath = NAV_ITEMS.findIndex(
    (item) => item.path === location.pathname
  );
  const [active, setActive] = useState(activeFromPath >= 0 ? activeFromPath : 0);

  useEffect(() => {
    const idx = NAV_ITEMS.findIndex(
      (item) => item.path === location.pathname
    );
    if (idx >= 0) setActive(idx);
  }, [location.pathname]);

  const handleClick = (index: number) => {
    setActive(index);
    navigate(NAV_ITEMS[index].path);
  };

  return (
    <div className="fixed bottom-4 md:bottom-6 left-1/2 -translate-x-1/2 z-[1000] w-[calc(100%-1.5rem)] md:w-auto">
      <nav className="relative flex items-center justify-center gap-0.5 md:gap-1.5 bg-[#0a192f]/85 backdrop-blur-2xl rounded-2xl md:rounded-full px-2 md:px-4 py-2 shadow-[0_8px_32px_rgba(0,0,0,0.5)] border border-cyan-400/10 overflow-hidden">
        {/* Active Indicator Glow */}
        <motion.div
          layoutId="luma-active-indicator"
          className="absolute w-10 h-10 md:w-12 md:h-12 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full blur-xl -z-10 opacity-70"
          animate={{
            left: `calc(${active * (100 / NAV_ITEMS.length)}% + ${100 / NAV_ITEMS.length / 2}%)`,
            translateX: "-50%",
          }}
          transition={{ type: "spring", stiffness: 500, damping: 32 }}
        />

        {NAV_ITEMS.map((item, index) => {
          const isActive = index === active;
          return (
            <div key={item.path} className="relative flex flex-col items-center group">
              <motion.button
                onClick={() => handleClick(index)}
                whileHover={{ scale: 1.15 }}
                animate={{ scale: isActive ? 1.2 : 1 }}
                className="flex items-center justify-center w-9 h-9 md:w-12 md:h-12 text-white/50 hover:text-cyan-400 relative z-10 transition-colors duration-200 rounded-full"
              >
                {item.icon}
              </motion.button>

              {/* Hover Tooltip */}
              <span className="absolute -top-8 md:-top-10 left-1/2 -translate-x-1/2 px-2.5 py-1 text-[0.45rem] md:text-[0.5rem] tracking-widest uppercase rounded-md whitespace-nowrap font-medium transition-all duration-200 pointer-events-none
                bg-gray-900/90 text-white/70 border border-cyan-400/10
                opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0">
                {item.label}
              </span>
            </div>
          );
        })}
      </nav>
    </div>
  );
}
