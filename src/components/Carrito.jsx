import '../css/components/carrito.css';

// lista de productos elegidos con su total
function Carrito({
  items = [],
  total = 0,
  onCambiarCantidad,
  onQuitar,
  onVaciar,
  onPedir,
}) {
  return (
    <aside className="carrito" aria-label="Carrito de compras">
      <h2 className="carrito__titulo">Carrito</h2>

      {items.length === 0 ? (
        <p className="carrito__vacio">Tu carrito está vacío</p>
      ) : (
        <>
          <ul className="carrito__lista">
            {items.map((item) => (
              <li key={item.id} className="carrito__item">
                <div>
                  <p className="carrito__nombre">{item.titulo || item.title || item.nombre}</p>
                  <p className="carrito__precio">Bs {item.precio ?? item.price}</p>
                </div>

                <div className="carrito__controles">
                  <button
                    type="button"
                    className="carrito__btn"
                    onClick={() => onCambiarCantidad?.(item.id, -1)}
                    aria-label="Disminuir cantidad"
                  >
                    −
                  </button>
                  <span className="carrito__cantidad">{item.cantidad}</span>
                  <button
                    type="button"
                    className="carrito__btn"
                    onClick={() => onCambiarCantidad?.(item.id, 1)}
                    aria-label="Aumentar cantidad"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    className="carrito__quitar"
                    onClick={() => onQuitar?.(item.id)}
                  >
                    Quitar
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="carrito__total">
            <span>Total</span>
            <span>Bs {total}</span>
          </div>

          <div className="carrito__acciones">
            <button
              type="button"
              className="carrito__vaciar"
              onClick={onVaciar}
            >
              Vaciar
            </button>
            <button
              type="button"
              className="carrito__pedido"
              onClick={onPedir}
            >
              Hacer pedido
            </button>
          </div>
        </>
      )}
    </aside>
  );
}

export default Carrito;