import type { ModelSpecs } from "@/lib/types";

export interface ModelMediaEntry {
  image: string;
  masonryHeight: number;
  tagline: string;
  specs: ModelSpecs;
}

/**
 * Backend-only media and curated spec enrichment registry.
 * Maps database primary keys (mod_id / site_id) to verified Unsplash stock photos
 * and real-world bicycle metadata not stored in the relational schema.
 */

export const MODELS_BANNER_IMAGE =
  "https://images.unsplash.com/photo-1545974452-caa213f76132?auto=format&fit=crop&w=1600&q=80";

export const STATIONS_BANNER_IMAGE =
  "https://images.unsplash.com/photo-1737785138297-fa8a3e015d45?auto=format&fit=crop&w=1600&q=80";

export const MODEL_MEDIA_BY_ID: Record<number, ModelMediaEntry> = {
  1: {
    image:
      "https://images.unsplash.com/photo-1769445837366-331adaa10a7b?auto=format&fit=crop&w=900&q=80",
    masonryHeight: 370,
    tagline:
      "Versatile cross-country hardtail built for pine needles, gravel fire roads, and daily campus trails.",
    specs: {
      frame: "Alpha Silver Aluminum",
      gears: "2x8 Shimano Altus",
      weight: "13.8 kg",
      highlight: "100mm Suntour suspension",
    },
  },
  2: {
    image:
      "https://images.unsplash.com/photo-1576435728678-68d0fbf94e91?auto=format&fit=crop&w=900&q=80",
    masonryHeight: 420,
    tagline:
      "Confident trail geometry with grippy 29er tires ready for rocky climbs and forest descents.",
    specs: {
      frame: "A1 Premium Aluminum",
      gears: "1x10 MicroSHIFT Advent",
      weight: "13.2 kg",
      highlight: "Hydraulic disc brakes",
    },
  },
  3: {
    image:
      "https://images.unsplash.com/photo-1748483520230-fa72d3ae8032?auto=format&fit=crop&w=900&q=80",
    masonryHeight: 350,
    tagline:
      "Crisp hardtail balance combining nimble uphill efficiency with reliable off-road traction.",
    specs: {
      frame: "ALUXX-Grade Aluminum",
      gears: "1x10 Shimano Deore",
      weight: "12.9 kg",
      highlight: "SXC32-2 air fork lock-out",
    },
  },
  4: {
    image:
      "https://images.unsplash.com/photo-1779098673667-95dfffc20620?auto=format&fit=crop&w=900&q=80",
    masonryHeight: 430,
    tagline:
      "Smooth endurance road bike engineered for high-altitude tarmac loops and steady pacing.",
    specs: {
      frame: "100 Series Alpha Alloy",
      gears: "2x8 Shimano Claris",
      weight: "9.6 kg",
      highlight: "Carbon IsoSpeed fork",
    },
  },
  5: {
    image:
      "https://images.unsplash.com/photo-1507035895480-2b3156c31fc8?auto=format&fit=crop&w=900&q=80",
    masonryHeight: 390,
    tagline:
      "Responsive sprint geometry delivering brisk acceleration on clean asphalt climbs.",
    specs: {
      frame: "E5 Premium Aluminum",
      gears: "2x8 Shimano Claris",
      weight: "9.4 kg",
      highlight: "FACT full-carbon fork",
    },
  },
  6: {
    image:
      "https://images.unsplash.com/photo-1511994298241-608e28f14fde?auto=format&fit=crop&w=900&q=80",
    masonryHeight: 340,
    tagline:
      "All-rounder road machine offering relaxed reach for longer weekend rides and rolling hills.",
    specs: {
      frame: "ALUXX-Grade Aluminum",
      gears: "2x8 Shimano Claris",
      weight: "9.7 kg",
      highlight: "D-Fuse seatpost comfort",
    },
  },
  7: {
    image:
      "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=900&q=80",
    masonryHeight: 360,
    tagline:
      "Upright city cruiser with swept handling for relaxed errands across tree-lined avenues.",
    specs: {
      frame: "ALUXX-Grade Aluminum",
      gears: "3x7 Shimano Tourney",
      weight: "11.8 kg",
      highlight: "Puncture-resistant 38c tires",
    },
  },
  8: {
    image:
      "https://images.unsplash.com/photo-1532298229144-0ec0c57515c7?auto=format&fit=crop&w=900&q=80",
    masonryHeight: 400,
    tagline:
      "Agile flat-bar commuter pairing road-inspired speed with comfortable everyday visibility.",
    specs: {
      frame: "Alpha Gold Aluminum",
      gears: "3x7 Shimano Altus",
      weight: "11.5 kg",
      highlight: "Rack & fender mounts",
    },
  },
  9: {
    image:
      "https://images.unsplash.com/photo-1760802192147-f12cad68337a?auto=format&fit=crop&w=900&q=80",
    masonryHeight: 350,
    tagline:
      "Lightweight urban fitness bike tailored for smooth pavement commutes and park loops.",
    specs: {
      frame: "A1 Premium Aluminum",
      gears: "3x7 Shimano Tourney",
      weight: "11.2 kg",
      highlight: "Body Geometry grips & saddle",
    },
  },
  10: {
    image:
      "https://images.unsplash.com/photo-1571068316344-75bc76f77890?auto=format&fit=crop&w=900&q=80",
    masonryHeight: 440,
    tagline:
      "Whisper-quiet pedal-assist e-bike built to flatten steep gradients with generous range.",
    specs: {
      frame: "Integrated EnergyPak Alloy",
      gears: "9-Speed Shimano Alivio",
      weight: "21.4 kg",
      highlight: "Up to 90 km assisted range",
    },
  },
  11: {
    image:
      "https://images.unsplash.com/photo-1545974452-caa213f76132?auto=format&fit=crop&w=900&q=80",
    masonryHeight: 380,
    tagline:
      "Electric trail power paired with Bosch torque delivery for effortless ridge climbs.",
    specs: {
      frame: "Alpha Platinum Alloy",
      gears: "1x10 Shimano Deore",
      weight: "23.1 kg",
      highlight: "Bosch Performance CX drive",
    },
  },
  12: {
    image:
      "https://images.unsplash.com/photo-1578949678951-d4d4d390f582?auto=format&fit=crop&w=900&q=80",
    masonryHeight: 410,
    tagline:
      "Dual-surface hybrid crossing effortlessly between paved boulevards and packed park trails.",
    specs: {
      frame: "ALUXX-Grade Aluminum",
      gears: "3x7 Shimano Tourney",
      weight: "13.0 kg",
      highlight: "Lockout suspension fork",
    },
  },
  13: {
    image:
      "https://images.unsplash.com/photo-1578949678951-d4d4d390f582?auto=format&fit=crop&w=900&q=80",
    masonryHeight: 390,
    tagline:
      "Flared drop-bar gravel explorer built for limestone tracks, cedar paths, and mixed tarmac.",
    specs: {
      frame: "SmartForm C2 Alloy",
      gears: "1x10 MicroSHIFT Advent X",
      weight: "10.6 kg",
      highlight: "37mm gravel tire clearance",
    },
  },
  14: {
    image:
      "https://images.unsplash.com/photo-1794564288631-c4e7499c213e?auto=format&fit=crop&w=900&q=80",
    masonryHeight: 345,
    tagline:
      "Playful 20-inch freestyle BMX engineered with tough hi-ten steel for park sessions.",
    specs: {
      frame: "Hi-Ten Freestyle Steel",
      gears: "Single Speed 25x9T",
      weight: "11.9 kg",
      highlight: "360° cable detangler rotor",
    },
  },
  15: {
    image:
      "https://images.unsplash.com/photo-1792746565426-cc49fb5927ac?auto=format&fit=crop&w=900&q=80",
    masonryHeight: 405,
    tagline:
      "Comfortable long-distance touring rig tuned for scenic lakes, rolling roads, and endurance.",
    specs: {
      frame: "6061 Raised-Geometry Alloy",
      gears: "1x9 B'Twin Trigger",
      weight: "13.6 kg",
      highlight: "63mm travel comfort fork",
    },
  },
};

