const fs = require('fs').promises;

async function downloadAllSteamDeals() {
  console.log('🎮 REBEL PASS - Descargando ofertas de Steam...\n');
  
  const allDeals = [];
  let pageNumber = 0;
  let hasMore = true;
  let totalPages = 0;

  while (hasMore) {
    try {
      const params = new URLSearchParams({
        storeID: '1',           // Steam
        onSale: '1',            // Solo ofertas
        pageNumber: pageNumber.toString(),
        pageSize: '60',         // Máximo por página
        sortBy: 'Deal Rating',
        desc: 'true'
      });

      const url = `https://www.cheapshark.com/api/1.0/deals?${params}`;
      
      console.log(`📥 Descargando página ${pageNumber + 1}...`);
      
      const response = await fetch(url);
      const deals = await response.json();

      if (deals.length === 0) {
        hasMore = false;
        console.log('\n✅ No hay más datos');
      } else {
        allDeals.push(...deals);
        totalPages++;
        pageNumber++;
        
        console.log(`   ✓ ${deals.length} juegos obtenidos (Total: ${allDeals.length})`);
        
        // Pausa para no saturar la API
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    } catch (error) {
      console.error(`❌ Error en página ${pageNumber}:`, error.message);
      hasMore = false;
    }
  }

  console.log(`\n🎯 Total descargado: ${allDeals.length} juegos`);
  console.log(`📄 Total páginas: ${totalPages}\n`);

  return allDeals;
}

function formatDealForLLM(deal) {
  return {
    dealID: deal.dealID,
    steamAppID: deal.steamAppID,
    title: deal.title,
    salePrice: parseFloat(deal.salePrice),
    normalPrice: parseFloat(deal.normalPrice),
    savings: Math.round(parseFloat(deal.savings)),
    metacriticScore: parseInt(deal.metacriticScore) || 0,
    steamRatingText: deal.steamRatingText || 'No reviews',
    steamRatingPercent: parseInt(deal.steamRatingPercent) || 0,
    steamRatingCount: parseInt(deal.steamRatingCount) || 0,
    thumb: deal.thumb,
    releaseDate: deal.releaseDate || 'Unknown',
    dealRating: parseFloat(deal.dealRating) || 0
  };
}

function createReadableText(deals) {
  let text = '='.repeat(80) + '\n';
  text += 'STEAM DEALS DATABASE - REBEL PASS\n';
  text += `Total Games: ${deals.length}\n`;
  text += `Generated: ${new Date().toISOString()}\n`;
  text += '='.repeat(80) + '\n\n';

  deals.forEach((deal, index) => {
    text += `[${index + 1}] ${deal.title}\n`;
    text += `-`.repeat(80) + '\n';
    text += `Price: $${deal.salePrice} (was $${deal.normalPrice}) - SAVE ${deal.savings}%\n`;
    text += `Metacritic: ${deal.metacriticScore}/100 | Steam: ${deal.steamRatingPercent}% (${deal.steamRatingCount.toLocaleString()} reviews)\n`;
    text += `Steam App ID: ${deal.steamAppID}\n`;
    text += `Deal ID: ${deal.dealID}\n`;
    text += `Image: ${deal.thumb}\n`;
    text += `Release: ${deal.releaseDate}\n`;
    text += `\n`;
  });

  return text;
}

async function main() {
  try {
    // 1. Descargar todos los deals
    const rawDeals = await downloadAllSteamDeals();
    
    if (rawDeals.length === 0) {
      console.log('⚠️  No se encontraron ofertas');
      return;
    }

    // 2. Formatear datos
    console.log('🔧 Formateando datos...');
    const formattedDeals = rawDeals.map(formatDealForLLM);

    // 3. Agrupar por rangos de precio
    const byPrice = {
      under5: formattedDeals.filter(d => d.salePrice < 5),
      range5to10: formattedDeals.filter(d => d.salePrice >= 5 && d.salePrice <= 10),
      range10to15: formattedDeals.filter(d => d.salePrice > 10 && d.salePrice <= 15),
      range15to30: formattedDeals.filter(d => d.salePrice > 15 && d.salePrice <= 30),
      over30: formattedDeals.filter(d => d.salePrice > 30)
    };

    console.log('\n📊 Distribución por precio:');
    console.log(`   < $5:       ${byPrice.under5.length} juegos`);
    console.log(`   $5-$10:     ${byPrice.range5to10.length} juegos`);
    console.log(`   $10-$15:    ${byPrice.range10to15.length} juegos`);
    console.log(`   $15-$30:    ${byPrice.range15to30.length} juegos`);
    console.log(`   > $30:      ${byPrice.over30.length} juegos\n`);

    // 4. Crear archivo de texto legible
    console.log('📝 Creando archivo de texto...');
    const readableText = createReadableText(formattedDeals);
    await fs.writeFile('tooling/get-data/all-steam-deals.txt', readableText, 'utf-8');
    console.log('✅ Archivo creado: tooling/get-data/all-steam-deals.txt');

    // 5. Crear archivo JSON completo
    console.log('📝 Creando archivo JSON...');
    const jsonOutput = {
      metadata: {
        totalGames: formattedDeals.length,
        generatedAt: new Date().toISOString(),
        priceDistribution: {
          under5: byPrice.under5.length,
          range5to10: byPrice.range5to10.length,
          range10to15: byPrice.range10to15.length,
          range15to30: byPrice.range15to30.length,
          over30: byPrice.over30.length
        }
      },
      games: formattedDeals
    };

    await fs.writeFile('tooling/get-data/all-steam-deals.json', JSON.stringify(jsonOutput, null, 2), 'utf-8');
    console.log('✅ Archivo creado: tooling/get-data/all-steam-deals.json');

    // 6. Estadísticas finales
    console.log('\n' + '='.repeat(80));
    console.log('🎉 DESCARGA COMPLETADA');
    console.log('='.repeat(80));
    console.log(`📦 Total de juegos: ${formattedDeals.length}`);
    console.log(`📁 Archivos generados:`);
    console.log(`   - tooling/get-data/all-steam-deals.txt (texto legible para LLM)`);
    console.log(`   - tooling/get-data/all-steam-deals.json (datos estructurados)`);
    console.log('='.repeat(80) + '\n');

  } catch (error) {
    console.error('❌ Error fatal:', error);
    process.exit(1);
  }
}

// Ejecutar
main();
