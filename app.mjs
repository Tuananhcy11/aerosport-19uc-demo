import {createSeed,money} from './seed.mjs';
import {Shop} from './domain.mjs';
import {createViews,e,notice,variantRow} from './views.mjs';
const KEY='aerosport-19uc-v2',ui={modal:null,flash:'',orderKey:crypto.randomUUID()},root=document.getElementById('app');
let stored;try{stored=JSON.parse(localStorage.getItem(KEY))}catch{}
let shop=new Shop(stored?.schema===2?stored:await createSeed());
try{shop.expire();shop.invariants()}catch(err){console.error(err)}
const save=()=>localStorage.setItem(KEY,JSON.stringify(shop.s));save();
const route=()=>{let [path,query]=location.hash.slice(1).split('?');return {path:path||'home',query:Object.fromEntries(new URLSearchParams(query||''))}};
const go=to=>{ui.modal=null;if(location.hash.slice(1)===to)render();else location.hash=to};
function render(){let r=route(),v=createViews({shop,ui,...r});let body;try{body=v.render()}catch(err){body=notice(e(err.message),'error')+'<a class="btn" href="#guide">Hướng dẫn dùng thử</a>'}root.innerHTML=v.header()+`<div class="${r.path==='work'?'work-container':'shell'}">${body}</div>`+v.footer()+v.modal();document.title=(document.querySelector('h1')?.textContent||'AEROSPORT')+' | AEROSPORT';document.body.classList.toggle('has-modal',!!ui.modal)}
function toast(message){let old=document.getElementById('toast');old?.remove();let t=document.createElement('div');t.id='toast';t.className='toast';t.setAttribute('role','status');t.textContent=message;document.body.append(t);setTimeout(()=>t.remove(),5500)}
async function run(action,data){try{let result=await shop.run(action,data);save();return result}catch(err){save();throw err}}
function dataOf(form){let fd=new FormData(form),d=Object.fromEntries(fd);for(let k of ['rights','targets'])if(fd.has(k))d[k]=fd.getAll(k);for(let k of ['selected','isDefault','active','checked','confirmed','received','verified','agreed','notReceived'])d[k]=fd.has(k);if(d.start?.length===16)d.start+=':00+07:00';if(d.end?.length===16)d.end+=':00+07:00';if(d.at?.length===16)d.at+=':00+07:00';if(form.dataset.form==='product-save'){d.variants=JSON.stringify([...form.querySelectorAll('.variant-row')].map(row=>({id:row.dataset.variantId,...Object.fromEntries(new FormData(wrapRow(row))),active:row.querySelector('[name=variantActive]').checked})));}return d}
function wrapRow(row){let f=document.createElement('form');f.append(row.cloneNode(true));return f}
function errorIn(form,err){let el=form.querySelector('.form-error');if(el)el.innerHTML=notice(e(err.message),'error');else toast(err.message);form.querySelector('button[type=submit]')?.removeAttribute('disabled')}
root.addEventListener('submit',async event=>{let f=event.target.closest('form[data-form]');if(!f)return;event.preventDefault();let a=f.dataset.form,d=dataOf(f),r=route();f.querySelector('.form-error').innerHTML='';let submitter=event.submitter;if(submitter)submitter.disabled=true;try{
 if(a==='search'){go('catalog?'+new URLSearchParams({q:d.q}));return}
 if(a==='catalog'){if(d.min&&d.max&&+d.min>+d.max)throw Error('Giá từ không được lớn hơn giá đến.');go('catalog?'+new URLSearchParams(Object.fromEntries(Object.entries(d).filter(([k,v])=>typeof v!=='boolean'&&v!==''))));return}
 if(a==='product-select'){let vs=shop.s.variants.filter(v=>v.product===d.id&&v.active);if(!vs.some(v=>v.size===d.size&&v.color===d.color))throw Error('Tổ hợp kích cỡ và màu chưa có biến thể. Hãy chọn lại.');go('product?'+new URLSearchParams({id:d.id,size:d.size,color:d.color}));return}
 if(a==='work-filter'||a==='order-filter'){let pairs=Object.fromEntries(Object.entries(d).filter(([k,v])=>typeof v!=='boolean'&&v!==''));go((a==='work-filter'?'work':'orders')+'?'+new URLSearchParams(pairs));return}
 if(a==='checkout-quote'){go('checkout?'+new URLSearchParams(Object.fromEntries(Object.entries(d).filter(([k,v])=>typeof v!=='boolean'))));return}
 if(a==='pickup-lookup'){go('work?view=pickup&code='+encodeURIComponent(d.code.trim()));return}
 if(a==='pickup-receipt'){let o=shop.order(d.id,'staff','pickup');go('work?view=pickup&receipt='+o.id);return}
 if(a==='product-stop')d.remove=d.operation==='remove';
 if(a==='noop')return;
 let result=await run(a,d);
 if(a==='login'){let next=d.next;let safe=next&&!['login','register','activate','reset','gateway'].includes(next.split('?')[0]);go(safe?next:result.role==='customer'?'home':'work');toast('Đăng nhập thành công. Vai trò được xác định từ tài khoản.');return}
 if(a==='register'){ui.flash='Đăng ký thành công. Đăng nhập để tiếp tục.';go('login?identity='+encodeURIComponent(d.identity));return}
 if(a==='reset-request'){go('reset?step=2&identity='+encodeURIComponent(d.identity));return}
 if(a==='reset-password'){go('reset?step=3');return}
 if(a==='activate'||a==='password'){ui.flash=a==='activate'?'Kích hoạt thành công. Đăng nhập bằng mật khẩu vừa đặt.':'Mật khẩu đã đổi. Đăng nhập lại.';go('login?identity='+encodeURIComponent(d.identity||''));return}
 if(a==='place-order'){ui.orderKey=crypto.randomUUID();go('order?id='+result.id);toast('Đã tạo đơn, giữ đủ hàng và ghi lượt ưu đãi một lần.');return}
 if(a==='partner-result'){let t=shop.s.transactions.find(t=>t.id===d.id);go(t.channel==='online'?'payment?id='+t.order:'work?view=pos&id='+t.order);toast('Đã ghi phản hồi mô phỏng. Tra cứu để xác minh khoản thu.');return}
 if(a==='pickup-handoff'){go('work?view=pickup&receipt='+d.id);toast('Bàn giao thành công. Biên nhận '+result.receipt.id);return}
 if(a==='staff-create'){ui.modal={name:'activation',id:result.user};render();toast('Đã tạo nhân viên Chờ kích hoạt.');return}
 ui.modal=null;render();toast(a==='pos-cash'?'Đã thu đủ tiền. Quay lại nhận hàng để bàn giao.':a==='pos-card'?'Đã khởi tạo lần thu. Cần tra cứu kết quả.':a==='cart-add'?'Đã thêm giỏ; chưa giữ hàng.':'Đã lưu thành công.');
 }catch(err){errorIn(f,err)}finally{if(submitter?.isConnected)submitter.disabled=false}});
