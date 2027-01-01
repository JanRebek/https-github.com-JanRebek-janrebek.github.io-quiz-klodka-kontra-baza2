"""Testy psujące grę. Najpierw: npm install, pip install playwright, node servers.js"""
import asyncio,json,random,sys,traceback,urllib.request
from playwright.async_api import async_playwright
U='http://127.0.0.1:8123/'
PEER="{host:'127.0.0.1',port:9000,path:'/',secure:false,config:{iceServers:[]}}"
DEADPEER="{host:'127.0.0.1',port:9,path:'/',secure:false}"
MQ="['ws://127.0.0.1:9101','ws://127.0.0.1:9102']"
def net(peer=PEER,mq=MQ): return f"window.KKB_NET={{peer:{peer},mqtt:{mq}}}"
B=None;ERR=[]
async def page(cfg=None,w=390,h=780,ctx=None,init=''):
    c=ctx or await B.new_context(viewport={'width':w,'height':h})
    await c.route('**/fonts.g*',lambda r:r.abort())
    p=await c.new_page();await p.add_init_script((cfg or net())+';'+init);p.on('pageerror',lambda e:ERR.append(str(e)));return p
async def join(p,n):
    await p.fill('#nick',n);await p.click('#join')
async def create(p,n):
    await p.goto(U);await p.click('#mkroom');await join(p,n);return (await p.inner_text('#pinv')).replace(' ','')
async def enter(p,pin,n):
    await p.goto(U);await p.fill('#pin',pin);await p.click('#jf .go');await join(p,n)
async def duo(cfg=None,cfg2=None,**k):
    a,b=await page(cfg,**k),await page(cfg2 or cfg,**k);pin=await create(a,'Ala');await enter(b,pin,'Bob')
    for x in(a,b): await versus(x)
    return a,b,pin
versus=lambda x:x.wait_for_function("document.querySelector('#start').textContent.includes('kontra')",timeout=25000)
q=lambda x:x.wait_for_selector('#bar',timeout=30000)
nx=lambda x:x.wait_for_selector('#nx',timeout=30000)
end=lambda x:x.wait_for_selector('[data-again]',timeout=40000)
async def scores(x): return sorted(zip(await x.locator('.desk b').all_inner_texts(),await x.locator('.desk .big').all_inner_texts()))
ANS='''()=>{const $=i=>document.getElementById(i),s=$('send');if($('o0')?.disabled&&!s)return;
 if($('txt')){$('txt').value=Math.random()<.5?'<b>x':'Gagarin';$('txt').dispatchEvent(new Event('input',{bubbles:true}))}
 else if($('rng')){$('rng').value=+$('rng').min+Math.random()*($('rng').max-$('rng').min);$('rng').dispatchEvent(new Event('input',{bubbles:true}))}
 else if(!s){const b=document.querySelectorAll('.opts button');b[Math.random()*b.length|0]?.click();return}
 else for(let i=0;i<4;i++)if($('o'+i)&&!$('o'+i).classList.contains('mine'))$('o'+i).click();
 $('send')?.click()}'''
ans=lambda x:x.evaluate(ANS)
async def rounds(ps,n,start=0,hook=None):
    for i in range(start,n):
        for x in ps: await x.wait_for_function(f"document.querySelector('#bar')&&document.querySelector('.meta').textContent.includes('{i+1} z')",timeout=30000)
        t=[await x.inner_text('.q')+await x.inner_text('.opts') for x in ps];assert len(set(t))==1,'różne pytania'
        if hook: await hook(i)
        for x in ps: await ans(x)
        for x in ps: await nx(x)
        s=[await scores(x) for x in ps];assert all(y==s[0] for y in s),s
        for x in ps: await x.click('#nx')
async def full(a,b,hook=None):
    await a.click('#n7');await a.click('#start');await rounds([a,b],7,hook=hook)
    await end(a);await end(b);assert await scores(a)==await scores(b)

async def only(p,ts):
    for k in 'apsomt':
        if (await p.get_attribute('#t'+k,'aria-pressed')=='true')!=(k in ts): await p.click('#t'+k)
async def t_oba_kanaly_i_odswiezanie():
    a,b,_=await duo()
    async def h(i):
        if i==2: await b.reload();await q(b)
        if i==4: await a.reload();await q(a)
    await full(a,b,h);await b.click('[data-again]');await q(a)
