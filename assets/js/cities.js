/* Lookabout city data.
 * To add a city: copy one entry, give it a unique lower-case id, and set its places.
 * Map coordinates are on a 1414 x 1000 sheet (A3 landscape): x 0 = left, y 0 = top.
 * Keep places clear of the title box (top-left), notes box (bottom-left) and the
 * "getting around" box (bottom-right, only drawn when gettingAround is set).
 * icon: one of fort, palace, temple, food, market, view, beach, ghat, tram, bridge, street, sun, boat.
 * labelSide: "left" puts the label on the left of the pin (use near the right edge).
 * back: optional second side of the map (one walkable area up close).
 * status: "draft" means facts still need checking against real sources.
 */
window.LOOKABOUT = window.LOOKABOUT || {};
window.LOOKABOUT.cities = [
  {
    "id": "jaipur",
    "name": "Jaipur",
    "shortName": "Jaipur",
    "color": "#e2557a",
    "tagline": "The Pink City, made for wandering",
    "aliases": [
      "Pink City"
    ],
    "art": {
      "seed": 11,
      "hills": true,
      "water": null
    },
    "whyGo": [
      "Every wall is the colour of a strawberry milkshake.",
      "Forts on the hills, bazaars below, chai at every corner.",
      "Haggle for block prints in Johari Bazaar.",
      "Watch the whole city turn gold from Nahargarh at sunset."
    ],
    "places": [
      {
        "name": "Amber Fort",
        "icon": "fort",
        "x": 1180,
        "y": 170,
        "note": "Climb early, beat the heat",
        "labelSide": "left"
      },
      {
        "name": "Nahargarh Fort",
        "icon": "view",
        "x": 560,
        "y": 300,
        "note": "Sunset over the city"
      },
      {
        "name": "Hawa Mahal",
        "icon": "palace",
        "x": 760,
        "y": 470,
        "note": "953 little windows"
      },
      {
        "name": "City Palace",
        "icon": "palace",
        "x": 520,
        "y": 600,
        "note": "Peacock gate courtyard"
      },
      {
        "name": "Jantar Mantar",
        "icon": "sun",
        "x": 600,
        "y": 780,
        "note": "A giant stone sundial"
      },
      {
        "name": "Johari Bazaar",
        "icon": "market",
        "x": 1000,
        "y": 700,
        "note": "Gems and block prints",
        "labelSide": "left"
      },
      {
        "name": "Lassi stop",
        "icon": "food",
        "x": 1040,
        "y": 880,
        "note": "Thick lassi, clay cups",
        "labelSide": "left"
      }
    ],
    "gettingAround": [
      "E-rickshaw ₹20–50 a hop",
      "Agree the fare first",
      "Metro to Badi Chaupar",
      "Old city? Just walk."
    ],
    "back": {
      "title": "Walk the Pink City",
      "subtitle": "The old walled city: one easy grid.",
      "eat": [
        {
          "name": "Laxmi Mishthan Bhandar",
          "note": "Thali and Rajasthani sweets",
          "price": "₹₹",
          "when": "day+evening",
          "veg": true,
          "x": 1080,
          "y": 610
        },
        {
          "name": "Kachori stalls",
          "note": "Hot pyaaz kachori for breakfast",
          "price": "₹",
          "when": "day",
          "veg": true,
          "x": 760,
          "y": 540
        },
        {
          "name": "Wind View Café",
          "note": "Rooftop, faces Hawa Mahal",
          "price": "₹₹",
          "when": "day",
          "veg": false,
          "x": 1215,
          "y": 440
        },
        {
          "name": "Pandit Kulfi",
          "note": "Kulfi in a clay pot",
          "price": "₹",
          "when": "evening",
          "veg": true,
          "x": 1170,
          "y": 245
        },
        {
          "name": "Lassiwala",
          "note": "Lassi in a kulhad, MI Road",
          "price": "₹",
          "when": "day",
          "veg": true,
          "x": 860,
          "y": 860
        },
        {
          "name": "Gulab Ji Chai",
          "note": "Chai and bun maska, MI Road",
          "price": "₹",
          "when": "day+evening",
          "veg": true,
          "x": 1190,
          "y": 860
        }
      ],
      "shop": [
        {
          "name": "Johari Bazaar",
          "note": "Gems, silver, block-print saris",
          "x": 1125,
          "y": 700
        },
        {
          "name": "Bapu Bazaar",
          "note": "Juttis, textiles, perfume oils",
          "x": 1000,
          "y": 750
        },
        {
          "name": "Maniharon ka Rasta",
          "note": "Lac bangles made in front of you",
          "x": 650,
          "y": 395
        },
        {
          "name": "Chaura Rasta",
          "note": "Books, maps and stationery",
          "x": 920,
          "y": 630
        }
      ],
      "sights": [
        {
          "name": "Hawa Mahal",
          "x": 1140,
          "y": 345
        },
        {
          "name": "City Palace",
          "x": 975,
          "y": 235
        },
        {
          "name": "Jantar Mantar",
          "x": 830,
          "y": 325
        }
      ],
      "driverCard": {
        "local": "कृपया मुझे हवा महल ले चलिए",
        "english": "Please take me to Hawa Mahal"
      },
      "phrases": [
        {
          "local": "नमस्ते",
          "english": "hello"
        },
        {
          "local": "कितने का है?",
          "english": "how much?"
        },
        {
          "local": "धन्यवाद",
          "english": "thank you"
        }
      ],
      "layout": {
        "walls": [600, 70, 1370, 790],
        "grid": true,
        "parks": [[905, 150, 140, 190]],
        "roads": ["M600 470H1370", "M760 470V790", "M920 470V790", "M1080 70V790", "M920 750H1080", "M560 850H1400"],
        "squares": [[760, 470, "Choti Chaupar"], [1080, 470, "Badi Chaupar"]],
        "streetLabels": [[616, 462, "Chandpole Bazaar"], [800, 500, "Tripolia Bazaar"], [1180, 462, "Ramganj Bazaar"], [752, 700, "Kishanpole Bazaar", -90], [912, 725, "Chaura Rasta", -90], [1072, 140, "Hawa Mahal Road", 90], [930, 742, "Bapu Bazaar"], [1240, 842, "M.I. Road"]],
        "gates": [[600, 470, "Chandpole", "right"], [1370, 470, "Suraj Pol", "left"], [760, 790, "Ajmeri Gate"], [920, 790, "New Gate"], [1080, 790, "Sanganeri Gate"]]
      },
      "emergency": "Emergency 112 · Ambulance 108 · Tourist help 1800-11-1363"
    },
    "status": "draft"
  },
  {
    "id": "varanasi",
    "name": "Varanasi",
    "shortName": "Varanasi",
    "color": "#f0a020",
    "tagline": "Old as stories, alive at dawn",
    "aliases": [
      "Benares",
      "Banaras",
      "Kashi"
    ],
    "art": {
      "seed": 23,
      "hills": false,
      "water": "river-r"
    },
    "whyGo": [
      "Sunrise on the Ganga is the best alarm clock you'll ever have.",
      "Ghats, bells, boats and chai, all on one walk.",
      "Get happily lost in lanes too narrow for cars.",
      "The evening aarti: fire, songs and a river full of lamps."
    ],
    "places": [
      {
        "name": "Assi Ghat",
        "icon": "ghat",
        "x": 1010,
        "y": 860,
        "note": "Sunrise chai & aarti",
        "labelSide": "left"
      },
      {
        "name": "Boat at dawn",
        "icon": "boat",
        "x": 1220,
        "y": 740,
        "note": "See the ghats from water",
        "labelSide": "left"
      },
      {
        "name": "Dashashwamedh Ghat",
        "icon": "ghat",
        "x": 1030,
        "y": 560,
        "note": "The big evening aarti",
        "labelSide": "left"
      },
      {
        "name": "Kachori Gali",
        "icon": "food",
        "x": 560,
        "y": 640,
        "note": "Breakfast street snacks"
      },
      {
        "name": "Kashi Vishwanath",
        "icon": "temple",
        "x": 640,
        "y": 380,
        "note": "Golden spire, tiny lanes"
      },
      {
        "name": "Manikarnika Ghat",
        "icon": "ghat",
        "x": 1020,
        "y": 200,
        "note": "Watch quietly, no photos",
        "labelSide": "left"
      }
    ],
    "status": "draft"
  },
  {
    "id": "rishikesh",
    "name": "Rishikesh",
    "shortName": "Rishikesh",
    "color": "#1aa39a",
    "tagline": "Mountains, a river and slow mornings",
    "aliases": [],
    "art": {
      "seed": 37,
      "hills": true,
      "water": "river-m"
    },
    "whyGo": [
      "The Ganga runs green and fast right through town.",
      "Cross swaying bridges with cows and monkeys.",
      "Yoga at dawn, rafting by noon, momos by sunset.",
      "Short hikes end at waterfalls, not car parks."
    ],
    "places": [
      {
        "name": "Rafting point",
        "icon": "boat",
        "x": 470,
        "y": 200,
        "note": "Rapids start upstream"
      },
      {
        "name": "Neer Garh Waterfall",
        "icon": "view",
        "x": 1200,
        "y": 100,
        "note": "Short hike, icy pool",
        "labelSide": "left"
      },
      {
        "name": "Laxman Jhula",
        "icon": "bridge",
        "x": 820,
        "y": 330,
        "note": "Wobbly bridge, cows too"
      },
      {
        "name": "Café row",
        "icon": "food",
        "x": 560,
        "y": 430,
        "note": "Momos over the river"
      },
      {
        "name": "Ram Jhula",
        "icon": "bridge",
        "x": 730,
        "y": 600,
        "note": "Cross with the monkeys"
      },
      {
        "name": "Beatles Ashram",
        "icon": "temple",
        "x": 980,
        "y": 780,
        "note": "Graffiti in the jungle"
      },
      {
        "name": "Triveni Ghat",
        "icon": "ghat",
        "x": 520,
        "y": 860,
        "note": "Evening fire aarti"
      }
    ],
    "status": "draft"
  },
  {
    "id": "goa",
    "name": "Goa (North)",
    "shortName": "Goa",
    "color": "#f2704f",
    "tagline": "Beaches, forts and fish curry",
    "aliases": [
      "Panaji",
      "Panjim",
      "Anjuna",
      "Calangute"
    ],
    "art": {
      "seed": 41,
      "hills": false,
      "water": "coast-l"
    },
    "whyGo": [
      "Sand in your shoes by breakfast.",
      "Old Portuguese streets painted every colour.",
      "A fort on every headland, a sunset from each one.",
      "Fish curry rice tastes better with sea air."
    ],
    "places": [
      {
        "name": "Arambol Beach",
        "icon": "beach",
        "x": 480,
        "y": 140,
        "note": "Drum circle at sunset"
      },
      {
        "name": "Chapora Fort",
        "icon": "fort",
        "x": 1000,
        "y": 200,
        "note": "Climb for the coastline"
      },
      {
        "name": "Anjuna Flea Market",
        "icon": "market",
        "x": 760,
        "y": 330,
        "note": "Wednesdays only"
      },
      {
        "name": "Baga Beach",
        "icon": "beach",
        "x": 420,
        "y": 480,
        "note": "Shacks and sea breeze"
      },
      {
        "name": "Fontainhas",
        "icon": "street",
        "x": 820,
        "y": 600,
        "note": "Latin quarter, bright houses"
      },
      {
        "name": "Fish curry rice",
        "icon": "food",
        "x": 560,
        "y": 760,
        "note": "At any local shack"
      },
      {
        "name": "Old Goa",
        "icon": "temple",
        "x": 1120,
        "y": 880,
        "note": "Old churches, big domes",
        "labelSide": "left"
      }
    ],
    "status": "draft"
  },
  {
    "id": "lisbon",
    "name": "Lisbon",
    "shortName": "Lisbon",
    "color": "#3b82d6",
    "tagline": "Hills, trams and custard tarts",
    "aliases": [
      "Lisboa"
    ],
    "art": {
      "seed": 53,
      "hills": false,
      "water": "coast-b"
    },
    "whyGo": [
      "Seven hills means a viewpoint around every corner.",
      "The yellow tram climbs streets you'd never walk up.",
      "Blue tiles on the houses, warm tarts in your hand.",
      "Alfama is a maze. Getting lost is the plan."
    ],
    "places": [
      {
        "name": "Belém Tower",
        "icon": "fort",
        "x": 440,
        "y": 820,
        "note": "Riverside lace in stone"
      },
      {
        "name": "Pastéis de Belém",
        "icon": "food",
        "x": 820,
        "y": 740,
        "note": "Warm custard tarts"
      },
      {
        "name": "LX Factory",
        "icon": "market",
        "x": 480,
        "y": 620,
        "note": "Bookshop in a printing press"
      },
      {
        "name": "Tram 28",
        "icon": "tram",
        "x": 560,
        "y": 420,
        "note": "Hop on, hold tight"
      },
      {
        "name": "Senhora do Monte",
        "icon": "view",
        "x": 760,
        "y": 150,
        "note": "Best viewpoint in town"
      },
      {
        "name": "Castelo de São Jorge",
        "icon": "fort",
        "x": 1150,
        "y": 300,
        "note": "Peacocks on the walls",
        "labelSide": "left"
      },
      {
        "name": "Alfama",
        "icon": "street",
        "x": 980,
        "y": 520,
        "note": "Get lost on purpose"
      }
    ],
    "status": "draft"
  }
];

/* Cities being drawn. Shown as "coming soon". */
window.LOOKABOUT.comingSoon = ["Udaipur", "Hampi", "Porto"];
