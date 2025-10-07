const fs = require('fs');
const path = require('path');

// Input files
const BLOCKBUSTERS_FILE = path.join(__dirname, 'blockbusters', 'blockbusters-top300.json');
const GEMS_FILE = path.join(__dirname, 'gems', 'gems-top300.json');

// Output file
const OUTPUT_FILE = path.join(__dirname, 'all-categorized-games.json');

console.log('🔄 Merging Blockbusters and Gems...\n');

// Read both files
const blockbusters = JSON.parse(fs.readFileSync(BLOCKBUSTERS_FILE, 'utf8'));
const gems = JSON.parse(fs.readFileSync(GEMS_FILE, 'utf8'));

console.log(`✅ Loaded ${blockbusters.length} Blockbusters`);
console.log(`✅ Loaded ${gems.length} Gems\n`);

// Add category field to each game
const blockbustersWithCategory = blockbusters.map(game => ({
  ...game,
  category: 'blockbuster'
}));

const gemsWithCategory = gems.map(game => ({
  ...game,
  category: 'gem'
}));

// Create unified structure
const unifiedData = {
  metadata: {
    totalGames: blockbusters.length + gems.length,
    blockbusters: blockbusters.length,
    gems: gems.length,
    generatedAt: new Date().toISOString()
  },
  categories: {
    blockbusters: blockbustersWithCategory,
    gems: gemsWithCategory
  },
  allGames: [
    ...blockbustersWithCategory,
    ...gemsWithCategory
  ].sort((a, b) => b.score - a.score) // Sort by score descending
};

// Save unified file
fs.writeFileSync(OUTPUT_FILE, JSON.stringify(unifiedData, null, 2));

console.log(`💾 Saved unified file: ${OUTPUT_FILE}`);
console.log(`\n📊 Summary:`);
console.log(`   Total games: ${unifiedData.metadata.totalGames}`);
console.log(`   Blockbusters: ${unifiedData.metadata.blockbusters}`);
console.log(`   Gems: ${unifiedData.metadata.gems}`);

// Show top 5 overall
console.log(`\n🏆 TOP 5 OVERALL (by score):`);
unifiedData.allGames.slice(0, 5).forEach((game, index) => {
  const categoryEmoji = game.category === 'blockbuster' ? '⭐' : '💎';
  console.log(`   ${index + 1}. ${categoryEmoji} ${game.title}`);
  console.log(`      Category: ${game.category.toUpperCase()} | Score: ${game.score}`);
  console.log(`      ${game.steamRatingPercent}% (${game.steamRatingCount.toLocaleString()} reviews) | $${game.salePrice}\n`);
});

console.log('✨ Done!\n');