async def t_bez_webrtc(): await full(*(await duo(net(DEADPEER)))[:2])
async def t_bez_mqtt(): await full(*(await duo(net(mq="['ws://127.0.0.1:9']")))[:2])
async def t_rozne_sieci():
    # jeden gracz ma tylko jeden broker, drugi wszystko
    await full(*(await duo(net(),net(DEADPEER,"['ws://127.0.0.1:9102']")))[:2])
async def t_tworca_wychodzi():
    a,b,pin=await duo();await a.click('#n7');await a.click('#s10');await a.click('#start');await rounds([a,b],2)
    await q(b);await a.context.close();await ans(b);await nx(b);await b.click('#nx')
    await b.wait_for_function("document.querySelector('.meta')?.textContent.includes('4 z')",timeout=30000)
    # wraca w nowej karcie i przejmuje swoje miejsce
    c=await page();await c.goto(U+'#'+pin);await c.wait_for_selector('[data-back]',timeout=20000);await c.click('[data-back]');await c.wait_for_selector('.q')
    assert await c.inner_text('.q')==await b.inner_text('.q')
async def t_zerwane_brokery():
    a,b,_=await duo(net(DEADPEER))
    async def h(i):
        if i in(1,3):
            for p in(9101,9102): urllib.request.urlopen(f'http://127.0.0.1:{p}/drop').read()
    await full(a,b,h)
async def t_zduplikowana_karta():
    a=await page();pin=await create(a,'Ala');ss=await a.evaluate('JSON.stringify(sessionStorage)')
    b=await page(ctx=a.context,init=f"if(!sessionStorage.x){{const s={ss};for(const k in s)sessionStorage[k]=s[k];sessionStorage.x=1}}")
    await b.goto(U+'#'+pin);await b.wait_for_function("!document.querySelector('#join').disabled",timeout=20000)
    await join(b,'Ala');await versus(a);assert 'Ala 2' in await a.inner_text('#start')
async def t_wrogie_wiadomosci():
    a,b,pin=await duo()
    bad=["nie json","[]","{}",'{"i":"aaaaaaaaaa","s":1,"p":null}']
    g=lambda **k:{'id':9e15,'rev':1,'by':'x','qs':[0],'q':0,'sec':20,'ph':'q','pl':[{'p':'zzzzzzzz','n':'x','v':0}],**k}
    for j,p in enumerate([{'p':'zzzzzzz1','n':'<img src=x onerror=window.PWN=1>','v':'x','in':True},{'p':'zzzzzzz2','n':{'a':1},'v':99,'in':True,'g':g()},
      {'p':'zzzzzzz3','g':g(id=10**13,qs=[9999])},{'p':'zzzzzzz4','g':g(pl=[{'p':'__proto__','n':'x'}])},{'p':'zzzzzzz5','g':{'pl':5}},{'p':'zzzzzzz6','a':'x','r':7,'g':[1]},{'p':['a']}]):
        bad.append(json.dumps({'i':f'bbbbbbbbb{chr(97+j)}','s':1,'p':p}))
    await b.evaluate("""async([pin,bad])=>{const e=new TextEncoder(),s=x=>{const b=e.encode(x);return[b.length>>8,b.length&255,...b]},f=(h,b)=>{const l=[];let n=b.length;do{let x=n&127;n>>=7;l.push(n?x|128:x)}while(n);return new Uint8Array([h,...l,...b])};
      const w=new WebSocket('ws://127.0.0.1:9101','mqtt');w.binaryType='arraybuffer';await new Promise(r=>w.onopen=r);w.send(f(16,[...s('MQTT'),4,2,0,60,...s('zly')]));await new Promise(r=>w.onmessage=r);
      for(const m of bad)w.send(f(48,[...s('kkb-quiz-'+pin),...e.encode(m)]));await new Promise(r=>setTimeout(r,800))}""",[pin,bad])
    assert not await a.evaluate('window.PWN') and not await a.locator('#pods img').count()
    assert await a.locator('#lobby').is_visible()
    await a.wait_for_function("document.querySelectorAll('.pod').length===2",timeout=20000);await full(a,b)
