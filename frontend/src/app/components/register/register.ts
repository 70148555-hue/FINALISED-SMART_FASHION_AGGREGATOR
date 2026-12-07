
import {
  Component,
  EventEmitter,
  Output,
  ChangeDetectorRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class RegisterComponent {

  @Output() close = new EventEmitter<void>();

  fullName = '';
  email = '';
  password = '';
  confirmPassword = '';

  isLoading = false;
  successMessage = '';
  errorMessage = '';

  constructor(
  private authService: AuthService,
  private cdr: ChangeDetectorRef
) {}

  submitRegistration(): void {

    this.successMessage = '';
    this.errorMessage = '';

    if (
      !this.fullName.trim() ||
      !this.email.trim() ||
      !this.password ||
      !this.confirmPassword
    ) {
      this.errorMessage = 'Please fill in all fields.';
      return;
    }

    if (this.password.length < 8) {
      this.errorMessage = 'Password must contain at least 8 characters.';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.errorMessage = 'Passwords do not match.';
      return;
    }

    this.isLoading = true;

    this.authService.register({
      fullName: this.fullName.trim(),
      email: this.email.trim(),
      password: this.password
    }).subscribe({

      next: (response) => {

  this.isLoading = false;

  this.successMessage =
    response?.message ||
    'Account created successfully! You can now log in.';

  this.fullName = '';
  this.email = '';
  this.password = '';
  this.confirmPassword = '';

  this.cdr.detectChanges();

},

      error: (error) => {

  this.isLoading = false;

  console.error('REGISTRATION ERROR:', error);

  this.errorMessage =
    error.error?.message ||
    error.error?.detail ||
    error.error?.title ||
    'Registration failed. Please try again.';

  this.cdr.detectChanges();

}

    });
  }
}
