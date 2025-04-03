import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { MapService } from "../../core/services/map/map.service";
import * as L from 'leaflet';
import 'leaflet-draw';
import { TitleBarComponent } from "../../shared/components/title-bar/title-bar.component";
import { MatExpansionModule } from '@angular/material/expansion';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatRadioModule } from '@angular/material/radio'
import { NgFor } from '@angular/common';
import { NgIf } from '@angular/common';

import { NgxSpinnerModule } from "ngx-spinner";
import { NgxSpinnerService } from "ngx-spinner";

const iconRetinaUrl = 'assets/marker-icon-2x.png';
const iconUrl = 'assets/marker-icon.png';
const iconUrlRed = '../assets/img/marker-icon-red.png';
const iconUrlGreen = '../assets/img/marker-icon-green.png';
const shadowUrl = 'assets/marker-shadow.png';

const iconDefault = L.icon({
  iconRetinaUrl,
  iconUrl,
  shadowUrl,
  iconSize: [16, 26],
  iconAnchor: [10, 28],
  shadowSize: [30, 30]
});

const iconSelected = L.icon({
  iconRetinaUrl: iconUrlRed,
  iconUrl: iconUrlRed,
  shadowUrl,
  iconSize: [16, 26],
  iconAnchor: [10, 28],
  shadowSize: [30, 30]
});

const iconLayerSelected = L.icon({
  iconRetinaUrl: iconUrlGreen,
  iconUrl: iconUrlGreen,
  shadowUrl,
  iconSize: [16, 26],
  iconAnchor: [10, 28],
  shadowSize: [30, 30]
});

L.Marker.prototype.options.icon = iconDefault;

@Component({
  selector: 'app-draw',
  standalone: true,
  imports: [NgIf, TitleBarComponent, MatExpansionModule, MatGridListModule, MatRadioModule, NgFor, NgxSpinnerModule],  
  templateUrl: './draw.component.html',
  styleUrl: './draw.component.scss'
})
export class DrawComponent implements OnInit, OnDestroy {
  readonly panelOpenState = signal(false);
  isMinimized: boolean = false;
  drawControl: any;
  element: any;

  private map!: L.Map;
  private catLayers: any = {};
  private layers: any;
  private auxLayers: any = [];
  private dataLayer: any;
  private activeLayer: any;
  private selected: any = null;

  workSpaces: any = [];

  constructor(
    private mapService: MapService,
    private spinner: NgxSpinnerService
  ) { }

  ngOnInit(): void {
    this.map = this.mapService.getMap();
    this.catLayers = this.mapService.getCatLayers();
    this.setupDraw(this.catLayers);
  }

  ngOnDestroy(): void {
    if (this.activeLayer){
      if (this.activeLayer.geometry != "Point"){
        this.activeLayer.setStyle({
          'color': '#34495e',
          'fillColor':'#34495e'
        })
      } else {
        this.activeLayer.eachLayer(function(point: any){
          point.setIcon(iconDefault)
        });
      }
      this.removeDrawControl();
      this.activeLayer.off('click');    
    }    
  }

  onMinimize() {
    this.isMinimized = true;
  }
  onMaximize() {
    this.isMinimized = false;
  }

  onClose() {
    this.element = document.getElementById('bdibujar')
    this.element.className = 'widgetButton'
  }    

  setupDraw(catLayers: any) {

    for (const [workSpace, layrs] of Object.entries(catLayers)) {
      this.layers = layrs
      this.auxLayers = []
      for (const [layer, data] of Object.entries(this.layers)) {
        this.dataLayer = data
        let lyr = {
          name: layer,
          state: false,
          enabled: this.dataLayer.state 
        }
        this.auxLayers.push(lyr);
      }
      let wSpace = {
        name: workSpace,
        layers: this.auxLayers
      }
      this.workSpaces.push(wSpace)
    }
  }  

  public selectLayer(wSpace: any, layer: any, index: number) {
    this.spinner.show();
    if (this.activeLayer){
      if (this.activeLayer.geometry != "Point"){
        this.activeLayer.setStyle({
          'color': '#34495e',
          'fillColor':'#34495e'
        })
      } else {
        this.activeLayer.eachLayer(function(point: any){
          point.setIcon(iconDefault)
        });
      }
      this.activeLayer.off('click');    
      this.removeDrawControl();
    }
    
    this.activeLayer = this.catLayers[wSpace.name][layer.name]; 
    this.map.fitBounds(this.activeLayer.getBounds());

    var drawnFeatures = new L.FeatureGroup();
    this.map.addLayer(drawnFeatures);

    if(this.activeLayer.geometry != "Point"){
      this.activeLayer.setStyle({
        'color': '#2eaa23',//'#93b3f1',
        'fillColor':'#2eaa23'//'#93b3f1'
      });
      this.activeLayer.bringToFront()  
      
      if(this.activeLayer.geometry === "MultiPolygon"){
        this.drawControl = new L.Control.Draw({
          position: 'topleft',
          draw: {
            marker: false,
            polyline: false,
            polygon: {
              showLength: true,
              allowIntersection: false, 
              drawError: {
                  color: '#fd1303',
                  message: '<strong>Error!<strong> no es posible dibujar esta linea!' 
              },
              shapeOptions: {
                  //color: '#bada55',
                  weight: 2
              },
            },
            circle: false,
            rectangle: false,
            circlemarker: false,
  
          },
          edit: {
            featureGroup: drawnFeatures,
            remove: true
          }
        });  
      } else {
        this.drawControl = new L.Control.Draw({
          position: 'topleft',
          draw: {
            marker: false,
            polyline: {
              shapeOptions: {
                color: '#fd1303',
                weight: 2
              }
            },
            polygon: false,
            circle: false,
            rectangle: false,
            circlemarker: false,
          },
          edit: {
            featureGroup: drawnFeatures,
            remove: true
          }
        });  
      }
    } else {
      this.activeLayer.eachLayer(function(point: any){
        point.setIcon(iconLayerSelected)
      });
      this.drawControl = new L.Control.Draw({
        position: 'topleft',
        draw: {
          marker: {
            icon: iconDefault
          },
          polyline: false,
          polygon: false,
          circle: false,
          rectangle: false,
          circlemarker: false,

        },
        edit: {
          featureGroup: drawnFeatures,
          remove: true
        }
      });
    }
    this.map.addControl(this.drawControl);
    this.map.on("draw:created", function(e: any){
      var layer = e.layer;
      layer.bindPopup(`<p>${JSON.stringify(layer.toGeoJSON())}</p>`)
    });
    this.map.on("draw:edited", function(e: any){
      console.log(e);
      var layers = e. layers;
      layers.eachLayer(function(layer: any){
        console.log(layer);
      })
    })

    setTimeout(() => {
      this.spinner.hide();
    }, 500);
  }    

  removeDrawControl() {
    if (this.map && this.drawControl) {
      this.map.removeControl(this.drawControl);
      this.drawControl = null;
    }
  }  
}