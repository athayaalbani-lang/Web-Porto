import io
import json
import math
import struct
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "assets" / "packs"
W, H = 512, 768
PALETTES = [
    ("hacknusa-top-30", "HACKNUSA", "30", "TOP 30 TEAMS", "#102b2a", "#73eac0", "#d5a052", "medal"),
    ("tekra-third-place", "TEKRA", "III", "THIRD PLACE", "#25203c", "#c7a5ff", "#e0fa69", "diamond"),
    ("rainusa-php-trainer", "RAINUSA", "PHP", "TRAINER", "#183676", "#ff8d4f", "#e3efff", "terminal"),
    ("tryhards-ctf", "TRYHARDS", "CTF", "PARTICIPANT", "#151c13", "#d4ed62", "#799635", "pixels"),
    ("hacknusa-participation", "HACKNUSA", "HN", "PARTICIPATION", "#183132", "#9cddcc", "#e3a45e", "medal"),
]

def font(size, mono=False):
    names = ("consolab.ttf", "DejaVuSansMono-Bold.ttf") if mono else ("arialbd.ttf", "DejaVuSans-Bold.ttf")
    for name in names:
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            continue
    return ImageFont.load_default(size=size)

def artwork(pack, back=False):
    slug, name, mark, award, ink, foil, accent, motif = pack
    im = Image.new("RGB", (W, H), ink)
    draw = ImageDraw.Draw(im, "RGBA")
    cx, cy = W // 2, 376
    draw.polygon([(0, 80), (360, 0), (512, 135), (512, 298), (0, 510)], fill=(*rgb(foil), 30))
    draw.polygon([(0, 560), (512, 294), (512, 768), (172, 767)], fill=(1, 5, 14, 105))
    for x in range(-360, 700, 22):
        draw.line((x, H, x + 530, 0), fill=(*rgb(foil), 30), width=3)
    draw.rounded_rectangle((24, 89, 488, 675), 21, outline=(*rgb(foil), 155), width=3)
    draw.rounded_rectangle((35, 100, 477, 664), 16, outline=(*rgb(foil), 60), width=2)
    for x, y in [(57, 198), (453, 198), (57, 590), (453, 590)]:
        draw.polygon([(x,y-8),(x+8,y),(x,y+8),(x-8,y)], fill=accent)
    draw.text((cx,128), name, font=font(46,True), anchor="mm", fill="#ffffff")
    draw.line((68,164,444,164), fill=foil, width=2)
    if back:
        for ring in (70, 101, 126):
            draw.ellipse((cx-ring,cy-ring,cx+ring,cy+ring),outline=(*rgb(foil),120),width=3)
        draw.text((cx,cy), "AA", font=font(93,True), anchor="mm", fill=foil)
        draw.text((cx,553),"HALL OF FAME",font=font(30,True),anchor="mm",fill="#ffffff")
        x=175
        for i in range(33):
            bar=3+(i*7)%4
            draw.rectangle((x,579,x+bar,612),fill=accent)
            x+=bar+2
    else:
        if motif == "medal":
            draw.polygon([(176,437),(336,437),(366,547),(306,522),(256,550),(211,522),(151,547)],fill=accent)
            draw.ellipse((117,237,395,515),fill=ink,outline=foil,width=7)
            draw.ellipse((134,254,378,498),outline=(*rgb(accent),180),width=3)
            for ring in (152,163):
                draw.arc((cx-ring,cy-ring,cx+ring,cy+ring),197,315,fill=accent,width=3)
        elif motif == "diamond":
            for r, color in ((165,accent),(145,foil),(123,ink)):
                draw.polygon([(cx,cy-r),(cx+r,cy),(cx,cy+r),(cx-r,cy)], fill=ink, outline=color, width=4)
            for x in range(159,355,11):
                draw.line((x,324,x,430),fill=(*rgb(foil),75),width=2)
        elif motif == "terminal":
            draw.rounded_rectangle((90,242,431,525),30,fill=accent)
            draw.rounded_rectangle((80,227,418,505),24,fill=ink,outline=foil,width=7)
            draw.line((81,280,416,280),fill=foil,width=3)
            for x in (108,128,148):
                draw.ellipse((x,248,x+9,257),fill=foil)
            draw.text((357,457),">_",font=font(27,True),fill=accent)
        else:
            for row in range(21):
                for col in range(23):
                    value=(col*71+row*31+col*row*7)%101
                    if value<52:
                        draw.rectangle((84+col*15,219+row*15,90+col*15,225+row*15),fill=(*rgb(foil),44+value*3))
            draw.polygon([(122,314),(416,314),(380,449),(88,449)],fill=ink,outline=foil,width=4)
        label_size = 110 if len(mark) == 2 else 94
        draw.text((cx+3,cy+5),mark,font=font(label_size,True),anchor="mm",fill="#080d16")
        draw.text((cx,cy),mark,font=font(label_size,True),anchor="mm",fill=foil)
    draw.rounded_rectangle((65,607,447,648), 9, fill=(2,8,17,185), outline=(*rgb(foil),125), width=2)
    draw.text((cx,628),award,font=font(26,True),anchor="mm",fill="#ffffff")
    for start, end in [(0,69),(699,H)]:
        draw.rectangle((0,start,W,end),fill=(*rgb(ink),200))
        for x in range(0,W,7):
            draw.line((x,start,x,end),fill=(*rgb(foil),95),width=2)
            draw.line((x+2,start,x+2,end),fill=(2,8,20,170),width=2)
        draw.line((0,start+5,W,start+5),fill=foil,width=2)
        draw.line((0,end-5,W,end-5),fill=(*rgb(foil),150),width=2)
    encoded=io.BytesIO()
    im.save(encoded, format="JPEG",quality=90,subsampling=0,optimize=True)
    return encoded.getvalue()

