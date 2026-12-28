#version 300 es
// Packs an RGB picture (0..1, BT.709) as 10-bit limited-range YUV 4:2:0, 12 samples in 16 bytes.
// Draw it into a picture of 4 bytes a pixel (DRM AR24), width / 3 pixels wide (rounded up to 4):
//   colour = 0: Y, full height      colour = 1: U and V in turn, half height
// ASSUMPTION: the lowest bits come first and the 8 bits left over are on top. Nobody has seen yet
// which order the picture chip wants.
precision highp float;
precision highp int;
uniform highp sampler2D picture;
uniform int colour;
uniform vec2 pixel;
uniform int exact;
vec3 at(ivec2 p) { return clamp(texelFetch(picture, p, 0).rgb, 0.0, 1.0); }
out vec4 color;
const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);
uint luma(int x, int y) {
    return uint(64.5 + 876.0 * dot(clamp(texelFetch(picture, ivec2(x, y), 0).rgb, 0.0, 1.0), LUMA));
}
uvec2 chroma(int pair, int y) {
    vec3 c;
    ivec2 p = ivec2(pair, y) * 2;
    if (exact == 1)
        c = (at(p) + at(p + ivec2(1, 0)) + at(p + ivec2(0, 1)) + at(p + ivec2(1, 1))) * 0.25;
    else
        c = clamp(texture(picture, vec2(p + 1) * pixel).rgb, 0.0, 1.0);
    return uvec2(512.5 + 896.0 * (c.br - dot(c, LUMA)) / vec2(1.8556, 1.5748));
}
void main() {
    ivec2 at = ivec2(gl_FragCoord.xy);
    int first = at.x * 3, part = at.x & 3;
    uvec4 v;
    if (colour == 0) {
        v = uvec4(luma(first, at.y), luma(first + 1, at.y), luma(first + 2, at.y), 0u);
        if (part != 3)
            v.w = luma(first + 3, at.y);
    } else {
        int pair = first >> 1;
        uvec2 a = chroma(pair, at.y), b = chroma(pair + 1, at.y);
        if ((first & 1) == 0)
            v = uvec4(a, b);
        else
            v = uvec4(a.y, b, part == 3 ? 0u : chroma(pair + 2, at.y).x);
    }
    uint off = uint(part) * 2u;
    uint word = v.x >> off | v.y << (10u - off) | v.z << (20u - off);
    if (part != 3)
        word |= v.w << (30u - off);
    color = vec4((uvec4(word) >> uvec4(16u, 8u, 0u, 24u)) & 255u) / 255.0;
}
