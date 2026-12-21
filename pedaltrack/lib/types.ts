export type BikeConditionName = "good" | "scuffed" | "damaged";

export type RentStatusName = "active" | "completed" | "reserved" | "cancelled";

export interface UpcomingBooking {
  rentId: number;
  rentPickup: string;
  rentReturn: string;
  status: RentStatusName;
}

export interface BikeUnit {
  bikeId: number;
  modelId: number;
  siteId: number;
  siteName: string;
  siteAddress: string;
  condition: BikeConditionName;
  hourlyRate: number;
  underRepair: boolean;
  activeRepairStart: string | null;
  rentable: boolean;
  upcomingBookings: UpcomingBooking[];
}

export interface ModelSpecs {
  frame: string;
  gears: string;
  weight: string;
  highlight: string;
}

export interface ModelCatalogItem {
  modId: number;
  name: string;
  brand: string;
  catId: number;
  category: string;
  hourlyRateMin: number;
  hourlyRateMax: number;
  availableCount: number;
  totalCount: number;
  stations: string[];
  tagline: string;
  specs: ModelSpecs;
  image: string;
  masonryHeight: number;
  bikes: BikeUnit[];
}

export interface ModelsApiResponse {
  models: ModelCatalogItem[];
  categories: Array<{ catId: number; catName: string }>;
  stations: Array<{ siteId: number; siteName: string; siteAddress: string }>;
  rateBounds: { min: number; max: number };
}

export interface StationBikeItem extends BikeUnit {
  modelName: string;
  brand: string;
  category: string;
  image: string;
}

export interface StationItem {
  siteId: number;
  name: string;
  address: string;
  image: string;
  maxCapacity: number;
  availableCount: number;
  totalCount: number;
  bikes: StationBikeItem[];
}

export interface StationsApiResponse {
  stations: StationItem[];
}

export interface ReservationPayment {
  paymentId: number;
  amount: number;
}

export interface ReservationDetail {
  rentId: number;
  status: RentStatusName;
  rentDate: string;
  rentPickup: string;
  rentReturn: string;
  hourlyRate: number;
  durationHours: number;
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  customer: {
    cusId: number;
    name: string;
    phone: string;
    address: string;
  };
  bike: {
    bikeId: number;
    modId: number;
    modelName: string;
    brand: string;
    category: string;
    condition: BikeConditionName;
    image: string;
  };
  station: {
    siteId: number;
    name: string;
    address: string;
  };
  payments: ReservationPayment[];
}

export interface CreateReservationResponse {
  rentId: number;
  status: RentStatusName;
  rentDate: string;
  rentPickup: string;
  rentReturn: string;
  durationHours: number;
  totalAmount: number;
  paidNow: boolean;
  paymentId: number | null;
  customer: {
    cusId: number;
    name: string;
    phone: string;
    address: string;
  };
  bike: {
    bikeId: number;
    modelName: string;
    brand: string;
  };
  station: {
    siteId: number;
    siteName: string;
    siteAddress: string;
  };
}
