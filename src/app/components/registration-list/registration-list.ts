import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { isPlatformBrowser } from '@angular/common';
import { RegistrationService } from '../../services/registration';
import { RegistrationModel, PaginationData } from '../../models/registration';
import { timeout } from 'rxjs/operators';

@Component({
  selector: 'app-registration-list',
  templateUrl: './registration-list.html',
  standalone: true,
  imports: [CommonModule],
  styleUrls: ['./registration-list.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RegistrationList implements OnInit {
  registrations: RegistrationModel[] = [];
  currentPage = 1;
  pageSize = 10;
  totalPages = 1;
  totalRecords = 0;
  isLoading = false;
  
  private platformId = inject(PLATFORM_ID);
  private cdr = inject(ChangeDetectorRef);

  constructor(private registrationService: RegistrationService) {}

  ngOnInit(): void {
    // Only load data on client side, not during SSR
    if (isPlatformBrowser(this.platformId)) {
      this.loadRegistrations();
    }
  }

  loadRegistrations(page: number = 1): void {
    this.isLoading = true;
    this.cdr.markForCheck();
    
    this.registrationService.getAllRegistrations(page, this.pageSize).pipe(
      timeout(15000) // 15 second timeout
    ).subscribe({
      next: (response: PaginationData) => {
        console.log('Data received:', response);
        this.registrations = response.data || [];
        this.totalPages = response.totalPages || 1;
        this.totalRecords = response.totalRecords || 0;
        this.currentPage = page;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Error loading registrations:', error);
        this.isLoading = false;
        this.registrations = [];
        this.cdr.markForCheck();
      }
    });
  }

  deleteRegistration(id: number, name: string): void {
    if (confirm(`Are you sure you want to delete ${name}?`)) {
      this.registrationService.deleteRegistration(id).subscribe({
        next: (response) => {
          if (response.response) {
            alert(response.result);
            this.loadRegistrations();
          } else {
            alert(`Error: ${response.result}`);
          }
        },
        error: (error) => {
          console.error('Error deleting registration:', error);
          alert('An error occurred while deleting the registration');
        }
      });
    }
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.loadRegistrations(page);
    }
  }

  get pages(): number[] {
    const pages: number[] = [];
    const startPage = Math.max(1, this.currentPage - 2);
    const endPage = Math.min(this.totalPages, this.currentPage + 2);

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    return pages;
  }
}