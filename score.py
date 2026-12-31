"""Original scores for 功夫篮球. Python 3.9+, numpy, scipy. No external samples.
Run python3 score.py [game|film] [output_dir] to print a 48 kHz stereo master.
Beat maps, instrument design, mixing and the two scores are all in this file.
"""
from pathlib import Path
import sys
import numpy as np
from scipy import signal as sig, ndimage
from scipy.io import wavfile
from functools import lru_cache

SR = 48000
pi = np.pi
sine = np.sin
def sec(n): return round(n * SR)
def hz(pitch): return 440 * 2**((pitch-69)/12)
def fall(t, tau): return np.exp(-t/tau)
def gate(t, duration, attack, release):
    return (1-fall(t,attack)) * fall(np.maximum(0,t-duration),release)
def filt(x, freq, kind='lowpass', order=2):
    return sig.sosfilt(sig.butter(order,freq,kind,fs=SR,output='sos'),x,axis=0)
def unit(x):
    return x / max(.001,abs(x).max())
def tvec(d): return np.arange(sec(d))/SR
def noise(t,r): return r.normal(size=len(t))
def body(x, resonances):
    out=x.copy()
    for f,q,g in resonances:
        out += sig.lfilter(*sig.iirpeak(f,q,fs=SR),x)*g
    return out

# Multi-course plucks, damped electric bass, and hammer-struck strings.
def strings(kind,f,t,d,r,vel):
    x=np.zeros_like(t)
    if kind=='bass':
        ph=2*pi*f*(t+.00089*(1-fall(t,.017)))
        for i,a in enumerate([1,.71,.42,.18,.11,.08,.07,.032,.025,.023],1):
            x+=a*sine(ph*i+.12*i)*fall(t,.72/i**.62)
        x+=.07*filt(noise(t,r),1750)*fall(t,.028)
        return np.tanh(1.32*x*gate(t,d,.002,.038))
    if kind=='keys':
        # Tines with velocity-dependent initial brightness
        ph=2*pi*f*t
        x=sine(ph+1.18*vel*sine(2*ph)*fall(t,.12)+.135*vel*sine(7.01*ph)*fall(t,.036))*fall(t,1.05)
        x+=.2*sine(ph*2.003+.32)*fall(t,.46)+.12*sine(ph*.998)*fall(t,1.4)
        return x*gate(t,d,.004,.12)
    # number of courses, inharmonicity, decay, damping, pick position, pick noise
    courses,b,tau,rel,pick,att={
        'lute':([0,.00092],.000056,.44,.092,.187,.21),
        'hammer':([0,-.0021,.00146],.00018,1.02,.34,.229,.086),
        'felt':([0,.00085,-.00093],.000087,1.56,.21,.306,.054),
        'mute':([0],.000033,.162,.043,.23,.2),
        'silk':([0,-.00124],.000043,.86,.18,.119,.095)
    }[kind]
    start=r.uniform(0,.09)
    for j,off in enumerate(courses):
        delay=j*.00091
        tt=np.maximum(0,t-delay)
        bend=.00047 if kind in ('lute','silk') else .000029
        phase=2*pi*f*(1+off)*(tt+bend*(1-fall(tt,.028)))
        for i in range(1,min(20, int(14200/f)+1)):
            level=sine(pi*i*pick)/(i**(.86 if kind!='felt' else 1.36))
            envelope=fall(tt,tau*(320/f)**.25/(1+.125*(i-1)**1.48))
            x+= level * sine(phase*(i*np.sqrt(1+b*i*i))+start*i) * envelope
    x/=len(courses)
    x+=att*vel*filt(noise(t,r),[880,8600],'bandpass')*fall(t,.01)
    x=body(x,[(416,4,.6),(910,5,.48),(1750,5,.44)])
    if kind=='felt': x=filt(x,2100+vel*990)
    return x*gate(t,d,.001 if kind!='felt' else .004,rel)

