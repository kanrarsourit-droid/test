import React, { useEffect } from 'react';

function DishModal({ dish, isOpen, onClose }) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isOpen]);

  if (!isOpen || !dish) return null;

  return (
    <div className="modal-overlay active" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose} aria-label="Close details dialog">&times;</button>
        
        <div className="modal-image-wrapper">
          <img className="modal-image" id="modalImg" src={dish.image} alt={dish.title} />
        </div>
        
        <div className="modal-body">
          <div className="modal-header-row">
            <h3 className="modal-title font-serif" id="modalTitle">{dish.title}</h3>
            <span className="modal-price" id="modalPrice">{dish.price}</span>
          </div>
          <p className="modal-desc" id="modalDesc">{dish.description}</p>
          
          {/* Nutritional Box Grid */}
          <div className="modal-nutrition">
            <div className="nutri-box">
              <span className="nutri-val" id="nutriCalories">{dish.calories}</span>
              <span className="nutri-label">Calories</span>
            </div>
            <div className="nutri-box">
              <span className="nutri-val" id="nutriCarbs">{dish.carbs}</span>
              <span className="nutri-label">Carbs</span>
            </div>
            <div className="nutri-box">
              <span className="nutri-val" id="nutriProteins">{dish.protein}</span>
              <span className="nutri-label">Protein</span>
            </div>
            <div className="nutri-box">
              <span className="nutri-val" id="nutriFats">{dish.fat}</span>
              <span className="nutri-label">Fat</span>
            </div>
          </div>
          
          <div className="modal-ingredients-full">
            <h4>Ingredients Deep-dive</h4>
            <p id="modalIngredientsList">{dish.ingredients}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DishModal;
