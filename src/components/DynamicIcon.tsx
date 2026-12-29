import {
  BatteryCharging,
  Cable,
  CreditCard,
  Gift,
  Headphones,
  LayoutGrid,
  Package,
  Phone,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Speaker,
  Star,
  Tag,
  Truck,
  Watch,
  Zap,
} from 'lucide-react';
import { IconKey } from '../types/store';

interface DynamicIconProps {
  icon: IconKey;
  className?: string;
}

export function DynamicIcon({ icon, className = 'h-5 w-5' }: DynamicIconProps) {
  switch (icon) {
    case 'grid':
      return <LayoutGrid className={className} />;
    case 'smartphone':
      return <Smartphone className={className} />;
    case 'headphones':
      return <Headphones className={className} />;
    case 'zap':
      return <Zap className={className} />;
    case 'battery':
      return <BatteryCharging className={className} />;
    case 'shield':
      return <ShieldCheck className={className} />;
    case 'cable':
      return <Cable className={className} />;
    case 'watch':
      return <Watch className={className} />;
    case 'gift':
      return <Gift className={className} />;
    case 'truck':
      return <Truck className={className} />;
    case 'phone':
      return <Phone className={className} />;
    case 'credit-card':
      return <CreditCard className={className} />;
    case 'rotate':
      return <RotateCcw className={className} />;
    case 'star':
      return <Star className={className} />;
    case 'speaker':
      return <Speaker className={className} />;
    case 'tag':
      return <Tag className={className} />;
    case 'package':
    default:
      return <Package className={className} />;
  }
}
