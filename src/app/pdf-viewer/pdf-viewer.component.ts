import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-pdf-viewer',
  templateUrl: './pdf-viewer.component.html',
  styleUrls: ['./pdf-viewer.component.css']
})
export class PdfViewerComponent implements OnChanges {
  @Input() pdfSrc: string = '';
  @Input() page: number = 1;
  @Input() renderText: boolean = true;

  ngOnChanges(changes: SimpleChanges) {
    if (changes['page']) {
      this.goToPage(this.page); // Always update, even if same
    }
  }

  goToPage(page: number) {
    // Implement logic to update the displayed PDF page
    // For example, if using ng2-pdf-viewer:
    // this.pageVariable = page;
  }
}
