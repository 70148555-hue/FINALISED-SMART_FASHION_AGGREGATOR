
import { AuthService } from '../../services/auth.service';
import { LoginComponent } from '../login/login';
import { RegisterComponent } from '../register/register';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

import {
  ProductService,
  Product as ApiProduct,
  Category as ApiCategory,
  ProductPrice
} from '../../services/product';

// FRONTEND PRODUCT MODEL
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
  description: string;
}

// CATEGORY MODEL
interface Category {
  id: number;
  name: string;
  image: string;
}

// SELLER OFFER MODEL
interface SellerOffer {
  seller: string;
  price: number;
  rating: number;
  delivery: string;
  stock: string;
  website?: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RegisterComponent,
    LoginComponent
  ],
  templateUrl: './home.html',
  styleUrl: './home.css'
})

export class HomeComponent implements OnInit {

  constructor(
  private productService: ProductService,
  private cdr: ChangeDetectorRef,
  public authService: AuthService
) {}
showRegister = false;
  // LOADING AND ERROR SETTINGS
  isLoading = true;
  apiError = '';

  // FILTER SETTINGS
  searchText = '';
  selectedCategory = 'All';
  selectedBrand = 'All';
  maxPrice = 100000;
  sortBy = 'featured';
showLogin = false;
isLoggedIn = false;

openLogin(): void {
  this.showLogin = true;
  this.showRegister = false;
}

closeLogin(): void {
  this.showLogin = false;
}



handleLoginSuccess(): void {
  this.isLoggedIn = true;
  this.showLogin = false;

  this.cdr.markForCheck();
}

logout(): void {
  this.authService.logout();
  this.isLoggedIn = false;

  this.cdr.markForCheck();
}
  // SEARCH SUGGESTIONS
  showSearchSuggestions = false;

  // WISHLIST
  wishlist: number[] = [];
  showWishlist = false;

  // PRODUCT DETAILS
  selectedProduct: Product | null = null;

  // DATABASE PRODUCTS
  products: Product[] = [];

  // DATABASE CATEGORIES
  categories: Category[] = [];

  // DATABASE SELLER PRICES
  productPrices: ProductPrice[] = [];

  // SELLER OFFERS
  sellerOffers: SellerOffer[] = [];
get lowestAvailablePrice(): number | null {
  const availableOffers = this.sellerOffers.filter(
    offer => offer.stock === 'In stock'
  );

  return availableOffers.length
    ? Math.min(...availableOffers.map(offer => offer.price))
    : null;
}
  // PRICE HISTORY
  priceHistory: { month: string; price: number }[] = [];

  // CATEGORY IMAGES
  private categoryImages: { [key: string]: string } = {
    Men: '/images/tshirt.jpg',
    Women: '/images/handbag.jpg',
    Shoes: '/images/shoes.jpg',
    Accessories: '/images/watch.jpg',
    Clothing: '/images/tshirt.jpg',
  };

  getLocalProductImage(id: number): string {
  const images: { [key: number]: string } = {
    1: '/images/tshirt.jpg',
    2: '/images/handbag.jpg',
    3: '/images/shoes.jpg',
    4: '/images/watch.jpg'
  };

  return images[id] || 'https://placehold.co/600x600?text=Product';
}
openRegister(): void {
  this.showRegister = true;
}

closeRegister(): void {
  this.showRegister = false;
}
  // INITIALIZE APPLICATION
  ngOnInit(): void {
  this.isLoggedIn = this.authService.isLoggedIn();

  this.loadProducts();
  this.loadCategories();
  this.loadProductPrices();
}

  // MAXIMUM PRICE IN HISTORY
  get maxHistoryPrice(): number {
    return Math.max(
      ...this.priceHistory.map(item => item.price),
      1
    );
  }

