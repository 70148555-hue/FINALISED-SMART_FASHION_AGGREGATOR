
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

interface Product {
  id: number;
  name: string;
  brand: string;
  category: string;
  price: number;
  oldPrice: number;
  discount: number;
  image: string;
  tag: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {

  // FILTER SETTINGS
  searchText = '';
  selectedCategory = 'All';
  selectedBrand = 'All';
  maxPrice = 15000;
  sortBy = 'featured';
get maxHistoryPrice(): number {
  return Math.max(
    ...this.priceHistory.map(item => item.price),
    1
  );
}
  // SEARCH SUGGESTIONS
  showSearchSuggestions = false;

  // WISHLIST
  wishlist: number[] = [];
  showWishlist = false;

  // PRODUCT DETAILS
  selectedProduct: Product | null = null;

  constructor() {
    this.loadWishlist();
  }

  // LOAD WISHLIST FROM BROWSER STORAGE
  loadWishlist(): void {
    try {
      if (typeof window === 'undefined') {
        return;
      }

      const savedWishlist = localStorage.getItem('stylehub-wishlist');

      if (savedWishlist) {
        const parsed: unknown = JSON.parse(savedWishlist);

        if (Array.isArray(parsed)) {
          const uniqueIds = [...new Set(parsed)];

this.wishlist = uniqueIds.filter((id): id is number =>
  typeof id === 'number' &&
  Number.isInteger(id) &&
  this.products.some(product => product.id === id)
);
        }
      }
    } catch {
      this.wishlist = [];
    }
  }

  // SAVE WISHLIST
  saveWishlist(): void {
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem(
          'stylehub-wishlist',
          JSON.stringify(this.wishlist)
        );
      }
    } catch {
      console.warn('Wishlist could not be saved.');
    }
  }

  // WISHLIST PRODUCTS
  get wishlistProducts(): Product[] {
    return this.products.filter(product =>
      this.wishlist.includes(product.id)
    );
  }

  // WISHLIST COUNT
  get wishlistCount(): number {
    return this.wishlist.length;
  }

  // OPEN/CLOSE WISHLIST
  
toggleWishlistView(): void {
  this.showWishlist = !this.showWishlist;
  this.showSearchSuggestions = false;
  this.selectedProduct = null;

  this.scrollToSection('products');
}


  // ADD/REMOVE PRODUCT FROM WISHLIST
  toggleWishlist(productId: number): void {
    if (this.isWishlisted(productId)) {
      this.wishlist = this.wishlist.filter(id => id !== productId);
    } else {
      this.wishlist = [...this.wishlist, productId];
    }

    this.saveWishlist();
  }

  // CHECK WISHLIST STATUS
  isWishlisted(productId: number): boolean {
    return this.wishlist.includes(productId);
  }

  // SCROLL HELPER
  scrollToSection(sectionId: string): void {
    setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }, 100);
  }

  // CATEGORIES
  categories = [
    {
      name: 'Women',
      image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600'
    },
    {
      name: 'Men',
      image: 'https://images.unsplash.com/photo-1516257984-b1b4d707412e?w=600'
    },
    {
      name: 'Footwear',
      image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600'
    },
    {
      name: 'Accessories',
      image: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=600'
    }
  ];

  // PRODUCTS
  products: Product[] = [
    {
      id: 1,
      name: 'Elegant Summer Dress',
      brand: 'Zara',
      category: 'Women',
      price: 4500,
      oldPrice: 6000,
      discount: 25,
      image: 'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=700',
      tag: 'BEST SELLER'
    },
    {
      id: 2,
      name: 'Classic Beige Blazer',
      brand: 'Mango',
      category: 'Women',
      price: 7200,
      oldPrice: 9000,
      discount: 20,
      image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=700',
      tag: 'TRENDING'
    },
    {
      id: 3,
      name: 'Minimal White Sneakers',
      brand: 'Nike',
      category: 'Footwear',
      price: 8500,
      oldPrice: 10000,
      discount: 15,
      image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700',
      tag: 'POPULAR'
    },
    {
      id: 4,
      name: 'Everyday Shoulder Bag',
      brand: 'Charles & Keith',
      category: 'Accessories',
      price: 5900,
      oldPrice: 7500,
      discount: 21,
      image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=700',
      tag: 'NEW ARRIVAL'
    },
    {
      id: 5,
      name: 'Casual Denim Jacket',
      brand: 'Levis',
      category: 'Men',
      price: 6500,
      oldPrice: 8000,
      discount: 19,
      image: 'https://images.unsplash.com/photo-1516257984-b1b4d707412e?w=700',
      tag: 'TRENDING'
    },
    {
      id: 6,
      name: 'Leather Fashion Bag',
      brand: 'Mango',
      category: 'Accessories',
      price: 9500,
      oldPrice: 12000,
      discount: 21,
      image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=700',
      tag: 'POPULAR'
    },
    {
      id: 7,
      name: 'Classic Casual Shoes',
      brand: 'Nike',
      category: 'Footwear',
      price: 11000,
      oldPrice: 13000,
      discount: 15,
      image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700',
      tag: 'BEST SELLER'
    },
    {
      id: 8,
      name: 'Elegant Fashion Outfit',
      brand: 'Zara',
      category: 'Women',
      price: 12500,
      oldPrice: 15000,
      discount: 17,
      image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=700',
      tag: 'NEW ARRIVAL'
    }
  ];

  // FILTER AND SORT PRODUCTS
  get filteredProducts(): Product[] {
    let result = this.products.filter(product => {

      const query = this.searchText.toLowerCase().trim();

      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.brand.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);

      const matchesCategory =
        this.selectedCategory === 'All' ||
        product.category === this.selectedCategory;

      const matchesBrand =
        this.selectedBrand === 'All' ||
        product.brand === this.selectedBrand;

      const matchesPrice = product.price <= this.maxPrice;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesBrand &&
        matchesPrice
      );
    });

    if (this.sortBy === 'low') {
      result.sort((a, b) => a.price - b.price);
    }

    if (this.sortBy === 'high') {
      result.sort((a, b) => b.price - a.price);
    }

    if (this.sortBy === 'discount') {
      result.sort((a, b) => b.discount - a.discount);
    }

    return result;
  }


