export const SITE_CONFIG = {
  brandName: 'OMJI Construction',
  legalName: 'OMJI INFRA LLP',
  tagline: 'Nothing Hidden. Everything Shared.',
  siteUrl: (import.meta.env.PUBLIC_SITE_URL || 'https://www.omjiconstruction.in').replace(/\/+$/, ''),
  phone: '+91-99293-98279',
  phoneDisplay: '+91 99293 98279',
  whatsappNumber: '919929398279',
  whatsappUrl: 'https://wa.me/919929398279',
  email: 'contact@omjiconstruction.com',
  address: {
    streetAddress: 'Vaid ji ka chouraha, 282, Pratap Nagar Vistar, Vishwakarma Industrial Area, Murlipura',
    locality: 'Jaipur',
    region: 'Rajasthan',
    postalCode: '302039',
    country: 'IN',
    full: 'Vaid ji ka chouraha, 282, Pratap Nagar Vistar, Vishwakarma Industrial Area, Murlipura, Jaipur – 302039, Rajasthan',
  },
  geo: {
    latitude: '26.9806',
    longitude: '75.7766',
  },
  businessProfile: 'https://share.google/bBbt4NI4bSgvCRuDS',
  mapsUrl: 'https://maps.app.goo.gl/RGmXe8tvssFdrVCV8',
  social: {
    instagram: 'https://www.instagram.com/omjiconstruction/',
    youtube: 'https://www.youtube.com/@omjiconstruction',
    facebook: 'https://www.facebook.com/profile.php?id=61586156945526',
    linkedin: 'https://www.linkedin.com/company/omji-construction/',
  },
  openingHours: {
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    opens: '09:00',
    closes: '18:00',
  },
  primaryMarket: 'Jaipur',
  secondaryMarket: 'Rajasthan',
  jaipurAreas: [
    'Murlipura',
    'Vishwakarma Industrial Area (VKI)',
    'Pratap Nagar Vistar',
    'Mansarovar',
    'Vaishali Nagar',
    'Jagatpura',
    'Malviya Nagar',
    'Tonk Road',
    'C-Scheme',
    'Pratap Nagar',
    'Sodala',
    'Sitapura',
    'Sanganer',
    'Vidhyadhar Nagar',
    'Jhotwara',
    'Ajmer Road',
    'Nirman Nagar',
    'Bani Park',
    'Shyam Nagar', 'Kalwar Road', 'Bagru', 'RIICO industrial areas',
  ],
  rajasthanAreas: [
    'Jaipur Rural (Amber, Jobner, Chaksu, Bassi, Shahpura, Kotputli)',
    'Sikar District',
    'Ajmer District',
  ],
} as const;

export function absoluteUrl(path: string = '/'): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_CONFIG.siteUrl}${cleanPath}`;
}
