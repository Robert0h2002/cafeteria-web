import '../css/components/menu-card.css';

// tarjeta de un producto del menu
function MenuCard({ title, image, price, tag, description, onClick, onAgregar }) {
  const handleAgregar = (e) => {
    e.stopPropagation();
    onAgregar?.();
  };

  return (
    <article className="menu-card" onClick={onClick}>
      <img src={image} alt={title} className="menu-card__image" loading="lazy" />
      <div className="menu-card__body">
        {tag && <span className="menu-card__tag">{tag}</span>}
        <h3 className="menu-card__title">{title}</h3>
        {description && (
          <p className="menu-card__description">{description}</p>
        )}
        {price !== undefined && (
          <p className="menu-card__price">Bs {price}</p>
        )}
        <button
          type="button"
          className="menu-card__agregar"
          onClick={handleAgregar}
        >
          Agregar al carrito
        </button>
      </div>
    </article>
  );
}

export default MenuCard;
