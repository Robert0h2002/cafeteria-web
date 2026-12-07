// carpeta donde esta publicada la pagina
const BASE = import.meta.env.BASE_URL;

// lista de cafes propios con precio en bs
const cafes = [
    {
        id: 'cafe-1',
        titulo: 'Espresso',
        descripcion: 'Shot corto e intenso de café de los Yungas.',
        precio: 12,
        imagen: `${BASE}img/cafes/espresso.jpg`
    },
    {
        id: 'cafe-2',
        titulo: 'Americano',
        descripcion: 'Espresso alargado con agua caliente.',
        precio: 14,
        imagen: `${BASE}img/cafes/americano.jpg`
    },
    {
        id: 'cafe-3',
        titulo: 'Cappuccino',
        descripcion: 'Espresso con leche vaporizada y mucha espuma.',
        precio: 18,
        imagen: `${BASE}img/cafes/cappuccino.jpg`
    },
    {
        id: 'cafe-4',
        titulo: 'Latte',
        descripcion: 'Espresso con bastante leche y una capa fina de espuma.',
        precio: 18,
        imagen: `${BASE}img/cafes/latte.jpg`
    },
    {
        id: 'cafe-5',
        titulo: 'Mocaccino',
        descripcion: 'Espresso, chocolate y leche vaporizada.',
        precio: 20,
        imagen: `${BASE}img/cafes/mocaccino.jpg`
    },
    {
        id: 'cafe-6',
        titulo: 'Café helado',
        descripcion: 'Espresso frío con hielo y leche.',
        precio: 20,
        imagen: `${BASE}img/cafes/cafe-helado.jpg`
    }
];

export default cafes;
