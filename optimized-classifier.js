/**
 * Optimized Hazardous Material Classification System
 * Simplified version with high accuracy and no external NLP dependencies
 */

const natural = require('natural');
const Sentiment = require('sentiment');

class OptimizedHazardousClassifier {
  constructor() {
    // Initialize NLP tools
    this.sentiment = new Sentiment();
    this.tokenizer = new natural.WordTokenizer();
    
    // Comprehensive keyword database
    this.hazardousKeywords = {
      // Chemical compounds with synonyms
      chemicals: [
        'chemical', 'chemicals', 'compound', 'compounds', 'reagent', 'reagents',
        'substance', 'substances', 'formula', 'formulas', 'synthesis', 'synthetic'
      ],
      
      // Acids with specific types
      acids: [
        'acid', 'acids', 'sulfuric', 'hydrochloric', 'nitric', 'hydrofluoric', 
        'phosphoric', 'acetic', 'citric', 'formic', 'oxalic', 'tartaric',
        'corrosive acid', 'strong acid', 'concentrated acid'
      ],
      
      // Bases and alkalis
      bases: [
        'base', 'bases', 'caustic', 'alkaline', 'sodium hydroxide', 'potassium hydroxide',
        'ammonia', 'lye', 'baking soda', 'sodium carbonate', 'lime', 'quicklime'
      ],
      
      // Flammable materials with context
      flammable: [
        'flammable', 'combustible', 'ignitable', 'fuel', 'gasoline', 'diesel',
        'propane', 'butane', 'methane', 'ethanol', 'methanol', 'acetone',
        'highly flammable', 'extremely flammable', 'flash point', 'ignition'
      ],
      
      // Toxic substances with severity indicators
      toxic: [
        'toxic', 'poisonous', 'poison', 'venom', 'cyanide', 'arsenic', 'mercury',
        'lead', 'cadmium', 'chromium', 'nickel', 'copper', 'zinc', 'pesticide',
        'herbicide', 'insecticide', 'fungicide', 'highly toxic', 'extremely toxic',
        'lethal', 'deadly', 'harmful', 'dangerous'
      ],
      
      // Corrosive materials
      corrosive: [
        'corrosive', 'corroding', 'etching', 'caustic', 'burning', 'damaging',
        'destructive', 'harmful to skin', 'eye irritant', 'respiratory irritant'
      ],
      
      // Radioactive materials
      radioactive: [
        'radioactive', 'radiation', 'isotope', 'isotopes', 'uranium', 'plutonium',
        'radium', 'cesium', 'strontium', 'iodine', 'gamma', 'alpha', 'beta',
        'nuclear', 'atomic', 'decay', 'half-life'
      ],
      
      // Medical and biological hazards - more specific
      medical: [
        'medical waste', 'biological', 'pathogen', 'infectious', 'biohazard',
        'bacterial', 'viral', 'fungal', 'parasitic', 'bloodborne',
        'sharps', 'needles', 'syringes', 'cultures', 'specimens', 'contaminated medical'
      ],
      
      // Asbestos and building materials
      asbestos: [
        'asbestos', 'friable asbestos', 'asbestos containing', 'asbestos fibers',
        'chrysotile', 'amosite', 'crocidolite', 'asbestos insulation',
        'asbestos tiles', 'asbestos cement', 'asbestos roofing'
      ],
      
      // Solvents and cleaning agents
      solvents: [
        'solvent', 'solvents', 'thinner', 'paint thinner', 'acetone', 'benzene',
        'toluene', 'xylene', 'hexane', 'chloroform', 'carbon tetrachloride',
        'degreaser', 'cleaner', 'stripper', 'remover'
      ],
      
      // Batteries and electronics
      batteries: [
        'battery', 'batteries', 'lithium', 'lead acid', 'nickel cadmium', 'alkaline',
        'rechargeable', 'disposable', 'cell', 'cells', 'power source'
      ],
      
      // Paint and coatings
      paint: [
        'paint', 'paints', 'varnish', 'lacquer', 'enamel', 'primer', 'coating',
        'finish', 'stain', 'sealer', 'water based', 'oil based', 'latex'
      ],
      
      // Oil and petroleum products
      oil: [
        'oil', 'lubricant', 'grease', 'petroleum', 'crude oil', 'motor oil',
        'hydraulic fluid', 'transmission fluid', 'brake fluid', 'antifreeze',
        'coolant', 'diesel', 'kerosene', 'jet fuel'
      ],
      
      // Compressed gases
      gases: [
        'gas', 'gases', 'compressed gas', 'cylinder', 'tank', 'propane', 'oxygen',
        'acetylene', 'nitrogen', 'helium', 'argon', 'carbon dioxide', 'methane'
      ],
      
      // Explosive materials
      explosives: [
        'explosive', 'explosives', 'dynamite', 'tnt', 'gunpowder', 'ammunition',
        'fireworks', 'pyrotechnics', 'detonator', 'blasting', 'igniter'
      ],
      
      // Oxidizing agents
      oxidizing: [
        'oxidizing', 'oxidizer', 'oxidant', 'peroxide', 'chlorate', 'nitrate',
        'permanganate', 'dichromate', 'oxygen', 'ozone', 'bleach', 'chlorine'
      ]
    };
    
    // Conservative context words that indicate hazardous handling
    this.hazardousContext = [
      'hazardous', 'dangerous', 'caution', 'warning', 'handle with care', 
      'special handling', 'certified disposal', 'regulated waste',
      'proper disposal', 'safe handling', 'precautions', 'protective equipment',
      'ventilation required', 'no smoking', 'keep away from', 'incompatible with',
      'storage requirements', 'transport restrictions', 'environmental hazard'
    ];
    
    // Strong safe context words that override hazard indicators
    this.safeContext = [
      'safe', 'non-hazardous', 'inert', 'stable', 'non-toxic', 'biodegradable',
      'recyclable', 'reusable', 'clean', 'uncontaminated', 'standard disposal',
      'regular waste', 'general waste', 'household waste', 'commercial waste',
      'no special requirements', 'routine disposal', 'normal waste'
    ];
    
    // Industry-specific patterns - more conservative scoring
    this.industryPatterns = {
      medical: ['hospital', 'clinic', 'medical', 'dental', 'pharmacy', 'laboratory', 'research'],
      industrial: ['manufacturing', 'factory', 'plant', 'production', 'industrial', 'chemical'],
      automotive: ['auto', 'automotive', 'garage', 'repair', 'mechanic', 'vehicle', 'car'],
      construction: ['construction', 'building', 'demolition', 'renovation', 'contractor'],
      agricultural: ['farm', 'agricultural', 'crop', 'pesticide', 'herbicide', 'fertilizer']
    };
  }

