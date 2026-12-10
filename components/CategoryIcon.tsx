import {
  Baby,
  BookOpen,
  Briefcase,
  Car,
  Cpu,
  Dumbbell,
  Folder,
  Footprints,
  Gamepad2,
  Gift,
  Hammer,
  HeartHandshake,
  HeartPulse,
  Home,
  Laptop,
  Luggage,
  Music,
  Palette,
  PawPrint,
  Shirt,
  ShoppingBasket,
  Sparkles,
  Trees,
  Watch,
  Wrench,
} from 'lucide-react';
import type { ComponentType } from 'react';

const ICON_MAP: Record<string, ComponentType<{ className?: string }>> = {
  Cpu,
  Shirt,
  Footprints,
  Watch,
  Sparkles,
  Home,
  ShoppingBasket,
  HeartPulse,
  Dumbbell,
  Baby,
  Gamepad2,
  Car,
  BookOpen,
  Briefcase,
  PawPrint,
  Trees,
  Music,
  Wrench,
  Luggage,
  Laptop,
  Gift,
  Palette,
  Hammer,
  HeartHandshake,
  Folder,
};

export function CategoryIcon({
  name,
  className = 'h-5 w-5',
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICON_MAP[name] ?? Folder;
  return <Icon className={className} aria-hidden="true" />;
}
