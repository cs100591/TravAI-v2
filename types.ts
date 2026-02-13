export type ActivityType = 'attraction' | 'dining' | 'transport';

export interface Activity {
  time: string;
  title: string;
  description: string;
  type: ActivityType;
  duration?: string;
  icon?: string;
  address?: string;
  tips?: string;
  locationUrl?: string;
  status?: 'pending' | 'completed';
  evidence?: string[];
  userNotes?: string;
}

export interface Comment {
  id: string;
  author: string;
  text: string;
  timestamp: number;
}

export interface DayPlan {
  dayNumber: number;
  date: string;
  theme: string;
  activities: Activity[];
  comments?: Comment[];
}

export interface Itinerary {
  id: string;
  destination: string;
  duration: number;
  title: string;
  days: DayPlan[];
  createdAt: number;
}

export enum AppState {
  HOME = 'home',
  PLANNING = 'planning',
  GENERATING = 'generating',
  READY = 'ready',
  VIEWING = 'viewing',
  SAVED_LIST = 'saved_list',
  DOCUMENTS = 'documents',
  WISHLIST = 'wishlist',
  SETTINGS = 'settings',
  ERROR = 'error'
}

export interface TripStop {
  city: string;
  arrivalDate: string;
  arrivalTime: string;
  departureDate: string;
  departureTime: string;
}

export interface TravelDetails {
  departure: string;
  stops: TripStop[];
  travelers: 'solo' | 'couple' | 'family' | 'friends';
  interests?: string[];
  budget?: 'budget' | 'standard' | 'luxury';
  pace?: 'slow' | 'moderate' | 'fast';
  totalDurationDays: number;
}

export interface TripBox {
  id: string;
  location: string;
  travelDate: string;
  createdAt: number;
}

export interface TravelDocument {
  id: string;
  boxId: string;
  name: string;
  type: 'hotel' | 'flight' | 'visa' | 'other';
  dateAdded: number;
  fileData?: string;
  mimeType?: string;
}

export interface WishlistItem {
  id: string;
  name: string;
  status: 'wish' | 'visited';
  addedAt: number;
  emoji?: string;
  countryCode?: string;
}
