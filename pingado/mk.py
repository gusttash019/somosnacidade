import cv2,numpy as np
from scipy import ndimage as nd
K=['front','happy','side','back','cry','angry','laugh'];rows=[]
for k in K:
    a=cv2.imread(f'crops/{k}_cut.png',-1);rgb=cv2.imread(f'crops/{k}_x3.png')
    al=a[...,3].astype(np.float32)/255
    al=np.clip((al-.25)/.65,0,1)
    l,n=nd.label(al>.3);s=nd.sum(al>.3,l,range(1,n+1));m=nd.binary_dilation(l==1+np.argmax(s),iterations=2);al*=m
    al=np.maximum(al,nd.binary_fill_holes(al>.5).astype(np.float32))
    if k=='angry':
        q=np.zeros(al.shape,np.uint8);cv2.fillPoly(q,[np.array([(215,1040),(330,1110),(460,1300),(130,1300),(105,1200)])//3],1);al=np.maximum(al,q.astype(np.float32))
    hs=cv2.cvtColor(a[...,:3],cv2.COLOR_BGR2HSV)
    if k=='angry':
        o=cv2.cvtColor(cv2.imread('crops/angry.png'),cv2.COLOR_BGR2HSV);g=((o[...,0]>45)&(o[...,0]<85)&(o[...,1]>90)).astype(np.uint8)
        g=cv2.morphologyEx(g,cv2.MORPH_CLOSE,np.ones((5,5)));al=np.maximum(al,g.astype(np.float32))
    if k in('cry','laugh','angry'):
        o=cv2.cvtColor(cv2.imread(f'crops/{k}.png'),cv2.COLOR_BGR2HSV);yy=np.arange(al.shape[0])[:,None]
        cream=((o[...,1]<95)&(o[...,2]>150)&(yy>al.shape[0]*.82)).astype(np.uint8);al=al*(1-cv2.dilate(cream,np.ones((5,5))))
    A=cv2.resize(al,(rgb.shape[1],rgb.shape[0]),interpolation=cv2.INTER_CUBIC);A=cv2.GaussianBlur(A,(0,0),3.2);A=np.clip((A-.42)/.36,0,1)
    # decontaminate edge: pull interior color outward
    inn=(cv2.erode((A>.98).astype(np.uint8),np.ones((5,5)))>0)
    idx=nd.distance_transform_edt(~inn,return_distances=False,return_indices=True)
    c=rgb[idx[0],idx[1]]
    out=np.dstack([c,(A*255).astype(np.uint8)]);cv2.imwrite(f'spr/{k}.png',out);print(k,out.shape)
    t=cv2.resize(out,None,fx=600/out.shape[0],fy=600/out.shape[0],interpolation=cv2.INTER_AREA);al2=t[...,3:]/255.
    rows.append((t[...,:3]*al2+np.array([160,60,60])*(1-al2)).astype(np.uint8))
cv2.imwrite('t.png',np.vstack([np.hstack(rows[:4]),cv2.copyMakeBorder(np.hstack(rows[4:]),0,0,0,sum(r.shape[1] for r in rows[:4])-sum(r.shape[1] for r in rows[4:]),0)]))
