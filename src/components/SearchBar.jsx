import '../css/components/search-bar.css';

// barra de busqueda con boton limpiar
function SearchBar({ valor, onCambiar }) {
  // avisa a app el texto nuevo
  const manejarCambio = (e) => {
    onCambiar(e.target.value);
  };

  // deja el buscador vacio
  const manejarLimpiar = () => {
    onCambiar('');
  };

  return (
    <div className="search-bar">
      <label htmlFor="buscador-menu" className="search-bar__label">
        Buscar en el menú
      </label>

      <div className="search-bar__controls">
        <input
          id="buscador-menu"
          type="search"
          className="search-bar__input"
          value={valor}
          onChange={manejarCambio}
          placeholder="Buscar producto..."
        />

        <button
          type="button"
          className="search-bar__boton"
          onClick={manejarLimpiar}
          disabled={!valor}
        >
          Limpiar
        </button>
      </div>
    </div>
  );
}

export default SearchBar;