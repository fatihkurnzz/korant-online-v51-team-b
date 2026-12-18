"""Korant'a özgü kısa çalgı ve metal sesleri. Harici örnek veya oyun verisi kullanmaz."""
from array import array
from math import exp, pi, sin, tanh
from pathlib import Path
import sys
import wave

HZ = 44100
OUT = Path(__file__).resolve().parents[1] / "KorantKesit/Assets/Resources/KorantVurus"


def titre(t, f, omur, kayma=0, t0=0):
    d = t - t0
    if d <= 0:
        return 0
    faz = f * d + kayma * .026 * (1 - exp(-d / .026))
    return sin(2*pi*faz) * exp(-d/omur)


def ses(ad, sure):
    # Tekrarlanabilir sürtünme dokusu. Aynı dosya her çalışmada tekrar kurulabilir.
    ham = array('d')
    x, alt, ust = 1, 0, 0
    for i in range(round(HZ*sure)):
        t = i/HZ
        x = (48271*x) % 2147483647
        beyaz = x/1073741824 - 1
        alt += .065*(beyaz-alt)
        ust += .42*(beyaz-ust)
        surtunme = ust-alt
        if ad == 'yay':
            # Gergin kiriş, ahşap gövdenin cevabı, uzaklaşan okun havası.
            v = sum(g*titre(t, 153*n*(1+.0006*n*n), .095/n**.53, 51*n)
                    for n,g in enumerate((.68,.41,.24,.05,.16,.12,.07,.04,.03),1))
            v += .33*titre(t,382,.038,43,.004) + .18*titre(t,771,.024,-27)
            v += 1.1*surtunme*exp(-t/.006)+.46*surtunme*exp(-((t-.064)/.037)**2)
        elif ad == 'mizrak':
            # Dar bir ıslık ve ardından kısa metal ucu ile ahşap sapın rezonansı.
            v = .67*surtunme*exp(-((t-.019)/.016)**2)
            v += .72*titre(t,180,.047,125,.018)+.25*titre(t,611,.056,9,.019)
            v += sum(g*titre(t,f,r,4,.019) for f,r,g in
                     [(1180,.085,.19),(2161,.06,.11),(3662,.038,.08),(5020,.023,.06)])
            v += 1.12*(beyaz-alt)*exp(-abs(t-.020)/.004)
        else:
            # Künt darbe ve gövdeden sonra gecikmeli zırh halkaları.
            v = .92*titre(t,78,.090,148)+.52*titre(t,171,.076,65,.005)
            v += (1.8*alt+.43*surtunme)*exp(-t/.046)
            v += sum(g*titre(t,f,r,2,d) for f,r,g,d in
                     [(373,.123,.35,.003),(613,.132,.18,.014),(935,.088,.21,.002),
                      (1552,.071,.12,.008),(2301,.069,.13,.034),(3209,.048,.08,.039)])
        fade = min(1,t/.0015,(sure-t)/.035)
        ham.append(tanh(v)*fade*fade)
    gain = 16200/max(map(abs,ham))
    out = array('h',(round(s*gain) for s in ham))
    if sys.byteorder!='little':
        out.byteswap()
    return out.tobytes()


if __name__ == '__main__':
    OUT.mkdir(parents=True,exist_ok=True)
    for name, duration in [('yay',.48),('mizrak',.44),('gurz',.65)]:
        data = ses(name,duration)
        path = OUT / (name+'.wav')
        if '--denetle' in sys.argv:
            with wave.open(str(path)) as wav:
                assert (wav.getnchannels(),wav.getsampwidth(),wav.getframerate())==(1,2,HZ)
                assert wav.readframes(wav.getnframes())==data, name
        else:
            with wave.open(str(path),'wb') as wav:
                wav.setparams((1,2,HZ,0,'NONE',''))
                wav.writeframes(data)
