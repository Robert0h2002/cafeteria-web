// servicio que pide los cafes a sample apis coffee
// esta api no necesita clave
const API_URL = 'https://api.sampleapis.com/coffee';

// copia de los mismos datos en github por si la api se cae
const COPIA_URL = 'https://raw.githubusercontent.com/jermbo/SampleAPIs/main/server/api/coffee.json';

// precios en bs que ponemos nosotros
const PRECIOS = {
    'Espresso': 12,
    'Black Coffee': 12,
    'Americano': 14,
    'Macchiato': 16,
    'Latte': 18,
    'Cappuccino': 18,
    'Caramel Latte': 20,
    'Mocha': 20
};

// precio si el cafe no esta en la lista
const PRECIO_BASE = 20;

// nombres en espanol porque la api los da en ingles
const NOMBRES = {
    'Black Coffee': 'Café negro',
    'Latte': 'Latte',
    'Caramel Latte': 'Latte de caramelo',
    'Cappuccino': 'Cappuccino',
    'Americano': 'Americano',
    'Espresso': 'Espresso',
    'Macchiato': 'Macchiato',
    'Mocha': 'Moca',
    'Seasonal Brew': 'Café de temporada',
    'Iced Latte': 'Latte helado',
    'Iced Mocha Latte': 'Moca latte helado',
    'Blended Caramel Coffee': 'Frappé de caramelo',
    'Blended Mocha Coffee': 'Frappé de moca',
    'Iced Coffee': 'Café helado',
    'Iced Espresso': 'Espresso helado',
    'Cold Brew': 'Café en frío',
    'Frappuccino': 'Frappuccino',
    'Nitro': 'Café nitro'
};

// ingredientes en espanol
const INGREDIENTES = {
    'Coffee': 'Café',
    'Espresso': 'Espresso',
    'Steamed milk': 'Leche vaporizada',
    'Milk': 'Leche',
    'Foam': 'Espuma',
    'Hot water': 'Agua caliente',
    'Chocolate': 'Chocolate',
    'Cocoa': 'Cacao',
    'Caramel syrup': 'Jarabe de caramelo',
    'Caramel sauce': 'Salsa de caramelo',
    'Syrup': 'Jarabe',
    'Ice': 'Hielo',
    'Blended ice': 'Hielo licuado',
    'Sugar': 'Azúcar',
    'Cream': 'Crema',
    'Whipped cream': 'Crema batida',
    'Whip': 'Crema batida',
    'Long steeped coffee': 'Café reposado en frío',
    'Nitrogen bubbles': 'Burbujas de nitrógeno'
};

// traduce un ingrediente y marca si es opcional
// la api pone un asterisco a los opcionales
const traducirIngrediente = (texto) => {
    const opcional = texto.endsWith('*');
    const nombre = texto.replace('*', '');
    const traducido = INGREDIENTES[nombre] || nombre;
    return opcional ? `${traducido} (opcional)` : traducido;
};