def wind(kind,f,t,d,r,vel):
    x=np.zeros_like(t)
    if kind=='bow':
        # Separate players on each side of the stage.
        for _ in range(4):
            idx=2*pi*r.uniform(4.7,6.1)*t+r.random()*2*pi
            ph=2*pi*f*((1+r.uniform(-.004,.004))*t+.000115*sine(idx)-r.uniform(0,.0004)*fall(t,.12))
            ph+=r.random()*6
            x+=sine(ph)+.54*sine(2*ph)+.33*sine(3*ph)+.26*sine(4*ph)+.17*sine(5*ph)
            x+=.11*sine(6*ph)+.105*sine(7*ph)+.076*sine(8*ph)+.052*sine(9*ph)
        x=body(x,[(510,4,.76),(2360,3,.6)])
        return filt(x,2800)*gate(t,d,.15,.24)*(.92+.08*sine(4*t))
    a=2*pi*r.uniform(4.85,5.62)*t
    vibrato=(1-fall(t,.17))*sine(a)
    ph=2*pi*f*(t+.00012*vibrato+.00073*fall(t,.043))
    if kind=='reed':
        x=sine(ph)+.46*sine(2*ph)+.34*sine(3*ph)+.29*sine(4*ph)+.21*sine(5*ph)+.09*sine(6*ph)
        x+=.36*sine(.996*ph-.3)+.42*sine(1.993*ph)
        return filt(x,2700)*gate(t,d,.016,.052)*(.78+.22*fall(t,.16))
    breath=filt(noise(t,r),[650,5500],'bandpass')
    x=sine(ph+.017*breath)+.225*sine(2*ph)+.103*sine(3*ph)+.048*sine(5*ph)
    x+=breath*(.071+.18*fall(t,.068))
    return x*gate(t,d,.041,.09)*(1+.049*vibrato)

@lru_cache(maxsize=256)
def instrument(name,pitch,d,variant):
    rng=np.random.default_rng(1051+variant+int(pitch*100)+sum(map(ord,name)))
    tail={'felt':1.36,'bow':1.25,'hammer':1.63,'silk':.82,'keys':.65,'flute':.46}.get(name,.34)
    t=tvec(d+tail)
    fn=wind if name in ('bow','flute','reed') else strings
    return unit(fn(name,hz(pitch),t,d,rng,.78+variant*.07)).astype('f')

# Acoustic drum models. These are percussion parts, with no game recordings.
@lru_cache(maxsize=80)
def kit(name,k):
    r=np.random.default_rng(991+11*k+sum(map(ord,name)))
    t=tvec(dict(open=.52,crash=2.1,big=1.14,shaker=.22,hat=.16).get(name,.61))
    n=noise(t,r)
    def mode(f,tau,bend=0,rate=.03):
        return sine(2*pi*(f*t+bend*rate*(1-fall(t,rate))))*fall(t,tau)
    if name=='kick':
        y=mode(52,.119,124,.021)+.28*mode(106,.054,186,.013)+.25*filt(n,3900)*fall(t,.006)
        y=np.tanh(1.5*y)
    elif name in ('big','high','low'):
        f={'big':73.4,'low':110,'high':164.8}[name]*(.998+.001*k)
        y=mode(f,.27,50)+.51*mode(f*1.57,.18,59)+.37*mode(f*2.12,.133,36)+.17*mode(f*3.4,.11)
        y+=.47*filt(n,1800)*fall(t,.013)+.08*filt(n,4400)*fall(t,.05)
        y=np.tanh(y*1.24)
    elif name=='sn':
        y=.66*mode(183,.081,80,.012)+.4*mode(335,.051,80,.014)
        y+=.42*filt(n,[1020,10500],'bandpass')*(fall(t,.096)+.74*fall(t,.016))
        y+=.67*filt(n,[280,2300],'bandpass')*fall(t,.073)
        y=np.tanh(1.55*y)
    elif name=='clap':
        y=0
        for dt in [0,.008,.016,.025]:
            y+=filt(noise(t,r),[790,3800],'bandpass')*fall(np.maximum(0,t-dt),.012 if dt<.02 else .077)*(t>=dt)
    elif name=='wood':
        y=mode(697,.033,24)+.78*mode(1193,.018)+.44*mode(2026,.017)+.34*n*fall(t,.004)
    else:
        tau={'hat':.024,'open':.115,'crash':.495,'shaker':.032}[name]
        y=filt(n,6700,'highpass',3)
        for f in [4441,6327,8123,9372,10238,12169]:
            y+=.066*sine(2*pi*f*t+r.random())*(1+.48*sine(2*pi*r.uniform(51,374)*t))
        if name=='crash': y+=.54*filt(n,[2400,5500],'bandpass')
        y=filt(y,14700)*fall(t,tau)
        if name=='shaker': y*=1-fall(t,.032)
    return unit(y*np.minimum(1,t/.00072)*np.clip((t[-1]-t)/.042,0,1)).astype('f')