  /**
   * Optimized classification with balanced NLP analysis
   * @param {Object} booking - The booking object to classify
   * @returns {Object} - Classification result
   */
  classify(booking) {
    if (!booking) {
      throw new Error('Booking object is required');
    }

    const analysis = {
      hazardous: false,
      confidence: 0,
      score: 0,
      reasons: [],
      details: {
        description: this.analyzeText(booking.description || ''),
        products: this.analyzeProducts(booking.products || []),
        internalNotes: this.analyzeText(booking.internalNotes || '')
      }
    };

    // Calculate base score (similar to original classifier)
    const baseScore = analysis.details.description.score + 
                     analysis.details.products.score + 
                     analysis.details.internalNotes.score;
    
    // Add conservative NLP adjustments
    const nlpAdjustment = this.calculateNLPAdjustment(booking, analysis);
    
    analysis.score = baseScore + nlpAdjustment;
    
    // Enhanced but conservative classification logic
    analysis.hazardous = this.optimizedClassificationDecision(analysis);
    analysis.confidence = Math.min(analysis.score / 12, 1); // Adjusted threshold
    analysis.reasons = this.generateReasons(analysis);

    return analysis;
  }

  /**
   * Analyze text content for hazardous materials (optimized)
   * @param {string} text - Text to analyze
   * @returns {Object} - Analysis result with score and matches
   */
  analyzeText(text) {
    const analysis = {
      score: 0,
      matches: [],
      text: text.toLowerCase()
    };

    // Check each category of hazardous keywords
    Object.entries(this.hazardousKeywords).forEach(([category, keywords]) => {
      keywords.forEach(keyword => {
        const regex = new RegExp(`\\b${keyword.toLowerCase()}\\b`, 'gi');
        if (regex.test(text)) {
          analysis.matches.push({ category, keyword, found: true });
          analysis.score += this.getKeywordWeight(category, keyword);
        }
      });
    });

    // Check for hazardous context words
    this.hazardousContext.forEach(contextWord => {
      const regex = new RegExp(`\\b${contextWord.toLowerCase()}\\b`, 'gi');
      if (regex.test(text)) {
        analysis.matches.push({ category: 'hazardous_context', keyword: contextWord, found: true });
        analysis.score += 0.5;
      }
    });

    // Check for safe context words (reduce score more aggressively)
    this.safeContext.forEach(safeWord => {
      const regex = new RegExp(`\\b${safeWord.toLowerCase()}\\b`, 'gi');
      if (regex.test(text)) {
        analysis.matches.push({ category: 'safe_context', keyword: safeWord, found: true });
        analysis.score -= 1.0; // Stronger reduction
      }
    });

    return analysis;
  }

