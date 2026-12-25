import mongoose from "mongoose";

const uri =
  process.env.NODE_ENV === "development"
    ? process.env.LOCAL_MONGODB_URI
    : process.env.PROD_MONGODB_URI;

if (!uri) {
  throw new Error("Set LOCAL_MONGODB_URI or PROD_MONGODB_URI before seeding.");
}

const destinationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    normalizedName: { type: String, required: true, trim: true, index: true },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
    },
    type: {
      type: String,
      enum: ["country", "state", "city", "area", "landmark"],
      required: true,
    },
    parentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Destination",
      default: null,
    },
    country: { type: String, trim: true, default: "" },
    countryCode: { type: String, trim: true, uppercase: true, default: "" },
    state: { type: String, trim: true, default: "" },
    city: { type: String, trim: true, default: "" },
    aliases: [{ type: String, trim: true }],
    popularity: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

// Helpful for autocomplete prefix queries
destinationSchema.index({ normalizedName: 1, type: 1, isActive: 1 });
destinationSchema.index({ countryCode: 1, type: 1, isActive: 1 });

const Destination =
  mongoose.models.Destination ||
  mongoose.model("Destination", destinationSchema);

const normalize = (value) =>
  value
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ");

async function upsertDestination(data) {
  const normalizedName = normalize(data.name);
  return Destination.findOneAndUpdate(
    { slug: data.slug },
    {
      $set: {
        ...data,
        normalizedName,
        aliases: Array.from(new Set((data.aliases || []).map(normalize))),
        isActive: true,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true },
  );
}

// ---------- DATA ----------
// Each entry is self-contained so you can add/remove easily.
// parentSlug lets us resolve parentId after upserting parents first.

const COUNTRIES = [
  {
    name: "India",
    slug: "india",
    country: "India",
    countryCode: "IN",
    aliases: ["Bharat", "Republic of India", "Hindustan"],
    popularity: 100,
  },
  {
    name: "United Arab Emirates",
    slug: "united-arab-emirates",
    country: "United Arab Emirates",
    countryCode: "AE",
    aliases: ["UAE", "Emirates"],
    popularity: 95,
  },
  {
    name: "United States",
    slug: "united-states",
    country: "United States",
    countryCode: "US",
    aliases: ["USA", "US", "United States of America"],
    popularity: 95,
  },
  {
    name: "United Kingdom",
    slug: "united-kingdom",
    country: "United Kingdom",
    countryCode: "GB",
    aliases: ["UK", "Britain", "Great Britain"],
    popularity: 90,
  },
  {
    name: "Singapore",
    slug: "singapore",
    country: "Singapore",
    countryCode: "SG",
    aliases: ["SG"],
    popularity: 85,
  },
  {
    name: "Thailand",
    slug: "thailand",
    country: "Thailand",
    countryCode: "TH",
    aliases: ["Siam"],
    popularity: 85,
  },
  {
    name: "Indonesia",
    slug: "indonesia",
    country: "Indonesia",
    countryCode: "ID",
    aliases: [],
    popularity: 80,
  },
  {
    name: "Malaysia",
    slug: "malaysia",
    country: "Malaysia",
    countryCode: "MY",
    aliases: [],
    popularity: 80,
  },
  {
    name: "Vietnam",
    slug: "vietnam",
    country: "Vietnam",
    countryCode: "VN",
    aliases: ["Viet Nam"],
    popularity: 78,
  },
  {
    name: "Sri Lanka",
    slug: "sri-lanka",
    country: "Sri Lanka",
    countryCode: "LK",
    aliases: ["Ceylon"],
    popularity: 75,
  },
  {
    name: "Nepal",
    slug: "nepal",
    country: "Nepal",
    countryCode: "NP",
    aliases: [],
    popularity: 70,
  },
  {
    name: "Maldives",
    slug: "maldives",
    country: "Maldives",
    countryCode: "MV",
    aliases: [],
    popularity: 75,
  },
  {
    name: "Japan",
    slug: "japan",
    country: "Japan",
    countryCode: "JP",
    aliases: ["Nippon"],
    popularity: 80,
  },
  {
    name: "France",
    slug: "france",
    country: "France",
    countryCode: "FR",
    aliases: [],
    popularity: 82,
  },
  {
    name: "Turkey",
    slug: "turkey",
    country: "Turkey",
    countryCode: "TR",
    aliases: ["Turkiye"],
    popularity: 78,
  },
  {
    name: "Australia",
    slug: "australia",
    country: "Australia",
    countryCode: "AU",
    aliases: [],
    popularity: 78,
  },
  {
    name: "Canada",
    slug: "canada",
    country: "Canada",
    countryCode: "CA",
    aliases: [],
    popularity: 76,
  },
  {
    name: "Germany",
    slug: "germany",
    country: "Germany",
    countryCode: "DE",
    aliases: ["Deutschland"],
    popularity: 76,
  },
  {
    name: "Italy",
    slug: "italy",
    country: "Italy",
    countryCode: "IT",
    aliases: [],
    popularity: 78,
  },
  {
    name: "Spain",
    slug: "spain",
    country: "Spain",
    countryCode: "ES",
    aliases: [],
    popularity: 75,
  },
  {
    name: "Switzerland",
    slug: "switzerland",
    country: "Switzerland",
    countryCode: "CH",
    aliases: [],
    popularity: 75,
  },
  {
    name: "Egypt",
    slug: "egypt",
    country: "Egypt",
    countryCode: "EG",
    aliases: [],
    popularity: 70,
  },
  {
    name: "Saudi Arabia",
    slug: "saudi-arabia",
    country: "Saudi Arabia",
    countryCode: "SA",
    aliases: ["KSA"],
    popularity: 72,
  },
  {
    name: "Qatar",
    slug: "qatar",
    country: "Qatar",
    countryCode: "QA",
    aliases: [],
    popularity: 70,
  },
  {
    name: "Greece",
    slug: "greece",
    country: "Greece",
    countryCode: "GR",
    aliases: ["Hellenic Republic"],
    popularity: 76,
  },
  {
    name: "Portugal",
    slug: "portugal",
    country: "Portugal",
    countryCode: "PT",
    aliases: ["Republic of Portugal"],
    popularity: 72,
  },
  {
    name: "Austria",
    slug: "austria",
    country: "Austria",
    countryCode: "AT",
    aliases: [],
    popularity: 74,
  },
  {
    name: "Netherlands",
    slug: "netherlands",
    country: "Netherlands",
    countryCode: "NL",
    aliases: ["Holland", "The Netherlands"],
    popularity: 76,
  },
  {
    name: "South Korea",
    slug: "south-korea",
    country: "South Korea",
    countryCode: "KR",
    aliases: ["Republic of Korea", "Korea"],
    popularity: 82,
  },
  {
    name: "China",
    slug: "china",
    country: "China",
    countryCode: "CN",
    aliases: ["People's Republic of China", "PRC"],
    popularity: 86,
  },
  {
    name: "Philippines",
    slug: "philippines",
    country: "Philippines",
    countryCode: "PH",
    aliases: [],
    popularity: 79,
  },
  {
    name: "Oman",
    slug: "oman",
    country: "Oman",
    countryCode: "OM",
    aliases: ["Sultanate of Oman"],
    popularity: 68,
  },
  {
    name: "Bahrain",
    slug: "bahrain",
    country: "Bahrain",
    countryCode: "BH",
    aliases: ["Kingdom of Bahrain"],
    popularity: 66,
  },
  {
    name: "Kenya",
    slug: "kenya",
    country: "Kenya",
    countryCode: "KE",
    aliases: ["Republic of Kenya"],
    popularity: 73,
  },
];

// States/regions keyed by countrySlug
const STATES = {
  india: [
    {
      name: "Delhi",
      slug: "delhi",
      state: "Delhi",
      aliases: ["National Capital Territory of Delhi", "NCT Delhi"],
      popularity: 95,
    },
    {
      name: "Maharashtra",
      slug: "maharashtra",
      state: "Maharashtra",
      aliases: ["MH"],
      popularity: 90,
    },
    {
      name: "Karnataka",
      slug: "karnataka",
      state: "Karnataka",
      aliases: [],
      popularity: 88,
    },
    {
      name: "Tamil Nadu",
      slug: "tamil-nadu",
      state: "Tamil Nadu",
      aliases: ["TN"],
      popularity: 86,
    },
    {
      name: "West Bengal",
      slug: "west-bengal",
      state: "West Bengal",
      aliases: ["WB"],
      popularity: 82,
    },
    {
      name: "Rajasthan",
      slug: "rajasthan",
      state: "Rajasthan",
      aliases: [],
      popularity: 85,
    },
    {
      name: "Goa",
      slug: "goa",
      state: "Goa",
      aliases: [],
      popularity: 84,
    },
    {
      name: "Kerala",
      slug: "kerala",
      state: "Kerala",
      aliases: [],
      popularity: 84,
    },
    {
      name: "Gujarat",
      slug: "gujarat",
      state: "Gujarat",
      aliases: [],
      popularity: 80,
    },
    {
      name: "Uttar Pradesh",
      slug: "uttar-pradesh",
      state: "Uttar Pradesh",
      aliases: ["UP"],
      popularity: 82,
    },
    {
      name: "Punjab",
      slug: "punjab",
      state: "Punjab",
      aliases: [],
      popularity: 78,
    },
    {
      name: "Himachal Pradesh",
      slug: "himachal-pradesh",
      state: "Himachal Pradesh",
      aliases: ["HP"],
      popularity: 78,
    },
    {
      name: "Uttarakhand",
      slug: "uttarakhand",
      state: "Uttarakhand",
      aliases: ["Uttaranchal"],
      popularity: 76,
    },
    {
      name: "Madhya Pradesh",
      slug: "madhya-pradesh",
      state: "Madhya Pradesh",
      aliases: ["MP"],
      popularity: 74,
    },
    {
      name: "Telangana",
      slug: "telangana",
      state: "Telangana",
      aliases: [],
      popularity: 78,
    },
    {
      name: "Andhra Pradesh",
      slug: "andhra-pradesh",
      state: "Andhra Pradesh",
      aliases: ["AP"],
      popularity: 72,
    },
    {
      name: "Odisha",
      slug: "odisha",
      state: "Odisha",
      aliases: ["Orissa"],
      popularity: 72,
    },
    {
      name: "Bihar",
      slug: "bihar",
      state: "Bihar",
      aliases: [],
      popularity: 68,
    },
    {
      name: "Jammu and Kashmir",
      slug: "jammu-and-kashmir",
      state: "Jammu and Kashmir",
      aliases: ["J&K", "Kashmir"],
      popularity: 80,
    },
    {
      name: "Ladakh",
      slug: "ladakh",
      state: "Ladakh",
      aliases: [],
      popularity: 74,
    },
  ],
  "united-arab-emirates": [
    {
      name: "Dubai",
      slug: "dubai-emirate",
      state: "Dubai",
      aliases: ["Emirate of Dubai"],
      popularity: 95,
    },
    {
      name: "Abu Dhabi",
      slug: "abu-dhabi-emirate",
      state: "Abu Dhabi",
      aliases: ["AD"],
      popularity: 90,
    },
    {
      name: "Sharjah",
      slug: "sharjah-emirate",
      state: "Sharjah",
      aliases: [],
      popularity: 80,
    },
  ],
  "united-states": [
    {
      name: "California",
      slug: "california",
      state: "California",
      aliases: ["CA", "Cali"],
      popularity: 92,
    },
    {
      name: "New York",
      slug: "new-york-state",
      state: "New York",
      aliases: ["NY"],
      popularity: 92,
    },
    {
      name: "Florida",
      slug: "florida",
      state: "Florida",
      aliases: ["FL"],
      popularity: 88,
    },
    {
      name: "Texas",
      slug: "texas",
      state: "Texas",
      aliases: ["TX"],
      popularity: 85,
    },
    {
      name: "Nevada",
      slug: "nevada",
      state: "Nevada",
      aliases: ["NV"],
      popularity: 82,
    },
    {
      name: "Illinois",
      slug: "illinois",
      state: "Illinois",
      aliases: ["IL"],
      popularity: 80,
    },
    {
      name: "Washington",
      slug: "washington-state",
      state: "Washington",
      aliases: ["WA"],
      popularity: 78,
    },
    {
      name: "Massachusetts",
      slug: "massachusetts",
      state: "Massachusetts",
      aliases: ["MA"],
      popularity: 76,
    },
  ],
  "united-kingdom": [
    {
      name: "England",
      slug: "england",
      state: "England",
      aliases: [],
      popularity: 90,
    },
    {
      name: "Scotland",
      slug: "scotland",
      state: "Scotland",
      aliases: [],
      popularity: 84,
    },
    {
      name: "Wales",
      slug: "wales",
      state: "Wales",
      aliases: [],
      popularity: 78,
    },
    {
      name: "Northern Ireland",
      slug: "northern-ireland",
      state: "Northern Ireland",
      aliases: ["NI"],
      popularity: 76,
    },
  ],
  thailand: [
    {
      name: "Bangkok",
      slug: "bangkok-province",
      state: "Bangkok",
      aliases: ["Krung Thep"],
      popularity: 90,
    },
    {
      name: "Phuket",
      slug: "phuket-province",
      state: "Phuket",
      aliases: [],
      popularity: 86,
    },
    {
      name: "Chiang Mai",
      slug: "chiang-mai-province",
      state: "Chiang Mai",
      aliases: [],
      popularity: 82,
    },
    {
      name: "Krabi",
      slug: "krabi-province",
      state: "Krabi",
      aliases: [],
      popularity: 78,
    },
  ],
  indonesia: [
    {
      name: "Bali",
      slug: "bali-province",
      state: "Bali",
      aliases: [],
      popularity: 92,
    },
    {
      name: "Java",
      slug: "java",
      state: "Java",
      aliases: [],
      popularity: 82,
    },
    {
      name: "Jakarta",
      slug: "jakarta-province",
      state: "Jakarta",
      aliases: ["DKI Jakarta"],
      popularity: 84,
    },
  ],
  malaysia: [
    {
      name: "Kuala Lumpur",
      slug: "kuala-lumpur-state",
      state: "Kuala Lumpur",
      aliases: ["KL"],
      popularity: 88,
    },
    {
      name: "Penang",
      slug: "penang",
      state: "Penang",
      aliases: ["Pulau Pinang"],
      popularity: 82,
    },
    {
      name: "Sabah",
      slug: "sabah",
      state: "Sabah",
      aliases: [],
      popularity: 76,
    },
  ],
  vietnam: [
    {
      name: "Hanoi",
      slug: "hanoi-state",
      state: "Hanoi",
      aliases: ["Ha Noi"],
      popularity: 84,
    },
    {
      name: "Ho Chi Minh City",
      slug: "ho-chi-minh-state",
      state: "Ho Chi Minh",
      aliases: ["Saigon", "HCMC", "Sai Gon"],
      popularity: 86,
    },
    {
      name: "Da Nang",
      slug: "da-nang-state",
      state: "Da Nang",
      aliases: ["Danang"],
      popularity: 80,
    },
  ],
  "sri-lanka": [
    {
      name: "Colombo",
      slug: "colombo-state",
      state: "Colombo",
      aliases: [],
      popularity: 82,
    },
    {
      name: "Kandy",
      slug: "kandy-state",
      state: "Kandy",
      aliases: [],
      popularity: 76,
    },
  ],
  nepal: [
    {
      name: "Bagmati",
      slug: "bagmati",
      state: "Bagmati",
      aliases: [],
      popularity: 74,
    },
    {
      name: "Gandaki",
      slug: "gandaki",
      state: "Gandaki",
      aliases: [],
      popularity: 72,
    },
  ],
  japan: [
    {
      name: "Tokyo",
      slug: "tokyo-state",
      state: "Tokyo",
      aliases: ["Tokyo-to"],
      popularity: 90,
    },
    {
      name: "Osaka",
      slug: "osaka-state",
      state: "Osaka",
      aliases: [],
      popularity: 84,
    },
    {
      name: "Kyoto",
      slug: "kyoto-state",
      state: "Kyoto",
      aliases: [],
      popularity: 84,
    },
    {
      name: "Hokkaido",
      slug: "hokkaido",
      state: "Hokkaido",
      aliases: [],
      popularity: 80,
    },
  ],
  france: [
    {
      name: "Ile-de-France",
      slug: "ile-de-france",
      state: "Ile-de-France",
      aliases: ["Paris Region"],
      popularity: 86,
    },
    {
      name: "Provence-Alpes-Cote d'Azur",
      slug: "provence-alpes-cote-dazur",
      state: "Provence-Alpes-Cote d'Azur",
      aliases: ["PACA", "French Riviera", "Cote d'Azur"],
      popularity: 82,
    },
  ],
  turkey: [
    {
      name: "Istanbul",
      slug: "istanbul-state",
      state: "Istanbul",
      aliases: [],
      popularity: 86,
    },
    {
      name: "Antalya",
      slug: "antalya-state",
      state: "Antalya",
      aliases: [],
      popularity: 80,
    },
    {
      name: "Cappadocia",
      slug: "cappadocia",
      state: "Nevsehir",
      aliases: ["Kapadokya"],
      popularity: 82,
    },
  ],
  australia: [
    {
      name: "New South Wales",
      slug: "new-south-wales",
      state: "New South Wales",
      aliases: ["NSW"],
      popularity: 84,
    },
    {
      name: "Victoria",
      slug: "victoria-au",
      state: "Victoria",
      aliases: ["VIC"],
      popularity: 82,
    },
    {
      name: "Queensland",
      slug: "queensland",
      state: "Queensland",
      aliases: ["QLD"],
      popularity: 82,
    },
  ],
  canada: [
    {
      name: "Ontario",
      slug: "ontario",
      state: "Ontario",
      aliases: ["ON"],
      popularity: 82,
    },
    {
      name: "British Columbia",
      slug: "british-columbia",
      state: "British Columbia",
      aliases: ["BC"],
      popularity: 82,
    },
    {
      name: "Quebec",
      slug: "quebec",
      state: "Quebec",
      aliases: ["QC"],
      popularity: 78,
    },
  ],
  germany: [
    {
      name: "Bavaria",
      slug: "bavaria",
      state: "Bavaria",
      aliases: ["Bayern"],
      popularity: 82,
    },
    {
      name: "Berlin",
      slug: "berlin-state",
      state: "Berlin",
      aliases: [],
      popularity: 82,
    },
  ],
  italy: [
    {
      name: "Lazio",
      slug: "lazio",
      state: "Lazio",
      aliases: [],
      popularity: 82,
    },
    {
      name: "Tuscany",
      slug: "tuscany",
      state: "Tuscany",
      aliases: ["Toscana"],
      popularity: 84,
    },
    {
      name: "Lombardy",
      slug: "lombardy",
      state: "Lombardy",
      aliases: ["Lombardia"],
      popularity: 80,
    },
    {
      name: "Veneto",
      slug: "veneto",
      state: "Veneto",
      aliases: [],
      popularity: 80,
    },
  ],
  spain: [
    {
      name: "Catalonia",
      slug: "catalonia",
      state: "Catalonia",
      aliases: ["Catalunya"],
      popularity: 84,
    },
    {
      name: "Andalusia",
      slug: "andalusia",
      state: "Andalusia",
      aliases: ["Andalucia"],
      popularity: 80,
    },
    {
      name: "Madrid",
      slug: "madrid-region",
      state: "Madrid",
      aliases: ["Comunidad de Madrid"],
      popularity: 82,
    },
  ],
  switzerland: [
    {
      name: "Zurich",
      slug: "zurich-canton",
      state: "Zurich",
      aliases: ["Zuerich"],
      popularity: 80,
    },
    {
      name: "Geneva",
      slug: "geneva-canton",
      state: "Geneva",
      aliases: ["Geneve"],
      popularity: 78,
    },
    {
      name: "Bern",
      slug: "bern-canton",
      state: "Bern",
      aliases: ["Berne"],
      popularity: 74,
    },
  ],
  egypt: [
    {
      name: "Cairo",
      slug: "cairo-governorate",
      state: "Cairo",
      aliases: ["Al Qahirah"],
      popularity: 82,
    },
    {
      name: "Red Sea",
      slug: "red-sea-governorate",
      state: "Red Sea",
      aliases: ["Red Sea Governorate"],
      popularity: 80,
    },
  ],
  "saudi-arabia": [
    {
      name: "Makkah",
      slug: "makkah-region",
      state: "Makkah",
      aliases: ["Mecca", "Makkah Al Mukarramah"],
      popularity: 84,
    },
    {
      name: "Madinah",
      slug: "madinah-region",
      state: "Madinah",
      aliases: ["Medina"],
      popularity: 84,
    },
    {
      name: "Riyadh",
      slug: "riyadh-region",
      state: "Riyadh",
      aliases: [],
      popularity: 82,
    },
  ],
  qatar: [
    {
      name: "Doha",
      slug: "doha-municipality",
      state: "Doha",
      aliases: ["Ad Dawhah"],
      popularity: 82,
    },
  ],
  greece: [
    { name: "Attica", slug: "attica", state: "Attica", aliases: [], popularity: 88 },
    { name: "Crete", slug: "crete", state: "Crete", aliases: ["Kriti"], popularity: 82 },
  ],
  portugal: [
    { name: "Lisbon", slug: "lisbon-district", state: "Lisbon", aliases: [], popularity: 88 },
    { name: "Porto", slug: "porto-district", state: "Porto", aliases: [], popularity: 82 },
  ],
  austria: [
    { name: "Vienna", slug: "vienna-state", state: "Vienna", aliases: ["Wien"], popularity: 90 },
    { name: "Salzburg", slug: "salzburg-state", state: "Salzburg", aliases: [], popularity: 82 },
  ],
  netherlands: [
    { name: "North Holland", slug: "north-holland", state: "North Holland", aliases: ["Noord-Holland"], popularity: 88 },
    { name: "South Holland", slug: "south-holland", state: "South Holland", aliases: ["Zuid-Holland"], popularity: 86 },
  ],
  "south-korea": [
    { name: "Seoul", slug: "seoul-special-city", state: "Seoul", aliases: [], popularity: 92 },
    { name: "Busan", slug: "busan-metropolitan-city", state: "Busan", aliases: [], popularity: 84 },
    { name: "Jeju", slug: "jeju-province", state: "Jeju", aliases: [], popularity: 86 },
  ],
  china: [
    { name: "Beijing", slug: "beijing-municipality", state: "Beijing", aliases: ["Peking"], popularity: 92 },
    { name: "Shanghai", slug: "shanghai-municipality", state: "Shanghai", aliases: [], popularity: 92 },
    { name: "Guangdong", slug: "guangdong", state: "Guangdong", aliases: [], popularity: 88 },
  ],
  philippines: [
    { name: "Metro Manila", slug: "metro-manila", state: "Metro Manila", aliases: ["NCR", "National Capital Region"], popularity: 92 },
    { name: "Cebu", slug: "cebu-province", state: "Cebu", aliases: [], popularity: 86 },
  ],
  oman: [
    { name: "Muscat Governorate", slug: "muscat-governorate", state: "Muscat Governorate", aliases: ["Muscat"], popularity: 86 },
  ],
  bahrain: [
    { name: "Capital Governorate", slug: "capital-governorate", state: "Capital Governorate", aliases: ["Manama Governorate"], popularity: 84 },
  ],
  kenya: [
    { name: "Nairobi County", slug: "nairobi-county", state: "Nairobi", aliases: [], popularity: 86 },
    { name: "Mombasa County", slug: "mombasa-county", state: "Mombasa", aliases: [], popularity: 82 },
  ],
  singapore: [],
  maldives: [],
};

// Cities keyed by stateSlug (or countrySlug when no states)
const CITIES = {
  delhi: [
    {
      name: "New Delhi",
      slug: "new-delhi",
      city: "New Delhi",
      aliases: ["Delhi", "Dilli"],
      popularity: 100,
    },
  ],
  maharashtra: [
    {
      name: "Mumbai",
      slug: "mumbai",
      city: "Mumbai",
      aliases: ["Bombay"],
      popularity: 100,
    },
    {
      name: "Pune",
      slug: "pune",
      city: "Pune",
      aliases: ["Poona"],
      popularity: 88,
    },
    {
      name: "Nagpur",
      slug: "nagpur",
      city: "Nagpur",
      aliases: [],
      popularity: 76,
    },
  ],
  karnataka: [
    {
      name: "Bengaluru",
      slug: "bengaluru",
      city: "Bengaluru",
      aliases: ["Bangalore", "BLR"],
      popularity: 95,
    },
    {
      name: "Mysuru",
      slug: "mysuru",
      city: "Mysuru",
      aliases: ["Mysore"],
      popularity: 80,
    },
    {
      name: "Mangaluru",
      slug: "mangaluru",
      city: "Mangaluru",
      aliases: ["Mangalore"],
      popularity: 74,
    },
  ],
  "tamil-nadu": [
    {
      name: "Chennai",
      slug: "chennai",
      city: "Chennai",
      aliases: ["Madras"],
      popularity: 92,
    },
    {
      name: "Coimbatore",
      slug: "coimbatore",
      city: "Coimbatore",
      aliases: ["Kovai"],
      popularity: 78,
    },
    {
      name: "Madurai",
      slug: "madurai",
      city: "Madurai",
      aliases: [],
      popularity: 76,
    },
  ],
  "west-bengal": [
    {
      name: "Kolkata",
      slug: "kolkata",
      city: "Kolkata",
      aliases: ["Calcutta"],
      popularity: 92,
    },
    {
      name: "Darjeeling",
      slug: "darjeeling",
      city: "Darjeeling",
      aliases: [],
      popularity: 78,
    },
  ],
  rajasthan: [
    {
      name: "Jaipur",
      slug: "jaipur",
      city: "Jaipur",
      aliases: ["Pink City"],
      popularity: 90,
    },
    {
      name: "Udaipur",
      slug: "udaipur",
      city: "Udaipur",
      aliases: ["City of Lakes"],
      popularity: 86,
    },
    {
      name: "Jodhpur",
      slug: "jodhpur",
      city: "Jodhpur",
      aliases: ["Blue City"],
      popularity: 82,
    },
    {
      name: "Jaisalmer",
      slug: "jaisalmer",
      city: "Jaisalmer",
      aliases: ["Golden City"],
      popularity: 80,
    },
  ],
  goa: [
    {
      name: "Panaji",
      slug: "panaji",
      city: "Panaji",
      aliases: ["Panjim"],
      popularity: 84,
    },
    {
      name: "Calangute",
      slug: "calangute",
      city: "Calangute",
      aliases: [],
      popularity: 76,
    },
    {
      name: "Anjuna",
      slug: "anjuna",
      city: "Anjuna",
      aliases: [],
      popularity: 74,
    },
  ],
  kerala: [
    {
      name: "Kochi",
      slug: "kochi",
      city: "Kochi",
      aliases: ["Cochin"],
      popularity: 88,
    },
    {
      name: "Thiruvananthapuram",
      slug: "thiruvananthapuram",
      city: "Thiruvananthapuram",
      aliases: ["Trivandrum"],
      popularity: 84,
    },
    {
      name: "Munnar",
      slug: "munnar",
      city: "Munnar",
      aliases: [],
      popularity: 82,
    },
    {
      name: "Alleppey",
      slug: "alleppey",
      city: "Alappuzha",
      aliases: ["Alappuzha", "Alleppey"],
      popularity: 80,
    },
  ],
  gujarat: [
    {
      name: "Ahmedabad",
      slug: "ahmedabad",
      city: "Ahmedabad",
      aliases: ["Amdavad"],
      popularity: 84,
    },
    {
      name: "Surat",
      slug: "surat",
      city: "Surat",
      aliases: [],
      popularity: 78,
    },
    {
      name: "Vadodara",
      slug: "vadodara",
      city: "Vadodara",
      aliases: ["Baroda"],
      popularity: 76,
    },
  ],
  "uttar-pradesh": [
    {
      name: "Agra",
      slug: "agra",
      city: "Agra",
      aliases: [],
      popularity: 88,
    },
    {
      name: "Varanasi",
      slug: "varanasi",
      city: "Varanasi",
      aliases: ["Banaras", "Benares", "Kashi"],
      popularity: 88,
    },
    {
      name: "Lucknow",
      slug: "lucknow",
      city: "Lucknow",
      aliases: [],
      popularity: 82,
    },
  ],
  punjab: [
    {
      name: "Amritsar",
      slug: "amritsar",
      city: "Amritsar",
      aliases: [],
      popularity: 86,
    },
    {
      name: "Chandigarh",
      slug: "chandigarh",
      city: "Chandigarh",
      aliases: [],
      popularity: 80,
    },
  ],
  "himachal-pradesh": [
    {
      name: "Shimla",
      slug: "shimla",
      city: "Shimla",
      aliases: ["Simla"],
      popularity: 84,
    },
    {
      name: "Manali",
      slug: "manali",
      city: "Manali",
      aliases: [],
      popularity: 86,
    },
    {
      name: "Dharamshala",
      slug: "dharamshala",
      city: "Dharamshala",
      aliases: ["Dharamsala"],
      popularity: 80,
    },
  ],
  uttarakhand: [
    {
      name: "Dehradun",
      slug: "dehradun",
      city: "Dehradun",
      aliases: [],
      popularity: 80,
    },
    {
      name: "Rishikesh",
      slug: "rishikesh",
      city: "Rishikesh",
      aliases: [],
      popularity: 84,
    },
    {
      name: "Nainital",
      slug: "nainital",
      city: "Nainital",
      aliases: [],
      popularity: 78,
    },
  ],
  "madhya-pradesh": [
    {
      name: "Bhopal",
      slug: "bhopal",
      city: "Bhopal",
      aliases: [],
      popularity: 78,
    },
    {
      name: "Indore",
      slug: "indore",
      city: "Indore",
      aliases: [],
      popularity: 78,
    },
    {
      name: "Khajuraho",
      slug: "khajuraho",
      city: "Khajuraho",
      aliases: [],
      popularity: 74,
    },
  ],
  telangana: [
    {
      name: "Hyderabad",
      slug: "hyderabad",
      city: "Hyderabad",
      aliases: ["Hyd"],
      popularity: 90,
    },
  ],
  "andhra-pradesh": [
    {
      name: "Visakhapatnam",
      slug: "visakhapatnam",
      city: "Visakhapatnam",
      aliases: ["Vizag"],
      popularity: 80,
    },
    {
      name: "Tirupati",
      slug: "tirupati",
      city: "Tirupati",
      aliases: [],
      popularity: 78,
    },
  ],
  odisha: [
    {
      name: "Bhubaneswar",
      slug: "bhubaneswar",
      city: "Bhubaneswar",
      aliases: [],
      popularity: 78,
    },
    {
      name: "Puri",
      slug: "puri",
      city: "Puri",
      aliases: [],
      popularity: 76,
    },
  ],
  bihar: [
    {
      name: "Patna",
      slug: "patna",
      city: "Patna",
      aliases: [],
      popularity: 74,
    },
    {
      name: "Gaya",
      slug: "gaya",
      city: "Gaya",
      aliases: [],
      popularity: 70,
    },
  ],
  "jammu-and-kashmir": [
    {
      name: "Srinagar",
      slug: "srinagar",
      city: "Srinagar",
      aliases: [],
      popularity: 82,
    },
    {
      name: "Jammu",
      slug: "jammu",
      city: "Jammu",
      aliases: [],
      popularity: 78,
    },
  ],
  ladakh: [
    {
      name: "Leh",
      slug: "leh",
      city: "Leh",
      aliases: [],
      popularity: 80,
    },
  ],

  // UAE
  "dubai-emirate": [
    {
      name: "Dubai",
      slug: "dubai",
      city: "Dubai",
      aliases: ["DXB"],
      popularity: 100,
    },
  ],
  "abu-dhabi-emirate": [
    {
      name: "Abu Dhabi",
      slug: "abu-dhabi",
      city: "Abu Dhabi",
      aliases: ["AUH"],
      popularity: 90,
    },
  ],
  "sharjah-emirate": [
    {
      name: "Sharjah",
      slug: "sharjah",
      city: "Sharjah",
      aliases: ["SHJ"],
      popularity: 80,
    },
  ],

  // USA
  california: [
    {
      name: "Los Angeles",
      slug: "los-angeles",
      city: "Los Angeles",
      aliases: ["LA", "L.A."],
      popularity: 95,
    },
    {
      name: "San Francisco",
      slug: "san-francisco",
      city: "San Francisco",
      aliases: ["SF", "San Fran"],
      popularity: 92,
    },
    {
      name: "San Diego",
      slug: "san-diego",
      city: "San Diego",
      aliases: [],
      popularity: 86,
    },
  ],
  "new-york-state": [
    {
      name: "New York City",
      slug: "new-york-city",
      city: "New York",
      aliases: ["NYC", "New York", "Big Apple"],
      popularity: 100,
    },
    {
      name: "Buffalo",
      slug: "buffalo",
      city: "Buffalo",
      aliases: [],
      popularity: 70,
    },
  ],
  florida: [
    {
      name: "Miami",
      slug: "miami",
      city: "Miami",
      aliases: [],
      popularity: 90,
    },
    {
      name: "Orlando",
      slug: "orlando",
      city: "Orlando",
      aliases: [],
      popularity: 90,
    },
  ],
  texas: [
    {
      name: "Houston",
      slug: "houston",
      city: "Houston",
      aliases: [],
      popularity: 82,
    },
    {
      name: "Dallas",
      slug: "dallas",
      city: "Dallas",
      aliases: [],
      popularity: 82,
    },
    {
      name: "Austin",
      slug: "austin",
      city: "Austin",
      aliases: [],
      popularity: 80,
    },
  ],
  nevada: [
    {
      name: "Las Vegas",
      slug: "las-vegas",
      city: "Las Vegas",
      aliases: ["Vegas"],
      popularity: 92,
    },
  ],
  illinois: [
    {
      name: "Chicago",
      slug: "chicago",
      city: "Chicago",
      aliases: ["Chi-town"],
      popularity: 90,
    },
  ],
  washington: [
    {
      name: "Seattle",
      slug: "seattle",
      city: "Seattle",
      aliases: [],
      popularity: 86,
    },
  ],
  massachusetts: [
    {
      name: "Boston",
      slug: "boston",
      city: "Boston",
      aliases: [],
      popularity: 86,
    },
  ],

  // UK
  england: [
    {
      name: "London",
      slug: "london",
      city: "London",
      aliases: ["Greater London"],
      popularity: 100,
    },
    {
      name: "Manchester",
      slug: "manchester",
      city: "Manchester",
      aliases: [],
      popularity: 84,
    },
  ],
  scotland: [
    {
      name: "Edinburgh",
      slug: "edinburgh",
      city: "Edinburgh",
      aliases: [],
      popularity: 86,
    },
    {
      name: "Glasgow",
      slug: "glasgow",
      city: "Glasgow",
      aliases: [],
      popularity: 80,
    },
  ],
  wales: [
    {
      name: "Cardiff",
      slug: "cardiff",
      city: "Cardiff",
      aliases: [],
      popularity: 74,
    },
  ],
  "northern-ireland": [
    {
      name: "Belfast",
      slug: "belfast",
      city: "Belfast",
      aliases: [],
      popularity: 74,
    },
  ],

  // Singapore (country-as-city)
  singapore: [
    {
      name: "Singapore",
      slug: "singapore-city",
      city: "Singapore",
      aliases: ["SG", "The Lion City"],
      popularity: 100,
    },
  ],

  // Thailand
  "bangkok-province": [
    {
      name: "Bangkok",
      slug: "bangkok",
      city: "Bangkok",
      aliases: ["BKK", "Krung Thep"],
      popularity: 95,
    },
  ],
  "phuket-province": [
    {
      name: "Phuket",
      slug: "phuket",
      city: "Phuket",
      aliases: ["HKT"],
      popularity: 90,
    },
  ],
  "chiang-mai-province": [
    {
      name: "Chiang Mai",
      slug: "chiang-mai",
      city: "Chiang Mai",
      aliases: ["CNX"],
      popularity: 86,
    },
  ],
  "krabi-province": [
    {
      name: "Krabi",
      slug: "krabi",
      city: "Krabi",
      aliases: [],
      popularity: 82,
    },
  ],

  // Indonesia
  "bali-province": [
    {
      name: "Denpasar",
      slug: "denpasar",
      city: "Denpasar",
      aliases: [],
      popularity: 80,
    },
    {
      name: "Ubud",
      slug: "ubud",
      city: "Ubud",
      aliases: [],
      popularity: 86,
    },
    {
      name: "Kuta",
      slug: "kuta",
      city: "Kuta",
      aliases: [],
      popularity: 84,
    },
    {
      name: "Seminyak",
      slug: "seminyak",
      city: "Seminyak",
      aliases: [],
      popularity: 82,
    },
  ],
  java: [
    {
      name: "Jakarta",
      slug: "jakarta",
      city: "Jakarta",
      aliases: [],
      popularity: 86,
    },
    {
      name: "Yogyakarta",
      slug: "yogyakarta",
      city: "Yogyakarta",
      aliases: ["Jogja"],
      popularity: 80,
    },
  ],
  "jakarta-province": [
    {
      name: "Jakarta",
      slug: "jakarta-city",
      city: "Jakarta",
      aliases: ["JKT"],
      popularity: 86,
    },
  ],

  // Malaysia
  "kuala-lumpur-state": [
    {
      name: "Kuala Lumpur",
      slug: "kuala-lumpur",
      city: "Kuala Lumpur",
      aliases: ["KL"],
      popularity: 94,
    },
  ],
  penang: [
    {
      name: "George Town",
      slug: "george-town",
      city: "George Town",
      aliases: ["Penang"],
      popularity: 82,
    },
  ],
  sabah: [
    {
      name: "Kota Kinabalu",
      slug: "kota-kinabalu",
      city: "Kota Kinabalu",
      aliases: ["KK"],
      popularity: 78,
    },
  ],

  // Vietnam
  "hanoi-state": [
    {
      name: "Hanoi",
      slug: "hanoi",
      city: "Hanoi",
      aliases: ["Ha Noi"],
      popularity: 88,
    },
  ],
  "ho-chi-minh-state": [
    {
      name: "Ho Chi Minh City",
      slug: "ho-chi-minh-city",
      city: "Ho Chi Minh City",
      aliases: ["Saigon", "HCMC"],
      popularity: 90,
    },
  ],
  "da-nang-state": [
    {
      name: "Da Nang",
      slug: "da-nang",
      city: "Da Nang",
      aliases: ["Danang"],
      popularity: 84,
    },
  ],

  // Sri Lanka
  "colombo-state": [
    {
      name: "Colombo",
      slug: "colombo",
      city: "Colombo",
      aliases: [],
      popularity: 84,
    },
  ],
  "kandy-state": [
    {
      name: "Kandy",
      slug: "kandy",
      city: "Kandy",
      aliases: [],
      popularity: 78,
    },
  ],

  // Nepal
  bagmati: [
    {
      name: "Kathmandu",
      slug: "kathmandu",
      city: "Kathmandu",
      aliases: ["KTM"],
      popularity: 88,
    },
    {
      name: "Pokhara",
      slug: "pokhara",
      city: "Pokhara",
      aliases: [],
      popularity: 82,
    },
  ],
  gandaki: [
    {
      name: "Pokhara",
      slug: "pokhara-gandaki",
      city: "Pokhara",
      aliases: [],
      popularity: 82,
    },
  ],

  // Maldives (country-as-city)
  maldives: [
    {
      name: "Male",
      slug: "male",
      city: "Male",
      aliases: ["Male City"],
      popularity: 86,
    },
  ],

  // Japan
  "tokyo-state": [
    {
      name: "Tokyo",
      slug: "tokyo",
      city: "Tokyo",
      aliases: ["TYO"],
      popularity: 95,
    },
  ],
  "osaka-state": [
    {
      name: "Osaka",
      slug: "osaka",
      city: "Osaka",
      aliases: ["OSA"],
      popularity: 88,
    },
  ],
  "kyoto-state": [
    {
      name: "Kyoto",
      slug: "kyoto",
      city: "Kyoto",
      aliases: [],
      popularity: 88,
    },
  ],
  hokkaido: [
    {
      name: "Sapporo",
      slug: "sapporo",
      city: "Sapporo",
      aliases: [],
      popularity: 84,
    },
  ],

  // France
  "ile-de-france": [
    {
      name: "Paris",
      slug: "paris",
      city: "Paris",
      aliases: ["City of Light"],
      popularity: 100,
    },
  ],
  "provence-alpes-cote-dazur": [
    {
      name: "Nice",
      slug: "nice",
      city: "Nice",
      aliases: [],
      popularity: 86,
    },
    {
      name: "Cannes",
      slug: "cannes",
      city: "Cannes",
      aliases: [],
      popularity: 84,
    },
    {
      name: "Marseille",
      slug: "marseille",
      city: "Marseille",
      aliases: [],
      popularity: 80,
    },
  ],

  // Turkey
  "istanbul-state": [
    {
      name: "Istanbul",
      slug: "istanbul",
      city: "Istanbul",
      aliases: ["IST"],
      popularity: 92,
    },
  ],
  "antalya-state": [
    {
      name: "Antalya",
      slug: "antalya",
      city: "Antalya",
      aliases: [],
      popularity: 84,
    },
  ],
  cappadocia: [
    {
      name: "Goreme",
      slug: "goreme",
      city: "Goreme",
      aliases: ["Göreme"],
      popularity: 84,
    },
  ],

  // Australia
  "new-south-wales": [
    {
      name: "Sydney",
      slug: "sydney",
      city: "Sydney",
      aliases: ["SYD"],
      popularity: 95,
    },
  ],
  "victoria-au": [
    {
      name: "Melbourne",
      slug: "melbourne",
      city: "Melbourne",
      aliases: ["MEL"],
      popularity: 92,
    },
  ],
  queensland: [
    {
      name: "Brisbane",
      slug: "brisbane",
      city: "Brisbane",
      aliases: ["BNE"],
      popularity: 84,
    },
    {
      name: "Gold Coast",
      slug: "gold-coast",
      city: "Gold Coast",
      aliases: [],
      popularity: 84,
    },
  ],

  // Canada
  ontario: [
    {
      name: "Toronto",
      slug: "toronto",
      city: "Toronto",
      aliases: ["YYZ"],
      popularity: 92,
    },
    {
      name: "Ottawa",
      slug: "ottawa",
      city: "Ottawa",
      aliases: [],
      popularity: 78,
    },
  ],
  "british-columbia": [
    {
      name: "Vancouver",
      slug: "vancouver",
      city: "Vancouver",
      aliases: ["YVR"],
      popularity: 90,
    },
  ],
  quebec: [
    {
      name: "Montreal",
      slug: "montreal",
      city: "Montreal",
      aliases: ["Montréal"],
      popularity: 84,
    },
  ],

  // Germany
  bavaria: [
    {
      name: "Munich",
      slug: "munich",
      city: "Munich",
      aliases: ["München"],
      popularity: 88,
    },
  ],
  "berlin-state": [
    {
      name: "Berlin",
      slug: "berlin",
      city: "Berlin",
      aliases: [],
      popularity: 88,
    },
  ],

  // Italy
  lazio: [
    {
      name: "Rome",
      slug: "rome",
      city: "Rome",
      aliases: ["Roma"],
      popularity: 96,
    },
  ],
  tuscany: [
    {
      name: "Florence",
      slug: "florence",
      city: "Florence",
      aliases: ["Firenze"],
      popularity: 90,
    },
    {
      name: "Pisa",
      slug: "pisa",
      city: "Pisa",
      aliases: [],
      popularity: 80,
    },
  ],
  lombardy: [
    {
      name: "Milan",
      slug: "milan",
      city: "Milan",
      aliases: ["Milano"],
      popularity: 90,
    },
  ],
  veneto: [
    {
      name: "Venice",
      slug: "venice",
      city: "Venice",
      aliases: ["Venezia"],
      popularity: 94,
    },
  ],

  // Spain
  catalonia: [
    {
      name: "Barcelona",
      slug: "barcelona",
      city: "Barcelona",
      aliases: ["BCN"],
      popularity: 94,
    },
  ],
  andalusia: [
    {
      name: "Seville",
      slug: "seville",
      city: "Seville",
      aliases: ["Sevilla"],
      popularity: 86,
    },
    {
      name: "Granada",
      slug: "granada",
      city: "Granada",
      aliases: [],
      popularity: 82,
    },
  ],
  "madrid-region": [
    {
      name: "Madrid",
      slug: "madrid",
      city: "Madrid",
      aliases: [],
      popularity: 90,
    },
  ],

  // Switzerland
  "zurich-canton": [
    {
      name: "Zurich",
      slug: "zurich",
      city: "Zurich",
      aliases: ["Zürich"],
      popularity: 86,
    },
  ],
  "geneva-canton": [
    {
      name: "Geneva",
      slug: "geneva",
      city: "Geneva",
      aliases: ["Genève"],
      popularity: 84,
    },
  ],
  "bern-canton": [
    {
      name: "Interlaken",
      slug: "interlaken",
      city: "Interlaken",
      aliases: [],
      popularity: 84,
    },
  ],

  // Egypt
  "cairo-governorate": [
    {
      name: "Cairo",
      slug: "cairo",
      city: "Cairo",
      aliases: ["Al Qahirah"],
      popularity: 86,
    },
  ],
  "red-sea-governorate": [
    {
      name: "Hurghada",
      slug: "hurghada",
      city: "Hurghada",
      aliases: [],
      popularity: 84,
    },
    {
      name: "Sharm El Sheikh",
      slug: "sharm-el-sheikh",
      city: "Sharm El Sheikh",
      aliases: ["Sharm", "Sharm el-Sheikh"],
      popularity: 84,
    },
  ],

  // Saudi Arabia
  "makkah-region": [
    {
      name: "Mecca",
      slug: "mecca",
      city: "Mecca",
      aliases: ["Makkah", "Makkah Al Mukarramah"],
      popularity: 88,
    },
    {
      name: "Jeddah",
      slug: "jeddah",
      city: "Jeddah",
      aliases: ["Jiddah"],
      popularity: 86,
    },
  ],
  "madinah-region": [
    {
      name: "Medina",
      slug: "medina",
      city: "Medina",
      aliases: ["Madinah", "Al Madinah"],
      popularity: 88,
    },
  ],
  "riyadh-region": [
    {
      name: "Riyadh",
      slug: "riyadh",
      city: "Riyadh",
      aliases: [],
      popularity: 84,
    },
  ],

  // Qatar
  "doha-municipality": [
    {
      name: "Doha",
      slug: "doha",
      city: "Doha",
      aliases: ["Ad Dawhah"],
      popularity: 84,
    },
  ],
  attica: [
    { name: "Athens", slug: "athens", city: "Athens", aliases: ["Athina"], popularity: 94 },
  ],
  crete: [
    { name: "Heraklion", slug: "heraklion", city: "Heraklion", aliases: ["Iraklion"], popularity: 82 },
  ],
  "lisbon-district": [
    { name: "Lisbon", slug: "lisbon", city: "Lisbon", aliases: ["Lisboa"], popularity: 92 },
  ],
  "porto-district": [
    { name: "Porto", slug: "porto", city: "Porto", aliases: ["Oporto"], popularity: 88 },
  ],
  "vienna-state": [
    { name: "Vienna", slug: "vienna", city: "Vienna", aliases: ["Wien"], popularity: 94 },
  ],
  "salzburg-state": [
    { name: "Salzburg", slug: "salzburg", city: "Salzburg", aliases: [], popularity: 88 },
  ],
  "north-holland": [
    { name: "Amsterdam", slug: "amsterdam", city: "Amsterdam", aliases: [], popularity: 96 },
  ],
  "south-holland": [
    { name: "Rotterdam", slug: "rotterdam", city: "Rotterdam", aliases: [], popularity: 88 },
  ],
  "seoul-special-city": [
    { name: "Seoul", slug: "seoul", city: "Seoul", aliases: [], popularity: 96 },
  ],
  "busan-metropolitan-city": [
    { name: "Busan", slug: "busan", city: "Busan", aliases: ["Pusan"], popularity: 88 },
  ],
  "jeju-province": [
    { name: "Jeju City", slug: "jeju-city", city: "Jeju City", aliases: ["Jeju-si"], popularity: 86 },
  ],
  "beijing-municipality": [
    { name: "Beijing", slug: "beijing", city: "Beijing", aliases: ["Peking"], popularity: 96 },
  ],
  "shanghai-municipality": [
    { name: "Shanghai", slug: "shanghai", city: "Shanghai", aliases: [], popularity: 96 },
  ],
  guangdong: [
    { name: "Shenzhen", slug: "shenzhen", city: "Shenzhen", aliases: [], popularity: 88 },
  ],
  "metro-manila": [
    { name: "Manila", slug: "manila", city: "Manila", aliases: ["Maynila"], popularity: 92 },
  ],
  "cebu-province": [
    { name: "Cebu City", slug: "cebu-city", city: "Cebu City", aliases: ["Cebu"], popularity: 88 },
  ],
  "muscat-governorate": [
    { name: "Muscat", slug: "muscat", city: "Muscat", aliases: ["Masqat"], popularity: 88 },
  ],
  "capital-governorate": [
    { name: "Manama", slug: "manama", city: "Manama", aliases: [], popularity: 86 },
  ],
  "nairobi-county": [
    { name: "Nairobi", slug: "nairobi", city: "Nairobi", aliases: [], popularity: 90 },
  ],
  "mombasa-county": [
    { name: "Mombasa", slug: "mombasa", city: "Mombasa", aliases: [], popularity: 86 },
  ],
};

// Areas keyed by citySlug
const AREAS = {
  "new-delhi": [
    {
      name: "Connaught Place",
      slug: "connaught-place",
      aliases: ["CP", "Rajiv Chowk"],
      popularity: 80,
    },
    { name: "Aerocity", slug: "aerocity", aliases: [], popularity: 78 },
    { name: "Karol Bagh", slug: "karol-bagh", aliases: [], popularity: 74 },
    { name: "Paharganj", slug: "paharganj", aliases: [], popularity: 72 },
    { name: "Saket", slug: "saket", aliases: [], popularity: 70 },
    { name: "Hauz Khas", slug: "hauz-khas", aliases: [], popularity: 72 },
    { name: "Chanakyapuri", slug: "chanakyapuri", aliases: [], popularity: 68 },
    { name: "Dwarka", slug: "dwarka-delhi", aliases: [], popularity: 68 },
    { name: "Rohini", slug: "rohini", aliases: [], popularity: 66 },
    {
      name: "Greater Kailash",
      slug: "greater-kailash",
      aliases: ["GK"],
      popularity: 68,
    },
  ],
  mumbai: [
    {
      name: "Andheri",
      slug: "andheri",
      aliases: ["Andheri East", "Andheri West"],
      popularity: 80,
    },
    { name: "Bandra", slug: "bandra", aliases: [], popularity: 80 },
    { name: "Colaba", slug: "colaba", aliases: [], popularity: 78 },
    {
      name: "BKC",
      slug: "bkc",
      aliases: ["Bandra Kurla Complex"],
      popularity: 76,
    },
    { name: "Juhu", slug: "juhu", aliases: [], popularity: 74 },
    { name: "Powai", slug: "powai", aliases: [], popularity: 72 },
    { name: "Lower Parel", slug: "lower-parel", aliases: [], popularity: 72 },
    {
      name: "Nariman Point",
      slug: "nariman-point",
      aliases: [],
      popularity: 70,
    },
    { name: "Worli", slug: "worli", aliases: [], popularity: 68 },
  ],
  bengaluru: [
    { name: "Whitefield", slug: "whitefield", aliases: [], popularity: 78 },
    { name: "Indiranagar", slug: "indiranagar", aliases: [], popularity: 78 },
    { name: "Koramangala", slug: "koramangala", aliases: [], popularity: 78 },
    {
      name: "MG Road",
      slug: "mg-road-bengaluru",
      aliases: ["Mahatma Gandhi Road"],
      popularity: 74,
    },
    {
      name: "Electronic City",
      slug: "electronic-city",
      aliases: ["E-City"],
      popularity: 72,
    },
    {
      name: "HSR Layout",
      slug: "hsr-layout",
      aliases: ["HSR"],
      popularity: 72,
    },
    { name: "Jayanagar", slug: "jayanagar", aliases: [], popularity: 68 },
    { name: "Marathahalli", slug: "marathahalli", aliases: [], popularity: 68 },
  ],
  chennai: [
    {
      name: "T. Nagar",
      slug: "t-nagar",
      aliases: ["T Nagar", "Thyagaraya Nagar"],
      popularity: 74,
    },
    { name: "Adyar", slug: "adyar", aliases: [], popularity: 72 },
    { name: "Nungambakkam", slug: "nungambakkam", aliases: [], popularity: 70 },
    { name: "Anna Nagar", slug: "anna-nagar", aliases: [], popularity: 70 },
    { name: "Velachery", slug: "velachery", aliases: [], popularity: 68 },
  ],
  kolkata: [
    {
      name: "Park Street",
      slug: "park-street",
      aliases: ["Mother Teresa Sarani"],
      popularity: 74,
    },
    {
      name: "Salt Lake",
      slug: "salt-lake",
      aliases: ["Bidhannagar"],
      popularity: 72,
    },
    { name: "New Town", slug: "new-town-kolkata", aliases: [], popularity: 68 },
    { name: "Ballygunge", slug: "ballygunge", aliases: [], popularity: 68 },
  ],
  jaipur: [
    { name: "Amer", slug: "amer", aliases: ["Amber"], popularity: 76 },
    {
      name: "Hawa Mahal Area",
      slug: "hawa-mahal-area",
      aliases: [],
      popularity: 74,
    },
    {
      name: "C-Scheme",
      slug: "c-scheme",
      aliases: ["Civil Lines"],
      popularity: 70,
    },
    {
      name: "Malviya Nagar",
      slug: "malviya-nagar-jaipur",
      aliases: [],
      popularity: 68,
    },
  ],
  goa: [],
  panaji: [
    { name: "Miramar", slug: "miramar", aliases: [], popularity: 70 },
    { name: "Dona Paula", slug: "dona-paula", aliases: [], popularity: 70 },
  ],
  kochi: [
    { name: "Fort Kochi", slug: "fort-kochi", aliases: [], popularity: 76 },
    { name: "Mattancherry", slug: "mattancherry", aliases: [], popularity: 70 },
    { name: "Ernakulam", slug: "ernakulam", aliases: [], popularity: 72 },
  ],
  kathmandu: [
    { name: "Thamel", slug: "thamel", aliases: [], popularity: 78 },
    { name: "Durbar Marg", slug: "durbar-marg", aliases: [], popularity: 72 },
  ],

  // UAE
  dubai: [
    {
      name: "Dubai Marina",
      slug: "dubai-marina",
      aliases: ["Marina"],
      popularity: 86,
    },
    {
      name: "Downtown Dubai",
      slug: "downtown-dubai",
      aliases: [],
      popularity: 86,
    },
    {
      name: "Palm Jumeirah",
      slug: "palm-jumeirah",
      aliases: ["The Palm"],
      popularity: 84,
    },
    { name: "Bur Dubai", slug: "bur-dubai", aliases: [], popularity: 78 },
    { name: "Deira", slug: "deira", aliases: [], popularity: 78 },
    { name: "Jumeirah", slug: "jumeirah", aliases: [], popularity: 76 },
    { name: "Business Bay", slug: "business-bay", aliases: [], popularity: 76 },
    {
      name: "JBR",
      slug: "jbr",
      aliases: ["Jumeirah Beach Residence"],
      popularity: 76,
    },
    { name: "Al Barsha", slug: "al-barsha", aliases: [], popularity: 72 },
    {
      name: "Dubai International Airport",
      slug: "dubai-international-airport",
      aliases: ["DXB"],
      popularity: 80,
    },
  ],
  "abu-dhabi": [
    {
      name: "Corniche",
      slug: "corniche-abu-dhabi",
      aliases: [],
      popularity: 74,
    },
    { name: "Yas Island", slug: "yas-island", aliases: [], popularity: 76 },
    {
      name: "Saadiyat Island",
      slug: "saadiyat-island",
      aliases: [],
      popularity: 72,
    },
  ],

  // USA
  "new-york-city": [
    { name: "Manhattan", slug: "manhattan", aliases: [], popularity: 90 },
    { name: "Brooklyn", slug: "brooklyn", aliases: [], popularity: 82 },
    { name: "Queens", slug: "queens", aliases: [], popularity: 76 },
    { name: "Times Square", slug: "times-square", aliases: [], popularity: 86 },
    {
      name: "JFK Airport",
      slug: "jfk-airport",
      aliases: ["John F. Kennedy International Airport", "JFK"],
      popularity: 82,
    },
    { name: "Midtown", slug: "midtown-nyc", aliases: [], popularity: 80 },
  ],
  "los-angeles": [
    { name: "Hollywood", slug: "hollywood", aliases: [], popularity: 84 },
    { name: "Santa Monica", slug: "santa-monica", aliases: [], popularity: 80 },
    {
      name: "Beverly Hills",
      slug: "beverly-hills",
      aliases: [],
      popularity: 80,
    },
    {
      name: "LAX Airport",
      slug: "lax-airport",
      aliases: ["Los Angeles International Airport", "LAX"],
      popularity: 80,
    },
    {
      name: "Downtown LA",
      slug: "downtown-la",
      aliases: ["DTLA"],
      popularity: 76,
    },
  ],
  "san-francisco": [
    {
      name: "Fisherman's Wharf",
      slug: "fishermans-wharf",
      aliases: [],
      popularity: 76,
    },
    {
      name: "Union Square",
      slug: "union-square-sf",
      aliases: [],
      popularity: 74,
    },
    {
      name: "SFO Airport",
      slug: "sfo-airport",
      aliases: ["San Francisco International Airport", "SFO"],
      popularity: 78,
    },
  ],
  miami: [
    {
      name: "South Beach",
      slug: "south-beach",
      aliases: ["SoBe"],
      popularity: 84,
    },
    { name: "Miami Beach", slug: "miami-beach", aliases: [], popularity: 82 },
    { name: "Brickell", slug: "brickell", aliases: [], popularity: 76 },
  ],
  orlando: [
    {
      name: "Walt Disney World",
      slug: "walt-disney-world",
      aliases: ["Disney World", "Disney"],
      popularity: 88,
    },
    {
      name: "Universal Orlando",
      slug: "universal-orlando",
      aliases: ["Universal Studios"],
      popularity: 84,
    },
    {
      name: "International Drive",
      slug: "international-drive",
      aliases: ["I-Drive"],
      popularity: 76,
    },
  ],
  "las-vegas": [
    {
      name: "The Strip",
      slug: "las-vegas-strip",
      aliases: ["Las Vegas Strip", "Strip"],
      popularity: 90,
    },
    {
      name: "Downtown Las Vegas",
      slug: "downtown-las-vegas",
      aliases: ["Fremont Street"],
      popularity: 76,
    },
    {
      name: "Harry Reid International Airport",
      slug: "las-airport",
      aliases: ["LAS", "McCarran"],
      popularity: 78,
    },
  ],

  // UK
  london: [
    { name: "Westminster", slug: "westminster", aliases: [], popularity: 84 },
    { name: "Soho", slug: "soho-london", aliases: [], popularity: 80 },
    { name: "Camden", slug: "camden", aliases: [], popularity: 78 },
    { name: "Shoreditch", slug: "shoreditch", aliases: [], popularity: 76 },
    {
      name: "Heathrow Airport",
      slug: "heathrow-airport",
      aliases: ["LHR", "London Heathrow"],
      popularity: 84,
    },
    { name: "Kensington", slug: "kensington", aliases: [], popularity: 76 },
    { name: "Mayfair", slug: "mayfair", aliases: [], popularity: 76 },
  ],

  // Singapore
  "singapore-city": [
    { name: "Marina Bay", slug: "marina-bay", aliases: [], popularity: 88 },
    {
      name: "Orchard Road",
      slug: "orchard-road",
      aliases: ["Orchard"],
      popularity: 84,
    },
    {
      name: "Sentosa",
      slug: "sentosa",
      aliases: ["Sentosa Island"],
      popularity: 82,
    },
    {
      name: "Chinatown",
      slug: "chinatown-singapore",
      aliases: [],
      popularity: 76,
    },
    {
      name: "Little India",
      slug: "little-india-singapore",
      aliases: [],
      popularity: 74,
    },
    {
      name: "Changi Airport",
      slug: "changi-airport",
      aliases: ["SIN", "Singapore Changi Airport"],
      popularity: 84,
    },
    { name: "Clarke Quay", slug: "clarke-quay", aliases: [], popularity: 74 },
  ],

  // Thailand
  bangkok: [
    { name: "Sukhumvit", slug: "sukhumvit", aliases: [], popularity: 82 },
    { name: "Silom", slug: "silom", aliases: [], popularity: 78 },
    {
      name: "Khao San Road",
      slug: "khao-san-road",
      aliases: ["Khaosan"],
      popularity: 80,
    },
    { name: "Siam", slug: "siam-bangkok", aliases: [], popularity: 78 },
    {
      name: "Suvarnabhumi Airport",
      slug: "suvarnabhumi-airport",
      aliases: ["BKK", "Bangkok Airport"],
      popularity: 80,
    },
  ],
  phuket: [
    {
      name: "Patong",
      slug: "patong",
      aliases: ["Patong Beach"],
      popularity: 84,
    },
    { name: "Karon", slug: "karon", aliases: [], popularity: 74 },
    { name: "Kata", slug: "kata", aliases: [], popularity: 74 },
  ],

  // Bali
  denpasar: [
    { name: "Sanur", slug: "sanur", aliases: [], popularity: 76 },
    {
      name: "Ngurah Rai Airport",
      slug: "bali-airport",
      aliases: ["DPS", "Denpasar Airport"],
      popularity: 80,
    },
  ],
  ubud: [
    { name: "Ubud Center", slug: "ubud-center", aliases: [], popularity: 76 },
  ],
  seminyak: [
    { name: "Petitenget", slug: "petitenget", aliases: [], popularity: 70 },
  ],

  // KL
  "kuala-lumpur": [
    {
      name: "Bukit Bintang",
      slug: "bukit-bintang",
      aliases: [],
      popularity: 82,
    },
    {
      name: "KLCC",
      slug: "klcc",
      aliases: ["Kuala Lumpur City Centre"],
      popularity: 84,
    },
    {
      name: "Chinatown KL",
      slug: "chinatown-kl",
      aliases: ["Petaling Street"],
      popularity: 74,
    },
  ],

  // Vietnam
  hanoi: [
    {
      name: "Old Quarter",
      slug: "old-quarter-hanoi",
      aliases: ["Hoan Kiem"],
      popularity: 82,
    },
    { name: "Ba Dinh", slug: "ba-dinh", aliases: [], popularity: 72 },
  ],
  "ho-chi-minh-city": [
    {
      name: "District 1",
      slug: "district-1-hcmc",
      aliases: ["D1"],
      popularity: 82,
    },
    {
      name: "District 3",
      slug: "district-3-hcmc",
      aliases: ["D3"],
      popularity: 72,
    },
  ],

  // Japan
  tokyo: [
    { name: "Shinjuku", slug: "shinjuku", aliases: [], popularity: 86 },
    { name: "Shibuya", slug: "shibuya", aliases: [], popularity: 86 },
    { name: "Ginza", slug: "ginza", aliases: [], popularity: 80 },
    { name: "Asakusa", slug: "asakusa", aliases: [], popularity: 80 },
    {
      name: "Tokyo Station",
      slug: "tokyo-station",
      aliases: [],
      popularity: 76,
    },
    {
      name: "Haneda Airport",
      slug: "haneda-airport",
      aliases: ["HND"],
      popularity: 80,
    },
    {
      name: "Narita Airport",
      slug: "narita-airport",
      aliases: ["NRT"],
      popularity: 78,
    },
  ],
  osaka: [
    { name: "Namba", slug: "namba", aliases: [], popularity: 82 },
    { name: "Umeda", slug: "umeda", aliases: [], popularity: 78 },
  ],

  // Paris
  paris: [
    {
      name: "Champs-Elysees",
      slug: "champs-elysees",
      aliases: ["Champs-Élysées"],
      popularity: 86,
    },
    { name: "Montmartre", slug: "montmartre", aliases: [], popularity: 82 },
    { name: "Le Marais", slug: "le-marais", aliases: [], popularity: 78 },
    {
      name: "Latin Quarter",
      slug: "latin-quarter",
      aliases: [],
      popularity: 78,
    },
    {
      name: "Charles de Gaulle Airport",
      slug: "cdg-airport",
      aliases: ["CDG", "Roissy"],
      popularity: 82,
    },
  ],

  // Rome
  rome: [
    { name: "Trastevere", slug: "trastevere", aliases: [], popularity: 78 },
    {
      name: "Termini",
      slug: "termini",
      aliases: ["Roma Termini"],
      popularity: 78,
    },
    {
      name: "Vatican",
      slug: "vatican",
      aliases: ["Vatican City"],
      popularity: 84,
    },
  ],

  // Barcelona
  barcelona: [
    {
      name: "La Rambla",
      slug: "la-rambla",
      aliases: ["Las Ramblas"],
      popularity: 82,
    },
    {
      name: "Gothic Quarter",
      slug: "gothic-quarter",
      aliases: ["Barri Gotic"],
      popularity: 80,
    },
    { name: "Eixample", slug: "eixample", aliases: [], popularity: 76 },
  ],

  // Istanbul
  istanbul: [
    {
      name: "Sultanahmet",
      slug: "sultanahmet",
      aliases: ["Old City"],
      popularity: 84,
    },
    {
      name: "Taksim",
      slug: "taksim",
      aliases: ["Taksim Square"],
      popularity: 80,
    },
    { name: "Kadikoy", slug: "kadikoy", aliases: ["Kadıköy"], popularity: 76 },
    {
      name: "Istanbul Airport",
      slug: "istanbul-airport",
      aliases: ["IST"],
      popularity: 80,
    },
  ],

  // Sydney
  sydney: [
    {
      name: "CBD",
      slug: "sydney-cbd",
      aliases: ["Central Business District"],
      popularity: 80,
    },
    { name: "Bondi", slug: "bondi", aliases: ["Bondi Beach"], popularity: 84 },
    { name: "Manly", slug: "manly", aliases: [], popularity: 76 },
    {
      name: "Sydney Airport",
      slug: "sydney-airport",
      aliases: ["SYD"],
      popularity: 80,
    },
  ],

  // Toronto
  toronto: [
    {
      name: "Downtown Toronto",
      slug: "downtown-toronto",
      aliases: [],
      popularity: 80,
    },
    {
      name: "Pearson Airport",
      slug: "toronto-pearson-airport",
      aliases: ["YYZ", "Toronto Pearson"],
      popularity: 80,
    },
  ],

  // Seoul-like not included; keep as needed.

  // Cairo
  cairo: [
    { name: "Giza", slug: "giza", aliases: ["Giza Plateau"], popularity: 84 },
    { name: "Zamalek", slug: "zamalek", aliases: [], popularity: 74 },
  ],
  // Mecca/Medina
  mecca: [
    {
      name: "Masjid al-Haram",
      slug: "masjid-al-haram",
      aliases: ["Haram", "Grand Mosque"],
      popularity: 88,
    },
  ],
  medina: [
    {
      name: "Al-Masjid an-Nabawi",
      slug: "al-masjid-an-nabawi",
      aliases: ["Prophet's Mosque"],
      popularity: 88,
    },
  ],

  // Doha
  doha: [
    { name: "West Bay", slug: "west-bay", aliases: [], popularity: 76 },
    { name: "Souq Waqif", slug: "souq-waqif", aliases: [], popularity: 76 },
    {
      name: "Hamad International Airport",
      slug: "doha-airport",
      aliases: ["DOH", "Hamad Airport"],
      popularity: 78,
    },
  ],
  athens: [
    { name: "Acropolis", slug: "acropolis-area", aliases: [], popularity: 92 },
    { name: "Plaka", slug: "plaka", aliases: [], popularity: 84 },
  ],
  lisbon: [
    { name: "Baixa", slug: "baixa", aliases: ["Downtown Lisbon"], popularity: 82 },
    { name: "Belem", slug: "belem", aliases: ["Belém"], popularity: 86 },
  ],
  porto: [
    { name: "Ribeira", slug: "ribeira", aliases: ["Porto Old Town"], popularity: 86 },
  ],
  vienna: [
    { name: "Innere Stadt", slug: "innere-stadt", aliases: ["Vienna Inner City"], popularity: 90 },
  ],
  amsterdam: [
    { name: "De Wallen", slug: "de-wallen", aliases: ["Red Light District"], popularity: 84 },
    { name: "Museum Quarter", slug: "museum-quarter", aliases: ["Museumplein"], popularity: 86 },
  ],
  seoul: [
    { name: "Myeongdong", slug: "myeongdong", aliases: [], popularity: 88 },
    { name: "Gangnam", slug: "gangnam", aliases: [], popularity: 86 },
  ],
  beijing: [
    { name: "Dongcheng", slug: "dongcheng", aliases: ["Dongcheng District"], popularity: 88 },
  ],
  shanghai: [
    { name: "The Bund", slug: "the-bund-area", aliases: ["Waitan"], popularity: 92 },
    { name: "Pudong", slug: "pudong", aliases: [], popularity: 88 },
  ],
  shenzhen: [
    { name: "Nanshan", slug: "nanshan", aliases: ["Nanshan District"], popularity: 82 },
  ],
  manila: [
    { name: "Ermita", slug: "ermita", aliases: [], popularity: 78 },
    { name: "Malate", slug: "malate", aliases: [], popularity: 78 },
  ],
  muscat: [
    { name: "Muttrah", slug: "muttrah", aliases: ["Matrah"], popularity: 82 },
  ],
  manama: [
    { name: "Bahrain Bay", slug: "bahrain-bay", aliases: [], popularity: 80 },
  ],
  nairobi: [
    { name: "Westlands", slug: "westlands", aliases: [], popularity: 84 },
  ],
};

// Landmarks keyed by citySlug
const LANDMARKS = {
  "new-delhi": [
    { name: "India Gate", slug: "india-gate", aliases: [], popularity: 86 },
    {
      name: "Qutub Minar",
      slug: "qutub-minar",
      aliases: ["Qutb Minar"],
      popularity: 84,
    },
    { name: "Lotus Temple", slug: "lotus-temple", aliases: [], popularity: 82 },
    {
      name: "Red Fort",
      slug: "red-fort",
      aliases: ["Lal Qila"],
      popularity: 84,
    },
    {
      name: "Humayun's Tomb",
      slug: "humayuns-tomb",
      aliases: [],
      popularity: 80,
    },
    {
      name: "Akshardham Temple",
      slug: "akshardham-temple",
      aliases: ["Swaminarayan Akshardham"],
      popularity: 80,
    },
  ],
  agra: [
    { name: "Taj Mahal", slug: "taj-mahal", aliases: [], popularity: 100 },
    { name: "Agra Fort", slug: "agra-fort", aliases: [], popularity: 84 },
  ],
  mumbai: [
    {
      name: "Gateway of India",
      slug: "gateway-of-india",
      aliases: [],
      popularity: 88,
    },
    {
      name: "Marine Drive",
      slug: "marine-drive",
      aliases: ["Queen's Necklace"],
      popularity: 84,
    },
    {
      name: "Elephanta Caves",
      slug: "elephanta-caves",
      aliases: [],
      popularity: 80,
    },
  ],
  jaipur: [
    {
      name: "Amber Fort",
      slug: "amber-fort",
      aliases: ["Amer Fort"],
      popularity: 90,
    },
    {
      name: "Hawa Mahal",
      slug: "hawa-mahal",
      aliases: ["Palace of Winds"],
      popularity: 86,
    },
    {
      name: "City Palace Jaipur",
      slug: "city-palace-jaipur",
      aliases: [],
      popularity: 82,
    },
  ],
  udaipur: [
    {
      name: "City Palace Udaipur",
      slug: "city-palace-udaipur",
      aliases: [],
      popularity: 84,
    },
    { name: "Lake Pichola", slug: "lake-pichola", aliases: [], popularity: 84 },
  ],
  varanasi: [
    {
      name: "Kashi Vishwanath Temple",
      slug: "kashi-vishwanath-temple",
      aliases: [],
      popularity: 84,
    },
    {
      name: "Dashashwamedh Ghat",
      slug: "dashashwamedh-ghat",
      aliases: [],
      popularity: 82,
    },
  ],
  amritsar: [
    {
      name: "Golden Temple",
      slug: "golden-temple",
      aliases: ["Harmandir Sahib"],
      popularity: 92,
    },
    {
      name: "Jallianwala Bagh",
      slug: "jallianwala-bagh",
      aliases: [],
      popularity: 76,
    },
  ],
  kochi: [
    {
      name: "Chinese Fishing Nets",
      slug: "chinese-fishing-nets",
      aliases: [],
      popularity: 76,
    },
  ],
  thiruvananthapuram: [
    {
      name: "Padmanabhaswamy Temple",
      slug: "padmanabhaswamy-temple",
      aliases: [],
      popularity: 80,
    },
  ],
  bengaluru: [
    {
      name: "Lalbagh Botanical Garden",
      slug: "lalbagh",
      aliases: ["Lalbagh"],
      popularity: 78,
    },
    {
      name: "Bangalore Palace",
      slug: "bangalore-palace",
      aliases: [],
      popularity: 74,
    },
  ],
  hyderabad: [
    { name: "Charminar", slug: "charminar", aliases: [], popularity: 86 },
    {
      name: "Golconda Fort",
      slug: "golconda-fort",
      aliases: [],
      popularity: 80,
    },
  ],
  chennai: [
    { name: "Marina Beach", slug: "marina-beach", aliases: [], popularity: 80 },
    {
      name: "Kapaleeshwarar Temple",
      slug: "kapaleeshwarar-temple",
      aliases: [],
      popularity: 76,
    },
  ],
  kolkata: [
    {
      name: "Victoria Memorial",
      slug: "victoria-memorial",
      aliases: [],
      popularity: 84,
    },
    {
      name: "Howrah Bridge",
      slug: "howrah-bridge",
      aliases: ["Rabindra Setu"],
      popularity: 80,
    },
  ],

  // Dubai
  dubai: [
    {
      name: "Burj Khalifa",
      slug: "burj-khalifa",
      aliases: [],
      popularity: 100,
    },
    {
      name: "Dubai Mall",
      slug: "dubai-mall",
      aliases: ["The Dubai Mall"],
      popularity: 90,
    },
    { name: "Burj Al Arab", slug: "burj-al-arab", aliases: [], popularity: 88 },
    {
      name: "Dubai Fountain",
      slug: "dubai-fountain",
      aliases: [],
      popularity: 84,
    },
    { name: "Dubai Frame", slug: "dubai-frame", aliases: [], popularity: 80 },
    {
      name: "Museum of the Future",
      slug: "museum-of-the-future",
      aliases: [],
      popularity: 82,
    },
  ],
  "abu-dhabi": [
    {
      name: "Sheikh Zayed Grand Mosque",
      slug: "sheikh-zayed-grand-mosque",
      aliases: ["Grand Mosque Abu Dhabi"],
      popularity: 92,
    },
    {
      name: "Louvre Abu Dhabi",
      slug: "louvre-abu-dhabi",
      aliases: [],
      popularity: 84,
    },
    {
      name: "Ferrari World",
      slug: "ferrari-world",
      aliases: [],
      popularity: 82,
    },
  ],

  // USA
  "new-york-city": [
    {
      name: "Statue of Liberty",
      slug: "statue-of-liberty",
      aliases: [],
      popularity: 94,
    },
    {
      name: "Empire State Building",
      slug: "empire-state-building",
      aliases: [],
      popularity: 90,
    },
    { name: "Central Park", slug: "central-park", aliases: [], popularity: 90 },
    {
      name: "Brooklyn Bridge",
      slug: "brooklyn-bridge",
      aliases: [],
      popularity: 86,
    },
    {
      name: "Rockefeller Center",
      slug: "rockefeller-center",
      aliases: [],
      popularity: 82,
    },
  ],
  "los-angeles": [
    {
      name: "Hollywood Sign",
      slug: "hollywood-sign",
      aliases: [],
      popularity: 90,
    },
    {
      name: "Universal Studios Hollywood",
      slug: "universal-studios-hollywood",
      aliases: [],
      popularity: 88,
    },
    {
      name: "Santa Monica Pier",
      slug: "santa-monica-pier",
      aliases: [],
      popularity: 84,
    },
  ],
  orlando: [
    {
      name: "Magic Kingdom",
      slug: "magic-kingdom",
      aliases: [],
      popularity: 90,
    },
    { name: "Epcot", slug: "epcot", aliases: [], popularity: 84 },
    {
      name: "SeaWorld Orlando",
      slug: "seaworld-orlando",
      aliases: [],
      popularity: 80,
    },
  ],
  "san-francisco": [
    {
      name: "Golden Gate Bridge",
      slug: "golden-gate-bridge",
      aliases: [],
      popularity: 94,
    },
    {
      name: "Alcatraz Island",
      slug: "alcatraz-island",
      aliases: ["Alcatraz"],
      popularity: 86,
    },
    { name: "Pier 39", slug: "pier-39", aliases: [], popularity: 82 },
  ],

  // UK
  london: [
    {
      name: "Big Ben",
      slug: "big-ben",
      aliases: ["Elizabeth Tower"],
      popularity: 92,
    },
    { name: "London Eye", slug: "london-eye", aliases: [], popularity: 90 },
    {
      name: "Tower of London",
      slug: "tower-of-london",
      aliases: [],
      popularity: 88,
    },
    {
      name: "Buckingham Palace",
      slug: "buckingham-palace",
      aliases: [],
      popularity: 88,
    },
    {
      name: "British Museum",
      slug: "british-museum",
      aliases: [],
      popularity: 86,
    },
    { name: "Tower Bridge", slug: "tower-bridge", aliases: [], popularity: 86 },
  ],

  // Singapore
  "singapore-city": [
    {
      name: "Marina Bay Sands",
      slug: "marina-bay-sands",
      aliases: ["MBS"],
      popularity: 94,
    },
    {
      name: "Gardens by the Bay",
      slug: "gardens-by-the-bay",
      aliases: [],
      popularity: 90,
    },
    {
      name: "Merlion",
      slug: "merlion",
      aliases: ["Merlion Park"],
      popularity: 86,
    },
    {
      name: "Universal Studios Singapore",
      slug: "universal-studios-singapore",
      aliases: [],
      popularity: 86,
    },
  ],

  // Thailand
  bangkok: [
    {
      name: "Grand Palace",
      slug: "grand-palace-bangkok",
      aliases: [],
      popularity: 90,
    },
    {
      name: "Wat Arun",
      slug: "wat-arun",
      aliases: ["Temple of Dawn"],
      popularity: 86,
    },
    {
      name: "Wat Pho",
      slug: "wat-pho",
      aliases: ["Temple of the Reclining Buddha"],
      popularity: 86,
    },
  ],
  phuket: [
    {
      name: "Big Buddha Phuket",
      slug: "big-buddha-phuket",
      aliases: [],
      popularity: 82,
    },
    {
      name: "Phi Phi Islands",
      slug: "phi-phi-islands",
      aliases: ["Koh Phi Phi"],
      popularity: 90,
    },
  ],

  // Bali
  denpasar: [
    { name: "Tanah Lot", slug: "tanah-lot", aliases: [], popularity: 84 },
  ],
  ubud: [
    {
      name: "Tegallalang Rice Terraces",
      slug: "tegallalang-rice-terraces",
      aliases: [],
      popularity: 86,
    },
    {
      name: "Monkey Forest",
      slug: "monkey-forest-ubud",
      aliases: ["Sacred Monkey Forest Sanctuary"],
      popularity: 84,
    },
  ],

  // KL
  "kuala-lumpur": [
    {
      name: "Petronas Twin Towers",
      slug: "petronas-twin-towers",
      aliases: ["KLCC Towers"],
      popularity: 94,
    },
    { name: "Batu Caves", slug: "batu-caves", aliases: [], popularity: 86 },
  ],

  // Vietnam
  hanoi: [
    {
      name: "Hoan Kiem Lake",
      slug: "hoan-kiem-lake",
      aliases: [],
      popularity: 84,
    },
  ],
  "ho-chi-minh-city": [
    {
      name: "War Remnants Museum",
      slug: "war-remnants-museum",
      aliases: [],
      popularity: 80,
    },
  ],

  // Japan
  tokyo: [
    { name: "Tokyo Tower", slug: "tokyo-tower", aliases: [], popularity: 88 },
    {
      name: "Tokyo Skytree",
      slug: "tokyo-skytree",
      aliases: [],
      popularity: 86,
    },
    {
      name: "Senso-ji Temple",
      slug: "senso-ji-temple",
      aliases: ["Sensoji"],
      popularity: 84,
    },
    { name: "Meiji Shrine", slug: "meiji-shrine", aliases: [], popularity: 80 },
  ],
  osaka: [
    { name: "Osaka Castle", slug: "osaka-castle", aliases: [], popularity: 86 },
    {
      name: "Universal Studios Japan",
      slug: "universal-studios-japan",
      aliases: ["USJ"],
      popularity: 88,
    },
  ],
  kyoto: [
    {
      name: "Fushimi Inari Shrine",
      slug: "fushimi-inari-shrine",
      aliases: ["Fushimi Inari Taisha"],
      popularity: 90,
    },
    {
      name: "Kinkaku-ji",
      slug: "kinkaku-ji",
      aliases: ["Golden Pavilion"],
      popularity: 86,
    },
  ],

  // Paris
  paris: [
    {
      name: "Eiffel Tower",
      slug: "eiffel-tower",
      aliases: [],
      popularity: 100,
    },
    {
      name: "Louvre Museum",
      slug: "louvre-museum",
      aliases: ["Musee du Louvre"],
      popularity: 94,
    },
    {
      name: "Notre-Dame de Paris",
      slug: "notre-dame-de-paris",
      aliases: ["Notre Dame"],
      popularity: 88,
    },
    {
      name: "Arc de Triomphe",
      slug: "arc-de-triomphe",
      aliases: [],
      popularity: 86,
    },
    {
      name: "Sacred Heart Basilica",
      slug: "sacred-heart-basilica",
      aliases: ["Sacre-Coeur"],
      popularity: 84,
    },
  ],
  rome: [
    { name: "Colosseum", slug: "colosseum", aliases: [], popularity: 100 },
    {
      name: "Trevi Fountain",
      slug: "trevi-fountain",
      aliases: ["Fontana di Trevi"],
      popularity: 94,
    },
    { name: "Pantheon", slug: "pantheon-rome", aliases: [], popularity: 86 },
    {
      name: "St. Peter's Basilica",
      slug: "st-peters-basilica",
      aliases: ["Vatican Basilica"],
      popularity: 90,
    },
  ],
  florence: [
    {
      name: "Uffizi Gallery",
      slug: "uffizi-gallery",
      aliases: ["Galleria degli Uffizi"],
      popularity: 88,
    },
    {
      name: "Duomo di Firenze",
      slug: "duomo-di-firenze",
      aliases: ["Florence Cathedral"],
      popularity: 88,
    },
  ],
  venice: [
    {
      name: "St. Mark's Square",
      slug: "st-marks-square",
      aliases: ["Piazza San Marco"],
      popularity: 88,
    },
    {
      name: "Rialto Bridge",
      slug: "rialto-bridge",
      aliases: ["Ponte di Rialto"],
      popularity: 84,
    },
  ],
  milan: [
    {
      name: "Duomo di Milano",
      slug: "duomo-di-milano",
      aliases: ["Milan Cathedral"],
      popularity: 86,
    },
    {
      name: "The Last Supper",
      slug: "the-last-supper",
      aliases: ["Cenacolo Vinciano"],
      popularity: 82,
    },
  ],

  // Barcelona
  barcelona: [
    {
      name: "Sagrada Familia",
      slug: "sagrada-familia",
      aliases: [],
      popularity: 98,
    },
    {
      name: "Park Guell",
      slug: "park-guell",
      aliases: ["Parc Güell"],
      popularity: 90,
    },
    { name: "Camp Nou", slug: "camp-nou", aliases: [], popularity: 86 },
    {
      name: "La Rambla",
      slug: "la-rambla-landmark",
      aliases: [],
      popularity: 82,
    },
  ],
  madrid: [
    {
      name: "Plaza Mayor",
      slug: "plaza-mayor-madrid",
      aliases: [],
      popularity: 82,
    },
    {
      name: "Royal Palace of Madrid",
      slug: "royal-palace-madrid",
      aliases: [],
      popularity: 82,
    },
  ],

  // Istanbul
  istanbul: [
    {
      name: "Hagia Sophia",
      slug: "hagia-sophia",
      aliases: ["Ayasofya"],
      popularity: 96,
    },
    {
      name: "Blue Mosque",
      slug: "blue-mosque",
      aliases: ["Sultan Ahmed Mosque"],
      popularity: 90,
    },
    {
      name: "Topkapi Palace",
      slug: "topkapi-palace",
      aliases: ["Topkapı Palace"],
      popularity: 86,
    },
    { name: "Galata Tower", slug: "galata-tower", aliases: [], popularity: 82 },
  ],
  goreme: [
    {
      name: "Goreme National Park",
      slug: "goreme-national-park",
      aliases: [],
      popularity: 82,
    },
  ],

  // Australia
  sydney: [
    {
      name: "Sydney Opera House",
      slug: "sydney-opera-house",
      aliases: [],
      popularity: 98,
    },
    {
      name: "Sydney Harbour Bridge",
      slug: "sydney-harbour-bridge",
      aliases: ["The Coathanger"],
      popularity: 90,
    },
  ],
  melbourne: [
    {
      name: "Flinders Street Station",
      slug: "flinders-street-station",
      aliases: [],
      popularity: 82,
    },
  ],
  "gold-coast": [
    {
      name: "Warner Bros. Movie World",
      slug: "warner-bros-movie-world",
      aliases: [],
      popularity: 86,
    },
  ],

  // Canada
  vancouver: [
    { name: "Stanley Park", slug: "stanley-park", aliases: [], popularity: 84 },
  ],
  toronto: [
    { name: "CN Tower", slug: "cn-tower", aliases: [], popularity: 90 },
    {
      name: "Niagara Falls",
      slug: "niagara-falls",
      aliases: [],
      popularity: 94,
    },
  ],

  // Germany
  berlin: [
    {
      name: "Brandenburg Gate",
      slug: "brandenburg-gate",
      aliases: ["Brandenburger Tor"],
      popularity: 92,
    },
    {
      name: "Berlin Wall",
      slug: "berlin-wall",
      aliases: ["East Side Gallery"],
      popularity: 86,
    },
  ],
  munich: [
    { name: "Marienplatz", slug: "marienplatz", aliases: [], popularity: 82 },
  ],

  // Switzerland
  interlaken: [
    {
      name: "Jungfraujoch",
      slug: "jungfraujoch",
      aliases: ["Top of Europe"],
      popularity: 88,
    },
  ],
  zurich: [
    { name: "Lake Zurich", slug: "lake-zurich", aliases: [], popularity: 80 },
  ],

  // Egypt
  cairo: [
    {
      name: "Pyramids of Giza",
      slug: "pyramids-of-giza",
      aliases: ["Giza Pyramids"],
      popularity: 100,
    },
    {
      name: "Egyptian Museum",
      slug: "egyptian-museum",
      aliases: ["Cairo Museum"],
      popularity: 90,
    },
    {
      name: "Sphinx",
      slug: "sphinx",
      aliases: ["Great Sphinx of Giza"],
      popularity: 92,
    },
  ],
  hurghada: [
    {
      name: "Hurghada Marina",
      slug: "hurghada-marina",
      aliases: [],
      popularity: 78,
    },
  ],

  // Saudi
  mecca: [{ name: "Kaaba", slug: "kaaba", aliases: [], popularity: 100 }],
  medina: [
    { name: "Quba Mosque", slug: "quba-mosque", aliases: [], popularity: 80 },
  ],
  riyadh: [
    {
      name: "Kingdom Centre",
      slug: "kingdom-centre",
      aliases: ["Kingdom Tower"],
      popularity: 80,
    },
  ],

  // Doha
  doha: [
    {
      name: "Museum of Islamic Art",
      slug: "museum-of-islamic-art",
      aliases: ["MIA Doha"],
      popularity: 82,
    },
    {
      name: "Souq Waqif",
      slug: "souq-waqif-landmark",
      aliases: [],
      popularity: 78,
    },
  ],
  athens: [
    { name: "Acropolis of Athens", slug: "acropolis-of-athens", aliases: ["Parthenon"], popularity: 98 },
    { name: "Temple of Olympian Zeus", slug: "temple-of-olympian-zeus", aliases: [], popularity: 82 },
  ],
  heraklion: [
    { name: "Palace of Knossos", slug: "palace-of-knossos", aliases: ["Knossos"], popularity: 92 },
  ],
  lisbon: [
    { name: "Belem Tower", slug: "belem-tower", aliases: ["Torre de Belem"], popularity: 90 },
    { name: "Jerónimos Monastery", slug: "jeronimos-monastery", aliases: ["Mosteiro dos Jeronimos"], popularity: 88 },
  ],
  porto: [
    { name: "Dom Luis I Bridge", slug: "dom-luis-i-bridge", aliases: ["Luis I Bridge"], popularity: 90 },
  ],
  vienna: [
    { name: "Schonbrunn Palace", slug: "schonbrunn-palace", aliases: ["Schönbrunn"], popularity: 92 },
  ],
  salzburg: [
    { name: "Hohensalzburg Fortress", slug: "hohensalzburg-fortress", aliases: [], popularity: 88 },
  ],
  amsterdam: [
    { name: "Anne Frank House", slug: "anne-frank-house", aliases: [], popularity: 94 },
    { name: "Rijksmuseum", slug: "rijksmuseum", aliases: [], popularity: 92 },
  ],
  rotterdam: [
    { name: "Erasmus Bridge", slug: "erasmus-bridge", aliases: [], popularity: 84 },
  ],
  seoul: [
    { name: "Gyeongbokgung Palace", slug: "gyeongbokgung-palace", aliases: [], popularity: 94 },
    { name: "N Seoul Tower", slug: "n-seoul-tower", aliases: ["Namsan Tower"], popularity: 90 },
  ],
  busan: [
    { name: "Haeundae Beach", slug: "haeundae-beach", aliases: [], popularity: 90 },
  ],
  "jeju-city": [
    { name: "Hallasan National Park", slug: "hallasan-national-park", aliases: ["Hallasan"], popularity: 92 },
  ],
  beijing: [
    { name: "Forbidden City", slug: "forbidden-city", aliases: ["Palace Museum"], popularity: 98 },
    { name: "Great Wall of China", slug: "great-wall-beijing", aliases: ["Badaling"], popularity: 100 },
  ],
  shanghai: [
    { name: "The Bund", slug: "the-bund-landmark", aliases: ["Shanghai Waterfront"], popularity: 94 },
  ],
  shenzhen: [
    { name: "Window of the World", slug: "window-of-the-world", aliases: [], popularity: 82 },
  ],
  manila: [
    { name: "Fort Santiago", slug: "fort-santiago", aliases: [], popularity: 88 },
  ],
  "cebu-city": [
    { name: "Magellan's Cross", slug: "magellans-cross", aliases: [], popularity: 86 },
  ],
  muscat: [
    { name: "Sultan Qaboos Grand Mosque", slug: "sultan-qaboos-grand-mosque", aliases: [], popularity: 94 },
  ],
  manama: [
    { name: "Bahrain Fort", slug: "bahrain-fort", aliases: ["Qal'at al-Bahrain"], popularity: 88 },
  ],
  nairobi: [
    { name: "Nairobi National Park", slug: "nairobi-national-park", aliases: [], popularity: 92 },
  ],
  mombasa: [
    { name: "Fort Jesus", slug: "fort-jesus", aliases: [], popularity: 88 },
  ],
};

// ---------- SEEDING ----------

async function seedCountriesAndStates() {
  const countryBySlug = {};
  for (const c of COUNTRIES) {
    const doc = await upsertDestination({
      name: c.name,
      slug: c.slug,
      type: "country",
      country: c.country,
      countryCode: c.countryCode,
      aliases: c.aliases,
      popularity: c.popularity,
    });
    countryBySlug[c.slug] = doc;
  }

  const stateBySlug = {};
  for (const [countrySlug, states] of Object.entries(STATES)) {
    const country = countryBySlug[countrySlug];
    if (!country) continue;
    for (const s of states) {
      const doc = await upsertDestination({
        name: s.name,
        slug: s.slug,
        type: "state",
        parentId: country._id,
        country: country.country,
        countryCode: country.countryCode,
        state: s.state,
        aliases: s.aliases,
        popularity: s.popularity,
      });
      stateBySlug[s.slug] = doc;
    }
  }
  return { countryBySlug, stateBySlug };
}

async function seedCities(stateBySlug, countryBySlug) {
  const cityBySlug = {};
  for (const [stateSlug, cities] of Object.entries(CITIES)) {
    const state = stateBySlug[stateSlug];
    const country = state
      ? countryBySlug[
          Object.keys(countryBySlug).find((slug) =>
            countryBySlug[slug]._id.equals(state.parentId),
          )
        ]
      : countryBySlug[stateSlug]; // fallback: country-as-city (e.g. singapore)

    if (!state && !country) continue;

    for (const c of cities) {
      const doc = await upsertDestination({
        name: c.name,
        slug: c.slug,
        type: "city",
        parentId: state?._id || country._id,
        country: (state ? country?.country : country?.country) || "",
        countryCode:
          (state ? country?.countryCode : country?.countryCode) || "",
        state: state?.state || "",
        city: c.city,
        aliases: c.aliases,
        popularity: c.popularity,
      });
      cityBySlug[c.slug] = doc;
    }
  }
  return cityBySlug;
}

async function seedAreas(cityBySlug) {
  for (const [citySlug, areas] of Object.entries(AREAS)) {
    const city = cityBySlug[citySlug];
    if (!city) continue;
    for (const a of areas) {
      await upsertDestination({
        name: a.name,
        slug: a.slug,
        type: "area",
        parentId: city._id,
        country: city.country,
        countryCode: city.countryCode,
        state: city.state,
        city: city.city,
        aliases: a.aliases,
        popularity: a.popularity,
      });
    }
  }
}

async function seedLandmarks(cityBySlug) {
  for (const [citySlug, landmarks] of Object.entries(LANDMARKS)) {
    const city = cityBySlug[citySlug];
    if (!city) continue;
    for (const l of landmarks) {
      await upsertDestination({
        name: l.name,
        slug: l.slug,
        type: "landmark",
        parentId: city._id,
        country: city.country,
        countryCode: city.countryCode,
        state: city.state,
        city: city.city,
        aliases: l.aliases,
        popularity: l.popularity,
      });
    }
  }
}

async function backfillHotels() {
  const hotelSchema = new mongoose.Schema({
    name: String,
    normalizedName: String,
    destinationId: mongoose.Schema.Types.ObjectId,
    address: {
      city: String,
      state: String,
      country: String,
    },
  });
  const Hotel = mongoose.models.Hotel || mongoose.model("Hotel", hotelSchema);

  // Backfill normalizedName
  const hotels = await Hotel.find({
    $or: [{ normalizedName: { $exists: false } }, { normalizedName: "" }],
  }).select("_id name");

  for (const hotel of hotels) {
    await Hotel.updateOne(
      { _id: hotel._id },
      { $set: { normalizedName: normalize(hotel.name || "") } },
    );
  }

  // Backfill destinationId from city
  const cityHotels = await Hotel.find({
    $or: [{ destinationId: null }, { destinationId: { $exists: false } }],
  }).select("_id address");

  for (const hotel of cityHotels) {
    const city = hotel.address?.city?.trim();
    if (!city) continue;
    const destination = await Destination.findOne({
      isActive: true,
      type: { $in: ["city", "area"] },
      $or: [{ normalizedName: normalize(city) }, { aliases: normalize(city) }],
    }).select("_id");

    if (destination) {
      await Hotel.updateOne(
        { _id: hotel._id },
        { $set: { destinationId: destination._id } },
      );
    }
  }
}

async function main() {
  await mongoose.connect(uri);

  console.log("Seeding countries and states...");
  const { countryBySlug, stateBySlug } = await seedCountriesAndStates();

  console.log("Seeding cities...");
  const cityBySlug = await seedCities(stateBySlug, countryBySlug);

  console.log("Seeding areas...");
  await seedAreas(cityBySlug);

  console.log("Seeding landmarks...");
  await seedLandmarks(cityBySlug);

  console.log("Backfilling hotels...");
  await backfillHotels();

  console.log(
    `Destination seed completed. Countries: ${Object.keys(countryBySlug).length}, ` +
      `States: ${Object.keys(stateBySlug).length}, Cities: ${Object.keys(cityBySlug).length}`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