def rgb(color):
    return tuple(int(color[i:i+2],16) for i in (1,3,5))

# The two shells meet at a jagged tear line. Each has a textured front,
# a separately printed back and a thin perimeter mesh.
def surface(part, face, cols=32, rows=16):
    vertices, uv, triangles = [], [], []
    for j in range(rows+1):
        for i in range(cols+1):
            u, s = i/cols, j/rows
            cut = .092 + .006*math.sin(u*math.pi*22) + .003*math.sin(u*math.pi*44)
            v = cut*s if part == "seal" else cut+(1-cut)*s
            edge = (math.sin(u*math.pi)**.56)
            pillow = edge * (math.sin(v*math.pi)**.63)
            crimp = .012*math.cos(u*math.pi*38)*(1-min(1, min(v,1-v)*13))
            z = face*(.016+.074*pillow+crimp)
            bow = .024*math.sin(u*math.pi*2)*math.sin(v*math.pi)
            inset = max(0, .036-min(v,1-v))*.68
            vertices.append(((u-.5)*(1.36-inset), (0.5-v)*2.04, z+bow))
            uv.append((u if face>0 else 1-u,v))
    for j in range(rows):
        for i in range(cols):
            a=j*(cols+1)+i
            quad=(a,a+cols+1,a+cols+2,a,a+cols+2,a+1)
            triangles.extend(quad if face>0 else tuple(reversed(quad)))
    return vertices, uv, triangles

def perimeter(front, back, cols=32, rows=16):
    stride=cols+1
    boundary=(list(range(stride))+[j*stride+cols for j in range(1,rows+1)]
        +[rows*stride+i for i in range(cols-1,-1,-1)]+[j*stride for j in range(rows-1,0,-1)])
    positions=[]; indices=[]
    for index,a in enumerate(boundary):
        b=boundary[(index+1)%len(boundary)]
        k=len(positions)
        positions.extend((front[a],front[b],back[b],back[a]))
        indices.extend((k,k+1,k+2,k,k+2,k+3))
    return positions, None, indices

