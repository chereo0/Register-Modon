import {
  Award,
  BadgeCheck,
  CalendarDays,
  Camera,
  Clock,
  Mail,
  MapPin,
  Moon,
  Presentation,
  QrCode,
  ShieldCheck,
  Sun,
  Users,
  type LucideProps,
} from "lucide-react";
import type { ComponentType } from "react";
import type { IconKey } from "@/types";

const map: Record<IconKey, ComponentType<LucideProps>> = {
  calendar: CalendarDays,
  "map-pin": MapPin,
  clock: Clock,
  qr: QrCode,
  mail: Mail,
  users: Users,
  award: Award,
  camera: Camera,
  presentation: Presentation,
  shield: ShieldCheck,
  sun: Sun,
  moon: Moon,
  badge: BadgeCheck,
};

export function Icon({ name, ...props }: { name: IconKey } & LucideProps) {
  const Cmp = map[name];
  return <Cmp aria-hidden="true" {...props} />;
}
