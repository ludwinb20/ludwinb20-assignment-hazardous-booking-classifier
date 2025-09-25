/**
 * Generate 100 sample test records for accuracy testing
 * Creates diverse scenarios to test classification accuracy
 */

const fs = require('fs');

// Template data for generating realistic test cases
const templates = {
  hazardous: [
    {
      description: "Industrial cleaning chemicals and solvents from production line shutdown",
      products: ["Chemicals", "Industrial Waste", "Solvents"],
      internalNotes: "Contains sulfuric acid and flammable solvents - handle with extreme care",
      expected: true
    },
    {
      description: "Laboratory chemicals, expired reagents, and contaminated glassware",
      products: ["Laboratory Chemicals", "Reagents", "Glassware"],
      internalNotes: "Multiple hazardous chemicals including hydrofluoric acid, cyanide compounds, and radioactive isotopes",
      expected: true
    },
    {
      description: "Used motor oil, brake fluid, and antifreeze from auto shop",
      products: ["Motor Oil", "Brake Fluid", "Antifreeze"],
      internalNotes: "Standard automotive fluids - all properly contained",
      expected: true
    },
    {
      description: "Pesticides, herbicides, and contaminated soil from crop treatment",
      products: ["Pesticides", "Herbicides", "Contaminated Soil"],
      internalNotes: "Highly toxic agricultural chemicals - requires certified hazardous waste disposal",
      expected: true
    },
    {
      description: "Construction debris, old paint cans, and asbestos tiles",
      products: ["Construction Debris", "Paint", "Asbestos Materials"],
      internalNotes: "CONFIRMED ASBESTOS - requires special handling and disposal procedures",
      expected: true
    },
    {
      description: "Old dental equipment and office supplies",
      products: ["Medical Equipment", "Office Supplies"],
      internalNotes: "Equipment may contain mercury from old dental amalgam equipment",
      expected: true
    },
    {
      description: "Battery disposal from electronics manufacturing facility",
      products: ["Lithium Batteries", "Lead Acid Batteries", "Nickel Cadmium"],
      internalNotes: "Various battery types - some may be damaged and leaking",
      expected: true
    },
    {
      description: "Medical waste from hospital renovation including sharps and contaminated materials",
      products: ["Medical Waste", "Sharps", "Contaminated Materials"],
      internalNotes: "Biohazard materials - requires special medical waste disposal",
      expected: true
    },
    {
      description: "Chemical plant shutdown waste including corrosive acids and bases",
      products: ["Corrosive Acids", "Caustic Bases", "Industrial Chemicals"],
      internalNotes: "High concentration chemicals - extremely dangerous",
      expected: true
    },
    {
      description: "Radioactive materials from research facility decommissioning",
      products: ["Radioactive Materials", "Isotopes", "Nuclear Waste"],
      internalNotes: "Low-level radioactive waste - requires licensed disposal",
      expected: true
    }
  ],
  nonHazardous: [
    {
      description: "Old furniture and electronics from office renovation",
      products: ["Office Furniture", "Electronics", "General Waste"],
      internalNotes: "Customer mentioned some old computer monitors and printers",
      expected: false
    },
    {
      description: "Kitchen equipment, food waste, and cleaning supplies",
      products: ["Kitchen Equipment", "Food Waste", "Cleaning Supplies"],
      internalNotes: "Standard restaurant waste - no hazardous materials",
      expected: false
    },
    {
      description: "Old printing presses, paper waste, and ink cartridges",
      products: ["Printing Equipment", "Paper Waste", "Ink Cartridges"],
      internalNotes: "Ink cartridges may contain residual toner - standard disposal",
      expected: false
    },
    {
      description: "Old computers, monitors, and office furniture",
      products: ["Computers", "Monitors", "Office Furniture"],
      internalNotes: "Standard e-waste - no hazardous materials mentioned",
      expected: false
    },
    {
      description: "Household items and general waste from home cleanup",
      products: ["Household Items", "General Waste", "Recyclables"],
      internalNotes: "Regular household waste - nothing special",
      expected: false
    },
    {
      description: "Old books, magazines, and paper products from library",
      products: ["Books", "Magazines", "Paper Products"],
      internalNotes: "Standard paper recycling - no contaminants",
      expected: false
    },
    {
      description: "Office supplies and general business waste",
      products: ["Office Supplies", "Business Waste", "General Waste"],
      internalNotes: "Routine office cleanup - no hazardous items",
      expected: false
    },
    {
      description: "Old clothing and textiles from retail store",
      products: ["Clothing", "Textiles", "Fabric Waste"],
      internalNotes: "Clean textile waste - suitable for donation or recycling",
      expected: false
    },
    {
      description: "Wooden pallets and packaging materials from warehouse",
      products: ["Wooden Pallets", "Packaging Materials", "Cardboard"],
      internalNotes: "Clean wood and cardboard - standard recycling",
      expected: false
    },
    {
      description: "Old appliances and general household items",
      products: ["Appliances", "Household Items", "General Waste"],
      internalNotes: "Standard appliance disposal - no special requirements",
      expected: false
    }
  ]
};

