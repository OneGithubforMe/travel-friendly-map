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
    { id: "varanasi", name: "Varanasi", country: "India", region: "Uttar Pradesh", status: "soon", tagline: "Ghats, lanes and boat rides at dawn", aliases: ["banaras", "benares", "kashi"] },
    { id: "rishikesh", name: "Rishikesh", country: "India", region: "Uttarakhand", status: "soon", tagline: "River, bridges and slow mornings" },
    { id: "udaipur", name: "Udaipur", country: "India", region: "Rajasthan", status: "soon", tagline: "Lakes, palaces and sunset rooftops" },
    { id: "pushkar", name: "Pushkar", country: "India", region: "Rajasthan", status: "soon", tagline: "A holy lake ringed by ghats and cafes" },
    { id: "hampi", name: "Hampi", country: "India", region: "Karnataka", status: "soon", tagline: "Boulders, temples and bicycle trails" },
    { id: "panjim", name: "Panjim", country: "India", region: "Goa", status: "soon", tagline: "Old Latin quarter and river walks", aliases: ["goa", "panaji", "fontainhas"] },
    { id: "kathmandu", name: "Kathmandu", country: "Nepal", region: "Bagmati", status: "soon", tagline: "Thamel, temples and Durbar Square", aliases: ["thamel"] },
    { id: "bangkok", name: "Bangkok", country: "Thailand", region: "Old Town", status: "soon", tagline: "Temples, river boats and night food", aliases: ["khao san", "krung thep"] },
    { id: "hanoi", name: "Hanoi", country: "Vietnam", region: "Old Quarter", status: "soon", tagline: "Old Quarter streets, lakes and street food" },
    { id: "lisbon", name: "Lisbon", country: "Portugal", region: "Lisboa", status: "soon", tagline: "Hills, trams and viewpoints", aliases: ["lisboa"] }
  ]
};
