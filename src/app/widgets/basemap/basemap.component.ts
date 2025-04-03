import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TitleBarComponent } from "../../shared/components/title-bar/title-bar.component";
import { MatGridListModule } from '@angular/material/grid-list';
import { NgFor } from '@angular/common';
import { MapService } from "../../core/services/map/map.service";
import { GeoserverService } from "../../core/services/geoserver/geoserver.service";
import * as L from 'leaflet';

@Component({
  selector: 'app-basemap',
  standalone: true,
  imports: [CommonModule, TitleBarComponent, MatGridListModule, NgFor],
  templateUrl: './basemap.component.html',
  styleUrl: './basemap.component.scss'
})
export class BasemapComponent implements OnInit {
  isMinimized: boolean = false;
  baseMaps: any;
  map: any;
  bMapLayer: any;
  selectedTile: number | null = null;
  layerGroup!: L.LayerGroup;
  element: any;


  constructor(
    protected mapService: MapService,
    protected gserverService: GeoserverService
  ) { }  

  onMinimize() {
    this.isMinimized = true;
  }
  onMaximize() {
    this.isMinimized = false;
  }

  onClose() {
    this.element = document.getElementById('bmapabase')
    this.element.className = 'widgetButton'
  }  

  ngOnInit(): void {
    this.map = this.mapService.getMap()
    let bMap = this.mapService.getbMapLayer()
    this.bMapLayer = bMap.lyr
    this.selectedTile = bMap.idx;
    this.baseMaps = [
      {id: 0, name: "Maxar Satelital", description: "Mapa Satelital de Maxar", url: "https://api.maxar.com/streaming/v1/ogc/wms?", img: "assets/img/basemaps/satelital.jpeg"},
      {id: 1, name: "OSM", description: "Mapa de OpenStreetMap", url: "http://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", img: "assets/img/basemaps/osm.jpeg"},
      {id: 2, name: "Carto Dark", description: "Mapa Oscuro de CARTO", url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png", img: "assets/img/basemaps/cartoDark.jpeg"},
      {id: 3, name: "Carto Light", description: "Mapa Claro de CARTO", url: "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png", img: "assets/img/basemaps/cartoLight.jpeg"},
      {id: 4, name: "Google Satelital", description: "Mapa Satelital de Google", url: "http://{s}.google.com/vt/lyrs=s,h&x={x}&y={y}&z={z}", img: "assets/img/basemaps/satelital.jpeg"},
      {id: 5, name: "Google Street", description: "Mapa Calles de Google", url: "http://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}", img: "assets/img/basemaps/googleStreet.jpeg"}
    ]
  }

  public selectBmap(bMap: any, index: number) {
    this.map.removeLayer(this.bMapLayer);
    let sdomains = [];
    if (bMap.id == 1) {sdomains = ['a', 'b', 'c']}
    else {sdomains = ['mt0', 'mt1', 'mt2', 'mt3']}
    
    if (bMap.id == 0) {
      const mapOptions = {
        maxar_api_key: 'NDY4ZWM4ODUtYTMxNC00NmVmLWJmZTgtZWViYzBiZDRlNTAw',
        layers: "Maxar:Imagery",
        maxZoom: 22,
        zIndex: -1
      };
      this.bMapLayer = L.tileLayer.wms(bMap.url,mapOptions)
    } else {
      this.bMapLayer = L.tileLayer(bMap.url, {
        detectRetina: true,
        maxZoom: 22,
        zIndex: -1,
        //maxNativeZoom: 19,
        subdomains: sdomains,
      })      
    }
    this.bMapLayer.addTo(this.map);
    this.selectedTile = index;
    this.mapService.setbMapLayer(this.bMapLayer, index);
    
  }
  
}
