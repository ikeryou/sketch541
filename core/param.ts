import GUI from 'lil-gui';
import Stats from 'three/examples/jsm/libs/stats.module.js';
import { Conf } from './conf';
import { Update } from '../libs/update';

export class Param {
  private static _instance: Param;

  private _dat: any;
  private _stats: any;
  private _debug: HTMLElement | any

  public main = {
    bg:{value:0x000000, type:'color'},
  }

  public bg = {
    speed:{value:100, min:0, max:100, use:true},
    distortion:{value:10, min:0, max:200, use:false},
    brightness:{value:20, min:-100, max:100, use:true},
    contrast:{value:40, min:0, max:100, use:true},
    rate:{value:100, min:0, max:100, use:true},
  }

  public underKV:any = {
    moveXSpeed:{value:50, min:0, max:200},
    moveXRandom:{value:0, min:0, max:100},
    sizeNoise:{value:70, min:0, max:100},
    allSize:{value:300, min:10, max:3000},
    speed:{value:170, min:0, max:200, use:false},
    range:{value:200, min:0, max:200},
    interval:{value:120, min:0, max:200, use:false},
    x:{value:30, min:0, max:100, use:false},
    y:{value:100, min:0, max:100, use:false},
    nx:{value:211.5, min:0, max:300},
    ny:{value:1230, min:0, max:1230},
    nz:{value:50, min:0, max:100},
    powerRatio:{value:75, min:0, max:99},
    prOffset:{value:100, min:0, max:100, use:false},
    zure:{value:30, min:0, max:100, use:true},
    yoko:{value:false},
    cross:{value:false},
}


  constructor() {
    if (Conf.FLG_PARAM) {
      this.makeParamGUI();
    }

    if(Conf.FLG_DEBUG_TXT) {
      this._debug = document.createElement('div')
      this._debug.classList.add('l-debug')
      document.body.appendChild(this._debug)
    }

    if (Conf.FLG_STATS) {
      this._stats = new Stats();
      document.body.appendChild(this._stats.domElement);
    }

    Update.instance.add(() => {
      this._update();
    });
  }

  private _update(): void {
    if (this._stats != undefined) {
      this._stats.update();
    }
  }

  public static get instance(): Param {
    if (!this._instance) {
      this._instance = new Param();
    }
    return this._instance;
  }

  public makeParamGUI(): void {
    if (this._dat != undefined) return;

    this._dat = new GUI();
    this._add(this.bg, 'bg');
    // this._add(this.underKV, 'front');
  }

  private _add(obj: any, folderName: string): void {
    const folder = this._dat.addFolder(folderName);
    for (var key in obj) {
      const val: any = obj[key];
      if (val.use == undefined || val.use == true) {
        if (val.type == 'color') {
          folder.addColor(val, 'value').name(key);
        } else {
          if (val.list != undefined) {
            folder.add(val, 'value', val.list).name(key);
          } else {
            folder.add(val, 'value', val.min, val.max).name(key);
          }
        }
      }
    }
  }

  public addDebug(t: string): void {
    if(this._debug != undefined) {
      console.log(t)
      this._debug.innerHTML += t + '<br>'
    }
  }

  public setDebug(t: string): void {
    if(this._debug != undefined) {
      this._debug.innerHTML = t
    }
  }
}
