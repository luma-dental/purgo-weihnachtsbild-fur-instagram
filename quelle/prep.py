from PIL import Image, ImageFilter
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
w=clean(up('w1.png',1080)); w.save('white_story.png'); squeeze(w,1350,690,190,90).save('white_feed.png')
pinken(up('t3.png',1080),10).save('tooth_story.png')
if os.path.exists('t45.jpg'):
    t=pinken(up('t45.jpg',1080),10); t.crop((0,30,1080,1380)).save('tooth_feed.png'); print(t.size)
