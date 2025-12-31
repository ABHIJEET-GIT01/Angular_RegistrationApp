  import { Component, OnInit, ViewChild, inject, PLATFORM_ID } from '@angular/core';
  import { CommonModule } from '@angular/common';
  import { isPlatformBrowser } from '@angular/common';
  import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray, AbstractControl } from '@angular/forms';
  import { RegistrationService } from '../../services/registration';
  import { RegistrationModel, Experience } from '../../models/registration';
  import { Alert } from '../shared/alert/alert';
  import { RegistrationList } from '../registration-list/registration-list';

  @Component({
    selector: 'app-registration-form',
    imports: [CommonModule, ReactiveFormsModule, Alert, RegistrationList],
    templateUrl: './registration-form.html',
    styleUrl: './registration-form.css',
  })
  export class RegistrationForm  implements OnInit {
    @ViewChild(Alert) Alert!: Alert;

    registrationForm!: FormGroup;
    editForm!: FormGroup;
    
    technologies = [
      { id: 'csharp', label: 'C#', value: 'C#' },
      { id: 'javascript', label: 'JavaScript', value: 'JavaScript' },
      { id: 'htmlcss', label: 'HTML/CSS', value: 'HTML/CSS' },
      { id: 'python', label: 'Python', value: 'Python' }
    ];

    alertMessage = '';
    alertType: 'success' | 'danger' | 'warning' | 'info' = 'info';
    showAlert = false;
    
    isEditModalOpen = false;
    editingRegistrationId: number | null = null;
    isSubmitting = false;

    private platformId = inject(PLATFORM_ID);

    constructor(
      private fb: FormBuilder,
      private registrationService: RegistrationService
    ) {}

    ngOnInit(): void {
      // Initialize forms regardless of platform
      this.initializeForm();
      this.initializeEditForm();
    }

    private initializeForm(): void {
      this.registrationForm = this.fb.group({
        name: ['', [Validators.required, Validators.minLength(2)]],
        email: ['', [Validators.required, Validators.email]],
        address: ['', [Validators.required, Validators.minLength(5)]],
        qualification: ['', [Validators.required, Validators.minLength(2)]],
        technologies: this.fb.group({
          csharp: false,
          javascript: false,
          htmlcss: false,
          python: false
        }, { validators: this.atLeastOneTechValidator }),
        experiences: this.fb.array([], Validators.required)
      });
    }

    private initializeEditForm(): void {
      this.editForm = this.fb.group({
        id: [''],
        name: ['', [Validators.required, Validators.minLength(2)]],
        email: ['', [Validators.required, Validators.email]],
        address: ['', [Validators.required, Validators.minLength(5)]],
        qualification: ['', [Validators.required, Validators.minLength(2)]],
        technologies: this.fb.group({
          csharp: false,
          javascript: false,
          htmlcss: false,
          python: false
        }, { validators: this.atLeastOneTechValidator }),
        experiences: this.fb.array([], Validators.required)
      });
    }

    private atLeastOneTechValidator(control: AbstractControl): { [key: string]: boolean } | null {
      const group = control as FormGroup;
      const hasChecked = Object.keys(group.controls).some(key => group.get(key)?.value);
      return hasChecked ? null : { 'atLeastOneTech': true };
    }

    get experiences(): FormArray {
      return this.registrationForm.get('experiences') as FormArray;
    }

    get editExperiences(): FormArray {
      return this.editForm.get('experiences') as FormArray;
    }

    createExperienceGroup(exp?: Experience): FormGroup {
      return this.fb.group({
        companyName: [exp?.companyName || '', [Validators.required, Validators.minLength(2)]],
        years: [exp?.years || '', [Validators.required, Validators.min(0), Validators.max(70)]]
      });
    }

    addExperience(): void {
      this.experiences.push(this.createExperienceGroup());
    }

    removeExperience(index: number): void {
      this.experiences.removeAt(index);
    }

    addEditExperience(): void {
      this.editExperiences.push(this.createExperienceGroup());
    }

    removeEditExperience(index: number): void {
      this.editExperiences.removeAt(index);
    }

    private getSelectedTechnologies(technologiesControl: FormGroup): string {
      const selected: string[] = [];
      Object.keys(technologiesControl.controls).forEach(key => {
        const control = technologiesControl.get(key);
        if (control?.value) {
          const tech = this.technologies.find(t => t.id === key);
          if (tech) selected.push(tech.value);
        }
      });
      return selected.join(', ');
    }

    private displayAlert(message: string, type: 'success' | 'danger' | 'warning' | 'info'): void {
      this.alertMessage = message;
      this.alertType = type;
      this.showAlert = true;

      setTimeout(() => {
        this.showAlert = false;
      }, 5000);
    }

    submitForm(): void {
      if (!this.registrationForm.valid) {
        this.displayAlert('Please fill all required fields correctly', 'danger');
        return;
      }

      // Only submit on client side
      if (!isPlatformBrowser(this.platformId)) {
        this.displayAlert('This action can only be performed in the browser', 'danger');
        return;
      }

      this.isSubmitting = true;

      const technologiesControl = this.registrationForm.get('technologies') as FormGroup;
      const formData: RegistrationModel = {
        name: this.registrationForm.get('name')?.value?.trim(),
        email: this.registrationForm.get('email')?.value?.trim(),
        address: this.registrationForm.get('address')?.value?.trim(),
        qualification: this.registrationForm.get('qualification')?.value?.trim(),
        technologies: this.getSelectedTechnologies(technologiesControl),
        experiences: this.experiences.value
      };

      this.registrationService.createRegistration(formData).subscribe({
        next: (response) => {
          this.isSubmitting = false;
          if (response.response) {
            this.displayAlert(response.result, 'success');
            this.resetForm();
            setTimeout(() => window.location.reload(), 1500);
          } else {
            this.displayAlert(`Error: ${response.result}`, 'danger');
          }
        },
        error: (error) => {
          this.isSubmitting = false;
          console.error('Error:', error);
          this.displayAlert('An error occurred. Please try again.', 'danger');
        }
      });
    }

    resetForm(): void {
      this.registrationForm.reset();
      this.experiences.clear();
    }

    openEditModal(registration: RegistrationModel): void {
      // Only load data on client side
      if (!isPlatformBrowser(this.platformId)) {
        return;
      }

      this.registrationService.getRegistrationById(registration.id!).subscribe({
        next: (data) => {
          this.editingRegistrationId = data.id || null;
          
          this.editForm.patchValue({
            id: data.id,
            name: data.name,
            email: data.email,
            address: data.address,
            qualification: data.qualification
          });

          // Set technologies
          const techs = data.technologies?.split(',').map((t: string) => t.trim()) || [];
          const techGroup = this.editForm.get('technologies') as FormGroup;
          this.technologies.forEach(tech => {
            techGroup.get(tech.id)?.setValue(techs.includes(tech.value));
          });

          // Set experiences
          this.editExperiences.clear();
          if (data.experiences && data.experiences.length > 0) {
            data.experiences.forEach((exp: any) => {
              this.editExperiences.push(this.createExperienceGroup(exp));
            });
          }

          this.isEditModalOpen = true;
        },
        error: (error) => {
          console.error('Error loading registration:', error);
          this.displayAlert('Error loading registration details', 'danger');
        }
      });
    }

    closeEditModal(): void {
      this.isEditModalOpen = false;
      this.editForm.reset();
      this.editExperiences.clear();
    }

    submitEditForm(): void {
      if (!this.editForm.valid) {
        this.displayAlert('Please fill all required fields correctly', 'danger');
        return;
      }

      // Only submit on client side
      if (!isPlatformBrowser(this.platformId)) {
        this.displayAlert('This action can only be performed in the browser', 'danger');
        return;
      }

      this.isSubmitting = true;

      const technologiesControl = this.editForm.get('technologies') as FormGroup;
      const formData: RegistrationModel = {
        id: this.editForm.get('id')?.value,
        name: this.editForm.get('name')?.value?.trim(),
        email: this.editForm.get('email')?.value?.trim(),
        address: this.editForm.get('address')?.value?.trim(),
        qualification: this.editForm.get('qualification')?.value?.trim(),
        technologies: this.getSelectedTechnologies(technologiesControl),
        experiences: this.editExperiences.value
      };

      this.registrationService.updateRegistration(formData.id!,formData).subscribe({
        next: (response) => {
          this.isSubmitting = false;
          if (response.response) {
            this.displayAlert(response.result, 'success');
            this.closeEditModal();
            setTimeout(() => window.location.reload(), 1500);
          } else {
            this.displayAlert(`Error: ${response.result}`, 'danger');
          }
        },
        error: (error) => {
          this.isSubmitting = false;
          console.error('Error:', error);
          this.displayAlert('An error occurred. Please try again.', 'danger');
        }
      });
    }
  }