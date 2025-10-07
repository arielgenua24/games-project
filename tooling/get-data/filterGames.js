const fs = require('fs');
const path = require('path');

// Configuration
const INPUT_FILE = path.join(__dirname, 'all-steam-deals.json');
const OUTPUT_DIR = __dirname;
const BLOCKBUSTERS_DIR = path.join(OUTPUT_DIR, 'blockbusters');
const GEMS_DIR = path.join(OUTPUT_DIR, 'gems');

// Create output directories
if (!fs.existsSync(BLOCKBUSTERS_DIR)) {
  fs.mkdirSync(BLOCKBUSTERS_DIR, { recursive: true });
}
if (!fs.existsSync(GEMS_DIR)) {
  fs.mkdirSync(GEMS_DIR, { recursive: true });
}

/**
 * Calculate discount percentage
 */
function calculateDiscount(normalPrice, salePrice) {
  return ((normalPrice - salePrice) / normalPrice) * 100;
}

/**
 * Calculate value ratio
 */
function calculateValueRatio(normalPrice, salePrice) {
  return normalPrice / salePrice;
}

/**
 * Validate if a game has valid data
 */
function isValidGame(game) {
  return (
    game.salePrice > 0 &&
    game.normalPrice > game.salePrice &&
    game.steamRatingPercent > 0 &&
    game.steamRatingCount > 0
  );
}

/**
 * Calculate Blockbuster Score
 * Formula: ((metacriticScore * 0.3 + steamRatingPercent * 0.7) * steamRatingCount * (normalPrice / salePrice)) / 1000
 */
function calculateBlockbusterScore(game) {
  const metacriticScore = game.metacriticScore || 0;
  const combinedRating = metacriticScore * 0.3 + game.steamRatingPercent * 0.7;
  const valueRatio = game.normalPrice / game.salePrice;
  
  return (combinedRating * game.steamRatingCount * valueRatio) / 1000;
}

/**
 * Calculate Gem Score
 * Formula: ((metacriticScore * 0.3 + steamRatingPercent * 0.7) * (steamRatingCount * 100) * (normalPrice / salePrice)) / 1000
 */
function calculateGemScore(game) {
  const metacriticScore = game.metacriticScore || 0;
  const combinedRating = metacriticScore * 0.3 + game.steamRatingPercent * 0.7;
  const amplifiedCount = game.steamRatingCount * 100;
  const valueRatio = game.normalPrice / game.salePrice;
  
  return (combinedRating * amplifiedCount * valueRatio) / 1000;
}

/**
 * Check if game qualifies as Blockbuster
 */
function isBlockbuster(game) {
  return (
    game.steamRatingCount >= 5000 &&
    game.steamRatingPercent >= 80
  );
}

/**
 * Check if game qualifies as Gem
 */
function isGem(game) {
  return (
    game.steamRatingCount >= 100 &&
    game.steamRatingCount < 5000 &&
    game.steamRatingPercent >= 85
  );
}

/**
 * Format game data for output
 */
function formatGameData(game, score, rank) {
  return {
    rank,
    score: parseFloat(score.toFixed(2)),
    title: game.title,
    gameID: game.gameID,
    metacriticScore: game.metacriticScore || null,
    steamRatingPercent: game.steamRatingPercent,
    steamRatingCount: game.steamRatingCount,
    salePrice: game.salePrice,
    normalPrice: game.normalPrice,
    discount: parseFloat(calculateDiscount(game.normalPrice, game.salePrice).toFixed(2)),
    valueRatio: parseFloat(calculateValueRatio(game.normalPrice, game.salePrice).toFixed(2))
  };
}

/**
 * Main processing function
 */
