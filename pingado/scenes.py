import os,bpy,sys,math,random
from mathutils import Vector
which=sys.argv[1:]
SC=None
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=int(os.environ.get('SPP','20'));s.cycles.use_denoising=True;s.cycles.max_bounces=3
    s.render.resolution_x=1080;s.render.resolution_y=1920;s.view_settings.view_transform='AgX'
    try:s.view_settings.look='AgX - Medium High Contrast'
    except Exception as e:print(e)
    s.render.threads_mode='FIXED';s.render.threads=2
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;random.seed(4);return s
M={}
def mat(c,r=.7,e=0):
    k=(c,r,e)
    m=bpy.data.materials.new('m');m.use_nodes=True;b=[n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'][0]
    h=c.lstrip('#');rgb=[(int(h[i:i+2],16)/255)**2.2 for i in(0,2,4)]
    b.inputs['Base Color'].default_value=(*rgb,1);b.inputs['Roughness'].default_value=r
    if e:b.inputs['Emission Color'].default_value=(*rgb,1);b.inputs['Emission Strength'].default_value=e
    return m
def world(c,s):
    b=[n for n in bpy.context.scene.world.node_tree.nodes if n.type=='BACKGROUND'][0];b.inputs[0].default_value=(*c,1);b.inputs[1].default_value=s
def box(l,s,c,rot=(0,0,0),bev=.015,**k):
    bpy.ops.mesh.primitive_cube_add(size=1,location=l,rotation=rot);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(location=False,rotation=False)
    if bev:
        m=o.modifiers.new('b','BEVEL');m.width=bev;m.segments=1
    o.data.materials.append(c if not isinstance(c,str) else mat(c,**k));return o
def ico(l,s,c,sub=2,j=.0,rot=(0,0,0),**k):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=1,location=l,rotation=rot);o=bpy.context.object;o.scale=s
    for v in o.data.vertices:v.co*=1+random.uniform(-j,j)
    o.data.materials.append(c if not isinstance(c,str) else mat(c,**k));return o
def cyl(a,b,r1,r2,c,n=8,**k):
    a,b=Vector(a),Vector(b);d=b-a
    bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r1,radius2=r2,depth=d.length,location=(a+b)/2);o=bpy.context.object;o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
    o.data.materials.append(c if not isinstance(c,str) else mat(c,**k));return o
def poly(vs,c,**k):
    me=bpy.data.meshes.new('p');me.from_pydata(vs,[],[list(range(len(vs)))]);o=bpy.data.objects.new('p',me);bpy.context.collection.objects.link(o);me.materials.append(mat(c,**k));return o
def cam(l,t,lens=35):
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);o.location=l;o.rotation_euler=(Vector(t)-Vector(l)).to_track_quat('-Z','Y').to_euler();c.lens=lens;bpy.context.scene.camera=o
def area(l,t,e,size,c):
    d=bpy.data.lights.new('a','AREA');d.energy=e;d.size=size;d.color=c;o=bpy.data.objects.new('a',d);bpy.context.collection.objects.link(o);o.location=l;o.rotation_euler=(Vector(t)-Vector(l)).to_track_quat('-Z','Y').to_euler()
def spot(l,t,e,ang,c,bl=.4):
    d=bpy.data.lights.new('a','SPOT');d.energy=e;d.spot_size=math.radians(ang);d.spot_blend=bl;d.color=c;d.shadow_soft_size=.15;o=bpy.data.objects.new('a',d);bpy.context.collection.objects.link(o);o.location=l;o.rotation_euler=(Vector(t)-Vector(l)).to_track_quat('-Z','Y').to_euler()
import os
PV=os.environ.get('PV')
def out(n,tr=False):
    s=bpy.context.scene;s.render.resolution_percentage=int(PV or 85);s.render.film_transparent=tr;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA' if tr else 'RGB';s.render.filepath=f'{os.path.dirname(os.path.abspath(__file__))}/{os.environ.get('OUT','bg')}/{n}.png';bpy.ops.render.render(write_still=True);print('OK',n,flush=True)
