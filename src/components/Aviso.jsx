import '../css/components/aviso.css';

// mensaje que sale abajo al agregar un producto
function Aviso({ texto }) {
    // si no hay texto no se muestra nada
    if (!texto) return null;

    return (
        <p className="aviso" role="status">✓ {texto}</p>
    );
}

export default Aviso;
