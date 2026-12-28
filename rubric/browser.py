"""从根目录运行 python -B rubric/browser.py 新证据目录 [单页文件]"""
import sys, pathlib, subprocess, time, json, platform, datetime, urllib.request
from importlib.metadata import version
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf8')
root=pathlib.Path.cwd()
out=pathlib.Path(sys.argv[1])
out.mkdir(exist_ok=False,parents=True)
replays=json.loads((root/'reference/replay.json').read_text(encoding='utf8'))
errors=[]; external=[]; requests=[]; trace=[]
def now():return datetime.datetime.now().astimezone().isoformat(timespec='seconds')
def record(title):
    s=state()
    trace.append(dict(at=now(),test=title,state=s,info=page.inner_text('#msg')))
    print(title,s['t'],s['f']+1,s['key'],s['won'],len(s['plan']),flush=True)
def shot(name):
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    page.screenshot(path=out/(name+'.png'),full_page=True)
def click(selector):page.locator(selector).click()
def state():return json.loads(page.get_attribute('#board','data-state'))
def key(k):page.keyboard.press(k)
def wait(ms):page.wait_for_timeout(ms)
def show(url):
    page.goto(url,timeout=12000)
    page.wait_for_selector('#board[data-state]')
    assert state()['t']==0
def network(route):
    u=route.request.url
    if u.startswith(url) or u.startswith('file:') or u.startswith('data:'): route.continue_()
    else:external.append(u.split(':')[0]);route.abort()
def local(command,code):
    r=subprocess.run(command,timeout=20,capture_output=True,encoding='utf8')
    log=(r.stdout+r.stderr).replace(root.as_uri(),'<root>').replace(str(root),'<root>')
    print(now(),' '.join(command),'exit',r.returncode,log,flush=True)
    assert r.returncode==code
    if code:assert '3 !== 2' in log