def floor(y0=-6,y1=3):
    cs=['#a8683a','#9c5e33','#b37143','#a4633a']
    for i in range(-14,15):
        y=y0+random.random()*-2
        while y<y1:
            L=random.uniform(1.4,2.6);box((i*.28,min(y+L/2,9),-.05),(.27,L-.012,.1),random.choice(cs),bev=.006,r=.45);y+=L
def plant(x,y,z,s=1):
    cyl((x,y,z),(x,y,z+.3*s),.13*s,.2*s,'#c8643c');
    for i in range(16):
        a=i*2.4;r=.12+.018*i;ico((x+math.cos(a)*r*s,y+math.sin(a)*r*s,z+(.75-.022*i)*s),(.15*s,.09*s,.2*s),random.choice(['#4c8b3a','#6aa845','#3b7434']),1,.15,(random.random(),random.random(),a))
def frame(x,y,z,w,h,c1,c2):
    box((x,y,z),(w,.05,h),'#3a2a22');box((x,y-.03,z),(w-.08,.02,h-.08),c1,bev=0)
    poly([(x-w*.32,y-.05,z-h*.3),(x+w*.32,y-.05,z-h*.3),(x+w*.05,y-.05,z+h*.28)],c2)
def window(x,y,z,w,h,dusk=False):
    y=2.87
    box((x,y+.1,z),(w,.02,h),'#f0935a' if dusk else '#8cc4e8',bev=0,e=1.1 if dusk else 1.3)
    for i in range(9):
        hh=random.uniform(.25,.7)*h;xx=x-w/2+w*(i+.5)/9;box((xx,y+.075,z-h/2+hh/2),(w/9*.95,.02,hh),random.choice(['#6d5a86','#5a4a78']) if dusk else random.choice(['#6f93b5','#5d80a5']),bev=0,e=.35)
        for a in range(2):
            for b in range(int(hh/.16)):
                if random.random()<.5:box((xx-.04+a*.08,y+.06,z-h/2+.1+b*.16),(.035,.01,.06),'#ffe08a',bev=0,e=2)
    for dx in(-w/2,0,w/2):box((x+dx,y,z),(.07,.1,h+.07),'#f3ead8')
    for dz in(-h/2,0,h/2):box((x,y,z+dz),(w+.07,.1,.07),'#f3ead8')
    box((x,y-.1,z-h/2-.05),(w+.3,.3,.06),'#f3ead8')
def room(dusk=False,day=True):
    floor();wall='#5fa39a';box((0,3.05,3.4),(10,.1,7),wall,bev=0);box((0,2.97,.1),(10,.05,.22),'#f3ead8')
    world((.9,.85,.8) if not dusk else (.75,.5,.6),.35)
def sofa(x,y,c='#d9583f',rot=0):
    m=mat(c);d=mat('#c44a34')
    box((x,y,.28),(1.9,.85,.3),m,bev=.06);box((x,y+.36,.65),(1.9,.24,.75),m,bev=.08)
    for s in(-1,1):box((x+s*.98,y,.42),(.24,.9,.55),d,bev=.07)
    for s in(-.45,.45):box((x+s,y-.05,.5),(.86,.72,.18),d,bev=.05)
    for a in(-.85,.85):cyl((x+a,y-.3,0),(x+a,y-.3,.14),.03,.05,'#4a2d1c')
