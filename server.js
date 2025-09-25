const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const pLimit = require('p-limit').default;
const OptimizedHazardousClassifier = require('./optimized-classifier');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Initialize optimized classifier
const classifier = new OptimizedHazardousClassifier();

// Mock function for updating data (as specified in requirements)
const updateData = (id, data) => {
  // Simulate database update operation
  // In real implementation, this would update the actual database
  return true;
};

// Rate limiter for backfill operations: 100 calls per second
const backfillLimit = pLimit(100);

// Input validation middleware
const validateBooking = (req, res, next) => {
  const { description, products, internalNotes } = req.body;
  
  // Basic validation - at least one field should be provided
  if (!description && !products && !internalNotes) {
    return res.status(400).json({
      error: 'At least one of the following fields is required: description, products, internalNotes'
    });
  }

  // Validate products is an array if provided
  if (products && !Array.isArray(products)) {
    return res.status(400).json({
      error: 'Products field must be an array'
    });
  }

  // Validate string fields
  if (description && typeof description !== 'string') {
    return res.status(400).json({
      error: 'Description field must be a string'
    });
  }

  if (internalNotes && typeof internalNotes !== 'string') {
    return res.status(400).json({
      error: 'InternalNotes field must be a string'
    });
  }

  next();
};

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    service: 'hazardous-booking-classifier'
  });
});

// Main classification endpoint
app.post('/classify', validateBooking, (req, res) => {
  try {
    const booking = req.body;
    
    // Perform classification
    const result = classifier.classify(booking);
    
    // Return simplified response for API
    const response = {
      hazardous: result.hazardous,
      confidence: Math.round(result.confidence * 100) / 100, // Round to 2 decimal places
      reasons: result.reasons,
      timestamp: new Date().toISOString()
    };

    res.json(response);
  } catch (error) {
    console.error('Classification error:', error);
    res.status(500).json({
      error: 'Internal server error during classification',
      message: error.message
    });
  }
});