  // LOAD PRODUCTS FROM DATABASE
  loadProducts(): void {

    this.isLoading = true;
    this.apiError = '';

    this.productService.getProducts().subscribe({

      next: (data: ApiProduct[]) => {
        console.log('PRODUCT DATA:', data);
        console.log('PRODUCT COUNT:', data.length);

        this.products = data.map((item: ApiProduct) => ({

          id: item.id,
          name: item.name,
          brand: item.brand,
          category: item.category?.name || 'Other',
          price: Number(item.price),

          // Database does not currently provide old prices.
          oldPrice: Number(item.price),
          discount: 0,

          image: item.imageUrl || this.getLocalProductImage(item.id), 
          tag: 'DATABASE',
          description: item.description

        }));

        this.isLoading = false;

        // LOAD SAVED WISHLIST AFTER PRODUCTS ARRIVE
        this.loadWishlist();

        // TELL ANGULAR TO RE-RENDER
        this.cdr.markForCheck();

      },

      error: (error: unknown) => {

        console.error('Products API Error:', error);

        this.apiError = 'Unable to load products. Please check your backend connection.';

        this.isLoading = false;

        this.cdr.markForCheck();

      }

    });

  }

  // LOAD CATEGORIES FROM DATABASE
  loadCategories(): void {

    this.productService.getCategories().subscribe({

      next: (data: ApiCategory[]) => {
        console.log('CATEGORY DATA:', data);
        console.log('CATEGORY COUNT:', data.length);

        this.categories = data.map((item: ApiCategory) => ({

          id: item.id,
          name: item.name,
          
          image: this.categoryImages [item.name] ||
            'https://placehold.co/600x600?text=Category'

        }));

        // TELL ANGULAR TO RE-RENDER
        this.cdr.markForCheck();

      },

      error: (error: unknown) => {

        console.error('Categories API Error:', error);

        this.cdr.markForCheck();

      }

    });

  }

  // LOAD SELLER PRICES FROM DATABASE
  loadProductPrices(): void {

    this.productService.getProductPrices().subscribe({

      next: (data: ProductPrice[]) => {

        this.productPrices = data;

        // Refresh currently selected product details if necessary
        if (this.selectedProduct) {
          this.updateProductDetails(this.selectedProduct);
        }

        // TELL ANGULAR TO RE-RENDER
        this.cdr.markForCheck();

      },

      error: (error: unknown) => {

        console.error('Product Prices API Error:', error);

        this.cdr.markForCheck();

      }

    });

  }

  // UPDATE SELLER OFFERS AND PRICE HISTORY
  updateProductDetails(product: Product): void {

    const offers = this.productPrices.filter(
      item => item.productId === product.id
    );

    // ACTUAL SELLER PRICES
    const latestFirst = [...offers].sort(
  (a, b) => Date.parse(b.recordedAt) - Date.parse(a.recordedAt) || b.id - a.id
);

const latestBySeller = latestFirst.filter(
  (offer, index, rows) =>
    rows.findIndex(row => row.sellerId === offer.sellerId) === index
);

this.sellerOffers = latestBySeller.map(item => ({
  
  seller: item.seller?.name || 'Unknown Seller',
  price: Number(item.price),
  rating: 0,
  delivery: 'Not provided',
  stock:
    item.availability === 'in-stock' ? 'In stock' :
    item.availability === 'out-of-stock' ? 'Out of stock' :
    'Availability unknown',
  website: item.sourceUrl || undefined
}));

    // ACTUAL RECORDED PRICE HISTORY
    this.priceHistory = offers
      .filter(item =>
        Number.isFinite(Number(item.price)) &&
        Number(item.price) > 0
      )
      .sort((a, b) =>
        new Date(a.recordedAt).getTime() -
        new Date(b.recordedAt).getTime()
      )
      .map(item => {

        const date = new Date(item.recordedAt);

        return {
          month: Number.isNaN(date.getTime())
            ? 'Unknown'
            : date.toLocaleDateString('en-US', {
                month: 'short'
              }),

          price: Number(item.price)
        };

      });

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

          this.wishlist = uniqueIds.filter(
            (id): id is number =>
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

      this.wishlist = this.wishlist.filter(
        id => id !== productId
      );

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

      const matchesPrice =
        product.price <= this.maxPrice;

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

  // NAVIGATE TO SECTION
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

    this.maxPrice = 100000;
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

  // OPEN PRODUCT DETAILS
  viewProduct(product: Product): void {

    this.selectedProduct = product;

    this.showWishlist = false;
    this.showSearchSuggestions = false;

    this.updateProductDetails(product);

    this.scrollToSection('product-details');

  }

  // CLOSE PRODUCT DETAILS
  closeProductDetails(): void {

    this.selectedProduct = null;

    this.scrollToSection('products');

  }

}