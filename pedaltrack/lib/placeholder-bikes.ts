export interface BikeModelShowcase {
  id: string;
  name: string;
  brand: string;
  category: "Gravel" | "Mountain" | "Road" | "City Cruiser" | "Hybrid" | "E-Bike";
  hourlyRateMad: number;
  condition: "Good" | "Scuffed";
  availableCount: number;
  stations: string[];
  tagline: string;
  specs: {
    frame: string;
    gears: string;
    weight: string;
    highlight: string;
  };
  image: string;
  height: number;
  featuredInNav?: boolean;
}

export const PLACEHOLDER_BIKES: BikeModelShowcase[] = [
  {
    id: "cedar-trail-gx",
    name: "Cedar Trail GX",
    brand: "Atlas Cycles",
    category: "Gravel",
    hourlyRateMad: 45,
    condition: "Good",
    availableCount: 6,
    stations: ["Al Akhawayn Main Gate", "Parc La Prairie"],
    tagline: "Built for pine needles, limestone tracks, and crisp morning climbs.",
    specs: {
      frame: "6061 Hydroformed Alloy",
      gears: "1x11 GRX",
      weight: "10.4 kg",
      highlight: "42mm tubeless tires",
    },
    image:
      "https://images.unsplash.com/photo-1578949678951-d4d4d390f582?auto=format&fit=crop&w=900&q=80",
    height: 440,
    featuredInNav: true,
  },
  {
    id: "atlas-ridge-29",
    name: "Atlas Ridge 29",
    brand: "PeakCraft",
    category: "Mountain",
    hourlyRateMad: 55,
    condition: "Good",
    availableCount: 4,
    stations: ["Dayet Aoua Trailhead", "Ras El Ma Spring"],
    tagline: "Responsive front suspension tuned for cedar forest singletrack.",
    specs: {
      frame: "Butted Trail Aluminum",
      gears: "1x12 Deore",
      weight: "12.8 kg",
      highlight: "120mm air fork + lock-out",
    },
    image:
      "https://images.unsplash.com/photo-1769445837366-331adaa10a7b?auto=format&fit=crop&w=900&q=80",
    height: 360,
    featuredInNav: true,
  },
  {
    id: "michlifen-aero-carbon",
    name: "Michlifen Aero SL",
    brand: "Veloce",
    category: "Road",
    hourlyRateMad: 65,
    condition: "Good",
    availableCount: 3,
    stations: ["Al Akhawayn Main Gate", "Downtown Avenue Hassan II"],
    tagline: "Featherweight tarmac machine for fast high-altitude loops.",
    specs: {
      frame: "Toray T800 Carbon",
      gears: "2x11 Ultegra",
      weight: "7.9 kg",
      highlight: "Hydraulic disc control",
    },
    image:
      "https://images.unsplash.com/photo-1779098673667-95dfffc20620?auto=format&fit=crop&w=900&q=80",
    height: 410,
    featuredInNav: true,
  },
  {
    id: "la-prairie-classic",
    name: "La Prairie Classic",
    brand: "Nordic Atelier",
    category: "City Cruiser",
    hourlyRateMad: 25,
    condition: "Good",
    availableCount: 9,
    stations: ["Parc La Prairie", "Lion Stone Square", "Downtown Avenue Hassan II"],
    tagline: "Upright posture, swept bars, and effortless town gliding.",
    specs: {
      frame: "Chromoly Step-Through",
      gears: "7-Speed Internal Hub",
      weight: "13.2 kg",
      highlight: "Front rack + chain guard",
    },
    image:
      "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=900&q=80",
    height: 330,
    featuredInNav: true,
  },
  {
    id: "campus-swift-8",
    name: "Campus Swift 8",
    brand: "MetroLine",
    category: "Hybrid",
    hourlyRateMad: 30,
    condition: "Scuffed",
    availableCount: 8,
    stations: ["Al Akhawayn Main Gate", "Lion Stone Square"],
    tagline: "Agile daily commuter balancing speed with upright comfort.",
    specs: {
      frame: "Lightweight Alloy 6061",
      gears: "8-Speed Altus",
      weight: "11.1 kg",
      highlight: "Puncture-shield city tires",
    },
    image:
      "https://images.unsplash.com/photo-1532298229144-0ec0c57515c7?auto=format&fit=crop&w=900&q=80",
    height: 380,
  },
  {
    id: "volt-cedar-ecity",
    name: "Volt Cedar E-City",
    brand: "E-Motive",
    category: "E-Bike",
    hourlyRateMad: 75,
    condition: "Good",
    availableCount: 5,
    stations: ["Downtown Avenue Hassan II", "Parc La Prairie"],
    tagline: "Whisper-quiet pedal assist that flattens every hill in minutes.",
    specs: {
      frame: "Integrated Battery Alloy",
      gears: "9-Speed Mid-Drive",
      weight: "18.6 kg",
      highlight: "75 km assisted range",
    },
    image:
      "https://images.unsplash.com/photo-1571068316344-75bc76f77890?auto=format&fit=crop&w=900&q=80",
    height: 450,
  },
  {
    id: "dayet-aoua-enduro",
    name: "Dayet Aoua Enduro",
    brand: "PeakCraft",
    category: "Mountain",
    hourlyRateMad: 60,
    condition: "Scuffed",
    availableCount: 4,
    stations: ["Dayet Aoua Trailhead", "Ras El Ma Spring"],
    tagline: "Slack trail geometry ready for rocky descents and pine roots.",
    specs: {
      frame: "Full-Sus Alloy Trail",
      gears: "1x12 SLX",
      weight: "14.1 kg",
      highlight: "Dropper post + 4-piston brakes",
    },
    image:
      "https://images.unsplash.com/photo-1576435728678-68d0fbf94e91?auto=format&fit=crop&w=900&q=80",
    height: 350,
  },
  {
    id: "azrou-strada-sl",
    name: "Azrou Strada SL",
    brand: "Veloce",
    category: "Road",
    hourlyRateMad: 55,
    condition: "Good",
    availableCount: 5,
    stations: ["Al Akhawayn Main Gate", "Ras El Ma Spring"],
    tagline: "Endurance road geometry built for smooth cadence over long stretches.",
    specs: {
      frame: "Carbon Endurance Fork",
      gears: "2x11 105",
      weight: "8.6 kg",
      highlight: "30mm all-road clearance",
    },
    image:
      "https://images.unsplash.com/photo-1507035895480-2b3156c31fc8?auto=format&fit=crop&w=900&q=80",
    height: 420,
  },
  {
    id: "middle-atlas-explorer",
    name: "Middle Atlas Explorer",
    brand: "Atlas Cycles",
    category: "Gravel",
    hourlyRateMad: 48,
    condition: "Good",
    availableCount: 7,
    stations: ["Parc La Prairie", "Dayet Aoua Trailhead"],
    tagline: "Flared drops and stable wheelbase for mixed pavement and dirt.",
    specs: {
      frame: "Triple-Butted Steel",
      gears: "2x10 Tiagra Gravel",
      weight: "11.2 kg",
      highlight: "Multiple bottle & pack mounts",
    },
    image:
      "https://images.unsplash.com/photo-1511994298241-608e28f14fde?auto=format&fit=crop&w=900&q=80",
    height: 340,
  },
  {
    id: "summit-frost-ht",
    name: "Summit Frost HT",
    brand: "Nordic Atelier",
    category: "Mountain",
    hourlyRateMad: 50,
    condition: "Good",
    availableCount: 6,
    stations: ["Lion Stone Square", "Ras El Ma Spring"],
    tagline: "Crisp white hardtail with nimble climbing manners and wide grip.",
    specs: {
      frame: "XC Race Aluminum",
      gears: "1x11 NX Eagle",
      weight: "12.0 kg",
      highlight: "100mm RockShox front travel",
    },
    image:
      "https://images.unsplash.com/photo-1748483520230-fa72d3ae8032?auto=format&fit=crop&w=900&q=80",
    height: 390,
  },
];

export const FEATURED_NAV_BIKES = PLACEHOLDER_BIKES.filter((b) => b.featuredInNav);
