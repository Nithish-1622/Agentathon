import React from 'react';

type MaterialIconProps = React.HTMLAttributes<HTMLSpanElement> & {
  size?: number | string;
  color?: string;
  fill?: string;
  strokeWidth?: number;
  absoluteStrokeWidth?: boolean;
};

const iconNames = {
  ArrowDown: 'arrow_downward',
  ArrowLeft: 'arrow_back',
  ArrowRight: 'arrow_forward',
  Award: 'workspace_premium',
  AlertCircle: 'error',
  Bookmark: 'bookmark',
  Bot: 'smart_toy',
  Brain: 'psychology',
  BookOpen: 'menu_book',
  Building: 'apartment',
  Building2: 'business',
  Calendar: 'calendar_today',
  Check: 'check',
  CheckCircle: 'check_circle',
  CheckCircle2: 'task_alt',
  ChevronLeft: 'chevron_left',
  ChevronRight: 'chevron_right',
  ChevronUp: 'expand_less',
  Clock: 'schedule',
  Code2: 'code',
  Compass: 'explore',
  Cpu: 'memory',
  Eye: 'visibility',
  EyeOff: 'visibility_off',
  Factory: 'factory',
  Download: 'download',
  ExternalLink: 'open_in_new',
  FileSearch: 'find_in_page',
  FileText: 'description',
  Filter: 'filter_alt',
  Flame: 'local_fire_department',
  FolderKanban: 'view_kanban',
  GraduationCap: 'school',
  HelpCircle: 'help',
  HeartPulse: 'cardiology',
  Home: 'home',
  Info: 'info',
  Layers: 'layers',
  Link: 'link',
  Lock: 'lock',
  LogIn: 'login',
  LogOut: 'logout',
  Mail: 'mail',
  Megaphone: 'campaign',
  MapPin: 'location_on',
  Menu: 'menu',
  MessageSquare: 'chat_bubble',
  Notifications: 'notifications',
  Minus: 'remove',
  Phone: 'call',
  Play: 'play_arrow',
  Plus: 'add',
  PlusCircle: 'add_circle',
  RefreshCw: 'refresh',
  RotateCcw: 'replay',
  Search: 'search',
  Send: 'send',
  Settings: 'settings',
  Shield: 'shield',
  ShoppingBag: 'shopping_bag',
  SkipForward: 'skip_next',
  Sparkles: 'auto_awesome',
  Target: 'track_changes',
  Trash2: 'delete',
  Trophy: 'emoji_events',
  User: 'person',
  UserCheck: 'how_to_reg',
  Users: 'groups',
  Video: 'movie',
  Volume2: 'volume_up',
  VolumeX: 'volume_off',
  X: 'close',
  Sprout: 'grass',
  Car: 'directions_car',
  Coins: 'payments',
} as const;

function createIcon(name: string): React.FC<MaterialIconProps> {
  return function GoogleMaterialIcon({
    className,
    size,
    color,
    fill,
    style,
    strokeWidth: _strokeWidth,
    absoluteStrokeWidth: _absoluteStrokeWidth,
    ...props
  }) {
    const sizeClass = className?.match(/(?:^|\s)(?:size|w)-(\d+(?:\.\d+)?)(?:\s|$)/);
    const iconSize = size ?? (sizeClass ? `${Number(sizeClass[1]) * 0.25}rem` : '1.25rem');
    const isFilled = Boolean(fill && fill !== 'none') || /\bfill-(?!none\b)/.test(className ?? '');

    return (
      <span
        {...props}
        className={`material-symbols-outlined ${className ?? ''}`}
        aria-hidden={props['aria-label'] ? undefined : props['aria-hidden'] ?? true}
        style={{
          fontSize: iconSize,
          color,
          fontVariationSettings: `'FILL' ${isFilled ? 1 : 0}, 'wght' 400, 'GRAD' 0, 'opsz' 24`,
          ...style,
        }}
      >
        {name}
      </span>
    );
  };
}

