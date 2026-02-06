import { Link } from "@tanstack/react-router";
import { ClipboardList, History } from "lucide-react";
import { authClient } from "@/client/auth-client";
import { useSession } from "@/client/hooks/useSession";

interface SidebarProps {
  currentPath: string;
}

export function Sidebar({ currentPath }: SidebarProps) {
  const { data: session } = useSession();

  const navItems = [
    {
      to: "/",
      label: "Todos",
      icon: ClipboardList,
      isActive: currentPath === "/",
    },
    {
      to: "/history",
      label: "History",
      icon: History,
      isActive: currentPath === "/history",
    },
  ];

  return (
    <div className="sidebar w-64 border-r border-base-300 h-full bg-base-100 flex flex-col">
      {/* Header */}
      <div className="px-4 py-4 border-b border-base-300">
        <Link
          to="/"
          className="font-semibold text-base-content hover:text-primary transition-colors"
        >
          Simple Todos
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 pl-3 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.to}
              to={item.to}
              className={`relative flex items-center gap-3 pl-4 pr-4 py-2 text-sm transition-colors ${
                item.isActive
                  ? "text-base-content font-medium"
                  : "text-base-content/60 hover:text-base-content hover:bg-base-200"
              }`}
            >
              {item.isActive && (
                <div className="absolute left-0 top-1 bottom-1 w-[3px] bg-primary rounded-r-full" />
              )}
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="px-4 py-4 border-t border-base-300">
        {session?.user?.email && (
          <div className="text-xs text-base-content/60 truncate mb-2">
            {session.user.email}
          </div>
        )}
        <button
          type="button"
          className="btn btn-outline btn-sm w-full"
          onClick={async () => {
            await authClient.signOut();
            window.location.href = "/sign-in";
          }}
        >
          Sign out
        </button>
      </div>
    </div>
  );
}
