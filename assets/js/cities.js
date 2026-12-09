/* All city content for the website. To add a city:
 *  1. Add an entry below. While its map is being drawn, give it status "soon" (name, country, region and tagline are enough).
 *  2. When the map is ready, put the drawings in maps/<id>/front.svg and maps/<id>/back.svg,
 *     fill in the lists, set status "ready", then run `npm run pdfs` and `npm test`.
 *  checked: "draft" until places, prices and times are verified; then the month, e.g. "2027-01".
 *  Site rule: English only, no local scripts.
 *  eat.when: "d" day, "n" night, "dn" both. eat.price: one to three currency signs (cheap to pricey).
 */
window.LOOKABOUT = {
  // shown first on the home page (most-visited first); the rest of the ready maps follow
  featured: ["jaipur", "varanasi", "delhi", "agra", "rishikesh", "goa-north"],
  // the all-maps page splits a country into these groups, in this order, once it has more than 8 cities
  zones: {
    India: [
      ["Delhi & the north", ["delhi", "agra", "varanasi", "amritsar"]],
      ["Rajasthan", ["jaipur", "udaipur", "jodhpur", "jaisalmer", "pushkar"]],
      ["The mountains", ["rishikesh", "mcleodganj", "manali", "leh"]],
      ["Mumbai & Goa", ["mumbai", "goa-north", "panjim"]],
      ["The south", ["hampi", "fortkochi", "varkala", "pondicherry"]],
      ["Kolkata & the east", ["kolkata"]]
    ]
  },
  cities: [
    {
      id: "jaipur", name: "Jaipur", country: "India", region: "Rajasthan", status: "ready", checked: "online 2026-12",
      tagline: "The Pink City, on foot",
      aliases: ["pink city", "jaypur"],
      why: "Palaces, rooftop chai and long pink bazaars, inside an old walled city you can walk across in an hour.",
      sheet: "A3 landscape, front and back",
      sides: {
        front: "The whole centre: every street, 12 neighbourhoods, landmarks, metro and arrows to day trips",
        back: "Old City close-up: 15 places to eat, 8 bazaars, tips, help numbers and a \"Where I'm staying\" box"
      },
      areas: 12,
      priceKey: "₹ under 150 · ₹₹ 150–600 per person",
      eat: [
        {"n": 1, "name": "Laxmi Mishthan Bhandar (LMB)", "note": "Thali, ghevar & sweets since 1954", "price": "₹₹", "when": "dn", "veg": true},
        {"n": 2, "name": "Karodiya Kachori Bhandar", "note": "Pyaaz kachori for breakfast", "price": "₹", "when": "d", "veg": true},
        {"n": 3, "name": "Pandit Kulfi", "note": "Kulfi in a clay cup, after dark", "price": "₹", "when": "n", "veg": true},
        {"n": 4, "name": "Wind View & Tattoo Cafe", "note": "Rooftop chai facing Hawa Mahal", "price": "₹₹", "when": "d", "veg": true},
        {"n": 5, "name": "Blue Door Cafe", "note": "Calm courtyard, coffee & thali", "price": "₹₹", "when": "d", "veg": true},
        {"n": 6, "name": "Kailash Restaurant", "note": "Simple local meals", "price": "₹", "when": "dn", "veg": true},
        {"n": 7, "name": "Samrat", "note": "Samosa & kachori, always busy", "price": "₹", "when": "d", "veg": true},
        {"n": 8, "name": "Tasty King", "note": "Cheap, quick and tasty", "price": "₹", "when": "dn", "veg": false},
        {"n": 9, "name": "Sahu Ki Chai", "note": "Famous chai on Chaura Rasta", "price": "₹", "when": "n", "veg": true},
        {"n": 10, "name": "Rawat Mishthan Bhandar", "note": "Pyaaz and mawa kachori", "price": "₹", "when": "d", "veg": true},
        {"n": 11, "name": "Ganesh Restaurant", "note": "Tiny rooftop on the city wall", "price": "₹", "when": "dn", "veg": true},
        {"n": 12, "name": "Midtown Restaurant", "note": "North Indian & Rajasthani", "price": "₹₹", "when": "dn", "veg": true},
        {"n": 13, "name": "Shree Jagannath Gajak", "note": "Sesame sweets, best in winter", "price": "₹", "when": "d", "veg": true},
        {"n": 14, "name": "Chai by Isarlat", "note": "Tea before the tower climb", "price": "₹", "when": "d", "veg": true},
        {"n": 15, "name": "Kabul Chicken Sajji", "note": "Roast chicken, non-veg", "price": "₹₹", "when": "n", "veg": false}
      ],
      shop: [
        {"l": "A", "name": "Johari Bazaar", "note": "Silver, gems, saris, bandhani"},
        {"l": "B", "name": "Bapu Bazaar", "note": "Textiles, juttis, perfume"},
        {"l": "C", "name": "Tripolia Bazaar", "note": "Brass, lac bangles, kitchenware"},
        {"l": "D", "name": "Chaura Rasta", "note": "Books and stationery"},
        {"l": "E", "name": "Nehru Bazaar", "note": "Mojaris and fabric by the metre"},
        {"l": "F", "name": "Kishanpole Bazaar", "note": "Block print and art supplies"},
        {"l": "G", "name": "Gangori Bazaar", "note": "Local daily market"},
        {"l": "H", "name": "Ramganj Bazaar", "note": "Shoes, spices, everyday shopping"}
      ],
      getting: [
        ["Amber Fort", "Bus from Hawa Mahal", "45 min"],
        ["Hawa Mahal", "Metro to Badi Chaupar", "15 min"],
        ["Railway station", "Metro, Railway Station stop", "5 min"],
        ["Airport", "Taxi or app cab", "35 min"],
        ["Nahargarh Fort", "Auto up the hill road", "30 min"],
        ["Galta Ji", "Auto from Surajpole", "10 min"]
      ],
      tips: [
        "Start early: Hawa Mahal and the bazaars are calmest before 10 am.",
        "Carry small notes for chai, autos and street food.",
        "Ask the price before you eat or ride. Agree auto fares before you sit.",
        "Drink bottled or filtered water.",
        "Fill in the \"Where I'm staying\" box on the back on day one."
      ],
      help: "Emergency 112 · Ambulance 108 · Tourist helpline 1363"
    },
    {
      "id": "varanasi",
      "name": "Varanasi",
      "country": "India",
      "region": "Uttar Pradesh",
      "status": "ready",
      "checked": "online 2026-12",
      "tagline": "Ghats, lanes and boats at dawn",
      "aliases": [
        "banaras",
        "benares",
        "kashi",
        "ghats"
      ],
      "why": "Ancient river steps, dawn boat rides and evening aarti, with tiny lanes of lassi and chaat right behind them.",
      "sheet": "A3 landscape, front and back",
      "sides": {
        "front": "From Assi to Panchganga: every street, the main ghats and temples, hostels, and arrows to Sarnath and the railway station",
        "back": "The ghats close-up: 10 places to eat, 4 bazaars, tips, help numbers and a \"Where I'm staying\" box"
      },
      "areas": 10,
      "priceKey": "₹ under 150 · ₹₹ 150–600 per person",
      "eat": [
        {
          "n": 1,
          "name": "Blue Lassi Shop",
          "note": "Fruit lassi in clay cups, near Manikarnika",
          "price": "₹",
          "when": "d",
          "veg": true
        },
        {
          "n": 2,
          "name": "Kashi Chat Bhandar",
          "note": "Tamatar chaat, the Varanasi classic",
          "price": "₹",
          "when": "dn",
          "veg": true
        },
        {
          "n": 3,
          "name": "Deena Chaat Bhandar",
          "note": "Chaat and golgappa on Luxa Road",
          "price": "₹",
          "when": "n",
          "veg": true
        },
        {
          "n": 4,
          "name": "Brown Bread Bakery",
          "note": "Bakery, cheese plates, evening music",
          "price": "₹₹",
          "when": "dn",
          "veg": true
        },
        {
          "n": 5,
          "name": "Shiva Cafe & German Bakery",
          "note": "Backpacker breakfasts in Bengali Tola",
          "price": "₹₹",
          "when": "d",
          "veg": true
        },
        {
          "n": 6,
          "name": "Madhur Milan Cafe",
          "note": "Dosa, thali and sweets near the main ghat",
          "price": "₹",
          "when": "dn",
          "veg": true
        },
        {
          "n": 7,
          "name": "Shree Cafe",
          "note": "Simple meals a minute from the ghat",
          "price": "₹",
          "when": "dn",
          "veg": true
        },
        {
          "n": 8,
          "name": "Baba Lassi",
          "note": "Thick lassi in the Bengali Tola lanes",
          "price": "₹",
          "when": "d",
          "veg": true
        },
        {
          "n": 9,
          "name": "Ksheer Sagar",
          "note": "Milk sweets and rabri",
          "price": "₹",
          "when": "d",
          "veg": true
        },
        {
          "n": 10,
          "name": "Kerala Cafe",
          "note": "Dosa and filter coffee since 1962",
          "price": "₹",
          "when": "dn",
          "veg": true
        }
      ],
      "shop": [
        {
          "l": "A",
          "name": "Godowlia Market",
          "note": "Saris, bangles, everyday bazaar"
        },
        {
          "l": "B",
          "name": "Dashashwamedh Road",
          "note": "Shawls, silk and souvenirs"
        },
        {
          "l": "C",
          "name": "Chowk silk lanes",
          "note": "Banarasi silk saris: compare prices"
        },
        {
          "l": "D",
          "name": "Dalmandi",
          "note": "Crowded lane of bags, perfume, gadgets"
        }
      ],
      "getting": [
        [
          "Along the ghats",
          "Walk Assi to Manikarnika",
          "1 hr"
        ],
        [
          "Boat ride",
          "Rowing boat from any ghat",
          "1 hr"
        ],
        [
          "Railway stn",
          "Auto from Godowlia",
          "30 min"
        ],
        [
          "Airport",
          "Taxi or app cab",
          "1 hr"
        ],
        [
          "Sarnath",
          "Shared auto from Cantt",
          "40 min"
        ],
        [
          "BHU",
          "E-rickshaw from Assi",
          "10 min"
        ]
      ],
      "tips": [
        "Sunrise boat ride: be at the ghat by 6 am in winter.",
        "Evening aarti at Dashashwamedh starts around sunset.",
        "No photos at the burning ghats. Stay quiet and give way.",
        "Lanes have no names: use temples and ghats as landmarks.",
        "Mind the cows and the steps after dark; carry a torch."
      ],
      "help": "Emergency 112 · Ambulance 108 · Tourist helpline 1363"
    },
    {
      "id": "agra",
      "name": "Agra",
      "country": "India",
      "region": "Uttar Pradesh",
      "status": "ready",
      "checked": "online 2026-12",
      "tagline": "The Taj, the fort and the river",
      "aliases": [
        "taj mahal",
        "taj",
        "taj ganj"
      ],
      "why": "The Taj Mahal at sunrise, the red Agra Fort up the river, and Mehtab Bagh across the water for the sunset view.",
      "sheet": "A3 landscape, front and back",
      "sides": {
        "front": "Taj, fort and river: every street, the metro, hostels, and arrows to Fatehpur Sikri, Akbar's Tomb and the stations",
        "back": "Taj Ganj close-up: 8 rooftops and cafes, the Taj gates, tips, help numbers and a \"Where I'm staying\" box"
      },
      "areas": 5,
      "priceKey": "₹ under 150 · ₹₹ 150–600 per person",
      "eat": [
        {
          "n": 1,
          "name": "Saniya Palace Restaurant",
          "note": "Rooftop with a view of the Taj",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 2,
          "name": "Shanti Lodge rooftop",
          "note": "Breakfast facing the Taj",
          "price": "₹₹",
          "when": "d"
        },
        {
          "n": 3,
          "name": "Shankara Vegis",
          "note": "Veg backpacker favourite",
          "price": "₹",
          "when": "dn",
          "veg": true
        },
        {
          "n": 4,
          "name": "Yash Cafe",
          "note": "Small cafe in the Taj Ganj lanes",
          "price": "₹",
          "when": "dn"
        },
        {
          "n": 5,
          "name": "Sheroes Hangout",
          "note": "Cafe run by acid-attack survivors",
          "price": "₹₹",
          "when": "d"
        },
        {
          "n": 6,
          "name": "Wahid Biryani",
          "note": "Local biryani spot",
          "price": "₹",
          "when": "dn",
          "veg": false
        },
        {
          "n": 7,
          "name": "Blue Tokai Coffee",
          "note": "Good coffee near the East Gate",
          "price": "₹₹",
          "when": "d"
        },
        {
          "n": 8,
          "name": "Gopika Sweets",
          "note": "Sweets and simple meals",
          "price": "₹",
          "when": "dn"
        }
      ],
      "shop": [],
      "getting": [
        [
          "Taj to Agra Fort",
          "Auto or e-rickshaw",
          "10 min"
        ],
        [
          "Mehtab Bagh",
          "Auto over the bridge",
          "25 min"
        ],
        [
          "Baby Taj",
          "Auto, or with Mehtab Bagh",
          "20 min"
        ],
        [
          "Agra Cantt stn",
          "Auto or app cab",
          "25 min"
        ],
        [
          "Fatehpur Sikri",
          "Bus from Idgah",
          "1 hr"
        ],
        [
          "Delhi",
          "Train from Agra Cantt",
          "2 hr"
        ]
      ],
      "tips": [
        "The Taj is closed on Fridays.",
        "Go at sunrise: the light is soft and the queues short.",
        "Buy tickets online or at the gate counters, not from touts.",
        "Big bags, food and tripods are not allowed inside.",
        "Mehtab Bagh, across the river, has the sunset view."
      ],
      "help": "Emergency 112 · Ambulance 108 · Tourist helpline 1363"
    },
    {
      "id": "udaipur",
      "name": "Udaipur",
      "country": "India",
      "region": "Rajasthan",
      "status": "ready",
      "checked": "draft",
      "tagline": "Lakes, palaces and sunset rooftops",
      "aliases": [
        "lake city",
        "pichola"
      ],
      "why": "A white old town around Lake Pichola: the City Palace, lakeside ghats, rooftop cafes and boats at sunset.",
      "sheet": "A3 landscape, front and back",
      "sides": {
        "front": "The lakes and the old town: every street, ghats, palaces, hostels, and arrows to Monsoon Palace and the airport",
        "back": "Old city close-up: 10 places to eat, 4 shopping streets, tips, help numbers and a \"Where I'm staying\" box"
      },
      "areas": 7,
      "priceKey": "₹ under 200 · ₹₹ 200–800 per person",
      "eat": [
        {
          "n": 1,
          "name": "Rainbow Restaurant",
          "note": "Rooftop right on the lake",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 2,
          "name": "Cafe Edelweiss",
          "note": "Bakery, apple pie and coffee",
          "price": "₹₹",
          "when": "d"
        },
        {
          "n": 3,
          "name": "Jheel's Ginger Coffee Bar",
          "note": "Coffee and cake by the lake",
          "price": "₹₹",
          "when": "d"
        },
        {
          "n": 4,
          "name": "Millets of Mewar",
          "note": "Local grains, healthy plates",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 5,
          "name": "Mayur Cafe",
          "note": "Veg rooftop by Jagdish Temple",
          "price": "₹",
          "when": "dn",
          "veg": true
        },
        {
          "n": 6,
          "name": "Savage Garden",
          "note": "Courtyard restaurant near Chandpole",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 7,
          "name": "The Little Prince",
          "note": "Simple food at Hanuman Ghat",
          "price": "₹",
          "when": "dn"
        },
        {
          "n": 8,
          "name": "Upre",
          "note": "Rooftop dinner, palace view (pricier)",
          "price": "₹₹",
          "when": "n"
        },
        {
          "n": 9,
          "name": "Ambrai Restaurant",
          "note": "Lake-level tables, sunset (pricier)",
          "price": "₹₹",
          "when": "n"
        },
        {
          "n": 10,
          "name": "Sunset Terrace",
          "note": "Palace hotel terrace with a view",
          "price": "₹₹",
          "when": "n"
        }
      ],
      "shop": [
        {
          "l": "A",
          "name": "Jagdish Temple road",
          "note": "Miniature paintings, puppets"
        },
        {
          "l": "B",
          "name": "Moti Chohatta",
          "note": "Old bazaar lanes: fabric, brass"
        },
        {
          "l": "C",
          "name": "Maldas Street",
          "note": "Saris, bangles, everyday shopping"
        },
        {
          "l": "D",
          "name": "Clock Tower",
          "note": "Silver jewellery and spices nearby"
        }
      ],
      "getting": [
        [
          "Old city",
          "On foot; lanes are steep",
          "walk"
        ],
        [
          "Bus stand",
          "Auto from Jagdish Chowk",
          "10 min"
        ],
        [
          "Railway stn",
          "Auto",
          "15 min"
        ],
        [
          "Fateh Sagar",
          "Auto, or walk 30 min",
          "10 min"
        ],
        [
          "Monsoon Palace",
          "Taxi or auto + jeep",
          "40 min"
        ],
        [
          "Airport",
          "Taxi or app cab",
          "40 min"
        ]
      ],
      "tips": [
        "Sunset from Ambrai Ghat or a rooftop is the city’s best show.",
        "The lake level changes: after a dry year it can be low.",
        "Lanes are narrow and steep; scooters come fast round corners.",
        "Book the evening dance show at Bagore ki Haveli early.",
        "Carry small notes for chai, autos and street food."
      ],
      "help": "Emergency 112 · Ambulance 108 · Tourist helpline 1363"
    },
    {
      "id": "delhi",
      "name": "Delhi",
      "country": "India",
      "region": "Delhi",
      "status": "ready",
      "checked": "online 2026-12",
      "tagline": "Old Delhi, Paharganj and the centre",
      "aliases": [
        "new delhi",
        "old delhi",
        "paharganj",
        "chandni chowk",
        "dilli"
      ],
      "why": "Where most India trips begin: Paharganj hostels, the Old Delhi bazaars and the metro that takes you everywhere.",
      "sheet": "A3 landscape, front and back",
      "sides": {
        "front": "Old Delhi, Paharganj and Connaught Place: every street, metro stations, hostels, and arrows to India Gate, Humayun's Tomb and the airport",
        "back": "Old Delhi close-up: 8 places to eat, 4 bazaars, tips, help numbers and a \"Where I'm staying\" box"
      },
      "areas": 7,
      "priceKey": "₹ under 150 · ₹₹ 150–600 per person",
      "eat": [
        {
          "n": 1,
          "name": "Paranthe Wali Gali",
          "note": "Stuffed fried paranthas since the 1870s",
          "price": "₹",
          "when": "dn",
          "veg": true
        },
        {
          "n": 2,
          "name": "Old Famous Jalebi Wala",
          "note": "Hot jalebi at the Dariba corner",
          "price": "₹",
          "when": "dn",
          "veg": true
        },
        {
          "n": 3,
          "name": "Natraj Dahi Bhalla",
          "note": "Dahi bhalla and aloo tikki",
          "price": "₹",
          "when": "d",
          "veg": true
        },
        {
          "n": 4,
          "name": "Daulat ki Chaat",
          "note": "Winter-only milk froth (Nov–Feb)",
          "price": "₹",
          "when": "d",
          "veg": true
        },
        {
          "n": 5,
          "name": "Karim's",
          "note": "Mughlai kebabs and mutton since 1913",
          "price": "₹₹",
          "when": "dn",
          "veg": false
        },
        {
          "n": 6,
          "name": "Kuremal Kulfi",
          "note": "Stuffed fruit kulfi, Chawri Bazaar",
          "price": "₹",
          "when": "dn",
          "veg": true
        },
        {
          "n": 7,
          "name": "Jain Coffee House",
          "note": "Fruit sandwiches in a tiny lane",
          "price": "₹",
          "when": "d",
          "veg": true
        },
        {
          "n": 8,
          "name": "Haldiram's",
          "note": "Clean, reliable Indian snacks",
          "price": "₹",
          "when": "dn",
          "veg": true
        }
      ],
      "shop": [
        {
          "l": "A",
          "name": "Dariba Kalan",
          "note": "Silver jewellery lane"
        },
        {
          "l": "B",
          "name": "Kinari Bazaar",
          "note": "Ribbons, trims, wedding sparkle"
        },
        {
          "l": "C",
          "name": "Nai Sarak",
          "note": "Books and stationery"
        },
        {
          "l": "D",
          "name": "Chawri Bazaar",
          "note": "Paper, cards and brass"
        }
      ],
      "getting": [
        [
          "Paharganj → Old Delhi",
          "Metro to Chawri Bazaar",
          "15 min"
        ],
        [
          "Paharganj → CP",
          "Walk or metro",
          "20 min"
        ],
        [
          "Airport",
          "Airport Express from New Delhi",
          "20 min"
        ],
        [
          "Red Fort",
          "Metro to Lal Quila",
          "25 min"
        ],
        [
          "India Gate",
          "Auto from CP",
          "15 min"
        ],
        [
          "Agra",
          "Train from New Delhi",
          "2 hr"
        ]
      ],
      "tips": [
        "Go in the morning; lanes get very packed after noon.",
        "Many shops close on Sunday; the Red Fort is shut Monday.",
        "Cover shoulders and knees for Jama Masjid and gurudwaras.",
        "Keep your bag in front in crowds.",
        "At New Delhi station, ignore anyone saying your train is cancelled."
      ],
      "help": "Emergency 112 · Ambulance 102 · Tourist helpline 1363"
    },
    {
      "id": "goa-north",
      "name": "North Goa",
      "country": "India",
      "region": "Goa",
      "status": "ready",
      "checked": "draft",
      "tagline": "Anjuna, Vagator and Chapora",
      "aliases": [
        "goa",
        "anjuna",
        "vagator",
        "chapora",
        "beach"
      ],
      "why": "Red cliffs, beach shacks, the Wednesday flea market and sunsets from Chapora Fort, all an easy scooter ride apart.",
      "sheet": "A3 landscape, front and back",
      "sides": {
        "front": "Anjuna, Vagator and Chapora: every road, the beaches, hostels, and arrows to Baga, Mapusa and the airports",
        "back": "Anjuna close-up: 6 places to eat, the flea market, tips, help numbers and a \"Where I'm staying\" box"
      },
      "areas": 5,
      "priceKey": "₹ under 300 · ₹₹ 300–1000 per person",
      "eat": [
        {
          "n": 1,
          "name": "German Bakery",
          "note": "Garden cafe, big breakfasts",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 2,
          "name": "Artjuna",
          "note": "Garden cafe, shop and yoga",
          "price": "₹₹",
          "when": "d"
        },
        {
          "n": 3,
          "name": "Eva Cafe",
          "note": "Breakfast above the beach",
          "price": "₹₹",
          "when": "d"
        },
        {
          "n": 4,
          "name": "Cafe Lilliput",
          "note": "Beach shack on the sand",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 5,
          "name": "Fisherman's Village",
          "note": "Seafood by the shore",
          "price": "₹₹",
          "when": "dn",
          "veg": false
        },
        {
          "n": 6,
          "name": "Nyex Beach Club",
          "note": "Beach club, music at night",
          "price": "₹₹",
          "when": "n"
        }
      ],
      "shop": [
        {
          "l": "A",
          "name": "Anjuna Flea Market",
          "note": "Wednesdays, roughly Nov–Apr"
        }
      ],
      "getting": [
        [
          "Anjuna ↔ Vagator",
          "Scooter or taxi",
          "10 min"
        ],
        [
          "Mapusa",
          "Local bus from Anjuna",
          "30 min"
        ],
        [
          "Baga",
          "Taxi or scooter",
          "20 min"
        ],
        [
          "Mopa airport",
          "Taxi (GoaMiles app)",
          "50 min"
        ],
        [
          "Panjim",
          "Bus via Mapusa",
          "1 hr"
        ],
        [
          "Madgaon station",
          "Taxi",
          "1.5 hr"
        ]
      ],
      "tips": [
        "Season is roughly November to April; many shacks shut in the monsoon.",
        "Swim only where lifeguards put the flags; currents are strong.",
        "Carry cash: small shacks and the flea market rarely take cards.",
        "Do not ride after drinking; police check often at night.",
        "Sunset from Chapora Fort or Vagator cliffs."
      ],
      "help": "Emergency 112 · Ambulance 108 · Tourist helpline 1363"
    },
    {
      "id": "rishikesh",
      "name": "Rishikesh",
      "country": "India",
      "region": "Uttarakhand",
      "status": "ready",
      "checked": "online 2026-12",
      "tagline": "River, bridges and slow mornings",
      "aliases": [
        "tapovan",
        "laxman jhula",
        "lakshman jhula",
        "ram jhula",
        "yoga"
      ],
      "why": "Two footbridges over a cold green Ganga, with ashrams, yoga schools, riverside cafes and rafting just upstream.",
      "sheet": "A3 landscape, front and back",
      "sides": {
        "front": "From Triveni Ghat to Tapovan: every street, both bridges, ashrams, hostels, and arrows to Shivpuri rafting and the airport",
        "back": "The two bridges close-up: 9 places to eat, a bookshop, tips, help numbers and a \"Where I'm staying\" box"
      },
      "areas": 5,
      "priceKey": "₹ under 150 · ₹₹ 150–600 per person",
      "eat": [
        {
          "n": 1,
          "name": "Chotiwala",
          "note": "Thalis by the river, a Rishikesh landmark",
          "price": "₹₹",
          "when": "dn",
          "veg": true
        },
        {
          "n": 2,
          "name": "Madras Cafe",
          "note": "Dosa and South Indian thali",
          "price": "₹",
          "when": "dn",
          "veg": true
        },
        {
          "n": 3,
          "name": "Bistro Nirvana",
          "note": "Garden cafe on the way to Tapovan",
          "price": "₹₹",
          "when": "dn",
          "veg": true
        },
        {
          "n": 4,
          "name": "Ira's Kitchen",
          "note": "Small kitchen and tea room",
          "price": "₹₹",
          "when": "d",
          "veg": true
        },
        {
          "n": 5,
          "name": "Om Freedom Cafe",
          "note": "River view by Lakshman Jhula",
          "price": "₹₹",
          "when": "dn",
          "veg": true
        },
        {
          "n": 6,
          "name": "Little Buddha Cafe",
          "note": "Wooden cafe looking over the river",
          "price": "₹₹",
          "when": "dn",
          "veg": true
        },
        {
          "n": 7,
          "name": "Pumpernickel Bakery",
          "note": "Breakfast and cakes near the bridge",
          "price": "₹₹",
          "when": "d",
          "veg": true
        },
        {
          "n": 8,
          "name": "Pyramid Cafe",
          "note": "Cushions, garden and slow lunches",
          "price": "₹₹",
          "when": "d",
          "veg": true
        },
        {
          "n": 9,
          "name": "Ganga Beach Cafe",
          "note": "Near the river below the bridge",
          "price": "₹₹",
          "when": "dn",
          "veg": true
        }
      ],
      "shop": [
        {
          "l": "A",
          "name": "Gita Press Book Store",
          "note": "Cheap books on yoga and the Gita"
        }
      ],
      "getting": [
        [
          "Ram Jhula ↔ Lakshman Jhula",
          "Walk along the east bank",
          "30 min"
        ],
        [
          "Town and ISBT",
          "Shared auto (vikram)",
          "20 min"
        ],
        [
          "Haridwar",
          "Bus from ISBT",
          "1 hr"
        ],
        [
          "Dehradun airport",
          "Taxi",
          "45 min"
        ],
        [
          "Rafting at Shivpuri",
          "Jeep with the rafting company",
          "30 min"
        ],
        [
          "Delhi",
          "Bus or train via Haridwar",
          "6 hr"
        ]
      ],
      "tips": [
        "Holy town: no meat, eggs or alcohol in the old centre.",
        "Evening aarti at Parmarth Niketan and Triveni Ghat, around sunset.",
        "The river is cold and fast: swim only where locals do, never alone.",
        "Monkeys grab food and bags on the bridges; keep snacks hidden.",
        "Rafting season is roughly September to June; book with a licensed company."
      ],
      "help": "Emergency 112 · Ambulance 108 · Tourist helpline 1363"
    },
    {
      "id": "mcleodganj",
      "name": "McLeod Ganj",
      "country": "India",
      "region": "Himachal Pradesh",
      "status": "ready",
      "checked": "draft",
      "tagline": "Monasteries, momos and mountain trails",
      "aliases": [
        "mcleodganj",
        "mcleod",
        "dharamshala",
        "dharamsala",
        "dharamkot",
        "bhagsu",
        "triund"
      ],
      "why": "Home of the Dalai Lama: monasteries, Tibetan kitchens and mountain trails, with Bhagsu and Dharamkot a short walk away.",
      "sheet": "A3 landscape, front and back",
      "sides": {
        "front": "McLeod Ganj, Bhagsu and Dharamkot: every road, temples, hostels, and arrows to Triund, lower Dharamshala and the airport",
        "back": "Town close-up: 12 places to eat, the Dalai Lama temple, tips, help numbers and a \"Where I'm staying\" box"
      },
      "areas": 6,
      "priceKey": "₹ under 200 · ₹₹ 200–700 per person",
      "eat": [
        {
          "n": 1,
          "name": "Nick's Italian Kitchen",
          "note": "Pasta, lasagne and cakes, long-time favourite",
          "price": "₹₹",
          "when": "dn",
          "veg": true
        },
        {
          "n": 2,
          "name": "Tibet Kitchen",
          "note": "Thukpa, momos and Tibetan dishes",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 3,
          "name": "Black Magic",
          "note": "Burgers and pizza on Jogiwara Road",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 4,
          "name": "Woeser Bakery",
          "note": "Bread, cakes and coffee",
          "price": "₹",
          "when": "d"
        },
        {
          "n": 5,
          "name": "Jimmy's Italian Kitchen",
          "note": "Pizza and pasta, upstairs",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 6,
          "name": "Common Ground Cafe",
          "note": "Asian dishes and tea",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 7,
          "name": "Moonpeak Espresso",
          "note": "Good coffee and cake",
          "price": "₹₹",
          "when": "d"
        },
        {
          "n": 8,
          "name": "Carpe Diem",
          "note": "Rooftop with valley views",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 9,
          "name": "Tibetan Tea House",
          "note": "Butter tea and quiet corners",
          "price": "₹",
          "when": "d"
        },
        {
          "n": 10,
          "name": "Lung Ta",
          "note": "Japanese set meals, vegetarian",
          "price": "₹₹",
          "when": "d",
          "veg": true
        },
        {
          "n": 11,
          "name": "Jimmy's Asian Kitchen",
          "note": "Noodles and Asian plates",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 12,
          "name": "Illiterati Books & Coffee",
          "note": "Books, coffee and a valley view",
          "price": "₹₹",
          "when": "d"
        }
      ],
      "shop": [],
      "getting": [
        [
          "Bhagsu",
          "Walk the Bhagsu Road",
          "25 min"
        ],
        [
          "Dharamkot",
          "Walk uphill or taxi",
          "30 min"
        ],
        [
          "Lower Dharamshala",
          "Bus, taxi or ropeway",
          "20 min"
        ],
        [
          "Triund",
          "Trek from Dharamkot",
          "3–4 hr"
        ],
        [
          "Kangra airport",
          "Taxi",
          "1 hr"
        ],
        [
          "Delhi",
          "Overnight bus from McLeod",
          "12 hr"
        ]
      ],
      "tips": [
        "Walk clockwise around temples and stupas, and around the kora path.",
        "Bring layers: mornings and nights are cold, even in spring.",
        "Start Triund early and carry water; the last cafes are far below the top.",
        "Check the Dalai Lama's teaching dates if you hope to attend one.",
        "Many cafes close early; eat before 9 pm."
      ],
      "help": "Emergency 112 · Ambulance 108 · Tourist helpline 1363"
    },
    {
      "id": "manali",
      "name": "Manali",
      "country": "India",
      "region": "Himachal Pradesh",
      "status": "ready",
      "checked": "draft",
      "tagline": "Cafes, cedar forests and hot springs",
      "aliases": [
        "old manali",
        "vashisht",
        "hadimba",
        "solang"
      ],
      "why": "A mountain town in cedar forest: Old Manali cafes, the wooden Hadimba temple and the hot springs at Vashisht.",
      "sheet": "A3 landscape, front and back",
      "sides": {
        "front": "Mall Road to Vashisht: every road, the river, temples, hostels, and arrows to Jogini Falls, Kasol and the airport",
        "back": "Old Manali & Hadimba close-up: 5 places to eat, tips, help numbers and a \"Where I'm staying\" box"
      },
      "areas": 5,
      "priceKey": "₹ under 200 · ₹₹ 200–700 per person",
      "eat": [
        {
          "n": 1,
          "name": "Dylan's Coffee House",
          "note": "Coffee and famous cookies",
          "price": "₹₹",
          "when": "d"
        },
        {
          "n": 2,
          "name": "Cafe 1947",
          "note": "By the river, live music some nights",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 3,
          "name": "The Lazy Dog",
          "note": "Riverside garden, comfort food",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 4,
          "name": "Drifters' Cafe",
          "note": "Backpacker cafe in Old Manali",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 5,
          "name": "Il Forno",
          "note": "Wood-fired pizza in an old house",
          "price": "₹₹",
          "when": "dn"
        }
      ],
      "shop": [],
      "getting": [
        [
          "Old Manali",
          "Walk over the bridge, or auto",
          "20 min"
        ],
        [
          "Vashisht",
          "Auto or walk",
          "15 min"
        ],
        [
          "Solang Valley",
          "Taxi",
          "30 min"
        ],
        [
          "Kasol",
          "Bus via Bhuntar",
          "3 hr"
        ],
        [
          "Kullu airport",
          "Taxi",
          "1.5 hr"
        ],
        [
          "Delhi",
          "Overnight Volvo bus",
          "12–14 hr"
        ]
      ],
      "tips": [
        "Bring warm layers: nights are cold even in summer.",
        "Hot springs at Vashisht are free; bathe separately by gender.",
        "Old Manali cafes are busiest from March to June and October.",
        "Check road status before day trips to Solang or the tunnel.",
        "Walk through the cedar forest from Hadimba to Old Manali."
      ],
      "help": "Emergency 112 · Ambulance 108 · Tourist helpline 1363"
    },
    {
      "id": "pushkar",
      "name": "Pushkar",
      "country": "India",
      "region": "Rajasthan",
      "status": "ready",
      "checked": "draft",
      "tagline": "A holy lake ringed by ghats and cafes",
      "aliases": [
        "camel fair",
        "pushkar mela",
        "brahma temple"
      ],
      "why": "A small holy town around one lake: ghats, the Brahma temple, rooftop cafes, sunset drums and the camel fair.",
      "sheet": "A3 landscape, front and back",
      "sides": {
        "front": "The whole town: every street, the ghats, temples, Savitri hill, hostels, and arrows to Ajmer and Jaipur",
        "back": "The lake close-up: 10 places to eat, the main ghats, tips, help numbers and a \"Where I'm staying\" box"
      },
      "areas": 5,
      "priceKey": "₹ under 150 · ₹₹ 150–600 per person",
      "eat": [
        {
          "n": 1,
          "name": "Honey and Spice",
          "note": "Small organic cafe, soups and cakes",
          "price": "₹₹",
          "when": "d",
          "veg": true
        },
        {
          "n": 2,
          "name": "The Laughing Buddha",
          "note": "Vegan cafe by the ghats",
          "price": "₹₹",
          "when": "dn",
          "veg": true
        },
        {
          "n": 3,
          "name": "Out of the Blue",
          "note": "Rooftop with a lake view",
          "price": "₹₹",
          "when": "dn",
          "veg": true
        },
        {
          "n": 4,
          "name": "Om Shiva Garden",
          "note": "Rooftop buffet, popular with travellers",
          "price": "₹₹",
          "when": "dn",
          "veg": true
        },
        {
          "n": 5,
          "name": "Funky Monkey Cafe",
          "note": "Travellers’ cafe on the bazaar",
          "price": "₹₹",
          "when": "dn",
          "veg": true
        },
        {
          "n": 6,
          "name": "Ganga Laffa & Falafel",
          "note": "Falafel wraps to go",
          "price": "₹",
          "when": "dn",
          "veg": true
        },
        {
          "n": 7,
          "name": "Shalom Falafel",
          "note": "Falafel near Brahma Temple",
          "price": "₹",
          "when": "dn",
          "veg": true
        },
        {
          "n": 8,
          "name": "Laura's Cafe",
          "note": "Coffee stop on the bazaar",
          "price": "₹₹",
          "when": "d",
          "veg": true
        },
        {
          "n": 9,
          "name": "Laxmi Sweet Bhandar",
          "note": "Indian sweets; try malpua",
          "price": "₹",
          "when": "dn",
          "veg": true
        },
        {
          "n": 10,
          "name": "Nutmeg Cafe",
          "note": "Cafe near the temple end",
          "price": "₹₹",
          "when": "d",
          "veg": true
        }
      ],
      "shop": [],
      "getting": [
        [
          "Around the lake",
          "On foot",
          "30 min"
        ],
        [
          "Savitri Temple",
          "Hike up, or ropeway",
          "1 hr"
        ],
        [
          "Ajmer",
          "Bus from the bus stand",
          "40 min"
        ],
        [
          "Ajmer station",
          "Taxi",
          "30 min"
        ],
        [
          "Jaipur",
          "Bus or train via Ajmer",
          "3 hr"
        ],
        [
          "Kishangarh airport",
          "Taxi",
          "1 hr"
        ]
      ],
      "tips": [
        "Pushkar is a holy town: no meat or eggs, and officially no alcohol.",
        "Take your shoes off before you step onto the ghats.",
        "Priests may hand you flowers, then ask for a big donation. A polite no is fine.",
        "Climb to Savitri Temple for sunrise; the ropeway is the lazy way.",
        "Watch the sunset from the ghats on the east side of the lake."
      ],
      "help": "Emergency 112 · Ambulance 108 · Tourist helpline 1363"
    },
    {
      "id": "jodhpur",
      "name": "Jodhpur",
      "country": "India",
      "region": "Rajasthan",
      "status": "ready",
      "checked": "draft",
      "tagline": "The Blue City under a giant fort",
      "aliases": [
        "blue city",
        "mehrangarh",
        "sun city"
      ],
      "why": "Blue houses tumbling down the hill under Mehrangarh, one of India's great forts, with a busy bazaar at the Clock Tower.",
      "sheet": "A3 landscape, front and back",
      "sides": {
        "front": "Fort to Umaid Bhawan: every street, the fort, stepwell, station, hostels, and arrows to Mandore and the airport",
        "back": "Old city close-up: 6 places to eat, the Clock Tower and stepwell, tips, help numbers and a \"Where I'm staying\" box"
      },
      "areas": 5,
      "priceKey": "₹ under 150 · ₹₹ 150–600 per person",
      "eat": [
        {
          "n": 1,
          "name": "Shri Mishrilal Hotel",
          "note": "Makhaniya lassi by the Clock Tower",
          "price": "₹",
          "when": "d",
          "veg": true
        },
        {
          "n": 2,
          "name": "Janta Sweet Home",
          "note": "Mirchi vada and pyaaz kachori",
          "price": "₹",
          "when": "dn",
          "veg": true
        },
        {
          "n": 3,
          "name": "Stepwell Café",
          "note": "Coffee beside the stepwell",
          "price": "₹₹",
          "when": "d"
        },
        {
          "n": 4,
          "name": "Jhankar Choti Haveli",
          "note": "Courtyard restaurant in an old haveli",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 5,
          "name": "Indique",
          "note": "Rooftop dinner facing the fort",
          "price": "₹₹",
          "when": "n"
        },
        {
          "n": 6,
          "name": "Cafe Mehran",
          "note": "Small cafe on the way up to the fort",
          "price": "₹",
          "when": "d"
        }
      ],
      "shop": [],
      "getting": [
        [
          "Clock Tower ↔ fort",
          "Walk up through the lanes",
          "20 min"
        ],
        [
          "Railway station",
          "Auto or walk",
          "10 min"
        ],
        [
          "Umaid Bhawan",
          "Auto",
          "15 min"
        ],
        [
          "Mandore",
          "Bus or auto",
          "20 min"
        ],
        [
          "Airport",
          "Taxi",
          "20 min"
        ],
        [
          "Jaisalmer",
          "Train or bus",
          "5–6 hr"
        ]
      ],
      "tips": [
        "Go to Mehrangarh early; the audio guide is worth it.",
        "Walk down from the fort through the blue lanes to the Clock Tower.",
        "Try makhaniya lassi and mirchi vada near the Clock Tower.",
        "Shopkeepers may push spice \"family recipes\": taste and compare first.",
        "Sunset from a rooftop facing the fort."
      ],
      "help": "Emergency 112 · Ambulance 108 · Tourist helpline 1363"
    },
    {
      "id": "jaisalmer",
      "name": "Jaisalmer",
      "country": "India",
      "region": "Rajasthan",
      "status": "ready",
      "checked": "draft",
      "tagline": "A golden fort in the desert",
      "aliases": [
        "golden city",
        "sonar qila",
        "thar desert",
        "sam dunes"
      ],
      "why": "A golden sandstone fort that people still live in, carved havelis, a quiet lake and camel trips into the Thar desert.",
      "sheet": "A3 landscape, front and back",
      "sides": {
        "front": "The whole town: every street, the fort, havelis, Gadisar Lake, hostels, and arrows to Bada Bagh, Kuldhara and the dunes",
        "back": "Fort & old town close-up: 8 places to eat, tips, help numbers and a \"Where I'm staying\" box"
      },
      "areas": 4,
      "priceKey": "₹ under 150 · ₹₹ 150–600 per person",
      "eat": [
        {
          "n": 1,
          "name": "Jaisal Italy",
          "note": "Italian on the fort wall, by the gate",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 2,
          "name": "The Trio",
          "note": "Rajasthani dishes, rooftop with music",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 3,
          "name": "Desert Boys Dhani",
          "note": "Garden restaurant, thali and folk dance",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 4,
          "name": "The Natraj",
          "note": "Rooftop facing the carved havelis",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 5,
          "name": "Chandan Shree",
          "note": "Cheap, filling thalis",
          "price": "₹",
          "when": "dn",
          "veg": true
        },
        {
          "n": 6,
          "name": "Kuku Coffee Shop",
          "note": "Tiny cafe inside the fort",
          "price": "₹",
          "when": "d"
        },
        {
          "n": 7,
          "name": "Saffron",
          "note": "Rooftop dinner with a fort view",
          "price": "₹₹",
          "when": "n"
        },
        {
          "n": 8,
          "name": "Bhatia Sweets",
          "note": "Ghotua laddoo and local sweets",
          "price": "₹",
          "when": "d",
          "veg": true
        }
      ],
      "shop": [],
      "getting": [
        [
          "Fort ↔ Gadisar",
          "Walk",
          "15 min"
        ],
        [
          "Railway station",
          "Auto",
          "10 min"
        ],
        [
          "Bada Bagh",
          "Auto or taxi",
          "15 min"
        ],
        [
          "Sam dunes",
          "Jeep or safari pickup",
          "1 hr"
        ],
        [
          "Jodhpur",
          "Train or bus",
          "5–6 hr"
        ],
        [
          "Airport",
          "Taxi (few flights)",
          "20 min"
        ]
      ],
      "tips": [
        "Sunrise at Gadisar Lake, sunset from Vyas Chhatri or a fort rooftop.",
        "The fort is lived in: keep voices low and give way in the lanes.",
        "Desert nights are cold from November to February; bring a layer.",
        "Hotel touts meet the trains; book your first night ahead.",
        "Carry water and a scarf for sun and sand on safari."
      ],
      "help": "Emergency 112 · Ambulance 108 · Tourist helpline 1363"
    },
    {
      "id": "hampi",
      "name": "Hampi",
      "country": "India",
      "region": "Karnataka",
      "status": "ready",
      "checked": "draft",
      "tagline": "Boulders, temples and bicycle trails",
      "aliases": [
        "vijayanagara",
        "virupaksha",
        "hospet"
      ],
      "why": "Ruins of a lost empire scattered among giant boulders and banana fields, best seen by bicycle.",
      "sheet": "A3 landscape, front and back",
      "sides": {
        "front": "The ruins: Virupaksha to Vittala and the Royal Centre, temples, hills, and arrows to Hospet, Kamalapura and Anegundi",
        "back": "Hampi Bazaar close-up: 5 places to eat, Hemakuta Hill, tips, help numbers and a \"Where I'm staying\" box"
      },
      "areas": 4,
      "priceKey": "₹ under 150 · ₹₹ 150–600 per person",
      "eat": [
        {
          "n": 1,
          "name": "Mango Tree",
          "note": "Long-loved thali and banana pancakes",
          "price": "₹₹",
          "when": "dn",
          "veg": true
        },
        {
          "n": 2,
          "name": "Gopi Roof Restaurant",
          "note": "Rooftop over the village",
          "price": "₹₹",
          "when": "dn",
          "veg": true
        },
        {
          "n": 3,
          "name": "Old Chill Out Ganesh",
          "note": "Relaxed traveller cafe",
          "price": "₹₹",
          "when": "dn",
          "veg": true
        },
        {
          "n": 4,
          "name": "Chillout Bamboo",
          "note": "Floor cushions, Indian and Israeli dishes",
          "price": "₹₹",
          "when": "dn",
          "veg": true
        },
        {
          "n": 5,
          "name": "Funky Monkey",
          "note": "Cafe in the guesthouse lanes",
          "price": "₹₹",
          "when": "dn",
          "veg": true
        }
      ],
      "shop": [],
      "getting": [
        [
          "Vittala Temple",
          "Walk the river path",
          "40 min"
        ],
        [
          "Royal Centre",
          "Bicycle or auto",
          "15 min"
        ],
        [
          "Hospet",
          "Bus from the bus stand",
          "30 min"
        ],
        [
          "Kamalapura",
          "Bus or auto",
          "15 min"
        ],
        [
          "Bengaluru",
          "Overnight bus or train from Hospet",
          "8 hr"
        ],
        [
          "Goa",
          "Overnight bus from Hospet",
          "9 hr"
        ]
      ],
      "tips": [
        "Start at sunrise: by noon the rocks are hot.",
        "One ticket covers Vittala, the Lotus Mahal and the stables; keep it.",
        "Carry water; there are few shops among the ruins.",
        "Sunset from Hemakuta Hill is free and close to the village.",
        "Monkeys snatch food near Virupaksha; keep bags closed."
      ],
      "help": "Emergency 112 · Ambulance 108 · Tourist helpline 1363"
    },
    {
      "id": "varkala",
      "name": "Varkala",
      "country": "India",
      "region": "Kerala",
      "status": "ready",
      "checked": "draft",
      "tagline": "Red cliffs over the Arabian Sea",
      "aliases": [
        "north cliff",
        "papanasam",
        "kerala beach"
      ],
      "why": "Red laterite cliffs above the Arabian Sea, a cliff path of cafes, yoga and sunsets, and a holy beach below.",
      "sheet": "A3 landscape, front and back",
      "sides": {
        "front": "Cliffs and town: every street, beaches, the temple, station, hostels, and arrows to Kappil, Jatayu and the airport",
        "back": "North Cliff close-up: 8 places to eat, the beach and temple, tips, help numbers and a \"Where I'm staying\" box"
      },
      "areas": 5,
      "priceKey": "₹ under 300 · ₹₹ 300–1000 per person",
      "eat": [
        {
          "n": 1,
          "name": "Abba",
          "note": "Sea-view restaurant on the cliff",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 2,
          "name": "God's Own Country Kitchen",
          "note": "Kerala dishes and seafood",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 3,
          "name": "InDa Cafe",
          "note": "Coffee and breakfast with a view",
          "price": "₹₹",
          "when": "d"
        },
        {
          "n": 4,
          "name": "Cafe del Mar",
          "note": "Cliff-top cafe, busy at sunset",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 5,
          "name": "Holy Rabbit Cafe",
          "note": "Small cafe on the cliff path",
          "price": "₹₹",
          "when": "d"
        },
        {
          "n": 6,
          "name": "Darjeeling Cafe",
          "note": "Cushions, music and sunsets",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 7,
          "name": "Trattorias",
          "note": "Italian on the northern cliff",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 8,
          "name": "Benny's Cafe",
          "note": "Kerala spices, books and coffee",
          "price": "₹",
          "when": "d"
        }
      ],
      "shop": [],
      "getting": [
        [
          "Cliff ↔ station",
          "Auto",
          "15 min"
        ],
        [
          "Black Beach",
          "Walk the cliff path north",
          "20 min"
        ],
        [
          "Kappil Beach",
          "Auto or scooter",
          "20 min"
        ],
        [
          "Trivandrum",
          "Train",
          "1 hr"
        ],
        [
          "Trivandrum airport",
          "Taxi",
          "1.5 hr"
        ],
        [
          "Kochi",
          "Train",
          "3–4 hr"
        ]
      ],
      "tips": [
        "Swim only between the lifeguard flags; the currents are strong.",
        "Carry a torch on the cliff path at night.",
        "Season is roughly November to March; many cafes close in the monsoon.",
        "Papanasam Beach is holy: cover up near the temple end.",
        "Fresh fish is chosen and priced by weight: ask before they cook it."
      ],
      "help": "Emergency 112 · Ambulance 108 · Tourist helpline 1363"
    },
    {
      "id": "fortkochi",
      "name": "Fort Kochi",
      "country": "India",
      "region": "Kerala",
      "status": "ready",
      "checked": "draft",
      "tagline": "Fishing nets, churches and Jew Town",
      "aliases": [
        "kochi",
        "cochin",
        "mattancherry",
        "jew town"
      ],
      "why": "Chinese fishing nets, old churches and spice warehouses in a calm, flat old port, made for walking and cycling.",
      "sheet": "A3 landscape, front and back",
      "sides": {
        "front": "Fort Kochi to Jew Town: every street, churches, the palace and synagogue, ferries, hostels, and arrows to Ernakulam and the airport",
        "back": "Fort Kochi close-up: 7 places to eat, the nets and churches, tips, help numbers and a \"Where I'm staying\" box"
      },
      "areas": 5,
      "priceKey": "₹ under 300 · ₹₹ 300–1000 per person",
      "eat": [
        {
          "n": 1,
          "name": "Kashi Art Cafe",
          "note": "Gallery cafe, breakfast and cake",
          "price": "₹₹",
          "when": "d"
        },
        {
          "n": 2,
          "name": "Loafers Corner",
          "note": "Corner cafe opposite the church",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 3,
          "name": "Qissa Café",
          "note": "Calm cafe near the jetty",
          "price": "₹₹",
          "when": "d"
        },
        {
          "n": 4,
          "name": "Tea Pot",
          "note": "Teas and cakes among old teapots",
          "price": "₹₹",
          "when": "d"
        },
        {
          "n": 5,
          "name": "Dal Roti",
          "note": "North Indian kathi rolls and thalis",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 6,
          "name": "Fusion Bay",
          "note": "Kerala seafood and Syrian Christian dishes",
          "price": "₹₹",
          "when": "dn",
          "veg": false
        },
        {
          "n": 7,
          "name": "Oceanos",
          "note": "Kerala meals and fish curry",
          "price": "₹₹",
          "when": "dn"
        }
      ],
      "shop": [],
      "getting": [
        [
          "Fort Kochi ↔ Jew Town",
          "Walk, cycle or auto",
          "30 min"
        ],
        [
          "Ernakulam",
          "Water Metro or ferry",
          "20 min"
        ],
        [
          "Ernakulam Junction stn",
          "Bus or taxi",
          "45 min"
        ],
        [
          "Kochi airport",
          "Taxi",
          "1.5 hr"
        ],
        [
          "Alleppey",
          "Bus or train",
          "1.5 hr"
        ],
        [
          "Munnar",
          "Bus",
          "5 hr"
        ]
      ],
      "tips": [
        "Watch the fishing nets being worked at sunset.",
        "Book a Kathakali show; come early to watch the make-up.",
        "The palace and the synagogue close on some days; check first.",
        "Buy fish at the nets and have a nearby stall cook it.",
        "Afternoon heat is strong; explore early and late."
      ],
      "help": "Emergency 112 · Ambulance 108 · Tourist helpline 1363"
    },
    {
      "id": "pondicherry",
      "name": "Pondicherry",
      "country": "India",
      "region": "Puducherry",
      "status": "ready",
      "checked": "draft",
      "tagline": "French streets by the Bay of Bengal",
      "aliases": [
        "puducherry",
        "pondy",
        "white town",
        "auroville"
      ],
      "why": "A French quarter of yellow walls and bougainvillea, a seafront promenade, and Auroville a scooter ride away.",
      "sheet": "A3 landscape, front and back",
      "sides": {
        "front": "White Town to the bus stand: every street, churches, temples, station, hostels, and arrows to Auroville and the beaches",
        "back": "White Town close-up: 8 places to eat, the promenade, tips, help numbers and a \"Where I'm staying\" box"
      },
      "areas": 4,
      "priceKey": "₹ under 200 · ₹₹ 200–800 per person",
      "eat": [
        {
          "n": 1,
          "name": "Baker Street",
          "note": "French bakery: croissants and quiche",
          "price": "₹₹",
          "when": "d"
        },
        {
          "n": 2,
          "name": "Surguru Spot",
          "note": "South Indian meals and dosa",
          "price": "₹",
          "when": "dn",
          "veg": true
        },
        {
          "n": 3,
          "name": "Coromandel Cafe",
          "note": "Garden cafe in a colonial villa",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 4,
          "name": "Cafe Xtasi",
          "note": "Wood-fired pizza",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 5,
          "name": "Rendezvous",
          "note": "French and seafood, rooftop",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 6,
          "name": "Indian Coffee House",
          "note": "Old-school filter coffee and snacks",
          "price": "₹",
          "when": "dn"
        },
        {
          "n": 7,
          "name": "Le Cafe",
          "note": "Seafront cafe on the promenade",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 8,
          "name": "ZUKA",
          "note": "Chocolates and desserts",
          "price": "₹₹",
          "when": "dn"
        }
      ],
      "shop": [],
      "getting": [
        [
          "Tamil Quarter",
          "Walk or cycle",
          "10 min"
        ],
        [
          "Auroville",
          "Scooter or taxi",
          "30 min"
        ],
        [
          "Paradise Beach",
          "Auto, then boat",
          "45 min"
        ],
        [
          "Serenity Beach",
          "Auto or scooter",
          "15 min"
        ],
        [
          "Chennai",
          "Bus from the new bus stand",
          "3–4 hr"
        ],
        [
          "Chennai airport",
          "Taxi",
          "3 hr"
        ]
      ],
      "tips": [
        "Walk the promenade at sunrise or after dark, when cars are kept off.",
        "Rock Beach is for walking, not swimming; swim at Serenity or Paradise.",
        "Book Auroville's Matrimandir viewing at the visitor centre first.",
        "Keep quiet in the Aurobindo Ashram; check its opening hours.",
        "Rent a bicycle: the White Town grid is flat and shady."
      ],
      "help": "Emergency 112 · Ambulance 108 · Tourist helpline 1363"
    },
    {
      "id": "amritsar",
      "name": "Amritsar",
      "country": "India",
      "region": "Punjab",
      "status": "ready",
      "checked": "draft",
      "tagline": "The Golden Temple and the old city",
      "aliases": [
        "golden temple",
        "harmandir sahib",
        "wagah"
      ],
      "why": "The Golden Temple, open day and night with a free kitchen for all, and the old city's dhabas, kulchas and lassi.",
      "sheet": "A3 landscape, front and back",
      "sides": {
        "front": "The old city and around: every street, the temple, fort, station, hostels, and arrows to the Wagah border and the airport",
        "back": "Golden Temple close-up: 5 places to eat, Jallianwala Bagh, tips, help numbers and a \"Where I'm staying\" box"
      },
      "areas": 4,
      "priceKey": "₹ under 150 · ₹₹ 150–500 per person",
      "eat": [
        {
          "n": 1,
          "name": "Kesar Da Dhaba",
          "note": "Dal, paratha and phirni since 1916",
          "price": "₹₹",
          "when": "dn",
          "veg": true
        },
        {
          "n": 2,
          "name": "Bharawan Da Dhaba",
          "note": "Amritsari kulcha and thali by Town Hall",
          "price": "₹",
          "when": "dn",
          "veg": true
        },
        {
          "n": 3,
          "name": "Brothers Dhaba",
          "note": "Paneer, dal and lassi",
          "price": "₹",
          "when": "dn",
          "veg": true
        },
        {
          "n": 4,
          "name": "Gurdas Ram Jalebi",
          "note": "Hot jalebi from a famous stall",
          "price": "₹",
          "when": "dn",
          "veg": true
        },
        {
          "n": 5,
          "name": "Sanjha Chulha",
          "note": "Amritsari kulcha straight from the tandoor",
          "price": "₹",
          "when": "d",
          "veg": true
        }
      ],
      "shop": [],
      "getting": [
        [
          "Station ↔ temple",
          "Free temple bus or e-rickshaw",
          "15 min"
        ],
        [
          "Wagah border",
          "Shared taxi or bus",
          "45 min"
        ],
        [
          "Airport",
          "Free shuttle from the temple",
          "30 min"
        ],
        [
          "Delhi",
          "Train (Shatabdi)",
          "6 hr"
        ],
        [
          "McLeod Ganj",
          "Bus or taxi",
          "5–6 hr"
        ],
        [
          "Jallianwala Bagh",
          "Walk from the temple",
          "5 min"
        ]
      ],
      "tips": [
        "Cover your head (scarves are free) and leave shoes at the free shoe stand.",
        "Visit at night and at dawn: lit up, calm, with live hymns.",
        "Eat at the free langar and offer to help wash up.",
        "No smoking, alcohol or tobacco anywhere near the temple.",
        "The Wagah ceremony fills up: arrive two hours early."
      ],
      "help": "Emergency 112 · Ambulance 108 · Tourist helpline 1363"
    },
    {
      "id": "mumbai",
      "name": "Mumbai",
      "country": "India",
      "region": "Maharashtra",
      "status": "ready",
      "checked": "draft",
      "tagline": "Colaba, Fort and Marine Drive",
      "aliases": [
        "bombay",
        "colaba",
        "gateway of india",
        "fort"
      ],
      "why": "Colonial Gothic stations and sea-front promenades, the Gateway of India, Irani cafés and the city's busiest street food.",
      "sheet": "A3 landscape, front and back",
      "sides": {
        "front": "Colaba to Marine Drive: every street, the Gateway, CST station, museums, hostels, and arrows to Elephanta and the airport",
        "back": "Colaba & Fort close-up: 7 places to eat, the Causeway market, tips, help numbers and a \"Where I'm staying\" box"
      },
      "areas": 6,
      "priceKey": "₹ under 250 · ₹₹ 250–800 · ₹₹₹ 800+ per person",
      "eat": [
        {
          "n": 1,
          "name": "Leopold Cafe",
          "note": "Famous old cafe on the Causeway",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 2,
          "name": "Cafe Mondegar",
          "note": "Jukebox and cartoon murals",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 3,
          "name": "Olympia Coffee House",
          "note": "Old Irani cafe: keema and chai",
          "price": "₹",
          "when": "d"
        },
        {
          "n": 4,
          "name": "Delhi Darbar",
          "note": "Biryani and kebabs",
          "price": "₹₹",
          "when": "dn",
          "veg": false
        },
        {
          "n": 5,
          "name": "Theobroma",
          "note": "Brownies and bakery",
          "price": "₹₹",
          "when": "d"
        },
        {
          "n": 6,
          "name": "Trishna",
          "note": "Coastal seafood, famous for crab",
          "price": "₹₹₹",
          "when": "dn",
          "veg": false
        },
        {
          "n": 7,
          "name": "Chetana",
          "note": "Rajasthani and Gujarati thali",
          "price": "₹₹",
          "when": "dn",
          "veg": true
        }
      ],
      "shop": [
        {
          "l": "A",
          "name": "Colaba Causeway",
          "note": "Street stalls: clothes, bags, jewellery"
        }
      ],
      "getting": [
        [
          "Colaba ↔ CSMT",
          "Taxi or bus",
          "15 min"
        ],
        [
          "Elephanta Caves",
          "Ferry from the Gateway",
          "1 hr"
        ],
        [
          "Bandra",
          "Train from Churchgate",
          "30 min"
        ],
        [
          "Airport",
          "Taxi or app cab",
          "1–1.5 hr"
        ],
        [
          "Goa",
          "Train (Konkan line)",
          "9–12 hr"
        ],
        [
          "Pune",
          "Train from CSMT",
          "3 hr"
        ]
      ],
      "tips": [
        "Walk Marine Drive at sunset, from Nariman Point to Chowpatty.",
        "Trains have women-only coaches; watch your bags at the doors.",
        "Elephanta ferries stop in the monsoon and on Mondays the caves close.",
        "Colaba Causeway stalls expect bargaining; start at half.",
        "Carry water: humid all year, very hot in April and May."
      ],
      "help": "Emergency 112 · Ambulance 108 · Tourist helpline 1363"
    },
    {
      "id": "kolkata",
      "name": "Kolkata",
      "country": "India",
      "region": "West Bengal",
      "status": "ready",
      "checked": "draft",
      "tagline": "Old Calcutta, by the Hooghly",
      "aliases": [
        "calcutta",
        "park street",
        "sudder street",
        "howrah"
      ],
      "why": "Old Calcutta by the Hooghly: the Victoria Memorial, Howrah Bridge, College Street books and the best sweets in India.",
      "sheet": "A3 landscape, front and back",
      "sides": {
        "front": "Howrah Bridge to the Victoria Memorial: every street, the Maidan, markets, hostels, and arrows to Kumartuli, Kalighat and the airport",
        "back": "Sudder & Park Street close-up: 9 places to eat, New Market, tips, help numbers and a \"Where I'm staying\" box"
      },
      "areas": 7,
      "priceKey": "₹ under 200 · ₹₹ 200–800 per person",
      "eat": [
        {
          "n": 1,
          "name": "Peter Cat",
          "note": "Chelo kebab, a Park Street classic",
          "price": "₹₹",
          "when": "dn",
          "veg": false
        },
        {
          "n": 2,
          "name": "Flurys",
          "note": "Tea room and pastries since 1927",
          "price": "₹₹",
          "when": "d"
        },
        {
          "n": 3,
          "name": "Mocambo",
          "note": "Old-world continental dishes",
          "price": "₹₹",
          "when": "dn",
          "veg": false
        },
        {
          "n": 4,
          "name": "Trincas",
          "note": "Live music in the evening",
          "price": "₹₹",
          "when": "n"
        },
        {
          "n": 5,
          "name": "Kusum Rolls",
          "note": "Kathi rolls to go",
          "price": "₹",
          "when": "dn"
        },
        {
          "n": 6,
          "name": "Nahoum's",
          "note": "Old Jewish bakery in New Market",
          "price": "₹",
          "when": "d"
        },
        {
          "n": 7,
          "name": "Blue Sky Cafe",
          "note": "Backpacker cafe on Sudder Street",
          "price": "₹",
          "when": "dn"
        },
        {
          "n": 8,
          "name": "Nizam's",
          "note": "Where the kathi roll began",
          "price": "₹",
          "when": "dn",
          "veg": false
        },
        {
          "n": 9,
          "name": "Aminia",
          "note": "Biryani and Mughlai dishes",
          "price": "₹₹",
          "when": "dn",
          "veg": false
        }
      ],
      "shop": [
        {
          "l": "A",
          "name": "New Market",
          "note": "Hundreds of stalls: clothes, spices, bags"
        }
      ],
      "getting": [
        [
          "Sudder St ↔ Howrah",
          "Metro or taxi",
          "30 min"
        ],
        [
          "College Street",
          "Metro to Central, walk",
          "20 min"
        ],
        [
          "Howrah ↔ Babughat",
          "Ferry across the river",
          "10 min"
        ],
        [
          "Kalighat",
          "Metro from Park Street",
          "15 min"
        ],
        [
          "Airport",
          "Taxi or app cab",
          "1 hr"
        ],
        [
          "Darjeeling",
          "Train to NJP, then jeep",
          "12–14 hr"
        ]
      ],
      "tips": [
        "Visit the Victoria Memorial early, then walk across the Maidan.",
        "Sweets to try: rosogolla, mishti doi and sandesh.",
        "Take the river ferry to see Howrah Bridge from the water.",
        "New Market porters may follow you; a firm \"no thanks\" works.",
        "Durga Puja (Sep/Oct) is huge: book rooms early."
      ],
      "help": "Emergency 112 · Ambulance 108 · Tourist helpline 1363"
    },
    {
      "id": "leh",
      "name": "Leh",
      "country": "India",
      "region": "Ladakh",
      "status": "ready",
      "checked": "draft",
      "tagline": "Palaces, stupas and high mountain air",
      "aliases": [
        "ladakh",
        "shanti stupa",
        "khardung la",
        "nubra",
        "pangong"
      ],
      "why": "A mud-brick old town under a nine-storey palace, prayer flags, stupas and high mountain passes at 3,500 m.",
      "sheet": "A3 landscape, front and back",
      "sides": {
        "front": "The whole town: every street, Leh Palace, Shanti Stupa, the bazaar, hostels, and arrows to the airport, Thiksey & Hemis and Khardung La",
        "back": "Main Bazaar close-up: 8 places to eat, tips, help numbers and a \"Where I'm staying\" box"
      },
      "areas": 5,
      "priceKey": "₹ under 250 · ₹₹ 250–800 per person",
      "eat": [
        {
          "n": 1,
          "name": "Lamayuru Restaurant",
          "note": "Thukpa, momos and Indian dishes",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 2,
          "name": "The Tibetan Kitchen",
          "note": "Tibetan dishes, book ahead in season",
          "price": "₹₹",
          "when": "n"
        },
        {
          "n": 3,
          "name": "Summer Harvest",
          "note": "Long-running Fort Road restaurant",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 4,
          "name": "Chopsticks Noodle Bar",
          "note": "Noodles and Asian bowls",
          "price": "₹₹",
          "when": "dn"
        },
        {
          "n": 5,
          "name": "Gesmo",
          "note": "Breakfast, cakes and yak-cheese pizza",
          "price": "₹₹",
          "when": "d"
        },
        {
          "n": 6,
          "name": "Lala's Cafe",
          "note": "Old house cafe in the old town",
          "price": "₹₹",
          "when": "d"
        },
        {
          "n": 7,
          "name": "Wanderers Terrace",
          "note": "Rooftop cafe over the bazaar",
          "price": "₹₹",
          "when": "d"
        },
        {
          "n": 8,
          "name": "Penguin Bakery",
          "note": "Bread and apple pie",
          "price": "₹",
          "when": "d"
        }
      ],
      "shop": [],
      "getting": [
        [
          "Shanti Stupa",
          "Walk up the steps",
          "30 min"
        ],
        [
          "Airport",
          "Taxi",
          "15 min"
        ],
        [
          "Thiksey monastery",
          "Bus or taxi",
          "40 min"
        ],
        [
          "Nubra Valley",
          "Shared taxi over Khardung La",
          "5 hr"
        ],
        [
          "Pangong Lake",
          "Shared taxi or bus",
          "5 hr"
        ],
        [
          "Manali",
          "Bus or shared taxi (summer only)",
          "2 days"
        ]
      ],
      "tips": [
        "Rest for 2 days when you arrive: Leh is at 3,500 m.",
        "Drink lots of water and skip alcohol until you adjust.",
        "Refill bottles at water stations instead of buying plastic.",
        "Say \"Julley\" for hello, thank you and goodbye.",
        "Walk clockwise around stupas and prayer wheels."
      ],
      "help": "Emergency 112 · Ambulance 108 · Tourist helpline 1363"
    },
    { id: "panjim", name: "Panjim", country: "India", region: "Goa", status: "soon", tagline: "Old Latin quarter and river walks", aliases: ["goa", "panaji", "fontainhas"] },
    { id: "kathmandu", name: "Kathmandu", country: "Nepal", region: "Bagmati", status: "soon", tagline: "Thamel, temples and Durbar Square", aliases: ["thamel"] },
    { id: "bangkok", name: "Bangkok", country: "Thailand", region: "Old Town", status: "soon", tagline: "Temples, river boats and night food", aliases: ["khao san", "krung thep"] },
    { id: "hanoi", name: "Hanoi", country: "Vietnam", region: "Old Quarter", status: "soon", tagline: "Old Quarter streets, lakes and street food" },
    { id: "lisbon", name: "Lisbon", country: "Portugal", region: "Lisboa", status: "soon", tagline: "Hills, trams and viewpoints", aliases: ["lisboa"] }
  ]
};