root.addEventListener('click',async event=>{let b=event.target.closest('[data-action]');if(!b)return;let a=b.dataset.action,d={...b.dataset};delete d.action;event.preventDefault();b.disabled=true;try{
 if(a==='modal'){ui.modal={name:d.modal,id:d.id,line:d.line};render();document.querySelector('[role=dialog] input:not([type=hidden]),[role=dialog] textarea')?.focus({preventScroll:true});return}
 if(a==='modal-close'){ui.modal=null;render();return}
 if(a==='variant-add'){document.getElementById('variant-rows').insertAdjacentHTML('beforeend',variantRow());return}
 if(a==='variant-remove'){let row=b.closest('.variant-row');if(document.querySelectorAll('.variant-row').length<2)throw Error('Cần ít nhất một biến thể.');row.remove();return}
 if(a==='retry'){let q=route().query;delete q.state;go('catalog?'+new URLSearchParams(q));return}
 if(a==='demo-reset'){shop=new Shop(await createSeed());ui.modal=null;ui.orderKey=crypto.randomUUID();save();render();toast('Đã khôi phục bộ dữ liệu mẫu.');return}
 if(a==='demo-advance'){shop.s.clock+=49*3600000;shop.expire();shop.s.rev++;save();render();toast('Đã tiến đồng hồ 49 giờ và kiểm tra hạn.');return}
 if(a==='demo-fault'){shop.s.faults[d.key]=!shop.s.faults[d.key];save();render();return}
 if(a==='cart-remove'){await run('cart-edit',{variant:d.variant,remove:true});render();return}
 if(a==='cart-price'){await run('cart-edit',{variant:d.variant,acceptPrice:true});render();return}
 let result=await run(a,d);
 if(a==='logout'){ui.flash='';go('home');return}
 if(a==='payment-start'){go('gateway?id='+result.id);return}
 if(a==='pos-open'){render();toast('Phiên thu đã mở cho tài khoản hiện tại.');return}
 if(a==='activation-reissue'){ui.modal={name:'activation',id:d.id};render();toast('Mã cũ đã bị vô hiệu.');return}
 render();toast(a.includes('reconcile')?result.state==='unknown'?'Kết quả vẫn chưa rõ. Tiếp tục tra cứu; không thu thêm.':result.state==='failed'?'Đã xác định thất bại. Có thể thử lại.':'Đã xác minh thành công.':'Đã cập nhật thành công.');
 }catch(err){let f=b.closest('form');if(f)errorIn(f,err);else toast(err.message)}finally{if(b.isConnected)b.disabled=false}});
root.addEventListener('input',event=>{let el=event.target;if(el.matches('[data-cash-total]')){let val=+el.value- +el.dataset.cashTotal;document.getElementById('cash-change').textContent=val>=0?money(val):'Còn thiếu '+money(-val)}});
window.addEventListener('hashchange',()=>{ui.modal=null;ui.flash=route().path==='login'?ui.flash:'';render();window.scrollTo(0,0)});
render();
