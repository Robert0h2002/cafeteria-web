import { useState, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import SearchBar from './components/SearchBar';
import MenuCard from './components/MenuCard';
import Estado from './components/Estado';
import Footer from './components/Footer';
import { obtenerBebidas, obtenerPostres, obtenerDetalle } from './services/spoonacular';
import cafes from './data/cafes';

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
                setBebidas(datos);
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
                setPostres(datos);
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
    const [loadingDetalle, setLoadingDetalle] = useState(false);
    const [errorDetalle, setErrorDetalle] = useState(null);

    // abre el detalle de un cafe propio con sus datos
    const abrirCafe = (cafe) => {
        setErrorDetalle(null);
        setProductoSeleccionado({
            id: cafe.id,
            titulo: cafe.titulo,
            imagen: cafe.imagen,
            resumen: cafe.descripcion,
            precio: cafe.precio,
            ingredientes: []
        });
    };

    // abre el detalle de una receta y lo pide a la api
    const abrirReceta = async (receta) => {
        // muestra lo que ya se tiene mientras llega el resto
        setProductoSeleccionado({ ...receta, ingredientes: [] });
        try {
            setLoadingDetalle(true);
            setErrorDetalle(null);
            const detalle = await obtenerDetalle(receta.id);
            // solo si sigue abierta la misma receta
            setProductoSeleccionado((actual) => (actual && actual.id === detalle.id ? detalle : actual));
        } catch (err) {
            console.error(err);
            setErrorDetalle(err.message);
        } finally {
            setLoadingDetalle(false);
        }
    };

    // cierra la ventana del detalle
    const cerrarDetalle = () => {
        setProductoSeleccionado(null);
    };

    // lo que se muestra en pantalla
    return (
        <>
            {/* encabezado con modo oscuro */}
            <Header />

            <main>
                {/* portada */}
                <Hero />

                {/* barra de busqueda */}
                <SearchBar valor={busqueda} onCambiar={setBusqueda} />

                {/* casillas temporales hasta que este filtros del issue 16 */}
                <div className="menu-section" style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center', paddingTop: 0, paddingBottom: 0 }}>
                    <label><input type="checkbox" checked={mostrar('cafes')} onChange={() => cambiarCategoria('cafes')} /> Cafés</label>
                    <label><input type="checkbox" checked={mostrar('postres')} onChange={() => cambiarCategoria('postres')} /> Postres</label>
                    <label><input type="checkbox" checked={mostrar('bebidas')} onChange={() => cambiarCategoria('bebidas')} /> Bebidas</label>
                    <button onClick={() => setCategorias(TODAS)} disabled={categorias.length === TODAS.length}>Ver todo</button>
                </div>

                {/* aviso si no hay ninguna categoria elegida */}
                {categorias.length === 0 && (
                    <p className="menu-section" style={{ textAlign: 'center' }}>Elige al menos una categoría para ver el menú.</p>
                )}

                {/* seccion de cafes propios */}
                {mostrar('cafes') && (
                    <section id="menu" className="menu-section">
                        <h2 className="menu-section__title">Nuestros cafés</h2>
                        <p className="menu-section__subtitle">Preparados con café boliviano.</p>

                        {cafesFiltrados.length === 0 ? (
                            <p className="menu-section__empty">
                                No hay cafés que coincidan con "{busqueda}".
                            </p>
                        ) : (
                            <div className="menu-grid">
                                {cafesFiltrados.map((cafe) => (
                                    <MenuCard
                                        key={cafe.id}
                                        onClick={() => abrirCafe(cafe)}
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
                        <h2 className="menu-section__title">Postres con café</h2>
                        <p className="menu-section__subtitle">Dulces que llevan café entre sus ingredientes.</p>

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
                                        title={postre.titulo}
                                        image={postre.imagen}
                                        tag="Postre"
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
                                        title={bebida.titulo}
                                        image={bebida.imagen}
                                        tag="Bebida"
                                    />
                                ))}
                            </div>
                        )}
                    </section>
                )}
            </main>

            {/* detalle temporal hasta que este la ventana del issue 15 */}
            {productoSeleccionado && (
                <div
                    onClick={cerrarDetalle}
                    style={{ position: 'fixed', inset: 0, background: 'rgba(0, 0, 0, 0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', zIndex: 200 }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{ background: 'var(--color-card)', color: 'var(--color-text)', borderRadius: 'var(--radius)', padding: '24px', maxWidth: '520px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }}
                    >
                        <button onClick={cerrarDetalle} style={{ float: 'right' }}>✕</button>
                        <img src={productoSeleccionado.imagen} alt={productoSeleccionado.titulo} style={{ borderRadius: '8px', margin: '32px 0 16px' }} />
                        <h2>{productoSeleccionado.titulo}</h2>

                        {loadingDetalle && <p>Cargando el detalle...</p>}
                        {errorDetalle && <p>{errorDetalle}</p>}

                        {productoSeleccionado.resumen && <p>{productoSeleccionado.resumen}</p>}
                        {productoSeleccionado.precio && <p><strong>Bs {productoSeleccionado.precio}</strong></p>}
                        {productoSeleccionado.minutos && (
                            <p>Listo en {productoSeleccionado.minutos} minutos · {productoSeleccionado.porciones} porciones</p>
                        )}

                        {productoSeleccionado.ingredientes.length > 0 && (
                            <>
                                <h3 style={{ marginTop: '16px' }}>Ingredientes</h3>
                                <ul style={{ paddingLeft: '20px' }}>
                                    {productoSeleccionado.ingredientes.map((ingrediente, i) => (
                                        <li key={i}>{ingrediente}</li>
                                    ))}
                                </ul>
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* pie de pagina */}
            <Footer />
        </>
    );
}

export default App;