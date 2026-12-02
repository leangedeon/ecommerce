import {
  Award, BadgeCheck, BatteryCharging, Clock4, Cog, CreditCard, Factory, Gift, HardHat, Headphones, Heart, Landmark, Leaf, MapPinned,
  MessageCircle, Package, PackageCheck, Percent, RefreshCw, ShieldCheck, ShoppingBag, Sparkles, Star, Store, Tag, Truck, Users, Wrench, Zap,
  type LucideIcon,
} from "lucide-react"

/** Íconos que el superadmin puede elegir para los "pilares" de la home. */
export const iconMap: Record<string, LucideIcon> = {
  Award, BadgeCheck, BatteryCharging, Clock4, Cog, CreditCard, Factory, Gift, HardHat, Headphones, Heart, Landmark, Leaf, MapPinned,
  MessageCircle, Package, PackageCheck, Percent, RefreshCw, ShieldCheck, ShoppingBag, Sparkles, Star, Store, Tag, Truck, Users, Wrench, Zap,
}

export const iconNames = Object.keys(iconMap)

export function Icon({ name, className }: { name: string; className?: string }) {
  const C = iconMap[name] ?? Sparkles
  return <C className={className} aria-hidden="true" />
}
