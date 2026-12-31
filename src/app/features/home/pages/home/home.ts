import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  imports: [TranslocoPipe],
  selector: 'app-home',
  styleUrl: './home.sass',
  templateUrl: './home.html',
})
export class Home {}
