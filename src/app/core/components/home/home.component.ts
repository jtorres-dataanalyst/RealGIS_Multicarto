import { Component } from '@angular/core';
import { MapComponent } from "../map/map.component";
import { AngularSplitModule } from 'angular-split';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    MapComponent,
    AngularSplitModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent {

}