class Score:
    def __init__(self,length,loop,seed):
        self.r=np.random.default_rng(seed)
        self.loop=loop
        self.N=sec(length)
        self.out=np.zeros((self.N,2),dtype='f')
        self.room=np.zeros_like(self.out)
        self.env=np.zeros(self.N,dtype='f')
    def add(self,start,x,amp,pan,send,duck=False):
        p=sec(start)
        if self.loop: p%=self.N
        if p<0: x=x[-p:];p=0
        if p>=self.N: return
        y=x[:,None]*np.sqrt([[.5-.5*pan,.5+.5*pan]])*amp
        parts=[(p,y[:self.N-p])]
        if self.loop and p+len(y)>self.N: parts.append((0,y[self.N-p:]))
        for i,z in parts:
            self.out[i:i+len(z)]+=z
            if send: self.room[i:i+len(z)]+=z*send
        if duck:
            t=tvec(.27);q=min(len(t),self.N-p)
            self.env[p:p+q]+=fall(t[:q],.097)*(1-fall(t[:q],.004))
    def drum(self,start,kind,amp,pan=0):
        send={'kick':.015,'clap':.21,'sn':.15,'big':.31,'crash':.26}.get(kind,.15)
        self.add(start,kit(kind,int(self.r.integers(4))),amp,pan,send,kind=='kick')
    def note(self,start,kind,pitch,d,amp,pan=0,send=None):
        if send is None:
            send={'bass':.012,'mute':.15,'keys':.24,'lute':.275,'hammer':.36,'felt':.37,
                  'silk':.33,'flute':.49,'bow':.4,'reed':.23}[kind]
        x=instrument(kind,pitch,round(d,3),int(self.r.integers(3)))
        self.add(start,x,amp,pan,send)
    def chord(self,start,kind,notes,d,v,width=.5,roll=.011):
        for j,p in enumerate(notes):
            pan=width*((j*2/(len(notes)-1))-1)
            self.note(start+j*roll,kind,p,d,v*(.9+.1*(j%2)),pan)
    def master(self,outfile):
        # Tail wrapping makes delay, room reflections and compressor periodic too.
        for k in range(2):
            t=tvec(1.46 if self.loop else 2.32)
            rv=filt(noise(t,self.r),[240,6100],'bandpass')
            rv*=fall(t,.218 if self.loop else .351)*(1-fall(t,.024))*(t>.022)
            rv*=.95/np.sqrt(rv@rv)
            for delay,gain in [(37,.4),(68,.31),(118,.22),(191,.16)]:
                rv[sec((delay+k*9)/1000)]+=gain
            reverb=sig.fftconvolve(.8*self.room[:,k]+.2*self.room[:,1-k],rv.astype('f'))
            self.out[:,k]+=reverb[:self.N]
            if self.loop: self.out[:len(reverb)-self.N,k]+=reverb[self.N:]
        x=self.out.astype('d')
        x*=1-.127*self.env[:,None]
        pad=sec(.5)
        if self.loop:x=np.concatenate((x[-pad:],x,x[:pad]))
        x=filt(x,32,'highpass')
        x=filt(x,16800)
        rms=np.sqrt(np.maximum(ndimage.uniform_filter1d((x*x).mean(axis=1),sec(.124)),0))
        level=np.percentile(rms,82)
        x*=.179/level
        x*=((np.maximum(.66,rms/level))**(-.39))[:,None]
        x=np.tanh(x*1.15)
        peaks=ndimage.maximum_filter1d(np.max(abs(x),axis=1),size=sec(.045))
        limiter=ndimage.uniform_filter1d(np.minimum(1,.745/np.maximum(peaks,.001)),sec(.029))
        x*=limiter[:,None]
        if self.loop: x=x[pad:-pad]
        else:
            n=sec(1.23)
            x[-n:]*=np.cos(np.linspace(0,pi/2,n))[:,None]**2
        print(outfile,len(x)/SR,'sec, peak',round(20*np.log10(abs(x).max()),2),
              'dBFS, rms',round(20*np.log10(np.mean(x*x)**.5),2),'dBFS')
        wavfile.write(outfile,SR,np.round(x*32767).astype('<i2'))

