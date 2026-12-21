"use client";

import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  FileAudio,
  Loader2,
  Menu,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
  Youtube,
} from "lucide-react";
import { useDeleteSession, useSessions } from "@/hooks/useSessions";
import { cn, formatRelativeDate } from "@/lib/utils";
import { SessionListItem } from "@/types";

function groupSessions(items: SessionListItem[]) {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const sevenDaysAgo = startOfToday - 7 * 24 * 60 * 60 * 1000;

  const today: SessionListItem[] = [];
  const previous7Days: SessionListItem[] = [];
  const older: SessionListItem[] = [];

  for (const item of items) {
    const t = new Date(item.created_at).getTime();
    if (t >= startOfToday) today.push(item);
    else if (t >= sevenDaysAgo) previous7Days.push(item);
    else older.push(item);
  }
  return { today, previous7Days, older };
}

export function AppSidebar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const { data, isLoading } = useSessions(search);
  const deleteMutation = useDeleteSession();

  const items = data?.items ?? [];
  const groups = groupSessions(items);

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm("Delete this session and its knowledge base?")) return;
    await deleteMutation.mutateAsync(id);
    if (pathname === `/sessions/${id}`) {
      navigate("/");
    }
  };

  const renderGroup = (label: string, groupItems: SessionListItem[]) => {
    if (!groupItems.length) return null;
    return (
      <div className="mb-4">
        {!collapsed && (
          <div className="px-3 mb-1.5 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            {label}
          </div>
        )}
        <div className="space-y-0.5">
          {groupItems.map((item) => {
            const active = pathname === `/sessions/${item.id}`;
            return (
              <Link
                key={item.id}
                to={`/sessions/${item.id}`}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "group flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors",
                  active
                    ? "bg-surfaceElevated text-white border border-borderSubtle"
                    : "text-zinc-400 hover:bg-surface/80 hover:text-zinc-200"
                )}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {item.source_type === "youtube" ? (
                    <Youtube className="h-4 w-4 shrink-0 text-rose-400/80" />
                  ) : (
                    <FileAudio className="h-4 w-4 shrink-0 text-accentCyan/80" />
                  )}
                  {!collapsed && (
                    <div className="min-w-0">
                      <div className="truncate font-medium text-[13px]">
                        {item.title || "Untitled Session"}
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                        <span>{formatRelativeDate(item.created_at)}</span>
                        {item.status === "processing" && (
                          <Loader2 className="h-3 w-3 animate-spin text-accent" />
                        )}
                      </div>
                    </div>
                  )}
                </div>
                {!collapsed && (
                  <button
                    type="button"
                    onClick={(e) => handleDelete(e, item.id)}
                    aria-label="Delete session"
                    className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-zinc-800 text-zinc-500 hover:text-rose-400 transition"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </Link>
            );
          })}
        </div>
      </div>
    );
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-sidebar border-r border-borderSubtle">
      <div className="flex items-center justify-between px-3 py-3.5 border-b border-borderSubtle">
        <Link to="/" className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/15 border border-accent/30 text-accent">
            <Sparkles className="h-4 w-4" />
          </div>
          {!collapsed && (
            <span className="font-semibold text-sm tracking-tight text-white truncate">
              AI Video Assistant
            </span>
          )}
        </Link>
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden md:flex p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-surface transition"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
          className="md:hidden p-1.5 rounded-md text-zinc-400 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="p-3 space-y-2.5">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className={cn(
            "flex items-center justify-center gap-2 rounded-lg bg-accent hover:bg-accent/90 text-white font-medium text-sm py-2 px-3 transition shadow-sm",
            collapsed && "px-2"
          )}
        >
          <Plus className="h-4 w-4 shrink-0" />
          {!collapsed && <span>New Session</span>}
        </Link>

        {!collapsed && (
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-zinc-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search sessions..."
              className="w-full rounded-lg bg-surface border border-borderSubtle pl-8 pr-3 py-1.5 text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-accent/60"
            />
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-1">
        {isLoading ? (
          <div className="space-y-2 px-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-10 rounded-lg bg-surface animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          !collapsed && (
            <p className="px-3 py-6 text-xs text-zinc-500 text-center">
              No sessions yet. Start by pasting a YouTube URL or uploading media.
            </p>
          )
        ) : (
          <>
            {renderGroup("Today", groups.today)}
            {renderGroup("Previous 7 days", groups.previous7Days)}
            {renderGroup("Older", groups.older)}
          </>
        )}
      </div>
    </div>
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Open navigation"
        className="md:hidden fixed top-3 left-3 z-40 p-2 rounded-lg bg-surface border border-borderSubtle text-zinc-200"
      >
        <Menu className="h-5 w-5" />
      </button>

      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        >
          <div className="w-72 h-full" onClick={(e) => e.stopPropagation()}>
            {sidebarContent}
          </div>
        </div>
      )}

      <aside
        className={cn(
          "hidden md:block shrink-0 h-screen sticky top-0 transition-all duration-200",
          collapsed ? "w-16" : "w-64"
        )}
      >
        {sidebarContent}
      </aside>
    </>
  );
}