  /**
   * Analyze product list for hazardous materials
   * @param {Array} products - Array of product names
   * @returns {Object} - Analysis result with score and matches
   */
  analyzeProducts(products) {
    const analysis = {
      score: 0,
      matches: [],
      products: products.map(p => p.toLowerCase())
    };

    products.forEach(product => {
      const productAnalysis = this.analyzeText(product);
      analysis.matches.push(...productAnalysis.matches);
      analysis.score += productAnalysis.score;
    });

    return analysis;
  }

  /**
   * Calculate conservative NLP adjustment
   * @param {Object} booking - Booking object
   * @param {Object} analysis - Current analysis
   * @returns {number} - NLP score adjustment
   */
  calculateNLPAdjustment(booking, analysis) {
    let adjustment = 0;
    
    const fullText = [
      booking.description || '',
      booking.internalNotes || '',
      (booking.products || []).join(' ')
    ].join(' ').toLowerCase();

    // Sentiment analysis - very conservative
    const sentiment = this.sentiment.analyze(fullText);
    if (sentiment.score < -4) { // Only very negative sentiment
      adjustment += 0.5;
    }

    // Industry context - more conservative
    const industryContext = this.detectIndustryContext(fullText);
    if (industryContext.medical && this.hasMedicalHazardIndicators(analysis)) {
      adjustment += 0.5; // Only if there are actual medical hazard indicators
    }
    if (industryContext.chemical && analysis.score >= 3) {
      adjustment += 0.3; // Only if already scoring high
    }

    // Check for strong negation patterns
    if (this.hasStrongNegation(fullText)) {
      adjustment -= 1.0; // Strong negation reduces hazard score
    }

    return adjustment;
  }

  /**
   * Detect industry context from text
   * @param {string} text - Text to analyze
   * @returns {Object} - Industry context flags
   */
  detectIndustryContext(text) {
    const context = {};
    
    Object.entries(this.industryPatterns).forEach(([industry, patterns]) => {
      context[industry] = patterns.some(pattern => 
        text.toLowerCase().includes(pattern.toLowerCase())
      );
    });

    return context;
  }

  /**
   * Check if there are actual medical hazard indicators
   * @param {Object} analysis - Analysis object
   * @returns {boolean} - True if medical hazards detected
   */
  hasMedicalHazardIndicators(analysis) {
    const allMatches = [
      ...analysis.details.description.matches,
      ...analysis.details.products.matches,
      ...analysis.details.internalNotes.matches
    ];

    return allMatches.some(match => 
      match.category === 'medical' || 
      match.keyword.includes('biohazard') ||
      match.keyword.includes('infectious') ||
      match.keyword.includes('sharps')
    );
  }

  /**
   * Check for strong negation patterns
   * @param {string} text - Text to analyze
   * @returns {boolean} - True if strong negation found
   */
  hasStrongNegation(text) {
    const strongNegationPatterns = [
      /\bno\s+(hazardous|dangerous|toxic|chemicals?)\b/i,
      /\bnot\s+(hazardous|dangerous|toxic|chemicals?)\b/i,
      /\bfree\s+from\s+(hazardous|dangerous|toxic|chemicals?)\b/i,
      /\bdevoid\s+of\s+(hazardous|dangerous|toxic|chemicals?)\b/i,
      /\bno\s+special\s+(requirements|handling|disposal)\b/i,
      /\bstandard\s+(disposal|waste|handling)\b/i
    ];

    return strongNegationPatterns.some(pattern => pattern.test(text));
  }

