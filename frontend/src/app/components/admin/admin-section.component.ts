
import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  selector: 'app-admin-section',
  standalone: true,
  imports: [RouterLink],
  template: `
    <main class="section-page">
      <a routerLink="/admin" class="back">← Back to Dashboard</a>

      <h1>{{ title }}</h1>
      <p>{{ description }}</p>

      <div class="notice">
        <h3>Management section created successfully.</h3>
        <p>
          The interface and backend CRUD operations for this section
          will be implemented next.
        </p>
      </div>
    </main>
  `,
  styles: [`
    :host {
      position: fixed;
      inset: 0;
      z-index: 9999;
      display: block;
      background: #f7f7f5;
      padding: 50px;
      overflow: auto;
      font-family: Arial, sans-serif;
    }

    .section-page h1 { margin-top: 35px; }
    .section-page p { color: #777; }

    .back {
      color: #94714e;
      text-decoration: none;
    }

    .notice {
      background: white;
      padding: 25px;
      margin-top: 30px;
      border-radius: 10px;
      border: 1px solid #eee;
    }

    .notice h3 { color: #333; }
  `]
})
export class AdminSectionComponent {
  private route = inject(ActivatedRoute);

  title = this.route.snapshot.data['title'];
  description = this.route.snapshot.data['description'];
}
