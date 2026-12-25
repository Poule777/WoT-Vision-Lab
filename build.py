"""Build the complete Windows x64 archive. Requires Python 3.9+, Zig 0.14.1 and WebView2 NuGet."""
from pathlib import Path
import hashlib, os, subprocess, sys, tempfile, zipfile
root=Path(__file__).resolve().parent
out=Path(sys.argv[1]).resolve()
sdk=Path(sys.argv[2]).resolve()
if hashlib.sha256(sdk.read_bytes()).hexdigest()!='911a472128c82ac8baa0c486c23342cc9dd6e7dc50d754e676726642ca065c60':
    raise SystemExit('Supply the original Microsoft.Web.WebView2 1.0.3650.58 NuGet package.')
zig=os.environ.get('ZIG','zig')
def run(*a):subprocess.run(a,cwd=root/'native',check=True)
out.mkdir(parents=True,exist_ok=True)
run(sys.executable,root/'pack.py',out)
with tempfile.TemporaryDirectory() as d:
    w=Path(d)
    with zipfile.ZipFile(sdk) as z:
        for f in ['include/WebView2.h','x64/WebView2Loader.dll','x64/WebView2Loader.dll.lib']:
            (w/Path(f).name).write_bytes(z.read('build/native/'+f))
    exe=w/'WoTVisionLab.exe'
    run(zig,'rc','/fo',w/'vision.res','vision.rc')
    run(zig,'cc','-municode','-target','x86_64-windows-gnu','-Wl,--subsystem,windows','-Os','-s',
        '-Wall','-Wextra','-I.','-isystem',w,'main.c',w/'vision.res',w/'WebView2Loader.dll.lib',
        '-luser32','-lole32','-lshell32','-lgdi32','-lshlwapi','-ldwmapi','-o',exe)
    with zipfile.ZipFile(out/'WoTVisionLab-1.3-win64.zip','w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
        for f in [exe,w/'WebView2Loader.dll',out/'WoTVisionLab.html',root/'README.txt',root/'LICENSE',root/'DISCLAIMER.md']:
            z.write(f,'WoTVisionLab/'+f.name)
        for f in sorted((root/'notices').glob('*.txt')):
            z.write(f,'WoTVisionLab/notices/'+f.name)
with zipfile.ZipFile(out/'WoTVisionLab-1.3-source.zip','w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
    for f in sorted(root.rglob('*')):
        rel=f.relative_to(root)
        if f.is_file() and rel.parts[0] in {'app','test','native','notices','pack.py','build.py','README.md','README_RU.md','README.txt','LICENSE','spotting.mmd','CHANGELOG.md','CONTRIBUTING.md','DISCLAIMER.md','SECURITY.md','docs','BUILD-REVIEW.md','PUBLICATION-BLOCKERS.md','ASSET-AUDIT.md','RELEASE-READINESS.md'} and '__pycache__' not in rel.parts:
            z.write(f,'WoTVisionLab-source/'+rel.as_posix())
