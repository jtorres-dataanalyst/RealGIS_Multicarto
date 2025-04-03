export const environment = {
    production: true,
    mapInit: {
        latitude: 8.9417,
        longitude: -75.4434,
        zomeLevel: 14.2,
        zoomControl: false,
        preferCanvas: true,
        zoomSnap: 0.1
    },
    geoServerURL: 'http://50.16.106.18:8080/geoserver/',
    workSpaces: ['ws_multicarto'],
    widgets: {
        baseMapGallery: true,
        layerList: true,
        draw: true,
        editable: true,
        print: false,
        fullscreen: false,
        miniMap: false
    }
  };