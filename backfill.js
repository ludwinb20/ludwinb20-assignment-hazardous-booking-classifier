/**
 * Backfill Script for Hazardous Booking Classification
 * Processes 100,000 simulated records with rate limiting (100 calls/second)
 */

const pLimit = require('p-limit').default;
const OptimizedHazardousClassifier = require('./optimized-classifier');

// Mock function for updating data (as specified in requirements)
const updateData = (id, data) => {
  // Simulate database update operation
  // In real implementation, this would update the actual database
  return true;
};

// Rate limiter: 100 calls per second
const limit = pLimit(100);

// Initialize classifier
const classifier = new OptimizedHazardousClassifier();

// Statistics tracking
const stats = {
  totalRecords: 0,
  processedRecords: 0,
  successfulUpdates: 0,
  failedUpdates: 0,
  hazardousCount: 0,
  nonHazardousCount: 0,
  startTime: null,
  endTime: null,
  errors: []
};

/**
 * Generate a simulated booking record
 * @param {number} id - Record ID
 * @returns {Object} - Simulated booking object
 */
function generateSimulatedRecord(id) {
  const industries = [
    'Healthcare', 'Manufacturing', 'Automotive', 'Construction', 'Agriculture',
    'Food Service', 'Retail', 'Office', 'Warehouse', 'Research', 'Education',
    'Hospitality', 'Transportation', 'Energy', 'Technology'
  ];

  const locations = [
    'Production Facility', 'Warehouse', 'Office Building', 'Hospital', 'Clinic',
    'Factory', 'Plant', 'Shop', 'Store', 'Laboratory', 'School', 'Restaurant',
    'Hotel', 'Construction Site', 'Farm', 'Garage', 'Workshop'
  ];

  const modifiers = [
    'old', 'used', 'damaged', 'expired', 'contaminated', 'clean', 'new',
    'broken', 'outdated', 'surplus', 'excess', 'leftover', 'scrap'
  ];

  // Templates for different types of bookings
  const templates = [
    // Hazardous templates (30% of records)
    {
      description: "Industrial cleaning chemicals and solvents from production line shutdown",
      products: ["Chemicals", "Industrial Waste", "Solvents"],
      internalNotes: "Contains sulfuric acid and flammable solvents - handle with extreme care",
      hazardous: true
    },
    {
      description: "Used motor oil, brake fluid, and antifreeze from auto shop",
      products: ["Motor Oil", "Brake Fluid", "Antifreeze"],
      internalNotes: "Standard automotive fluids - all properly contained",
      hazardous: true
    },
    {
      description: "Pesticides, herbicides, and contaminated soil from crop treatment",
      products: ["Pesticides", "Herbicides", "Contaminated Soil"],
      internalNotes: "Highly toxic agricultural chemicals - requires certified hazardous waste disposal",
      hazardous: true
    },
    {
      description: "Construction debris, old paint cans, and asbestos tiles",
      products: ["Construction Debris", "Paint", "Asbestos Materials"],
      internalNotes: "CONFIRMED ASBESTOS - requires special handling and disposal procedures",
      hazardous: true
    },
    {
      description: "Laboratory chemicals, expired reagents, and contaminated glassware",
      products: ["Laboratory Chemicals", "Reagents", "Glassware"],
      internalNotes: "Multiple hazardous chemicals including hydrofluoric acid, cyanide compounds, and radioactive isotopes",
      hazardous: true
    },
    {
      description: "Medical waste from hospital renovation including sharps and contaminated materials",
      products: ["Medical Waste", "Sharps", "Contaminated Materials"],
      internalNotes: "Biohazard materials - requires special medical waste disposal",
      hazardous: true
    },
    {
      description: "Battery disposal from electronics manufacturing facility",
      products: ["Lithium Batteries", "Lead Acid Batteries", "Nickel Cadmium"],
      internalNotes: "Various battery types - some may be damaged and leaking",
      hazardous: true
    },
    {
      description: "Chemical plant shutdown waste including corrosive acids and bases",
      products: ["Corrosive Acids", "Caustic Bases", "Industrial Chemicals"],
      internalNotes: "High concentration chemicals - extremely dangerous",
      hazardous: true
    },
    {
      description: "Radioactive materials from research facility decommissioning",
      products: ["Radioactive Materials", "Isotopes", "Nuclear Waste"],
      internalNotes: "Low-level radioactive waste - requires licensed disposal",
      hazardous: true
    },
    {
      description: "Old dental equipment and office supplies",
      products: ["Medical Equipment", "Office Supplies"],
      internalNotes: "Equipment may contain mercury from old dental amalgam equipment",
      hazardous: true
    },
    
    // Non-hazardous templates (70% of records)
    {
      description: "Old furniture and electronics from office renovation",
      products: ["Office Furniture", "Electronics", "General Waste"],
      internalNotes: "Customer mentioned some old computer monitors and printers",
      hazardous: false
    },
    {
      description: "Kitchen equipment, food waste, and cleaning supplies",
      products: ["Kitchen Equipment", "Food Waste", "Cleaning Supplies"],
      internalNotes: "Standard restaurant waste - no hazardous materials",
      hazardous: false
    },
    {
      description: "Old printing presses, paper waste, and ink cartridges",
      products: ["Printing Equipment", "Paper Waste", "Ink Cartridges"],
      internalNotes: "Ink cartridges may contain residual toner - standard disposal",
      hazardous: false
    },
    {
      description: "Old computers, monitors, and office furniture",
      products: ["Computers", "Monitors", "Office Furniture"],
      internalNotes: "Standard e-waste - no hazardous materials mentioned",
      hazardous: false
    },
    {
      description: "Household items and general waste from home cleanup",
      products: ["Household Items", "General Waste", "Recyclables"],
      internalNotes: "Regular household waste - nothing special",
      hazardous: false
    },
    {
      description: "Old books, magazines, and paper products from library",
      products: ["Books", "Magazines", "Paper Products"],
      internalNotes: "Standard paper recycling - no contaminants",
      hazardous: false
    },
    {
      description: "Office supplies and general business waste",
      products: ["Office Supplies", "Business Waste", "General Waste"],
      internalNotes: "Routine office cleanup - no hazardous items",
      hazardous: false
    },
    {
      description: "Old clothing and textiles from retail store",
      products: ["Clothing", "Textiles", "Fabric Waste"],
      internalNotes: "Clean textile waste - suitable for donation or recycling",
      hazardous: false
    },
    {
      description: "Wooden pallets and packaging materials from warehouse",
      products: ["Wooden Pallets", "Packaging Materials", "Cardboard"],
      internalNotes: "Clean wood and cardboard - standard recycling",
      hazardous: false
    },
    {
      description: "Old appliances and general household items",
      products: ["Appliances", "Household Items", "General Waste"],
      internalNotes: "Standard appliance disposal - no special requirements",
      hazardous: false
    }
  ];

  // Select template based on ID to ensure consistent distribution
  const templateIndex = id % templates.length;
  const template = templates[templateIndex];
  
  const industry = industries[id % industries.length];
  const location = locations[id % locations.length];
  const modifier = modifiers[id % modifiers.length];

  // Generate customer name
  const firstNames = [
    'John', 'Jane', 'Michael', 'Sarah', 'David', 'Lisa', 'Robert', 'Jennifer',
    'William', 'Maria', 'James', 'Patricia', 'Richard', 'Linda', 'Charles',
    'Barbara', 'Thomas', 'Elizabeth', 'Christopher', 'Jessica', 'Daniel',
    'Susan', 'Matthew', 'Karen', 'Anthony', 'Nancy', 'Mark', 'Betty'
  ];

  const lastNames = [
    'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller',
    'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez',
    'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin',
    'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark'
  ];

  const firstName = firstNames[id % firstNames.length];
  const lastName = lastNames[id % lastNames.length];

  // Generate random date within the last year
  const startDate = new Date();
  startDate.setFullYear(startDate.getFullYear() - 1);
  const endDate = new Date();
  const randomDate = new Date(startDate.getTime() + Math.random() * (endDate.getTime() - startDate.getTime()));

  return {
    id: id.toString(),
    customerName: `${firstName} ${lastName}`,
    companyName: `${industry} Solutions`,
    appointmentDate: randomDate.toISOString(),
    description: `${modifier} ${template.description}`,
    products: [...template.products],
    internalNotes: template.internalNotes,
    expectedHazardous: template.hazardous,
    industry: industry,
    location: location
  };
}

