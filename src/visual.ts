import {Composite } from "matter-js";
import { Func } from '../core/func';
import { Canvas } from '../webgl/canvas';
import { Object3D, Mesh, Color, PlaneGeometry, BufferAttribute, OrthographicCamera, ShaderMaterial, Texture, FrontSide } from 'three';
import { Conf } from '../core/conf';
import { Util } from '../libs/util';
import { BaseMeshShader } from "../glsl/baseMeshShader";
import { Capture } from "../webgl/capture";
import { Blur } from "../webgl/blur";
import { Particle } from "./particle";

export class Visual extends Canvas {

  private _con: Object3D;

  private _blurCap: Capture
  private _blur:Array<Blur> = []
  private _blurCamera:OrthographicCamera
  private _pt:Particle

  private _mesh:Mesh;
  private _geo:PlaneGeometry;

  private _isBg:boolean = false

  constructor(opt: any) {
    super(opt);

    this._isBg = this.el.classList.contains('-bg')

    this._con = new Object3D()
    this.mainScene.add(this._con)

    // ブラーかけるやつ
    this._blurCap = new Capture()
    for(let i = 0; i < 1; i++) {
      const b = new Blur()
      this._blur.push(b)
    }
    this._blurCamera = this._makeOrthCamera()

    // パーティクル
    this._pt = new Particle()
    this._blurCap.add(this._pt)

    // うにょうにょさせるMesh
    this._geo = new PlaneGeometry(1, 1, Conf.instance.COLUMNS - 1, Conf.instance.ROWS - 1)
    this._mesh = new Mesh(
      this._geo,
      new ShaderMaterial({
        vertexShader:BaseMeshShader.vertexShader,
        fragmentShader:BaseMeshShader.fragmentShader,
        transparent:true,
        side:FrontSide,
        depthTest:false,
        // wireframe: !this._isBg,
        uniforms:{
          tex:{value:this._blur[this._blur.length - 1].getTexture()},
          colorA:{value:new Color(Conf.instance.COLOR_LIST[0])},
          colorB:{value:new Color(Conf.instance.COLOR_LIST[1])},
          colorC:{value:new Color(Conf.instance.COLOR_LIST[3])},
          bgRate:{value: this._isBg ? 1 : 0},
        }
      })
    );
    this._con.add(this._mesh);

    this._resize()
  }


  public updatePos(stack:Composite): void {
    const offsetX = -this.renderSize.width * 0.5
    const offsetY = this.renderSize.height * 0.5

    const num = this._mesh.geometry.attributes.position.count
    const arr = new Float32Array(num * 3)
    const arr2 = new Float32Array(num * 3)

    const offset = this._isBg ? 0.15 : 1

    stack.bodies.forEach((val,i) => {
      const key = i * 3;
      const bodyPos = val.position;
      arr[key + 0] = bodyPos.x + offsetX
      arr[key + 1] = bodyPos.y * -1 + offsetY
      arr[key + 2] = Util.clamp(Math.abs(val.velocity.x * val.velocity.y), 0, 1)

      arr2[key + 0] = Math.abs(val.velocity.x) * offset;
      arr2[key + 1] = Math.abs(val.velocity.y) * offset;
      arr2[key + 2] = 0;
    })

    this._mesh.geometry.setAttribute('position', new BufferAttribute(arr, 3));
    this._mesh.geometry.setAttribute('rate', new BufferAttribute(arr2, 3));
  }


  protected _update(): void {
    super._update()

    if (this.isNowRenderFrame()) {
      this._render()
    }
  }


  private _render(): void {
    if(this._c % 4 == 0) this._renderBlur()
    
    const bgColor = new Color(0x000000)
    this.renderer.setClearColor(bgColor, 0)
    this.renderer.render(this.mainScene, this.cameraOrth)
  }

  private _renderBlur():void {
    const sw = this.renderSize.width
    const sh = this.renderSize.height

    this.renderer.setClearColor(0xffffff, 0)
    this._blurCap.render(this.renderer, this._blurCamera)

    
    // ブラー適応
    const bw = sw * Conf.BLUR_SCALE
    const bh = sh * Conf.BLUR_SCALE
    this._blur.forEach((val,i) => {
        const t:Texture = i == 0 ? this._blurCap.texture() : this._blur[i-1].getTexture()
        val.render(bw, bh, t, this.renderer, this._blurCamera, 100)
    })
  }


  public isNowRenderFrame(): boolean {
    if(this._isBg) {
      return this._c % 2 == 0
    } else {
      return this.isRender
    }
  }


  _resize(): void {
    super._resize();

    const w = Func.sw();
    const h = Func.sh();

    this.renderSize.width = w;
    this.renderSize.height = h;

    this._updateOrthCamera(this.cameraOrth, w, h);
    this._updatePersCamera(this.cameraPers, w, h)
    this._updateOrthCamera(this._blurCamera, w * Conf.BLUR_SCALE, h * Conf.BLUR_SCALE)

    let pixelRatio: number = window.devicePixelRatio;
    // pixelRatio = 0.1
    if(this._isBg) pixelRatio = 0.5

    this._blurCap.setSize(w * Conf.BLUR_SCALE, h * Conf.BLUR_SCALE)

    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(w, h);
    this.renderer.clear();
  }

}
