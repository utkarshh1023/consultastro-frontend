// NOTE: Images are optional. If referenced jpgs are missing, we use a
// fallback placeholder so the app still builds.

const placeholder =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='400'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%23fbbf24'/%3E%3Cstop offset='1' stop-color='%231d4ed8'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='800' height='400' fill='url(%23g)'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='white' font-family='Arial' font-size='28'%3EConsultASTRO%3C/text%3E%3C/svg%3E";

const services = [
  {
    id: 1,
    title: "Career Consultation",
    description: "Career guidance based on your horoscope.",
    price: 999,
    duration: 60,
    image: placeholder,
  },
  {
    id: 2,
    title: "Marriage Consultation",
    description: "Marriage & relationship consultation.",
    price: 1499,
    duration: 60,
    image: placeholder,
  },
  {
    id: 3,
    title: "Business Consultation",
    description: "Business growth and financial guidance.",
    price: 1999,
    duration: 60,
    image: placeholder,
  },
  {
    id: 4,
    title: "Health Consultation",
    description: "Health related astrological guidance.",
    price: 999,
    duration: 45,
    image: placeholder,
  },
  {
    id: 5,
    title: "Education Consultation",
    description: "Education and study consultation.",
    price: 799,
    duration: 45,
    image: placeholder,
  },
  {
    id: 6,
    title: "Foreign Settlement",
    description: "Foreign travel and settlement guidance.",
    price: 2499,
    duration: 60,
    image: placeholder,
  },
];

export default services;