const CATEGORY_FALLBACK_MEDIA: Record<string, ModelMediaEntry> = {
  Mountain: MODEL_MEDIA_BY_ID[1],
  Road: MODEL_MEDIA_BY_ID[4],
  City: MODEL_MEDIA_BY_ID[7],
  Electric: MODEL_MEDIA_BY_ID[10],
  Hybrid: MODEL_MEDIA_BY_ID[12],
  Gravel: MODEL_MEDIA_BY_ID[13],
  BMX: MODEL_MEDIA_BY_ID[14],
  Touring: MODEL_MEDIA_BY_ID[15],
  Folding: MODEL_MEDIA_BY_ID[8],
  Kids: MODEL_MEDIA_BY_ID[14],
};

export function getModelMedia(modId: number, categoryName: string): ModelMediaEntry {
  return (
    MODEL_MEDIA_BY_ID[modId] ??
    CATEGORY_FALLBACK_MEDIA[categoryName] ??
    MODEL_MEDIA_BY_ID[1]
  );
}

/**
 * Station photography: Swiss/Alpine pitched-roof buildings, wooden chalets,
 * and lush green village settings (avoiding winter/snow scenes).
 */
export const STATION_MEDIA_BY_ID: Record<number, string> = {
  1: "https://images.unsplash.com/photo-1594069758873-e79e9075eb7d?auto=format&fit=crop&w=1000&q=80",
  2: "https://images.unsplash.com/photo-1777669164287-491d5815f83d?auto=format&fit=crop&w=1000&q=80",
  3: "https://images.unsplash.com/photo-1757512601283-e67e769a1f6e?auto=format&fit=crop&w=1000&q=80",
  4: "https://images.unsplash.com/photo-1796736451112-507e45cbc5b1?auto=format&fit=crop&w=1000&q=80",
  5: "https://images.unsplash.com/photo-1792159397692-1301fbeae0a8?auto=format&fit=crop&w=1000&q=80",
  6: "https://images.unsplash.com/photo-1792159361447-aa245460cd9a?auto=format&fit=crop&w=1000&q=80",
  7: "https://images.unsplash.com/photo-1788446608633-32c872741232?auto=format&fit=crop&w=1000&q=80",
  8: "https://images.unsplash.com/photo-1788042396096-d974a0e051d5?auto=format&fit=crop&w=1000&q=80",
  9: "https://images.unsplash.com/photo-1787948258473-0d6ab9a58360?auto=format&fit=crop&w=1000&q=80",
  10: "https://images.unsplash.com/photo-1563917144944-b54f05aa4045?auto=format&fit=crop&w=1000&q=80",
};

const DEFAULT_STATION_IMAGE =
  "https://images.unsplash.com/photo-1594069758873-e79e9075eb7d?auto=format&fit=crop&w=1000&q=80";

export function getStationImage(siteId: number): string {
  return STATION_MEDIA_BY_ID[siteId] ?? DEFAULT_STATION_IMAGE;
}

/**
 * Curated diverse picks for the Navbar Bento Dropdown (4 distinct categories)
 * and Landing Masonry Gallery (8 distinct categories).
 */
export const FEATURED_NAV_MODEL_IDS = [1, 4, 10, 13];
export const GALLERY_MODEL_IDS = [1, 4, 7, 10, 12, 13, 14, 15];