// Additional variations for more diverse testing
const variations = {
  industries: [
    "Manufacturing", "Healthcare", "Automotive", "Construction", "Agriculture",
    "Food Service", "Retail", "Office", "Warehouse", "Research", "Education",
    "Hospitality", "Transportation", "Energy", "Technology"
  ],
  locations: [
    "Production Facility", "Warehouse", "Office Building", "Hospital", "Clinic",
    "Factory", "Plant", "Shop", "Store", "Laboratory", "School", "Restaurant",
    "Hotel", "Construction Site", "Farm", "Garage", "Workshop"
  ],
  modifiers: [
    "old", "used", "damaged", "expired", "contaminated", "clean", "new",
    "broken", "outdated", "surplus", "excess", "leftover", "scrap"
  ]
};

function generateTestData() {
  const bookings = [];
  let id = 1;

  // Generate 50 hazardous and 50 non-hazardous bookings
  const hazardousCount = 50;
  const nonHazardousCount = 50;

  // Generate hazardous bookings
  for (let i = 0; i < hazardousCount; i++) {
    const template = templates.hazardous[i % templates.hazardous.length];
    const industry = variations.industries[Math.floor(Math.random() * variations.industries.length)];
    const location = variations.locations[Math.floor(Math.random() * variations.locations.length)];
    const modifier = variations.modifiers[Math.floor(Math.random() * variations.modifiers.length)];

    const booking = {
      id: id.toString(),
      customerName: generateCustomerName(),
      companyName: `${industry} Solutions`,
      appointmentDate: generateRandomDate(),
      description: `${modifier} ${template.description}`,
      products: [...template.products],
      internalNotes: template.internalNotes,
      expectedClassification: template.expected,
      industry: industry,
      location: location
    };

    // Add some variations
    if (Math.random() > 0.5) {
      booking.description += ` from ${location.toLowerCase()}`;
    }

    bookings.push(booking);
    id++;
  }

  // Generate non-hazardous bookings
  for (let i = 0; i < nonHazardousCount; i++) {
    const template = templates.nonHazardous[i % templates.nonHazardous.length];
    const industry = variations.industries[Math.floor(Math.random() * variations.industries.length)];
    const location = variations.locations[Math.floor(Math.random() * variations.locations.length)];
    const modifier = variations.modifiers[Math.floor(Math.random() * variations.modifiers.length)];

    const booking = {
      id: id.toString(),
      customerName: generateCustomerName(),
      companyName: `${industry} Solutions`,
      appointmentDate: generateRandomDate(),
      description: `${modifier} ${template.description}`,
      products: [...template.products],
      internalNotes: template.internalNotes,
      expectedClassification: template.expected,
      industry: industry,
      location: location
    };

    // Add some variations
    if (Math.random() > 0.5) {
      booking.description += ` from ${location.toLowerCase()}`;
    }

    bookings.push(booking);
    id++;
  }

  // Shuffle the array to randomize order
  return shuffleArray(bookings);
}

function generateCustomerName() {
  const firstNames = [
    "John", "Jane", "Michael", "Sarah", "David", "Lisa", "Robert", "Jennifer",
    "William", "Maria", "James", "Patricia", "Richard", "Linda", "Charles",
    "Barbara", "Thomas", "Elizabeth", "Christopher", "Jessica", "Daniel",
    "Susan", "Matthew", "Karen", "Anthony", "Nancy", "Mark", "Betty"
  ];

  const lastNames = [
    "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller",
    "Davis", "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez",
    "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin",
    "Lee", "Perez", "Thompson", "White", "Harris", "Sanchez", "Clark"
  ];

  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  return `${firstName} ${lastName}`;
}

function generateRandomDate() {
  const start = new Date(2024, 0, 1);
  const end = new Date(2024, 11, 31);
  const randomDate = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  return randomDate.toISOString();
}

function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// Generate and save test data
const testData = generateTestData();
const output = {
  bookings: testData,
  metadata: {
    totalRecords: testData.length,
    hazardousExpected: testData.filter(b => b.expectedClassification === true).length,
    nonHazardousExpected: testData.filter(b => b.expectedClassification === false).length,
    generatedAt: new Date().toISOString(),
    purpose: "Accuracy testing for hazardous booking classification"
  }
};

fs.writeFileSync('test-data-100.json', JSON.stringify(output, null, 2));
console.log(`✅ Generated 100 test records:`);
console.log(`   - Hazardous expected: ${output.metadata.hazardousExpected}`);
console.log(`   - Non-hazardous expected: ${output.metadata.nonHazardousExpected}`);
console.log(`   - File saved: test-data-100.json`);

module.exports = { generateTestData, output };
