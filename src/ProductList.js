import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [selectedColors, setSelectedColors] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const carouselRef = useRef(null);

  const API_URL = 'http://localhost:3000/products'; // Update this to your backend URL

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await fetch(API_URL);
      
      if (!response.ok) {
        throw new Error('Failed to fetch products');
      }
      
      const data = await response.json();
      setProducts(data);
      
      const initialColors = {};
      data.forEach((_, index) => {
        initialColors[index] = 'yellow';
      });
      setSelectedColors(initialColors);
      
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const colorOptions = [
    { key: 'yellow', name: 'Yellow Gold', hex: '#FECA9F' },
    { key: 'white', name: 'White Gold', hex: '#C9C9C9' },
    { key: 'rose', name: 'Rose Gold', hex: '#E1AAA9' }
  ];

  const getVisibleProducts = () => {
    if (typeof window === 'undefined') return 4;
    const width = window.innerWidth;
    if (width < 640) return 1;
    if (width < 1024) return 2;
    if (width < 1280) return 3;
    return 4;
  };

  const [visibleProducts, setVisibleProducts] = useState(getVisibleProducts());

  useEffect(() => {
    const handleResize = () => {
      setVisibleProducts(getVisibleProducts());
      setCurrentIndex(0);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const maxIndex = Math.max(0, products.length - visibleProducts);

  const handlePrev = () => {
    setCurrentIndex(Math.max(0, currentIndex - 1));
  };

  const handleNext = () => {
    setCurrentIndex(Math.min(maxIndex, currentIndex + 1));
  };

  const handleColorSelect = (productIndex, colorKey) => {
    setSelectedColors(prev => ({
      ...prev,
      [productIndex]: colorKey
    }));
  };

  const convertPopularityToRating = (popularityScore) => {
    return (popularityScore * 5).toFixed(1);
  };

  const handleMouseDown = (e) => {
    setIsDragging(true);
    setStartX(e.pageX - carouselRef.current.offsetLeft);
    setScrollLeft(currentIndex);
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    e.preventDefault();
    const x = e.pageX - carouselRef.current.offsetLeft;
    const walk = (startX - x) / 100;
    const newIndex = Math.round(scrollLeft + walk);
    if (newIndex >= 0 && newIndex <= maxIndex) {
      setCurrentIndex(newIndex);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e) => {
    setStartX(e.touches[0].pageX);
    setScrollLeft(currentIndex);
  };

  const handleTouchMove = (e) => {
    const x = e.touches[0].pageX;
    const walk = (startX - x) / 100;
    const newIndex = Math.round(scrollLeft + walk);
    if (newIndex >= 0 && newIndex <= maxIndex) {
      setCurrentIndex(newIndex);
    }
  };

  const StarRating = ({ popularityScore }) => {
    const rating = parseFloat(convertPopularityToRating(popularityScore));
    
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
        <div style={{ display: 'flex' }}>
          {[1, 2, 3, 4, 5].map((star) => {
            const fillPercentage = Math.max(0, Math.min(1, rating - star + 1)) * 100;
            return (
              <svg
                key={star}
                style={{ width: '14px', height: '14px' }}
                viewBox="0 0 20 20"
              >
                <defs>
                  <linearGradient id={`gradient-${star}`}>
                    <stop offset={`${fillPercentage}%`} stopColor="#FDB241" />
                    <stop offset={`${fillPercentage}%`} stopColor="#E5E7EB" />
                  </linearGradient>
                </defs>
                <path 
                  fill={`url(#gradient-${star})`}
                  d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" 
                />
              </svg>
            );
          })}
        </div>
        <span style={{ fontSize: '12px', color: '#4B5563', marginLeft: '4px', fontWeight: '500' }}>
          {rating}
        </span>
      </div>
    );
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: '#F9FAFB' }}>
        <div style={{ color: '#4B5563', fontSize: '18px' }}>Loading products...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: '#F9FAFB' }}>
        <div style={{ textAlign: 'center' }}>
          <p style={{ color: '#DC2626', marginBottom: '16px', fontSize: '18px' }}>Error: {error}</p>
          <button 
            onClick={fetchProducts}
            style={{ 
              padding: '12px 24px', 
              background: '#1F2937', 
              color: 'white', 
              borderRadius: '8px', 
              border: 'none',
              cursor: 'pointer',
              fontSize: '16px'
            }}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: '#F9FAFB' }}>
        <div style={{ color: '#4B5563', fontSize: '18px' }}>No products found</div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#F9FAFB', padding: '64px 16px' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '48px' }}>
          <h1 style={{ fontSize: '36px', fontWeight: '300', color: '#111827' }}>Product List</h1>
        </div>
        
        <div style={{ position: 'relative' }}>
          {currentIndex > 0 && (
            <button
              onClick={handlePrev}
              style={{
                position: 'absolute',
                left: 0,
                top: '50%',
                transform: 'translateY(-50%)',
                marginTop: '-80px',
                zIndex: 10,
                background: 'white',
                borderRadius: '50%',
                padding: '12px',
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              <ChevronLeft style={{ width: '24px', height: '24px', color: '#374151' }} />
            </button>
          )}
          
          {currentIndex < maxIndex && (
            <button
              onClick={handleNext}
              style={{
                position: 'absolute',
                right: 0,
                top: '50%',
                transform: 'translateY(-50%)',
                marginTop: '-80px',
                zIndex: 10,
                background: 'white',
                borderRadius: '50%',
                padding: '12px',
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              <ChevronRight style={{ width: '24px', height: '24px', color: '#374151' }} />
            </button>
          )}

          <div 
            ref={carouselRef}
            style={{
              overflow: 'hidden',
              padding: '0 48px',
              cursor: isDragging ? 'grabbing' : 'grab'
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
          >
            <div 
              style={{
                display: 'flex',
                gap: '24px',
                transition: 'transform 0.5s ease-out',
                transform: `translateX(-${currentIndex * (100 / visibleProducts + 1.5)}%)`,
                pointerEvents: isDragging ? 'none' : 'auto'
              }}
            >
              {products.map((product, index) => {
                const selectedColor = selectedColors[index] || 'yellow';
                const currentColorOption = colorOptions.find(c => c.key === selectedColor);
                
                return (
                  <div
                    key={index}
                    style={{
                      flexShrink: 0,
                      width: `calc(${100 / visibleProducts}% - ${24 * (visibleProducts - 1) / visibleProducts}px)`,
                      background: 'white',
                      borderRadius: '12px',
                      overflow: 'hidden',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                      transition: 'box-shadow 0.3s'
                    }}
                  >
                    <div style={{ 
                      background: '#F3F4F6', 
                      aspectRatio: '1/1', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center', 
                      padding: '32px' 
                    }}>
                      <img 
                        src={product.images[selectedColor]} 
                        alt={product.name}
                        style={{ 
                          width: '100%', 
                          height: '100%', 
                          objectFit: 'contain',
                          userSelect: 'none',
                          pointerEvents: 'none'
                        }}
                        draggable="false"
                      />
                    </div>

                    <div style={{ padding: '20px' }}>
                      <h3 style={{ fontSize: '16px', fontWeight: '500', color: '#111827', marginBottom: '8px' }}>
                        {product.name}
                      </h3>
                      <p style={{ fontSize: '16px', fontWeight: '600', color: '#111827', marginBottom: '16px' }}>
                        ${product.price ? product.price.toFixed(2) : '0.00'} USD
                      </p>

                      <div style={{ marginBottom: '16px' }}>
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '8px' }}>
                          {colorOptions.map((color) => (
                            <button
                              key={color.key}
                              onClick={() => handleColorSelect(index, color.key)}
                              style={{
                                width: '24px',
                                height: '24px',
                                borderRadius: '50%',
                                border: selectedColor === color.key 
                                  ? '2px solid #6B7280' 
                                  : '2px solid #D1D5DB',
                                background: color.hex,
                                cursor: 'pointer',
                                boxShadow: selectedColor === color.key 
                                  ? '0 0 0 2px #D1D5DB, 0 0 0 4px transparent' 
                                  : 'none',
                                transition: 'all 0.2s'
                              }}
                              title={color.name}
                            />
                          ))}
                        </div>

                        <p style={{ fontSize: '14px', color: '#4B5563' }}>
                          {currentColorOption?.name || 'Yellow Gold'}
                        </p>
                      </div>

                      <StarRating popularityScore={product.popularityScore} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {maxIndex > 0 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '40px' }}>
            {Array.from({ length: maxIndex + 1 }).map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                style={{
                  height: '8px',
                  width: idx === currentIndex ? '32px' : '8px',
                  borderRadius: '4px',
                  background: idx === currentIndex ? '#1F2937' : '#D1D5DB',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'all 0.3s'
                }}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductList;