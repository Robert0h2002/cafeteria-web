import { useState, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import MenuCard from './components/MenuCard';
import DetalleModal from './components/DetalleModal';
import Estado from './components/Estado';
import Footer from './components/Footer';
import { obtenerBebidas, obtenerPostres } from './services/spoonacular';
import cafes from './data/cafes';

function App() {
    // Búsqueda (#11)
    const [busqueda, setBusqueda] = useState('');

    // Modal de detalle (#15)
    const [productoSeleccionado, setProductoSeleccionado] = useState(null);

    // Bebidas (API)
    const [bebidas, setBebidas] = useState([]);
    const [loadingBebidas, setLoadingBebidas] = useState(true);
    const [errorBebidas, setErrorBebidas] = useState(null);
    const [intentoBebidas, setIntentoBebidas] = useState(0);

    // Postres con café (API)
    const [postres, setPostres] = useState([]);
    const [loadingPostres, setLoadingPostres] = useState(true);
    const [errorPostres, setErrorPostres] = useState(null);
    const [intentoPostres, setIntentoPostres] = useState(0);

    // Carga las bebidas al iniciar y cada vez que se pulsa "Reintentar"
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

    // Carga los postres al iniciar y cada vez que se pulsa "Reintentar"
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

    // Abre el modal con el producto seleccionado
    const abrirDetalle = (item) => {
        setProductoSeleccionado({
            titulo: item.titulo,
            imagen: item.imagen,
            resumen: item.resumen || item.descripcion,
            minutos: item.minutos,
            porciones: item.porciones,
            ingredientes: item.ingredientes,
        });
    };

    // Lógica de filtrado (#11)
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

    return (
        <>
            <Header />

            <main>
                <Hero />

                {/* Cafés: datos propios (src/data/cafes.js) */}
                <section id="menu" className="menu-section">
                    <h2 className="menu-section__title">Nuestros cafés</h2>
                    <p className="menu-section__subtitle">Preparados con café boliviano.</p>

                    {cafesFiltrados.length === 0 ? (
                        <p className="menu-section__empty">
                            No hay cafés que coincidan con &ldquo;{busqueda}&rdquo;.
                        </p>
                    ) : (
                        <div className="menu-grid">
                            {cafesFiltrados.map((cafe) => (
                                <MenuCard
                                    key={cafe.id}
                                    title={cafe.titulo}
                                    image={cafe.imagen}
                                    tag="Café"
                                    description={cafe.descripcion}
                                    price={cafe.precio}
                                    onClick={() => abrirDetalle(cafe)}
                                />
                            ))}
                        </div>
                    )}
                </section>

                {/* Postres: API de Spoonacular */}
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
                                    title={postre.titulo}
                                    image={postre.imagen}
                                    tag="Postre"
                                    onClick={() => abrirDetalle(postre)}
                                />
                            ))}
                        </div>
                    )}
                </section>

                {/* Bebidas: API de Spoonacular */}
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
                                    title={bebida.titulo}
                                    image={bebida.imagen}
                                    tag="Bebida"
                                    onClick={() => abrirDetalle(bebida)}
                                />
                            ))}
                        </div>
                    )}
                </section>
            </main>

            <DetalleModal
                producto={productoSeleccionado}
                onCerrar={() => setProductoSeleccionado(null)}
            />

            <Footer />
        </>
    );
}

export default App;