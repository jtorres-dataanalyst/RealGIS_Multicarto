import { Component, OnInit, OnDestroy, Renderer2, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MapService } from "../../core/services/map/map.service";
import { MatIconModule } from '@angular/material/icon';
import * as L from 'leaflet';
import 'leaflet-fullscreen';

declare module 'leaflet' {
  interface Map {
    toggleFullscreen(): void;
    isFullscreen(): boolean;
  }
}

@Component({
  selector: 'app-fullscreen',
  templateUrl: './fullscreen.component.html',
  styleUrls: ['./fullscreen.component.scss'],
  standalone: true,
  imports: [CommonModule, MatIconModule]
})
export class FullscreenComponent implements OnInit, OnDestroy {
  isMinimized: boolean = false;
  isFullscreen: boolean = false;
  map!: L.Map;
  fullscreenControl: any;

  constructor(
    private mapService: MapService,
    private renderer: Renderer2,
    private el: ElementRef
  ) { }

  ngOnInit(): void {
    this.map = this.mapService.getMap();
    this.setupFullscreen();
  }

  ngOnDestroy(): void {
    this.removeFullscreenControl();
  }

  onMinimize() {
    this.isMinimized = true;
  }

  onMaximize() {
    this.isMinimized = false;
  }

  onClose() {
    this.removeFullscreenControl();
  }

  setupFullscreen() {
    if (this.map && !this.fullscreenControl) {
      const CustomFullscreenControl = L.Control.extend({
        onAdd: (map: L.Map) => {
          const container = L.DomUtil.create('div', 'leaflet-control-fullscreen leaflet-bar leaflet-control');
          const button = this.renderer.createElement('a');
  
          // Configuración del botón
          this.renderer.addClass(button, 'leaflet-control-fullscreen-button');
          this.renderer.setAttribute(button, 'href', '#');
          this.renderer.setAttribute(button, 'title', 'Ver en Pantalla Completa');
  
          const icon = this.renderer.createElement('i');
          this.renderer.addClass(icon, 'material-icons');
          this.renderer.setProperty(icon, 'textContent', 'fullscreen'); // Ícono inicial
          this.renderer.appendChild(button, icon);
  
          // Escuchar el evento de clic en el botón
          this.renderer.listen(button, 'click', (e) => {
            L.DomEvent.stopPropagation(e);
            L.DomEvent.preventDefault(e);
            
            this.renderer.removeAttribute(button, 'aria-hidden');
            
            map.toggleFullscreen(); // Cambia el estado de pantalla completa
          });
  
          this.renderer.appendChild(container, button);
          return container;
        }
      });
  
      this.fullscreenControl = new CustomFullscreenControl({ position: 'topright' }).addTo(this.map);
  
      // Evento para detectar cambios en el estado de pantalla completa
      this.map.on('fullscreenchange', () => {
        this.isFullscreen = this.map.isFullscreen();
  
        setTimeout(() => {
          this.updateFullscreenButton(); // Actualizar el botón después de un ciclo de DOM
        });
      });
    }
  }
  
  updateFullscreenButton() {
    const fullscreenButton = this.fullscreenControl.getContainer().querySelector('.leaflet-control-fullscreen-button');
  
    if (fullscreenButton) {
      const icon = fullscreenButton.querySelector('i');
      if (this.isFullscreen) {
        this.renderer.setProperty(icon, 'textContent', 'fullscreen_exit'); // Cambiar a ícono de salida
        this.renderer.setAttribute(fullscreenButton, 'title', 'Salir de Pantalla Completa');
      } else {
        this.renderer.setProperty(icon, 'textContent', 'fullscreen'); // Cambiar a ícono de entrada
        this.renderer.setAttribute(fullscreenButton, 'title', 'Ver en Pantalla Completa');
      }
    } else {
      
    }
  }  

  removeFullscreenControl() {
    if (this.map && this.fullscreenControl) {
      this.map.removeControl(this.fullscreenControl);
      this.fullscreenControl = null;
    }
  }

  toggleFullscreen() {
    if (this.map) {
      this.map.toggleFullscreen();
    }
  }
}