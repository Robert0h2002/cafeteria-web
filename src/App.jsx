import { useState, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import SearchBar from './components/SearchBar';
import Filtros from './components/Filtros';
import MenuCard from './components/MenuCard';
import Estado from './components/Estado';
import DetalleModal from './components/DetalleModal';
import Carrito from './components/Carrito';
import FormularioPedido from './components/FormularioPedido';
import Aviso from './components/Aviso';
import Footer from './components/Footer';
import { obtenerBebidas, obtenerPostres, obtenerDetalle } from './services/spoonacular';
import { obtenerCafes } from './services/sampleapis';
import { traducirRecetas, traducirDetalle } from './services/traductor';
import cafesLocales from './data/cafes';

// formulario de pedido vacio
const PEDIDO_VACIO = { nombre: '', telefono: '', horaRecojo: '', notas: '' };

// componente principal de la pagina
function App() {
    // texto que se escribe en el buscador
    const [busqueda, setBusqueda] = useState('');

    // todas las categorias del menu
    const TODAS = ['cafes', 'postres', 'bebidas'];

    // categorias elegidas guardadas o todas por defecto
    const [categorias, setCategorias] = useState(JSON.parse(localStorage.getItem('categorias')) || TODAS);

    // guarda las categorias elegidas para que sigan al recargar
    useEffect(() => {
        localStorage.setItem('categorias', JSON.stringify(categorias));
    }, [categorias]);

    // marca o desmarca una categoria
    const cambiarCategoria = (categoria) => {
        if (categorias.includes(categoria)) {
            setCategorias(categorias.filter((c) => c !== categoria));
        } else {
            setCategorias([...categorias, categoria]);
        }
    };

    // una seccion se muestra si su categoria esta elegida
    const mostrar = (categoria) => categorias.includes(categoria);

    // estados de los cafes
    const [cafes, setCafes] = useState([]);
    const [loadingCafes, setLoadingCafes] = useState(true);
    const [avisoCafes, setAvisoCafes] = useState(null);

    // carga los cafes de sample apis y si falla usa los nuestros
    useEffect(() => {
        const cargarCafes = async () => {
            try {
                const datos = await obtenerCafes();
                setCafes(datos);
            } catch (err) {
                console.error(err);
                setCafes(cafesLocales);
                setAvisoCafes('No se pudo conectar con la API de cafés, mostramos nuestro menú propio.');
            } finally {
                setLoadingCafes(false);
            }
        };
        cargarCafes();
    }, []);

    // estados de las bebidas
    const [bebidas, setBebidas] = useState([]);
    const [loadingBebidas, setLoadingBebidas] = useState(true);
    const [errorBebidas, setErrorBebidas] = useState(null);
    const [intentoBebidas, setIntentoBebidas] = useState(0);

    // estados de los postres
    const [postres, setPostres] = useState([]);
    const [loadingPostres, setLoadingPostres] = useState(true);
    const [errorPostres, setErrorPostres] = useState(null);
    const [intentoPostres, setIntentoPostres] = useState(0);

    // carga las bebidas al iniciar y al reintentar
    useEffect(() => {
        const cargarBebidas = async () => {
            try {
                setLoadingBebidas(true);
                setErrorBebidas(null);
                const datos = await obtenerBebidas();
                // traduce los nombres al espanol
                setBebidas(await traducirRecetas(datos));
            } catch (err) {
                console.error(err);
                setErrorBebidas(err.message);
            } finally {
                setLoadingBebidas(false);
            }
        };
        cargarBebidas();
    }, [intentoBebidas]);

    // carga los postres al iniciar y al reintentar
    useEffect(() => {
        const cargarPostres = async () => {
            try {
                setLoadingPostres(true);
                setErrorPostres(null);
                const datos = await obtenerPostres();
                // traduce los nombres al espanol
                setPostres(await traducirRecetas(datos));
            } catch (err) {
                console.error(err);
                setErrorPostres(err.message);
            } finally {
                setLoadingPostres(false);
            }
        };
        cargarPostres();
    }, [intentoPostres]);

    // filtra lo que se ve en la pagina segun lo escrito
    const termino = busqueda.trim().toLowerCase();

    const cafesFiltrados = cafes.filter((cafe) =>
        cafe.titulo.toLowerCase().includes(termino)
    );

    const postresFiltrados = postres.filter((postre) =>
        postre.titulo.toLowerCase().includes(termino)
    );

    const bebidasFiltradas = bebidas.filter((bebida) =>
        bebida.titulo.toLowerCase().includes(termino)
    );

    // estados del detalle
    const [productoSeleccionado, setProductoSeleccionado] = useState(null);

    // abre el detalle de un cafe propio con sus datos
    const abrirCafe = (cafe) => {
        setProductoSeleccionado({
            id: cafe.id,
            titulo: cafe.titulo,
            imagen: cafe.imagen,
            resumen: cafe.descripcion,
            precio: cafe.precio,
            ingredientes: cafe.ingredientes || []
        });
    };

    // abre el detalle de una receta y lo pide a la api
    const abrirReceta = async (receta) => {
        // muestra lo que ya se tiene mientras llega el resto
        setProductoSeleccionado({ ...receta, resumen: 'Cargando el detalle...', ingredientes: [] });
        try {
            const original = await obtenerDetalle(receta.id);
            // traduce el detalle al espanol
            const detalle = await traducirDetalle(original);
            // solo si sigue abierta la misma receta
            setProductoSeleccionado((actual) => (actual && actual.id === detalle.id ? { ...detalle, imagen: receta.imagen, precio: receta.precio } : actual));
        } catch (err) {
            console.error(err);
            // muestra el error dentro de la ventana
            setProductoSeleccionado((actual) => (actual && actual.id === receta.id ? { ...actual, resumen: err.message } : actual));
        }
    };

    // cierra la ventana del detalle
    const cerrarDetalle = () => {
        setProductoSeleccionado(null);
    };

    // carrito guardado o vacio por defecto
    const [carrito, setCarrito] = useState(JSON.parse(localStorage.getItem('carrito')) || []);

    // guarda el carrito para que siga al recargar
    useEffect(() => {
        localStorage.setItem('carrito', JSON.stringify(carrito));
    }, [carrito]);

    // aviso que sale al agregar un producto
    const [aviso, setAviso] = useState(null);

    // al agregar baja al carrito y quita el aviso a los 3 segundos
    useEffect(() => {
        if (!aviso) return;
        document.getElementById('carrito').scrollIntoView({ behavior: 'smooth' });
        const tiempo = setTimeout(() => setAviso(null), 3000);
        return () => clearTimeout(tiempo);
    }, [aviso]);

    // agrega un producto o suma uno si ya esta
    const agregarAlCarrito = (producto) => {
        // quita el aviso de carrito vacio y la confirmacion anterior
        setErrores({ ...errores, carrito: undefined });
        setConfirmacion(null);

        setCarrito((actual) => {
            const existe = actual.find((item) => item.id === producto.id);
            if (existe) {
                return actual.map((item) => (item.id === producto.id ? { ...item, cantidad: item.cantidad + 1 } : item));
            }
            return [...actual, { id: producto.id, titulo: producto.titulo, precio: producto.precio, cantidad: 1 }];
        });

        // es un objeto nuevo para que avise aunque se repita el producto
        setAviso({ texto: `${producto.titulo} agregado al carrito` });
    };

    // suma o resta cantidad y quita el producto si llega a cero
    const cambiarCantidad = (id, cambio) => {
        setCarrito((actual) =>
            actual
                .map((item) => (item.id === id ? { ...item, cantidad: item.cantidad + cambio } : item))
                .filter((item) => item.cantidad > 0)
        );
    };

    // quita un producto del carrito
    const quitarDelCarrito = (id) => {
        setCarrito((actual) => actual.filter((item) => item.id !== id));
    };

    // deja el carrito sin productos
    const vaciarCarrito = () => {
        setCarrito([]);
    };

    // total en bs y cantidad de productos
    const total = carrito.reduce((suma, item) => suma + item.precio * item.cantidad, 0);
    const cantidadTotal = carrito.reduce((suma, item) => suma + item.cantidad, 0);

    // estados del formulario de pedido
    const [pedido, setPedido] = useState(PEDIDO_VACIO);
    const [errores, setErrores] = useState({});
    const [confirmacion, setConfirmacion] = useState(null);

    // guarda lo que se escribe y quita el error de ese campo
    const cambiarPedido = (campo, valor) => {
        setPedido({ ...pedido, [campo]: valor });
        setErrores({ ...errores, [campo]: undefined });
    };

    // revisa los datos y devuelve los errores encontrados
    const validarPedido = () => {
        const nuevos = {};

        if (pedido.nombre.trim().length < 3) {
            nuevos.nombre = 'Escribe tu nombre (mínimo 3 letras).';
        }

        // celular boliviano de 8 digitos que empieza con 6 o 7
        if (!/^[67]\d{7}$/.test(pedido.telefono.trim())) {
            nuevos.telefono = 'Escribe un celular de 8 dígitos que empiece con 6 o 7.';
        }

        // horario del local que es distinto el fin de semana
        const dia = new Date().getDay();
        const finDeSemana = dia === 0 || dia === 6;
        const abre = finDeSemana ? '09:00' : '07:30';
        const cierra = finDeSemana ? '19:00' : '20:30';
        if (!pedido.horaRecojo || pedido.horaRecojo < abre || pedido.horaRecojo > cierra) {
            nuevos.horaRecojo = `Elige una hora entre las ${abre} y las ${cierra}.`;
        }

        if (carrito.length === 0) {
            nuevos.carrito = 'Agrega al menos un producto al carrito.';
        }

        return nuevos;
    };

    // confirma el pedido si todo esta bien
    const enviarPedido = () => {
        const nuevos = validarPedido();
        setErrores(nuevos);

        if (Object.keys(nuevos).length > 0) {
            setConfirmacion(null);
            return;
        }

        // guarda el resumen antes de vaciar todo
        setConfirmacion({ ...pedido, items: carrito, total });
        vaciarCarrito();
        setPedido(PEDIDO_VACIO);
    };

    // baja hasta el formulario de pedido
    const irAlPedido = () => {
        document.getElementById('pedido').scrollIntoView({ behavior: 'smooth' });
    };

    // lo que se muestra en pantalla
    return (
        <>
            {/* encabezado con modo oscuro y contador del carrito */}
            <Header cantidadCarrito={cantidadTotal} />

            <main>
                {/* portada */}
                <Hero />

                {/* barra de busqueda */}
                <SearchBar valor={busqueda} onCambiar={setBusqueda} />

                {/* botones para elegir categorias */}
                <Filtros
                    categorias={categorias}
                    onCambiar={cambiarCategoria}
                    onVerTodo={() => setCategorias(TODAS)}
                />

                {/* aviso si no hay ninguna categoria elegida */}
                {categorias.length === 0 && (
                    <p className="menu-section" style={{ textAlign: 'center' }}>Elige al menos una categoría para ver el menú.</p>
                )}

                {/* destino del enlace menu aunque se oculten los cafes */}
                <div id="menu" className="menu-ancla"></div>

                {/* seccion de cafes de sample apis */}
                {mostrar('cafes') && (
                    <section id="cafes" className="menu-section">
                        <h2 className="menu-section__title">Nuestros cafés</h2>
                        <p className="menu-section__subtitle">Calientes y fríos, para cualquier hora del día.</p>

                        {/* aviso si se usan los cafes propios */}
                        {avisoCafes && (
                            <p className="menu-section__subtitle">{avisoCafes}</p>
                        )}

                        <Estado
                            loading={loadingCafes}
                            error={null}
                            vacio={!loadingCafes && cafesFiltrados.length === 0}
                        />

                        {!loadingCafes && cafesFiltrados.length > 0 && (
                            <div className="menu-grid">
                                {cafesFiltrados.map((cafe) => (
                                    <MenuCard
                                        key={cafe.id}
                                        onClick={() => abrirCafe(cafe)}
                                        onAgregar={() => agregarAlCarrito(cafe)}
                                        title={cafe.titulo}
                                        image={cafe.imagen}
                                        tag="Café"
                                        description={cafe.descripcion}
                                        price={cafe.precio}
                                    />
                                ))}
                            </div>
                        )}
                    </section>
                )}

                {/* seccion de postres de la api */}
                {mostrar('postres') && (
                    <section id="postres" className="menu-section">
                        <h2 className="menu-section__title">Postres</h2>
                        <p className="menu-section__subtitle">Dulces para acompañar tu café o bebida.</p>

                        <Estado
                            loading={loadingPostres}
                            error={errorPostres}
                            vacio={!loadingPostres && !errorPostres && postresFiltrados.length === 0}
                            onReintentar={() => setIntentoPostres(intentoPostres + 1)}
                        />

                        {!loadingPostres && !errorPostres && postresFiltrados.length > 0 && (
                            <div className="menu-grid">
                                {postresFiltrados.map((postre) => (
                                    <MenuCard
                                        key={postre.id}
                                        onClick={() => abrirReceta(postre)}
                                        onAgregar={() => agregarAlCarrito(postre)}
                                        title={postre.titulo}
                                        image={postre.imagen}
                                        tag="Postre"
                                        price={postre.precio}
                                    />
                                ))}
                            </div>
                        )}
                    </section>
                )}

                {/* seccion de bebidas de la api */}
                {mostrar('bebidas') && (
                    <section id="bebidas" className="menu-section">
                        <h2 className="menu-section__title">Bebidas especiales</h2>
                        <p className="menu-section__subtitle">Smoothies, tés y batidos para acompañar.</p>

                        <Estado
                            loading={loadingBebidas}
                            error={errorBebidas}
                            vacio={!loadingBebidas && !errorBebidas && bebidasFiltradas.length === 0}
                            onReintentar={() => setIntentoBebidas(intentoBebidas + 1)}
                        />

                        {!loadingBebidas && !errorBebidas && bebidasFiltradas.length > 0 && (
                            <div className="menu-grid">
                                {bebidasFiltradas.map((bebida) => (
                                    <MenuCard
                                        key={bebida.id}
                                        onClick={() => abrirReceta(bebida)}
                                        onAgregar={() => agregarAlCarrito(bebida)}
                                        title={bebida.titulo}
                                        image={bebida.imagen}
                                        tag="Bebida"
                                        price={bebida.precio}
                                    />
                                ))}
                            </div>
                        )}
                    </section>
                )}

                {/* carrito de compras */}
                <section id="carrito" className="menu-section">
                    <Carrito
                        items={carrito}
                        total={total}
                        onCambiarCantidad={cambiarCantidad}
                        onQuitar={quitarDelCarrito}
                        onVaciar={vaciarCarrito}
                        onPedir={irAlPedido}
                    />
                </section>

                {/* formulario de pedido */}
                <section id="pedido" className="menu-section">
                    <FormularioPedido
                        valores={pedido}
                        errores={errores}
                        onCambiar={cambiarPedido}
                        onEnviar={enviarPedido}
                        confirmacion={confirmacion}
                    />
                </section>
            </main>

            {/* ventana con el detalle del producto */}
            <DetalleModal
                producto={productoSeleccionado}
                onCerrar={cerrarDetalle}
                onAgregar={(producto) => {
                    agregarAlCarrito(producto);
                    cerrarDetalle();
                }}
            />

            {/* mensaje al agregar un producto */}
            <Aviso texto={aviso?.texto} />

            {/* pie de pagina */}
            <Footer />
        </>
    );
}

export default App;