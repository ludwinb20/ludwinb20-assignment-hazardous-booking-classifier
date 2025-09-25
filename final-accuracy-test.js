/**
 * Final Accuracy Testing with Optimized Classifier
 * Tests original, enhanced, and optimized classifiers
 */

const fs = require('fs');
const HazardousClassifier = require('./classifier');
const EnhancedHazardousClassifier = require('./enhanced-classifier');
const OptimizedHazardousClassifier = require('./optimized-classifier');

class FinalAccuracyTester {
  constructor() {
    this.originalClassifier = new HazardousClassifier();
    this.enhancedClassifier = new EnhancedHazardousClassifier();
    this.optimizedClassifier = new OptimizedHazardousClassifier();
    this.testData = null;
    this.results = {
      original: null,
      enhanced: null,
      optimized: null,
      comparison: null
    };
  }

  /**
   * Load test data from file
   */
  loadTestData() {
    try {
      const data = fs.readFileSync('test-data-100.json', 'utf8');
      this.testData = JSON.parse(data);
      console.log(`📊 Loaded ${this.testData.bookings.length} test records`);
      console.log(`   - Expected hazardous: ${this.testData.metadata.hazardousExpected}`);
      console.log(`   - Expected non-hazardous: ${this.testData.metadata.nonHazardousExpected}`);
    } catch (error) {
      console.error('❌ Error loading test data:', error.message);
      throw error;
    }
  }

  /**
   * Test a specific classifier
   */
  testClassifier(classifier, name) {
    console.log(`\n🔍 Testing ${name}...`);
    console.log('=' .repeat(50));

    const results = {
      name,
      total: this.testData.bookings.length,
      correct: 0,
      incorrect: 0,
      truePositives: 0,
      trueNegatives: 0,
      falsePositives: 0,
      falseNegatives: 0,
      accuracy: 0,
      precision: 0,
      recall: 0,
      f1Score: 0,
      details: []
    };

    this.testData.bookings.forEach((booking, index) => {
      try {
        const classification = classifier.classify(booking);
        const predicted = classification.hazardous;
        const expected = booking.expectedClassification;
        const correct = predicted === expected;

        if (correct) {
          results.correct++;
        } else {
          results.incorrect++;
        }

        // Calculate confusion matrix values
        if (predicted && expected) {
          results.truePositives++;
        } else if (!predicted && !expected) {
          results.trueNegatives++;
        } else if (predicted && !expected) {
          results.falsePositives++;
        } else if (!predicted && expected) {
          results.falseNegatives++;
        }

        results.details.push({
          id: booking.id,
          customerName: booking.customerName,
          expected: expected,
          predicted: predicted,
          correct: correct,
          confidence: classification.confidence,
          score: classification.score || 0
        });

        // Progress indicator
        if ((index + 1) % 25 === 0) {
          process.stdout.write(`   Processed ${index + 1}/${this.testData.bookings.length} records...\r`);
        }

      } catch (error) {
        console.error(`\n❌ Error classifying booking ${booking.id}:`, error.message);
        results.incorrect++;
      }
    });

    // Calculate metrics
    results.accuracy = results.correct / results.total;
    results.precision = results.truePositives / (results.truePositives + results.falsePositives) || 0;
    results.recall = results.truePositives / (results.truePositives + results.falseNegatives) || 0;
    results.f1Score = 2 * (results.precision * results.recall) / (results.precision + results.recall) || 0;

    console.log(`\n✅ ${name} Results:`);
    console.log(`   Accuracy: ${(results.accuracy * 100).toFixed(2)}%`);
    console.log(`   Precision: ${(results.precision * 100).toFixed(2)}%`);
    console.log(`   Recall: ${(results.recall * 100).toFixed(2)}%`);
    console.log(`   F1-Score: ${results.f1Score.toFixed(3)}`);

    return results;
  }

  /**
   * Compare all classifiers
   */
  compareClassifiers() {
    console.log('\n📊 Classifier Comparison:');
    console.log('=' .repeat(70));

    const original = this.results.original;
    const enhanced = this.results.enhanced;
    const optimized = this.results.optimized;

    console.log(`\n📈 Accuracy Comparison:`);
    console.log(`   Original:    ${(original.accuracy * 100).toFixed(2)}%`);
    console.log(`   Enhanced:    ${(enhanced.accuracy * 100).toFixed(2)}%`);
    console.log(`   Optimized:   ${(optimized.accuracy * 100).toFixed(2)}%`);

    console.log(`\n📈 Precision Comparison:`);
    console.log(`   Original:    ${(original.precision * 100).toFixed(2)}%`);
    console.log(`   Enhanced:    ${(enhanced.precision * 100).toFixed(2)}%`);
    console.log(`   Optimized:   ${(optimized.precision * 100).toFixed(2)}%`);

    console.log(`\n📈 Recall Comparison:`);
    console.log(`   Original:    ${(original.recall * 100).toFixed(2)}%`);
    console.log(`   Enhanced:    ${(enhanced.recall * 100).toFixed(2)}%`);
    console.log(`   Optimized:   ${(optimized.recall * 100).toFixed(2)}%`);

    console.log(`\n📈 F1-Score Comparison:`);
    console.log(`   Original:    ${original.f1Score.toFixed(3)}`);
    console.log(`   Enhanced:    ${enhanced.f1Score.toFixed(3)}`);
    console.log(`   Optimized:   ${optimized.f1Score.toFixed(3)}`);

    // Find the best performer
    const classifiers = [
      { name: 'Original', accuracy: original.accuracy },
      { name: 'Enhanced', accuracy: enhanced.accuracy },
      { name: 'Optimized', accuracy: optimized.accuracy }
    ];

    const bestClassifier = classifiers.reduce((best, current) => 
      current.accuracy > best.accuracy ? current : best
    );

    console.log(`\n🏆 Best Performer: ${bestClassifier.name} (${(bestClassifier.accuracy * 100).toFixed(2)}%)`);

    const comparison = {
      bestClassifier: bestClassifier.name,
      improvements: {
        optimizedVsOriginal: optimized.accuracy - original.accuracy,
        optimizedVsEnhanced: optimized.accuracy - enhanced.accuracy,
        enhancedVsOriginal: enhanced.accuracy - original.accuracy
      },
      meetsTarget: bestClassifier.accuracy >= 0.90
    };

    this.results.comparison = comparison;
    return comparison;
  }

