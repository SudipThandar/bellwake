"""Render original Bellwake music and layered effects. Requires numpy, scipy, FFmpeg."""
from pathlib import Path
from tempfile import TemporaryDirectory
import subprocess as sp
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR=32000
rng=np.random.default_rng(14711)
P=Path(__file__).resolve().parents[1]/"dist/audio"
P.mkdir(parents=True,exist_ok=True)
TAU=2*np.pi
def tm(d): return np.arange(round(d*SR))/SR
def noise(t,lo,hi):
    return signal.sosfilt(signal.butter(2,[lo,hi],fs=SR,btype='bandpass',output='sos'),rng.normal(size=t.shape))
def env(t,a=.01,r=.2):
    return (1-np.exp(-t/a))*np.exp(-t/r)
def mode(t,f,rr=1,stretch=1):
    return sum((i+1)**-.76*np.sin(TAU*f*m*t+i)*np.exp(-t/(rr*(1-.12*i))) for i,m in enumerate([1,2.14,3.88,5.51,8.17*stretch]))
def fx(name,d,fn,level=.74):
    t=tm(d)
    render(name,fn(t)*np.clip((d-t)/.045,0,1),level,0.07)
def render(name,y,level,delay=.019):
    y=np.asarray(y)
    k=int(SR*delay)
    if y.ndim==1:
        dy=np.r_[np.zeros(k),y[:-k]]
        y=np.c_[.88*y+.12*dy,.76*y+.24*dy]
    y=np.tanh(y/max(np.max(np.abs(y)),1e-9)*1.26)*level
    with TemporaryDirectory() as tmp:
        w=Path(tmp)/'mix.wav'; wavfile.write(w,SR,np.round(y*32760).astype(np.int16))
        sp.run(["ffmpeg","-y","-v","error","-i",str(w),"-c:a","libvorbis","-q:a","4",str(P/(name+'.ogg'))],check=True)
fx("slash",.39,lambda t:noise(t,720,7600)*env(t,.047,.075)+.42*mode(t,414,.13)*env(t,.032,.11),.78)
fx("hit",.52,lambda t:.55*np.sin(TAU*(158*t-102*t*t))*env(t,.002,.13)+noise(t,230,5200)*env(t,.004,.098)+.49*mode(t,547,.19)*env(t,.002,.18))
fx("break",.75,lambda t:noise(t,70,7500)*env(t,.006,.13)+.65*mode(t,196,.34)*env(t,.009,.4)+.34*np.sin(TAU*(88*t-32*t*t))*env(t,.009,.3))
fx("dash",.53,lambda t:noise(t,390,5900)*env(t,.034,.13)+.72*np.sin(TAU*(320*t-221*t*t))*env(t,.012,.15)+.21*mode(t,820,.15)*env(t,.028,.2))
fx("jump",.24,lambda t:noise(t,350,3400)*env(t,.016,.058)+.18*np.sin(TAU*(220*t+360*t*t))*env(t,.02,.06),.55)
fx("land",.32,lambda t:noise(t,90,2100)*env(t,.003,.062)+.33*np.sin(TAU*83*t)*env(t,.003,.08),.6)
fx("step",.19,lambda t:noise(t,220,4700)*env(t,.004,.038)+.22*np.sin(TAU*138*t)*env(t,.004,.06),.54)
fx("hurt",.6,lambda t:.46*mode(t,151,.34)*env(t,.005,.3)+noise(t,120,3500)*env(t,.007,.145)+.28*np.sin(TAU*(110*t-44*t*t))*env(t,.005,.20))
fx("fire",1.12,lambda t:noise(t,62,4900)*env(t,.035,.34)+.32*np.sin(TAU*(70*t+12*t*t))*env(t,.04,.22),.83)
fx("roar",1.75,lambda t:noise(t,47,1100)*env(t,.03,.57)+.33*np.sin(TAU*(61*t-7*t*t)+1.3*np.sin(TAU*14*t))*env(t,.055,.44),.81)
fx("tell",.94,lambda t:.56*mode(t,123,.55)*env(t,.01,.49)+noise(t,180,2100)*env(t,.035,.26),.64)
def chime(name,notes):
    t=tm(2.95)
    y=np.zeros_like(t)
    for dt,f,amp in notes:
        x=np.maximum(t-dt,0)
        y+=mode(x,f*2,.85)*env(x,.015,.75)*amp
    render(name,y*np.clip((2.95-t)/.12,0,1),.73)
