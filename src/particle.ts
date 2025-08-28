import { CircleGeometry, Mesh, ShaderMaterial } from "three"
import { MyObject3D } from "../webgl/myObject3D"
import { PtImageShader } from "../glsl/ptImageShader"
import { Func } from "../core/func"
import { Param } from "../core/param"
import { Util } from "../libs/util"

export class Particle extends MyObject3D {

    private _item: Mesh


    constructor() {
        super()

        this._item = new Mesh(
            new CircleGeometry(0.5, 32),
            new ShaderMaterial({
                vertexShader:PtImageShader.vertexShader,
                fragmentShader:PtImageShader.fragmentShader,
                transparent:true,
                uniforms:{
                    rate:{value:1},
                    time:{value:0},
                    brightness:{value:0},
                    contrast:{value:0},
                }
            })
        )
        this.add(this._item)

        this._resize()
    }


    // ---------------------------------
    // 更新
    // ---------------------------------
    protected _update():void {
        super._update()

        const scale = Func.sw()
        this._item.scale.set(scale, scale * 2, 1)

        const uni = this._getUni(this._item)
        uni.time.value += 0.0001 * Param.instance.bg.speed.value * 0.01
        uni.rate.value = Param.instance.bg.rate.value * 0.01

        const kake1 = Util.map(Math.sin(this._c * 0.05), 0, 2, -1, 1)
        const kake2 = Util.map(Math.cos(this._c * -0.03), 0, 1, -1, 1)

        uni.brightness.value = Param.instance.bg.brightness.value * 0.01 * kake1
        uni.contrast.value = Param.instance.bg.contrast.value * 0.01 * kake2
    }
}