// descripciones en espanol porque la api las da en ingles
const DESCRIPCIONES = {
    'Black Coffee': 'Lo más simple: café molido preparado con agua caliente y servido caliente. Su nombre elegante es café noir.',
    'Latte': 'El café más popular: un shot de espresso con leche vaporizada y un toque de espuma. Se puede pedir solo o con sabores como vainilla.',
    'Caramel Latte': 'Espresso, leche vaporizada y caramelo, para una bebida dulce y cremosa.',
    'Cappuccino': 'Espresso con leche vaporizada y una capa gruesa de espuma, muchas veces con cacao o canela encima.',
    'Americano': 'Un shot de espresso alargado con agua caliente, de sabor parecido al café negro.',
    'Espresso': 'Un shot de espresso que se toma solo o sirve de base para casi todos los cafés, como el latte y el macchiato.',
    'Macchiato': 'Un shot de espresso marcado con un poco de espuma. Es más fuerte y más pequeño que un cappuccino o un latte.',
    'Mocha': 'El favorito de los amantes del chocolate: espresso con chocolate, leche vaporizada y espuma.',
    'Seasonal Brew': 'Café de temporada con notas que pueden ser de caramelo, frutas o chocolate.',
    'Iced Latte': 'Espresso servido sobre hielo y leche fría. El jarabe dulce es opcional.',
    'Iced Mocha Latte': 'Un latte frío con sabor a mocha, que junta chocolate y café en una bebida refrescante.',
    'Blended Caramel Coffee': 'Café frío licuado con jarabe de caramelo, leche y hielo, con crema batida y salsa de caramelo encima.',
    'Blended Mocha Coffee': 'Mocha frío licuado con café, leche, cacao y hielo, con crema batida. Parece un batido de chocolate.',
    'Iced Coffee': 'Café con hielo, normalmente con un poco de leche, crema o endulzante. Así de simple.',
    'Iced Espresso': 'Espresso con hielo, solo o con un poco de leche, crema o endulzante.',
    'Cold Brew': 'Café preparado en frío: los granos reposan entre 6 y 36 horas según lo fuerte que lo quieras. Después se le agrega leche fría o crema.',
    'Frappuccino': 'Café frío licuado con crema batida y jarabe encima.',
    'Nitro': 'Cold brew con burbujas de nitrógeno, que lo dejan espumoso y cremoso. Se sirve de un grifo especial.'
};

// pide una url y devuelve el json
const pedirJson = async (url) => {
    let respuesta;
    try {
        respuesta = await fetch(url);
    } catch {
        throw new Error('Error de conexión. Revisa tu internet.');
    }

    if (!respuesta.ok) {
        throw new Error('La API de cafés no responde.');
    }

    return respuesta.json();
};

// deja solo los cafes con foto y sin alcohol
const esCafe = (item) => {
    const ingredientes = (item.ingredients || []).join(' ').toLowerCase();
    const llevaCafe = ingredientes.includes('coffee') || ingredientes.includes('espresso');
    return item.title && item.image && llevaCafe && !ingredientes.includes('rum');
};

// adapta un cafe de la api a nuestro objeto
const adaptar = (item, tipo) => ({
    id: `${tipo}-${item.id}`,
    titulo: NOMBRES[item.title] || item.title,
    descripcion: DESCRIPCIONES[item.title] || item.description,
    ingredientes: item.ingredients.map(traducirIngrediente),
    imagen: item.image,
    precio: PRECIOS[item.title] || PRECIO_BASE
});

// pide los cafes calientes y frios
export const obtenerCafes = async () => {
    const hoy = new Date().toDateString();

    // si ya se pidio hoy usa lo guardado
    const guardado = localStorage.getItem('menu-cafes');
    if (guardado) {
        const cache = JSON.parse(guardado);
        if (cache.fecha === hoy) {
            return cache.datos;
        }
    }

    let calientes;
    let frios;
    try {
        // primero intenta con la api
        calientes = await pedirJson(`${API_URL}/hot`);
        frios = await pedirJson(`${API_URL}/iced`);
    } catch (err) {
        // si la api falla usa la copia de github
        console.warn('Sample APIs no responde, se usa la copia de GitHub', err);
        const copia = await pedirJson(COPIA_URL);
        calientes = copia.hot;
        frios = copia.iced;
    }

    // junta los dos tipos ya adaptados
    const cafes = [
        ...calientes.filter(esCafe).map((item) => adaptar(item, 'caliente')),
        ...frios.filter(esCafe).map((item) => adaptar(item, 'frio'))
    ];

    // quita los repetidos por nombre
    const unicos = cafes.filter((cafe, i) => cafes.findIndex((c) => c.titulo === cafe.titulo) === i);

    // guarda los cafes con la fecha de hoy
    localStorage.setItem('menu-cafes', JSON.stringify({ fecha: hoy, datos: unicos }));

    return unicos;
};
