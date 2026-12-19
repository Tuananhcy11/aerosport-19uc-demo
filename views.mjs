import {ST,RIGHTS,money,date} from './seed.mjs';
import {art,barcode,paymentQr} from './art.mjs';
export const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const attr=o=>Object.entries(o||{}).map(([k,v])=>`data-${k}="${e(v)}"`).join(' ');
export const button=(label,action,data={},cls='')=>`<button type="button" class="btn ${cls}" data-action="${action}" ${attr(data)}>${label}</button>`;
export const link=(label,to,cls='')=>`<a class="${cls}" href="#${e(to)}">${label}</a>`;
export const badge=(s,cls='')=>`<span class="badge ${cls||(/hủy|lỗi|khóa|thiếu|failed/i.test(s)?'error':/chờ|chuẩn bị|unknown|chưa/i.test(s)?'warn':'')}">${e(s)}</span>`;
export const notice=(s,cls='info')=>`<div class="notice ${cls}" role="status">${s}</div>`;
export const field=(label,name,value='',type='text',extra='')=>`<label class="field"><span>${label}</span><input name="${name}" type="${type}" value="${e(value)}" ${extra}></label>`;
export const area=(label,name,value='',extra='')=>`<label class="field"><span>${label}</span><textarea name="${name}" ${extra}>${e(value)}</textarea></label>`;
export const select=(label,name,rows,value='',extra='')=>`<label class="field"><span>${label}</span><select name="${name}" ${extra}>${rows.map(r=>{let [v,t]=Array.isArray(r)?r:[r,r];return `<option value="${e(v)}" ${String(v)===String(value)?'selected':''}>${e(t)}</option>`}).join('')}</select></label>`;
export const check=(label,name,checked=false,value='on',extra='')=>`<label class="check"><input type="checkbox" name="${name}" value="${e(value)}" ${checked?'checked':''} ${extra}><span>${label}</span></label>`;
export const hidden=(name,value)=>`<input type="hidden" name="${name}" value="${e(value)}">`;
export const submit=(label,cls='')=>`<button class="btn ${cls}" type="submit" ${cls.includes('disabled')?'disabled':''}>${label}</button>`;
export const form=(name,body,extra='')=>`<form data-form="${name}" ${extra}><div class="form-error" aria-live="polite"></div>${body}</form>`;
export const table=(heads,rows)=>`<div class="table-wrap"><table class="data"><thead><tr>${heads.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.length?rows.map(r=>`<tr>${r.map(v=>`<td>${v}</td>`).join('')}</tr>`).join(''):`<tr><td colspan="${heads.length}">Không có dữ liệu phù hợp.</td></tr>`}</tbody></table></div>`;
const payName={online:'Trực tuyến',counter:'Trả tại quầy',cod:'COD'},roleName={customer:'Khách hàng thành viên',staff:'Nhân viên cửa hàng',admin:'Quản trị viên'},rightName={orders:'Xử lý đơn',shipping:'Vận chuyển',pickup:'Nhận tại quầy',pos:'Thu tiền POS',stock:'Tồn kho'};
const title=(h,p='',actions='')=>`<div class="page-title"><div>${p?`<p class="eyebrow">${e(p)}</p>`:''}<h1>${e(h)}</h1></div>${actions}</div>`;
const content=(h,p,b)=>title(h,p)+b;
const empty=(h,p,action='')=>`<div class="panel empty"><h2>${h}</h2><p class="muted">${p}</p>${action}</div>`;
export function createViews(C){
 const {shop,ui}=C,s=shop.s,u=shop.user(),q=C.query,path=C.path;
 const storeName=id=>s.stores.find(x=>x.id===id)?.name||id;
 const findOrder=()=>shop.order(q.id||'AS26001');
 const optsStores=(all=true)=>[...(all?[['','Tất cả cửa hàng']]:[]),...s.stores.map(x=>[x.id,x.name])];
 const items=o=>`<div class="order-items">${o.items.map(l=>`<div class="row"><div><strong>${e(l.name)}</strong><p class="muted tiny">${e(l.sku)} · ${e(l.size)} / ${e(l.color)} · SL ${l.qty}</p></div><b>${money(l.price*l.qty)}</b></div>`).join('')}</div>`;
 const total=o=>`<div class="summary-lines"><div><span>Tiền hàng</span><b>${money(o.subtotal)}</b></div><div><span>Giảm giá đã chốt</span><b>−${money(o.discount)}</b></div><div><span>Phí giao hàng</span><b>${money(o.fee)}</b></div><div class="total"><span>Tổng thanh toán</span><strong>${money(o.total)}</strong></div></div>`;
 const timeline=o=>`<ol class="timeline">${[...o.events].reverse().map(ev=>`<li><strong>${e(ev.text)}</strong><p class="muted tiny">${date(ev.at)} · ${e(ev.actor)}</p></li>`).join('')}</ol>`;
 const guard=role=>{if(!u)return empty('Đăng nhập để tiếp tục','Phiên chưa có hoặc đã hết hạn.',link('Đăng nhập','login?next='+encodeURIComponent(path+'?'+new URLSearchParams(q)), 'btn'));if(role==='customer'&&u.role!=='customer'||role==='admin'&&u.role!=='admin')return empty('Không đủ quyền truy cập','Chức năng này không thuộc vai trò tài khoản của bạn.',link('Về không gian làm việc','work','btn'));return ''};
 const variants=p=>s.variants.filter(v=>v.product===p.id&&v.active);

 const term=value=>String(value||'').toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').replaceAll('đ','d');
 const cover=(p,{eager=false,alt=''}={})=>p.image
  ?`<img class="product-photo" src="${e(p.image)}" alt="${e(alt)}" width="300" height="300" loading="${eager?'eager':'lazy'}" decoding="async">`
  :art(p.kind,p.color);
 const productCard=p=>{
  const vs=variants(p), min=Math.min(...vs.map(v=>v.price));
  const inStock=vs.some(v=>shop.storesFor([{variant:v.id,qty:1}]).length);
  return link(`<div class="visual">${cover(p)}${inStock?'':'<span class="ribbon">Tạm hết hàng</span>'}</div>
   <div class="product-body"><p class="product-brand">${e(p.brand)}</p><h3>${e(p.name)}</h3>
    <div class="product-bottom"><b class="price">${vs.some(v=>v.price!==min)?'Từ ':''}${money(min)}</b></div>
   </div>`,'product?id='+p.id,'product-card');
 };
 function home(){
  const departments=s.categories.filter(c=>c.active&&!c.parent);
  const browseImage=id=>s.products.find(p=>p.active&&p.category===id&&p.image&&!p.illustrativePhoto);
  const feature=departments.slice(0,4).map(c=>browseImage(c.id)).filter(Boolean);
  const featured=[...feature,...s.products.filter(p=>p.active&&p.illustrativePhoto&&variants(p).length)].slice(0,8);
  return `<section class="store-hero">
   <div class="store-hero-copy">
    <h1>Trang bị cầu lông<br> cho mọi buổi tập</h1>
    <p>Chọn vợt, giày và phụ kiện. Giao tận nơi tại Hà Nội hoặc nhận tại cửa hàng.</p>
    <div class="actions">${link('Xem sản phẩm','catalog','btn')}${link('Tìm cửa hàng','stores','btn ghost')}</div>
   </div>
   <div class="store-hero-photos">${feature.map(p=>`<div>${cover(p,{eager:true})}</div>`).join('')}</div>
  </section>
  <section><div class="section-heading"><h2>Danh mục</h2></div>
   <div class="department-grid">${departments.map(c=>{
    const p=browseImage(c.id);
    return link(`<span>${e(c.name)}</span>${p?cover(p):''}`,'catalog?category='+c.id,'department-card');
   }).join('')}</div>
  </section>
  <section><div class="section-heading"><h2>Sản phẩm nổi bật</h2>${link('Xem tất cả','catalog','text-link')}</div>
   <div class="product-grid">${featured.map(productCard).join('')}</div>
  </section>`;
 }
 function catalog(){
  const category=q.category||'', categoryRow=s.categories.find(c=>c.id===category);
  const active=s.products.filter(p=>p.active&&variants(p).length);
  const filterVs=p=>variants(p).filter(v=>(!q.size||v.size===q.size)&&(!q.color||v.color===q.color)&&(!q.min||v.price>=+q.min)&&(!q.max||v.price<=+q.max));
  const products=active.filter(p=>(!q.q||term(p.name+' '+p.brand+' '+variants(p).map(v=>v.sku).join(' ')).includes(term(q.q)))
   &&(!category||p.category===category||s.categories.find(c=>c.id===p.category)?.parent===category)
   &&(!q.sport||p.sport===q.sport)&&(!q.brand||p.brand===q.brand)&&filterVs(p).length);
  if(q.sort==='price-up')products.sort((a,b)=>Math.min(...filterVs(a).map(v=>v.price))-Math.min(...filterVs(b).map(v=>v.price)));
  if(q.sort==='price-down')products.sort((a,b)=>Math.max(...filterVs(b).map(v=>v.price))-Math.max(...filterVs(a).map(v=>v.price)));
  const pageSize=12, pageCount=Math.max(1,Math.ceil(products.length/pageSize));
  const page=Math.min(pageCount,Math.max(1,Number.parseInt(q.page,10)||1));
  const pageLink=(number,label,cls='btn ghost small')=>link(label,'catalog?'+new URLSearchParams({...q,page:number}),cls);
  const rows=key=>[['','Tất cả'],...[...new Set((key==='size'||key==='color'?s.variants:active).map(x=>x[key]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'vi',{numeric:true}))];
  const filters=form('catalog',
   field('Từ khóa','q',q.q)
   +select('Danh mục','category',[['','Tất cả'],...s.categories.filter(c=>c.active).map(c=>[c.id,c.name])],category)
   +select('Thương hiệu','brand',rows('brand'),q.brand)
   +select('Sắp xếp','sort',[['default','Mặc định'],['price-up','Giá tăng dần'],['price-down','Giá giảm dần']],q.sort)
   +`<details class="extra-filters" ${q.sport||q.min||q.max||q.size||q.color?'open':''}><summary>Bộ lọc thêm</summary>
    ${select('Môn thể thao','sport',rows('sport'),q.sport)}
    ${field('Giá từ (₫)','min',q.min,'number','min="0"')}${field('Giá đến (₫)','max',q.max,'number','min="0"')}
    ${select('Kích cỡ','size',rows('size'),q.size)}${select('Màu sắc','color',rows('color'),q.color)}
   </details>`+submit('Áp dụng','block')+link('Xóa bộ lọc','catalog','btn ghost block'));
  const pagination=pageCount>1?`<nav class="pagination" aria-label="Phân trang sản phẩm">
    ${page>1?pageLink(page-1,'Trang trước'):''}<span>Trang ${page} / ${pageCount}</span>${page<pageCount?pageLink(page+1,'Trang sau'):''}
   </nav>`:'';
  return title(categoryRow?.name||'Sản phẩm','',`<span class="result-count">${products.length} sản phẩm</span>`)+
   `<div class="catalog-layout"><details class="panel filters catalog-filters"><summary>Bộ lọc sản phẩm</summary>${filters}</details><section>
    ${q.state==='error'?notice('Danh sách chưa tải được. '+button('Thử lại','retry',{},'small'),'error')
     :products.length?`<div class="product-grid catalog-grid">${products.slice((page-1)*pageSize,page*pageSize).map(productCard).join('')}</div>`+pagination
     :empty('Chưa tìm thấy sản phẩm','Thử từ khóa khác hoặc xóa bộ lọc.',link('Xóa bộ lọc','catalog','btn'))}</section></div>`;
 }
 function product(){
  const p=shop.product(q.id||'p1');
  if(!p.active)return empty('Sản phẩm đã ngừng bán','Bạn có thể xem các sản phẩm đang bán.',link('Xem sản phẩm','catalog','btn'));
  const vs=variants(p);
  const v=q.variant?vs.find(item=>item.id===q.variant):vs.find(item=>(!q.size||item.size===q.size)&&(!q.color||item.color===q.color));
  const available=v&&shop.storesFor([{variant:v.id,qty:1}]).length>0;
  const reviews=s.reviews.filter(r=>r.product===p.id&&!r.hidden);
  const tab=q.tab||'description';
  const url=changes=>'product?'+new URLSearchParams({...q,id:p.id,...changes});
  const choice=vs.length>1?`<div class="variant-picker"><b>Chọn phiên bản</b><div class="pill-tabs">
   ${vs.map(item=>link(e(item.size+' · '+item.color),url({variant:item.id}),item.id===v?.id?'on':'')).join('')}
  </div></div>`:'';
  const stock=v?`<details class="stock-details"><summary>Xem tồn theo cửa hàng</summary>
   ${table(['Cửa hàng','Khả dụng','Trạng thái'],s.stores.filter(st=>st.active).map(st=>[e(st.name),shop.available(v.id,st.id),badge(shop.stock(v.id,st.id).locked?'Khóa bán':shop.sellable(v.id,st.id)?'Còn hàng':'Hết hàng')]))}</details>`:'';
  let detail=`<h2>Thông tin sản phẩm</h2><p>${e(p.description)}</p>`;
  if(tab==='size')detail=`<h2>Bảng tham khảo kích cỡ</h2>${table(['Nhóm','Kích cỡ','Tham khảo'],[['Giày','40 / 41 / 42','25 / 25,5 / 26 cm chiều dài bàn chân'],['Áo','M / L','Vòng ngực 92–98 / 98–104 cm'],['Vợt','4U / 3U','Khoảng 80–84 / 85–89 g']])}`;
  if(tab==='reviews')detail=`<h2>Đánh giá từ người đã mua</h2>${reviews.length?reviews.map(r=>`<article class="review"><b>${'★'.repeat(r.stars)} · ${e(s.users.find(u=>u.id===r.user)?.name)}</b><p>${e(r.text)}</p>${r.reply?`<div class="notice"><b>AEROSPORT phản hồi</b><p>${e(r.reply)}</p></div>`:''}</article>`).join(''):'Chưa có đánh giá công khai.'}`;
  return `<div class="breadcrumb">${link('Sản phẩm','catalog')} <span>›</span> ${e(s.categories.find(c=>c.id===p.category)?.name)}</div>
   <div class="product-detail">
    <div><div class="visual detail-visual">${cover(p,{eager:true,alt:p.name})}</div>
     ${p.imageSource?`<a class="image-credit" href="${e(p.imageSource)}" rel="noopener noreferrer" target="_blank">${p.illustrativePhoto?'Ảnh minh họa':'Ảnh sản phẩm'} từ FBshop</a>`:''}
    </div>
    <section class="panel product-purchase"><p class="product-brand">${e(p.brand)}</p><h1>${e(p.name)}</h1>
     <p class="price">${v?money(v.price):'Chọn một phiên bản'}</p>${choice}
     ${form('cart-add',hidden('variant',v?.id||'')+field('Số lượng','qty',1,'number','min="1" step="1" required')
      +submit(available?'Thêm vào giỏ hàng':'Tạm hết hàng',available?'block':'block disabled'))}
     <p class="tiny muted">SKU ${e(v?.sku||'—')}</p>${stock}</section>
   </div>
   <div class="pill-tabs">${[['description','Mô tả'],['size','Kích cỡ'],['reviews','Đánh giá ('+reviews.length+')']].map(([key,label])=>link(label,url({tab:key}),tab===key?'on':'')).join('')}</div>
   <section class="panel product-notes">${detail}</section>`;
 }

 function cart(){let cart=shop.cart(),selected=cart.filter(x=>x.selected),subtotal=selected.reduce((a,l)=>a+shop.variant(l.variant).price*l.qty,0),issues=selected.some(l=>shop.lineIssue(l));return title('Giỏ hàng')+(s.guest.items.length&&u?.role==='customer'?notice('Còn giỏ tạm chưa gộp thành công. '+button('Thử gộp lại','merge-retry',{},'small'),'error'):'')+(s.notices.length?notice(e(s.notices.at(-1))):'')+(!cart.length?empty('Giỏ hàng đang trống','Khám phá trang bị cho buổi tập tiếp theo.',link('Mua sắm ngay','catalog','btn')):`<div class="columns"><section>${cart.map(l=>{let v=shop.variant(l.variant),p=shop.product(v.product),issue=shop.lineIssue(l);return `<article class="cart-line ${issue?'invalid':''}"><div class="visual">${cover(p)}</div><div><h3>${e(p.name)}</h3><p class="muted tiny">${e(v.sku)} · ${e(v.size)} / ${e(v.color)}</p><b>${money(v.price)}</b>${form('cart-edit',hidden('variant',v.id)+`<div class="row start">${check('Chọn đặt','selected',l.selected)}${field('Số lượng','qty',l.qty,'number','min="1" step="1" required')}${submit('Cập nhật','small ghost')}${button('Xóa','cart-remove',{variant:v.id},'small ghost')}</div>`) }${issue?`<p class="cart-warning">${e(issue)}</p>${l.seenPrice!==v.price?button('Chấp nhận giá mới','cart-price',{variant:v.id},'small'):''}`:''}</div><strong>${money(v.price*l.qty)}</strong></article>`}).join('')}</section><aside class="panel summary"><h2>Tạm tính</h2><p>${selected.length} dòng được chọn</p><strong class="price">${money(subtotal)}</strong><p class="muted tiny">Phí giao và ưu đãi được xác nhận ở bước đặt hàng. Các dòng chưa chọn được giữ lại.</p>${issues?notice('Xử lý cảnh báo của các dòng đã chọn trước khi tiếp tục.','error'):''}${u?.role==='customer'?link('Tiếp tục đặt hàng','checkout','btn block'):link('Đăng nhập để đặt hàng','login?next=checkout','btn block')}<p class="tiny muted">Giỏ hàng chưa làm giảm tồn khả dụng.</p></aside></div>`)}
 function auth(){let name=path==='register'?'Đăng ký thành viên':path==='activate'?'Kích hoạt tài khoản nhân viên':path==='reset'?'Khôi phục mật khẩu':'Chào mừng trở lại';let body='';if(path==='login')body=(q.next==='checkout'?notice('Giỏ tạm được giữ. Sau khi đăng nhập, hệ thống gộp cùng biến thể một lần và báo dòng cần kiểm tra.'):'')+form('login',field('Email hoặc số điện thoại','identity',q.identity||'','text','required autocomplete="username"')+field('Mật khẩu','password','','password','required autocomplete="current-password"')+hidden('next',q.next||'')+submit('Đăng nhập','block')+`<div class="auth-links">${link('Quên mật khẩu?','reset')}${link('Tạo tài khoản thành viên','register')}</div>`);if(path==='register')body=form('register',field('Họ tên','name','','text','required')+field('Email hoặc số điện thoại','identity','','text','required')+field('Mật khẩu','password','','password','required minlength="8"')+field('Xác nhận mật khẩu','confirm','','password','required minlength="8"')+`<p class="tiny muted">Mật khẩu ít nhất 8 ký tự, có chữ và số. Tài khoản được tạo có vai trò Khách hàng thành viên.</p>`+submit('Tạo tài khoản','block')+link('Đã có tài khoản? Đăng nhập','login','btn ghost block'));if(path==='reset'){let step=q.step||'1';body=`<div class="steps"><span class="${step==='1'?'done':''}">1. Định danh</span><span class="${step==='2'?'done':''}">2. Đặt lại</span><span class="${step==='3'?'done':''}">3. Hoàn tất</span></div>`+(step==='1'?form('reset-request',field('Email hoặc số điện thoại tài khoản','identity',q.identity||'','text','required')+submit('Gửi hướng dẫn đặt lại','block')):step==='2'?notice('Nếu tài khoản đủ điều kiện, hướng dẫn đặt lại đã được gửi. Liên kết/mã chỉ dùng một lần trong 15 phút.')+form('reset-password',field('Tài khoản cần đặt lại','identity',q.identity||'','text','required')+field('Mã từ liên kết đặt lại','code',q.code||'','text','required')+field('Mật khẩu mới','password','','password','required minlength="8"')+field('Xác nhận mật khẩu mới','confirm','','password','required')+submit('Xác nhận đặt lại','block')):notice('Mật khẩu đã được đổi. Các phiên cũ đã bị thu hồi.','success')+link('Đăng nhập lại','login','btn block'))}if(path==='activate')body=`<p class="muted">Nhân viên được tạo bởi quản trị viên. Hoàn tất liên kết đúng tài khoản để sử dụng quyền đã cấp.</p>`+form('activate',field('Tài khoản được mời','identity',q.identity||s.users.find(user=>user.id==='s4')?.identity||'','text','required readonly')+field('Mã kích hoạt từ liên kết','code',q.code||'','text','required')+field('Mật khẩu mới','password','','password','required minlength="8"')+field('Xác nhận mật khẩu','confirm','','password','required')+submit('Kích hoạt tài khoản','block'));return `<div class="auth auth-simple"><section class="panel"><h1>${name}</h1>${ui.flash?notice(e(ui.flash),'success'):''}${body}<p class="tiny muted">${link('Tài khoản và kịch bản dùng thử','guide')}</p></section></div>`}
 function profile(){let g=guard('customer');if(g)return g;let tab=q.tab||'profile',addresses=s.addresses.filter(a=>a.user===u.id);let body=tab==='addresses'?`<div class="row"><h2>Sổ địa chỉ</h2>${button('＋ Thêm địa chỉ','modal',{modal:'address'},'small')}</div>${addresses.map(a=>`<div class="address-card"><div class="row"><b>${e(a.recipient)}</b>${a.isDefault?badge('Mặc định'):button('Đặt mặc định','address-default',{id:a.id},'small ghost')}</div><p>${e(a.address)} · ${e(a.region)}</p><div class="row start">${button('Sửa','modal',{modal:'address',id:a.id},'small ghost')}${button('Xóa','modal',{modal:'address-delete',id:a.id},'small ghost')}</div></div>`).join('')||'<p>Chưa có địa chỉ. Thêm địa chỉ để giao tận nơi.</p>'}`:tab==='password'?`<h2>Đổi mật khẩu</h2>${form('password',field('Mật khẩu hiện tại','current','','password','required')+field('Mật khẩu mới','password','','password','required minlength="8"')+field('Xác nhận mật khẩu mới','confirm','','password','required')+submit('Lưu và đăng nhập lại'))}`:`<h2>Thông tin cá nhân</h2>${form('profile',field('Họ tên','name',u.name,'text','required')+field('Định danh đăng nhập','identity',u.identity,'text','required')+field('Email liên hệ','email',u.email,'email')+field('Số điện thoại','phone',u.phone,'tel','pattern="0[0-9]{9}"')+submit('Lưu thông tin'))}`;return title('Tài khoản của tôi',u.name)+`<div class="profile-layout"><nav class="panel account-nav">${[['profile','Thông tin cá nhân'],['addresses','Sổ địa chỉ'],['password','Đổi mật khẩu']].map(([k,t])=>link(t,'profile?tab='+k,tab===k?'on':'')).join('')}${link('Đơn hàng của tôi','orders')}</nav><section class="panel">${body}</section></div>`}
 function checkout(){
  const guardMessage=guard('customer');
  if(guardMessage)return guardMessage;
  const mode=q.mode||'delivery', delivery=mode==='delivery';
  const addresses=s.addresses.filter(a=>a.user===u.id);
  const eligible=shop.storesFor(shop.selected(),!delivery);
  const d={
   mode,
   pay:q.pay||(delivery?'cod':'counter'),
   address:q.address??addresses.find(a=>a.isDefault)?.id,
   store:q.store??eligible[0]?.id,
   recipient:q.recipient??u.name,
   phone:q.phone??u.phone??'',
   promo:q.promo||''
  };
  const phone=field('Điện thoại nhận hàng','phone',d.phone,'tel','required inputmode="numeric" autocomplete="tel" pattern="0[0-9]{9}"');
  const contact=delivery
   ?`<div class="two">${select('Địa chỉ nhận hàng','address',[['','Chọn địa chỉ'],...addresses.map(a=>[a.id,a.recipient+' · '+a.address])],d.address,'required')}${phone}</div>`
    +link('Sổ địa chỉ','profile?tab=addresses','text-link')
   :select('Chọn cửa hàng','store',[['','Chọn cửa hàng'],...eligible.map(st=>[st.id,st.name])],d.store,'required')
    +`<div class="two">${field('Người nhận','recipient',d.recipient,'text','required')}${phone}</div>`;
  const options=[
   [delivery?'cod':'counter',delivery?'Trả khi nhận hàng':'Trả tại quầy'],
   ['online','Thanh toán trực tuyến']
  ];
  const payments=options.map(([value,label])=>`<label class="choice-card"><input type="radio" name="pay" value="${value}" ${value===d.pay?'checked':''} required><span>${label}</span></label>`).join('');
  return title('Đặt hàng')+form('place-order',hidden('mode',mode)+hidden('requestKey',ui.orderKey||'')+`
   <div class="columns checkout-columns"><section>
    <div class="mode-choice">
     ${link('<b>Giao tận nơi</b>','checkout?mode=delivery',`mode-card ${delivery?'on':''}`)}
     ${link('<b>Nhận tại cửa hàng</b>','checkout?mode=pickup',`mode-card ${!delivery?'on':''}`)}
    </div>
    <div class="panel"><h2>Thông tin nhận hàng</h2>${contact}</div>
    <div class="panel"><fieldset class="choice-group"><legend>Thanh toán</legend><div class="choice-grid">${payments}</div></fieldset>
     <details class="checkout-promo" ${d.promo?'open':''}><summary>Mã ưu đãi</summary>${field('Nhập mã ưu đãi','promo',d.promo)}</details>
    </div>
   </section><aside class="panel summary" data-checkout-summary>${checkoutSummary(d)}</aside></div>`);
 }
 function checkoutSummary(data){
  const heading='<h2>Tóm tắt đơn hàng</h2>';
  let quote;
  try{quote=shop.quote(data)}
  catch(err){return heading+notice(e(err.message),'error')+link('Xem giỏ hàng','cart','btn ghost small')}
  const recipient=`<div class="checkout-recipient"><b>${e(quote.recipient)}</b><span>${e(quote.phone)}</span>
   <span>${e(quote.mode==='delivery'?quote.address:storeName(quote.store))}</span>
   <span>${e(payName[quote.pay])}</span></div>`;
  return heading+recipient+`<details class="checkout-items"><summary>Sản phẩm (${quote.items.reduce((sum,line)=>sum+line.qty,0)})</summary>${items(quote)}${link('Sửa giỏ hàng','cart','text-link')}</details>`
   +total(quote)+hidden('quote',JSON.stringify(quote))
   +check('Tôi đã kiểm tra thông tin đơn hàng.','confirmed',false,'on','required')
   +submit(quote.mode==='delivery'?'Đặt hàng':'Đặt trước và giữ hàng','block');
 }
 function orders(){let g=guard('customer');if(g)return g;let rows=shop.scopedOrders().filter(o=>(!q.state||o.state===q.state)&&(!q.q||o.id.includes(q.q)));return title('Đơn hàng của tôi','',link('Đánh giá sản phẩm','reviews','btn ghost small'))+form('order-filter',`<div class="filter-row">${field('Mã đơn','q',q.q)}${select('Trạng thái','state',[['','Tất cả'],...Object.values(ST)],q.state)}${submit('Lọc đơn','small')}</div>`)+rows.map(o=>`<article class="panel order-card"><div class="row"><div><b>${o.id}</b> · <span class="muted tiny">${date(o.created)}</span></div>${badge(o.state)}</div>${items(o)}<div class="row"><span class="muted">${o.mode==='pickup'?'Nhận tại cửa hàng':'Giao tận nơi'} · ${e(storeName(o.store))}</span><b>${money(o.total)}</b></div><div class="row"><span>${badge(o.paid?'Đã thanh toán':shop.pendingCharge(o)?'Chưa rõ kết quả':'Chưa thanh toán')}${o.cancelRequest?.status==='pending'?' '+badge('Chờ duyệt hủy'):''}</span>${link('Xem chi tiết →','order?id='+o.id,'btn small ghost')}</div></article>`).join('')||empty('Chưa có đơn phù hợp','Thay đổi bộ lọc để tìm lại.')}
 function order(){let g=guard();if(g)return g;let o=findOrder(),staff=u.role!=='customer',pending=shop.pendingCharge(o),steps=o.mode==='pickup'?[ST.PENDING,ST.ACCEPTED,ST.PREPARING,ST.READY,ST.DONE]:[ST.PENDING,ST.ACCEPTED,ST.PREPARING,ST.DISPATCH,ST.SHIPPING,ST.DONE];let actions='';if(!staff){if(o.pay==='online'&&!o.paid&&o.state!==ST.CANCELLED)actions+=link(pending?.reportedAt?'Xem trạng thái thanh toán':'Thanh toán trực tuyến','payment?id='+o.id,'btn small');if(o.state===ST.PENDING&&o.cancelRequest?.status!=='pending')actions+=button('Yêu cầu hủy đơn','modal',{modal:'cancel-request',id:o.id},'small ghost')}return title('Đơn hàng '+o.id,o.mode==='pickup'?'NHẬN TẠI CỬA HÀNG':'GIAO TẬN NƠI',badge(o.state))+`<div class="progress">${steps.map(st=>`<span class="${steps.indexOf(st)<=steps.indexOf(o.state)?'on':''}">${e(st)}</span>`).join('')}</div>${o.state===ST.CANCELLED?notice(`<b>Đã hủy · ${o.cancelSource==='SYSTEM'?'Hệ thống tự hủy':o.cancelSource==='ADMIN_EXCEPTION'?'Quản trị viên hủy ngoại lệ':'Khách yêu cầu'}</b><p>${e(o.cancelReason)}</p>Mã nhận đã vô hiệu; lượng giữ được giải phóng. ${o.refund?'Khoản hoàn '+money(o.refund.amount)+' · '+e(o.refund.state)+' · '+e(o.refund.reference||'Đang đối soát'):''}`,'error'):''}${o.cancelRequest?notice(`<b>Yêu cầu hủy: ${e({pending:'Chờ quản trị viên duyệt',rejected:'Đã từ chối',approved:'Đã chấp thuận'}[o.cancelRequest.status])}</b><p>Lý do khách: ${e(o.cancelRequest.reason)}</p>${o.cancelRequest.decisionReason?'Lý do quyết định: '+e(o.cancelRequest.decisionReason):'Tạm ngăn tiếp nhận trong khi chờ duyệt.'}`,o.cancelRequest.status==='rejected'?'error':'info'):''}${o.issue&&!o.issue.resolved?notice('Tạm dừng xử lý: '+e(o.issue.text),'error'):''}<div class="columns"><section><div class="panel"><div class="row"><h2>Chi tiết sản phẩm</h2>${badge(o.paid?'Đã thanh toán':pending?'Chưa rõ kết quả':'Chưa thanh toán')}</div>${items(o)}${o.state===ST.DONE&&!staff?link('Đánh giá sản phẩm','reviews?order='+o.id,'btn small ghost'):''}<div class="row start wrap">${actions}</div></div><div class="panel"><h2>Thông tin nhận hàng</h2><p><b>${e(o.recipient)}</b> · ${e(o.phone)}</p><p>${e(o.mode==='delivery'?o.address:storeName(o.store))}</p><p class="tiny muted">${o.mode==='delivery'?'Cửa hàng phân bổ: '+e(storeName(o.store)):'Hạn nhận: '+date(o.deadline)}</p>${o.mode==='pickup'&&![ST.CANCELLED].includes(o.state)?`<div class="pickup-ticket">${barcode(o.pickupCode)}<strong class="code">${o.pickupCode}</strong><p>${o.pickupUsed?'Mã đã sử dụng':o.state===ST.READY?'Xuất trình tại đúng cửa hàng khi nhận hàng':'Mã chưa đủ điều kiện bàn giao; chờ Sẵn sàng nhận'}</p></div>`:''}${o.label?`<h3>Vận đơn ${o.label.id}</h3><p>${e(o.label.status)} · ${e(o.label.provider)}</p>${o.label.events.map(ev=>`<p class="tiny">${date(ev.at)} · ${e(ev.text)}</p>`).join('')}`:''}</div><div class="panel"><h2>Lịch sử đơn hàng</h2>${timeline(o)}</div></section><aside class="panel summary"><h2>Tổng tiền đã chốt</h2>${total(o)}<p>${e(payName[o.pay])}</p><p class="tiny muted">Giá và thông tin sản phẩm tại thời điểm đặt; không thay đổi theo danh mục hiện tại.</p>${!o.paid&&o.pay==='online'?`<p class="tiny">Hạn thanh toán: ${date(o.paymentDeadline)}</p>`:''}${o.refund?`<h3>Theo dõi hoàn tiền</h3><p>${money(o.refund.amount)} · ${e(o.refund.state)}</p><p class="tiny">${e(o.refund.reference||'Chờ kết quả đối soát')}</p>`:''}${link('← '+(staff?'Danh sách công việc':'Đơn hàng của tôi'),staff?'work?view=orders':'orders','btn ghost block')}</aside></div>`}
 function reviews(){
  const guardMessage=guard('customer');
  if(guardMessage)return guardMessage;
  const completed=shop.scopedOrders().filter(order=>order.state===ST.DONE&&(!q.order||q.order===order.id))
   .sort((a,b)=>b.completed-a.completed);
  const reviewByLine=new Map(s.reviews.filter(review=>review.user===u.id).map(review=>[review.line,review]));
  const lines=completed.flatMap(order=>order.items.map(line=>({order,line,review:reviewByLine.get(line.id)})));
  const mode=q.tab==='done'?'done':'pending';
  const pending=lines.filter(row=>!row.review), done=lines.filter(row=>row.review);
  const rows=mode==='done'?done:pending;
  const pathFor=tab=>'reviews?'+new URLSearchParams(q.order?{tab,order:q.order}:{tab});
  const tabs=`<nav class="pill-tabs review-tabs" aria-label="Trạng thái đánh giá">
   ${link('Chờ đánh giá ('+pending.length+')',pathFor('pending'),mode==='pending'?'on':'')}
   ${link('Đã đánh giá ('+done.length+')',pathFor('done'),mode==='done'?'on':'')}
   ${q.order?link('Tất cả đơn đã mua','reviews','text-link'):''}
  </nav>`;
  const cards=rows.map(({order,line,review})=>{
   const variant=s.variants.find(v=>v.id===line.variant);
   const product=s.products.find(p=>p.id===variant?.product);
   const details=review?`<div class="submitted-review">
    ${badge(review.hidden?'Đã gửi · đang ẩn':'Đã gửi')}
    <p aria-label="${review.stars} sao">${'★'.repeat(review.stars)}</p>
    <p>${e(review.text)}</p>${review.reply?`<p><b>Phản hồi cửa hàng</b><br>${e(review.reply)}</p>`:''}
   </div>`:button('Viết đánh giá','modal',{modal:'review',id:order.id,line:line.id},'small');
   return `<article class="panel purchased-review">
    ${product?`<div class="review-photo">${cover(product)}</div>`:''}
    <div><h2>${e(line.name)}</h2><p class="muted">${e(line.size)} · ${e(line.color)} · SL ${line.qty}</p>
     ${link('Đơn '+e(order.id),'order?id='+order.id,'text-link')}${details}
    </div>
   </article>`;
  }).join('');
  return title('Đánh giá sản phẩm đã mua')+tabs+(cards||empty(
   mode==='done'?'Chưa có đánh giá đã gửi':'Chưa có sản phẩm chờ đánh giá',
   'Bạn có thể đánh giá sản phẩm sau khi đơn hoàn thành.',
   link('Xem đơn hàng','orders','btn ghost')));
 }
 function payment(){
  if(q.lab)return paymentLab();
  const gate=guard('customer');
  if(gate)return gate;
  const order=shop.order(q.id||'AS26014','customer');
  if(order.pay!=='online')return empty('Đơn thanh toán theo phương thức khác','Xem phương thức đã chọn trong chi tiết đơn.',link('Về chi tiết đơn','order?id='+order.id,'btn'));
  const charge=shop.pendingCharge(order), expired=order.state===ST.CANCELLED||shop.expired(order);
  const orderLink=link('Xem chi tiết đơn','order?id='+order.id,'btn ghost');
  let panel;
  if(expired){
   panel=notice(order.refund?'Đang xử lý hoàn tiền.':'Thời hạn thanh toán đã kết thúc.','error');
  }else if(order.paid){
   panel=notice('Quản trị viên đã xác nhận. Cửa hàng sẽ xử lý đơn.','success');
  }else if(charge?.reportedAt){
   panel=notice(ui.online?'Đã gửi yêu cầu. Trang này tự cập nhật khi admin duyệt.':'Đã gửi yêu cầu. Xem kết quả trong chi tiết đơn.');
  }else{
   const qrData=charge?.state==='processing'?charge:{id:order.id,amount:order.total};
   panel=`<figure class="payment-qr-card payment-qr-centered">
     ${paymentQr(qrData)}
     <figcaption>QR mô phỏng · ${e(qrData.id)}</figcaption>
    </figure>${button('Tôi đã thanh toán','payment-report',{id:order.id},'block')}`;
  }
  const status=expired?'Đơn đã hết hiệu lực':order.paid?'Thanh toán thành công':charge?.reportedAt?'Chờ quản trị viên xác nhận':'Thanh toán đơn hàng';
  return `<section class="panel payment-main payment-simple">
   <p class="eyebrow">Đơn ${e(order.id)}</p><h1>${status}</h1>
   <strong class="payment-amount">${money(order.total)}</strong>${panel}
   ${!charge?.reportedAt&&!order.paid&&!expired?`<p class="tiny muted">Hạn thanh toán ${date(order.paymentDeadline)}</p>`:''}
   <div class="actions">${orderLink}</div>
  </section>`;
 }
 function paymentAdmin(){
  const reported=s.transactions.filter(t=>t.channel==='online'&&t.reportedAt).toReversed();
  const rows=reported.map(t=>{
   const order=s.orders.find(o=>o.id===t.order), processed=t.state==='success';
   return [link(e(order.id),'order?id='+order.id,'row-link'),e(order.recipient),money(t.amount),
    date(t.reportedAt),processed?badge(order.refund?'Đã xác nhận · chuyển hoàn':'Đã xác nhận'):button('Xác nhận đã nhận tiền','payment-confirm',{id:order.id,transaction:t.id},'small')];
  });
  return rows.length?`<section class="panel">${table(['Đơn hàng','Người nhận','Số tiền','Khách báo lúc','Xác nhận'],rows)}</section>`
   :empty('Chưa có yêu cầu thanh toán','Yêu cầu sẽ xuất hiện khi khách bấm Tôi đã thanh toán.');
 }
 function paymentLab(){
  const guardMessage=guard('customer');
  if(guardMessage)return guardMessage;
  const o=shop.order(q.id||'AS26014','customer');
  if(o.pay!=='online')return empty('Đơn không thanh toán trực tuyến','Xem phương thức đã chọn trong chi tiết đơn.',link('Về chi tiết đơn','order?id='+o.id,'btn'));
  const pending=shop.pendingCharge(o);
  const t=pending||s.transactions.findLast(t=>t.order===o.id&&t.type==='charge');
  const expired=o.state===ST.CANCELLED||shop.expired(o);
  let heading='Thanh toán đơn hàng', status='<p>Mở cổng mô phỏng để lấy mã QR của giao dịch.</p>', actions='';
  if(expired){
   heading='Đơn đã hết hiệu lực';
   status=notice(o.refund?`Khoản thu đến muộn cần hoàn ${money(o.refund.amount)}. Xem trạng thái hoàn trong chi tiết đơn.`:'Đã hết hạn thanh toán. Nếu còn giao dịch đang chờ, hãy tra cứu kết quả.','error');
  }else if(o.paid){
   heading='Thanh toán thành công';
   status=notice('Đã xác minh khoản thu.','success');
  }else if(pending){
   heading='Đang xác minh kết quả thanh toán';
   status=notice('Chưa có kết quả cuối cùng. Tra cứu giao dịch hiện tại để tránh thanh toán trùng.');
  }else if(t?.state==='failed'){
   heading='Thanh toán chưa thành công';
   status=notice('Giao dịch trước đã kết thúc. Bạn có thể tạo lần thanh toán mới.','error');
  }
  if(pending){
   actions=button('Tra cứu kết quả','payment-reconcile',{id:o.id})
    +link('Mở trang mô phỏng cổng thanh toán ↗','gateway?id='+t.id,'btn small ghost');
  }else if(!expired&&!o.paid){
   actions=button(t?.state==='failed'?'Thử lại sau kết quả thất bại':'Tiếp tục đến cổng thanh toán','payment-start',{id:o.id});
  }
  return title('Thanh toán trực tuyến','ĐƠN '+o.id)+`<div class="columns"><section class="panel">
   <h2>${heading}</h2>${status}
   ${t?table(['Mã giao dịch','Số tiền','Trạng thái','Tham chiếu'],[[e(t.id),money(t.amount),badge(t.state),e(t.reference||'Chưa có')]]):''}
   <div class="actions">${actions}${link('Về chi tiết đơn','order?id='+o.id,'btn ghost')}</div>
  </section><aside class="panel summary">${total(o)}<p class="tiny">Hạn thanh toán: ${date(o.paymentDeadline)}</p><p class="muted tiny">Khoản thu đến muộn sẽ được đối soát để hoàn.</p></aside></div>`;
 }
 function gateway(){
  const t=s.transactions.find(t=>t.id===q.id);
  if(!t)return empty('Không có giao dịch','Khởi tạo từ đơn đủ điều kiện.');
  const o=shop.order(t.order), online=t.channel==='online';
  const mayShowQr=online&&t.state==='processing'&&t.partnerResult==='unknown'&&!t.reportedAt&&!o.paid
   &&o.state!==ST.CANCELLED&&!shop.expired(o);
  return title('Cổng đối tác mô phỏng','KỊCH BẢN KIỂM THỬ')+`<div class="panel partner">
   <h2>${online?'Cổng thanh toán trực tuyến':'Thiết bị thanh toán POS'}</h2>
   <p>Giao dịch <b>${e(t.id)}</b> · Đơn ${e(t.order)}</p><p class="price">${money(t.amount)}</p>
   ${notice('Đây là cổng mô phỏng. Mã QR chỉ chứa mã giao dịch và số tiền demo.')}
   ${mayShowQr?`<figure class="payment-qr-card">
    ${paymentQr(t)}<figcaption><h3>Quét mã QR mô phỏng</h3><p>Hạn thanh toán ${date(o.paymentDeadline)}</p><p>Chọn phản hồi bên dưới để tiếp tục kịch bản.</p></figcaption>
   </figure>`:online?'<p class="muted">QR đã ngừng hiển thị. Tra cứu giao dịch hiện tại để xác định kết quả.</p>':''}
   ${t.reportedAt?notice('Yêu cầu này đang được xử lý trong mục Duyệt thanh toán.'):form('partner-result',hidden('id',t.id)+select('Phản hồi của đối tác','result',[['unknown','Chưa rõ / timeout'],['success','Thành công đã xác minh'],['failed','Thất bại'],['cancelled','Khách hủy tại cổng']],t.partnerResult)+field('Tham chiếu đối tác','reference',t.partnerReference||'REF-'+t.id)+submit('Ghi phản hồi mô phỏng'))}
   <p>Kết quả được tra cứu tại website trước khi cập nhật khoản thu.</p>
   ${link('Trở lại và đối soát',online?'payment?id='+t.order+'&lab=1':'work?view=pos&id='+t.order,'btn ghost')}
  </div>`;
 }
 const menu=[['payments','Duyệt thanh toán','admin'],['dashboard','Báo cáo & thống kê','admin'],['orders','Xử lý đơn hàng','orders'],['shipping','Vận chuyển','shipping'],['pickup','Nhận hàng tại quầy','pickup'],['pos','Thu tiền POS','pos'],['reviews','Đánh giá & phản hồi','admin'],['products','Sản phẩm','admin'],['stock','Tồn kho','stock'],['categories','Danh mục','admin'],['promos','Khuyến mãi','admin'],['users','Người dùng','admin']];
 const allowed=m=>u?.role==='admin'||u?.role==='staff'&&m[2]!=='admin'&&u.rights.includes(m[2]);
 function staffTasks(){
  const orders=shop.scopedOrders();
  const tasks=[];
  if(u.rights.includes('orders'))tasks.push(['Cần chuẩn bị',orders.filter(o=>shop.canPrepare(o)).length,'work?view=orders']);
  if(u.rights.includes('shipping')){
   tasks.push(['Chờ bàn giao',orders.filter(o=>o.mode==='delivery'&&o.state===ST.DISPATCH).length,'work?view=shipping']);
   tasks.push(['Đang giao',orders.filter(o=>o.mode==='delivery'&&o.state===ST.SHIPPING).length,'work?view=shipping&queue=tracking']);
  }
  if(u.rights.includes('pickup'))tasks.push(['Sẵn sàng nhận',orders.filter(o=>o.mode==='pickup'&&o.state===ST.READY&&!shop.expired(o)).length,'work?view=pickup']);
  return tasks.length?`<nav class="staff-tasks" aria-label="Việc tại chi nhánh">
   ${tasks.map(([label,count,path])=>link(`<strong>${count}</strong><span>${label}</span>`,path,'staff-task')).join('')}
  </nav>`:'';
 }
 function work(){
  const guardMessage=guard();
  if(guardMessage)return guardMessage;
  if(u.role==='customer')return empty('Không gian vận hành','Đăng nhập bằng tài khoản nhân viên hoặc quản trị viên.',link('Đơn hàng của tôi','orders','btn'));
  const admin=u.role==='admin';
  const view=q.view||(admin?'payments':'orders'), current=menu.find(item=>item[0]===view);
  if(!current||!allowed(current))return empty('Không có quyền chức năng','Tài khoản chỉ được dùng chức năng đã phân công.');
  const screens={payments:paymentAdmin,dashboard,orders:workOrders,shipping,pickup,pos,reviews:reviewAdmin,products:productsAdmin,stock:stockAdmin,categories:categoriesAdmin,promos:promosAdmin,users:usersAdmin};
  const branch=admin?'Toàn hệ thống':storeName(u.store);
  return `<div class="workspace">
   <aside class="side-nav" aria-label="Chức năng vận hành">
    <div class="scope"><b>${e(u.name)}</b><span>${roleName[u.role]}</span><strong>${e(branch)}</strong></div>
    ${menu.filter(allowed).map(([key,label])=>link(label,'work?view='+key,view===key?'on':'')).join('')}
    <div class="scope tiny">${link('Về cửa hàng','home')}</div>
   </aside>
   <main class="work-main">
    ${admin?title(current[1],'Quản trị viên'):`<div class="branch-heading" data-branch="${e(u.store)}">
     <div><p>${e(branch)}</p><h1>${e(current[1])}</h1></div><span>Nhân viên · ${e(u.store)}</span>
    </div>${view==='orders'?staffTasks():''}`}
    ${screens[view]()}
    <p class="workspace-footer">Dữ liệu demo · ${date(s.clock)}</p>
   </main>
  </div>`;
 }
 function orderFilter(extra=''){return form('work-filter',`<div class="filter-row">${hidden('view',q.view||'orders')}${field('Mã đơn','q',q.q)}${select('Trạng thái','state',[['','Tất cả'],...Object.values(ST)],q.state)}${u.role==='admin'?select('Cửa hàng','store',optsStores(),q.store):''}${select('Hình thức nhận','mode',[['','Tất cả'],['delivery','Giao tận nơi'],['pickup','Nhận tại cửa hàng']],q.mode)}${extra}${submit('Lọc','small')}</div>`)}
 const orderRows=()=>shop.scopedOrders().filter(o=>(!q.q||o.id.includes(q.q))&&(!q.store||o.store===q.store)&&(!q.state||o.state===q.state)&&(!q.mode||o.mode===q.mode));
 function prepareButton(o){let next={[ST.PENDING]:ST.ACCEPTED,[ST.ACCEPTED]:ST.PREPARING,[ST.PREPARING]:o.mode==='pickup'?ST.READY:ST.DISPATCH},label={[ST.PENDING]:'Tiếp nhận',[ST.ACCEPTED]:'Bắt đầu chuẩn bị',[ST.PREPARING]:o.mode==='pickup'?'Sẵn sàng nhận':'Sẵn sàng giao'};return shop.canPrepare(o)?button(label[o.state],'prepare',{id:o.id,version:o.version,next:next[o.state]},'small'):''}
 function workOrders(){let queue=q.queue||'eligible',rows=orderRows().filter(o=>queue==='all'||queue==='cancel'&&o.cancelRequest?.status==='pending'||queue==='eligible'&&shop.canPrepare(o)),detail=q.id?shop.order(q.id,'staff'):null;return '<div class="pill-tabs">'+[['eligible','Đủ điều kiện tiếp nhận / chuẩn bị'],['all','Toàn bộ trạng thái'],...(u.role==='admin'?[['cancel','Yêu cầu hủy chờ duyệt']]:[])].map(([k,t])=>link(t,'work?view=orders&queue='+k,queue===k?'on':'')).join('')+'</div>'+orderFilter(hidden('queue',queue))+`<div class="panel">${table(['Đơn / cửa hàng','Hình thức','Trạng thái','Thanh toán / điều kiện','Tổng','Thao tác'],rows.map(o=>[link(o.id,'work?view=orders&id='+o.id)+'<p class="tiny muted">'+e(storeName(o.store))+'</p>',o.mode==='pickup'?'Tại cửa hàng':'Tận nơi',badge(o.state),badge(o.paid?'Đã trả đủ':o.pay==='online'?'Chờ xác minh thanh toán':payName[o.pay])+(o.cancelRequest?.status==='pending'?'<p>'+badge('Chờ duyệt hủy')+'</p>':'')+(o.issue&&!o.issue.resolved?'<p>'+badge('Tạm dừng thiếu hàng','error')+'</p>':''),money(o.total),`<div class="actions">${prepareButton(o)}${link('Chi tiết','work?view=orders&id='+o.id,'btn small ghost')}</div>`]))}</div>${detail?`<section class="panel"><div class="row"><h2>${detail.id} · ${badge(detail.state)}</h2>${link('Lịch sử đầy đủ','order?id='+detail.id)}</div>${items(detail)}<p>Lượng giữ: ${detail.items.map(l=>e(l.sku)+' = '+s.holds.filter(h=>h.order===detail.id&&h.variant===l.variant&&h.active).reduce((a,h)=>a+h.qty,0)).join('; ')}</p><div class="actions">${prepareButton(detail)}${![ST.DONE,ST.CANCELLED,ST.SHIPPING].includes(detail.state)?button('Báo vấn đề thiếu / sai / hỏng','modal',{modal:'order-issue',id:detail.id},'small ghost'):''}${u.role==='admin'&&detail.issue&&!detail.issue.resolved?button('Xử lý vấn đề','modal',{modal:'resolve-issue',id:detail.id},'small ghost')+button('Hủy ngoại lệ','modal',{modal:'exception-cancel',id:detail.id},'small danger'):''}${u.role==='admin'&&detail.cancelRequest?.status==='pending'?button('Quyết định yêu cầu hủy','modal',{modal:'cancel-decision',id:detail.id},'small'):''}${u.role==='admin'&&detail.refund&&detail.refund.state!=='success'?button('Đối soát khoản hoàn','modal',{modal:'refund-result',id:detail.id},'small'):''}</div>${detail.cancelRequest?.status==='pending'?notice('Có yêu cầu hủy: '+e(detail.cancelRequest.reason)+'. Tạm chặn tiếp nhận; quản trị viên quyết định.'):''}${detail.issue?notice('Vấn đề: '+e(detail.issue.text)+(detail.issue.resolved?' (đã xử lý)':' (chưa xử lý)'),'error'):''}${timeline(detail)}</section>`:''}`}
 function shipping(){
  const tracking=q.queue==='tracking';
  const rows=orderRows().filter(o=>o.mode==='delivery'&&(tracking?[ST.SHIPPING,ST.DONE].includes(o.state):o.state===ST.DISPATCH));
  const order=q.id?shop.order(q.id,'staff','shipping'):null;
  const tabs=`<nav class="pill-tabs" aria-label="Hàng đợi vận chuyển">
   ${link('Chờ bàn giao','work?view=shipping',tracking?'':'on')}
   ${link('Theo dõi giao hàng','work?view=shipping&queue=tracking',tracking?'on':'')}
  </nav>`;
  const payments=o=>o.pay==='cod'?`${money(o.label?.collected||0)} / ${money(o.label?.remitted||0)}`:'Trực tuyến đã trả';
  const list=table(['Đơn','Trạng thái','Vận đơn','Thanh toán','Thao tác'],rows.map(o=>[
   e(o.id),badge(o.state),o.label?e(o.label.id)+'<p class="tiny">'+e(o.label.status)+'</p>':'Chưa tạo',
   payments(o),link('Mở vận đơn','work?'+new URLSearchParams({view:'shipping',...(tracking?{queue:'tracking'}:{}),id:o.id}),'btn small ghost')
  ]));
  return tabs+orderFilter(hidden('queue',q.queue||''))+`<div class="panel">${list}</div>`+(order?shippingDetail(order):'');
 }
 function shippingDetail(order){
  const {label}=order;
  const identity=hidden('id',order.id)+hidden('version',order.version);
  let actions='';
  if(!label)actions=form('shipping-label',identity+submit('Tạo vận đơn'));
  else if(order.state===ST.DISPATCH){
   actions=form('shipping-handoff',identity+check('Đã bàn giao kiện cho đối tác.','confirmed',false,'on','required')+submit('Xác nhận bàn giao'));
  }else if(order.state===ST.SHIPPING){
   if(label.status==='Đang giao'){
    const collected=order.pay==='cod'?field('COD đã thu (₫)','collected','','number',`min="${order.total}" max="${order.total}" required`):'';
    const at=new Date(Math.max(shop.now(),label.events.at(-1)?.at||0)).toISOString();
    actions=form('shipping-event',identity+hidden('eventId','GIAO-NHANH-'+order.id)+hidden('at',at)
     +hidden('status','Giao thành công')+hidden('remitted',label.remitted)
     +collected+check('Đã đối chiếu đối tác báo giao thành công.','verified',false,'on','required')+submit('Xác nhận giao hàng'));
   }
   actions+=button('Sự kiện giao hàng khác','modal',{modal:'shipping-event',id:order.id},'small ghost');
  }
  if(order.pay==='cod'&&label?.collected)actions+=button('Đối soát COD','modal',{modal:'cod-remit',id:order.id},'small ghost');
  if(['Hàng hoàn','Giao thất bại'].includes(label?.status))actions+=button('Kiểm nhận hàng hoàn','modal',{modal:'return-stock',id:order.id},'small ghost');
  const history=label?.events.length?`<details class="shipment-details"><summary>Lịch sử vận chuyển</summary>
   ${table(['Thời gian','Mã sự kiện','Trạng thái'],label.events.map(ev=>[date(ev.at),e(ev.id),e(ev.status)]))}
  </details>`:'';
  return `<section class="panel shipment">
   <div class="row"><h2>Đơn ${e(order.id)}</h2>${badge(order.state)}</div>
   <div class="shipment-meta">
    <div><b>Người nhận</b><span>${e(order.recipient)} · ${e(order.phone)}</span><span>${e(order.address)}</span></div>
    <div><b>Chi nhánh</b><span>${e(storeName(order.store))}</span><span>${order.pay==='cod'?'COD '+money(order.total):'Đã thanh toán trực tuyến'}</span></div>
   </div>
   ${label?`<h3>Vận đơn ${e(label.id)}</h3>`:''}
   <div class="shipment-actions">${actions}</div>
   <details class="shipment-details"><summary>Kiện hàng</summary>${items(order)}</details>${history}
  </section>`;
 }
 function pickup(){let o=null,error='';if(q.code)try{o=shop.inspectCode(q.code)}catch(err){error=err.message}let historical=null;if(q.receipt){shop.order(q.receipt,'staff','pickup');historical=s.receipts['GIAO-'+q.receipt]}return `<div class="panel"><h2>Quét hoặc nhập mã nhận hàng</h2>${form('pickup-lookup',`<div class="filter-row">${field('Mã nhận / dữ liệu đầu quét','code',q.code||'','text','required autofocus placeholder="NHAN-AS26001"')}${submit('Tra cứu mã')}</div>`)}<p class="tiny muted">Đầu quét hoạt động như bàn phím, nhấn Enter sau khi quét. Đối chiếu cửa hàng, hạn, trạng thái và lần sử dụng.</p>${error?notice(e(error),'error'):''}</div>${o?`<div class="columns"><section class="panel"><div class="row"><h2>${o.id}</h2>${badge(o.state)}</div><p><b>${e(o.recipient)}</b> · ${e(o.phone)}</p><p>${e(storeName(o.store))} · Hạn nhận ${date(o.deadline)}</p>${items(o)}${badge(o.paid?'Đã thanh toán đủ':'Chưa thanh toán')}${shop.pendingCharge(o)?notice('Giao dịch chưa rõ kết quả. Dừng bàn giao, đối soát tại POS.'):''}${!o.paid?notice('Chuyển sang POS để thu đủ; thanh toán xong quay lại kiểm tra mã và bàn giao.')+link('Mở thu tiền tại quầy','work?view=pos&id='+o.id,'btn'):form('pickup-handoff',hidden('id',o.id)+hidden('version',o.version)+hidden('code',o.pickupCode)+check('Đã đối chiếu đúng người nhận, biến thể, số lượng và hàng thực tế.','checked',false,'on','required')+submit('Xác nhận bàn giao và xuất kho'))}</section><aside class="panel summary">${total(o)}${barcode(o.pickupCode)}<b>${e(o.pickupCode)}</b></aside></div>`:''}<div class="panel"><h3>Kiểm tra kết quả bàn giao</h3>${form('pickup-receipt',field('Mã đơn đã bàn giao','id',q.receipt||'','text','required')+submit('Lấy biên nhận cũ','small ghost'))}${historical?`<div class="receipt"><h3>Biên nhận ${e(historical.id)}</h3><p>${date(historical.at)} · ${e(historical.owner)}</p><p>Đã bàn giao ${e(historical.order)}. Không xuất kho hoặc sử dụng mã lần hai.</p></div>`:q.receipt?notice('Chưa có biên nhận bàn giao trong phạm vi truy cập.','error'):''}</div>`}
 function pos(){let o=q.id?shop.order(q.id,'staff','pos'):null;if(!o)return `<div class="panel"><h2>Chọn đơn cần thu tiền</h2>${table(['Đơn','Cửa hàng','Cần thu','Trạng thái',''],shop.scopedOrders().filter(o=>o.mode==='pickup'&&o.state===ST.READY).map(o=>[o.id,e(storeName(o.store)),money(o.total),badge(o.paid?'Đã trả':'Chưa trả'),link('Mở POS','work?view=pos&id='+o.id,'btn small')]))}</div>`;let p=shop.posSession(o),t=shop.pendingCharge(o),receipt=s.receipts['THU-'+o.id],other=p&&p.owner!==u.id&&u.role!=='admin';return `<div class="columns"><section class="panel"><div class="row"><h2>Thu tiền · ${o.id}</h2>${badge(o.paid?'Đã trả đủ':t?'Chưa rõ kết quả':'Chưa thanh toán')}</div>${items(o)}<p>Người nhận: ${e(o.recipient)} · ${e(o.phone)}</p>${p?`<div class="notice info"><b>Phiên ${e(p.id)} · ${e(p.state)}</b><p>Người giữ: ${e(s.users.find(u=>u.id===p.owner)?.name)} · ${e(storeName(p.store))}</p><p class="tiny">Mở lúc ${date(p.started)} · Lần thu ${e(p.attempt)}</p></div>`:''}${other?notice('Phiên đang do nhân viên khác giữ. Không được mở thêm hoặc thu lặp; liên hệ chủ phiên hoặc quản trị viên.','error'):''}${o.paid?notice('Đã thanh toán đủ. Chưa bàn giao hàng; trở lại kiểm tra mã và đối chiếu tại quầy.','success')+link('Quay lại nhận hàng','work?view=pickup&code='+o.pickupCode,'btn'):!p?button('Mở phiên thu cho đơn','pos-open',{id:o.id}):t?`${table(['Giao dịch','Phương thức','Số tiền','Kết quả'],[[e(t.id),e(t.channel),money(t.amount),badge(t.state)]])}${!other?button('Tra cứu / đối soát lần thu','pos-reconcile',{id:o.id})+link('Mô phỏng phản hồi thiết bị ↗','gateway?id='+t.id,'btn small ghost'):''}<p class="tiny muted">Không chuyển phương thức hoặc đóng phiên khi chưa rõ kết quả.</p>`:!other?`<div class="pill-tabs">${[['cash','Tiền mặt'],['card','Thẻ'],['qr','QR']].map(([k,l])=>link(l,'work?view=pos&id='+o.id+'&method='+k,(q.method||'cash')===k?'on':'')).join('')}</div>${(q.method||'cash')==='cash'?form('pos-cash',hidden('id',o.id)+field('Tiền khách đưa (₫)','tender',q.tender||'','number',`min="${o.total}" step="1000" required data-cash-total="${o.total}"`)+`<p>Tiền trả lại: <b id="cash-change">${q.tender?money(Math.max(0,+q.tender-o.total)):'—'}</b></p>`+check('Tôi đã nhận và kiểm đếm đủ tiền mặt.','received',false,'on','required')+submit('Ghi nhận thu tiền mặt')):form('pos-card',hidden('id',o.id)+hidden('method',q.method)+notice('Tạo một lần thu toàn bộ đơn bằng '+(q.method==='qr'?'QR':'thẻ')+'. Kết quả được xác minh trước khi ghi nhận đã trả.')+submit('Khởi tạo thanh toán '+(q.method==='qr'?'QR':'thẻ')))}${button('Kết thúc phiên chưa thu','modal',{modal:'pos-close',id:o.id},'small ghost')}`:''}</section><aside class="panel summary"><h2>Số tiền phải thu</h2>${total(o)}<p class="tiny muted">Không chia một đơn thành nhiều khoản thu khác phương thức.</p>${receipt?`<div class="receipt"><h3>Biên nhận thu tiền</h3><p>${e(receipt.id)}</p><p>${date(receipt.at)} · ${e(receipt.owner)}</p><p>Tham chiếu ${e(receipt.reference)}</p>${receipt.change!==undefined?`<p>Tiền trả lại ${money(receipt.change)}</p>`:''}</div>`:''}</aside></div>`}
 function reviewAdmin(){return `<div class="panel">${form('work-filter',hidden('view','reviews')+`<div class="filter-row">${select('Trạng thái','visibility',[['','Tất cả'],['public','Công khai'],['hidden','Đã ẩn']],q.visibility)}${submit('Lọc','small')}</div>`)}${s.reviews.filter(r=>!q.visibility||(q.visibility==='hidden'?r.hidden:!r.hidden)).map(r=>`<article class="review"><div class="row"><h3>${e(shop.product(r.product).name)}</h3>${badge(r.hidden?'Đã ẩn':'Công khai')}</div><p class="tiny muted">${r.order} / ${r.line} · ${e(s.users.find(u=>u.id===r.user)?.name)} · ${date(r.created)}</p><p><b>${'★'.repeat(r.stars)}</b> ${e(r.text)}</p>${r.reply?notice('<b>Phản hồi cửa hàng</b><p>'+e(r.reply)+'</p>'):''}${r.hidden?notice('Lý do ẩn: '+e(r.hideReason),'error'):button('Ẩn đánh giá','modal',{modal:'review-hide',id:r.id},'small ghost')}${button('Phản hồi / sửa phản hồi','modal',{modal:'review-reply',id:r.id},'small')}${r.history.length?`<details><summary>Lịch sử xử lý (${r.history.length})</summary>${r.history.map(h=>`<p class="tiny">${date(h.at)} · ${e(h.actor)} · ${e(h.text)}</p>`).join('')}</details>`:''}</article>`).join('')}</div>`}
 function productsAdmin(){return `<div class="row"><p class="muted">Quản lý sản phẩm và từng SKU; thông tin đơn cũ giữ nguyên.</p>${button('＋ Thêm sản phẩm','modal',{modal:'product'},'small')}</div><div class="panel">${form('work-filter',hidden('view','products')+`<div class="filter-row">${field('Tên / SKU','q',q.q)}${submit('Tìm','small')}</div>`)}${table(['Sản phẩm','Danh mục','Biến thể / giá','Trạng thái','Thao tác'],s.products.filter(p=>!q.q||(p.name+' '+s.variants.filter(v=>v.product===p.id).map(v=>v.sku).join(' ')).toLowerCase().includes(q.q.toLowerCase())).map(p=>[e(p.name)+'<p class="tiny muted">'+e(p.brand)+' · '+e(p.sport)+'</p>',e(s.categories.find(c=>c.id===p.category)?.name),s.variants.filter(v=>v.product===p.id).map(v=>`<p class="tiny">${e(v.sku)} · ${e(v.size)}/${e(v.color)} · ${money(v.price)}</p>`).join(''),badge(p.active?'Đang bán':'Ngừng bán'),button('Sửa','modal',{modal:'product',id:p.id},'small ghost')+button('Ngừng / xóa','modal',{modal:'product-stop',id:p.id},'small ghost')]))}</div>`}
 function stockAdmin(){let rows=s.stocks.filter(st=>(u.role==='admin'?(!q.store||st.store===q.store):st.store===u.store)&&(!q.q||(shop.variant(st.variant).sku+' '+shop.product(shop.variant(st.variant).product).name).toLowerCase().includes(q.q.toLowerCase())));return `<div class="panel">${form('work-filter',hidden('view','stock')+`<div class="filter-row">${u.role==='admin'?select('Cửa hàng','store',optsStores(),q.store):''}${field('Tên / SKU','q',q.q)}${submit('Lọc tồn','small')}</div>`)}${notice('Khả dụng = thực tế − đang giữ. Kiểm kê thiếu so với lượng giữ sẽ khóa bán và chờ xử lý đơn; không tự xóa lượng giữ.')}${table(['Cửa hàng / SKU','Biến thể','Thực tế','Đang giữ','Khả dụng','Trạng thái','Thao tác'],rows.map(st=>{let v=shop.variant(st.variant);return [e(st.store)+' / '+e(v.sku),e(shop.product(v.product).name)+`<p class="tiny muted">${e(v.size)} / ${e(v.color)}</p>`,st.actual,shop.held(v.id,st.store),shop.available(v.id,st.store),badge(st.locked?'Khóa bán':'Đang bán'),button('Nhập / xuất / kiểm kê','modal',{modal:'stock',id:st.id},'small ghost')+(st.locked?button('Mở khóa','modal',{modal:'stock-unlock',id:st.id},'small ghost'):'')]}))}</div><div class="panel"><h3>Lịch sử biến động</h3>${table(['Thời gian','Mã','Loại','Cửa hàng','Số lượng'],s.movements.filter(m=>u.role==='admin'||m.store===u.store||shop.scopedOrders().some(o=>o.id===m.order)).slice(-12).reverse().map(m=>[date(m.at),e(m.id),e(m.kind),e(m.store||'Theo đơn'),m.qty??'Theo dòng đơn']))}</div>`}
 function categoriesAdmin(){return `<div class="row"><p class="muted">Tên duy nhất trong cùng cấp. Không tạo vòng lặp cây danh mục.</p>${button('＋ Thêm danh mục','modal',{modal:'category'},'small')}</div><div class="panel">${table(['Danh mục','Danh mục cha','Mô tả','Số sản phẩm','Trạng thái','Thao tác'],s.categories.map(c=>[e(c.name),e(s.categories.find(x=>x.id===c.parent)?.name||'Cấp gốc'),e(c.description),s.products.filter(p=>p.category===c.id).length,badge(c.active?'Hoạt động':'Ngừng'),button('Sửa','modal',{modal:'category',id:c.id},'small ghost')+button('Xóa danh mục rỗng','modal',{modal:'category-delete',id:c.id},'small ghost')]))}</div>`}
 function promosAdmin(){return `<div class="row"><p class="muted">Áp dụng theo phạm vi, hạn mức và số lượt; đơn cũ giữ mức giảm đã chốt.</p>${button('＋ Thêm khuyến mãi','modal',{modal:'promo'},'small')}</div><div class="panel">${table(['Mã / tên','Mức giảm','Điều kiện / phạm vi','Thời gian','Lượt dùng','Thao tác'],s.promos.map(p=>[e(p.code)+'<p class="tiny">'+e(p.name)+'</p>',p.kind==='percent'?p.value+'% · tối đa '+money(p.max):money(p.value),'Tối thiểu '+money(p.min)+'<p class="tiny">'+e(p.scope==='all'?'Toàn bộ':p.scope==='product'?'Sản phẩm: '+p.targets.join(', '):'Danh mục: '+p.targets.join(', '))+'</p>',date(p.start)+'<br>'+date(p.end),p.used+'/'+p.limit+'<p>'+badge(p.active?'Bật':'Tắt')+'</p>',button('Sửa / lịch sử','modal',{modal:'promo',id:p.id},'small ghost')+button(p.active?'Tắt':'Bật','promo-toggle',{id:p.id},'small ghost')]))}</div>`}
 function usersAdmin(){return `<div class="row"><p class="muted">Khách hàng tự đăng ký; quản trị viên chỉ tạo tài khoản nhân viên.</p>${button('＋ Tạo nhân viên','modal',{modal:'staff'},'small')}</div><div class="panel">${form('work-filter',hidden('view','users')+`<div class="filter-row">${field('Tên / định danh','q',q.q)}${select('Vai trò','role',[['','Tất cả'],['customer','Khách hàng'],['staff','Nhân viên'],['admin','Quản trị']],q.role)}${submit('Tìm','small')}</div>`)}${table(['Người dùng','Vai trò','Phân công / quyền','Trạng thái','Thao tác'],s.users.filter(x=>(!q.role||q.role===x.role)&&(!q.q||(x.name+' '+x.identity).toLowerCase().includes(q.q.toLowerCase()))).map(x=>[e(x.name)+'<p class="tiny muted">'+e(x.identity)+'</p>',roleName[x.role],x.role==='staff'?e(storeName(x.store))+'<p class="tiny">'+x.rights.map(r=>rightName[r]).join(', ')+'</p>':'—',badge({active:'Hoạt động',pending:'Chờ kích hoạt',blocked:'Đã khóa'}[x.state])+(x.blockedUntil>s.clock?'<p>'+badge('Tạm khóa đăng nhập')+'</p>':''),(x.role==='staff'?button('Phân quyền','modal',{modal:'rights',id:x.id},'small ghost'):'')+(x.id!==u.id?button(x.state==='blocked'?'Mở khóa':'Khóa','modal',{modal:'user-state',id:x.id},'small ghost'):'')+(x.state==='pending'?button('Liên kết kích hoạt','modal',{modal:'activation',id:x.id},'small ghost'):'')]))}</div><div class="panel"><h3>Nhật ký quản trị và thu hồi phiên</h3>${table(['Thời gian','Người thực hiện','Nội dung'],s.adminLogs.slice(-8).reverse().map(l=>[date(l.at),e(l.actor),e(l.text)]))}</div>`}
 function dashboard(){let report;try{report=shop.report({...q,start:q.start||'2026-11-01',end:q.end||'2026-11-15'})}catch(err){return notice(e(err.message),'error')+form('work-filter',hidden('view','dashboard')+field('Từ ngày','start',q.start,'date')+field('Đến ngày','end',q.end,'date')+submit('Áp dụng'))}let r=report,type=q.type||'revenue',dataset=type==='stock'?r.stocks:type==='refund'?r.refunds:type==='orders'?r.orders:r.completed,metrics=[['Doanh thu hàng hoàn thành',money(r.revenue),'revenue'],['Đơn được tạo',r.orders.length,'orders'],['Giảm giá hàng hoàn thành',money(r.discount),'discount'],['Hoàn tiền xác nhận',money(r.refunded),'refund'],['Sản phẩm đã bán',r.units,'units'],['Tồn thực tế',r.actual,'stock'],['Lượng đang giữ',r.held,'stock'],['Tồn khả dụng',r.available,'stock']];let bars=s.stores.filter(st=>!q.store||st.id===q.store).map(st=>({name:st.name,value:r.completed.filter(o=>o.store===st.id).reduce((a,o)=>a+o.subtotal-o.discount,0)})),max=Math.max(...bars.map(b=>b.value),1);return `<div class="panel">${form('work-filter',hidden('view','dashboard')+`<div class="filter-row">${field('Từ ngày','start',q.start||'2026-11-01','date')}${field('Đến ngày','end',q.end||'2026-11-15','date')}${select('Cửa hàng','store',optsStores(),q.store)}${select('Loại báo cáo','type',[['revenue','Doanh thu'],['orders','Đơn tạo'],['discount','Giảm giá'],['refund','Hoàn tiền'],['units','Sản phẩm bán'],['stock','Tồn kho']],type)}${submit('Áp dụng','small')}</div>`) }<p class="tiny muted">Dữ liệu tại ${date(r.at)}. Doanh thu tính theo ngày hoàn thành, đã trừ giảm giá, không gồm phí giao. Hoàn tiền trình bày riêng theo ngày xác nhận. Tồn là ảnh chụp hiện tại.</p></div><div class="metric-grid">${metrics.map(([label,value,k])=>link(`<span>${label}</span><strong>${value}</strong><small>Xem chi tiết ↗</small>`,'work?'+new URLSearchParams({...q,view:'dashboard',type:k}),`metric ${k===type?'active':''}`)).join('')}</div><div class="panel"><h3>Doanh thu hàng hoàn thành theo cửa hàng</h3><div class="chart-label">Đơn vị: đồng (₫) · Trục ngang: doanh thu</div>${bars.map(b=>`<div class="chart-row"><span>${e(b.name)}</span><div class="bar" style="width:${Math.max(1,b.value/max*60)}%"></div><b>${money(b.value)}</b></div>`).join('')}<div class="axis">0 <span>${money(max)}</span></div></div><div class="panel"><h3>Chi tiết ${e({revenue:'doanh thu',orders:'đơn tạo',discount:'giảm giá',refund:'hoàn tiền',units:'sản phẩm bán',stock:'tồn kho'}[type])}</h3>${type==='stock'?table(['Cửa hàng','SKU','Thực tế','Giữ','Khả dụng','Trạng thái'],dataset.map(st=>[e(st.store),e(shop.variant(st.variant).sku),st.actual,shop.held(st.variant,st.store),shop.available(st.variant,st.store),badge(st.locked?'Khóa bán':'Bình thường')])):table(['Đơn','Cửa hàng','Thời điểm tính','Giá trị đối chiếu'],dataset.map(o=>[link(o.id,'order?id='+o.id),e(storeName(o.store)),date(type==='orders'?o.created:type==='refund'?o.refund.confirmed:o.completed),type==='refund'?money(o.refund.amount):type==='discount'?money(o.discount):type==='units'?o.items.reduce((a,l)=>a+l.qty,0):money(o.subtotal-o.discount)]))}<p class="tiny muted">Bảng chi tiết dùng cùng bộ lọc với các chỉ số phía trên.</p></div>`}
 function roleLogin(account){
  const next=account.role==='admin'?'work?view=payments':'work';
  const url='#login?'+new URLSearchParams({identity:account.identity,next});
  return '<a class="btn small ghost" href="'+e(url)+'" target="_blank" rel="noopener">Mở tab riêng</a>';
 }
 function guide(){const invite=s.codes.find(code=>code.purpose==='activate'&&code.user==='s4'&&!code.used&&code.expires>s.clock);return title('Hướng dẫn dùng thử')+notice('Khách bấm Tôi đã thanh toán. Quản trị viên mở mục Duyệt thanh toán để xác nhận. Thanh toán và giao hàng đều là mô phỏng.')+`<div class="two"><div class="panel"><h2>Đăng nhập đúng tài khoản</h2><p>Mật khẩu của bộ dữ liệu demo: <b>${e(s.demoAccess?.password||'Dùng mật khẩu đã có của dữ liệu này')}</b>. Vai trò và cửa hàng lấy từ tài khoản.</p>${table(['Vai trò','Tài khoản',''],s.users.filter(u=>['u1','s1','s2','s3','a1'].includes(u.id)).map(x=>[roleName[x.role]+(x.store?' · '+e(storeName(x.store)):''),e(x.identity),x.role==='customer'?link('Mở đăng nhập','login?identity='+x.identity,'btn small ghost'):roleLogin(x)]))}${invite?link('Kích hoạt nhân viên được mời','activate?'+new URLSearchParams({identity:s.users.find(user=>user.id===invite.user).identity,code:invite.id}),'btn small ghost'):''}</div><div class="panel"><h2>Kịch bản có sẵn</h2><a class="btn small ghost" href="#payment?id=AS26014&amp;lab=1">Mô phỏng đối tác và timeout</a><p class="tiny">Khách u1 có các đơn trừ đơn 16 thuộc khách khác để kiểm tra riêng tư.</p>${table(['Đơn','Tình huống'],[['01 / 02','Nhận tại quầy: chưa trả / đã trả'],['03 / 04 / 05 / 06','Tiếp nhận / chuẩn bị / chờ bàn giao'],['07','COD đang giao'],['08','Hoàn thành, đã đánh giá'],['09 / 14','Chưa trả trực tuyến / chưa rõ kết quả'],['10','Chờ duyệt hủy'],['11','POS chưa rõ, chủ phiên: Thu ngân Hà Đông'],['12 / 13','Tự hủy quá hạn / đã hoàn tiền'],['15','Đúng mã nhưng cửa hàng Cầu Giấy'],['17','Thiếu hàng thực tế, khóa bán'],['18 / 19','POS đã trả, chưa giao / Hoàn thành chưa đánh giá'],['20 / 21','Chờ hoàn tiền / Kiện hoàn cần kiểm nhận'],['22 / 23','Đã từ chối hủy / Đã tạo vận đơn, chưa bàn giao']])}</div></div><div class="panel"><h2>Điều khiển môi trường demo</h2><p>Đồng hồ dữ liệu: ${date(s.clock)} · Phiên bản dữ liệu ${s.rev}.</p><div class="actions">${button('Khôi phục dữ liệu mẫu','demo-reset',{},'small danger')}${button('Tiến đồng hồ 49 giờ','demo-advance',{},'small ghost')}${button('Bật / tắt lỗi lưu giỏ','demo-fault',{key:'merge'},'small ghost')}${button('Bật / tắt lỗi lưu đơn','demo-fault',{key:'checkout'},'small ghost')}${button('Bật / tắt lỗi đối tác vận đơn','demo-fault',{key:'label'},'small ghost')}</div><p class="tiny muted">Lỗi đang bật: ${Object.entries(s.faults).filter(([k,v])=>v).map(([k])=>k).join(', ')||'Không có'}. Khôi phục chỉ xóa dữ liệu demo của ứng dụng này.</p></div>`}
 function stores(){return content('Hệ thống cửa hàng','GẶP NHAU TẠI SÂN',`<div class="two">${s.stores.filter(st=>st.active&&st.pickup).map(st=>`<article class="panel"><p class="eyebrow">${st.id} / PICKUP POINT</p><h2>${e(st.name)}</h2><p>${e(st.address)}</p><p>Nhận hàng đặt trước: 09:00–21:00</p><p class="tiny muted">Chỉ xuất hiện ở bước nhận tại cửa hàng khi đủ toàn bộ đơn.</p>${link('Khám phá sản phẩm','catalog','btn small')}</article>`).join('')}</div>`)}
 function modal(){if(!ui.modal)return '';let {name,id,line}=ui.modal,body='',h='',wide=false,o=s.orders.find(o=>o.id===id),common=o?hidden('id',o.id)+hidden('version',o.version):hidden('id',id||'');const reason=(label='Lý do')=>area(label,'reason','','required');let action=name;
 if(name==='address'){let a=s.addresses.find(a=>a.id===id)||{};h=id?'Sửa địa chỉ':'Thêm địa chỉ';action='address-save';body=hidden('id',id||'')+field('Người nhận','recipient',a.recipient||u.name,'text','required')+field('Địa chỉ chi tiết','address',a.address,'text','required')+select('Tỉnh / thành','region',['Hà Nội','Ngoài Hà Nội'],a.region||'Hà Nội')+check('Đặt làm địa chỉ mặc định','isDefault',a.isDefault)}
 if(name==='address-delete'){let a=s.addresses.find(a=>a.id===id);h='Xóa địa chỉ';body=common+`<p>${e(a?.address)}</p>`+(a?.isDefault?select('Địa chỉ mặc định thay thế','replacement',[['','Chọn địa chỉ'],...s.addresses.filter(x=>x.user===u.id&&x.id!==id).map(x=>[x.id,x.address])]):'')}
 if(['cancel-request','order-issue','resolve-issue','exception-cancel','cancel-decision'].includes(name)){h={'cancel-request':'Yêu cầu hủy đơn','order-issue':'Báo vấn đề hàng hóa','resolve-issue':'Xác nhận xử lý vấn đề','exception-cancel':'Hủy ngoại lệ trước bàn giao','cancel-decision':'Duyệt yêu cầu hủy'}[name];body=common+(name==='cancel-decision'?`<p>Khách yêu cầu: ${e(o.cancelRequest.reason)}</p>`+select('Quyết định','decision',[['approve','Chấp thuận hủy'],['reject','Từ chối hủy']]):'')+reason(name==='resolve-issue'?'Cách đã xử lý':'Lý do')+(name==='exception-cancel'?check('Đã trao đổi và khách đồng ý hủy ngoại lệ.','agreed',false,'on','required'):'')}
 if(name==='refund-result'){h='Đối soát khoản hoàn (mô phỏng)';body=common+`<p>${money(o.refund.amount)} · ${e(o.refund.id)}</p>`+select('Kết quả đã xác minh','result',[['unknown','Chưa rõ / tiếp tục đối soát'],['success','Thành công'],['failed','Thất bại']])+field('Tham chiếu hoàn tiền','reference')}
 if(name==='shipping-event'){h='Ghi sự kiện đối tác đã xác minh';body=common+field('Mã sự kiện duy nhất','eventId','','text','required')+field('Thời điểm sự kiện','at',new Date(s.clock+7*3600000).toISOString().slice(0,16),'datetime-local','required')+select('Trạng thái từ đối tác','status',['Đang giao','Giao thành công','Giao thất bại','Hàng hoàn'])+area('Mô tả sự kiện','reason')+(o.pay==='cod'?`<div class="two">${field('Đã thu từ khách (₫)','collected',o.label.collected,'number','min="0" required')}${field('Đã chuyển về cửa hàng (₫)','remitted',o.label.remitted,'number','min="0" required')}</div>`:'')+check('Đã xác minh nguồn, mã đơn và vận đơn của đối tác.','verified',false,'on','required')}
 if(name==='return-stock'){h='Kiểm nhận hàng hoàn';body=common+field('Mã kiểm nhận duy nhất','eventId','','text','required')+o.items.map(l=>field('SL đạt yêu cầu nhập lại · '+l.sku,'qty_'+l.variant,0,'number',`min="0" max="${l.qty}" step="1" required`)).join('')+check('Hàng đã về thực tế và đã kiểm tra chất lượng.','verified',false,'on','required')+notice('Chỉ tăng tồn số lượng đạt yêu cầu. Sự kiện giao thất bại không tự hoàn tồn.')}
 if(name==='cod-remit'){h='Đối soát COD chuyển về';body=common+`<p>Đã thu từ khách: ${money(o.label.collected)}. Đã chuyển về: ${money(o.label.remitted)}.</p>`+field('Tổng lũy kế đối tác chuyển về (₫)','amount',o.label.remitted,'number',`min="${o.label.remitted}" max="${o.label.collected}" required`)}
 if(name==='pos-close'){h='Kết thúc phiên chưa thu';body=common+check('Tôi xác nhận chưa nhận tiền và không còn giao dịch chưa rõ kết quả.','notReceived',false,'on','required')}
 if(name==='review'){
  h='Đánh giá sản phẩm';
  const item=shop.order(id,'customer').items.find(item=>item.id===line);
  body=common+hidden('line',line)+`<p><b>${e(item?.name)}</b></p><fieldset class="choice-group"><legend>Chọn số sao</legend><div class="star-picker">${[1,2,3,4,5].map(value=>`<label class="choice-card"><input name="stars" type="radio" value="${value}" required><span>${value} sao</span></label>`).join('')}</div></fieldset>`+area('Nhận xét','text','','required')
 }
 if(name==='review-hide'||name==='review-reply'){let r=s.reviews.find(r=>r.id===id);h=name==='review-hide'?'Ẩn đánh giá':'Phản hồi đánh giá';action='review-moderate';body=common+hidden('mode',name==='review-hide'?'hide':'reply')+`<p>Nhận xét gốc: ${e(r.text)}</p>`+area(name==='review-hide'?'Lý do ẩn (bắt buộc)':'Phản hồi cửa hàng','text',name==='review-reply'?r.reply:'','required')}
 if(name==='product'){let p=s.products.find(p=>p.id===id)||{active:true},vs=s.variants.filter(v=>v.product===id);h=id?'Sửa sản phẩm và biến thể':'Thêm sản phẩm';wide=true;action='product-save';body=common+`<div class="two">${field('Tên sản phẩm','name',p.name,'text','required')}${field('Thương hiệu','brand',p.brand,'text','required')}${field('Môn thể thao','sport',p.sport,'text','required')}${select('Danh mục','category',s.categories.filter(c=>c.active).map(c=>[c.id,c.name]),p.category)}</div>`+area('Mô tả','description',p.description)+area('Bộ sưu tập ảnh (mỗi dòng một nhãn ảnh demo)','images',p.images?.join('\n')||'Ảnh sản phẩm\nChi tiết sản phẩm')+hidden('variants','')+`<h3>Biến thể SKU</h3><div id="variant-rows">${(vs.length?vs:[{}]).map(v=>variantRow(v)).join('')}</div>`+button('＋ Thêm biến thể','variant-add',{},'small ghost')+check('Cho phép bán sản phẩm','active',p.active)+notice('Mỗi biến thể có SKU riêng, kích cỡ, màu và giá. Sản phẩm mới có tồn 0; nhập kho tại màn hình Tồn kho.')}
 if(name==='product-stop'){h='Ngừng bán hoặc xóa sản phẩm';body=common+select('Thao tác','operation',[['stop','Ngừng bán, giữ dữ liệu tham chiếu'],['remove','Xóa nếu chưa có tham chiếu và tồn kho']])+notice('Sản phẩm đã xuất hiện trong đơn không được xóa cứng. Giá và tên trên đơn cũ được giữ.')}
 if(name==='stock'||name==='stock-unlock'){let st=s.stocks.find(st=>st.id===id),v=shop.variant(st.variant);h=name==='stock'?'Điều chỉnh tồn kho':'Mở khóa bán biến thể';body=hidden('id',st.id)+hidden('variant',st.variant)+hidden('store',st.store)+hidden('version',st.version)+`<p><b>${e(v.sku)}</b> · ${e(storeName(st.store))}</p><p>Thực tế ${st.actual} · Giữ ${shop.held(v.id,st.store)} · Khả dụng ${shop.available(v.id,st.store)}</p>`+(name==='stock'?select('Nghiệp vụ','mode',[['in','Nhập hàng'],['out','Xuất điều chỉnh'],['count','Kiểm kê số thực tế']])+field('Số lượng','qty',0,'number','min="0" step="1" required'):check('Đã đủ tồn bù và đã xác nhận tiếp tục bán.','confirmed',false,'on','required'))+reason()}
 if(name==='category'){let c=s.categories.find(c=>c.id===id)||{active:true};h=id?'Sửa danh mục':'Thêm danh mục';action='category-save';body=common+field('Tên danh mục','name',c.name,'text','required')+select('Danh mục cha','parent',[['','Cấp gốc'],...s.categories.filter(c=>c.id!==id).map(c=>[c.id,c.name])],c.parent)+area('Mô tả','description',c.description)+check('Hoạt động','active',c.active)}
 if(name==='category-delete'){h='Xóa danh mục rỗng';body=common+notice('Chỉ xóa khi không còn danh mục con hoặc sản phẩm tham chiếu.')+check('Xác nhận xóa danh mục này.','confirmed',false,'on','required')}
 if(name==='promo'){let p=s.promos.find(p=>p.id===id)||{active:true,scope:'all',kind:'percent',value:10,min:0,limit:100,targets:[]};h=id?'Sửa khuyến mãi và xem lịch sử':'Thêm khuyến mãi';wide=true;action='promo-save';let iso=n=>n?new Date(n+7*3600000).toISOString().slice(0,16):'';body=common+`<div class="two">${field('Mã ưu đãi','code',p.code,'text','required')}${field('Tên chương trình','name',p.name,'text','required')}${select('Loại giảm','kind',[['percent','Phần trăm'],['amount','Số tiền']],p.kind)}${field('Giá trị giảm','value',p.value,'number','min="0" required')}${field('Mức giảm tối đa (₫, bỏ trống = không giới hạn)','max',p.max,'number','min="0"')}${field('Đơn tối thiểu (₫)','min',p.min,'number','min="0" required')}${field('Bắt đầu','start',iso(p.start),'datetime-local','required')}${field('Kết thúc','end',iso(p.end),'datetime-local','required')}${field('Giới hạn lượt dùng','limit',p.limit,'number',`min="${p.used||0}" step="1" required`)}${select('Phạm vi áp dụng','scope',[['all','Toàn bộ'],['product','Sản phẩm'],['category','Danh mục']],p.scope)}</div><label class="field"><span>Đối tượng áp dụng (giữ Ctrl để chọn nhiều)</span><select name="targets" multiple size="4">${s.products.map(x=>`<option value="${x.id}" ${p.targets.includes(x.id)?'selected':''}>Sản phẩm · ${e(x.name)}</option>`).join('')}${s.categories.map(x=>`<option value="${x.id}" ${p.targets.includes(x.id)?'selected':''}>Danh mục · ${e(x.name)}</option>`).join('')}</select></label>`+check('Bật chương trình','active',p.active)+(p.history?.length?`<details><summary>Lịch sử sửa (${p.history.length})</summary>${p.history.map(h=>`<p class="tiny">${date(h.at)} · ${e(h.actor)} · phiên bản cũ được lưu.</p>`).join('')}</details>`:'')}
 if(name==='staff'||name==='rights'){let x=s.users.find(x=>x.id===id)||{store:'HD',rights:[]};h=name==='staff'?'Tạo tài khoản nhân viên':'Sửa phân công và quyền';action=name==='staff'?'staff-create':'user-rights';body=common+(name==='staff'?field('Họ tên','name','','text','required')+field('Email / số điện thoại đăng nhập','identity','','text','required')+`<p>Vai trò: <b>Nhân viên cửa hàng</b> · Trạng thái khởi tạo: Chờ kích hoạt</p>`:`<p>${e(x.name)} · ${e(x.identity)}</p>`)+select('Cửa hàng phân công','store',optsStores(false),x.store)+`<p class="section-label">Quyền thuộc vai trò nhân viên</p><div class="rights-grid">${RIGHTS.map(r=>check(rightName[r],'rights',x.rights.includes(r),r)).join('')}</div>`+notice(name==='staff'?'Tạo liên kết kích hoạt một lần; nhân viên tự đặt mật khẩu.':'Lưu quyền sẽ thu hồi các phiên đang hoạt động của nhân viên.')}
 if(name==='user-state'){let x=s.users.find(x=>x.id===id);h=x.state==='blocked'?'Mở khóa tài khoản':'Khóa tài khoản';body=common+`<p>${e(x.name)} · ${e(x.identity)}</p>`+reason()+notice('Thay đổi trạng thái thu hồi phiên hiện tại. Không tự khóa quản trị viên đang đăng nhập hoặc quản trị viên hoạt động cuối.')}
 if(name==='activation'){let x=s.users.find(x=>x.id===id),code=s.codes.findLast(c=>c.user===id&&c.purpose==='activate'&&!c.used);h='Liên kết kích hoạt nhân viên';body=`<p>${e(x.identity)}</p>${code?`<div class="code-block">${e(code.id)}</div><p>Hết hạn: ${date(code.expires)} · ${badge(code.expires>s.clock?'Còn hiệu lực':'Hết hạn')}</p>${link('Mở liên kết kích hoạt','activate?identity='+x.identity+'&code='+code.id,'btn small ghost')}`:'Chưa có mã hiệu lực.'}${button('Cấp lại liên kết, vô hiệu mã cũ','activation-reissue',{id},'small')}`;action='noop'}
 return `<div class="modal-cover" role="presentation"><section class="modal ${wide?'wide':''}" role="dialog" aria-modal="true" aria-labelledby="modal-heading"><div class="row"><h2 id="modal-heading">${h}</h2>${button('×','modal-close',{},'close')}</div>${form(action,body+(action==='noop'?'':`<div class="actions">${submit('Lưu xác nhận')}${button('Đóng','modal-close',{},'ghost')}</div>`))}</section></div>`;
 }
 const render=()=>({home,catalog,product,cart,login:auth,register:auth,reset:auth,activate:auth,profile,checkout,orders,order,reviews,payment,gateway,work,guide,stores}[path]||home)();
 return {
  render,modal,checkoutSummary,
  header(){
   const tabs=s.categories.filter(c=>c.active&&!c.parent);
   const navItem=(label,route,active=false)=>link(label,route,active?'nav-current':'');
   return `<header class="header">
    ${link('<b>AERO<span>SPORT</span></b>','home','logo')}
    ${form('search',`<div class="search"><input name="q" aria-label="Tìm kiếm sản phẩm" placeholder="Tìm vợt, giày hoặc thương hiệu" value="${e(q.q||'')}"><button aria-label="Tìm kiếm">Tìm</button></div>`)}
    <div class="header-links">
     ${u?link(u.role==='customer'?'Tài khoản':u.role==='admin'?'Quản trị':storeName(u.store).replace(/^AEROSPORT /,''),u.role==='customer'?'profile':'work'):link('Đăng nhập','login')}
     ${link('Giỏ hàng ('+shop.cart().length+')','cart','cart-link')}
     ${u?button('Đăng xuất','logout',{},'small ghost'):''}
    </div>
   </header>
   <nav class="nav" aria-label="Điều hướng cửa hàng"><div>
    ${navItem('Tất cả sản phẩm','catalog',path==='catalog'&&!q.category)}
    ${tabs.map(c=>navItem(e(c.name),'catalog?category='+c.id,path==='catalog'&&q.category===c.id)).join('')}
    ${navItem('Cửa hàng','stores',path==='stores')}
    ${u?.role==='customer'?navItem('Đơn hàng','orders',path==='orders'||path==='order'):''}
    ${u?.role==='customer'?navItem('Đánh giá','reviews',path==='reviews'):''}
   </div></nav>`;
  },
  footer(){
   return `<footer class="footer">
    <div><b>AEROSPORT</b><p>Giao tại Hà Nội · Nhận tại Hà Đông hoặc Cầu Giấy</p></div>
    <div class="footer-links">${link('Hướng dẫn dùng thử','guide')}<a href="https://fbshop.vn/danh-muc/" rel="noopener noreferrer" target="_blank">Nguồn ảnh FBshop</a></div>
    <p>Giá, tồn kho và giao dịch trong website là dữ liệu demo.</p>
   </footer>`;
  }
 };
}
export function variantRow(v={}){return `<div class="variant-row" data-variant-id="${e(v.id||'')}">${field('SKU','sku',v.sku,'text','required')}${field('Kích cỡ','size',v.size,'text','required')}${field('Màu','color',v.color,'text','required')}${field('Giá (₫)','price',v.price??0,'number','min="0" required')}${check('Bán','variantActive',v.active!==false)}${button('×','variant-remove',{},'small ghost')}</div>`}
