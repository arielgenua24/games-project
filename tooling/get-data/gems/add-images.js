const fs = require('fs');
const path = require('path');

// Leer el archivo gems-top300.json
const gemsFilePath = path.join(__dirname, 'gems-top300.json');
const games = JSON.parse(fs.readFileSync(gemsFilePath, 'utf8'));

// Leer el archivo all-steam-deals.json
const allDealsPath = path.join(__dirname, '../all-steam-deals.json');
const allDeals = JSON.parse(fs.readFileSync(allDealsPath, 'utf8'));

// Crear un mapa de títulos a imágenes para búsqueda rápida
const titleToImageMap = new Map();
allDeals.games.forEach(game => {
  titleToImageMap.set(game.title.toLowerCase().trim(), game.thumb);
});

// Función para normalizar títulos y hacer match
function findImageUrl(title) {
  const normalizedTitle = title.toLowerCase().trim();
  return titleToImageMap.get(normalizedTitle) || null;
}

// Agregar el campo imageUrl a cada juego
let matchedCount = 0;
let notMatchedCount = 0;

const gamesWithImages = games.map(game => {
  const imageUrl = findImageUrl(game.title);
  
  if (imageUrl) {
    matchedCount++;
  } else {
    notMatchedCount++;
    console.log(`⚠️  No se encontró imagen para: "${game.title}"`);
  }
  
  return {
    ...game,
    imageUrl: imageUrl || null
  };
});

// Guardar el archivo actualizado
fs.writeFileSync(
  gemsFilePath,
  JSON.stringify(gamesWithImages, null, 2),
  'utf8'
);

console.log('\n✅ Archivo gems-top300.json actualizado con URLs de imágenes reales');
console.log(`📊 Total de juegos procesados: ${games.length}`);
console.log(`✅ Imágenes encontradas: ${matchedCount}`);
console.log(`⚠️  Imágenes no encontradas: ${notMatchedCount}`);

// Crear archivo solo con nombres
const gameNames = games.map(game => game.title);
const namesFilePath = path.join(__dirname, 'gems-top300-names.json');
fs.writeFileSync(
  namesFilePath,
  JSON.stringify(gameNames, null, 2),
  'utf8'
);

console.log('\n✅ Archivo gems-top300-names.json creado con los nombres de los juegos');