export const ArrowDown = createIcon(iconNames.ArrowDown);
export const ArrowLeft = createIcon(iconNames.ArrowLeft);
export const ArrowRight = createIcon(iconNames.ArrowRight);
export const Award = createIcon(iconNames.Award);
export const AlertCircle = createIcon(iconNames.AlertCircle);
export const Bookmark = createIcon(iconNames.Bookmark);
export const Bot = createIcon(iconNames.Bot);
export const Brain = createIcon(iconNames.Brain);
export const BookOpen = createIcon(iconNames.BookOpen);
export const Building = createIcon(iconNames.Building);
export const Building2 = createIcon(iconNames.Building2);
export const Calendar = createIcon(iconNames.Calendar);
export const Check = createIcon(iconNames.Check);
export const CheckCircle = createIcon(iconNames.CheckCircle);
export const CheckCircle2 = createIcon(iconNames.CheckCircle2);
export const ChevronLeft = createIcon(iconNames.ChevronLeft);
export const ChevronRight = createIcon(iconNames.ChevronRight);
export const ChevronUp = createIcon(iconNames.ChevronUp);
export const Clock = createIcon(iconNames.Clock);
export const Code2 = createIcon(iconNames.Code2);
export const Compass = createIcon(iconNames.Compass);
export const Cpu = createIcon(iconNames.Cpu);
export const Eye = createIcon(iconNames.Eye);
export const EyeOff = createIcon(iconNames.EyeOff);
export const Factory = createIcon(iconNames.Factory);
export const Download = createIcon(iconNames.Download);
export const ExternalLink = createIcon(iconNames.ExternalLink);
export const FileSearch = createIcon(iconNames.FileSearch);
export const FileText = createIcon(iconNames.FileText);
export const Filter = createIcon(iconNames.Filter);
export const Flame = createIcon(iconNames.Flame);
export const FolderKanban = createIcon(iconNames.FolderKanban);
export const GraduationCap = createIcon(iconNames.GraduationCap);
export const HelpCircle = createIcon(iconNames.HelpCircle);
export const HeartPulse = createIcon(iconNames.HeartPulse);
export const Home = createIcon(iconNames.Home);
export const Info = createIcon(iconNames.Info);
export const Layers = createIcon(iconNames.Layers);
export const Link = createIcon(iconNames.Link);
export const Lock = createIcon(iconNames.Lock);
export const LogIn = createIcon(iconNames.LogIn);
export const LogOut = createIcon(iconNames.LogOut);
export const Mail = createIcon(iconNames.Mail);
export const Megaphone = createIcon(iconNames.Megaphone);
export const MapPin = createIcon(iconNames.MapPin);
export const Menu = createIcon(iconNames.Menu);
export const MessageSquare = createIcon(iconNames.MessageSquare);
export const Notifications = createIcon(iconNames.Notifications);
export const Minus = createIcon(iconNames.Minus);
export const Phone = createIcon(iconNames.Phone);
export const Play = createIcon(iconNames.Play);
export const Plus = createIcon(iconNames.Plus);
export const PlusCircle = createIcon(iconNames.PlusCircle);
export const RefreshCw = createIcon(iconNames.RefreshCw);
export const RotateCcw = createIcon(iconNames.RotateCcw);
export const Search = createIcon(iconNames.Search);
export const Send = createIcon(iconNames.Send);
export const Settings = createIcon(iconNames.Settings);
export const Shield = createIcon(iconNames.Shield);
export const ShoppingBag = createIcon(iconNames.ShoppingBag);
export const SkipForward = createIcon(iconNames.SkipForward);
export const Sparkles = createIcon(iconNames.Sparkles);
export const Target = createIcon(iconNames.Target);
export const Trash2 = createIcon(iconNames.Trash2);
export const Trophy = createIcon(iconNames.Trophy);
export const User = createIcon(iconNames.User);
export const UserCheck = createIcon(iconNames.UserCheck);
export const Users = createIcon(iconNames.Users);
export const Video = createIcon(iconNames.Video);
export const Volume2 = createIcon(iconNames.Volume2);
export const VolumeX = createIcon(iconNames.VolumeX);
export const X = createIcon(iconNames.X);
export const Sprout = createIcon(iconNames.Sprout);
export const Car = createIcon(iconNames.Car);
export const Coins = createIcon(iconNames.Coins);
