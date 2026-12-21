# Blender çıktılarını sayfanın kullandığı tek kanallı resimlere dizer.
# python3 paketle.py bulut <gunes.png> <ortam.png> <çıktı.webp> | python3 paketle.py isik <isik.npy> <çıktı.webp>
import sys, cv2, numpy as np
from PIL import Image
def yaz(out, resim, kalite): Image.fromarray(resim).save(out, **({"quality": kalite, "method": 6} if out.endswith(".webp") else {}))
def bulut(gy, oy, out, en=1920):
    g=cv2.imread(gy,-1).astype(np.float32)/65535; o=cv2.imread(oy,-1).astype(np.float32)/65535
    h,w=g.shape[:2]
    am=cv2.medianBlur(cv2.medianBlur(np.clip(o[...,0],0,1.6),5),5)      # tek tük parlak örnekler
    am=np.clip(cv2.resize(am,(w,h),interpolation=cv2.INTER_CUBIC),0,1.6)
    a=np.clip(g[...,3],0,1); s=np.clip(g[...,0],0,1.6)
    orta=cv2.medianBlur(s,5); s=np.where(np.abs(s-orta)>.07,orta,s)      # tek tük parlak örnekler
    # saydamlıktaki örnekleme gürültüsü: kenarı koruyan yumuşatma
    a=cv2.medianBlur((a*255).astype(np.uint8),5).astype(np.float32)/255
    a=cv2.ximgproc.guidedFilter(a,a,5,2e-3) if hasattr(cv2,"ximgproc") else cv2.bilateralFilter(a,7,.25,2.2)
    # bulut örtüsündeki küçük delikleri doldur (çevresi doluysa ya da ufkun iyice altındaysa)
    yumusat=lambda x,a0,a1: (lambda k: k*k*(3-2*k))(np.clip((x-a0)/(a1-a0),0,1))
    sy=((np.arange(h)+.5)/h*1.12-.06)[:,None]
    a2=np.maximum(a,np.maximum(yumusat(cv2.GaussianBlur(a,(0,0),6),.62,.9),yumusat(sy,.70,.74)))
    ham=np.clip(g[...,3],0,1); bul=lambda x: cv2.GaussianBlur(x,(0,0),7); payda=np.maximum(bul(ham),.05)
    s=s+(a2-np.minimum(ham,a2))*bul(s)/payda; am=am*0+np.where(ham>.98,am,bul(am*ham)/payda)*a2; a=a2
    s,am,a=(x.astype(np.float32) for x in (s,am,a)); s=cv2.bilateralFilter(s,5,.08,1.6)
    y0=int(round(h*(0.28+.06)/1.12))
    kes=lambda x: cv2.resize(x[y0:],(en,int(round(en*(h-y0)/w))),interpolation=cv2.INTER_AREA)
    s,am,a=kes(s),kes(am),kes(a)
    print("gunes %.3f ortam %.3f"%(np.percentile(s,99.5),np.percentile(am,99.5)), s.shape)
    s=np.clip(s/np.percentile(s,99.5),0,1); am=np.clip(am/np.percentile(am,99.5),0,1)
    yaz(out,(np.vstack([s,am,np.clip(a,0,1)])*255+.5).astype(np.uint8),82)
def isik(npy,out):
    s=np.load(npy); n=s.shape[0]; T=s.reshape(n,92,29).copy()
    T[:,:,0]=T[:,:,3]; T[:,:,1]=T[:,:,3]; T[:,:,2]=T[:,:,3]     # burunda üçgenler iğne gibi: komşu değeri kullan
    # zaman ve yarıçap boyunca çok hafif yumuşatma (örnekleme gürültüsü)
    k=np.array([.25,.5,.25]); P=np.pad(T,((0,0),(0,0),(1,1)),mode="edge"); T=P[...,:-2]*k[0]+P[...,1:-1]*k[1]+P[...,2:]*k[2]
    sat=(n+13)//14; A=np.zeros((sat*29,14*92),np.float32)
    for i in range(n): A[(i//14)*29:(i//14)*29+29,(i%14)*92:(i%14)*92+92]=T[i].T
    print("isik maks",A.max()); yaz(out,(np.sqrt(np.clip(A/1.25,0,1))*255+.5).astype(np.uint8),86)
if sys.argv[1]=="bulut": bulut(*sys.argv[2:5])
else: isik(*sys.argv[2:4])
