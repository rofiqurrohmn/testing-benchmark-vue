/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue';
  const component: DefineComponent<{}, {}, any>;
  export default component;
}

declare module 'leaflet.heat' {
  import * as L from 'leaflet';
  namespace HeatLayer {
    interface Options {
      minOpacity?: number;
      maxZoom?: number;
      max?: number;
      radius?: number;
      blur?: number;
      gradient?: Record<number, string>;
    }
  }
  function heatLayer(latlngs: Array<[number, number, number?]>, options?: HeatLayer.Options): L.Layer;
  export = heatLayer;
}

interface Window {
  __mapModeReady: boolean;
  __filterApplied: boolean;
}
