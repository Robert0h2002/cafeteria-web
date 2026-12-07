import '../css/components/formulario.css';

// formulario para hacer el pedido y recogerlo en el local
function FormularioPedido({
  valores = {},
  errores = {},
  onCambiar,
  onEnviar,
  confirmacion = null,
}) {
  const {
    nombre = '',
    telefono = '',
    horaRecojo = '',
    notas = '',
  } = valores;

  const manejarCambio = (e) => {
    const { name, value } = e.target;
    onCambiar?.(name, value);
  };

  const manejarSubmit = (e) => {
    e.preventDefault();
    onEnviar?.(valores);
  };

  return (
    <section className="formulario" aria-label="Formulario de pedido">
      <h2 className="formulario__titulo">Hacer pedido para recoger</h2>

      <form onSubmit={manejarSubmit} noValidate>
        <div className="formulario__campo">
          <label htmlFor="pedido-nombre" className="formulario__label">
            Nombre
          </label>
          <input
            id="pedido-nombre"
            name="nombre"
            type="text"
            value={nombre}
            onChange={manejarCambio}
            className={`formulario__input ${errores.nombre ? 'formulario__input--error' : ''}`}
            placeholder="Tu nombre completo"
          />
          {errores.nombre && (
            <span className="formulario__error">{errores.nombre}</span>
          )}
        </div>

        <div className="formulario__campo">
          <label htmlFor="pedido-telefono" className="formulario__label">
            Teléfono
          </label>
          <input
            id="pedido-telefono"
            name="telefono"
            type="tel"
            value={telefono}
            onChange={manejarCambio}
            className={`formulario__input ${errores.telefono ? 'formulario__input--error' : ''}`}
            placeholder="Ej. 70012345"
          />
          {errores.telefono && (
            <span className="formulario__error">{errores.telefono}</span>
          )}
        </div>

        <div className="formulario__campo">
          <label htmlFor="pedido-hora" className="formulario__label">
            Hora de recojo
          </label>
          <input
            id="pedido-hora"
            name="horaRecojo"
            type="time"
            value={horaRecojo}
            onChange={manejarCambio}
            className={`formulario__input ${errores.horaRecojo ? 'formulario__input--error' : ''}`}
          />
          {errores.horaRecojo && (
            <span className="formulario__error">{errores.horaRecojo}</span>
          )}
        </div>

        <div className="formulario__campo">
          <label htmlFor="pedido-notas" className="formulario__label">
            Notas
          </label>
          <textarea
            id="pedido-notas"
            name="notas"
            value={notas}
            onChange={manejarCambio}
            className={`formulario__textarea ${errores.notas ? 'formulario__input--error' : ''}`}
            placeholder="Sin azúcar, extra caliente, indicaciones..."
          />
          {errores.notas && (
            <span className="formulario__error">{errores.notas}</span>
          )}
        </div>

        {/* error si el carrito esta vacio */}
        {errores.carrito && (
          <p className="formulario__error">{errores.carrito}</p>
        )}

        <button type="submit" className="formulario__boton">
          Enviar pedido
        </button>
      </form>

      {confirmacion && (
        <div className="formulario__confirmacion" role="status">
          <p className="formulario__confirmacion-titulo">
            ¡Pedido confirmado!
          </p>
          <p>
            Cliente: <strong>{confirmacion.nombre}</strong> — Teléfono:{' '}
            <strong>{confirmacion.telefono}</strong> — Recojo:{' '}
            <strong>{confirmacion.horaRecojo}</strong>
          </p>
          {confirmacion.notas && (
            <p>Notas: {confirmacion.notas}</p>
          )}
          {Array.isArray(confirmacion.items) && confirmacion.items.length > 0 && (
            <ul className="formulario__resumen-lista">
              {confirmacion.items.map((item) => (
                <li key={item.id}>
                  {item.cantidad} × {item.titulo || item.title || item.nombre} — Bs{' '}
                  {(item.precio ?? item.price ?? 0) * item.cantidad}
                </li>
              ))}
            </ul>
          )}
          <p className="formulario__total">
            Total: Bs {confirmacion.total ?? 0}
          </p>
        </div>
      )}
    </section>
  );
}

export default FormularioPedido;