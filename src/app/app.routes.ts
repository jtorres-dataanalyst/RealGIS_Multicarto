import { Routes } from '@angular/router';
import { MapComponent } from './core/components/map/map.component';

export const routes: Routes = [
    { 
        path: 'mymap', 
        component: MapComponent, 
    },
    { 
        path: 'mymap/:id', 
        component: MapComponent 
    },
    { path: "", redirectTo: 'mymap', pathMatch: 'full' }
  
];
