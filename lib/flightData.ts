import { Country, Flight, FlightDeal } from './types';

export const COUNTRIES: Country[] = [
  {
    name: 'USA', flag: '🇺🇸',
    airports: [
      { city: 'New York', name: 'John F. Kennedy International', code: 'JFK' },
      { city: 'Los Angeles', name: 'Los Angeles International', code: 'LAX' },
      { city: 'Chicago', name: "O'Hare International", code: 'ORD' },
    ],
  },
  {
    name: 'UK', flag: '🇬🇧',
    airports: [
      { city: 'London', name: 'Heathrow Airport', code: 'LHR' },
      { city: 'London', name: 'Gatwick Airport', code: 'LGW' },
    ],
  },
  {
    name: 'France', flag: '🇫🇷',
    airports: [
      { city: 'Paris', name: 'Charles de Gaulle Airport', code: 'CDG' },
      { city: 'Paris', name: 'Orly Airport', code: 'ORY' },
    ],
  },
  {
    name: 'Germany', flag: '🇩🇪',
    airports: [
      { city: 'Frankfurt', name: 'Frankfurt Airport', code: 'FRA' },
      { city: 'Munich', name: 'Munich Airport', code: 'MUC' },
    ],
  },
  {
    name: 'Japan', flag: '🇯🇵',
    airports: [
      { city: 'Tokyo', name: 'Narita International', code: 'NRT' },
      { city: 'Tokyo', name: 'Haneda Airport', code: 'HND' },
    ],
  },
  {
    name: 'Turkey', flag: '🇹🇷',
    airports: [
      { city: 'Istanbul', name: 'Istanbul Airport', code: 'IST' },
      { city: 'Ankara', name: 'Esenboğa Airport', code: 'ESB' },
    ],
  },
  {
    name: 'Canada', flag: '🇨🇦',
    airports: [
      { city: 'Toronto', name: 'Pearson International', code: 'YYZ' },
      { city: 'Vancouver', name: 'Vancouver International', code: 'YVR' },
    ],
  },
  {
    name: 'Australia', flag: '🇦🇺',
    airports: [
      { city: 'Sydney', name: 'Kingsford Smith Airport', code: 'SYD' },
      { city: 'Melbourne', name: 'Melbourne Airport', code: 'MEL' },
    ],
  },
  {
    name: 'UAE', flag: '🇦🇪',
    airports: [
      { city: 'Dubai', name: 'Dubai International', code: 'DXB' },
      { city: 'Abu Dhabi', name: 'Abu Dhabi International', code: 'AUH' },
    ],
  },
  {
    name: 'Singapore', flag: '🇸🇬',
    airports: [
      { city: 'Singapore', name: 'Changi Airport', code: 'SIN' },
    ],
  },
];

export const AIRLINES = [
  { name: 'Emirates', color: '#C9A84C' },
  { name: 'Qatar Airways', color: '#8B1A1A' },
  { name: 'Turkish Airlines', color: '#E30A17' },
  { name: 'Lufthansa', color: '#05164D' },
  { name: 'British Airways', color: '#075AAA' },
  { name: 'Air France', color: '#002157' },
  { name: 'Singapore Airlines', color: '#0070C0' },
  { name: 'Japan Airlines', color: '#E8112D' },
  { name: 'Delta Airlines', color: '#003366' },
  { name: 'United Airlines', color: '#0033A0' },
];

function randomBetween(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function formatTime(hour: number, minute: number) {
  return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
}

export function generateFlightResults(
  fromCode: string, toCode: string,
  fromAirport: string, toAirport: string,
  fromCity: string, toCity: string,
  count = 8
): Flight[] {
  const flights: Flight[] = [];
  const usedAirlines = new Set<string>();

  for (let i = 0; i < count; i++) {
    let airline = AIRLINES[randomBetween(0, AIRLINES.length - 1)];
    let attempts = 0;
    while (usedAirlines.has(airline.name) && attempts < 20) {
      airline = AIRLINES[randomBetween(0, AIRLINES.length - 1)];
      attempts++;
    }
    usedAirlines.add(airline.name);

    const depHour = randomBetween(5, 22);
    const depMin = [0, 15, 30, 45][randomBetween(0, 3)];
    const durationHours = randomBetween(2, 14);
    const durationMins = [0, 15, 30, 45][randomBetween(0, 3)];
    const arrHour = (depHour + durationHours) % 24;
    const stops = randomBetween(0, 2);
    const price = randomBetween(150, 1800);

    flights.push({
      id: `${fromCode}-${toCode}-${i}-${Date.now() + i}`,
      airline: airline.name,
      airlineColor: airline.color,
      fromCode, toCode, fromAirport, toAirport, fromCity, toCity,
      departureTime: formatTime(depHour, depMin),
      arrivalTime: formatTime(arrHour, (depMin + durationMins) % 60),
      duration: `${durationHours}h${durationMins > 0 ? ` ${durationMins}m` : ''}`,
      stops,
      price,
      stopDetails: [],
    });
  }

  return flights.sort((a, b) => a.price - b.price);
}

export function generateDeals(): FlightDeal[] {
  const routes = [
    { from: 'New York',   to: 'Dubai',     fromCode: 'JFK', toCode: 'DXB', tag: 'Flash Sale',    dur: '13h 45m', date: 'May 12', ratio: 0.55, featured: true  },
    { from: 'London',     to: 'Tokyo',     fromCode: 'LHR', toCode: 'NRT', tag: 'Weekend Deal',  dur: '11h 30m', date: 'May 17', ratio: 0.62 },
    { from: 'Paris',      to: 'Singapore', fromCode: 'CDG', toCode: 'SIN', tag: 'Early Bird',    dur: '12h 55m', date: 'May 20', ratio: 0.60 },
    { from: 'Frankfurt',  to: 'Istanbul',  fromCode: 'FRA', toCode: 'IST', tag: 'Last Minute',   dur: '3h 10m',  date: 'Apr 25', ratio: 0.58 },
    { from: 'Los Angeles',to: 'Sydney',    fromCode: 'LAX', toCode: 'SYD', tag: 'Limited Seats', dur: '15h 20m', date: 'May 3',  ratio: 0.63 },
    { from: 'Dubai',      to: 'Barcelona', fromCode: 'DXB', toCode: 'BCN', tag: 'Flash Sale',    dur: '7h 15m',  date: 'May 8',  ratio: 0.57 },
  ];

  return routes.map((route, i) => {
    const airline = AIRLINES[i % AIRLINES.length];
    const original = 380 + i * 110;
    return {
      id: `deal-${i}`,
      fromCity: route.from,      toCity: route.to,
      fromCode: route.fromCode,  toCode: route.toCode,
      originalPrice: original,
      discountedPrice: Math.floor(original * route.ratio),
      airline: airline.name,
      airlineColor: airline.color,
      expiresAt: Date.now() + (i === 0 ? 2 : 6 + i * 4) * 60 * 60 * 1000,
      dealTag: route.tag,
      departureDate: route.date,
      duration: route.dur,
      featured: route.featured,
    };
  });
}