def normals(vertices, indices):
    accum=[[0,0,0] for _ in vertices]
    for a,b,c in zip(indices[::3],indices[1::3],indices[2::3]):
        x=[vertices[b][i]-vertices[a][i] for i in range(3)]
        y=[vertices[c][i]-vertices[a][i] for i in range(3)]
        cross=(x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0])
        for q in (a,b,c):
            for i in range(3):
                accum[q][i]+=cross[i]
    return [tuple(x/(math.hypot(*n) or 1) for x in n) for n in accum]

def make_glb(pack):
    binary=bytearray()
    gltf={"asset":{"version":"2.0","generator":"Athaya portfolio foil packs"},
        "scene":0,"scenes":[{"nodes":[0]}],"nodes":[{"name":pack[0],"children":[1,2]},
        {"name":"PackBody","mesh":0},{"name":"TearSeal","mesh":1}],
        "meshes":[],"materials":[],"textures":[],"images":[],"bufferViews":[],"accessors":[]}
    def view(data,target=None):
        binary.extend(bytes((-len(binary))%4))
        entry={"buffer":0,"byteOffset":len(binary),"byteLength":len(data)}
        if target:
            entry["target"]=target
        binary.extend(data)
        gltf["bufferViews"].append(entry)
        return len(gltf["bufferViews"])-1
    def accessor(values, fmt, kind, target):
        component={"f":5126,"H":5123}[fmt]
        size={"SCALAR":1,"VEC2":2,"VEC3":3}[kind]
        flat=values if size==1 else [x for row in values for x in row]
        buffer_view=view(struct.pack("<"+str(len(flat))+fmt,*flat),target)
        item={"bufferView":buffer_view,"componentType":component,"count":len(values),"type":kind}
        if kind=="VEC3":
            item["min"],item["max"]=list(map(min,zip(*values))),list(map(max,zip(*values)))
        gltf["accessors"].append(item)
        return len(gltf["accessors"])-1
    for i,is_back in enumerate((False,True)):
        gltf["images"].append({"bufferView":view(artwork(pack,is_back)),"mimeType":"image/jpeg"})
        gltf["textures"].append({"source":i})
        gltf["materials"].append({"name":"Printed foil back" if is_back else "Printed foil front",
            "pbrMetallicRoughness":{"baseColorTexture":{"index":i},"metallicFactor":.59,"roughnessFactor":.33}})
    gltf["materials"].append({"name":"Crimped foil edge","pbrMetallicRoughness":{
        "baseColorFactor":[*[round(c/255,4) for c in rgb(pack[4])],1],"metallicFactor":.67,"roughnessFactor":.27}})
    for part in ("body","seal"):
        front,back=surface(part,1),surface(part,-1)
        primitives=[]
        for material,(vertices,uv,indices) in enumerate((front,back,perimeter(front[0],back[0]))):
            attributes={"POSITION":accessor(vertices,"f","VEC3",34962),
                "NORMAL":accessor(normals(vertices,indices),"f","VEC3",34962)}
            if uv:
                attributes["TEXCOORD_0"]=accessor(uv,"f","VEC2",34962)
            primitives.append({"attributes":attributes,"indices":accessor(indices,"H","SCALAR",34963),"material":material})
        gltf["meshes"].append({"primitives":primitives})
    binary.extend(bytes((-len(binary))%4))
    gltf["buffers"]=[{"byteLength":len(binary)}]
    manifest=json.dumps(gltf,separators=(",",":")).encode()
    manifest+=b" "*((-len(manifest))%4)
    return (struct.pack("<4sII",b"glTF",2,28+len(manifest)+len(binary))
        +struct.pack("<I4s",len(manifest),b"JSON")+manifest
        +struct.pack("<I4s",len(binary),b"BIN\0")+binary)

if __name__=="__main__":
    OUT.mkdir(parents=True,exist_ok=True)
    for pack in PALETTES:
        path=OUT/(pack[0]+".glb")
        path.write_bytes(make_glb(pack))
        print(path.name,path.stat().st_size)
