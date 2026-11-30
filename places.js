/*
 * ==========================================================================
 *  TASHKENT STUDY PLACES: LOCATION DATA
 * ==========================================================================
 *  This is the only file you need to edit to change location information.
 *
 *  Status values used by the website:
 *    wifi.status / power.status : "available" | "limited" | "not-available" | "needs-confirmation"
 *    noise.level                : "quiet" | "moderate" | "busy" | "needs-confirmation"
 *    budget.minPrice            : lowest starting price in UZS (used for sorting & budget filter)
 *    budget.free                : true if the place is free (shows "Free" / "Free for students")
 *
 *  Any field set to null is shown on the website as "Needs confirmation".
 *  additional: [] (an empty list) means "nothing to add": the section is hidden.
 *  For places without offers, promotions uses the standard wording:
 *    "No special discounts, loyalty programmes, or promotions currently known." 
 *
 *  Photos live in images/<slug>/1.jpg, 2.jpg ... (1.jpg is the main photo),
 *  with matching small versions 1-thumb.jpg, 2-thumb.jpg ...
 *  "photos" is the number of photos in that folder.
 *
 *  mapQuery is what Google Maps searches for when the place is selected.
 *  All 11 queries were checked in Google Maps (Nov 2026) and each shows a pin.
 *  Yess! Coffee and B&B Coffee are pinned by street address, because Google
 *  doesn't list those exact branches by name.
 *  If Google picks the wrong spot, add  coords: [latitude, longitude]
 *  and the map will use those exact coordinates instead.
 * ==========================================================================
 */

window.SITE_CONFIG = {
  // Paste your Google My Maps map ID here to show all 11 numbered markers
  // in the "All locations" view. See README.md → "Step 2: Google My Maps".
  // Example: if your My Maps link is
  //   https://www.google.com/maps/d/edit?mid=1AbCdEfGhIjK&usp=sharing
  // then the ID is  1AbCdEfGhIjK
  myMapsId: "",

  // Initial map view (centre of Tashkent) used when no My Maps ID is set.
  center: [41.3111, 69.2797],
  zoom: 12
};

