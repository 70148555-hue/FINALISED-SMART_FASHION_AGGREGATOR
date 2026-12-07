
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface Category {
  id: number;
  name: string;
}

export interface Product {
  id: number;
  name: string;
  brand: string;
  description: string;
  price: number;
  categoryId: number;
  category?: Category | null;
  imageUrl?: string;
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
  availability?: string | null;
sourceUrl?: string | null
}

export interface ProductPayload {
  name: string;
  brand: string;
  description: string;
  price: number;
  categoryId: number;
  imageUrl: string;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private apiUrl = 'http://localhost:5051/api';

  constructor(private http: HttpClient) {}

  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.apiUrl}/products`).pipe(
      map(response => (response as any).value ?? response)
    );
  }

  getProduct(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/products/${id}`);
  }

  createProduct(product: ProductPayload): Observable<Product> {
    return this.http.post<Product>(`${this.apiUrl}/products`, product);
  }

  updateProduct(id: number, product: ProductPayload): Observable<any> {
    return this.http.put(`${this.apiUrl}/products/${id}`, product);
  }

  deleteProduct(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/products/${id}`);
  }

  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.apiUrl}/categories`).pipe(
      map(response => (response as any).value ?? response)
    );
  }

  getProductPrices(): Observable<ProductPrice[]> {
    return this.http.get<ProductPrice[]>(`${this.apiUrl}/productprices`).pipe(
      map(response => (response as any).value ?? response)
    );
  }

  getSellers(): Observable<Seller[]> {
    return this.http.get<Seller[]>(`${this.apiUrl}/sellers`).pipe(
      map(response => (response as any).value ?? response)
    );
  }
}
