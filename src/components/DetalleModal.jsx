import '../css/components/detalle-modal.css';

// ventana con el detalle de un producto
function DetalleModal({ producto, onCerrar }) {
  // si no hay producto elegido no se muestra nada
  if (!producto) return null;

  const {
    titulo,
    imagen,
    resumen,
    minutos,
    porciones,
    ingredientes,
    precio,
  } = producto;

  return (
    <div className="modal" onClick={onCerrar} role="dialog" aria-modal="true">
      <div className="modal__contenido" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal__cerrar"
          onClick={onCerrar}
          aria-label="Cerrar ventana de detalle"
        >
          ✕
        </button>

        {imagen && (
          <img src={imagen} alt={titulo} className="modal__imagen" />
        )}

        <h2 className="modal__titulo">{titulo}</h2>

        {precio && (
          <p className="modal__precio">Bs {precio}</p>
        )}

        {(minutos || porciones) && (
          <div className="modal__meta">
            {minutos && <span>⏱️ {minutos} min</span>}
            {porciones && <span>🍽️ {porciones} porciones</span>}
          </div>
        )}

        {resumen && (
          <p className="modal__resumen">{resumen}</p>
        )}

        {Array.isArray(ingredientes) && ingredientes.length > 0 && (
          <div>
            <h3 className="modal__subtitulo">Ingredientes</h3>
            <ul className="modal__ingredientes">
              {ingredientes.map((ingrediente, index) => (
                <li key={index}>{ingrediente}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export default DetalleModal;