import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import fs from 'node:fs';
import path from 'node:path';
const dist=path.resolve('dist'),html=fs.readFileSync(path.join(dist,'index.html'),'utf8');
const asset=html.match(/<script type="module" crossorigin src="([^"]+)"/)?.[1];assert.ok(asset,'Build must include the JS entry point');
const code=fs.readFileSync(path.join(dist,asset.replace(/^\//,'')),'utf8');
function make(){
 const dom=new JSDOM(html,{url:'https://scholarraah.test/',runScripts:'outside-only'});
 const w=dom.window;w.HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','')};
 w.HTMLDialogElement.prototype.close=function(){this.removeAttribute('open')};
 w.URL.createObjectURL=()=> 'blob:calendar';
 w.URL.revokeObjectURL=()=>{};
 w.HTMLAnchorElement.prototype.click=function(){this.dataset.downloaded='1'};
 w.eval(code);
 return {w,d:w.document,click:(q)=>{const el=w.document.querySelector(q);assert.ok(el,q);el.click()},save:()=>JSON.parse(w.localStorage.getItem('scholarraah-v1'))};
}
test('home renders opportunities, checklist and recorded criteria',()=>{const {d}=make();assert.equal(d.querySelectorAll('.opp-card').length,3);assert.equal(d.querySelectorAll('.requirement').length,5);assert.match(d.querySelector('.criteria').textContent,/Minimum GPA/);assert.match(d.querySelector('.demo-note').textContent,/not live/)});
test('changing requirement status updates readiness and persists',()=>{const {d,click,save}=make();click('[data-action="toggle"][data-id="req-0"]');assert.equal(save().opportunities[0].requirements[0].status,'not-started');assert.match(d.querySelector('.detail-summary').textContent,/1\/4/);});
test('adding opportunity retains source, safely escapes markup, and selects new opportunity',()=>{const {w,d,click,save}=make();click('[data-action="add"]');const form=d.querySelector('#opp-form');form.elements.title.value='Test <img src=x onerror=alert(1)>';form.elements.deadline.value='2027-02-01';form.elements.source.value='https://example.org/official';form.elements.requirements.value='Transcript\nOptional: letter';form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));const o=save().opportunities.at(-1);assert.equal(o.requirements[0].evidence,'Transcript');assert.equal(o.demo,false);assert.equal(d.querySelector('.main-panel h2').textContent,'Test <img src=x onerror=alert(1)>');assert.equal(d.querySelector('.main-panel h2 img'),null);});
test('language selector changes layout direction; planner renders tasks',()=>{const {w,d,click,save}=make();const select=d.querySelector('#language');select.value='ur';select.dispatchEvent(new w.Event('change',{bubbles:true}));assert.equal(d.documentElement.dir,'rtl');assert.equal(save().language,'ur');click('[data-view="planner"]');assert.ok(d.querySelectorAll('.timeline article').length>0);});
test('visual readiness summary and next action reflect actual recorded progress',()=>{const {d,click}=make();assert.match(d.querySelector('.hero-ring').getAttribute('aria-label'),/20%/);assert.match(d.querySelector('.next-move').textContent,/Faculty recommendation letter/);click('[data-action="toggle"][data-id="req-0"]');assert.match(d.querySelector('.hero-ring').getAttribute('aria-label'),/10%/);assert.equal(d.querySelectorAll('.metric').length,4);});