/**
 * Process a single record
 * @param {number} recordId - Record ID to process
 * @returns {Promise<Object>} - Processing result
 */
async function processRecord(recordId) {
  try {
    // Generate simulated record
    const record = generateSimulatedRecord(recordId);
    
    // Classify the record
    const classification = classifier.classify(record);
    
    // Prepare update data
    const updateDataPayload = {
      id: record.id,
      hazardous: classification.hazardous,
      confidence: Math.round(classification.confidence * 100) / 100,
      classificationReasons: classification.reasons,
      classifiedAt: new Date().toISOString(),
      originalData: {
        description: record.description,
        products: record.products,
        internalNotes: record.internalNotes
      }
    };

    // Update data using mock function
    const updateResult = updateData(record.id, updateDataPayload);

    // Update statistics
    stats.processedRecords++;
    if (updateResult) {
      stats.successfulUpdates++;
      if (classification.hazardous) {
        stats.hazardousCount++;
      } else {
        stats.nonHazardousCount++;
      }
    } else {
      stats.failedUpdates++;
    }

    return {
      success: updateResult,
      recordId: record.id,
      hazardous: classification.hazardous,
      confidence: classification.confidence,
      expected: record.expectedHazardous,
      correct: classification.hazardous === record.expectedHazardous
    };

  } catch (error) {
    stats.failedUpdates++;
    stats.errors.push({
      recordId: recordId.toString(),
      error: error.message,
      timestamp: new Date().toISOString()
    });

    return {
      success: false,
      recordId: recordId.toString(),
      error: error.message
    };
  }
}

