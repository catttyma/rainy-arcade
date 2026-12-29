"""Capture the page in headless Edge. Usage:
  python tools/shot.py NAME "query=string" [NAME2 "query2" ...]
Captures run two at a time (a machine-wide limit shared by all callers).
Set GPU=low to test on the integrated GPU, SIZE=640,900 and DPR=1.5 for another window. Writes shots/NAME.jpg and prints shots/NAME.log (errors, timings, draw calls)."""
import concurrent.futures as cf, os, shutil, subprocess, sys, tempfile, time, urllib.request
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOTS = os.path.join(ROOT, 'shots'); PORT = 5326; LIMIT = 50
EDGE = next(p for p in (r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
                        r'C:\Program Files\Microsoft\Edge\Application\msedge.exe') if os.path.exists(p))

def acquire():
    import msvcrt
    while True:
        for i in range(2):
            f = open(os.path.join(tempfile.gettempdir(), f'street-shot-{i}.lock'), 'a+')
            try:
                f.seek(0); msvcrt.locking(f.fileno(), msvcrt.LK_NBLCK, 1); return f
            except OSError: f.close()
        time.sleep(.25)

def shoot(name, query):
    img, log = (os.path.join(SHOTS, name + e) for e in ('.jpg', '.log'))
    lock = acquire(); prof = tempfile.mkdtemp(prefix='street-edge-')
    for p in (img, log):
        if os.path.exists(p): os.remove(p)
    p = subprocess.Popen([EDGE, '--headless=new', f'--user-data-dir={prof}', '--no-first-run', '--disable-extensions',
        '--enable-unsafe-webgpu', *([] if os.environ.get('GPU') == 'low' else ['--force_high_performance_gpu']), '--mute-audio', '--window-size=' + os.environ.get('SIZE', '1280,760'), '--force-device-scale-factor=' + os.environ.get('DPR', '1'),
        f'http://127.0.0.1:{PORT}/{os.environ.get('BASE','')}?shot={name}&{query}'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        end = time.time() + LIMIT
        while time.time() < end and not os.path.exists(log): time.sleep(.2)
        text = open(log, encoding='utf8').read() if os.path.exists(log) else 'TIMEOUT: page never reported'
    finally:
        subprocess.run(['taskkill', '/T', '/F', '/PID', str(p.pid)], capture_output=True)
        lock.close(); time.sleep(.3); shutil.rmtree(prof, ignore_errors=True)
    return f'== {name} ({"image ok" if os.path.exists(img) else "NO IMAGE"})\n{text}'

if __name__ == '__main__':
    a = sys.argv[1:]
    try: urllib.request.urlopen(f'http://127.0.0.1:{PORT}/index.html', timeout=3).close()
    except Exception: sys.exit(f'dev server is not running on {PORT}')
    os.makedirs(SHOTS, exist_ok=True)
    with cf.ThreadPoolExecutor(2) as ex:
        out = list(ex.map(lambda t: shoot(*t), zip(a[::2], a[1::2])))
    print('\n'.join(out))
