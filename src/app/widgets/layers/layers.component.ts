import { Component, OnInit, signal, inject, OnDestroy } from '@angular/core';
import { TitleBarComponent } from "../../shared/components/title-bar/title-bar.component";
import { MatExpansionModule } from '@angular/material/expansion';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MapService } from '../../core/services/map/map.service';
import { NgFor } from '@angular/common';
import * as L from 'leaflet';

import { NgxSpinnerModule } from "ngx-spinner";
import { NgxSpinnerService } from "ngx-spinner";
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-layers',
  standalone: true,
  imports: [TitleBarComponent, MatExpansionModule, MatGridListModule, MatCheckboxModule, NgFor, NgxSpinnerModule],
  templateUrl: './layers.component.html',
  styleUrl: './layers.component.scss',
})
export class LayersComponent implements OnInit, OnDestroy {
  readonly panelOpenState = signal(false);
  isMinimized: boolean = false;
  element: any;
  workSpaces: any = [];
  dialog = inject(MatDialog);

  private map!: L.Map;
  private layerGroup!: L.LayerGroup;
  private layer!: L.Layer;
  private catLayers: any = {};
  private layers_: any;
  private dataLayer: any;
  private auxLayers: any = [];

  constructor(
    protected mapService: MapService,
    private spinner: NgxSpinnerService) 
    { 

  }  

  ngOnInit(): void {
    this.map = this.mapService.getMap();
    this.catLayers = this.mapService.getCatLayers(); 
    this.setupLayers(this.catLayers);
  }

  onMinimize() {
    this.isMinimized = true;
  }
  onMaximize() {
    this.isMinimized = false;
  }
  
  onClose() {
    this.element = document.getElementById('blistacapas')
    this.element.className = 'widgetButton'
  }  

  public setupLayers(catLayers: any){
    for (const [workSpace, layers] of Object.entries(catLayers)) {
      this.layers_ = layers
      this.auxLayers = []
      for (const [layer, data] of Object.entries(this.layers_)) {
        this.dataLayer = data
        let lyr = {
          name: layer,
          state: this.dataLayer.state 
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

  public sateLayer(state: boolean, wSpace: any, layer: any, index: number) {
    this.spinner.show();
    this.layer = this.catLayers[wSpace.name][layer.name]
    this.catLayers[wSpace.name][layer.name].state = state

    if (document.getElementById('DialogEditable')) {
      this.dialog.getDialogById('DialogEditable')?.close();    
      this.element = document.getElementById('beditar')
      this.element.className = 'widgetButton'
    }    

    if (state){
      setTimeout(() => {
        this.spinner.hide();
      }, 500);
      this.map.addLayer(this.layer)
    } else {
      setTimeout(() => {
        this.spinner.hide();
      }, 500);      
      this.map.removeLayer(this.layer)
    }    
  }  

  ngOnDestroy(): void {
    this.mapService.setCatLayers(this.catLayers);
  }

}