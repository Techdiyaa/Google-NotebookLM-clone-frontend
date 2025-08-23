import { Component, HostListener, TemplateRef, ViewChild } from '@angular/core';
import { HttpClient, HttpEvent, HttpEventType } from '@angular/common/http';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  state: 'upload' | 'loading' | 'ready' = 'upload';
  pdfFile: File | null = null;
  pdfSrc: string = '';

  docId: string = '';
  filename: string = '';
  showPopup: boolean = true;
  pdfPage: number = 1;
  uploadProgress: number = 0;

  @ViewChild('snackbarTemplate') snackbarTemplate!: TemplateRef<any>;
  snackbarMessage: string = '';
  snackbarType: 'success' | 'error' = 'success';

  constructor(private http: HttpClient, private snackBar: MatSnackBar) {}

  showCustomSnackbar(message: string, type: 'success' | 'error') {
    this.snackbarMessage = message;
    this.snackbarType = type;
    this.snackBar.openFromTemplate(this.snackbarTemplate, {
      duration: 3500,
      panelClass: [`snackbar-${type}`],
      horizontalPosition: 'right',
      verticalPosition: 'top'
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      const formData = new FormData();
      formData.append('file', file);

      this.state = 'loading';
      this.uploadProgress = 0;
      this.pdfSrc = URL.createObjectURL(file); 

      this.http.post('https://google-notebooklm-clone-backend-3.onrender.com/api/upload/pdf', formData, {
        reportProgress: true,
        observe: 'events'
      }).subscribe((event: HttpEvent<any>) => {
        if (event.type === HttpEventType.UploadProgress && event.total) {
          this.uploadProgress = Math.round(100 * event.loaded / event.total);
        } else if (event.type === HttpEventType.Response) {
          this.uploadProgress = 100;
          this.filename = event.body.filename;
          this.docId = event.body.filename;
          this.state = 'ready';
          this.showCustomSnackbar('PDF uploaded successfully!', 'success');
        }
      }, error => {
        console.error('Upload failed:', error);
        this.state = 'upload';
        this.uploadProgress = 0;
        this.showCustomSnackbar('Error uploading PDF. Please try again.', 'error');
      });
    }
  }

  @HostListener('dragover', ['$event'])
  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
  }

  @HostListener('drop', ['$event'])
  onDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    const file = event.dataTransfer?.files[0];
    if (file && file.type === 'application/pdf') {
      this.uploadFile(file);
    }
  }

  uploadFile(file: File) {
    this.state = 'loading';
    this.pdfFile = file;
    this.pdfSrc = URL.createObjectURL(file);

    const formData = new FormData();
    formData.append('file', file);

    this.uploadProgress = 0;

    this.http.post('https://google-notebooklm-clone-backend-3.onrender.com/api/upload/pdf', formData, {
      reportProgress: true,
      observe: 'events'
    }).subscribe((event: HttpEvent<any>) => {
      if (event.type === HttpEventType.UploadProgress && event.total) {
        this.uploadProgress = Math.round(100 * event.loaded / event.total);
      } else if (event.type === HttpEventType.Response) {
        this.uploadProgress = 100;
        this.filename = event.body.filename;
        this.docId = event.body.filename;
        this.state = 'ready';
        this.showCustomSnackbar('PDF uploaded successfully!', 'success');
      }
    }, error => {
      console.error('Upload failed:', error);
      this.state = 'upload';
      this.uploadProgress = 0;
      this.showCustomSnackbar('Error uploading PDF. Please try again.', 'error');
    });
  }

  closePopup() {
    this.showPopup = false;
  }

  resetToUpload() {
    this.state = 'upload';
    this.pdfFile = null;
    this.pdfSrc = '';
    this.docId = '';
    this.filename = '';
    this.showPopup = true;
  }

  onGoToPage(page: number) {
      if (this.pdfPage === page) {
      this.pdfPage = page === 1 ? 2 : 1;
      setTimeout(() => {
        this.pdfPage = page;
      }, 0);
    } else {
      this.pdfPage = page;
    }
  }
}