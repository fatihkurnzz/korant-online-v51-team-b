"""Make a review copy aligned to the CDP frame clock. Raw captures stay untouched."""
import argparse
import json
import subprocess
import tempfile
from pathlib import Path

def render(folder, output):
    folder=folder.resolve()
    data=json.loads((folder/"av.json").read_text())
    recording=data.get("recording")
    frames=[f for f in data["frames"] if f.get("documentMs",-1)>=0]
    if not recording or len(frames)<2 or not data.get("timebase",{}).get("navigationMonotonicSeconds"):
        raise ValueError("Aynı belgeye ait monotonic kare ve ses kaydı gerekli")
    start=frames[0]["documentMs"]
    timing=recording["started"]-start
    audio=(folder/recording["file"]).resolve()
    if not audio.is_relative_to(folder):
        raise ValueError("Ses yolu oturum dizini dışında")
    with tempfile.TemporaryDirectory() as tmp:
        manifest=Path(tmp)/"frames.ffconcat"
        lines=["ffconcat version 1.0"]
        for i,f in enumerate(frames):
            name=f["name"]
            if not name.isascii() or len(name)!=10 or not name[:6].isdigit() or not name.endswith(".jpg"):
                raise ValueError("Geçersiz kare dosyası")
            frame=folder/"av-frames"/name
            quoted=str(frame).replace("'","'\\''")
            lines.append(f"file '{quoted}'")
            if i+1<len(frames):
                elapsed=(frames[i+1]["documentMs"]-f["documentMs"])/1000
                lines.append(f"duration {max(0.001,elapsed):.6f}")
        manifest.write_text("\n".join(lines)+"\n")
        offset=["-ss",f"{-timing/1000:.6f}"] if timing<0 else []
        delay=["-af",f"adelay={round(timing)}:all=1"] if timing>=0 else []
        subprocess.run(["ffmpeg","-v","error","-n","-safe","0","-f","concat","-i",str(manifest),
                        *offset,"-i",str(audio),*delay,"-vf","scale=trunc(iw/2)*2:trunc(ih/2)*2",
                        "-fps_mode","vfr","-c:v","libx264","-pix_fmt","yuv420p","-c:a","aac",str(output)],check=True)

if __name__=="__main__":
    cli=argparse.ArgumentParser()
    cli.add_argument("capture",type=Path)
    cli.add_argument("output",type=Path)
    args=cli.parse_args()
    render(args.capture,args.output)
