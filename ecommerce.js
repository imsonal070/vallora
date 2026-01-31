import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBY73eUoCUn0_bDSDotZjAlkoKtPS9SLo8",
  authDomain: "valora-perfume.firebaseapp.com",
  projectId: "valora-perfume",
  storageBucket: "valora-perfume.firebasestorage.app",
  messagingSenderId: "464079014179",
  appId: "1:464079014179:web:114b7030de6cc37e936496",
  measurementId: "G-3Q4CXW4DCW"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

/**
 * Enhanced E-Commerce Functionality
 * Add this after main.js in your HTML
 * Keeps your existing HTML structure - just adds powerful features!
 */

(function ($) {
  'use strict';

  // ==========================================
  // 1. CART MANAGEMENT SYSTEM
  // ==========================================
  const CartManager = {
    cart: [],

    init: function() {
      this.loadCart();
      this.bindEvents();
      this.updateUI();
    },

    loadCart: function() {
      const stored = localStorage.getItem('perfume_cart');
      this.cart = stored ? JSON.parse(stored) : [];
    },

    saveCart: function() {
      localStorage.setItem('perfume_cart', JSON.stringify(this.cart));
    },

    extractProductData: function($product) {
      // Extract data from your existing HTML structure
      return {
        id: this.generateId($product.find('.product_name a').text()),
        name: $product.find('.product_name a').text().trim(),
        price: parseFloat($product.find('.current_price').text().replace('Rs. ', '').replace(',', '')),
        oldPrice: parseFloat($product.find('.old_price').text().replace('Rs. ', '').replace(',', '')) || null,
        image: $product.find('.primary_img img').attr('src'),
        quantity: 1
      };
    },

    generateId: function(name) {
      return name.toLowerCase().replace(/\s+/g, '-');
    },

    addItem: function(product) {
      const existing = this.cart.find(item => item.id === product.id);
      
      if (existing) {
        existing.quantity += product.quantity;
      } else {
        this.cart.push(product);
      }
      
      this.saveCart();
      this.updateUI();
      this.showNotification('Item added to cart!', 'success');
    },

    removeItem: function(productId) {
      this.cart = this.cart.filter(item => item.id !== productId);
      this.saveCart();
      this.updateUI();
      this.showNotification('Item removed from cart', 'info');
    },

    updateQuantity: function(productId, quantity) {
      const item = this.cart.find(item => item.id === productId);
      if (item) {
        item.quantity = parseInt(quantity);
        if (item.quantity <= 0) {
          this.removeItem(productId);
        } else {
          this.saveCart();
          this.updateUI();
        }
      }
    },

    getTotal: function() {
      return this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    },

    getItemCount: function() {
      return this.cart.reduce((sum, item) => sum + item.quantity, 0);
    },

    clearCart: function() {
      this.cart = [];
      this.saveCart();
      this.updateUI();
    },

    updateUI: function() {
      // Update all cart counters on page
      $('.mini_cart_wrapper .item_count').text(this.getItemCount());
      
      // Update mini cart display
      this.renderMiniCart();
    },

    renderMiniCart: function() {
      const $gallery = $('.cart_gallery');
      
      if (this.cart.length === 0) {
        $gallery.html('<p class="text-center p-3">Your cart is empty</p>');
        $('.mini_cart_footer').hide();
        return;
      }

      $gallery.empty();
      
      this.cart.forEach(item => {
        $gallery.append(`
          <div class="cart_item" data-id="${item.id}">
            <div class="cart_img">
              <a href="#"><img src="${item.image}" alt="${item.name}"></a>
            </div>
            <div class="cart_info">
              <a href="#">${item.name}</a>
              <p><span>Rs. ${item.price.toLocaleString()}</span> X ${item.quantity}</p>
            </div>
            <div class="cart_remove">
              <a href="#" class="remove-cart-item"><i class="fa fa-times"></i></a>
            </div>
          </div>
        `);
      });

      // Update total
      $('.mini_cart_footer').show();
      $('.mini_cart_footer .cart_total span').text('Rs. ' + this.getTotal().toLocaleString());
    },

    bindEvents: function() {
      const self = this;

      // Add to cart from product listing
      $(document).on('click', '.add_to_cart a', function(e) {
        e.preventDefault();
        const $product = $(this).closest('.single_product');
        const product = self.extractProductData($product);
        self.addItem(product);
      });

      // Remove from mini cart
      $(document).on('click', '.remove-cart-item', function(e) {
        e.preventDefault();
        const id = $(this).closest('.cart_item').data('id');
        self.removeItem(id);
      });

      // Add to cart from modal
      $(document).on('submit', '.modal_add_to_cart form', function(e) {
        e.preventDefault();
        const quantity = parseInt($(this).find('input[type="number"]').val()) || 1;
        const $product = $('.single_product.modal-product-data');
        
        if ($product.length) {
          const product = self.extractProductData($product);
          product.quantity = quantity;
          self.addItem(product);
          $('#modal_box').modal('hide');
        }
      });

      // Mini cart navigation on desktop (works on ALL pages, even without main.js)
      $(document).on('click', '.mini_cart_wrapper > a', function(e) {
        if ($(window).width() >= 991) {
          e.preventDefault();
          window.location.href = 'cart.html';
        }
        // On mobile, toggle (default behavior from main.js, but safe here)
      });

      // NEW: Fix for My Account dropdown (toggle on click, works on all pages)
      // Initially hide the dropdown
      $('.dropdown_links').hide();
      
      $(document).on('click', '.top_links > a', function(e) {
        e.preventDefault();
        $(this).next('.dropdown_links').slideToggle('fast');
        $(this).find('i').toggleClass('fa-angle-down fa-angle-up');
      });
    },

    showNotification: function(message, type) {
      const bgColor = type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#17a2b8';
      
      // Remove existing notifications
      $('.cart-notification').remove();
      
      const $notification = $(`
        <div class="cart-notification" style="
          position: fixed;
          top: 20px;
          right: 20px;
          background: ${bgColor};
          color: white;
          padding: 15px 25px;
          border-radius: 5px;
          box-shadow: 0 4px 6px rgba(0,0,0,0.1);
          z-index: 99999;
          animation: slideInRight 0.3s ease;
        ">
          <i class="fa fa-check-circle"></i> ${message}
        </div>
      `);

      $('body').append($notification);
      
      setTimeout(() => {
        $notification.fadeOut(300, function() {
          $(this).remove();
        });
      }, 3000);
    }
  };

  // ==========================================
  // 2. WISHLIST MANAGEMENT
  // ==========================================
  const WishlistManager = {
    wishlist: [],

    init: function() {
      this.loadWishlist();
      this.bindEvents();
      this.updateUI();
    },

    loadWishlist: function() {
      const stored = localStorage.getItem('perfume_wishlist');
      this.wishlist = stored ? JSON.parse(stored) : [];
    },

    saveWishlist: function() {
      localStorage.setItem('perfume_wishlist', JSON.stringify(this.wishlist));
    },

    toggle: function(product) {
      const index = this.wishlist.findIndex(item => item.id === product.id);
      
      if (index > -1) {
        this.wishlist.splice(index, 1);
        this.showNotification('Removed from wishlist', 'info');
        return false;
      } else {
        this.wishlist.push(product);
        this.showNotification('Added to wishlist!', 'success');
        return true;
      }
    },

    isInWishlist: function(productId) {
      return this.wishlist.some(item => item.id === productId);
    },

    updateUI: function() {
      $('.header_wishlist .item_count').text(this.wishlist.length);
      
      // Update heart icons
      $('.single_product').each((index, element) => {
        const $product = $(element);
        const productName = $product.find('.product_name a').text().trim();
        const id = CartManager.generateId(productName);
        const $icon = $product.find('.wishlist a i');
        
        if (this.isInWishlist(id)) {
          $icon.removeClass('fa-heart-o').addClass('fa-heart').css('color', '#e91e63');
        } else {
          $icon.removeClass('fa-heart').addClass('fa-heart-o').css('color', '');
        }
      });
    },

    bindEvents: function() {
      const self = this;

      $(document).on('click', '.wishlist a', function(e) {
        e.preventDefault();
        const $product = $(this).closest('.single_product');
        const product = CartManager.extractProductData($product);
        
        self.toggle(product);
        self.saveWishlist();
        self.updateUI();
      });

      // View wishlist page (works on ALL pages)
      $(document).on('click', '.header_wishlist a', function(e) {
        e.preventDefault();
        window.location.href = 'wishlist.html';
      });
    },

    showNotification: function(message, type) {
      CartManager.showNotification(message, type);
    }
  };

  // ==========================================
  // 3. PRODUCT COMPARISON
  // ==========================================
  const CompareManager = {
    items: [],
    maxItems: 4,

    init: function() {
      this.loadCompare();
      this.bindEvents();
    },

    loadCompare: function() {
      const stored = localStorage.getItem('perfume_compare');
      this.items = stored ? JSON.parse(stored) : [];
    },

    saveCompare: function() {
      localStorage.setItem('perfume_compare', JSON.stringify(this.items));
    },

    add: function(product) {
      if (this.items.length >= this.maxItems) {
        CartManager.showNotification(`You can compare maximum ${this.maxItems} products`, 'error');
        return false;
      }

      const exists = this.items.some(item => item.id === product.id);
      if (exists) {
        CartManager.showNotification('Product already in comparison', 'info');
        return false;
      }

      this.items.push(product);
      this.saveCompare();
      CartManager.showNotification('Added to comparison!', 'success');
      return true;
    },

    remove: function(productId) {
      this.items = this.items.filter(item => item.id !== productId);
      this.saveCompare();
    },

    bindEvents: function() {
      const self = this;

      $(document).on('click', '.compare a', function(e) {
        e.preventDefault();
        const $product = $(this).closest('.single_product');
        const product = CartManager.extractProductData($product);
        self.add(product);
      });
    }
  };

  // ==========================================
  // 4. PRODUCT SEARCH & FILTER
  // ==========================================
  const ProductFilter = {
    init: function() {
      this.bindEvents();
    },

    bindEvents: function() {
      const self = this;

      // Search functionality
      $('.search_widget form').on('submit', function(e) {
        e.preventDefault();
        const query = $(this).find('input').val();
        self.search(query);
      });

      // Real-time search
      $('.search_widget input').on('keyup', function() {
        const query = $(this).val();
        if (query.length >= 2) {
          self.search(query);
        } else if (query.length === 0) {
          self.showAll();
        }
      });
    },

    search: function(query) {
      const searchTerm = query.toLowerCase();
      let foundCount = 0;

      $('.single_product').each(function() {
        const $product = $(this);
        const name = $product.find('.product_name a').text().toLowerCase();
        
        if (name.includes(searchTerm)) {
          $product.show();
          foundCount++;
        } else {
          $product.hide();
        }
      });

      // Show search results message
      this.showSearchResults(query, foundCount);
    },

    showAll: function() {
      $('.single_product').show();
      $('.search-results-message').remove();
    },

    showSearchResults: function(query, count) {
      $('.search-results-message').remove();
      
      const message = count > 0 
        ? `Found ${count} product(s) for "${query}"` 
        : `No products found for "${query}"`;

      $('.product_area').prepend(`
        <div class="search-results-message alert alert-info">
          ${message}
          <button type="button" class="close clear-search" aria-label="Close">
            <span aria-hidden="true">&times;</span>
          </button>
        </div>
      `);

      $('.clear-search').on('click', function() {
        ProductFilter.showAll();
        $('.search_widget input').val('');
      });
    }
  };

  // ==========================================
  // 5. QUICK VIEW MODAL ENHANCEMENT
  // ==========================================
  const QuickView = {
    init: function() {
      this.bindEvents();
    },

    bindEvents: function() {
      $(document).on('click', '.quick_button a', function(e) {
        e.preventDefault();
        const $product = $(this).closest('.single_product');
        QuickView.loadProductData($product);
      });
    },

    loadProductData: function($product) {
      const product = CartManager.extractProductData($product);
      
      // Store product data for modal add to cart
      $product.addClass('modal-product-data');
      
      // Update modal content
      const $modal = $('#modal_box');
      
      // Update images
      $modal.find('.product-details-large img').attr('src', product.image);
      $modal.find('.product_navactive a img').attr('src', product.image);
      
      // Update product info
      $modal.find('.product_d_right h1').text(product.name);
      $modal.find('.product_d_right .price_box .current_price').text('Rs. ' + product.price.toLocaleString());
      
      if (product.oldPrice) {
        $modal.find('.product_d_right .price_box .old_price').text('Rs. ' + product.oldPrice.toLocaleString()).show();
      } else {
        $modal.find('.product_d_right .price_box .old_price').hide();
      }

      // Calculate discount
      if (product.oldPrice) {
        const discount = Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100);
        $modal.find('.product_d_right .price_box').append(
          `<span class="discount-badge" style="color: #28a745; font-weight: bold; margin-left: 10px;">${discount}% OFF</span>`
        );
      }
    }
  };

  // ==========================================
  // 6. PRODUCT RATING INTERACTION
  // ==========================================
  const RatingSystem = {
    init: function() {
      this.makeRatingsInteractive();
    },

    makeRatingsInteractive: function() {
      $('.product_rating ul li').on('mouseenter', function() {
        $(this).prevAll().addBack().find('i').css('color', '#ffd700');
      });

      $('.product_rating ul').on('mouseleave', function() {
        $(this).find('i').css('color', '');
      });

      $('.product_rating ul li').on('click', function() {
        const rating = $(this).index() + 1;
        const productName = $(this).closest('.single_product').find('.product_name a').text();
        CartManager.showNotification(`You rated "${productName}" ${rating} stars!`, 'success');
      });
    }
  };

  // ==========================================
  // 7. STOCK STATUS INDICATOR
  // ==========================================
  const StockManager = {
    init: function() {
      this.addStockIndicators();
    },

    addStockIndicators: function() {
      $('.single_product').each(function(index) {
        const $product = $(this);
        // Random stock status for demo (you can replace with real data)
        const inStock = Math.random() > 0.1; // 90% in stock
        const lowStock = !inStock ? false : Math.random() > 0.7; // 30% low stock

        let stockHtml = '';
        if (!inStock) {
          stockHtml = '<span class="stock-status out-of-stock" style="color: #dc3545; font-weight: bold;">Out of Stock</span>';
          $product.find('.add_to_cart a').css('opacity', '0.5').addClass('disabled');
        } else if (lowStock) {
          stockHtml = '<span class="stock-status low-stock" style="color: #ff9800; font-weight: bold;">Only few left!</span>';
        } else {
          stockHtml = '<span class="stock-status in-stock" style="color: #28a745; font-weight: bold;">In Stock</span>';
        }

        $product.find('.product_content').append(`<div class="stock-info mt-2">${stockHtml}</div>`);
      });

      // Disable add to cart for out of stock
      $(document).on('click', '.add_to_cart a.disabled', function(e) {
        e.preventDefault();
        e.stopPropagation();
        CartManager.showNotification('This product is currently out of stock', 'error');
      });
    }
  };

  // ==========================================
  // 8. RECENTLY VIEWED PRODUCTS
  // ==========================================
  const RecentlyViewed = {
    maxItems: 8,

    init: function() {
      this.bindEvents();
    },

    bindEvents: function() {
      $('.single_product').on('click', 'a', function() {
        const $product = $(this).closest('.single_product');
        RecentlyViewed.addProduct($product);
      });
    },

    addProduct: function($product) {
      const product = CartManager.extractProductData($product);
      let recent = JSON.parse(localStorage.getItem('perfume_recent') || '[]');
      
      // Remove if already exists
      recent = recent.filter(item => item.id !== product.id);
      
      // Add to beginning
      recent.unshift(product);
      
      // Keep only max items
      recent = recent.slice(0, this.maxItems);
      
      localStorage.setItem('perfume_recent', JSON.stringify(recent));
    }
  };

  // ==========================================
  // 9. PRICE FORMATTER
  // ==========================================
  const PriceFormatter = {
    init: function() {
      this.formatAllPrices();
    },

    formatAllPrices: function() {
      $('.current_price, .old_price').each(function() {
        const $el = $(this);
        const price = $el.text().replace(/[^\d.]/g, '');
        if (price) {
          const formatted = parseFloat(price).toLocaleString('en-IN');
          $el.html($el.text().replace(price, formatted));
        }
      });
    }
  };

  // ==========================================
  // 10. NEWSLETTER SUBSCRIPTION
  // ==========================================
  const Newsletter = {
    init: function() {
      this.bindEvents();
    },

    bindEvents: function() {
      $('.newsletter_form form').on('submit', function(e) {
        e.preventDefault();
        const email = $(this).find('input[type="email"]').val();
        
        if (Newsletter.validateEmail(email)) {
          // Store subscription
          localStorage.setItem('newsletter_subscribed', email);
          CartManager.showNotification('Thank you for subscribing!', 'success');
          $(this).find('input').val('');
        } else {
          CartManager.showNotification('Please enter a valid email address', 'error');
        }
      });
    },

    validateEmail: function(email) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }
  };

  // ==========================================
  // 11. SMOOTH SCROLL TO TOP
  // ==========================================
  const ScrollToTop = {
    init: function() {
      this.createButton();
      this.bindEvents();
    },

    createButton: function() {
      $('body').append(`
        <button id="scrollToTop" style="
          display: none;
          position: fixed;
          bottom: 30px;
          right: 30px;
          z-index: 9999;
          background: #e91e63;
          color: white;
          border: none;
          border-radius: 50%;
          width: 50px;
          height: 50px;
          font-size: 20px;
          cursor: pointer;
          box-shadow: 0 4px 6px rgba(0,0,0,0.2);
          transition: all 0.3s;
        ">
          <i class="fa fa-arrow-up"></i>
        </button>
      `);

      $('#scrollToTop').hover(
        function() { $(this).css('background', '#c2185b'); },
        function() { $(this).css('background', '#e91e63'); }
      );
    },

    bindEvents: function() {
      $(window).scroll(function() {
        if ($(this).scrollTop() > 300) {
          $('#scrollToTop').fadeIn();
        } else {
          $('#scrollToTop').fadeOut();
        }
      });

      $('#scrollToTop').click(function() {
        $('html, body').animate({scrollTop: 0}, 600);
        return false;
      });
    }
  };

  // ==========================================
  // INITIALIZE ALL MODULES
  // ==========================================
  $(document).ready(function() {
    CartManager.init();
    WishlistManager.init();
    CompareManager.init();
    ProductFilter.init();
    QuickView.init();
    RatingSystem.init();
    StockManager.init();
    RecentlyViewed.init();
    PriceFormatter.init();
    Newsletter.init();
    ScrollToTop.init();

    // Add animation styles
    $('<style>')
      .text(`
        @keyframes slideInRight {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        
        .single_product {
          transition: transform 0.3s ease;
        }
        
        .single_product:hover {
          transform: translateY(-5px);
        }
        
        .wishlist a i.fa-heart {
          animation: heartBeat 0.3s ease;
        }
        
        @keyframes heartBeat {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.3); }
        }
      `)
      .appendTo('head');

    console.log('🛒 Enhanced E-Commerce System Initialized!');
    console.log('📦 Features Active: Cart, Wishlist, Compare, Search, Quick View, Stock Management');
  });

})(jQuery);