import React from 'react';

function DishCard({ dish, onOpenDetails, onAddToCart }) {
  // Generate visual helper badges based on dish properties
  const getBadges = () => {
    const badges = [];
    const cat = dish.category.toLowerCase();
    const title = dish.title.toLowerCase();

    if (dish.id === 'antipasti-1') {
      badges.push('Vegan', "Chef's Pick");
    } else if (dish.id === 'antipasti-2' || dish.id === 'dolci-2') {
      badges.push('Gluten Free');
    } else if (dish.id === 'secondi-1') {
      badges.push('Vegetarian', 'Signature');
    } else if (dish.id === 'secondi-2') {
      badges.push('Prime Cut');
    } else if (dish.id === 'dolci-1') {
      badges.push('Vegetarian', 'Classic');
    }
    return badges;
  };

  return (
    <div className="menu-card" data-category={dish.category}>
      <div className="menu-card-img-wrapper">
        <img className="menu-card-img" src={dish.image} alt={dish.title} />
        <div className="menu-card-overlay"></div>
        <div className="menu-card-badges">
          {getBadges().map((badge, idx) => (
            <span key={idx} className="badge">{badge}</span>
          ))}
        </div>
      </div>
      <div className="menu-card-body">
        <div className="menu-card-header">
          <h3 className="menu-card-title">{dish.title}</h3>
          <span className="menu-card-price">{dish.price}</span>
        </div>
        <p className="menu-card-desc">{dish.description}</p>
        <div className="menu-card-ingredients">
          <span className="ingredients-title">Key Ingredients</span>
          <span className="ingredients-list">{dish.ingredients.split(', ').slice(0, 5).join(', ')}</span>
        </div>
        <div className="menu-card-action" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '15px' }}>
          <span className="btn-details" onClick={() => onOpenDetails(dish)} style={{ fontSize: '0.75rem', cursor: 'pointer' }}>
            Details <i className="fas fa-arrow-right"></i>
          </span>
          <button 
            className="btn-luxe btn-primary add-to-cart-btn" 
            onClick={() => onAddToCart(dish)} 
            style={{ fontSize: '0.7rem', padding: '6px 12px', letterSpacing: '1px' }}
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}

export default DishCard;
