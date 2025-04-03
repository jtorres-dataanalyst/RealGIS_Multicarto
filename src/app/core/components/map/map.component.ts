import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BasemapComponent } from "../../../widgets/basemap/basemap.component"
import { LayersComponent } from "../../../widgets/layers/layers.component"
import { PrintComponent } from "../../../widgets/print/print.component"
import { FullscreenComponent } from "../../../widgets/fullscreen/fullscreen.component"
import { DrawComponent } from "../../../widgets/draw/draw.component"
import { EditableComponent } from "../../../widgets/editable/editable.component"
import * as L from 'leaflet';

import "../../../../../node_modules/leaflet.zoomhome/dist/leaflet.zoomhome.js";
import "../../../../../node_modules/leaflet.coordinates/dist/Leaflet.Coordinates-0.1.5.src.js";

import { MiniMap } from 'leaflet-control-mini-map';
import { NgIf } from '@angular/common';
import { ComponentType } from '@angular/cdk/portal';
import { environment } from '../../../../enviroments/enviroment';

import { MatDialog } from "@angular/material/dialog";
import { MatTooltipModule } from '@angular/material/tooltip';

import { MapService } from "../../services/map/map.service";
import { GeoserverService } from "../../services/geoserver/geoserver.service";

import { NgxSpinnerModule } from "ngx-spinner";
import { NgxSpinnerService } from "ngx-spinner";

const iconRetinaUrl = 'assets/marker-icon-2x.png';
const iconUrl = 'assets/marker-icon.png';
const shadowUrl = 'assets/marker-shadow.png';
const iconDefault = L.icon({
  iconRetinaUrl,
  iconUrl,
  shadowUrl,
  iconSize: [16, 26],
  iconAnchor: [10, 28],
  shadowSize: [30, 30]
});
L.Marker.prototype.options.icon = iconDefault;

@Component({
  selector: 'app-map',
  standalone: true,
  imports: [NgIf, MatTooltipModule, CommonModule, NgxSpinnerModule],
  templateUrl: './map.component.html',
  styleUrl: './map.component.scss'
})

export class MapComponent implements OnInit {
  projectEnvironment = environment;
  isDialogOpened: boolean = false;
  isMinimap: boolean = this.projectEnvironment.widgets.miniMap;
  workSpaces: any = this.projectEnvironment.workSpaces;
  element: any;
  nWspaces: any = this.workSpaces.length;
  
  private map!: L.Map;
  private bMapLayer!: L.TileLayer;
  private featureGroup!: L.FeatureGroup;
  private catLayers: any = [];

  nLayers: any = 0;
  nLayersLoaded:any = 0;

  baseMapGallery: ComponentType<any> = BasemapComponent;
  layerList: ComponentType<any> = LayersComponent;
  print: ComponentType<any> = PrintComponent;
  fullscreen: ComponentType<any> = FullscreenComponent;
  draw: ComponentType<any> = DrawComponent;
  editable: ComponentType<any> = EditableComponent;

  position = {
    topRight: { top: '75px', right: '60px' },
    bottomRight: { bottom: '60px', right: '110px' },
    topLeft: { top: '75px', left: '150px' },
    bottomLeft: { bottom: '60px', left: '20px' },
    middleLeft: { left: '20px' },
    top: { top: '75px' },
    pos1: { top: '80px', left: '80px' },
    pos2: { top: '80px', left: '110px' },
    pos3: { top: '80px', left: '140px' },
    pos4: { top: '80px', left: '170px' },
    pos5: { top: '80px', left: '200px' },
    pos6: { top: '80px', left: '230px' }
  };

  constructor(
    protected mapService: MapService,
    protected geoServerService: GeoserverService,
    protected dialog: MatDialog,
    private spinner: NgxSpinnerService
  ) {}

  async ngOnInit() {
    this.initializeMap();
    this.addBaseMap();
    this.spinner.show();
    await this.setupLayers()
  }

  private setupLayers(){
    return new Promise(() => {
      this.workSpaces.forEach(async (workSpace: string) => {
        this.catLayers[workSpace] = {}
        await this.addLayers(workSpace)
      })   
      this.mapService.setCatLayers(this.catLayers);
    })
  }  

  private initializeMap(): void {
    let initMat = this.mapService.getInit();
    this.map = L.map('map', {
      editable: true,
      zoomControl: initMat.zoomControl,
      zoomSnap: initMat.zoomSnap,
      preferCanvas: initMat.preferCanvas,
    }).setView([initMat.latitude, initMat.longitude], initMat.zomeLevel).on('zoomend',  () => {  
    });        
    this.featureGroup = L.featureGroup().addTo(this.map);
  }  