function processGames() {
  console.log('🎮 Starting Steam Games Categorization...\n');
  
  // Read input file
  console.log('📖 Reading all-steam-deals.json...');
  const rawData = fs.readFileSync(INPUT_FILE, 'utf8');
  const jsonData = JSON.parse(rawData);
  const allGames = jsonData.games || jsonData; // Handle both structures
  
  console.log(`✅ Loaded ${allGames.length} games\n`);
  
  // Statistics
  const stats = {
    total: allGames.length,
    invalid: 0,
    blockbusterCandidates: 0,
    gemCandidates: 0,
    blockbustersFinal: 0,
    gemsFinal: 0
  };
  
  // Filter valid games
  const validGames = allGames.filter(game => {
    const valid = isValidGame(game);
    if (!valid) stats.invalid++;
    return valid;
  });
  
  console.log(`🔍 Filtering games...`);
  console.log(`   Valid games: ${validGames.length}`);
  console.log(`   Invalid/discarded: ${stats.invalid}\n`);
  
  // Process Blockbusters
  console.log('⭐ Processing BLOCKBUSTERS...');
  const blockbusterCandidates = validGames
    .filter(game => {
      const qualified = isBlockbuster(game);
      if (qualified) stats.blockbusterCandidates++;
      return qualified;
    })
    .map(game => ({
      ...game,
      score: calculateBlockbusterScore(game)
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 300)
    .map((game, index) => formatGameData(game, game.score, index + 1));
  
  stats.blockbustersFinal = blockbusterCandidates.length;
  
  console.log(`   Candidates: ${stats.blockbusterCandidates}`);
  console.log(`   Top 300 selected: ${stats.blockbustersFinal}`);
  
  if (blockbusterCandidates.length > 0) {
    const scores = blockbusterCandidates.map(g => g.score);
    console.log(`   Score range: ${Math.min(...scores).toFixed(2)} - ${Math.max(...scores).toFixed(2)}`);
  }
  
  // Process Gems
  console.log('\n💎 Processing GEMS (Hidden Gems)...');
  const gemCandidates = validGames
    .filter(game => {
      const qualified = isGem(game);
      if (qualified) stats.gemCandidates++;
      return qualified;
    })
    .map(game => ({
      ...game,
      score: calculateGemScore(game)
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 300)
    .map((game, index) => formatGameData(game, game.score, index + 1));
  
  stats.gemsFinal = gemCandidates.length;
  
  console.log(`   Candidates: ${stats.gemCandidates}`);
  console.log(`   Top 300 selected: ${stats.gemsFinal}`);
  
  if (gemCandidates.length > 0) {
    const scores = gemCandidates.map(g => g.score);
    console.log(`   Score range: ${Math.min(...scores).toFixed(2)} - ${Math.max(...scores).toFixed(2)}`);
  }
  
  // Save results
  console.log('\n💾 Saving results...');
  
  const blockbustersFile = path.join(BLOCKBUSTERS_DIR, 'blockbusters-top300.json');
  fs.writeFileSync(blockbustersFile, JSON.stringify(blockbusterCandidates, null, 2));
  console.log(`   ✅ Saved: ${blockbustersFile}`);
  
  const gemsFile = path.join(GEMS_DIR, 'gems-top300.json');
  fs.writeFileSync(gemsFile, JSON.stringify(gemCandidates, null, 2));
  console.log(`   ✅ Saved: ${gemsFile}`);
  
  // Print top 3 examples
  console.log('\n📊 TOP 3 BLOCKBUSTERS:');
  blockbusterCandidates.slice(0, 3).forEach(game => {
    console.log(`   ${game.rank}. ${game.title}`);
    console.log(`      Score: ${game.score} | Rating: ${game.steamRatingPercent}% (${game.steamRatingCount.toLocaleString()} reviews)`);
    console.log(`      Price: $${game.salePrice} (was $${game.normalPrice}) - ${game.discount}% off\n`);
  });
  
  console.log('💎 TOP 3 GEMS:');
  gemCandidates.slice(0, 3).forEach(game => {
    console.log(`   ${game.rank}. ${game.title}`);
    console.log(`      Score: ${game.score} | Rating: ${game.steamRatingPercent}% (${game.steamRatingCount.toLocaleString()} reviews)`);
    console.log(`      Price: $${game.salePrice} (was $${game.normalPrice}) - ${game.discount}% off\n`);
  });
  
  // Final summary
  console.log('═══════════════════════════════════════════════════');
  console.log('📈 FINAL STATISTICS:');
  console.log(`   Total games processed: ${stats.total.toLocaleString()}`);
  console.log(`   Games discarded: ${stats.invalid.toLocaleString()}`);
  console.log(`   Blockbuster candidates: ${stats.blockbusterCandidates.toLocaleString()}`);
  console.log(`   Gem candidates: ${stats.gemCandidates.toLocaleString()}`);
  console.log(`   Final Blockbusters: ${stats.blockbustersFinal}`);
  console.log(`   Final Gems: ${stats.gemsFinal}`);
  console.log('═══════════════════════════════════════════════════');
  console.log('✨ Done!\n');
}

// Run the script
try {
  processGames();
} catch (error) {
  console.error('❌ Error:', error.message);
  process.exit(1);
}
