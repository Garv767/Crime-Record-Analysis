// frontend/app/components/Header.tsx
// Fixed top bar: mobile menu toggle, global search, live status + user.
import { Search, Menu, Bell } from "lucide-react";

export default function Header({ onMenuClick }: { onMenuClick: () => void }) {
  return (
    <header className="header">
      <button
        className="icon-btn lg:hidden -ml-1"
        onClick={onMenuClick}
        aria-label="Open navigation menu"
      >
        <Menu size={20} />
      </button>

      <div className="header-search">
        <Search size={15} className="text-secondary shrink-0" />
        <input
          type="text"
          placeholder="Search records, suspects, FIRs..."
          className="header-search-input min-w-0"
        />
      </div>

      <div className="header-actions">
        <span className="status-pill h-hidden sm:inline-flex">
          <span className="status-dot" />
          System Online
        </span>
        <button className="icon-btn h-hidden sm:flex" aria-label="Notifications">
          <Bell size={18} />
        </button>
        <span className="avatar" title="Duty Officer">DO</span>
      </div>
    </header>
  );
}
