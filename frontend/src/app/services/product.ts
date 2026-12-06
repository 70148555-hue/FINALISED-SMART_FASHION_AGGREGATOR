
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface Product {
  id: number;
  name: string;
  brand: string;
  description: string;
  price: number;
  imageUrl: string;
  categoryId: number;
  category: {
    id: number;
    name: string;
  };
}

export interface Category {
  id: number;
  name: string;
}

export interface Seller {
  id: number;
  name: string;
  website: string;
}

export interface ProductPrice {
  id: number;
  productId: number;
  product: Product;
  sellerId: number;
  seller: Seller;
  price: number;
  recordedAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private apiUrl = 'http://localhost:5051/api';

  constructor(private http: HttpClient) {}

  getProducts(): Observable<Product[]> {
    return this.http.get<any>(`${this.apiUrl}/products`).pipe(
      map(response => response.value ?? response)
    );
  }

  getCategories(): Observable<Category[]> {
    return this.http.get<any>(`${this.apiUrl}/categories`).pipe(
      map(response => response.value ?? response)
    );
  }

  getProductPrices(): Observable<ProductPrice[]> {
    return this.http.get<any>(`${this.apiUrl}/productprices`).pipe(
      map(response => response.value ?? response)
    );
  }

  getSellers(): Observable<Seller[]> {
    return this.http.get<any>(`${this.apiUrl}/sellers`).pipe(
      map(response => response.value ?? response)
    );
  }
}