async def t_zepsuta_pamiec():
    for bad in('null','5','"x"','[]','{"c":"x","num":-1,"sec":"a","v":"<b>","n":{},"g":{"qs":[1]},"starts":3,"p":5}','{zle'):
        p=await page(init=f"if(!window.name){{window.name='x';for(const s of[localStorage,sessionStorage])for(const k of['kkb','kkb-seen'])s.setItem(k,{json.dumps(bad)})}}")
        await create(p,'Ala');await p.click('#n7');await p.click('#start');await q(p);await p.context.close()
async def t_pamiec_zablokowana():
    p=await page(init="for(const k of['localStorage','sessionStorage'])Object.defineProperty(window,k,{get(){throw new Error('blocked')}})")
    await create(p,'Ala');await p.click('#start');await q(p)
async def t_nikt_nie_odpowiada():
    a,b,_=await duo();await a.click('#n7');await a.click('#s10');await a.click('#start');await q(a);await q(b)
    await ans(b);await nx(a);await nx(b);assert 'Brak odpowiedzi' in await a.inner_text('.why')
    await a.wait_for_function("document.querySelector('.meta')?.textContent.includes('2 z')",timeout=35000);await q(b)
async def t_przerwanie_i_solo():
    a=await page();pin=await create(a,'Ala');await a.click('#start');await a.wait_for_selector('#cnt')
    b=await page();await enter(b,pin,'Bob');await a.wait_for_function("document.querySelector('.foot')?.textContent.includes('czeka: Bob')",timeout=20000)
    assert await b.locator('#start').is_disabled()
    await a.click('[data-quit]');await a.click('[data-quit]');await end(a);assert 'przerwana' in await a.inner_text('#game h2')
    await a.wait_for_function("document.querySelector('[data-again]').textContent==='Rewanż'");await a.click('[data-again]');await q(a);await q(b)
async def t_zly_pin():
    a=await page();await a.goto(U)
    for v in('','123','abcdef','1234567','<b>'):
        await a.fill('#pin',v);await a.click('#jf .go');assert '6 cyfr' in await a.inner_text('#rer')
    await a.fill('#pin',U+'#111111');await a.click('#jf .go');await a.wait_for_function("document.querySelector('#stt').textContent.includes('nikogo nie ma')",timeout=20000)
    await a.click('#lv');await a.wait_for_selector('#pin')
async def t_mieszanie_kategorii():
    a=await page(w=390);await create(a,'Ala');await a.click('[data-pre=""]');assert await a.locator('#start').is_disabled()
    await a.click('#c0');await a.click('#c5');await a.click('#n10');assert '10 pytań, wymieszane z 2 kategorii' in await a.inner_text('#mix')
    await a.click('#start');seen=[]
    for i in range(10):
        await a.wait_for_function(f"document.querySelector('#bar')&&document.querySelector('.meta').textContent.includes('{i+1} z')",timeout=9000)
        seen.append((await a.inner_text('.meta span')).split(' ·')[0]);await ans(a);await nx(a);await a.keyboard.press('Enter')
    await end(a);assert sorted(seen)==['Cyberbezpieczeństwo']*5+['Muzyka']*5,seen
    await a.click('[data-lobby]');await a.click('#c5');await a.click('#n30');assert '30 pytań, wymieszane z jednej' in await a.inner_text('#mix')
async def t_szesciu_graczy_maly_ekran():
    a=await page(w=320,h=568);pin=await create(a,'WWWWWWWWWWWWWWWW');ps=[a]
    for i in range(5):
        p=await page(w=320,h=568);await enter(p,pin,'WWWWWWWWWWWWWWWW');ps.append(p)
    await a.wait_for_function("document.querySelectorAll('.pod').length===6",timeout=20000);await a.click('#n7');await a.click('#start')
    for p in ps: await q(p);assert await p.evaluate('document.documentElement.scrollWidth')<=320;await ans(p)
    for p in ps: await nx(p)
    await a.screenshot(path='/tmp/six.png')
    s=[await scores(p) for p in ps];assert all(x==s[0] for x in s),s
