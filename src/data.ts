import { DBChannel, DBMediaItem } from './firebase';

export const DEMO_CHANNELS: DBChannel[] = [
  {
    id: "demo-cosmic",
    name: "Cosmic Horizon",
    description: "Venturing into deep space, nebula photography, and atmospheric ambient journeys.",
    subscriberCount: 1420000,
    videoCount: 2,
    imageCount: 1,
    syncedAt: new Date().toISOString()
  },
  {
    id: "demo-wild",
    name: "Wild Horizon Trails",
    description: "Candid cinematography exploring the most pristine wilderness zones on Earth.",
    subscriberCount: 84000,
    videoCount: 1,
    imageCount: 2,
    syncedAt: new Date().toISOString()
  }
];

export const DEMO_MEDIA: DBMediaItem[] = [
  {
    id: "demo-vid-1",
    title: "Cinematic Journey Through Stellar Nebula Core",
    mimeType: "video/mp4",
    type: "video",
    isShort: false,
    size: 15400000,
    parentFolderId: "demo-cosmic",
    parentFolderName: "Cosmic Horizon",
    thumbnailUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=800",
    views: 842500,
    likes: 45200,
    syncedAt: new Date().toISOString(),
    createdAt: new Date(Date.now() - 3600000 * 24 * 3).toISOString(), // 3 days ago
    description: "An immersive, atmospheric deep space visual voyage sweeping through the glowing, hyper-detailed cosmic dense nebulae gases."
  },
  {
    id: "demo-vid-2",
    title: "A Glimpse of the Giants - Elephant Ecosystem Sanctuary",
    mimeType: "video/mp4",
    type: "video",
    isShort: false,
    size: 28430000,
    parentFolderId: "demo-wild",
    parentFolderName: "Wild Horizon Trails",
    thumbnailUrl: "https://images.unsplash.com/photo-1546182990-dffeafbe841d?q=80&w=800",
    views: 125430,
    likes: 9240,
    syncedAt: new Date().toISOString(),
    createdAt: new Date(Date.now() - 3600000 * 24 * 7).toISOString(), // 7 days ago
    description: "Witnessing magnificent wild elephants in their ancestral mud bathing waterpools and lush grasslands inside protected sanctuaries."
  },
  {
    id: "demo-short-1",
    title: "Entering Kepler-186f Orbit Atmosphere! #Shorts",
    mimeType: "video/mp4",
    type: "video",
    isShort: true,
    size: 4200000,
    parentFolderId: "demo-cosmic",
    parentFolderName: "Cosmic Horizon",
    thumbnailUrl: "https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?q=80&w=800",
    views: 4509100,
    likes: 312000,
    syncedAt: new Date().toISOString(),
    createdAt: new Date(Date.now() - 3600000 * 24 * 1).toISOString(), // 1 day ago
    description: "Approaching the outer planetary clouds of the candidate habitable super-earth Kepler-186f!"
  },
  {
    id: "demo-short-2",
    title: "Spotted! Cheetah sprints at sunset #Shorts",
    mimeType: "video/mp4",
    type: "video",
    isShort: true,
    size: 3800000,
    parentFolderId: "demo-wild",
    parentFolderName: "Wild Horizon Trails",
    thumbnailUrl: "https://images.unsplash.com/photo-1517849845537-4d257902454a?q=80&w=800",
    views: 2314050,
    likes: 184510,
    syncedAt: new Date().toISOString(),
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString(), // 12 hours ago
    description: "An unbelievable close-up view of the ultimate speed hunter executing raw high-speed strides during warm golden twilight hour."
  },
  {
    id: "demo-img-1",
    title: "High Altitude Peak Sunset - Golden Crest Obsidian Ridges",
    mimeType: "image/jpeg",
    type: "image",
    isShort: false,
    size: 2100000,
    parentFolderId: "demo-wild",
    parentFolderName: "Wild Horizon Trails",
    thumbnailUrl: "https://images.unsplash.com/photo-1509316975850-ff9c5edd0cd9?q=80&w=1200",
    views: 45100,
    likes: 3910,
    syncedAt: new Date().toISOString(),
    createdAt: new Date(Date.now() - 3600000 * 24 * 5).toISOString(), // 5 days ago
    description: "A breath-taking fine art nature landscape photograph detailing glowing sky colors setting over high, snow-flecked volcanic ridges."
  },
  {
    id: "demo-img-2",
    title: "Deep Ground Moss Canopy - Ancient Forest Floor photography",
    mimeType: "image/jpeg",
    type: "image",
    isShort: false,
    size: 3800000,
    parentFolderId: "demo-wild",
    parentFolderName: "Wild Horizon Trails",
    thumbnailUrl: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=1200",
    views: 12500,
    likes: 830,
    syncedAt: new Date().toISOString(),
    createdAt: new Date(Date.now() - 3600000 * 24 * 10).toISOString(), // 10 days ago
    description: "Vibrant emerald macro capturing wild spore formations, wet ferns, and lichen colonies in deep, undisturbed forest sanctuaries."
  }
];

// Helper to get play URL or embed
export const getMediaPlayUrl = (item: DBMediaItem): string => {
  if (item.id.startsWith('demo-vid-1')) {
    return "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";
  }
  if (item.id.startsWith('demo-vid-2')) {
    return "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4";
  }
  if (item.id.startsWith('demo-short-1')) {
    return "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4";
  }
  if (item.id.startsWith('demo-short-2')) {
    return "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";
  }
  // Drive stream preview if is normal video
  return `https://drive.google.com/file/d/${item.id}/preview`;
};
