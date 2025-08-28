const BaseMeshShader = {
  uniforms: {},

  vertexShader: /* glsl */ `
    uniform vec3 colorA;
    uniform vec3 colorB;
    uniform vec3 colorC;

    attribute vec3 rate;

    varying vec3 vColor;
    varying vec2 vUv;

    void main(){
      vUv = uv;
      vColor = mix(mix(colorA, colorB, rate.x), colorC, rate.y);

      vec3 p = vec3(position.x, position.y, 0.0);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }`,

  fragmentShader: /* glsl */ `
    uniform sampler2D tex;
    uniform float bgRate;
    varying vec3 vColor;

    varying vec2 vUv;

    void main(void) {
      vec4 dest = texture2D(tex, vUv);
      vec3 dest2 = vec3(vColor.r, vColor.r, vColor.g);
      dest.rgb *= dest2.rgb;
      // dest.a *= vColor.r * vColor.r;
      dest.rgb = mix(dest.rgb, dest2.rgb, clamp(pow(vColor.r * 0.4, 2.0), 0.0, 1.0));


      dest.rgb += mix(vec3(2.0, 2.0, 0.0), vec3(0.0, 0.0, 0.0), bgRate);

      // 黒い部分は透過させたい
      if(dest.r > 0.1) {
        dest.a = mix(0.0, dest.a, bgRate);
      }

      if(vColor.r < 0.5) {
        dest.a *= mix(1.0, 0.0, bgRate);
      }

      gl_FragColor = dest;
    }`,
}

export { BaseMeshShader }
