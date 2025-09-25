/**
 * Test script for the Optimized Hazardous Booking Classifier
 * Loads test data and classifies each booking using the final optimized classifier
 */

const OptimizedHazardousClassifier = require('./optimized-classifier');
const fs = require('fs');
const path = require('path');

// Load final test data
const testDataPath = path.join(__dirname, 'test-data-100.json');
const testData = JSON.parse(fs.readFileSync(testDataPath, 'utf8'));

// Initialize optimized classifier
const classifier = new OptimizedHazardousClassifier();

console.log('🔍 Optimized Hazardous Booking Classification Test\n');
console.log('=' .repeat(60));

let hazardousCount = 0;
let correctCount = 0;
let totalCount = testData.bookings.length;

console.log(`📊 Testing ${totalCount} bookings with Optimized Classifier\n`);

testData.bookings.forEach((booking, index) => {
  console.log(`\n📋 Booking ${index + 1}: ${booking.customerName} (${booking.companyName})`);
  console.log(`📅 Date: ${new Date(booking.appointmentDate).toLocaleDateString()}`);
  console.log(`📝 Description: ${booking.description}`);
  console.log(`🏷️  Products: ${booking.products.join(', ')}`);
  console.log(`📄 Internal Notes: ${booking.internalNotes}`);
  
  try {
    const result = classifier.classify(booking);
    const expected = booking.expectedClassification;
    const correct = result.hazardous === expected;
    
    console.log(`\n🎯 Classification: ${result.hazardous ? '⚠️  HAZARDOUS' : '✅ NON-HAZARDOUS'}`);
    console.log(`📊 Confidence: ${Math.round(result.confidence * 100)}%`);
    console.log(`✅ Expected: ${expected ? 'HAZARDOUS' : 'NON-HAZARDOUS'}`);
    console.log(`🎯 Result: ${correct ? '✅ CORRECT' : '❌ INCORRECT'}`);
    
    if (result.reasons.length > 0) {
      console.log(`🔍 Reasons:`);
      result.reasons.forEach(reason => {
        console.log(`   • ${reason}`);
      });
    }
    
    if (result.hazardous) {
      hazardousCount++;
    }
    
    if (correct) {
      correctCount++;
    }
    
  } catch (error) {
    console.log(`❌ Error: ${error.message}`);
  }
  
  console.log('\n' + '-'.repeat(60));
});

// Summary
console.log('\n📊 CLASSIFICATION SUMMARY');
console.log('=' .repeat(60));
console.log(`Total Bookings: ${totalCount}`);
console.log(`Correctly Classified: ${correctCount}`);
console.log(`Accuracy: ${Math.round((correctCount / totalCount) * 100)}%`);
console.log(`Hazardous Classified: ${hazardousCount}`);
console.log(`Non-Hazardous Classified: ${totalCount - hazardousCount}`);

// Expected vs Actual
const expectedHazardous = testData.metadata.hazardousExpected;
const expectedNonHazardous = testData.metadata.nonHazardousExpected;

console.log('\n🎯 EXPECTED vs ACTUAL:');
console.log(`Expected Hazardous: ${expectedHazardous}`);
console.log(`Actual Hazardous: ${hazardousCount}`);
console.log(`Expected Non-Hazardous: ${expectedNonHazardous}`);
console.log(`Actual Non-Hazardous: ${totalCount - hazardousCount}`);

if (correctCount === totalCount) {
  console.log('\n🏆 PERFECT ACCURACY ACHIEVED! 🏆');
  console.log('✅ All bookings classified correctly!');
} else {
  console.log(`\n⚠️  ${totalCount - correctCount} bookings classified incorrectly`);
}

console.log('\n✅ Test completed!');
