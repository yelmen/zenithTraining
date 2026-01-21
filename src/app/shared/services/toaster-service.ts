import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ToasterService {

  showErrorToast(message: string) {
    // Implementation for showing error toast
    console.error('Error Toast:', message);
  }
}