SK='#c98d63'
def dono(x,y,mouth='o',arm='wave',z=0,rot=0,eyes='n'):
    sk=mat(SK);sh=mat('#e8b23a');j=mat('#3e5f8f');hr=mat('#3a241a');w=mat('#fffaf0');bk=mat('#1c1412')
    for s in(-1,1):
        cyl((x+s*.13,y,z+.1),(x+s*.12,y,z+.5),.065,.08,sk);cyl((x+s*.13,y,z+.45),(x+s*.11,y,z+.92),.13,.13,j);box((x+s*.14,y-.06,z+.05),(.14,.32,.09),'#d9583f',bev=.03)
    cyl((x,y,z+.86),(x,y,z+1.45),.2,.26,sh,9);cyl((x,y,z+1.42),(x,y,z+1.6),.075,.075,sk)
    ico((x,y,z+1.78),(.19,.18,.24),sk,2,.02)
    for i in range(26):
        a=random.uniform(0,6.28);e=random.uniform(.1,1);ico((x+math.cos(a)*.19*math.cos(e),y+.05+math.sin(a)*.15*math.cos(e),z+1.86+.18*math.sin(e)),(.075,.075,.075),hr,1,.15)
    f=y-.175
    for s in(-1,1):
        ico((x+s*.075,f+.012,z+1.8),(.045,.02,.052),w,2);ico((x+s*.07,f-.008,z+1.798),(.02,.01,.026),bk,2)
        box((x+s*.078,f-.01,z+1.875),(.085,.025,.02),hr,rot=(0,s*(.25 if eyes=='n' else -.1),0),bev=.004)
        ico((x+s*.19,y,z+1.78),(.03,.04,.055),sk,1)
    cyl((x,f+.01,z+1.79),(x,f-.03,z+1.725),.012,.032,sk,5)
    if mouth=='o':ico((x,f+.012,z+1.655),(.04,.022,.034),'#4a1518',2)
    else:box((x,f+.0,z+1.655),(.09,.02,.013),'#4a1518',bev=0)
    ico((x,y-.1,z+1.585),(.075,.07,.05),hr,1,.08)
    for s in(-1,1):
        S=(x+s*.27,y,z+1.38);
        if arm=='wave' and s==1:E=(x+.48,y-.12,z+1.3);H=(x+.5,y-.2,z+1.62)
        elif arm=='shrug':E=(x+s*.44,y-.03,z+1.12);H=(x+s*.62,y-.22,z+1.3)
        else:E=(x+s*.36,y,z+1.1);H=(x+s*.36,y-.08,z+.83)
        mid=tuple(S[i]*.4+E[i]*.6 for i in range(3));cyl(S,mid,.1,.09,sh);cyl(S,E,.055,.05,sk);cyl(E,H,.05,.04,sk);ico(H,(.06,.05,.07),sk,1,.06)
        for q in range(4):
            if arm!='x':a=-.6+q*.4;up=1 if H[2]>E[2] else -1;cyl(H,(H[0]+math.sin(a)*.1,H[1]-.02,H[2]+up*math.cos(a)*.12),.02,.016,sk,5)
def doorway(x,open_=False,c='#b5472f',label=None):
    for s in(-1,1):box((x+s*.56,2.97,1.1),(.12,.14,2.25),'#f3ead8')
    box((x,2.97,2.24),(1.24,.14,.12),'#f3ead8')
    if open_:
        box((x,2.985,1.1),(1.0,.03,2.2),'#ffe9b8',bev=0,e=1.6);box((x-.62,2.5,1.08),(.06,1.0,2.12),c,rot=(0,0,.25))
    else:
        box((x,2.95,1.08),(1.0,.08,2.14),c)
        for z in(.6,1.55):box((x,2.9,z),(.7,.03,.7),c,bev=.03)
        ico((x+.4,2.86,1.05),(.045,.045,.045),'#f0c04a',2,r=.25)
def lights(dusk=False):
    if dusk:area((0,2.6,2),(0,-2,.5),160,2,(1,.55,.3));area((-3,-4,4),(0,1,1),90,3,(.6,.6,1))
    else:area((-3,-3.5,4.2),(0,1.5,.6),330,2,(1,.86,.68));area((3.5,-3,3),(0,1,1),90,3,(.75,.85,1))
def mic(x,y,z):
    cyl((x,y,0),(x,y,z),.018,.018,'#2a2626',r=.3);cyl((x,y,0),(x,y,.03),.2,.2,'#2a2626',16,r=.3)
    cyl((x,y,z),(x-.1,y+.03,z+.14),.03,.045,'#1c1a1a',12,r=.3);ico((x-.13,y+.04,z+.19),(.075,.075,.085),'#6a6666',3,.03,r=.35)
