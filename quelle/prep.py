from PIL import Image, ImageDraw, ImageFilter
import numpy as np, colorsys, sys, os
def up(f,w):
    im=Image.open(f).convert('RGB'); h=round(im.height*w/im.width)
    return im.resize((w,h),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6,60,2))
def squeeze(im,H,cut,tu,bd):  # drop middle band, blend seam over 260px
    a=np.asarray(im).astype(float); h=a.shape[0]; d=h-H; b=260
    top=a[tu:tu+H]; bot=a[d-bd:d-bd+H]
    y=np.arange(H)[:,None,None]; m=np.clip((y-cut)/b,0,1); m=m*m*(3-2*m)
    return Image.fromarray((top*(1-m)+bot*m).round().astype('uint8'))
def clean(im):
    a=np.asarray(im).astype(int).copy(); y0,y1,x0,x1=300,365,560,635
    r=a[y0:y1,x0:x1]; m=(r[...,0]-r[...,1])>18
    M=Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.MaxFilter(9)); m=np.asarray(M)>0; al=np.asarray(M.filter(ImageFilter.GaussianBlur(2.5)))[...,None]/255
    c=np.array([236,238,238]); a[y0:y1,x0:x1]=r*(1-al)+c*al
    return Image.fromarray(a.astype('uint8'))
def pinken(im,deg):
    hsv=np.asarray(im.convert('HSV')).astype(int).copy()
    h=hsv[...,0]; red=(h>225)|(h<18)
    hsv[...,0]=np.where(red,(h-deg*256//360)%256,h)
    hsv[...,1]=np.where(red,np.clip(hsv[...,1]*1.18,0,255),hsv[...,1])
    return Image.fromarray(hsv.astype('uint8'),'HSV').convert('RGB')
p=up('p1.png',1080); p.save('pink_story.png'); squeeze(p,1350,480,150,120).save('pink_feed.png')
def ruhig(im,x0,y0,x1,y1,f=26):  # Schneeflocken hinter der Schrift entfernen, Helligkeitsverlauf bleibt
    soft=im.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MedianFilter(3))
    for _ in range(3): soft=soft.resize((im.width//8,im.height//8),Image.LANCZOS).filter(ImageFilter.MaxFilter(5)).resize(im.size,Image.BICUBIC)
    soft=soft.filter(ImageFilter.GaussianBlur(12))
    m=Image.new('L',im.size,0); m.paste(255,(x0+f,y0+f,x1-f,y1-f))
    return Image.composite(soft,im,m.filter(ImageFilter.GaussianBlur(f/2)))
FORM=[(808,1638),(850,1640),(935,1640),(972,1640),(972,1782),(940,1786),(948,1838),(815,1838),(822,1786),(808,1782)]
def zahn(im,zoom=1.25,mitte=872):  # kleiner Zahn mit Schleife rechts neben die Kugel
    q=Image.open('zahn_schleife.jpg').convert('RGB').resize((1080,1920),Image.LANCZOS)
    box=(785,1610,1000,1850); t=q.crop(box)
    t=t.resize((round(t.width*zoom),round(t.height*zoom)),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6,60,2))
    x=mitte-t.width//2; y=round(1826-(1826-box[1])*zoom)
    # über dem Schnee nur Zahn und Schleife übernehmen, unten weich in den Schnee
    m=Image.new('L',t.size,0); d=ImageDraw.Draw(m); X=lambda v:(v-box[0])*zoom; Y=lambda v:(v-box[1])*zoom
    d.polygon([(X(px),Y(py)) for px,py in FORM],fill=255); m=m.filter(ImageFilter.GaussianBlur(5))
    out=im.copy(); out.paste(t,(x,y),m); return out
w=clean(up('w1.png',1080)); z=zahn(w)
for n,b,u in (('white',w,90),('whitez',z,55)):
    ruhig(b,175,745,915,1110).save(n+'_story.png')
    squeeze(ruhig(b,255,620,870,1140),1350,690,190,u).save(n+'_feed.png')
pinken(up('t3.png',1080),10).save('tooth_story.png')
if os.path.exists('t45.jpg'):
    t=pinken(up('t45.jpg',1080),10); t.crop((0,30,1080,1380)).save('tooth_feed.png'); print(t.size)
