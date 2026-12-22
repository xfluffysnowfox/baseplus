"""Test harness: serves Base+ locally, mocks the GitHub git API over a copy of the data repo, and fakes the YouTube player."""
import base64, hashlib, json, os, re, shutil, threading, functools, http.server, socketserver
from playwright.sync_api import sync_playwright

APP = '/home/claude/baseplus'  # set to your clone of this repo
DATA = '/home/claude/baseplus-data'  # set to your clone of baseplus-data
PORT = 8123

FAKE_YT = r"""
window.YT={Player:class{constructor(id,o){this.o=o;this.t=0;this.dur=4;this.vol=100;this.st=-1;const el=document.getElementById(id);
  const d=document.createElement('div');d.id=id;d.style.cssText='width:100%;height:100%;display:grid;place-items:center;font:700 22px/1.2 sans-serif;color:#fff;background:linear-gradient(135deg,#3b1d6e,#b0173a)';
  d.textContent='EDIT '+o.videoId;el.replaceWith(d);this.el=d;window.__ytPlays=(window.__ytPlays||[]).concat(o.videoId);
  setTimeout(()=>{o.events.onReady&&o.events.onReady({target:this})},60)}
  playVideo(){if(window.__ytFail){setTimeout(()=>this.o.events.onError&&this.o.events.onError({}),50);return}
    setTimeout(()=>{this.st=1;this.o.events.onStateChange({data:1});const t0=performance.now();this.iv=setInterval(()=>{this.t=(performance.now()-t0)/1000;if(this.t>=this.dur){clearInterval(this.iv);this.st=0;this.o.events.onStateChange({data:0})}},100)},250)}
  setVolume(v){this.vol=v;window.__ytVol=v}getDuration(){return this.dur}getCurrentTime(){return this.t}destroy(){clearInterval(this.iv);this.el&&this.el.remove()}}};
setTimeout(()=>window.onYouTubeIframeAPIReady&&window.onYouTubeIframeAPIReady(),30);
"""

def blob_sha(b):
    return hashlib.sha1(b'blob %d\0' % len(b) + b).hexdigest()

class Repo:
    def __init__(self, src):
        self.files = {}
        for root, _, fs in os.walk(src):
            if '/.git' in root or root.endswith('.git'): continue
            for f in fs:
                p = os.path.relpath(os.path.join(root, f), src)
                if p.startswith('.git/'): continue
                self.files[p] = open(os.path.join(root, f), 'rb').read()
        self.head = 'c0'; self.n = 0; self.commits = []
    def handle(self, route, request):
        url = request.url; m = re.match(r'https://api\.github\.com/repos/[^/]+/[^/]+(.*)$', url)
        path = m.group(1) if m else ''
        meth = request.method
        def js(o, status=200): route.fulfill(status=status, content_type='application/json', body=json.dumps(o), headers={'Access-Control-Allow-Origin': '*'})
        if meth == 'OPTIONS':
            return route.fulfill(status=204, headers={'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*'})
        if path in ('', '/'): return js({'full_name': 'x/y'})
        if path.startswith('/git/ref/heads/'): return js({'object': {'sha': self.head}})
        if path.startswith('/git/commits/') and meth == 'GET': return js({'tree': {'sha': 't' + self.head}})
        if path == '/git/trees' and meth == 'POST':
            body = json.loads(request.post_data)
            self.pending = {e['path']: e['content'].encode() for e in body['tree']}
            return js({'sha': 'tree-new'})
        if path == '/git/commits' and meth == 'POST':
            body = json.loads(request.post_data); self.n += 1; self.msg = body['message']
            return js({'sha': 'c%d' % self.n})
        if path.startswith('/git/refs/heads/') and meth == 'PATCH':
            self.files.update(self.pending); self.head = 'c%d' % self.n; self.commits.append((self.msg, list(self.pending)))
            return js({'object': {'sha': self.head}})
        if path.startswith('/git/trees/'):
            return js({'tree': [{'path': p, 'type': 'blob', 'sha': blob_sha(b)} for p, b in self.files.items()], 'truncated': False})
        if path.startswith('/git/blobs/'):
            sha = path.split('/')[-1]
            for p, b in self.files.items():
                if blob_sha(b) == sha:
                    if 'raw' in (request.headers.get('accept') or ''):
                        return route.fulfill(status=200, body=b, headers={'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/octet-stream'})
                    return js({'content': base64.b64encode(b).decode(), 'encoding': 'base64'})
            return js({'message': 'Not Found'}, 404)
        return js({'message': 'unhandled ' + meth + ' ' + path}, 404)

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

def serve():
    h = functools.partial(Quiet, directory=APP)
    socketserver.TCPServer.allow_reuse_address = True
    s = socketserver.ThreadingTCPServer(('127.0.0.1', PORT), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s

def open_app(p, repo, w=412, h=900, fixed=None, tz='Asia/Kolkata'):
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--autoplay-policy=no-user-gesture-required'])
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, timezone_id=tz, service_workers='block')
    ctx.add_init_script("localStorage.setItem('baseplus.cfg',JSON.stringify({owner:'xfluffysnowfox',repo:'baseplus-data',branch:'main',token:'test',exp:'',skip:false}))")
    ctx.route('https://api.github.com/**', repo.handle)
    ctx.route('https://www.youtube.com/iframe_api', lambda r, q: r.fulfill(status=200, content_type='text/javascript', body=FAKE_YT))
    ctx.route('https://www.youtube.com/oembed**', lambda r, q: r.fulfill(status=404, body=''))
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
    if fixed: pg.clock.install(time=fixed)
    return b, ctx, pg, errs

def go(pg, route, ms=1500):
    """Open a tab of the shell, e.g. go(pg, 'mind/room')."""
    pg.evaluate("r=>{location.hash='#'+r}", route); pg.wait_for_timeout(ms)
