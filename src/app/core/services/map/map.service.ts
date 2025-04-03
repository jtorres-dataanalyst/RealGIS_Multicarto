import { Injectable } from '@angular/core';
import { environment } from '../../../../enviroments/enviroment'
import * as L from 'leaflet';

@Injectable({
  providedIn: 'root'
})
export class MapService {
  map: any;
  layer: any;
  controls: any;
  bMapLayer: any = {};
  layerGroup: any = {};
  featureGroup: any = {};
  layers: any = {};
  bounds: any;
  workSpaces: any;
  mapInit: any = environment.mapInit;

  constructor() { }

  setMap(map: L.Map) {
    this.map = map;
  }

  setControls(controls: L.Control.Layers) {
    this.controls = controls;
  }  

  setCatLayers(layers: any) {
    this.layers = layers;
  }
  
  setWorkSpaces(workSpaces: any) {
    this.workSpaces = workSpaces;
  }  

  setBounds(bounds: L.LatLngBounds) {
    this.bounds = bounds;
  }

  setbMapLayer(layer: L.Layer, index: number) {
    this.bMapLayer = {lyr: layer, idx:index};
  }

  setLayer(layer: L.Layer) {
    this.layer = layer;
  }

  setLayerGroup(layerGroup: L.LayerGroup) {
    this.layerGroup = layerGroup;
  }

  setFeatureGroup(featureGroup: L.FeatureGroup) {
    this.featureGroup = featureGroup;
  }  

  getMap() {
    return this.map;
  }  

  getControls() {
    return this.controls;
  }    

  getCatLayers() {
    return this.layers;
  }

  getWorkSpaces() {
    return this.workSpaces;
  }  

  getBounds() {
    return this.bounds;
  }    

  getLayer() {
    return this.layer;
  }  

  getbMapLayer() {
    return this.bMapLayer;
  }    

  getInit() {
    return this.mapInit;
  }

  getLayerGroup() {
    return this.layerGroup;
  }

  getFeatureGroup() {
    return this.featureGroup;
  }  
}
