"""Generate seamless mono ambience loops for positional playback."""
import math, random, struct, wave
from pathlib import Path
random.seed(31)
rate=22050
N=8*rate
for key in ('brook','oar','rain','night','bird'):
    a=[0.0]*N
    low=0
    for i in range(N):
        r=random.uniform(-1,1)
        low=.94*low+.06*r
        a[i]=low*.78 if key=='brook' else r*.118 if key=='rain' else 0
    for j in range(dict(brook=210,oar=3,rain=850,night=12,bird=5)[key]):
        start=int((j*2.6 if key=='oar' else random.random()*8)*rate)
        duration=dict(brook=.09,oar=.94,rain=.024,night=.6,bird=.32)[key]
        freq=random.uniform(.7,1.3)*dict(brook=490,oar=138,rain=1460,night=3340,bird=2130)[key]
        phase=0
        for i in range(int(rate*duration)):
            t=i/rate
            u=t/duration
            phase+=math.tau*freq*(1+.25*math.sin(5*u))/rate
            s=math.sin(phase)*math.sin(u*math.pi)**2
            if key=='night': s*=max(0,math.sin(82*t))
            if key=='oar': s=s*.24+random.uniform(-1,1)*.44*math.sin(u*math.pi)**4
            a[(start+i)%N]+=s*dict(brook=.093,oar=.65,rain=.075,night=.18,bird=.18)[key]
    with wave.open(str(Path('app/src/main/assets')/(key+'.wav')),'wb') as w:
        w.setparams((1,2,rate,N,'NONE',''))
        w.writeframes(struct.pack('<%dh'%N,*(int(max(-1,min(1,v))*30000) for v in a)))
