import { Bell, Headphones, Heart, LayoutGrid, MapPin, MessageSquare, Package, Settings, UserRound } from "lucide-react";

export const accountNavigation = [
  { href: "/account", label: "پیشخوان", icon: LayoutGrid },
  { href: "/account/orders", label: "سفارش‌های من", icon: Package },
  { href: "/account/wishlist", label: "علاقه‌مندی‌ها", icon: Heart },
  { href: "/account/addresses", label: "آدرس‌های من", icon: MapPin },
  { href: "/account/profile", label: "اطلاعات حساب", icon: UserRound },
  { href: "/account/reviews", label: "نظرات من", icon: MessageSquare },
  { href: "/account/support", label: "درخواست‌های پشتیبانی", icon: Headphones },
  { href: "/account/notifications", label: "اطلاع‌رسانی‌ها", icon: Bell },
  { href: "/account/settings", label: "تنظیمات حساب", icon: Settings },
] as const;