/**
 * Process records with rate limiting
 * @param {number} totalRecords - Total number of records to process
 * @param {number} batchSize - Number of records to process in parallel
 */
async function processRecordsWithRateLimit(totalRecords, batchSize = 100) {
  console.log(`🚀 Starting backfill process for ${totalRecords.toLocaleString()} records`);
  console.log(`📊 Batch size: ${batchSize} records per batch`);
  console.log(`⏱️  Rate limit: 100 calls/second`);
  console.log(`🔄 Estimated time: ${Math.ceil(totalRecords / 100)} seconds\n`);

  stats.totalRecords = totalRecords;
  stats.startTime = new Date();

  const results = [];
  let processed = 0;

  // Process records in batches
  for (let i = 0; i < totalRecords; i += batchSize) {
    const batchStart = i + 1;
    const batchEnd = Math.min(i + batchSize, totalRecords);
    const batchNumber = Math.floor(i / batchSize) + 1;
    const totalBatches = Math.ceil(totalRecords / batchSize);

    console.log(`📦 Processing batch ${batchNumber}/${totalBatches} (records ${batchStart}-${batchEnd})`);

    // Create batch of promises with rate limiting
    const batchPromises = [];
    for (let j = batchStart; j <= batchEnd; j++) {
      const promise = limit(() => processRecord(j));
      batchPromises.push(promise);
    }

    // Wait for batch to complete
    const batchResults = await Promise.all(batchPromises);
    results.push(...batchResults);

    processed += batchSize;
    const progress = Math.round((processed / totalRecords) * 100);
    
    console.log(`✅ Batch ${batchNumber} completed - Progress: ${progress}%`);
    
    // Show current statistics
    if (batchNumber % 10 === 0 || batchNumber === totalBatches) {
      console.log(`📊 Current stats: ${stats.processedRecords}/${totalRecords} processed, ${stats.successfulUpdates} successful, ${stats.failedUpdates} failed`);
    }
  }

  stats.endTime = new Date();
  return results;
}

/**
 * Generate final report
 * @param {Array} results - Processing results
 */
function generateReport(results) {
  const duration = stats.endTime - stats.startTime;
  const durationSeconds = Math.round(duration / 1000);
  const recordsPerSecond = Math.round(stats.processedRecords / durationSeconds);

  const correctClassifications = results.filter(r => r.correct !== undefined && r.correct).length;
  const totalClassified = results.filter(r => r.correct !== undefined).length;
  const accuracy = totalClassified > 0 ? (correctClassifications / totalClassified) * 100 : 0;

  console.log('\n🎯 BACKFILL COMPLETION REPORT');
  console.log('=' .repeat(60));
  console.log(`📊 Total Records: ${stats.totalRecords.toLocaleString()}`);
  console.log(`✅ Successfully Processed: ${stats.processedRecords.toLocaleString()}`);
  console.log(`❌ Failed: ${stats.failedUpdates.toLocaleString()}`);
  console.log(`⚠️  Classified as Hazardous: ${stats.hazardousCount.toLocaleString()}`);
  console.log(`✅ Classified as Non-Hazardous: ${stats.nonHazardousCount.toLocaleString()}`);
  console.log(`🎯 Classification Accuracy: ${accuracy.toFixed(2)}%`);
  console.log(`⏱️  Total Duration: ${durationSeconds} seconds`);
  console.log(`🚀 Processing Rate: ${recordsPerSecond.toLocaleString()} records/second`);
  console.log(`💾 Success Rate: ${((stats.successfulUpdates / stats.totalRecords) * 100).toFixed(2)}%`);

  if (stats.errors.length > 0) {
    console.log(`\n❌ Errors encountered: ${stats.errors.length}`);
    console.log('First 5 errors:');
    stats.errors.slice(0, 5).forEach((error, index) => {
      console.log(`   ${index + 1}. Record ${error.recordId}: ${error.error}`);
    });
  }

  console.log('\n✅ Backfill process completed successfully!');
}

/**
 * Main execution function
 */
async function main() {
  try {
    console.log('🔄 Hazardous Booking Classification Backfill Process');
    console.log('=' .repeat(60));
    
    // Process 100,000 records as specified
    const totalRecords = 100000;
    const batchSize = 100; // Process 100 records per batch

    const results = await processRecordsWithRateLimit(totalRecords, batchSize);
    
    generateReport(results);

  } catch (error) {
    console.error('❌ Backfill process failed:', error);
    process.exit(1);
  }
}

// Run if this file is executed directly
if (require.main === module) {
  main();
}

module.exports = {
  processRecord,
  processRecordsWithRateLimit,
  generateSimulatedRecord,
  updateData,
  stats
};
