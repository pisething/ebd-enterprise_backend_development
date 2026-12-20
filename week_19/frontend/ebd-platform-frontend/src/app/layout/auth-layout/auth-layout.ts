import { Component, input } from '@angular/core';

@Component({
  selector: 'ebd-auth-layout',
  templateUrl: './auth-layout.html',
  styleUrl: './auth-layout.css',
})
export class AuthLayoutComponent {
  readonly heading = input.required<string>();
  readonly description = input.required<string>();
  readonly wide = input(false);
}
