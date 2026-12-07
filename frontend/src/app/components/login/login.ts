
import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {

  @Output() close = new EventEmitter<void>();
  @Output() loginSuccess = new EventEmitter<void>();

  email = '';
  password = '';

  isLoading = false;
  showPassword = false;

  errorMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  submitLogin(): void {

    this.errorMessage = '';

    if (!this.email.trim() || !this.password) {
      this.errorMessage = 'Please enter your email and password.';
      return;
    }

    this.isLoading = true;

    this.authService.login({
      email: this.email.trim(),
      password: this.password
    }).subscribe({

      next: (user) => {

        this.isLoading = false;

        this.email = '';
        this.password = '';

        this.loginSuccess.emit();
        this.close.emit();

        // Redirect according to the authenticated user's role.
        if (user.isAdmin === true) {
          this.router.navigateByUrl('/admin');
        } else {
          this.router.navigateByUrl('/');
        }

      },

      error: (error) => {

        this.isLoading = false;

        this.errorMessage =
          error.error?.detail ||
          error.error?.title ||
          error.error?.message ||
          'Invalid email or password. Please try again.';

      }

    });
  }

}