  private addBaseMap(){
    const baseMapURl = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
    this.bMapLayer = L.tileLayer(baseMapURl, {
      maxZoom: 22,
      subdomains: ['a', 'b', 'c']
    })
    this.bMapLayer.addTo(this.map);
    this.mapService.setbMapLayer(this.bMapLayer, 1);

    L.control.scale({
      imperial: false
    }).addTo(this.map);

    var osmUrl='http://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    var osm = L.tileLayer(osmUrl, {minZoom: 0, maxZoom: 6});
    if (this.isMinimap) {
      new MiniMap(osm, { toggleDisplay: true, width: 130, height: 130}).addTo(this.map);
    }
    L.control.coordinates({position: 'bottomleft', enableUserInput: false}).addTo(this.map);      
    L.Control.zoomHome({position: 'bottomleft'}).addTo(this.map);
  }

  private addLayers(workSpace: string){
    return new Promise(async () => {
      let lyrs = await this.geoServerService.getLayers(workSpace);
      if (lyrs){
        let layers = lyrs.map((o:{name: any}) => o.name);
        await this.addLayersWFS(workSpace, layers)
        //await this.addLayersWMS(workSpace, layers)
      }
    })
  }

  private addLayersWFS(workSpace: string, layers: any){
    return new Promise(() => {
      this.nLayers = layers.length;
      layers.forEach(async (layer: string) => {    
        this.geoServerService.getTitleLayer(workSpace, layer).subscribe(async (layerDescribe: { featureType: { title: any; }; }) => {
          const title = layerDescribe.featureType.title;
          if (await this.addLayerWFS(workSpace, layer, title)){
            this.nLayers = this.nLayers - 1;
            if (this.nLayers < 1) {  
              this.mapService.setFeatureGroup(this.featureGroup);
              this.mapService.setMap(this.map);     
            }      
          }; 
        });     
      });
    })
  }
  
  private addLayersWMS(workSpace: string, layers: any){
    return new Promise(() => {
      let nLayers = layers.length;
      layers.forEach(async (layer: string) => {
        this.geoServerService.getTitleLayer(workSpace, layer).subscribe(async (layerDescribe: { featureType: { title: any; }; }) => {
          const title = layerDescribe.featureType.title;
          if (await this.addLayerWMS(workSpace, layer, title)){
            nLayers = nLayers - 1;
            if (nLayers < 1) {
              this.mapService.setFeatureGroup(this.featureGroup);
              this.mapService.setMap(this.map);   
            }      
          };        
        });
      });
    })
  }  

  private async addLayerWFS(workSpace:string, layer:string, title:string){
    try{
      const data = await this.geoServerService.getLayerWFS(workSpace, layer);
      if (data) {
        this.setLoadEventWFS();
        var geometry = data[0].geometry.type;
        var dataLayer = L.geoJSON(data, {
          style: {
            fillColor:'#34495e', 
            color: '#34495e',
            weight: 1
          }
        })
        .addTo(this.featureGroup);
        this.catLayers[workSpace][title] = dataLayer;
        this.catLayers[workSpace][title]['state'] = true;
        this.catLayers[workSpace][title]['geometry'] = geometry;
      }  
    } catch (error) {
      console.error('Error al cargar la capa espacial WFS:', error);
    }
    return 1
  }

  private async addLayerWMS(workSpace:string, layer:string, title:string){
    try {
      const data = await this.geoServerService.getLayerWMS(workSpace, layer);      
      if (data) {
        this.setLoadEventWMS(data);
        data.addTo(this.featureGroup); 
        this.catLayers[workSpace][title] = data;
        this.catLayers[workSpace][title]['state'] = true;
      }
    } catch (error) {
      console.error('Error al cargar la capa espacial WMS:', error);
    }
    return 1
  }

  setLoadEventWMS(layer: any) {
    this.nLayers++;
    layer.on("load", () => {
      this.nLayersLoaded++;
      if (this.nLayersLoaded == this.nLayers) {
        this.spinner.hide();
      }
    });
  }

  setLoadEventWFS() {
    console.log(this.nLayers)
    console.log(this.nLayersLoaded)
    this.nLayers++;
    this.map.on("layeradd", () => {
      this.nLayersLoaded++;
      if (this.nLayersLoaded == this.nLayers) {
        this.spinner.hide();
      }
    });
  }

  openDialog(id_button: string, id: string, component: ComponentType<unknown>, position?: {}, data?: any, afterClosed?: any) {
    if (!document.getElementById(id)) {
      this.dialog.open(component, { id: id, autoFocus: false, hasBackdrop: false, position: position, data: data }).afterClosed().subscribe(() => {
        if (afterClosed) {
          this.isDialogOpened = false;
        }
      });
      this.element = document.getElementById(id_button)
      this.element.className = 'widgetButtonSelected'

    } else {
      this.dialog.getDialogById(id)?.close()
      this.element = document.getElementById(id_button)
      this.element.className = 'widgetButton'
    }
  }

}
