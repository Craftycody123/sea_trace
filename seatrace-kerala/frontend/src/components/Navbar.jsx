import { LogOut, Waves } from "lucide-react";
import useAuth from "../hooks/useAuth";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="brand">
        <Waves size={22} />
        <span>SeaTrace <b>Kerala</b></span>
      </div>
      <div className="nav-user">
        <span>{user?.name || user?.username || user?.email || "User"}</span>
        <button className="icon-btn" onClick={logout} title="Logout">
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