async def t_malpa():
    # dwóch graczy klika losowo i odświeża, na końcu obaj muszą mieć ten sam wynik
    a,b,_=await duo();await a.click('#n7');await a.click('#s10');await a.click('#start')
    for _ in range(160):
        x=random.choice((a,b));k=random.random()
        if k<.03: await x.reload()
        else: await x.evaluate("()=>{const b=[...document.querySelectorAll('#game button:not([disabled]):not([data-quit]):not([data-again]):not([data-lobby])')];for(let i=0;i<3;i++)b[Math.random()*b.length|0]?.click()}")
        await asyncio.sleep(random.random()*.35)
        if await a.locator('[data-again]').count() and await b.locator('[data-again]').count(): break
    for _ in range(60):
        for x in(a,b): await x.evaluate("()=>document.querySelector('#nx:not([disabled])')?.click()");await ans(x) if await x.locator('#bar').count() else None
        if await a.locator('[data-again]').count() and await b.locator('[data-again]').count(): break
        await asyncio.sleep(.5)
    await end(a);await end(b);assert await scores(a)==await scores(b)
async def t_punkty():
    # wynik końcowy = suma dodatków z rund, a szybsza odpowiedź daje więcej
    a,b,_=await duo();await only(a,'a');await a.click('#n7');await a.click('#start');tot={'Ala':0,'Bob':0}
    num=lambda s:int(s.replace('\xa0','').replace('+',''))
    for i in range(7):
        await q(a);await q(b);t=await a.inner_text('.q')
        k=await a.evaluate("t=>{const c=KKBQ.Q.find(x=>x.q===t).o[0];return [...document.querySelectorAll('.opts button span')].findIndex(x=>x.textContent===c)}",t)
        await b.click(f'#o{k}');await asyncio.sleep(.6);await a.click(f'#o{k}');await nx(a);await nx(b)
        d=dict(zip(await a.locator('.desk b').all_inner_texts(),[num(x) for x in await a.locator('.desk small').all_inner_texts()]))
        m=2 if i==6 else 1;assert d['Bob']>d['Ala']>=500*m and d['Bob']<=1000*m,d
        for n in d: tot[n]+=d[n]
        await a.click('#nx');await b.click('#nx')
    await end(a);assert {n:num(v) for n,v in await scores(a)}==tot
async def t_gra_na_kod():
    ps=[];code=None
    for n in('X','Y'):
        p=await page();await create(p,n);await p.click('#alt summary')
        if not code: await p.click('#n7');await p.click('#mk');code=await p.input_value('#mkc')
        for z in('','zz','!!',code[:-1]): await p.fill('#cin',z);await p.click('#cgo');assert 'nieprawid' in await p.inner_text('#cerr')
        await p.fill('#cin',code);await p.click('#cgo')
        for i in range(7): await q(p);await ans(p);await nx(p);await p.click('#nx')
        await p.wait_for_selector('#rout');ps.append(p)
    a,b=ps
    for z in('x','bnVsbA=='): await a.fill('#rin',z);await a.click('[data-cmp]');assert 'nie da si' in await a.inner_text('#rerr')
    await a.fill('#rin',await b.input_value('#rout'));await a.click('[data-cmp]');assert len(await scores(a))==2

async def t_baza_pytan():
    a=await page();await a.goto(U)
    r=await a.evaluate('''()=>{const {Q,san,frac,right,show}=KKBQ,e=[],n={};Q.forEach((q,i)=>{const R=right(q),bad=m=>e.push(i+' '+q.q+': '+m);n[q.c+q.t]=(n[q.c+q.t]||0)+1;
      if(!'apsomt'.includes(q.t)||!q.q||!q.w||/undefined|NaN/.test(show(q,R)))bad('format');if(san(q,R)!==R)bad('san');if(frac(q,R)!==1)bad('ocena');if(frac(q,-1)!==0)bad('brak');
      if(q.o&&new Set(q.o).size!==({a:4,p:2,o:4,m:6})[q.t])bad('opcje');if(q.t==='s'&&!(q.min<q.k&&q.k<q.max&&q.z>0&&frac(q,q.min)<1))bad('suwak');if(q.t==='m'&&(frac(q,63)>=1||q.k<1||q.k>62))bad('maska')});
      for(let c=0;c<7;c++)for(const t of 'apsomt')if(!(n[c+t]>=2))e.push('mało '+c+t);
      if(new Set(Q.map(q=>q.q)).size!==Q.length)e.push('powtórka');const t=(s,v)=>frac(Q.find(q=>q.q.startsWith(s)),v);
      const w=[[t('Jak nazywa się najdłuższa','  WOLGA '),1],[t('Jak nazywa się najdłuższa','Wisła'),0],[t('Jak nazywa się zespół, którego','u3'),0],[t('Kto był pierwszym człowiekiem','gagarn'),1],[t('Jak nazywa się stolica Kanady','???'),0]];w.forEach((x,i)=>x[0]!==x[1]&&e.push('tekst '+i));
      for(const q of Q)for(const v of [null,{},[],'',99,-5,1e99,NaN,'0000','9'.repeat(99),'__proto__']){const s=san(q,v),f=frac(q,s);if(!(f>=0&&f<=1))e.push('śmieci '+q.q)}return[Q.length,e]}''')
    print('     pytań:',r[0]);assert not r[1],r[1]