for n in which:
    s=reset()
    if n=='stage':
        for i in range(60):
            x=-4.5+i*.15;cyl((x,3+.09*(i%2),-.1),(x,3+.09*(i%2),5),.12,.12,random.choice(['#8f2436','#7d1d2e']),7)
        floor(-6,4);world((.3,.12,.2),.25);spot((.2,-3,5.5),(0,1.4,.6),1100,38,(1,.8,.5));spot((-3,0,5),(.5,3,2.6),420,42,(1,.5,.2),.8);area((3,-3,2),(0,1,1),50,2,(.7,.5,1));cam((0,-3.6,.95),(0,2,1.25));out(n)
    if n=='mic':
        mic(0,0,.95);world((.6,.45,.4),.5);area((-1,-2,3),(0,0,1),60,1,(1,.8,.6));cam((0,-1.9,.95),(0,0,.75));out(n,True)
    if n=='living':
        room();sofa(.9,2.2);window(-1.5,3.0,1.95,1.7,1.5);frame(.6,2.98,2.0,.6,.75,'#f0c04a','#d9583f');frame(1.5,2.98,2.15,.55,.55,'#f3ead8','#3b7434');plant(-.75,2.5,0,1.5);box((0,.6,.006),(3.2,2.2,.02),'#e6d3a8',bev=0);lights();cam((0,-3.0,.85),(0,2,1.15));out(n)
    if n in('door_wave','door_open','door_closed'):
        room();doorway(0,n!='door_closed');frame(1.35,2.98,1.7,.55,.7,'#f0c04a','#3e5f8f');plant(-1.35,2.5,0,1.4);box((0,2.2,.01),(1.1,.6,.03),'#6b4a35')
        if n=='door_wave':
            dono(0,2.35,'o','wave');box((.52,2.1,1.55),(.03,.02,.14),'#f0c04a',r=.2)
        if n=='door_open':dono(0,2.3,'-','shrug')
        lights();cam((0,-2.1,.75),(0,2,1.15),32);out(n)
    if n in('dono_close','dono_shut'):
        room();doorway(0,True);dono(0,2.3,'o' if n=='dono_close' else '-','shrug');lights();cam((.05,.55,1.35),(0,2.3,1.6),32);out(n)
    if n=='dono_wave':
        room();doorway(0,True);dono(0,2.3,'o','wave');box((.52,2.05,1.5),(.03,.02,.14),'#f0c04a',r=.2);lights();cam((.05,.45,1.15),(.06,2.3,1.58),32);out(n)
    if n=='window':
        room(True);window(0,3.0,1.55,2.3,1.9,True);
        for s_ in(-1,1):
            for i in range(5):cyl((s_*(1.3+i*.1),2.85,.05),(s_*(1.25+i*.1),2.85,2.9),.09,.06,random.choice(['#c98a3a','#b87a30']),6)
        lights(True);cam((0,-1.4,1.0),(0,3,1.35),32);out(n)
    if n=='chinelo_bg':
        room();sofa(0,2.4);box((0,.6,.006),(3.2,2.2,.02),'#e6d3a8',bev=0);lights();cam((0,-1.2,.45),(0,2,.95),32);out(n)
    if n=='chinelo':
        for sx in(0,):
            bpy.ops.mesh.primitive_cylinder_add(vertices=14,radius=.5,depth=.09);o=bpy.context.object;o.scale=(.42,1,1)
            for v in o.data.vertices:
                if abs(v.co.y)<.3:v.co.x*=.86
            o.data.materials.append(mat('#3e7fc0'))
            bpy.ops.mesh.primitive_cylinder_add(vertices=14,radius=.47,depth=.03,location=(0,0,.055));o=bpy.context.object;o.scale=(.41,1,1);o.data.materials.append(mat('#f0c04a'))
            t=(0,.26,.07)
            for s_ in(-1,1):cyl(t,(s_*.1,.08,.15),.028,.03,'#2c5f96');cyl((s_*.1,.08,.15),(s_*.19,-.1,.05),.03,.03,'#2c5f96')
        world((.9,.85,.8),.5);area((-1,-1,2),(0,0,0),60,1,(1,.9,.75));bpy.context.scene.render.resolution_y=1080;cam((.75,-1.15,1.0),(0,0,.02),42);out(n,True)
    if n=='jantar':
        room(True);window(1.25,3.0,1.95,1.3,1.4,True);frame(-1.0,2.98,2.0,.6,.75,'#f0c04a','#d9583f')
        lights(True);area((0,-2,3),(0,1.5,.8),110,1.5,(1,.75,.5));cam((0,-2.6,1.15),(0,2,1.15));out(n)
    if n=='mesa':
        box((0,0,.62),(2.7,.9,.07),'#7a4a2a',bev=.02);box((0,-.02,.64),(2.0,.93,.07),'#d8483a',bev=.01);box((0,-.47,.53),(2.0,.03,.24),'#d8483a',bev=.01)
        for s_ in(-.18,.18):
            cyl((s_,0,.68),(s_,0,.72),.08,.05,'#f0c04a',10,r=.3);cyl((s_,0,.72),(s_,0,1.0),.03,.03,'#fff3da');ico((s_,0,1.06),(.025,.025,.055),'#ffb030',2,e=12)
        for s_ in(-.72,.72):cyl((s_,-.1,.68),(s_,-.1,.7),.2,.22,'#f3ead8',14);ico((s_,-.1,.74),(.12,.09,.05),'#a8683a',1,.12)
        world((.7,.5,.5),.5);area((-1,-2,3),(0,0,.6),70,1.2,(1,.8,.6));cam((0,-3.0,1.05),(0,0,.85));out(n,True)
    if n=='almofada':
        bpy.ops.mesh.primitive_grid_add(x_subdivisions=7,y_subdivisions=7,size=2);o=bpy.context.object
        me=o.data
        import bmesh
        bm=bmesh.new()
        N=8
        for sg in(-1,1):
            g=[[bm.verts.new((x,sg*(.36*max(0,(1-x**4))**.6*max(0,(1-z**4))**.6),z) if False else (x*(1-.12*(1-z*z)),sg*(.025+.36*(max(0,1-x**4)*max(0,1-z**4))**.55),z*(1-.12*(1-x*x)))) for x in[-1+2*i/N for i in range(N+1)]] for z in[-1+2*k/N for k in range(N+1)]]
            for k in range(N):
                for i in range(N):bm.faces.new((g[k][i],g[k][i+1],g[k+1][i+1],g[k+1][i]))
        bmesh.ops.triangulate(bm,faces=bm.faces);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);me.materials.append(mat('#e58fa8'));me.update()
        for sx in(-1,1):
            for sz in(-1,1):
                ico((sx*1.0,0,sz*1.0),(.09,.09,.09),'#f0c04a',1)
                for q in range(3):cyl((sx*.98,0,sz*.98),(sx*(1.12+.06*q),0,sz*(1.22-.06*q)),.03,.05,'#f0c04a',5)
        world((.8,.6,.6),.5);area((-2,-4,4),(0,0,0),420,2,(1,.85,.7));bpy.context.scene.render.resolution_y=1080;cam((1.2,-4.6,.8),(0,0,0),55);bpy.context.scene.render.resolution_x=1080;out(n,True)
    if n=='banheiro':
        room();doorway(0,False,'#e8e0cc');box((0,2.86,1.72),(.62,.03,.2),'#3e7fc0');
        c=bpy.data.curves.new('t','FONT');c.body='BANHEIRO';c.align_x='CENTER';c.align_y='CENTER';c.size=.115;t=bpy.data.objects.new('t',c);bpy.context.collection.objects.link(t);t.location=(0,2.835,1.72);t.rotation_euler=(math.pi/2,0,0);c.materials.append(mat('#ffffff',e=.6))
        box((0,2.93,.03),(1,.05,.03),'#ffe9b8',bev=0,e=5);plant(1.3,2.5,0,1.4);frame(-1.3,2.98,1.7,.55,.7,'#d9583f','#f0c04a');lights();cam((0,-1.9,.85),(0,2,1.12),32);out(n)
