// Background Configuration
// To add custom backgrounds:
// 1. Place your background images/videos in the /public/backgrounds folder
// 2. Add them to the array below with the filename
// 3. Supported formats: jpg, png, webp, mp4, webm

export const CUSTOM_BACKGROUNDS = [
  // EXAMPLE - Uncomment and update with your actual filenames:
  // {
  //   id: 'custom-1',
  //   name: 'My Custom Background',
  //   type: 'image', // 'image' or 'video'
  //   url: '/backgrounds/your-image-name.jpg',
  //   thumbnail: '/backgrounds/your-image-name.jpg'
  // },
  // {
  //   id: 'custom-video-1',
  //   name: 'My Video Background',
  //   type: 'video',
  //   url: '/backgrounds/your-video-name.mp4',
  //   thumbnail: '/backgrounds/your-video-name.jpg' // Optional - for video thumbnail
  // },
];

// Default backgrounds (can be disabled if not needed)
export const DEFAULT_BACKGROUNDS = [
  {
    id: 'studio',
    name: 'Professional Studio',
    type: 'image',
    url: 'https://images.unsplash.com/photo-1557683316-973673baf926?w=1920&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1557683316-973673baf926?w=400&q=80'
  },
  {
    id: 'city',
    name: 'City Skyline',
    type: 'image',
    url: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=1920&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=400&q=80'
  },
  {
    id: 'beach',
    name: 'Tropical Beach',
    type: 'image',
    url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1920&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=80'
  },
  {
    id: 'mountains',
    name: 'Mountain Vista',
    type: 'image',
    url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&q=80'
  },
  {
    id: 'office',
    name: 'Modern Office',
    type: 'image',
    url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1920&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=400&q=80'
  },
  {
    id: 'space',
    name: 'Outer Space',
    type: 'image',
    url: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=1920&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=400&q=80'
  },
  {
    id: 'forest',
    name: 'Forest Path',
    type: 'image',
    url: 'https://images.unsplash.com/photo-1511497584788-876760111969?w=1920&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1511497584788-876760111969?w=400&q=80'
  },
  {
    id: 'abstract',
    name: 'Abstract Art',
    type: 'image',
    url: 'https://images.unsplash.com/photo-1557672172-298e090bd0f1?w=1920&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1557672172-298e090bd0f1?w=400&q=80'
  }
];

// Set to true to use only custom backgrounds, false to include default backgrounds
export const USE_ONLY_CUSTOM_BACKGROUNDS = false;

// Get all backgrounds
export const getBackgrounds = () => {
  const backgrounds = [
    {
      id: 'none',
      name: 'No Background',
      url: null,
      thumbnail: null,
      icon: '🚫'
    }
  ];

  if (USE_ONLY_CUSTOM_BACKGROUNDS) {
    return [...backgrounds, ...CUSTOM_BACKGROUNDS];
  }

  return [...backgrounds, ...CUSTOM_BACKGROUNDS, ...DEFAULT_BACKGROUNDS];
};