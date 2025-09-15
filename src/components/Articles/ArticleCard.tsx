// src/components/Articles/ArticleCard.tsx
import React from "react";
import { Article } from "../../types";
import "./ArticleCard.css";

interface ArticleCardProps {
  article: Article;
  showPurchaseButton?: boolean;
  onPurchase?: (id: number) => void;
  onViewArticle?: (id: number) => void;
}

const ArticleCard: React.FC<ArticleCardProps> = ({
  article,
  showPurchaseButton = true,
  onPurchase,
  onViewArticle,
}) => {
  const handleButtonClick = () => {
    if (article.isPurchased) {
      onViewArticle && onViewArticle(article.id);
    } else {
      onPurchase && onPurchase(article.id);
    }
  };

  return (
    <div className="article-card">
      <div className="article-content">
        <h3 className="article-title">{article.title}</h3>
        <p className="article-summary">{article.summary}</p>
        
        <div className="article-meta">
          <span>By {article.authorName}</span>
          <span>{new Date(article.createdAt).toLocaleDateString()}</span>
        </div>
        
        <div className="article-price">${article.price}</div>
        
        <div className="button-container">
          {showPurchaseButton ? (
            article.isPurchased ? (
              <button 
                className="purchase-btn view-article"
                onClick={handleButtonClick}
              >
                <span className="btn-icon">📖</span>
                View Article
              </button>
            ) : (
              <button 
                className="purchase-btn default"
                onClick={handleButtonClick}
              >
                <span className="btn-icon">💳</span>
                Purchase
              </button>
            )
          ) : (
            <button className="purchase-btn" disabled>
              <span className="btn-icon">🔒</span>
              Login to purchase
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ArticleCard;
