import {
  AlertTriangle,
  ArrowLeftRight,
  Baby,
  BadgePercent,
  Banknote,
  BookOpen,
  Braces,
  Briefcase,
  Building2,
  Calculator,
  CalendarCheck,
  CalendarDays,
  CalendarRange,
  Car,
  CarFront,
  CaseSensitive,
  Clock,
  Code2,
  Coins,
  CreditCard,
  Dices,
  FileCheck2,
  FileDiff,
  Files,
  FileSpreadsheet,
  FileText,
  Flame,
  Fuel,
  Gauge,
  Gavel,
  GitCompare,
  Handshake,
  Home,
  Image as ImageIcon,
  KeyRound,
  Landmark,
  Layers,
  LayoutGrid,
  Link,
  Lock,
  Minimize2,
  Moon,
  PawPrint,
  Percent,
  PiggyBank,
  QrCode,
  Receipt,
  Ruler,
  Scale,
  Scissors,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Timer,
  TrendingUp,
  UserCheck,
  Users,
  Wallet,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type {CategoryId} from '../config/catalog';
import type {CalculatorId} from '../types/calculator';

export interface CategoryColorTheme {
  accentHex: string;
  textClass: string;
  bgClass: string;
  borderClass: string;
  dotClass: string;
}

export const CATEGORY_COLOR_THEME: Record<CategoryId, CategoryColorTheme> = {
  all: {
    accentHex: '#263B53',
    textClass: 'text-[#263B53]',
    bgClass: 'bg-[#E8EFF5]',
    borderClass: 'border-[#D4E0EC]',
    dotClass: 'bg-[#263B53]',
  },
  'salary-labor': {
    accentHex: '#2B63B8',
    textClass: 'text-[#2B63B8]',
    bgClass: 'bg-[#EEF4FC]',
    borderClass: 'border-[#D5E4F7]',
    dotClass: 'bg-[#3975C6]',
  },
  'tax-insurance': {
    accentHex: '#664FB2',
    textClass: 'text-[#664FB2]',
    bgClass: 'bg-[#F3F0FB]',
    borderClass: 'border-[#DFD8F5]',
    dotClass: 'bg-[#7A62C9]',
  },
  'finance-loan': {
    accentHex: '#1E7C64',
    textClass: 'text-[#1E7C64]',
    bgClass: 'bg-[#EAF7F3]',
    borderClass: 'border-[#C8EAE0]',
    dotClass: 'bg-[#2B9A7D]',
  },
  'real-estate': {
    accentHex: '#357345',
    textClass: 'text-[#357345]',
    bgClass: 'bg-[#EEF7F0]',
    borderClass: 'border-[#CFE5D4]',
    dotClass: 'bg-[#468E57]',
  },
  automotive: {
    accentHex: '#B2591C',
    textClass: 'text-[#B2591C]',
    bgClass: 'bg-[#FCF3EB]',
    borderClass: 'border-[#F4D9C1]',
    dotClass: 'bg-[#D67834]',
  },
  'life-calc': {
    accentHex: '#B64758',
    textClass: 'text-[#B64758]',
    bgClass: 'bg-[#FDF0F2]',
    borderClass: 'border-[#F6D3D9]',
    dotClass: 'bg-[#D96576]',
  },
  'text-dev': {
    accentHex: '#1D6A96',
    textClass: 'text-[#1D6A96]',
    bgClass: 'bg-[#ECF6FC]',
    borderClass: 'border-[#CBE6F6]',
    dotClass: 'bg-[#2B87BA]',
  },
  'info-docs': {
    accentHex: '#734D96',
    textClass: 'text-[#734D96]',
    bgClass: 'bg-[#F5F0FA]',
    borderClass: 'border-[#E2D6F0]',
    dotClass: 'bg-[#8D64B3]',
  },
};

export const CATEGORY_ICON_MAP: Record<CategoryId, LucideIcon> = {
  all: LayoutGrid,
  'salary-labor': Briefcase,
  'tax-insurance': ShieldCheck,
  'finance-loan': Landmark,
  'real-estate': Home,
  automotive: Car,
  'life-calc': Calculator,
  'text-dev': Code2,
  'info-docs': FileText,
};

const TOOL_ICON_MAP: Record<string, LucideIcon> = {
  'tool-hourly': Coins,
  'tool-weekly-allowance': CalendarCheck,
  'tool-overtime': Clock,
  'tool-severance': Banknote,
  'tool-annual-leave': CalendarDays,
  'tool-minimum-wage': Scale,
  'tool-ordinary-wage': FileSpreadsheet,
  'tool-dismissal-allowance': Gavel,
  'tool-unemployment': UserCheck,
  'tool-unpaid-wage': AlertTriangle,
  'tool-4insurances': ShieldCheck,
  'tool-freelancer-tax': UserCheck,
  'tool-salary-after-tax': Wallet,
  'tool-vat': BadgePercent,
  'tool-income-tax': Receipt,
  'tool-loan-interest': BadgePercent,
  'tool-loan-comparison': Scale,
  'tool-deposit-interest': PiggyBank,
  'tool-dsr-calculator': Gauge,
  'tool-card-installment': CreditCard,
  'tool-salary-increase-calculator': TrendingUp,
  'tool-stock-average-calculator': Layers,
  'tool-dividend-calculator': Coins,
  'tool-amortization': TrendingUp,
  'tool-mortgage': Home,
  'tool-jeonse-loan': KeyRound,
  'tool-jeonse-vs-rent': ArrowLeftRight,
  'tool-real-estate-fee': Handshake,
  'tool-acquisition-tax': Building2,
  'tool-area-converter': Ruler,
  'tool-car-loan': CarFront,
  'tool-car-acquisition-tax': FileCheck2,
  'tool-car-tax': Receipt,
  'tool-car-cost': Wrench,
  'tool-car-purchase-comparison': GitCompare,
  'tool-car-maintenance-calculator': Gauge,
  'tool-car-installment-calculator': Calculator,
  'tool-percent-calculator': Percent,
  'tool-discount-calculator': Tag,
  'tool-date-calculator': CalendarDays,
  'tool-business-days': CalendarRange,
  'tool-unit-converter': ArrowLeftRight,
  'tool-electricity-bill': Zap,
  'tool-fuel-cost': Fuel,
  'tool-character-counter': CaseSensitive,
  'tool-sleep-calculator': Moon,
  'tool-bmr-calculator': Flame,
  'tool-running-pace-calculator': Timer,
  'tool-baby-age-calculator': Baby,
  'tool-pet-age-calculator': PawPrint,
  'tool-pdf-merge': Files,
  'tool-pdf-split': Scissors,
  'tool-image-to-pdf': ImageIcon,
  'tool-document-generator': FileText,
  'tool-csv-excel-converter': FileSpreadsheet,
  'tool-image-compressor': Minimize2,
  'tool-split-bill-calculator': Users,
  'tool-random-picker': Dices,
  'tool-unit-price-calculator': ShoppingBag,
  'tool-qr-generator': QrCode,
  'tool-password-generator': Lock,
  'tool-text-diff': FileDiff,
  'tool-json-formatter': Braces,
  'tool-url-encoder': Link,
  'tool-contract-checklist': FileCheck2,
  'tool-payslip-guide': BookOpen,
};

const CALCULATOR_ICON_MAP: Record<CalculatorId, LucideIcon> = {
  hourly: Coins,
  'weekly-allowance': CalendarCheck,
  overtime: Clock,
  severance: Banknote,
  'annual-leave': CalendarDays,
  'minimum-wage': Scale,
  'ordinary-wage': FileSpreadsheet,
  'dismissal-allowance': Gavel,
  'social-insurance': ShieldCheck,
  'freelancer-tax': UserCheck,
  'salary-after-tax': Wallet,
  vat: BadgePercent,
  'income-tax': Receipt,
  'loan-interest': BadgePercent,
  'loan-comparison': Scale,
  'deposit-interest': PiggyBank,
  'dsr-calculator': Gauge,
  'card-installment': CreditCard,
  'salary-increase-calculator': TrendingUp,
  'stock-average-calculator': Layers,
  'dividend-calculator': Coins,
  'mortgage-calculator': Home,
  'jeonse-loan': KeyRound,
  'jeonse-vs-rent': ArrowLeftRight,
  'real-estate-fee': Handshake,
  'acquisition-tax': Building2,
  'area-converter': Ruler,
  'car-loan': CarFront,
  'car-acquisition-tax': FileCheck2,
  'car-tax': Receipt,
  'car-maintenance': Wrench,
  'car-purchase-comparison': GitCompare,
  'car-maintenance-calculator': Gauge,
  'car-installment-calculator': Calculator,
  'percent-calculator': Percent,
  'discount-calculator': Tag,
  'date-calculator': CalendarDays,
  'business-days': CalendarRange,
  'unit-converter': ArrowLeftRight,
  'electricity-bill': Zap,
  'fuel-cost': Fuel,
  'character-counter': CaseSensitive,
  'sleep-calculator': Moon,
  'bmr-calculator': Flame,
  'running-pace-calculator': Timer,
  'baby-age-calculator': Baby,
  'pet-age-calculator': PawPrint,
  'pdf-merge': Files,
  'pdf-split': Scissors,
  'image-to-pdf': ImageIcon,
  'document-generator': FileText,
  'csv-excel-converter': FileSpreadsheet,
  'image-compressor': Minimize2,
  'split-bill-calculator': Users,
  'random-picker': Dices,
  'unit-price-calculator': ShoppingBag,
  'qr-generator': QrCode,
  'password-generator': Lock,
  'text-diff': FileDiff,
  'json-formatter': Braces,
  'url-encoder': Link,
};

interface CategoryIconBadgeProps {
  categoryId: CategoryId;
  size?: 'md' | 'lg';
  className?: string;
}

export function CategoryIconBadge({
  categoryId,
  size = 'md',
  className = '',
}: CategoryIconBadgeProps) {
  const Icon = CATEGORY_ICON_MAP[categoryId];
  const theme = CATEGORY_COLOR_THEME[categoryId];
  const boxClass = size === 'lg' ? 'h-14 w-14 rounded-2xl' : 'h-12 w-12 rounded-2xl';
  const iconClass = size === 'lg' ? 'h-7 w-7' : 'h-6 w-6';

  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center border ${boxClass} ${theme.bgClass} ${theme.borderClass} ${theme.textClass} ${className}`}
    >
      <Icon className={iconClass} strokeWidth={1.9} aria-hidden="true" />
    </div>
  );
}

interface ToolIconBadgeProps {
  toolId?: string;
  calculatorId?: CalculatorId;
  categoryId: Exclude<CategoryId, 'all'>;
  size?: 'sm' | 'md' | 'lg';
  muted?: boolean;
  className?: string;
}

export function ToolIconBadge({
  toolId,
  calculatorId,
  categoryId,
  size = 'md',
  muted = false,
  className = '',
}: ToolIconBadgeProps) {
  const Icon =
    (toolId ? TOOL_ICON_MAP[toolId] : undefined) ??
    (calculatorId ? CALCULATOR_ICON_MAP[calculatorId] : undefined) ??
    CATEGORY_ICON_MAP[categoryId];
  const theme = CATEGORY_COLOR_THEME[categoryId];

  const boxClass =
    size === 'lg'
      ? 'h-12 w-12 rounded-2xl'
      : size === 'sm'
        ? 'h-9 w-9 rounded-xl'
        : 'h-10 w-10 rounded-xl';
  const iconClass =
    size === 'lg' ? 'h-6 w-6' : size === 'sm' ? 'h-[18px] w-[18px]' : 'h-5 w-5';

  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center border transition-transform duration-200 ${boxClass} ${theme.bgClass} ${theme.borderClass} ${theme.textClass} ${
        muted ? 'opacity-75' : ''
      } ${className}`}
    >
      <Icon className={iconClass} strokeWidth={1.75} aria-hidden="true" />
    </div>
  );
}