def game(outfile):
    """抢一步 — 32 measures of 4/4, 128 BPM. D minor with a raised sixth."""
    m=Score(60,True,267)
    six=60/128/4
    # 16th grid. Leave the second/fourth beats clear for the backbeat.
    call=[
        [(0,62,2.4),(3,69,1.4),(6,67,2.5),(10,65,.76),(11,67,.68),(14,60,1.6)],
        [(1,62,2),(6,60,.75),(7,62,1.23),(10,57,2.6)],
        [(0,65,1.7),(3,69,1.65),(6,72,2.8),(10,74,1.4),(13,67,1.91)],
        [(0,69,2.45),(5,65,.9),(6,67,.87),(8,65,1.3),(11,62,2.7)]
    ]
    reply=[
        [(2,74,1.7),(5,72,.72),(6,69,1.6),(9,65,2),(12,67,1.7)],
        [(0,62,3.8),(7,65,.82),(8,67,1.3),(11,60,2.75)],
        [(0,60,1.6),(3,65,1.3),(6,64,2.8),(10,62,.72),(11,64,1.54)],
        [(0,67,2.55),(3,69,2.2),(8,60,1.7),(11,62,2.7)]
    ]
    root=[38,36,34,33,38,31,36,33]
    voicings=[(53,60,64,69),(52,55,62,67),(53,57,60,65),(52,55,60,64),
              (53,60,64,69),(53,58,62,69),(52,55,60,62),(52,55,62,69)]
    for bar in range(32):
        group=bar//4
        i=bar%4;j=bar%8
        drop=group==4
        full=group in (1,3,6,7)
        end=bar in [7,15,23,31]
        def T(n): return (bar*16+n+(.096 if n%2==1 else 0))*six
        def hit(n,name,v,pan=0,lag=0):
            m.drum(T(n)+lag+(0 if name=='kick' else m.r.uniform(-.003,.003)),name,v*m.r.uniform(.94,1.03),pan)
        stop=11 if end else 16
        kicks=[[0,3,7,10],[0,6,8,11,14],[0,3,6,10,15],[0,2,7,10,14]][i]
        if drop: kicks=[[0,10],[0,7],[0,11],[0,7,10]][i]
        for n in kicks:
            if n<stop: hit(n,'kick',.762 if n%2==0 else .564)
        for n in ([8] if drop else [4,12]):
            if n<stop:
                hit(n,'sn',.381,.03,.009)
                hit(n,'clap',.216,-.13,.011)
                if full: hit(n,'clap',.164,.35,.023)
        if not drop and not end:
            for n in ([9,15] if i%2==0 else [3,10]): hit(n,'sn',.1,-.15)
        for n in range(0,stop,2 if not drop else 4):
            if n in (6,14) and full:hit(n,'open',.174,.26)
            else:hit(n,'hat',.18 if n%4 else .098,.24,.006)
        if group not in (0,4):
            for n in range(1,stop,2):hit(n,'shaker',.064 if n%4==1 else .1,-.48,-.007)
        if i in (1,3):
            for n in [2,5,11]:
                if n<stop:hit(n,'wood',.108,-.31)
        if i==0 and group in (1,3,5,6):
            hit(0,'crash',.21,-.21)
            hit(0,'big',.31)
        if end:
            fill=[(11,'high'),(12,'sn'),(13,'low'),(14,'big'),(15,'sn')]
            if bar==15:fill=[(11,'sn'),(12,'low')]
            if bar==31:fill=[(11,'big'),(14,'wood'),(15,'high')]
            for n,name in fill:hit(n,name,.28+.12*(n%2==0),(13-n)*.19)
        bass=root[j]
        groove=[(0,0,2.5),(3,12,1.4),(6,7,1.65),(8,0,1.38),(10,0,2.86),(14,12,.93)]
        if i%2:groove=[(0,0,4),(6,7,1.42),(7.91,12,1.62),(11,0,1.62),(14,root[(j+1)%8]-bass-1,1.4)]
        if drop:groove=[(0,0,6),(10,7,2)]
        for step,delta,duration in groove:
            if step<stop:m.note(T(step),'bass',bass+delta,duration*six,.469 if delta==0 else .32)
        for n in ([2,10] if drop else [2,7,13] if i%2==0 else [3,10,14]):
            if n<stop:m.chord(T(n)+.004,'keys',voicings[j],six*(3.6 if drop else 1.28),.145,.51,.004)
        # Picked answer across the stereo field, with slides into stressed notes.
        phrase=(reply if group in (2,3,5,7) else call)[i]
        if group==5: phrase=phrase[-2:]
        if drop: phrase=phrase[:2] if i%2==0 else [(7,62,2.4),(10,57,3)]
        for n,p,d in phrase:
            if n>=stop: continue
            if n in (6,11) and d>1.25:
                m.note(T(n)-.049,'lute',p-2,.041,.137,-.15)
            m.note(T(n),'silk' if drop else 'lute',p,d*six,.455 if n%2==0 else .371,-.09)
            if group in (1,3,6) and n in (0,6,11):
                m.note(T(n)+.009,'reed',p-12,d*six*.74,.218,.25)
            if drop or group==5:
                m.note(T(n)+3*six,'silk',p,d*six,.103,.55)
        if group==5:
            for n,p,d in [[(0,74,4.8),(6,72,1.5),(9,69,4.7)],[(0,67,2.1),(3,65,2.6),(7,62,5.8)],
                          [(2,69,1.6),(5,72,2.5),(9,74,4)],[(0,72,2.6),(3,69,2.2),(6,67,3)]][i]:
                m.note(T(n),'flute',p,d*six,.205,.18)
        if group==6 and i in (0,2):
            for n,p in [(12,74),(12.5,74),(13,74),(13.5,74),(14,77),(15,79)]:
                m.note(T(n),'lute',p,.067,.162,.36)
        if full and i%2 and not end:
            for n,p in [(12,69),(14,72)]:
                m.note(T(n),'reed',p,.145,.205,.29)
                m.note(T(n),'reed',p-12,.145,.188,-.3)
        if not drop:
            for n in [2,5,10,13]:
                if n<stop:m.note(T(n),'mute',voicings[j][n%4],.067,.166,.42)
    m.master(outfile)