window.PLACES = [
  {
    id: 1,
    slug: "safia",
    name: "Safia Cafe & Bakery",
    type: "Cafe & bakery",
    shortDescription: "Comfortable seating and outlets near seats. Best for short visits, group catch-ups and project discussions.",
    addresses: [
      "Tashkent City Mall: 7 Batyr Zakirov Street, Tashkent",
      "8/1 Islam Karimov Street, Tashkent (Drujba area)",
      "Other nearby branches may also be considered."
    ],
    mapQuery: "Safia, Tashkent City Mall, Tashkent",
    budget: {
      label: "~60,000 UZS",
      text: "Approximately 60,000 UZS per person for a snack and a drink. Drinks start at around 40,000 UZS.",
      minPrice: 40000,
      free: false
    },
    environment: "Suitable for individual study and short work sessions. Visitors can also have a snack, meal, or drink while working.",
    noise: { level: "busy", text: "Varies by branch. Can become noisy during lunch and dinner hours, especially at central locations." },
    wifi: { status: "available", text: "Available." },
    power: { status: "available", text: "Available next to some seats." },
    hours: {
      status: "known",
      lines: [
        "Tashkent City Mall branch: 08:00–22:00",
        "Islam Karimov Street branch: Open 24/7",
        "Safia has 38 branches operating 24/7"
      ]
    },
    crowd: "Central branches may become crowded during busy hours.",
    promotions: [
      "No special student discounts.",
      "The mobile app has a loyalty programme where customers can collect bonus points.",
      "After registering in the app and making the first purchase, customers can receive a free coffee.",
      "Other promotions and combo offers are available through the app."
    ],
    additional: [
      "Seating is comfortable, and power outlets are available near seats. However, the cafe is not the best option for longer study sessions. It is more suitable for short visits, catching up with groupmates, discussing projects, and getting some work done."
    ],
    photos: 2
  },

  {
    id: 2,
    slug: "bon",
    name: "Bon!",
    type: "Cafe",
    shortDescription: "For individual study, short work sessions and meeting classmates. Free pastries after 22:00.",
    addresses: [
      "22 Alisher Navoiy Avenue, next to Webster University",
      "7 Batyr Zakirov Street, Tashkent City Mall"
    ],
    mapQuery: "Bon!, 22 Alisher Navoiy Avenue, Tashkent",
    budget: {
      label: "From ~40,000 UZS",
      text: "Drinks start at approximately 40,000 UZS.",
      minPrice: 40000,
      free: false
    },
    environment: "Suitable for individual study, short work sessions, and meeting with classmates.",
    noise: { level: "busy", text: "Can become noisy during lunch and dinner hours." },
    wifi: { status: "not-available", text: "Not available." },
    power: { status: "available", text: "Available." },
    hours: { status: "known", lines: ["08:00–23:00"] },
    crowd: "The branch next to Webster can be somewhat crowded. The Tashkent City Mall branch usually has available seating.",
    promotions: [
      "No special student discounts or combo offers currently.",
      "Orders placed through the Bon! mobile app receive 3% cashback.",
      "After 22:00, customers can receive free pastries at Bon! locations."
    ],
    additional: [
      "Offers a variety of bakery products, snacks, and meals throughout the day, so visitors can find both drinks and food in one place."
    ],
    photos: 2
  },

  {
    id: 3,
    slug: "costa",
    name: "Costa Coffee",
    type: "Coffee shop",
    shortDescription: "Generally suitable for studying and laptop work. Background music is usually manageable.",
    addresses: [
      "17 Istiqbol Street (closest to Webster)",
      "14 Mahatma Gandhi Street"
    ],
    mapQuery: "Costa Coffee, 17 Istiqbol Street, Tashkent",
    budget: {
      label: "From ~30,000–35,000 UZS",
      text: "Starts at approximately 30,000–35,000 UZS.",
      minPrice: 30000,
      free: false
    },
    environment: "Generally suitable for studying and working, including individual laptop work.",
    noise: { level: "moderate", text: "Background music is present but is usually manageable, even when the cafe is busy." },
    wifi: { status: "available", text: "Free Wi-Fi is available. Users need to log in again every 30 minutes." },
    power: { status: "limited", text: "Limited availability. More outlets would be useful." },
    hours: { status: "known", lines: ["Vary by branch, but many locations operate approximately from 08:00 to 23:00."] },
    crowd: "Can become busier around lunchtime and during exam periods, but the atmosphere is generally manageable.",
    promotions: [
      "No dedicated student discounts or special app benefits confirmed.",
      "Occasional affordable combo offers are available.",
      "Purchasing a Costa-branded water bottle provides a 5,000 UZS discount on each order."
    ],
    additional: [
      "Offers seasonal and themed drinks for different holidays and occasions."
    ],
    photos: 6
  },

  {
    id: 4,
    slug: "yess-coffee",
    name: "Yess! Coffee",
    type: "Coffee shop",
    shortDescription: "Good for short study sessions and laptop work when seating is available. Usually not too noisy.",
    addresses: ["30A Alisher Navoiy Avenue, Tashkent"],
    mapQuery: "30A Alisher Navoiy Avenue, Tashkent",
    budget: {
      label: "~20,000–60,000 UZS",
      text: "Approximately 20,000–60,000 UZS.",
      minPrice: 20000,
      free: false
    },
    environment: "More suitable for short study sessions and laptop work when seating is available.",
    noise: { level: "moderate", text: "Usually not too noisy, although it depends on the number of visitors." },
    wifi: { status: "available", text: "Available." },
    power: { status: "available", text: "Available." },
    hours: { status: "known", lines: ["08:00–00:00"] },
    crowd: "Most branches are generally not very crowded.",
    promotions: [
      "Yess! Coffee offers annual discount cards for coffee and desserts:",
      "30% discount: 4,000,000 UZS",
      "50% discount: 8,000,000 UZS",
      "100% discount: 12,000,000 UZS",
      "Each card can be used once per day for one portion of coffee and one dessert. However, the high initial cost makes these cards less accessible and not particularly beneficial for students on a limited budget."
    ],
    additional: [
      "Offers different board games that visitors can enjoy with friends and family."
    ],
    photos: 5
  },

  {
    id: 5,
    slug: "yess-book-cafe",
    name: "Yess! Coffee x Book Cafe",
    type: "Book cafe",
    shortDescription: "Generally quiet, since many visitors come to study or work. Good for longer sessions, but seating is limited.",
    addresses: ["8 Istiqbol Street, Tashkent"],
    mapQuery: "Book cafe Istiqbol 8 Tashkent",
    budget: {
      label: "~20,000–60,000 UZS",
      text: "Approximately 20,000–60,000 UZS.",
      minPrice: 20000,
      free: false
    },
    environment: "Suitable for studying and working, including longer study sessions.",
    noise: { level: "quiet", text: "Generally quiet, as many visitors come specifically to study or work." },
    wifi: { status: "not-available", text: "Not available." },
    power: { status: "limited", text: "Available, but limited in number." },
    hours: { status: "known", lines: ["09:00–00:00"] },
    crowd: "Usually not too crowded, but the location is relatively small, so the number of available seats is limited.",
    promotions: [
      "The location is a collaboration between Yess! Coffee and Book Cafe.",
      "Yess! Coffee’s discount cards and offers are applicable.",
      "Book Cafe does not currently offer many additional promotions."
    ],
    additional: [
      "Offers a selection of books that visitors can read while spending time at the café."
    ],
    photos: 4
  },

  {
    id: 6,
    slug: "the-cups",
    name: "The Cups Coffee",
    type: "Coffee shop",
    shortDescription: "Quiet place for studying and working next to Webster University. Usually not very crowded.",
    addresses: ["16A Alisher Navoiy Avenue, next to Webster University, Tashkent"],
    mapQuery: "The Cups Coffee, 16A Alisher Navoiy Avenue, Tashkent",
    budget: {
      label: "~25,000–45,000 UZS",
      text: "Approximately 25,000–45,000 UZS.",
      minPrice: 25000,
      free: false
    },
    environment: "Suitable for studying and working in a quiet atmosphere.",
    noise: { level: "quiet", text: "Generally quiet and not noisy." },
    wifi: { status: "available", text: "Available." },
    power: { status: "available", text: "Available." },
    hours: { status: "known", lines: ["08:30–19:30"] },
    crowd: "Usually not very crowded.",
    promotions: ["No special discounts, loyalty programmes, or promotions currently known."],
    additional: [
      "Offers a cozy atmosphere and a comfortable environment for studying or working.",
      "The staff are also friendly."
    ],
    photos: 4
  },

  {
    id: 7,
    slug: "webster-library",
    name: "Webster University Library",
    type: "University library",
    shortDescription: "Dedicated, very quiet study space with outlets next to the desks. Free for Webster students.",
    addresses: ["-1 floor of Webster University in Tashkent"],
    mapQuery: "Webster University Tashkent",
    budget: {
      label: "Free for Webster students",
      text: "Free for Webster students.",
      minPrice: 0,
      free: true,
      freeLabel: "Free for students"
    },
    environment: "A dedicated study environment suitable for individual studying and working.",
    noise: { level: "quiet", text: "Generally very quiet." },
    wifi: { status: "available", text: "Available." },
    power: { status: "available", text: "Available next to study desks." },
    hours: { status: "known", lines: ["09:00–20:00"] },
    crowd: "Usually not very crowded, but can become busier during exam periods.",
    promotions: [
      "No special discounts, loyalty programmes, or promotions currently known.",
      "Access is intended for Webster University students."
    ],
    additional: [
      "Students can access books and other study materials inside the library.",
      "Materials can be used within the library but cannot be borrowed to take home (based on currently available information)."
    ],
    photos: 5
  },

  {
    id: 8,
    slug: "bb-coffee",
    name: "B&B Coffee",
    type: "Coffee shop",
    shortDescription: "Power outlets next to every seat. Comfortable for longer sessions; a two-hour visit was comfortable.",
    addresses: ["3A Ukchi Street, Tashkent City"],
    mapQuery: "3A Ukchi Street, Tashkent",
    budget: {
      label: "~30,000–70,000 UZS",
      text: "Approximately 30,000–70,000 UZS.",
      minPrice: 30000,
      free: false
    },
    environment: "Suitable for studying and working, including longer sessions. A two-hour visit was comfortable.",
    noise: { level: "moderate", text: "Background music can sometimes be a little loud but is generally manageable." },
    wifi: { status: "available", text: "Available." },
    power: { status: "available", text: "Available next to every seat." },
    hours: { status: "known", lines: ["08:00–23:00"] },
    crowd: "Usually not too crowded, with a manageable number of visitors.",
    promotions: [
      "Customers can order directly through a waiter.",
      "Alternatively, orders can be placed through the mobile app at the location.",
      "App orders provide 6% cashback."
    ],
    additional: [],
    photos: 4
  },

  {
    id: 9,
    slug: "childrens-library",
    name: "Children’s Library",
    type: "Public library",
    shortDescription: "Free, reading-focused space where many visitors come to read and study. Open daily 10:00–21:00.",
    addresses: ["47 Yahyo Gulyamov Street, Tashkent"],
    mapQuery: "Children's Library, 47 Yahyo Gulyamov Street, Tashkent",
    budget: {
      label: "Free",
      text: "Free.",
      minPrice: 0,
      free: true,
      freeLabel: "Free"
    },
    environment: "A reading-focused environment suitable for studying. Many visitors come specifically to read and study.",
    noise: { level: "quiet", text: "Generally quiet." },
    wifi: { status: "available", text: "Free Wi-Fi is available." },
    power: { status: "available", text: "Available." },
    hours: { status: "known", lines: ["10:00–21:00 daily, except public holidays and the last Tuesday of each month."] },
    crowd: "May become busier during children’s activities, events, and after-school hours.",
    promotions: ["No special discounts, loyalty programmes, or promotions currently known."],
    additional: [
      "Entry and use of reading rooms are free; no registration is required for visiting.",
      "Visitors can select books to read or use inside the library.",
      "A library card is required to borrow books.",
      "A passport/ID and Tashkent registration are needed for a library card.",
      "Free computer access is available for 90 minutes without prior registration.",
      "Free Wi-Fi and power outlets are available."
    ],
    photos: 6
  },

  {
    id: 10,
    slug: "national-library",
    name: "National Library of Uzbekistan",
    type: "National library",
    shortDescription: "Study desks and computer spaces near Mustaqillik Square, from 3,000 UZS a day.",
    addresses: ["1 Alisher Navoi Avenue, near Mustaqillik Square"],
    mapQuery: "National Library of Uzbekistan, 1 Alisher Navoi Avenue, Tashkent",
    budget: {
      label: "3,000 UZS / day",
      text: "3,000 UZS for one day or 12,000 UZS for three years.",
      minPrice: 3000,
      free: false
    },
    environment: "Has study desks and computer spaces. There are more computers available than empty desks.",
    noise: { level: "quiet", text: "Generally quiet." },
    wifi: { status: "not-available", text: "Wi-Fi is not available." },
    power: { status: "available", text: "Available next to the desks." },
    hours: { status: "needs-confirmation", lines: [] },
    crowd: "The first floor can get quite crowded, especially around the computer areas. The third and fourth floors are generally less crowded.",
    promotions: [
      "No special discounts, loyalty programmes, or promotions currently known.",
      "The library already offers affordable access."
    ],
    additional: [
      "Affordable food options are available nearby.",
      "Registration/payment is handled through the administration."
    ],
    photos: 8
  },

  {
    id: 11,
    slug: "dosan",
    name: "Dosan",
    type: "Cafe",
    shortDescription: "Small, quiet cafe in central Tashkent with Wi-Fi and outlets. Good for studying and small meet-ups.",
    addresses: ["6 Yakub Kolas Street, central Tashkent"],
    mapQuery: "Cafe Dosan, 6 Yakub Kolas Street, Tashkent",
    budget: {
      label: "~40,000–50,000 UZS",
      text: "Approximately 40,000–50,000 UZS.",
      minPrice: 40000,
      free: false
    },
    environment: "Small but suitable for studying and small meet-ups.",
    noise: { level: "quiet", text: "Quiet." },
    wifi: { status: "available", text: "Available." },
    power: { status: "available", text: "Available." },
    hours: { status: "known", lines: ["Mon–Fri: 07:00–23:00", "Sat–Sun: 08:00–23:00"] },
    crowd: "Usually not too crowded. However, since the café is quite small, finding an available seat may be difficult during the evening.",
    promotions: ["No special discounts, loyalty programmes, or promotions currently known."],
    additional: [
      "Offers a selection of drinks, including some less common options.",
      "Its Korean-inspired style gives the place a distinctive atmosphere."
    ],
    photos: 3
  }
];
