const fs = require('fs');
const path = require('path');

// Leer predata.json
const predata = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'predata.json'), 'utf-8')
);

// Leer all-steam-deals.json
const allDeals = JSON.parse(
  fs.readFileSync(path.join(__dirname, '../get-data/all-steam-deals.json'), 'utf-8')
);

// Crear un mapa para búsqueda rápida por título
const gamesMap = new Map();
allDeals.games.forEach(game => {
  gamesMap.set(game.title, game);
});

// Función para buscar juego (con normalización de título)
function findGame(gameName) {
  // Búsqueda exacta primero
  if (gamesMap.has(gameName)) {
    return gamesMap.get(gameName);
  }
  
  // Búsqueda case-insensitive
  const normalizedName = gameName.toLowerCase().trim();
  for (const [title, game] of gamesMap.entries()) {
    if (title.toLowerCase().trim() === normalizedName) {
      return game;
    }
  }
  
  return null;
}

// Procesar cada tier
const enrichedData = {};

Object.keys(predata).forEach(tierName => {
  enrichedData[tierName] = predata[tierName].map(group => {
    return {
      group_id: group.group_id,
      group_name: group.group_name,
      games: group.games.map(gameName => {
        const gameData = findGame(gameName);
        
        if (!gameData) {
          console.warn(`⚠️  No se encontró: ${gameName}`);
          return {
            title: gameName,
            error: "Game not found in all-steam-deals.json"
          };
        }
        
        return {
          title: gameData.title,
          dealID: gameData.dealID,
          steamAppID: gameData.steamAppID,
          salePrice: gameData.salePrice,
          normalPrice: gameData.normalPrice,
          savings: gameData.savings,
          metacriticScore: gameData.metacriticScore,
          steamRatingText: gameData.steamRatingText,
          steamRatingPercent: gameData.steamRatingPercent,
          steamRatingCount: gameData.steamRatingCount,
          thumb: gameData.thumb,
          releaseDate: gameData.releaseDate,
          dealRating: gameData.dealRating
        };
      })
    };
  });
});

// Guardar el archivo final
fs.writeFileSync(
  path.join(__dirname, 'data.json'),
  JSON.stringify(enrichedData, null, 2),
  'utf-8'
);

// Estadísticas
const totalGames = Object.values(enrichedData).reduce((acc, tier) => {
  return acc + tier.reduce((sum, group) => sum + group.games.length, 0);
}, 0);

const gamesWithErrors = Object.values(enrichedData).reduce((acc, tier) => {
  return acc + tier.reduce((sum, group) => {
    return sum + group.games.filter(g => g.error).length;
  }, 0);
}, 0);

console.log('✅ Archivo data.json creado exitosamente!');
console.log(`📊 Total de juegos procesados: ${totalGames}`);
console.log(`✓ Juegos enriquecidos: ${totalGames - gamesWithErrors}`);
console.log(`✗ Juegos no encontrados: ${gamesWithErrors}`);

if (gamesWithErrors > 0) {
  console.log('\n⚠️  Juegos no encontrados:');
  Object.entries(enrichedData).forEach(([tierName, tier]) => {
    tier.forEach(group => {
      group.games.forEach(game => {
        if (game.error) {
          console.log(`   - ${game.title} (${tierName} - ${group.group_name})`);
        }
      });
    });
  });
}
