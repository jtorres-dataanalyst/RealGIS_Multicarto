// Import Leaflet into L in case you want to reference Leaflet types
import * as L from 'leaflet';

// Declare the leaflet module so we can modify it
declare module 'leaflet' {

  // We want to alter the control namespace
  namespace Control {
    // Define minimal type information for the coordinates function
    function zoomHome(v: any);
    //function Draw(v: any);
  }

  namespace control {
    function coordinates(v: any);
  }

}