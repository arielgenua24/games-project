const fs = require('fs');
const path = require('path');

// Leer el archivo con los datos completos
const gemsData = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'gems-top300.json'), 'utf-8')
);

// Crear un mapa para búsqueda rápida por título
const gemsMap = new Map();
gemsData.forEach(game => {
  gemsMap.set(game.title, {
    name: game.title,
    price: game.salePrice,
    steamRating: game.steamRatingPercent
  });
});

// Leer el archivo de nombres
const namesData = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'gems-top300-names.json'), 'utf-8')
);

// Transformar el array de nombres a array de objetos con datos
const updatedData = namesData.map(name => {
  const gameData = gemsMap.get(name);
  if (!gameData) {
    console.warn(`⚠️  No se encontraron datos para: ${name}`);
    return {
      name: name,
      price: null,
      steamRating: null
    };
  }
  return gameData;
});

// Guardar el archivo actualizado
fs.writeFileSync(
  path.join(__dirname, 'gems-top300-names.json'),
  JSON.stringify(updatedData, null, 2),
  'utf-8'
);

console.log('✅ Archivo actualizado exitosamente!');
console.log(`📊 Total de juegos: ${updatedData.length}`);
console.log(`✓ Juegos con datos: ${updatedData.filter(g => g.price !== null).length}`);
console.log(`✗ Juegos sin datos: ${updatedData.filter(g => g.price === null).length}`);
