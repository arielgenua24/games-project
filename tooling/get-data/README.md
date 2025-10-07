# 🎮 Steam Deals Downloader - REBEL PASS

Script para descargar todas las ofertas de Steam desde la API de CheapShark.

## 🚀 Uso

Ejecuta el script con:

```bash
npm run download-deals
```

O directamente con Node:

```bash
node tooling/get-data/downloadSteamDeals.js
```

## 📦 Qué hace

1. **Descarga todas las ofertas** de Steam desde CheapShark API
2. **Formatea los datos** en un formato optimizado
3. **Agrupa por rangos de precio**:
   - Menos de $5
   - $5 - $10
   - $10 - $15
   - $15 - $30
   - Más de $30

## 📁 Archivos generados

El script genera dos archivos en `tooling/get-data/`:

### `all-steam-deals.json`
Archivo JSON estructurado con:
- **metadata**: información sobre la descarga y distribución de precios
- **games**: array con todos los juegos formateados

### `all-steam-deals.txt`
Archivo de texto legible para humanos y LLMs con toda la información de las ofertas.

## 📊 Datos de cada juego

Cada juego incluye:
- `dealID`: ID único del deal
- `steamAppID`: ID de la aplicación en Steam
- `title`: Título del juego
- `salePrice`: Precio en oferta
- `normalPrice`: Precio normal
- `savings`: Porcentaje de descuento
- `metacriticScore`: Puntuación de Metacritic (0-100)
- `steamRatingText`: Texto de valoración de Steam
- `steamRatingPercent`: Porcentaje de valoraciones positivas
- `steamRatingCount`: Número total de reseñas
- `thumb`: URL de la imagen miniatura
- `releaseDate`: Fecha de lanzamiento
- `dealRating`: Calificación del deal

## ⚙️ Configuración

El script está configurado para:
- Buscar solo en **Steam** (storeID: 1)
- Mostrar solo **ofertas activas** (onSale: 1)
- Ordenar por **Deal Rating** (mejores ofertas primero)
- Descargar **60 juegos por página** (máximo permitido)
- Esperar **500ms** entre peticiones para no saturar la API

## 🔄 Frecuencia de actualización

Se recomienda ejecutar este script:
- **Diariamente** para mantener las ofertas actualizadas
- **Antes de desplegar** cambios importantes
- **Cuando se necesiten datos frescos** para desarrollo

## 📝 Notas

- Los archivos `.json` y `.txt` están en `.gitignore` y no se subirán al repositorio
- El script maneja errores automáticamente y muestra estadísticas detalladas
- La API de CheapShark es gratuita y no requiere API key