def film(outfile):
    """两盏灯 — first light, the bet, the tournament and the return. 1787 frames."""
    m=Score(1787/30,False,103)
    # Voicings for sustained strings, bass and broken piano. Key centre D.
    vo={
        'D':(38,50,57,64,66),'D6':(38,54,59,64,69),'A':(33,52,57,61,64),
        'As':(33,52,57,62,64),'G':(31,50,55,59,69),'G7':(31,50,54,59,62),
        'B':(35,50,57,62,66),'E':(40,52,55,62,66),'F':(42,54,57,61,64),
        'D/F':(42,50,57,62,64),'G/A':(33,50,55,59,62),'A/C':(37,52,57,61,64)
    }
    def swell(at,name,d,v):
        notes=vo[name]
        for i,p in enumerate(notes):
            m.note(at+.012*i,'bow',p,d,v*[1.27,.88,.85,1,.94][i],[-.18,.57,-.58,-.34,.35][i])
    def piano(at,name,d,v):
        notes=vo[name]
        m.note(at,'felt',notes[0],d*.88,v*1.19,-.15)
        m.chord(at+.037,'felt',notes[1:],d*.81,.72*v,.48,.036)
    def line(start,kind,mel,v,pan=0,stretch=1):
        for t,p,d,a in mel:
            m.note(start+stretch*t,kind,p,d*stretch,v*a,pan)
    light=[(.11,69,.47,.85),(.695,76,.61,1),(1.43,74,.44,.91),(1.99,71,.28,.82),
           (2.69,69,.67,.96),(3.55,66,.78,.82)]
    piano(.035,'D6',2.47,.282)
    line(0,'hammer',light,.342,-.14)
    line(.054,'felt',light,.209,.25)
    swell(.1,'D6',2.4,.064)
    piano(2.67,'G7',2.05,.26)
    swell(2.66,'G7',1.72,.086)
    # A quiet thought before the championship prize appears.
    line(4.79,'silk',[(0,62,.78,1),(.98,64,.6,.83),(1.32,66,.45,.76)],.273,.27)
    piano(6.33,'B',1.75,.233)
    swell(6.3,'B',1.72,.095)
    line(6.34,'flute',[(.03,69,.58,1),(.72,76,.39,.92),(1.27,74,.63,1),(1.91,71,.84,.96),
                       (2.92,74,.45,1),(3.55,76,.51,.83)],.217,.1)
    for j,(at,key) in enumerate([(8.21,'G'),(9.55,'As')]):
        piano(at,key,1.29,.259)
        swell(at,key,1.2,.119)
        for i,p in enumerate([vo[key][1],vo[key][3],vo[key][4],vo[key][3]+12]):
            m.note(at+i*.326,'hammer',p,.34,.22-.02*i,-.26+.12*i)
    line(10.86,'mute',[(0,57,.2,1),(.44,64,.15,.88)],.327,-.15)
    line(12.12,'lute',[(0,50,.26,1),(.28,57,.21,.83),(.58,62,.33,1)],.367,.15)
    m.note(12.12,'felt',38,.44,.28)
    # Start each new section on a picture cut, divide it into complete bars.
    def playbar(at,end,key,k,energy):
        u=(end-at)/16
        def T(n):return at+n*u
        notes=vo[key]
        piano(at,key,end-at,.186+.063*energy)
        swell(at,key,end-at-.057,.067+.074*energy)
        for i,n in enumerate([0,3,6,10,12,14]):
            p=notes[[1,2,3,2,4,3][i]]
            m.note(T(n),'mute',p,u*1.35,.222+energy*.114,-.35)
            if energy>.77:
                m.note(T(n),'bow',p-12,u*.82,.193,.15)
                m.note(T(n)+.012,'silk',p+12,u*1.6,.137,.43)
        for n in [0,8] if energy<.73 else [0,6,8,11,14]:
            m.note(T(n),'bass',notes[0]+(12 if n==11 else 0),1.87*u,.235*energy)
        for n in ([0,10] if energy<.72 else [0,3,6,10,12]):
            m.drum(T(n),'big' if n==0 else 'low',(.467 if n==0 else .293)*energy,-.07)
            if energy>=.79 and n%2==0: m.drum(T(n),'kick',.459*energy)
        for n in [4,12]:
            m.drum(T(n)+.006,'wood',.206*energy,.3)
            if energy>.72:
                m.drum(T(n),'sn',.248*energy,-.02)
                m.drum(T(n)+.018,'clap',.164*energy,.26)
        for n in range(2,16,2):
            m.drum(T(n)-.006,'shaker',(.147 if n%4 else .078)*energy,-.46)
        if k%2:
            for n in [13,14,15]:m.drum(T(n),'high' if n==13 else 'low',.209*energy,.13*(14-n))
        if k==0:m.drum(at,'crash',.18*energy,-.33)
    moves=[(0,62,.21,1),(.37,66,.19,.84),(.76,69,.26,1),(1.25,71,.15,.82),(1.51,69,.28,.92),
           (2.05,66,.24,1),(2.43,64,.32,.87),(3.07,62,.31,.96)]
    playbar(13.56,15.60,'D',0,.61)
    playbar(15.60,17.18,'G',1,.53)
    line(13.56,'lute',moves,.337,-.05)
    line(15.60,'flute',[(0,78,.16,1),(.25,76,.19,.88),(.71,74,.4,.95)],.155,.29)
    # Leave a hole for the line about bringing a basketball to a fight.
    line(17.73,'mute',[(0,50,.22,1),(.27,57,.17,1),(.65,62,.26,.88)],.39,-.13)
    for i,(st,ed,key) in enumerate([(18.8,20.19,'B'),(20.19,21.76,'As')]):
        playbar(st,ed,key,i,.68+.17*i)
    line(18.81,'hammer',[(0,66,.3,.88),(.34,69,.46,1),(.96,71,.34,.86),(1.4,74,.56,1),(2.12,76,.4,.96)],.297,.23)
    for j,key in enumerate(['D','G','B','E','A']):
        playbar(21.76+1.952*j,21.76+1.952*(j+1),key,j,[.8,.82,.87,.77,.95][j])
    team=[(0,69,.76,1),(.97,76,.56,.97),(1.7,74,.48,.86),(2.39,71,.54,1),(3.17,69,.52,.93),
          (3.91,66,.4,1),(4.63,69,.31,.85),(5.12,71,.46,1),(5.84,76,.74,1),(6.78,74,.6,.85),
          (7.81,73,.62,.9),(8.53,76,.38,1),(9.02,81,.45,.91)]
    line(21.76,'flute',team,.21,.04)
    line(21.76,'lute',[(t,p-12,d*.77,v) for t,p,d,v in team],.267,-.14)
    for at,key in [(31.52,'B'),(33.69,'G/A')]:
        playbar(at,at+2.17,key,0 if key=='B' else 1,.99)
        for i,p in enumerate([2,3,4,3,4,3,4,3]):
            m.note(at+i*.271,'hammer',vo[key][p]+12,.166,.187,.42 if i%2 else -.36)
    for i in range(7):
        m.drum(35.11+i*.093,'high',.115+.041*i,.32-.1*i)
    # Return of the two-note idea during the timeout.
    line(35.92,'felt',light[:3],.365,0)
    line(35.96,'hammer',light[:2],.183,-.22)
    swell(36.21,'As',1.87,.069)
    for i,key in enumerate(['B','G','As']):
        playbar(38.5+2.15*i,38.5+2.15*(i+1),key,i,1.14)
    last=[(0,66,.63,.9),(.8,69,.46,.95),(1.46,71,.48,1),(2.15,74,.92,1),(3.21,76,.41,.87),
          (3.74,78,.45,.9),(4.3,81,.91,1),(5.38,76,.58,.84)]
    line(38.5,'flute',last,.22,.05)
    line(38.51,'bow',last,.23,-.24)
    line(38.5,'hammer',[(t,p-12,d,v) for t,p,d,v in last],.316,.23)
    # Home. No foley. The first phrase comes back over a different bass.
    for at,ed,key,v in [(44.96,47.66,'D/F',.16),(47.66,50.47,'G7',.149),
                        (50.47,53.30,'B',.134),(53.3,55.95,'G',.117),
                        (55.95,57.03,'As',.081),(57.03,59.45,'D6',.073)]:
        piano(at,key,ed-at,.255)
        swell(at,key,ed-at-.1,v)
    line(44.96,'flute',light,.182,.13)
    line(44.96,'hammer',light,.272,-.17)
    end=[(.04,66,.35,.87),(.72,69,.5,.97),(1.44,74,.76,1),(2.84,71,.62,.9),
         (3.65,69,.46,.88),(4.35,66,.55,.81),(5.47,64,.71,.85),(6.57,62,1.65,1)]
    line(50.46,'felt',end,.329,.09)
    line(50.46,'silk',end,.207,-.13)
    line(57.03,'hammer',[(0,74,1.52,.86),(.18,81,1.2,.57)],.17,.18)
    m.master(outfile)

if __name__=='__main__':
    which=sys.argv[1] if len(sys.argv)>1 else 'both'
    path=Path(sys.argv[2]) if len(sys.argv)>2 else Path('.work/masters')
    path.mkdir(parents=True,exist_ok=True)
    if which not in ('game','film','both'): raise SystemExit('Choose game, film or both')
    if which!='film': game(path/'game.wav')
    if which!='game': film(path/'film.wav')
