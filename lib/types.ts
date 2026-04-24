export interface StopInfo {
  airportCode: string;
  airportName: string;
  city: string;
  layoverDuration: string;
  arrivalTime: string;
  departureTime: string;
}

export interface Flight {
  id: string;
  airline: string;
  airlineColor: string;
  fromCode: string;
  toCode: string;
  fromAirport: string;
  toAirport: string;
  fromCity: string;
  toCity: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  stops: number;
  price: number;
  stopDetails: StopInfo[];
}

export interface BookedFlight {
  bookingId: string;
  flight: Flight;
  passengerName: string;
  bookingDate: string;
  selectedSeat?: string;
}

export interface UserProfile {
  email: string;
  name: string;
  phone?: string;
  passportNumber?: string;
  walletBalance: number;
  points: number;
  lastAirline?: string;
}

export interface FlightDeal {
  id: string;
  fromCity: string;
  toCity: string;
  fromCode: string;
  toCode: string;
  originalPrice: number;
  discountedPrice: number;
  airline: string;
  airlineColor: string;
  expiresAt: number;
  dealTag: string;
  departureDate: string;
  duration: string;
  featured?: boolean;
}

export interface Airport {
  city: string;
  name: string;
  code: string;
}

export interface Country {
  name: string;
  flag: string;
  airports: Airport[];
}
