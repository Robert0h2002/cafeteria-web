import '../css/components/filtros.css';

const OPCIONES_CATEGORIAS = [
  { valor: 'cafes', etiqueta: 'Cafés' },
  { valor: 'postres', etiqueta: 'Postres' },
  { valor: 'bebidas', etiqueta: 'Bebidas' },
];

function Filtros({ categorias = [], onCambiar, onVerTodo }) {
  return (
    <div className="filtros" role="group" aria-label="Filtrar categorías del menú">
      {OPCIONES_CATEGORIAS.map((opcion) => {
        const estaActiva = categorias.includes(opcion.valor);

        return (
          <button
            key={opcion.valor}
            type="button"
            className={`filtros__opcion ${estaActiva ? 'filtros__opcion--activa' : ''}`}
            aria-pressed={estaActiva}
            onClick={() => onCambiar(opcion.valor)}
          >
            {opcion.etiqueta}
          </button>
        );
      })}

      <button
        type="button"
        className="filtros__ver-todo"
        onClick={onVerTodo}
      >
        Ver todo
      </button>
    </div>
  );
}

export default Filtros;