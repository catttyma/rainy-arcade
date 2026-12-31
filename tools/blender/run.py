"""Run carving scripts in Blender, at most two at once on this machine whoever asks (100 s each).
  python tools/blender/run.py "lion.py male" "lion.py female" ..."""
import concurrent.futures as cf, msvcrt, os, subprocess, sys, tempfile, time
HERE = os.path.dirname(os.path.abspath(__file__)); BLENDER = os.environ.get('BLENDER', 'blender')
def lock():
    while True:
        for i in range(2):
            f = open(os.path.join(tempfile.gettempdir(), f'carve-{i}.lock'), 'a+')
            try: f.seek(0); msvcrt.locking(f.fileno(), msvcrt.LK_NBLCK, 1); return f
            except OSError: f.close()
        time.sleep(.25)
def one(job):
    s, *a = job.split(); l = lock()
    try:
        r = subprocess.run([BLENDER, '-b', '--factory-startup', '--python-exit-code', '1', '-P', os.path.join(HERE, s), '--', *a], capture_output=True, text=True, encoding='utf8', errors='replace', timeout=100)
        t = [x for x in (r.stdout + r.stderr).splitlines() if x.startswith('CARVED') or 'Traceback' in x or 'Error' in x or x.startswith('  ')]
        return f'== {job} (exit {r.returncode})\n' + '\n'.join(t[-14:])
    except subprocess.TimeoutExpired: return f'== {job} TIMEOUT 100 s: larger step or smaller bounds'
    finally: l.close()
if __name__ == '__main__':
    with cf.ThreadPoolExecutor(2) as ex: print('\n'.join(ex.map(one, sys.argv[1:])))
