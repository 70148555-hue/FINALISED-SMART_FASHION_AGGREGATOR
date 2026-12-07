
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import {  RouterLinkActive } from '@angular/router';
@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink,RouterLinkActive],
  template: `
    <div class="admin-layout">

      <aside class="sidebar">
        <h2>STYLE<span>HUB.</span></h2>
        <p class="admin-label">ADMIN PANEL</p>

        <nav>
          <a routerLink="/admin" routerLinkActive="active"
             [routerLinkActiveOptions]="{exact:true}">
            <span>▦</span> Dashboard
          </a>
          <a routerLink="/admin/products" routerLinkActive="active">
            <span>□</span> Products
          </a>
          <a routerLink="/admin/categories" routerLinkActive="active">
            <span>▤</span> Categories
          </a>
          <a routerLink="/admin/sellers" routerLinkActive="active">
            <span>♧</span> Sellers
          </a>
          <a routerLink="/admin/prices" routerLinkActive="active">
            <span>৳</span> Price Management
          </a>
        </nav>

        <button class="logout" (click)="logout()">
          ↪ Logout
        </button>
      </aside>

      <main class="main-content">

        <header class="topbar">
          <div>
            <h1>Admin Dashboard</h1>
            <p>Manage your StyleHub fashion marketplace</p>
          </div>

          <div class="admin-profile">
            <div class="avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <small>{{ email }}</small>
            </div>
          </div>
        </header>

        <section class="welcome">
          <h2>Welcome back, Admin!</h2>
          <p>Here's an overview of your marketplace.</p>
        </section>

        <section class="stats">

          <article class="stat-card">
            <div class="stat-icon purple">▣</div>
            <p>Total Products</p>
            <h2>Manage Products</h2>
            <a routerLink="/admin/products">View products →</a>
          </article>

          <article class="stat-card">
            <div class="stat-icon orange">▤</div>
            <p>Categories</p>
            <h2>Manage Categories</h2>
            <a routerLink="/admin/categories">View categories →</a>
          </article>

          <article class="stat-card">
            <div class="stat-icon green">♧</div>
            <p>Marketplace Sellers</p>
            <h2>Manage Sellers</h2>
            <a routerLink="/admin/sellers">View sellers →</a>
          </article>

          <article class="stat-card">
            <div class="stat-icon blue">৳</div>
            <p>Product Pricing</p>
            <h2>Compare Prices</h2>
            <a routerLink="/admin/prices">Manage prices →</a>
          </article>

        </section>

        <section class="management">
          <h2>Management Center</h2>
          <p>Choose an area to manage your marketplace.</p>

          <div class="management-grid">
            <a routerLink="/admin/products" class="management-card">
              <span>📦</span>
              <h3>Product Management</h3>
              <p>Add, update and remove fashion products.</p>
            </a>

            <a routerLink="/admin/categories" class="management-card">
              <span>🏷️</span>
              <h3>Category Management</h3>
              <p>Organize products into categories.</p>
            </a>

            <a routerLink="/admin/sellers" class="management-card">
              <span>🏪</span>
              <h3>Seller Management</h3>
              <p>Manage marketplace sellers and websites.</p>
            </a>

            <a routerLink="/admin/prices" class="management-card">
              <span>💰</span>
              <h3>Price Management</h3>
              <p>Manage product prices and price records.</p>
            </a>
          </div>
        </section>

      </main>
    </div>
  `,
  styles: [`
    :host {
      position: fixed;
      inset: 0;
      z-index: 9999;
      display: block;
      overflow: auto;
      background: #f7f7f5;
      color: #252525;
      font-family: Arial, sans-serif;
    }

    * { box-sizing: border-box; }

    .admin-layout {
      display: flex;
      min-height: 100%;
    }

    .sidebar {
      width: 250px;
      min-height: 100vh;
      background: #202020;
      color: white;
      padding: 30px 20px;
      display: flex;
      flex-direction: column;
    }

    .sidebar h2 {
      font-size: 25px;
      letter-spacing: 2px;
      margin: 0 0 35px;
    }

    .sidebar h2 span { color: #c5a47e; }

    .admin-label {
      font-size: 11px;
      letter-spacing: 2px;
      color: #aaa;
      margin-bottom: 18px;
    }

    nav { display: grid; gap: 10px; }

    nav a {
      padding: 14px 12px;
      color: #ddd;
      text-decoration: none;
      border-radius: 7px;
      display: flex;
      gap: 12px;
      align-items: center;
      font-size: 14px;
    }

    nav a:hover, nav a.active {
      background: #c5a47e;
      color: #202020;
    }

    .logout {
      margin-top: auto;
      padding: 13px;
      border: 1px solid #777;
      background: transparent;
      color: white;
      cursor: pointer;
      border-radius: 7px;
    }

    .main-content {
      flex: 1;
      padding: 35px;
      min-width: 0;
    }

    .topbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 20px;
      flex-wrap: wrap;
    }

    .topbar h1 { margin: 0 0 8px; font-size: 27px; }
    .topbar p, .welcome p, .management > p { color: #777; }

    .admin-profile {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .avatar {
      background: #c5a47e;
      width: 42px;
      height: 42px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      font-weight: bold;
    }

    .admin-profile small {
      display: block;
      margin-top: 5px;
      color: #777;
    }

    .welcome {
      margin: 40px 0 25px;
      background: #252525;
      color: white;
      padding: 28px;
      border-radius: 12px;
    }

    .welcome h2 { margin: 0 0 10px; }
    .welcome p { margin: 0; color: #ddd; }

    .stats {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 18px;
    }

    .stat-card, .management-card {
      background: white;
      padding: 22px;
      border-radius: 10px;
      border: 1px solid #eee;
    }

    .stat-icon {
      width: 42px;
      height: 42px;
      border-radius: 9px;
      display: grid;
      place-items: center;
      font-size: 21px;
    }

    .purple { background: #eee7ff; }
    .orange { background: #fff0df; }
    .green { background: #e1f4e8; }
    .blue { background: #e4efff; }

    .stat-card p { color: #777; font-size: 13px; }
    .stat-card h2 { font-size: 17px; }
    .stat-card a { color: #94714e; text-decoration: none; font-size: 13px; }

    .management { margin-top: 40px; }
    .management > h2 { font-size: 22px; }

    .management-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 18px;
      margin-top: 22px;
    }

    .management-card {
      text-decoration: none;
      color: #252525;
      transition: transform .2s, box-shadow .2s;
    }

    .management-card:hover {
      transform: translateY(-3px);
      box-shadow: 0 8px 24px #00000012;
    }

    .management-card > span { font-size: 27px; }
    .management-card p { color: #777; font-size: 14px; }

    @media (max-width: 1000px) {
      .stats { grid-template-columns: repeat(2, 1fr); }
    }

    @media (max-width: 650px) {
      .admin-layout { flex-direction: column; }
      .sidebar { width: 100%; min-height: auto; }
      .sidebar h2 { margin-bottom: 15px; }
      nav { grid-template-columns: repeat(2, 1fr); }
      .logout { margin-top: 20px; }
      .main-content { padding: 20px; }
      .stats, .management-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class AdminDashboardComponent {

  private auth = inject(AuthService);
  private router = inject(Router);

  email = this.auth.getCurrentUserValue()?.email ?? 'Admin';

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/']);
  }
}
