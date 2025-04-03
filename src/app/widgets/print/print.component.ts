import { Component, OnInit, OnDestroy } from '@angular/core';
import { MapService } from "../../core/services/map/map.service";
import * as L from 'leaflet';
import 'leaflet-easyprint';

@Component({
  selector: 'app-print',
  templateUrl: './print.component.html',
  styleUrls: ['./print.component.scss'],
  standalone: true,
  imports: []
})
export class PrintComponent implements OnInit, OnDestroy {
  isMinimized: boolean = false;
  map!: L.Map;
  printControl: any;

  constructor(private mapService: MapService) { }

  ngOnInit(): void {
    this.map = this.mapService.getMap();
    this.setupPrint();
  }

  ngOnDestroy(): void {
    this.removePrintControl();
  }

  onMinimize() {
    this.isMinimized = true;
  }

  onMaximize() {
    this.isMinimized = false;
  }

  setupPrint() {
    if (this.map && !this.printControl) {
      this.printControl = (L as any).easyPrint({
        title: 'Imprimir mapa',
        position: 'topright',
        sizeModes: ['Current', 'A4Portrait', 'A4Landscape'],
        defaultSizeTitles: {
          Current: 'Tamaño actual',
          A4Portrait: 'A4 Vertical',
          A4Landscape: 'A4 Horizontal'
        },
        exportOnly: false,
        filename: 'Mapa_Impreso',
        tileWait: 500
      }).addTo(this.map);
    }
  }

  removePrintControl() {
    if (this.map && this.printControl) {
      this.map.removeControl(this.printControl);
      this.printControl = null;
    }
  }

  print(size: string) {
    if (this.printControl) {
      this.printControl.printMap(size, 'Mapa_Impreso');
    }
  }

  getTileLayerUrl(): string {
    let tileLayerUrl = '';
    const center = this.map.getCenter();
    const zoom = this.map.getZoom();
    const tilePoint = L.point(
      Math.floor((center.lng + 180) / 360 * Math.pow(2, zoom)),
      Math.floor((1 - Math.log(Math.tan(center.lat * Math.PI / 180) + 1 / Math.cos(center.lat * Math.PI / 180)) / Math.PI) / 2 * Math.pow(2, zoom))
    );

    this.map.eachLayer((layer) => {
      if (layer instanceof L.TileLayer && !tileLayerUrl) {
        tileLayerUrl = layer.getTileUrl(tilePoint as L.Coords);
      }
    });

    return tileLayerUrl || 'No TileLayer found';
  }
}