async def kazdy_sposob(k):
    a,b,_=await duo(w=360,h=640);await only(a,k);await a.click('#n7');await a.click('#start')
    for i in range(7):
        for x in(a,b): await x.wait_for_function(f"document.querySelector('#bar')&&document.querySelector('.meta').textContent.includes('{i+1} z')",timeout=30000)
        if i==0: await a.screenshot(path=f'/tmp/k_{k}1.png')
        # Ala odpowiada dobrze, Bob losowo
        await a.evaluate('''()=>{const $=i=>document.getElementById(i),{Q,right}=KKBQ,q=Q.find(x=>x.q===document.querySelector('.q').textContent),R=right(q),by=k=>document.querySelector('[data-a="'+k+'"]').click(),inp=(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};
          if(q.t==='a'||q.t==='p')by(R);else if(q.t==='m')q.o.forEach((_,i)=>R>>i&1&&by(i));else if(q.t==='o')[0,1,2,3].forEach(by);else inp($(q.t==='s'?'rng':'txt'),R);$('send')?.click()}''')
        await ans(b);await nx(a);await nx(b);assert 'Dobrze!' in await a.inner_text('.why'),await a.inner_text('#game')
        assert await a.evaluate('document.documentElement.scrollWidth')<=360
        if i==0: await a.screenshot(path=f'/tmp/k_{k}2.png')
        assert await scores(a)==await scores(b);await a.click('#nx');await b.click('#nx')
    await end(a);await end(b);assert await scores(a)==await scores(b)
async def t_sposob_prawda(): await kazdy_sposob('p')
async def t_sposob_suwak(): await kazdy_sposob('s')
async def t_sposob_kolejnosc(): await kazdy_sposob('o')
async def t_sposob_zaznacz(): await kazdy_sposob('m')
async def t_sposob_wpisz(): await kazdy_sposob('t')
async def t_szkic_wysyla_sie_sam():
    a=await page();pin=await create(a,'Ala');await only(a,'t');await a.click('#s10');await a.click('#start');await q(a)
    await a.click('#txt');await a.keyboard.type('moja odp')
    b=await page();await enter(b,pin,'Bob');await a.wait_for_function("document.querySelector('.foot')?.textContent.includes('czeka: Bob')",timeout=15000)
    assert await a.input_value('#txt')=='moja odp' and await a.evaluate('document.activeElement.id')=='txt'
    await nx(a);assert 'moja odp' in await a.inner_text('#game')

async def main():
    global B
    sel=sys.argv[1:];T=[(k,v) for k,v in globals().items() if k.startswith('t_') and (not sel or any(s in k for s in sel))];bad=0
    async with async_playwright() as p:
        B=await p.chromium.launch(args=['--disable-features=WebRtcHideLocalIpsWithMdns'])
        for k,f in T:
            ERR.clear()
            try:
                await asyncio.wait_for(f(),150);assert not ERR,ERR;print('OK  ',k,flush=True)
            except Exception as e:
                bad+=1;print('BŁĄD',k,repr(e)[:700],traceback.extract_tb(e.__traceback__)[1:3],flush=True)
            for c in B.contexts: await c.close()
    print('błędów:',bad);sys.exit(bad>0)
asyncio.run(main())
