from pathlib import Path
import subprocess, sys, os
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
errors=[]
def watch(page):
    page.set_default_timeout(7000)
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.on("requestfailed",lambda req: errors.append(req.url))
def action(p,name):
    p.locator('[data-do="'+name+'"]:visible').last.click()
def snap(p,name):
    p.wait_for_timeout(225)
    p.screenshot(path=str(ROOT/'tests'/(name+'.jpg')),quality=85)
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',headless=True)
    p=browser.new_page(viewport={"width":1366,"height":800},reduced_motion="reduce")
    watch(p)
    p.goto((ROOT/'index.html').as_uri())
    action(p,'help')
    action(p,'close')
    action(p,'sound')
    action(p,'sound')
    action(p,'next')
    snap(p,'shelf2')
    action(p,'next')
    snap(p,'shelf3')
    action(p,'overview')
    snap(p,'overview')
    action(p,'open:0')
    action(p,'start')
    action(p,'atlas')
    snap(p,'atlas')
    action(p,'district:1')
    snap(p,'district')
    p.keyboard.press('Escape')
    action(p,'place:0')
    action(p,'doc:ticket')
    snap(p,'ticket')
    action(p,'photo')
    p.keyboard.press('Escape')
    action(p,'place:4')
    action(p,'doc:lock')
    snap(p,'lock')
    p.keyboard.press('Escape')
    action(p,'notes')
    p.locator('textarea').fill('<b>test</b>')
    action(p,'addNote')
    p.reload()
    action(p,'open:0')
    action(p,'start')
    action(p,'notes')
    assert p.locator('.note p').inner_text()=='<b>test</b>'
    p.keyboard.press('Escape')
    action(p,'home')
    for num in range(9):
        result=p.evaluate("""(n)=>{
          const btn=(name)=>{const el=(dlg.open?dlg:document).querySelector('[data-do="'+name+'"]');if(!el||el.disabled)throw Error('Missing button '+name+' on '+document.body.innerText.slice(0,200));el.click()};
          const check=(cond,msg)=>{if(!cond)throw Error(msg)};
          btn('overview');btn('open:'+n);btn('start');
          check(city.length===108&&new Set(city.map(o=>o.name)).size===108,'invalid directory');
          for(const [i,p] of c.places.entries()){
            btn('place:'+i);
            for(const [id,title,sub,body,puzzle] of p[4]){
              btn('doc:'+id);
              if(puzzle){
                const form=dlg.querySelector('form');
                form.requestSubmit();check(!!dlg.querySelector('#puzzle-error')?.textContent,'empty answer');
                if(n<2){[...puzzle[0]].forEach((num,j)=>{for(let k=0;k<Number(num);k++)btn('roll:'+j+':1')})}
                else if(n===2){for(const z of puzzle[0])btn('letter:'+z)}
                else if(n===5){btn('square:'+puzzle[0])}
                else {btn('option:0:'+puzzle[0].slice(0,2));btn('option:1:'+puzzle[0].slice(2))}
                check(form.elements.code.value===puzzle[0],'wrong puzzle code');form.requestSubmit()
              }
              check(!!dlg.querySelector('.paper'),'unreadable '+id);btn('place:'+i)
            }
            btn('close')
          }
          for(let i=0;i<4;i++){btn('place:'+i);btn('talk:'+i);for(let q=0;q<3;q++){btn('ask:'+i+':'+q+':0');check(!!dlg.querySelector('.quote'),'no answer')}btn('close')}
          check(c.places.every(done),'missing dialogue');check(s.asked.length===12,'bad questions');
          btn('journal');btn('tab:time');const events=dlg.querySelectorAll('.event').length;btn('tab:links');
          for(let [a,b] of c.links){btn('choose:'+a);btn('choose:'+b);btn('compare')}
          check(s.links.length===4,'deductions');btn('close');
          for(let j=0;j<4;j++){btn('side');btn('atlas');const id=72+n*4+j;const inp=dlg.querySelector('input');inp.value=city[id].name;inp.dispatchEvent(new Event('input'));btn('city:'+id);btn('inspect:'+id);check(s.side===j+1,'errand');btn('close')}
          for(let j=0;j<3;j++){btn('trail');btn('atlas');const id=trails[n][2][j][0];btn('city:'+id);btn('inspect:'+id);check(s.trail===j+1,'trail');btn('close')}
          btn('trail');btn('extra:'+trails[n][5]);check(s.extra,'extra');btn('close');
          btn('hint');btn('moreHint');btn('close');btn('verdict');
          function answer(bad){dlg.querySelectorAll('select').forEach((el,i)=>{el.value=(c.quiz[i][2]+bad)%4;el.dispatchEvent(new Event('change'))});btn('submit')}
          answer(1);check(!s.solved&&dlg.querySelector('#result').innerText.includes('0 из 4'),'bad result');answer(0);check(s.solved,'not solved');const r=[s.read.length,s.asked.length,s.side,events];btn('home');return r
        }""",num)
        print('Case',num+1,result,flush=True)
    p.reload()
    assert p.evaluate("cases.every((_,i)=>loadCase(i).solved)")
    p.set_viewport_size(dict(width=390,height=844))
    action(p,'overview')
    action(p,'open:5')
    action(p,'start')
    action(p,'atlas')
    snap(p,'atlas-mobile')
    p.keyboard.press('Escape')
    action(p,'locations')
    action(p,'place:0')
    action(p,'talk:0')
    snap(p,'talk-mobile')
    p.keyboard.press('Escape')
    action(p,'journal')
    action(p,'tab:links')
    snap(p,'links-mobile')
    p.keyboard.press('Escape')
    action(p,'home')
    p.close()
    process=subprocess.Popen([sys.executable,'server.py'],cwd=ROOT,env={**os.environ,'HARBOR_TEST':'1'},stdout=subprocess.PIPE,text=True)
    try:
        base=process.stdout.readline().strip()
        a=browser.new_page();b=browser.new_page()
        watch(a);watch(b)
        a.goto(base)
        action(a,'prev');action(a,'open:8');action(a,'start');action(a,'team');action(a,'create')
        invite=a.locator('#invite').input_value()
        b.goto(invite);b.wait_for_selector('.game')
        action(a,'close')
        action(a,'place:0');action(a,'doc:tape')
        b.wait_for_function("s.read.includes('tape')")
        action(b,'notes');b.locator('textarea').fill('Test team')
        action(b,'addNote')
        a.wait_for_function("s.notes[0]?.text==='Test team'")
        assert a.evaluate("!loadCase(8).read.length")
        print('Two separate team profiles synchronized, private saves intact.')
        a.close();b.close()
    finally:
        process.terminate();process.wait()
    browser.close()
    print('Browser errors',errors)
    assert not errors