chime("seal",[(0,263,.65),(.14,394,.49),(.27,526,.39)])
chime("sigil",[(0,147,.72),(.12,220,.49),(.25,294,.51),(.39,440,.36)])
chime("rest",[(0,174,.6),(.18,262,.4),(.32,349,.21)])
chime("return",[(0,131,.7),(.28,98,.46)])
chime("victory",[(0,146,.72),(.29,220,.58),(.57,294,.63),(.86,440,.39),(.95,588,.32)])
def note(f,t,phase=.0):
    u=TAU*f*t+.16*np.sin(TAU*4.4*t+phase)
    return np.sin(u)+.24*np.sin(u*2+.7)+.11*np.sin(u*3+.9)+.05*np.sin(u*5)
def music(name,sets,seconds,intense=False):
    t=tm(seconds); N=len(t); L=np.zeros(N); R=np.zeros(N)
    span=seconds/len(sets)
    def add(start,arr,pan):
        idx=(np.arange(len(arr))+round(start*SR))%N
        L[idx]+=arr*np.sqrt(1-pan); R[idx]+=arr*np.sqrt(pan)
    for j,chord in enumerate(sets):
        for i,f in enumerate(chord):
            u=tm(span*1.48); window=np.sin(np.pi*u/(span*1.48))**1.8
            y=note(f,u,i*.7)*window*(.18 if i==0 else .08)
            add(j*span-span*.24,y,.26+i*.17)
        for i,g in enumerate([.08,.43,.72]):
            u=tm(span*.86); f=chord[(i+1)%len(chord)]*(4 if i==0 else 2)
            y=mode(u,f,.90)*env(u,.017,.67)*np.clip((span*.86-u)/.25,0,1)*.042
            add((j+g)*span,y,.25+i*.24)
        if intense:
            for b in range(8):
                u=tm(.65)
                y=(.68*np.sin(TAU*(71*u-22*u*u))+.26*noise(u,45,430))*env(u,.006,.19)*(.18 if b%4==0 else .075)
                add((j+b/8)*span,y,.50)
    air=noise(t,115,900)*(.009 if not intense else .016)*(.72+.22*np.cos(TAU*t/seconds))
    air*=np.minimum(np.minimum(t/.18,(seconds-t)/.18),1)
    L+=air;R+=np.roll(air,115)
    render(name,np.c_[L,R],.64)
music("undertow",[[73.42,110,146.83,174.61],[58.27,87.31,116.54,146.83],[65.41,98,130.81,174.61],[55,82.41,110,146.83]],32)
music("vesper",[[73.42,110,146.83,155.56],[65.41,98,130.81,155.56],[58.27,87.31,116.54,138.59],[55,82.41,110,146.83]],24,True)
music("first-dawn",[[73.42,110,146.83,185],[65.41,98,130.81,164.81],[55,82.41,110,138.59],[73.42,110,146.83,185]],32)
music("salt-and-stone",[[55,82.41,110,130.81],[65.41,87.31,130.81,164.81],[58.27,87.31,116.54,174.61],[49,73.42,98,146.83]],34)
music("flooded-pages",[[65.41,98,130.81,146.83],[58.27,87.31,116.54,164.81],[55,82.41,110,155.56],[65.41,87.31,130.81,174.61]],32,True)
chime("wing",[(0,196,.57),(.08,294,.48),(.16,392,.41),(.24,587,.18)])
fx("spell",1.18,lambda t:noise(t,275,4400)*env(t,.042,.29)+.62*mode(t,194,.53)*env(t,.016,.41)+.3*np.sin(TAU*(330*t+52*t*t))*env(t,.05,.27),.67)