navigateToSection(sectionId: string): void {
  this.showWishlist = false;
  this.showSearchSuggestions = false;
  this.selectedProduct = null;

  setTimeout(() => {
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }, 50);
}


  // SELECT CATEGORY
  selectCategory(category: string): void {
    this.showWishlist = false;
    this.selectedProduct = null;
    this.selectedCategory = category;
    this.showSearchSuggestions = false;

    this.scrollToSection('products');
  }

  // CLEAR FILTERS
  clearFilters(): void {
    this.searchText = '';
    this.selectedCategory = 'All';
    this.selectedBrand = 'All';
    this.maxPrice = 15000;
    this.sortBy = 'featured';
    this.showSearchSuggestions = false;
  }

  // CLEAR SEARCH
  clearSearch(): void {
    this.searchText = '';
    this.showSearchSuggestions = false;
  }

  // SEARCH SUGGESTIONS
  get searchSuggestions(): Product[] {
    const search = this.searchText.trim().toLowerCase();

    if (!search) {
      return [];
    }

    return this.products
      .filter(product =>
        product.name.toLowerCase().includes(search) ||
        product.brand.toLowerCase().includes(search) ||
        product.category.toLowerCase().includes(search)
      )
      .slice(0, 5);
  }

  // SEARCH PRODUCTS
  searchProducts(): void {
    this.showSearchSuggestions = false;
    this.showWishlist = false;
    this.selectedProduct = null;
    this.selectedCategory = 'All';

    this.scrollToSection('products');
  }

  // SELECT SEARCH SUGGESTION
  selectSearchSuggestion(product: Product): void {
    this.searchText = product.name;
    this.showSearchSuggestions = false;
    this.showWishlist = false;
    this.selectedCategory = 'All';
    this.selectedProduct = null;

    this.scrollToSection('products');
  }

  // SELLER OFFERS
  sellerOffers = [
    {
      seller: 'Daraz',
      price: 0,
      rating: 4.5,
      delivery: '3–5 days',
      stock: 'In Stock'
    },
    {
      seller: 'PriceOye',
      price: 0,
      rating: 4.7,
      delivery: '2–4 days',
      stock: 'In Stock'
    },
    {
      seller: 'Official Store',
      price: 0,
      rating: 4.8,
      delivery: '3–6 days',
      stock: 'In Stock'
    }
  ];

  // PRICE HISTORY
  priceHistory = [
    { month: 'Jul', price: 0 },
    { month: 'Aug', price: 0 },
    { month: 'Sep', price: 0 },
    { month: 'Oct', price: 0 },
    { month: 'Nov', price: 0 },
    { month: 'Dec', price: 0 }
  ];

  // OPEN PRODUCT DETAILS
  viewProduct(product: Product): void {
    this.selectedProduct = product;
    this.showWishlist = false;
    this.showSearchSuggestions = false;

    // SELLER PRICES
    this.sellerOffers = [
      {
        seller: 'Daraz',
        price: Math.round(product.price * 1.05),
        rating: 4.5,
        delivery: '3–5 days',
        stock: 'In Stock'
      },
      {
        seller: 'PriceOye',
        price: Math.round(product.price * 0.97),
        rating: 4.7,
        delivery: '2–4 days',
        stock: 'In Stock'
      },
      {
        seller: 'Official Store',
        price: product.price,
        rating: 4.8,
        delivery: '3–6 days',
        stock: 'In Stock'
      }
    ];

    // PRICE HISTORY
    this.priceHistory = [
      { month: 'Jul', price: Math.round(product.price * 1.15) },
      { month: 'Aug', price: Math.round(product.price * 1.10) },
      { month: 'Sep', price: Math.round(product.price * 1.12) },
      { month: 'Oct', price: Math.round(product.price * 1.05) },
      { month: 'Nov', price: Math.round(product.price * 1.02) },
      { month: 'Dec', price: product.price }
    ];

    this.scrollToSection('product-details');
  }

  // CLOSE PRODUCT DETAILS
  closeProductDetails(): void {
    this.selectedProduct = null;
    this.scrollToSection('products');
  }
}
