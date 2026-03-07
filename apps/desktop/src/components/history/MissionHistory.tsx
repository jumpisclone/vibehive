import { useMemo, useState } from "react";
import { useMissionStore } from "@/stores/missionStore";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { MissionHistoryItem } from "./MissionHistoryItem";

const WEEK_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function getDateKey(value: string) {
  const date = new Date(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function buildMonthCells(month: Date) {
  const start = new Date(month.getFullYear(), month.getMonth(), 1);
  const lastDay = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const leadingEmptyDays = start.getDay();
  const cells: Array<number | null> = [];

  for (let i = 0; i < leadingEmptyDays; i += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= lastDay; day += 1) {
    cells.push(day);
  }

  return cells;
}

export function MissionHistory() {
  const missions = useMissionStore((s) => s.missions);
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);

  const sorted = useMemo(
    () =>
      [...missions].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      ),
    [missions],
  );
  const missionCountByDate = useMemo(() => {
    const counts: Record<string, number> = {};
    sorted.forEach((mission) => {
      const key = getDateKey(mission.created_at);
      counts[key] = (counts[key] ?? 0) + 1;
    });
    return counts;
  }, [sorted]);
  const monthCells = useMemo(() => buildMonthCells(currentMonth), [currentMonth]);
  const visibleMissions = useMemo(() => {
    if (!selectedDateKey) {
      return sorted;
    }
    return sorted.filter((mission) => getDateKey(mission.created_at) === selectedDateKey);
  }, [selectedDateKey, sorted]);
  const monthLabel = currentMonth.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
  });
  const monthPrefix = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, "0")}`;

  if (sorted.length === 0) {
    return (
      <div className="space-y-5">
        <h2 className="text-lg font-semibold text-hive-text">Mission History</h2>
        <div className="flex items-center justify-center h-48 text-hive-text-dim text-sm">
          No missions yet. Submit one from the Mission tab.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-hive-text">Mission History</h2>
        <span className="text-xs text-hive-text-dim">{missions.length} missions</span>
      </div>
      <GlassPanel subtle className="p-3 space-y-3">
        <div className="flex items-center justify-between">
          <button
            className="text-xs px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-hive-text-dim"
            onClick={() => {
              setSelectedDateKey(null);
              setCurrentMonth(
                new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1),
              );
            }}
          >
            Prev
          </button>
          <span className="text-sm font-medium text-hive-text">{monthLabel}</span>
          <button
            className="text-xs px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-hive-text-dim"
            onClick={() => {
              setSelectedDateKey(null);
              setCurrentMonth(
                new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1),
              );
            }}
          >
            Next
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1">
          {WEEK_LABELS.map((label) => (
            <div key={label} className="text-[10px] text-center text-hive-text-dim">
              {label}
            </div>
          ))}
          {monthCells.map((day, index) => {
            if (!day) {
              return <div key={`empty-${index}`} className="h-9" />;
            }
            const dayKey = `${monthPrefix}-${String(day).padStart(2, "0")}`;
            const count = missionCountByDate[dayKey] ?? 0;
            const isSelected = selectedDateKey === dayKey;
            return (
              <button
                key={dayKey}
                className={[
                  "h-9 rounded-md text-xs flex flex-col items-center justify-center border transition-colors",
                  count > 0
                    ? "border-hive-accent/40 bg-hive-accent/10 text-hive-text hover:bg-hive-accent/20"
                    : "border-white/10 bg-white/5 text-hive-text-dim hover:bg-white/10",
                  isSelected ? "ring-1 ring-hive-accent" : "",
                ].join(" ")}
                onClick={() => setSelectedDateKey(isSelected ? null : dayKey)}
                title={count > 0 ? `${count} missions` : "No missions"}
              >
                <span>{day}</span>
                {count > 0 && <span className="text-[10px] text-hive-accent">{count}</span>}
              </button>
            );
          })}
        </div>
        {selectedDateKey && (
          <div className="flex items-center justify-between">
            <span className="text-xs text-hive-text-dim">
              {selectedDateKey} mission filter
            </span>
            <button
              className="text-xs text-hive-accent hover:underline"
              onClick={() => setSelectedDateKey(null)}
            >
              Clear
            </button>
          </div>
        )}
      </GlassPanel>
      <div className="space-y-2">
        {visibleMissions.map((m) => (
          <MissionHistoryItem key={m.id} mission={m} />
        ))}
        {visibleMissions.length === 0 && (
          <div className="flex items-center justify-center h-24 text-hive-text-dim text-sm">
            Selected date has no missions.
          </div>
        )}
      </div>
    </div>
  );
}
