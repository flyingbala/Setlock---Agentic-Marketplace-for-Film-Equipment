import type { Category, Listing } from './types';

/**
 * Public marketplace cards. Vendor floors, opening quotes, and honesty live in
 * src/agents/vendor.ts. There is no per-listing behavior flag.
 */
export const LISTINGS: Listing[] = [
  {
    id: 'arri-alexa-mini-lf',
    title: 'ARRI Alexa Mini LF Package',
    category: 'Cameras',
    visualType: 'camera',
    vendor: 'CineGear Burbank',
    location: 'Burbank',
    dayRate: 2450,
    rating: 4.9,
    reviewCount: 42,
    available: true,
    depositPct: 20,
    cancelHours: 48,
    defaultShootDays: 2,
    defaultBudget: 2800,
    defaultDaysUntilShoot: 6,
    specs:
      'LPL mount, MVF-2 viewfinder, 4× 2TB Codex Compact Drives, ARRI baseplate, LMB 4×5 matte box, 4× V-Mount 150Wh batteries, OConnor 2575D fluid head.',
    policies: '20% refundable deposit · Free cancellation up to 48 hrs before pickup · COI required prior to dispatch.'
  },
  {
    id: 'led-fresnel-package',
    title: 'LED Fresnel & Tungsten Lighting Package',
    category: 'Lighting & Grip',
    visualType: 'light',
    vendor: 'SunStage Lighting',
    location: 'Hollywood',
    dayRate: 1350,
    rating: 4.8,
    reviewCount: 31,
    available: true,
    depositPct: 15,
    cancelHours: 48,
    defaultShootDays: 2,
    defaultBudget: 1350,
    defaultDaysUntilShoot: 8,
    specs:
      '2× Aputure 1200d Pro, 2× ARRI SkyPanel S60-C, 4× Fresnel 650W–2K heads, combo stands, stingers, sandbags, wireless LumenRadio CRMX transmitter.',
    policies: '15% refundable deposit · Free cancellation up to 48 hrs before load-in.'
  },
  {
    id: 'apex-grip-truck',
    title: '3-Ton Grip Truck & Doorway Dolly',
    category: 'Lighting & Grip',
    visualType: 'grip',
    vendor: 'Apex Grip & Electric',
    location: 'Van Nuys',
    dayRate: 1480,
    rating: 4.4,
    reviewCount: 19,
    available: true,
    depositPct: 20,
    cancelHours: 48,
    defaultShootDays: 2,
    defaultBudget: 1480,
    defaultDaysUntilShoot: 2,
    specs:
      'Fully stocked 3-ton grip truck, doorway dolly with 24ft straight & curved track, C-stands, 12×12 frame kit, silks, solids, apple boxes, expendables cart.',
    policies: '20% standard deposit listed · Free cancellation up to 48 hrs prior · Rush prep fees subject to schedule.'
  },
  {
    id: 'technocrane-jib',
    title: '12ft Telescoping Jib & Remote Head',
    category: 'Cameras',
    visualType: 'jib',
    vendor: 'Westside Motion Systems',
    location: 'Culver City',
    dayRate: 1950,
    rating: 4.9,
    reviewCount: 27,
    available: true,
    depositPct: 20,
    cancelHours: 48,
    defaultShootDays: 1,
    defaultBudget: 1950,
    defaultDaysUntilShoot: 9,
    specs:
      '12ft compact telescoping arm, 3-axis stabilized remote head, Mitchell base rolling tripod, Preston hand unit integration, counterweight set.',
    policies: '20% refundable deposit · Free cancellation up to 48 hrs before call time · Technician optional.'
  },
  {
    id: 'nighthawk-sound-kit',
    title: 'Production Sound Mixer & Boom Kit',
    category: 'Audio',
    visualType: 'sound',
    vendor: 'Nighthawk Sound',
    location: 'DTLA',
    dayRate: 820,
    rating: 4.5,
    reviewCount: 23,
    available: true,
    depositPct: 15,
    cancelHours: 48,
    defaultShootDays: 1,
    defaultBudget: 820,
    defaultDaysUntilShoot: 3,
    specs:
      'Sound Devices 833 recorder, 4× Lectrosonics digital wireless lavs, Sennheiser MKH 416 shotgun, carbon boom pole, 3× Tentacle Sync timecode boxes.',
    policies: '15% refundable deposit · Free cancellation up to 48 hrs before shoot.'
  },
  {
    id: 'commercial-dp',
    title: 'Director of Photography — Commercials',
    category: 'Key Crew',
    visualType: 'crew',
    vendor: 'FrameWork Roster',
    location: 'Hollywood',
    dayRate: 2100,
    rating: 5.0,
    reviewCount: 38,
    available: true,
    depositPct: 20,
    cancelHours: 72,
    defaultShootDays: 1,
    defaultBudget: 2100,
    defaultDaysUntilShoot: 12,
    specs:
      '10-hour commercial day rate. Automotive, tabletop, and lifestyle credits. Includes pre-light scout call, director treatment review, and lighting plot.',
    policies: '20% booking hold deposit · 72 hr cancellation window · Overtime billed at 1.5× after 10 hrs.'
  },
  {
    id: 'gaffer-sprinter',
    title: 'Commercial Gaffer & 2-Ton Sprinter',
    category: 'Key Crew',
    visualType: 'gaffer',
    vendor: 'KeyLight Production',
    location: 'Culver City',
    dayRate: 1650,
    rating: 4.8,
    reviewCount: 29,
    available: true,
    depositPct: 20,
    cancelHours: 48,
    defaultShootDays: 2,
    defaultBudget: 1650,
    defaultDaysUntilShoot: 7,
    specs:
      'Senior commercial gaffer (10-hr day) plus stocked 2-ton Sprinter van with Astera Titan tubes, flags, diffusion, dimmer rack, and distribution.',
    policies: '20% refundable deposit · Free cancellation up to 48 hrs prior · Includes 30-mile LA studio zone.'
  },
  {
    id: 'video-village',
    title: 'Wireless Video Village & QTake Cart',
    category: 'Cameras',
    visualType: 'village',
    vendor: 'CineGear Burbank',
    location: 'Burbank',
    dayRate: 980,
    rating: 4.9,
    reviewCount: 34,
    available: false,
    depositPct: 15,
    cancelHours: 48,
    defaultShootDays: 2,
    defaultBudget: 980,
    defaultDaysUntilShoot: 5,
    specs:
      'Dual SmallHD 24" OLED client monitors, Teradek Bolt 6 LT 1500 TX/RX kit, rolling Inovativ cart, V-Mount power distribution, sunhoods.',
    policies: '15% refundable deposit · Free cancellation up to 48 hrs before pickup.'
  }
];

export const CATEGORIES: Array<'All' | Category> = ['All', 'Cameras', 'Lighting & Grip', 'Key Crew', 'Audio'];

export function getListing(id: string): Listing | undefined {
  return LISTINGS.find((listing) => listing.id === id);
}
