import { Component, Input, Output, EventEmitter, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { HttpClient } from '@angular/common/http';

interface Message {
  text: string;
  isUser: boolean;
  pageNumber?: number; 
  citations?: { page: number; label?: string }[];
}

@Component({
  selector: 'app-chat',
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.css']
})
export class ChatComponent implements AfterViewChecked {
  @Input() docId: string = '';
  @Input() showPopup: boolean = false;
  @Output() closePopup = new EventEmitter<void>();
  @Output() startChat = new EventEmitter<void>();
  @Output() back = new EventEmitter<void>();
  @Output() goToPage = new EventEmitter<number>();

  messages: Message[] = [];
  query: string = '';
  loading: boolean = false;
  private loadingTimeout: any;
  exampleQuestions: string[] = [
    'What is the main topic of this document?',
    'Can you summarize the key points?',
    'What are the conclusions or recommendations?'
  ];

  @ViewChild('chatMessages') chatMessages!: ElementRef;

  constructor(private http: HttpClient) {}

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  private scrollToBottom() {
    if (this.chatMessages) {
      this.chatMessages.nativeElement.scrollTop = this.chatMessages.nativeElement.scrollHeight;
    }
  }

  sendQuery() {
    if (this.query.trim()) {
      this.startChat?.emit?.();
      this.messages.push({ text: this.query, isUser: true });

      console.log('Sending to API:', {
        url: `https://google-notebooklm-clone-backend-3.onrender.com/api/search?doc_id=${this.docId}`,
        body: { query: this.query, top_k: 5 }
      });

      
      this.loadingTimeout = setTimeout(() => {
        this.loading = true;
      }, 1000);

      const body = { query: this.query, top_k: 5 };
      this.http.post<any>(`https://google-notebooklm-clone-backend-3.onrender.com/api/search?doc_id=${this.docId}`, body).subscribe(
        response => {
          clearTimeout(this.loadingTimeout);
          this.loading = false;
          this.messages.push({
            text: response.answer,
            isUser: false,
            pageNumber: response.references[0]?.page,
            citations: response.citations || []
          });
        },
        error => {
          clearTimeout(this.loadingTimeout);
          this.loading = false;
          this.messages.push({ text: 'Error getting response', isUser: false });
        }
      );
      this.query = '';
    }
  }

  sendExample(question: string) {
    this.startChat?.emit?.();
    this.query = question;
    this.sendQuery();
    this.closePopup.emit();
  }

  onClosePopup() {
    this.closePopup.emit();
  }

  backToUpload() {
    this.back.emit();
  }

  onCitationClick(page: number) {
    this.goToPage.emit(page);
  }
}
