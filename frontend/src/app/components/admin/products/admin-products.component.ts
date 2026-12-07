import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProductService, Product, Category } from '../../../services/product';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <main class="page">
      <header class="topbar">
        <a routerLink="/admin" class="back">← Admin Dashboard</a>
        <h1>Product Management</h1>
        <p>Add, edit and manage products in StyleHub.</p>
      </header>

      <section class="panel">
        <div class="panel-heading">
          <h2>{{ editingId ? 'Edit Product' : 'Add New Product' }}</h2>
          <button class="secondary" type="button" (click)="resetForm()">
            {{ editingId ? 'Cancel Edit' : 'Clear Form' }}
          </button>
        </div>

        <form (ngSubmit)="saveProduct()">
          <div class="fields">
            <label>
              Product Name
              <input name="name" [(ngModel)]="form.name" required>
            </label>
<label class="full">
  Product Image URL
  <input
    name="imageUrl"
    type="url"
    [(ngModel)]="form.imageUrl"
    placeholder="https://example.com/product-image.jpg">
</label>
            <label>
              Brand
              <input name="brand" [(ngModel)]="form.brand" required>
            </label>

            <label>
              Price
              <input name="price" type="number" min="0" step="0.01"
                [(ngModel)]="form.price" required>
            </label>

            <label>
              Category
              <select name="categoryId" [(ngModel)]="form.categoryId" required>
                <option [ngValue]="0" disabled>Select category</option>
                <option *ngFor="let category of categories"
                  [ngValue]="category.id">
                  {{ category.name }}
                </option>
              </select>
            </label>

            <label class="full">
              Description
              <textarea name="description" rows="3"
                [(ngModel)]="form.description"></textarea>
            </label>
          </div>

          <p class="message error" *ngIf="error">{{ error }}</p>
          <p class="message success" *ngIf="success">{{ success }}</p>

          <button class="primary" type="submit" [disabled]="saving">
            {{ saving ? 'Saving...' : editingId ? 'Update Product' : 'Add Product' }}
          </button>
        </form>
      </section>

      <section class="panel">
        <div class="panel-heading">
          <h2>All Products</h2>
          <button class="secondary" type="button" (click)="loadProducts()">
            Refresh
          </button>
        </div>

        <p *ngIf="loading">Loading products...</p>
        <p *ngIf="!loading && products.length === 0">No products found.</p>

        <div class="table-wrap" *ngIf="products.length">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Product</th>
                <th>Brand</th>
                <th>Category</th>
                <th>Price</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let product of products">
                <td>{{ product.id }}</td>
                <td>{{ product.name }}</td>
                <td>{{ product.brand }}</td>
                <td>{{ product.category?.name || '—' }}</td>
                <td>{{ product.price | number:'1.2-2' }}</td>
                <td class="actions">
                  <button class="edit" type="button"
                    (click)="editProduct(product)">Edit</button>
                  <button class="delete" type="button"
                    (click)="deleteProduct(product)">Delete</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </main>
  `,
  styles: [`
    :host { display:block; min-height:100vh; background:#f5f6fa; color:#202033; }
    .page { max-width:1150px; margin:auto; padding:32px 22px 60px; }
    .topbar { margin-bottom:25px; }
    .back { color:#6254d9; text-decoration:none; font-weight:600; }
    h1 { margin:18px 0 5px; font-size:30px; }
    .topbar p { color:#777; margin:0; }
    .panel { background:white; padding:25px; border-radius:13px; margin-bottom:25px; box-shadow:0 3px 15px #1720330b; }
    .panel-heading { display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:20px; }
    h2 { margin:0; font-size:20px; }
    .fields { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:17px; }
    label { display:flex; flex-direction:column; gap:7px; font-size:14px; font-weight:600; }
    input, select, textarea { width:100%; box-sizing:border-box; padding:11px 12px; border:1px solid #dddde7; border-radius:7px; font:inherit; background:white; }
    input:focus, select:focus, textarea:focus { outline:2px solid #d9d4ff; border-color:#6254d9; }
    .full { grid-column:1/-1; }
    button { border:0; border-radius:7px; padding:10px 15px; cursor:pointer; font-weight:600; }
    button:disabled { opacity:.6; cursor:not-allowed; }
    .primary { background:#6254d9; color:white; margin-top:18px; }
    .secondary { background:#eeeefa; color:#5146b9; }
    .actions { display:flex; gap:7px; }
    .edit { background:#e9f3ff; color:#1764ad; }
    .delete { background:#ffeded; color:#c33333; }
    .message { margin:12px 0 0; font-size:14px; }
    .error { color:#c33333; }
    .success { color:#18834b; }
    .table-wrap { overflow-x:auto; }
    table { width:100%; border-collapse:collapse; text-align:left; }
    th, td { padding:13px 10px; border-bottom:1px solid #eeeef3; white-space:nowrap; }
    th { color:#777; font-size:13px; }
    @media(max-width:650px) { .fields { grid-template-columns:1fr; } .full { grid-column:auto; } .panel { padding:17px; } }
  `]
})
export class AdminProductsComponent implements OnInit {
  private productService = inject(ProductService);

  products: Product[] = [];
  categories: Category[] = [];
  loading = false;
  saving = false;
  editingId: number | null = null;
  error = '';
  success = '';

  form = this.emptyForm();

  ngOnInit(): void {
    this.loadProducts();
    this.loadCategories();
  }

  emptyForm() {
  return {
    name: '',
    brand: '',
    description: '',
    price: 0,
    categoryId: 0,
    imageUrl: ''
  };
}

  loadProducts(): void {
    this.loading = true;
    this.productService.getProducts().subscribe({
      next: data => {
        this.products = data;
        this.loading = false;
      },
      error: () => {
        this.error = 'Could not load products. Check that the backend is running.';
        this.loading = false;
      }
    });
  }

  loadCategories(): void {
    this.productService.getCategories().subscribe({
      next: data => this.categories = data,
      error: () => this.error = 'Could not load categories.'
    });
  }

  saveProduct(): void {
    this.error = '';
    this.success = '';

    if (!this.form.name.trim() || !this.form.brand.trim()) {
      this.error = 'Please enter the product name and brand.';
      return;
    }

    if (this.form.price < 0 || !this.form.categoryId) {
      this.error = 'Enter a valid price and select a category.';
      return;
    }

    this.saving = true;
    const request = this.editingId
      ? this.productService.updateProduct(this.editingId, this.form)
      : this.productService.createProduct(this.form);

    request.subscribe({
      next: () => {
        this.success = this.editingId
          ? 'Product updated successfully.'
          : 'Product added successfully.';
        this.resetForm(false);
        this.loadProducts();
        this.saving = false;
      },
      error: err => {
        this.error = err.error?.message || 'Could not save product. Check your Admin login.';
        this.saving = false;
      }
    });
  }

  editProduct(product: Product): void {
    this.editingId = product.id;
    this.form = {
      name: product.name,
      brand: product.brand,
      description: product.description,
      price: product.price,
      imageUrl: product.imageUrl || '',
      categoryId: product.categoryId
    };
    this.error = '';
    this.success = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  deleteProduct(product: Product): void {
    if (!confirm('Delete "' + product.name + '"? This action cannot be undone.')) {
      return;
    }

    this.error = '';
    this.success = '';

    this.productService.deleteProduct(product.id).subscribe({
      next: () => {
        this.success = 'Product deleted successfully.';
        this.loadProducts();
      },
      error: err => {
        this.error = err.error?.message || 'Could not delete product.';
      }
    });
  }

  resetForm(clearMessages = true): void {
  this.editingId = null;
  this.form = this.emptyForm();

  if (clearMessages) {
    this.error = '';
    this.success = '';
  }
}
}