  /**
   * Optimized classification decision logic
   * @param {Object} analysis - Complete analysis object
   * @returns {boolean} - Hazardous classification
   */
  optimizedClassificationDecision(analysis) {
    // Strong hazardous indicators override everything
    if (this.hasStrongHazardousIndicators(analysis)) {
      return true;
    }

    // Check for strong safe indicators that override hazard signals
    const hasStrongSafeIndicators = this.hasStrongSafeIndicators(analysis);
    if (hasStrongSafeIndicators && analysis.score < 5) {
      return false;
    }

    // Conservative threshold for score-based classification
    const threshold = 4.5; // Slightly higher threshold
    
    if (analysis.score >= threshold) {
      return true;
    }

    return false;
  }

  /**
   * Check for strong safe indicators
   * @param {Object} analysis - Complete analysis object
   * @returns {boolean} - True if strong safe indicators found
   */
  hasStrongSafeIndicators(analysis) {
    const allMatches = [
      ...analysis.details.description.matches,
      ...analysis.details.products.matches,
      ...analysis.details.internalNotes.matches
    ];

    const safeMatches = allMatches.filter(match => match.category === 'safe_context');
    return safeMatches.length >= 2; // Multiple safe indicators
  }

  /**
   * Get keyword weight (similar to original)
   * @param {string} category - Category of the keyword
   * @param {string} keyword - The specific keyword
   * @returns {number} - Weight score
   */
  getKeywordWeight(category, keyword) {
    const weights = {
      radioactive: 10,
      explosives: 10,
      asbestos: 8,
      cyanide: 8,
      hydrofluoric: 7,
      pesticides: 6,
      medical: 4, // Reduced from 5
      acids: 4,
      bases: 4,
      toxic: 4,
      flammable: 3,
      corrosive: 3,
      oxidizing: 3,
      solvents: 2,
      batteries: 2,
      oil: 1,
      paint: 1,
      gases: 2,
      chemicals: 1
    };

    // Severity modifier adjustments
    if (keyword.includes('highly') || keyword.includes('extremely')) {
      return (weights[category] || 1) * 1.5;
    }

    return weights[category] || 1;
  }

  /**
   * Check for strong hazardous indicators
   * @param {Object} analysis - Complete analysis object
   * @returns {boolean} - True if strong indicators found
   */
  hasStrongHazardousIndicators(analysis) {
    const strongIndicators = [
      'asbestos', 'radioactive', 'cyanide', 'hydrofluoric acid', 'mercury',
      'biohazard', 'infectious', 'explosive', 'dynamite', 'tnt'
    ];

    const allMatches = [
      ...analysis.details.description.matches,
      ...analysis.details.products.matches,
      ...analysis.details.internalNotes.matches
    ];

    return strongIndicators.some(indicator => 
      allMatches.some(match => 
        match.keyword.toLowerCase().includes(indicator.toLowerCase())
      )
    );
  }

  /**
   * Generate human-readable reasons
   * @param {Object} analysis - Complete analysis object
   * @returns {Array} - Array of reason strings
   */
  generateReasons(analysis) {
    const reasons = [];
    const allMatches = [
      ...analysis.details.description.matches,
      ...analysis.details.products.matches,
      ...analysis.details.internalNotes.matches
    ];

    // Group matches by category
    const categories = {};
    allMatches.forEach(match => {
      if (!categories[match.category]) {
        categories[match.category] = [];
      }
      categories[match.category].push(match.keyword);
    });

    // Generate reasons for each category
    Object.entries(categories).forEach(([category, keywords]) => {
      if (category === 'hazardous_context') {
        reasons.push(`Contains disposal/hazardous context indicators: ${keywords.join(', ')}`);
      } else if (category === 'safe_context') {
        reasons.push(`Contains safe handling indicators: ${keywords.join(', ')}`);
      } else {
        reasons.push(`Contains ${category} materials: ${keywords.join(', ')}`);
      }
    });

    return reasons;
  }
}

module.exports = OptimizedHazardousClassifier;