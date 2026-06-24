export type Role = "climber" | "setter";
export type TickStatus = "attempted" | "sent";

export type Profile = {
  id: string;
  display_name: string;
  role: Role;
  created_at: string;
};

export type WallReset = {
  id: string;
  name: string;
  started_at: string;
  ended_at: string | null;
  created_by: string | null;
};

export type Route = {
  id: string;
  reset_id: string;
  number: number;
  colour: string;
  hex: string | null;
  grade: string | null;
  notes: string | null;
  photo_path: string | null;
  created_at: string;
};

export type Tick = {
  id: string;
  user_id: string;
  route_id: string;
  status: TickStatus;
  ticked_at: string;
};

export const HOLD_COLOURS: { name: string; hex: string }[] = [
  { name: "Red", hex: "#e11d48" },
  { name: "Orange", hex: "#f97316" },
  { name: "Yellow", hex: "#facc15" },
  { name: "Green", hex: "#22c55e" },
  { name: "Blue", hex: "#3b82f6" },
  { name: "Purple", hex: "#a855f7" },
  { name: "Pink", hex: "#ec4899" },
  { name: "Black", hex: "#111827" },
  { name: "White", hex: "#f8fafc" },
  { name: "Grey", hex: "#6b7280" },
  { name: "Brown", hex: "#78350f" },
  { name: "Teal", hex: "#14b8a6" },
];