  /**
   * Analyze incorrect predictions for the best classifier
   */
  analyzeIncorrectPredictions() {
    const bestClassifier = this.results.comparison.bestClassifier.toLowerCase();
    const results = this.results[bestClassifier];
    
    console.log(`\n🔍 Analyzing Incorrect Predictions (${results.name}):`);
    console.log('=' .repeat(50));

    const incorrect = results.details.filter(detail => !detail.correct);
    console.log(`\n❌ Incorrect Predictions (${incorrect.length}):`);
    
    const falsePositives = incorrect.filter(d => d.predicted && !d.expected);
    const falseNegatives = incorrect.filter(d => !d.predicted && d.expected);

    console.log(`\n🔴 False Positives (${falsePositives.length}) - Predicted hazardous but not:`);
    falsePositives.slice(0, 3).forEach(fp => {
      console.log(`   ID ${fp.id}: ${fp.customerName} (Confidence: ${(fp.confidence * 100).toFixed(1)}%)`);
    });

    console.log(`\n🟡 False Negatives (${falseNegatives.length}) - Predicted safe but hazardous:`);
    falseNegatives.slice(0, 3).forEach(fn => {
      console.log(`   ID ${fn.id}: ${fn.customerName} (Confidence: ${(fn.confidence * 100).toFixed(1)}%)`);
    });

    return {
      falsePositives,
      falseNegatives,
      totalIncorrect: incorrect.length
    };
  }

  /**
   * Generate comprehensive report
   */
  generateReport() {
    const report = {
      testMetadata: this.testData.metadata,
      results: {
        original: this.results.original,
        enhanced: this.results.enhanced,
        optimized: this.results.optimized
      },
      comparison: this.results.comparison,
      summary: {
        bestClassifier: this.results.comparison.bestClassifier,
        bestAccuracy: Math.max(
          this.results.original.accuracy,
          this.results.enhanced.accuracy,
          this.results.optimized.accuracy
        ),
        meetsTarget: this.results.comparison.meetsTarget,
        recommendation: this.getRecommendation()
      },
      generatedAt: new Date().toISOString()
    };

    fs.writeFileSync('final-accuracy-report.json', JSON.stringify(report, null, 2));
    console.log('\n📄 Comprehensive report saved to: final-accuracy-report.json');
    
    return report;
  }

  /**
   * Get recommendation based on results
   */
  getRecommendation() {
    const best = this.results.comparison.bestClassifier;
    const meetsTarget = this.results.comparison.meetsTarget;

    if (meetsTarget) {
      return `Use ${best} classifier - achieves ${(this.results.comparison.bestAccuracy * 100).toFixed(2)}% accuracy, exceeding 90% target.`;
    } else {
      return `Consider further optimization - best classifier (${best}) achieves ${(this.results.comparison.bestAccuracy * 100).toFixed(2)}% accuracy, below 90% target.`;
    }
  }

  /**
   * Run complete final accuracy test
   */
  async runFullTest() {
    console.log('🧪 Final Comprehensive Accuracy Testing');
    console.log('=' .repeat(70));

    try {
      // Load test data
      this.loadTestData();

      // Test all classifiers
      this.results.original = this.testClassifier(this.originalClassifier, 'Original Classifier');
      this.results.enhanced = this.testClassifier(this.enhancedClassifier, 'Enhanced Classifier');
      this.results.optimized = this.testClassifier(this.optimizedClassifier, 'Optimized Classifier');

      // Compare results
      this.compareClassifiers();

      // Analyze incorrect predictions
      this.analyzeIncorrectPredictions();

      // Generate report
      const report = this.generateReport();

      // Final summary
      console.log('\n🎯 FINAL SUMMARY:');
      console.log('=' .repeat(70));
      console.log(`Best Classifier: ${report.summary.bestClassifier}`);
      console.log(`Best Accuracy: ${(report.summary.bestAccuracy * 100).toFixed(2)}%`);
      console.log(`Target (90%+): ${report.summary.meetsTarget ? '✅ ACHIEVED' : '❌ NOT MET'}`);
      console.log(`\nRecommendation: ${report.summary.recommendation}`);

      return report;

    } catch (error) {
      console.error('❌ Test failed:', error.message);
      throw error;
    }
  }
}

// Run the test if this file is executed directly
if (require.main === module) {
  const tester = new FinalAccuracyTester();
  tester.runFullTest()
    .then(report => {
      console.log('\n✅ Final accuracy testing completed successfully!');
      process.exit(0);
    })
    .catch(error => {
      console.error('\n❌ Final accuracy testing failed:', error);
      process.exit(1);
    });
}

module.exports = FinalAccuracyTester;
