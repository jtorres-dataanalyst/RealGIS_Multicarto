import { Component, OnDestroy, OnInit, signal} from '@angular/core';
import { MapService } from "../../core/services/map/map.service";
import * as L from 'leaflet';
import 'leaflet-editable';
import { TitleBarComponent } from "../../shared/components/title-bar/title-bar.component";
import { MatExpansionModule } from '@angular/material/expansion';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatRadioModule } from '@angular/material/radio'
import { NgFor } from '@angular/common';

import { NgxSpinnerModule } from "ngx-spinner";
import { NgxSpinnerService } from "ngx-spinner";

import { NgIf } from '@angular/common';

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

@Component({
  selector: 'app-editable',
  standalone: true,
  imports: [NgIf, TitleBarComponent, MatExpansionModule, MatGridListModule, MatRadioModule, NgFor, NgxSpinnerModule],
  templateUrl: './editable.component.html',
  styleUrl: './editable.component.scss'
})
export class EditableComponent implements OnInit, OnDestroy {
  readonly panelOpenState = signal(false);
  isMinimized: boolean = false;
  element: any;

  private map!: L.Map;
  private selected: any = null; 
  private catLayers: any = {};
  private layers: any;
  private auxLayers: any = [];
  private dataLayer: any;
  private activeLayer: any;

  workSpaces: any = [];

  constructor(
    private mapService: MapService,
    private spinner: NgxSpinnerService
  ) { }

  ngOnInit(): void {
    this.map = this.mapService.getMap();
    this.catLayers = this.mapService.getCatLayers();
    this.setupEditable(this.catLayers);
  }

  onMinimize() {
    this.isMinimized = true;
  }
  onMaximize() {
    this.isMinimized = false;
  }
  
  onClose() {
    this.element = document.getElementById('beditar')
    this.element.className = 'widgetButton'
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
      this.activeLayer.off('click');    
      if (this.selected) {
        this.selected.disableEdit()
        this.selected.unbindPopup()
      }  
    }
  }
  
  setupEditable(catLayers: any) {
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
      if (this.selected) {
        this.selected.disableEdit()
      }  
    }
    this.activeLayer = this.catLayers[wSpace.name][layer.name]; 

    if(this.activeLayer.geometry != "Point"){
      this.activeLayer.setStyle({
        'color': '#2eaa23',//'#93b3f1',
        'fillColor':'#2eaa23'//'#93b3f1'
      });
      this.activeLayer.bringToFront()      
    } else {
      this.activeLayer.eachLayer(function(point: any){
        point.setIcon(iconLayerSelected)
      });
    }

    this.activeLayer.on('click', (e: { layer: any; }) => { 
      console.log('Feature Click')
      if (this.selected) {
        if (this.selected.feature.geometry.type != "Point"){
          this.selected.setStyle({
            'color': '#2eaa23',//'#93b3f1',
            'fillColor':'#2eaa23'//'#93b3f1'
          })
        } else {
          this.selected.setIcon(iconLayerSelected)
        }
        this.selected.disableEdit()
      }
      this.selected = e.layer
      if (this.selected.feature.geometry.type != "Point"){
        this.selected.bringToFront()
        this.selected.setStyle({
          'color': 'red',
          'fillColor':'red'
        })
      } else {
        this.selected.setIcon(iconSelected)
      }
      this.selected.enableEdit()
    });

    this.map.on("editable:editing", function(e: any){
      e.layer.bindPopup('<a href="data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(e.layer.toGeoJSON())) + ' "download="data.json">Descargar</a>')
    })    

    setTimeout(() => {
      this.spinner.hide();
    }, 500);
  }  

}
