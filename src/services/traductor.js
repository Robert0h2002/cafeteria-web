// servicio que traduce textos de ingles a espanol con la api de mymemory
// esta api no necesita clave y deja 5000 caracteres gratis por dia
const BASE_URL = 'https://api.mymemory.translated.net/get';

// mymemory no acepta textos de mas de 500 caracteres
const MAXIMO = 500;

// si el texto viene todo en mayusculas lo deja normal
// solo la primera letra queda en mayuscula
const arreglarMayusculas = (texto) => {
    if (texto !== texto.toUpperCase()) {
        return texto;
    }
    const minusculas = texto.toLowerCase();
    return minusculas.charAt(0).toUpperCase() + minusculas.slice(1);
};

// traduce un texto y si algo falla devuelve el original
export const traducir = async (original) => {
    if (!original || original.length > MAXIMO) {
        return original;
    }

    const texto = arreglarMayusculas(original);

    // si ya se tradujo antes usa lo guardado
    const clave = `traduccion-${texto}`;
    const guardado = localStorage.getItem(clave);
    if (guardado) {
        return guardado;
    }

    try {
        const url = `${BASE_URL}?q=${encodeURIComponent(texto)}&langpair=en|es`;
        const respuesta = await fetch(url);
        const datos = await respuesta.json();

        // si se acabo el limite del dia o hubo error deja el ingles
        if (datos.responseStatus !== 200) {
            return texto;
        }

        const traducido = datos.responseData.translatedText;

        // la traduccion no cambia asi que se guarda sin fecha
        localStorage.setItem(clave, traducido);

        return traducido;
    } catch (err) {
        console.warn('No se pudo traducir, se deja en inglés', err);
        return texto;
    }
};

// traduce el nombre de cada receta de la lista
export const traducirRecetas = (recetas) => {
    return Promise.all(
        recetas.map(async (receta) => ({
            ...receta,
            titulo: await traducir(receta.titulo)
        }))
    );
};

// traduce el titulo el resumen y los ingredientes del detalle
export const traducirDetalle = async (detalle) => {
    const [titulo, resumen, ingredientes] = await Promise.all([
        traducir(detalle.titulo),
        traducir(detalle.resumen),
        Promise.all(detalle.ingredientes.map(traducir))
    ]);

    return { ...detalle, titulo, resumen, ingredientes };
};
