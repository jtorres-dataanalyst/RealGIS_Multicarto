import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, throwError, firstValueFrom } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../../enviroments/enviroment'
import * as L from 'leaflet';

interface Layer {
  name: string;
  title: string;
}

@Injectable({
  providedIn: 'root'
})
export class GeoserverService {
  private baseURL = environment.geoServerURL;
  //private workSpace = environment.workSpace;
  //private baseURL = 'https://www.realidad5.com/geoserver/';
  //private baseURL = 'http://50.16.106.18:8080/geoserver/';
  //private baseURL = 'http://44.216.10.198:8443/geoserver/'
  //private baseURL = 'https://banistmo.realidad5.com/geoserver/' 
  
  constructor(
    private http: HttpClient,
  ) { 

  }

  async getLayers(workSpace: string) {
    const httpOptions = {
      headers: new HttpHeaders(
        { 
          'Access-Control-Allow-Origin': '*',
          'Content-Type': 'application/json; charset=utf-8',
          'Authorization': `Basic ` + btoa('admin:geoserver'),
        }
      )
    } 

    const geoserverUrl = this.baseURL + 'rest/workspaces/' + workSpace + '/layers.json';
    const response: any = await firstValueFrom(this.http.get(geoserverUrl,  httpOptions));
    if (response) {
      return response.layers.layer;
    }
    return null;
  }
  
  getDataStoreWS(workSpace: string): Observable<any> {
    const httpOptions = {
      headers: new HttpHeaders(
        { 
          'Access-Control-Allow-Origin': '*',
          'Content-Type': 'application/json; charset=utf-8',
          'Authorization': `Basic ` + btoa('admin:geoserver'),
        }
      )
    } 
    const geoserverUrl = this.baseURL + 'rest/workspaces/' + workSpace + '/datastores.json';
    return this.http.get<Layer[]>(geoserverUrl,  httpOptions );
  }

  getTitleLayer(workSpace: string, layer: string): Observable<any> {
    const httpOptions = {
      headers: new HttpHeaders(
        { 
          'Access-Control-Allow-Origin': '*',
          'Content-Type': 'application/json; charset=utf-8',
          'Authorization': `Basic ` + btoa('admin:geoserver'),
        }
      )
    } 
    const geoserverUrl = this.baseURL + 'rest/workspaces/' + workSpace + '/featuretypes/' + layer + '.json';
    return this.http.get<Layer[]>(geoserverUrl,  httpOptions );
  }  

  async getLayerWFS(workSpace: string, layer: string) {
    const params = {
      service: 'WFS',
      version: '2.0.0',
      request: 'GetFeature',
      typeName: workSpace + ':' + layer,
      outputFormat: 'application/json',
      srsName: 'EPSG:4326'
    };

    const geoserverUrl = this.baseURL + 'wfs';
    const url = `${geoserverUrl}?${new URLSearchParams(params)}`;
    
    try {
      const response: any = await firstValueFrom(this.http.get(url));
      if (response.features && response.features.length > 0) {
        return response.features;
      }
      return null;
    } catch (error) {
      console.error('Error al obtener la capa:', error);
      catchError(this.handleError)
    }
  }  

  async getLayerWMS(workSpace: string, layer: string) {
    const params = {
      layers: workSpace + ':' + layer,
      format: "image/png",
      transparent: true,
      version: '1.1.1',
      attribution: "",
      maxZoom: 22,
      tiled: true,
    };

    const geoserverUrl = this.baseURL + workSpace + "/wms?&request=GetMap";
    
    try {
      const response: any = L.tileLayer.wms(geoserverUrl, params);
      if (response) {
        return response;
      }
      return null;
    } catch (error) {
      console.error('Error al obtener la capa espacial (WMS):', error);
      throw error;
    }
  }
  
  async getFeatureWFS(workSpace: string, layer:string, feature:string, id: string) {
    const params = {
      service: 'WFS',
      version: '2.0.0',
      request: 'GetFeature',
      typeName: workSpace + ':' + layer,
      outputFormat: 'application/json',
      cql_filter: `${feature}=${id}`,
      srsName: 'EPSG:4326'

    };

    const geoserverUrl = this.baseURL + 'wfs';
    const url = `${geoserverUrl}?${new URLSearchParams(params)}`;
    
    try {
      const response: any = await firstValueFrom(this.http.get(url));
      if (response.features && response.features.length > 0) {
        return response.features[0];
      }
      return null;
    } catch (error) {
      console.error('Error al obtener el objeto espacial (WFS):', error);
      throw error;
    }
  }  

  async getFeatureWMS(workSpace: string, layer:string, feature:string, id: string) {
    const params = {
      layers: workSpace + ':' + layer,
      format: "image/png",
      transparent: true,
      version: '1.1.1',
      attribution: "",
      maxZoom: 22,
      tiled: true
    };

    const geoserverUrl = this.baseURL + workSpace + "/wms?&request=GetMap&CQL_FILTER=" + feature + "=%27" + id + "%27";
    
    try {
      const response: any = L.tileLayer.wms(geoserverUrl, params);
      if (response) {
        return response;
      }
      return null;
    } catch (error) {
      console.error('Error al obtener el objeto espacial (WMS):', error);
      throw error;
    }
  }  

  handleError(error: { error: { message: string; }; status: any; message: any; }) {
    let errorMessage = '';
    if (error.error instanceof ErrorEvent) {
      errorMessage = error.error.message;
    } else {
      errorMessage = `Codigo Error (API Geoserver): ${error.status}\nMessage: ${error.message}`;
    }
    window.alert(errorMessage);
    return throwError(errorMessage);
  }

}