print(now(),platform.system(),platform.version(),'playwright',version('playwright'))
local(['node','--version'],0)
local(['node','test.mjs'],0)
local(['node','rubric/check.mjs'],0)
local(['node','test.mjs','2'],1)
server=subprocess.Popen(['node','serve.mjs'],stdout=subprocess.PIPE,text=True)
try:
    from queue import Queue
    from threading import Thread
    lines=Queue()
    Thread(target=lambda:lines.put(server.stdout.readline().strip()),daemon=True).start()
    url=lines.get(timeout=8)
    assert url.endswith(':4173/') and server.poll() is None
    with urllib.request.urlopen(url,timeout=4) as r:
        assert r.status==200
    print(now(),'node serve.mjs','loopback ready 200')
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome',headless=True,args=['--disable-background-networking','--renderer-process-limit=2'])
        print('Chrome',browser.version)
        ctx=browser.new_context(viewport={'width':1366,'height':800},service_workers='block')
        ctx.route('**/*',network)
        page=ctx.new_page();page.set_default_timeout(4500)
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
        page.on('response',lambda r:requests.append([r.url[len(url):] or '/',r.status]) if r.url.startswith(url) else None)
        show(url)
        assert len(requests)==6 and all(s==200 for _,s in requests),requests
        shot('01-start');record('fresh')
        click('#help');assert page.is_visible('dialog');key('Escape')
        key('ArrowUp');key('x');assert state()['t']==0
        rect=page.locator('#board').bounding_box()
        page.mouse.click(rect['x']+rect['width']*2.5/15,rect['y']+rect['height']*1.5/9)
        assert state()['x']==2
        click('#solve');assert len(state()['plan'])==66
        key('ArrowLeft');assert not state()['plan'];record('manual deviation')
        click('#reset');click('#solve');assert state()['plan']==replays['night']
        shot('02-plan');click('#play');wait(640);click('#play')
        assert 0<state()['t']<67 and not state()['playing']
        t=state()['t'];wait(380);assert state()['t']==t
        click('#once');assert state()['t']==t+1
        click('#play');wait(300);click('#reset');wait(400)
        assert not state()['actions'] and state()['trail']==1 and not state()['playing']
        record('reset during plan')
        for j,a in enumerate(replays['night'],1):
            key(dict(R='ArrowRight',L='ArrowLeft',U='ArrowUp',D='ArrowDown',X='x',W='Space')[a])
            s=state()
            assert s['t']==j and s['actions']==replays['night'][:j],(j,s)
            if j==3:
                key('ArrowDown');assert state()['t']==3 and '关闭' in page.inner_text('#msg')
                record('A rejected')
            if a=='X' and s['f']==1:
                shot('03-lower');click('#b1')
                assert state()['view']==0 and state()['f']==1 and state()['t']==j
                shot('04-trail');click('#b2');record('inspect both floors')
            if s['key'] and s['y']==1 and s['f']==1 and s['x']==9:
                shot('05-key');record('picked up')
        assert state()['key'] and state()['won'] and state()['t']==67
        key('ArrowLeft');assert state()['t']==67
        shot('06-win');record('night delivered')
        click('#replay');wait(410);assert not state()['key'] and 0<state()['t']<67
        page.wait_for_function("JSON.parse(document.querySelector('#board').dataset.state).won",timeout=35000)
        assert state()['actions']==replays['night'] and state()['key'] and state()['t']==67
        record('full night replay')
        click('#replay');wait(360)
        page.select_option('#route',index=1);wait(400)
        assert not state()['actions'] and not state()['plan']
        key('ArrowRight');assert state()['t']==0
        click('#solve');assert state()['plan']=='WRR';shot('07-line')
        click('#play');wait(1080);assert state()['won'] and state()['actions']=='WRR'
        click('#replay');wait(1080);assert state()['won'] and state()['actions']=='WRR';record('line replay')
        click('#reset');assert page.is_disabled('#replay')
        click('[data-a=W]');click('[data-a=R]');click('[data-a=R]')
        assert state()['won'];record('buttons')
        click('#reset');key('Space');key('Space');key('ArrowRight')
        assert '无解' in page.inner_text('#result') and '错过' in page.inner_text('#msg')
        click('#solve')
        assert '无解' in page.inner_text('#result');record('expired')
        click('#reset');click('#solve');click('#play');page.wait_for_function("JSON.parse(document.querySelector('#board').dataset.state).t===1")
        assert state()['plan'] and 0<state()['t']<3
        click('#seal');wait(600)
        assert state()['t']==0 and not state()['actions'] and not state()['plan'] and state()['trail']==1
        assert page.is_disabled('#play') and page.is_disabled('#replay') and not page.inner_text('#directions').count('→')
        click('#solve');assert '无解' in page.inner_text('#result')
        shot('08-closed');record('sealed while playing')
        for k in ['Space','ArrowRight','Space','ArrowRight']:
            key(k)
            assert '无解' in page.inner_text('#result') and '永久封闭' in page.inner_text('#msg')
            assert not state()['plan'] and page.is_disabled('#play') and page.is_disabled('#replay')
        assert state()['x']==0 and state()['actions']=='WW' and state()['t']==2
        record('sealed wait and blocked movement')
        click('#seal');click('#solve');assert state()['plan']=='WRR'
        click('#reset')
        key('Space');key('ArrowRight');assert state()['x']==1
        click('#seal');assert state()['x']==0 and state()['trail']==1 and state()['actions']==''
        record('erase completed segments')
        page.select_option('#route',index=0)
        for w in (320,390,768,1024):
            page.set_viewport_size({'width':w,'height':844})
            click('#reset');click('#solve')
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),w
            if w==390:
                shot('09-phone')
                click('[data-a=R]');assert state()['x']==2 and state()['t']==1
                record('phone buttons')
        if len(sys.argv)>2:
            ctx.set_offline(True)
            show(pathlib.Path(sys.argv[2]).resolve().as_uri())
            click('#solve');assert state()['plan']==replays['night']
            click('#once');assert state()['t']==1
            record('standalone offline')
        browser.close()
    print('HTTP',requests,'external',external,'errors',errors)
    assert not errors and not external
    print(now(),'PASS browser')
finally:
    if server.poll() is None:server.terminate()
    server.wait(5)
    (out/'events.json').write_text(json.dumps(dict(tests=trace,errors=errors,requests=requests,external=external),ensure_ascii=False,indent=2),encoding='utf8')
