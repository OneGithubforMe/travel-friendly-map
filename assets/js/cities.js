/* All city content for the website. To add a city:
 *  1. Add an entry below. While its map is being drawn, give it status "soon" (name, country, region and tagline are enough).
 *  2. When the map is ready, put the drawings in maps/<id>/front.svg and maps/<id>/back.svg,
 *     fill in the lists, set status "ready", then run `npm run pdfs` and `npm test`.
 *  checked: "draft" until places, prices and times are verified; then the month, e.g. "2027-01".
 *  Site rule: English only, no local scripts.
 *  eat.when: "d" day, "n" night, "dn" both. eat.price: one to three currency signs (cheap to pricey).
 */
window.LOOKABOUT = {
  cities: [
    {
      id: "jaipur", name: "Jaipur", country: "India", region: "Rajasthan", status: "ready", checked: "draft",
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
        {"n": 10, "name": "Rawat Mishthan Bhandar", "note": "Mawa kachori (old-city branch)", "price": "₹", "when": "d", "veg": true},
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
      "checked": "draft",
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
      "checked": "draft",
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
      "checked": "draft",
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
    { id: "rishikesh", name: "Rishikesh", country: "India", region: "Uttarakhand", status: "soon", tagline: "River, bridges and slow mornings" },
    { id: "pushkar", name: "Pushkar", country: "India", region: "Rajasthan", status: "soon", tagline: "A holy lake ringed by ghats and cafes" },
    { id: "hampi", name: "Hampi", country: "India", region: "Karnataka", status: "soon", tagline: "Boulders, temples and bicycle trails" },
    { id: "panjim", name: "Panjim", country: "India", region: "Goa", status: "soon", tagline: "Old Latin quarter and river walks", aliases: ["goa", "panaji", "fontainhas"] },
    { id: "kathmandu", name: "Kathmandu", country: "Nepal", region: "Bagmati", status: "soon", tagline: "Thamel, temples and Durbar Square", aliases: ["thamel"] },
    { id: "bangkok", name: "Bangkok", country: "Thailand", region: "Old Town", status: "soon", tagline: "Temples, river boats and night food", aliases: ["khao san", "krung thep"] },
    { id: "hanoi", name: "Hanoi", country: "Vietnam", region: "Old Quarter", status: "soon", tagline: "Old Quarter streets, lakes and street food" },
    { id: "lisbon", name: "Lisbon", country: "Portugal", region: "Lisboa", status: "soon", tagline: "Hills, trams and viewpoints", aliases: ["lisboa"] }
  ]
};