// Batch classification endpoint for multiple bookings
app.post('/classify/batch', (req, res) => {
  try {
    const { bookings } = req.body;
    
    if (!Array.isArray(bookings)) {
      return res.status(400).json({
        error: 'Request body must contain a "bookings" array'
      });
    }

    if (bookings.length === 0) {
      return res.status(400).json({
        error: 'Bookings array cannot be empty'
      });
    }

    if (bookings.length > 100) {
      return res.status(400).json({
        error: 'Batch size limited to 100 bookings per request'
      });
    }

    const results = bookings.map((booking, index) => {
      try {
        const result = classifier.classify(booking);
        return {
          index,
          id: booking.id || `booking_${index}`,
          hazardous: result.hazardous,
          confidence: Math.round(result.confidence * 100) / 100,
          reasons: result.reasons
        };
      } catch (error) {
        return {
          index,
          id: booking.id || `booking_${index}`,
          error: error.message
        };
      }
    });

    res.json({
      results,
      totalProcessed: results.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Batch classification error:', error);
    res.status(500).json({
      error: 'Internal server error during batch classification',
      message: error.message
    });
  }
});

// Get classifier information endpoint
app.get('/classifier/info', (req, res) => {
  res.json({
    name: 'Optimized Hazardous Material Classifier',
    version: '1.0.0',
    categories: Object.keys(classifier.hazardousKeywords),
    totalKeywords: Object.values(classifier.hazardousKeywords).flat().length,
    description: 'Classifies waste disposal bookings as hazardous or non-hazardous based on description, products, and internal notes'
  });
});

// Backfill endpoint for processing existing records
app.post('/backfill', async (req, res) => {
  try {
    const { 
      startId = 1, 
      endId = 1000, 
      batchSize = 100,
      dryRun = false 
    } = req.body;

    // Validate input parameters
    if (startId < 1 || endId < startId) {
      return res.status(400).json({
        error: 'Invalid ID range. startId must be >= 1 and endId must be >= startId'
      });
    }

    if (batchSize < 1 || batchSize > 1000) {
      return res.status(400).json({
        error: 'Invalid batch size. Must be between 1 and 1000'
      });
    }

    const totalRecords = endId - startId + 1;
    const startTime = new Date();
    
    console.log(`🔄 Starting backfill process: IDs ${startId}-${endId} (${totalRecords} records)`);
    console.log(`📊 Batch size: ${batchSize}, Dry run: ${dryRun}`);

    // Statistics tracking
    const stats = {
      totalRecords,
      processedRecords: 0,
      successfulUpdates: 0,
      failedUpdates: 0,
      hazardousCount: 0,
      nonHazardousCount: 0,
      errors: []
    };

    const results = [];

    // Process records in batches
    for (let i = startId; i <= endId; i += batchSize) {
      const batchStart = i;
      const batchEnd = Math.min(i + batchSize - 1, endId);
      const batchNumber = Math.floor((i - startId) / batchSize) + 1;
      const totalBatches = Math.ceil(totalRecords / batchSize);

      console.log(`📦 Processing batch ${batchNumber}/${totalBatches} (IDs ${batchStart}-${batchEnd})`);

      // Create batch of promises with rate limiting
      const batchPromises = [];
      for (let j = batchStart; j <= batchEnd; j++) {
        const promise = backfillLimit(async () => {
          try {
            // Generate simulated record (in real implementation, this would fetch from database)
            const record = generateSimulatedRecord(j);
            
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

            // Update data (unless dry run)
            let updateResult = true;
            if (!dryRun) {
              updateResult = updateData(record.id, updateDataPayload);
            }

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
              recordId: j.toString(),
              error: error.message,
              timestamp: new Date().toISOString()
            });

            return {
              success: false,
              recordId: j.toString(),
              error: error.message
            };
          }
        });
        
        batchPromises.push(promise);
      }

      // Wait for batch to complete
      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults);

      // Show progress
      const progress = Math.round((stats.processedRecords / totalRecords) * 100);
      console.log(`✅ Batch ${batchNumber} completed - Progress: ${progress}%`);
    }

    const endTime = new Date();
    const duration = endTime - startTime;
    const durationSeconds = Math.round(duration / 1000);
    const recordsPerSecond = Math.round(stats.processedRecords / durationSeconds);

    const correctClassifications = results.filter(r => r.correct !== undefined && r.correct).length;
    const totalClassified = results.filter(r => r.correct !== undefined).length;
    const accuracy = totalClassified > 0 ? (correctClassifications / totalClassified) * 100 : 0;

    const response = {
      success: true,
      summary: {
        totalRecords: stats.totalRecords,
        processedRecords: stats.processedRecords,
        successfulUpdates: stats.successfulUpdates,
        failedUpdates: stats.failedUpdates,
        hazardousCount: stats.hazardousCount,
        nonHazardousCount: stats.nonHazardousCount,
        classificationAccuracy: Math.round(accuracy * 100) / 100,
        durationSeconds,
        recordsPerSecond,
        successRate: Math.round((stats.successfulUpdates / stats.totalRecords) * 10000) / 100,
        dryRun
      },
      parameters: {
        startId,
        endId,
        batchSize,
        dryRun
      },
      errors: stats.errors.slice(0, 10), // Limit errors in response
      timestamp: new Date().toISOString()
    };

    console.log(`✅ Backfill completed: ${stats.processedRecords}/${stats.totalRecords} records processed in ${durationSeconds}s`);

    res.json(response);

  } catch (error) {
    console.error('❌ Backfill endpoint error:', error);
    res.status(500).json({
      error: 'Internal server error during backfill process',
      message: error.message
    });
  }
});

// Helper function to generate simulated records (same as in backfill.js)
function generateSimulatedRecord(id) {
  const industries = [
    'Healthcare', 'Manufacturing', 'Automotive', 'Construction', 'Agriculture',
    'Food Service', 'Retail', 'Office', 'Warehouse', 'Research', 'Education',
    'Hospitality', 'Transportation', 'Energy', 'Technology'
  ];

  const templates = [
    // Hazardous templates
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
    // Non-hazardous templates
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
    }
  ];

  const templateIndex = id % templates.length;
  const template = templates[templateIndex];
  const industry = industries[id % industries.length];

  const firstNames = ['John', 'Jane', 'Michael', 'Sarah', 'David', 'Lisa', 'Robert', 'Jennifer'];
  const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis'];

  const firstName = firstNames[id % firstNames.length];
  const lastName = lastNames[id % lastNames.length];

  const randomDate = new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000);

  return {
    id: id.toString(),
    customerName: `${firstName} ${lastName}`,
    companyName: `${industry} Solutions`,
    appointmentDate: randomDate.toISOString(),
    description: template.description,
    products: [...template.products],
    internalNotes: template.internalNotes,
    expectedHazardous: template.hazardous,
    industry: industry
  };
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    availableEndpoints: [
      'GET /health',
      'POST /classify',
      'POST /classify/batch',
      'GET /classifier/info',
      'POST /backfill'
    ]
  });
});

// Start server
app.listen(port, () => {
  console.log(`🚀 Hazardous Booking Classifier API running on port ${port}`);
  console.log(`📊 Health check: http://localhost:${port}/health`);
  console.log(`🔍 Classify endpoint: POST http://localhost:${port}/classify`);
  console.log(`📦 Batch classify: POST http://localhost:${port}/classify/batch`);
  console.log(`🔄 Backfill endpoint: POST http://localhost:${port}/backfill`);
});

module.exports = app;
