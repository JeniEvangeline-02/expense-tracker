import {
  Utensils,
  Plane,
  ShoppingBag,
  GraduationCap,
  HeartPulse,
  Receipt,
  Clapperboard,
  Briefcase,
  Laptop,
  MoreHorizontal,
} from 'lucide-react';

export const CATEGORIES = [
  {
    id: 'Food',
    label: 'Food',
    color: '#F97316',
    bg: '#FFF7ED',
    text: '#C2410C',
    icon: Utensils,
    suggestedType: 'expense',
  },
  {
    id: 'Travel',
    label: 'Travel',
    color: '#0EA5E9',
    bg: '#F0F9FF',
    text: '#0369A1',
    icon: Plane,
    suggestedType: 'expense',
  },
  {
    id: 'Shopping',
    label: 'Shopping',
    color: '#EC4899',
    bg: '#FDF2F8',
    text: '#BE185D',
    icon: ShoppingBag,
    suggestedType: 'expense',
  },
  {
    id: 'Education',
    label: 'Education',
    color: '#6366F1',
    bg: '#EEF2FF',
    text: '#4338CA',
    icon: GraduationCap,
    suggestedType: 'expense',
  },
  {
    id: 'Healthcare',
    label: 'Healthcare',
    color: '#EF4444',
    bg: '#FEF2F2',
    text: '#B91C1C',
    icon: HeartPulse,
    suggestedType: 'expense',
  },
  {
    id: 'Bills',
    label: 'Bills',
    color: '#D97706',
    bg: '#FFFBEB',
    text: '#B45309',
    icon: Receipt,
    suggestedType: 'expense',
  },
  {
    id: 'Entertainment',
    label: 'Entertainment',
    color: '#8B5CF6',
    bg: '#F5F3FF',
    text: '#6D28D9',
    icon: Clapperboard,
    suggestedType: 'expense',
  },
  {
    id: 'Salary',
    label: 'Salary',
    color: '#059669',
    bg: '#ECFDF5',
    text: '#047857',
    icon: Briefcase,
    suggestedType: 'income',
  },
  {
    id: 'Freelancing',
    label: 'Freelancing',
    color: '#0D9488',
    bg: '#F0FDFA',
    text: '#0F766E',
    icon: Laptop,
    suggestedType: 'income',
  },
  {
    id: 'Other',
    label: 'Other',
    color: '#64748B',
    bg: '#F1F5F9',
    text: '#475569',
    icon: MoreHorizontal,
    suggestedType: 'expense',
  },
];

export const CATEGORY_MAP = Object.fromEntries(
  CATEGORIES.map((category) => [category.id, category])
);

export const CATEGORY_IDS = CATEGORIES.map((c) => c.id);

export function getCategoryMeta(categoryId) {
  return CATEGORY_MAP[categoryId] || CATEGORY_MAP.Other;
}
