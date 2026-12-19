import {fbshopProducts} from './fbshop-data.mjs';

export const CLOCK=Date.parse('2026-11-15T10:00:00+07:00');
export const RIGHTS=['orders','shipping','pickup','pos','stock'];
export const ST={PENDING:'Chờ xử lý',ACCEPTED:'Đã xác nhận',PREPARING:'Đang chuẩn bị',DISPATCH:'Chờ bàn giao',READY:'Sẵn sàng nhận',SHIPPING:'Đang giao',DONE:'Hoàn thành',CANCELLED:'Đã hủy'};
export const money=n=>Number(n||0).toLocaleString('vi-VN')+' ₫';
export const date=n=>n?new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',dateStyle:'short',timeStyle:'short'}).format(new Date(n)):'—';
export async function hash(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('aerosport-demo-only:'+s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
const catalogKinds={
 c1:['racket',890000,170000,['4U','3U']],
 c2:['shoe',790000,120000,['39','40','41','42']],
 c3:['shirt',240000,30000,['M','L','XL']],
 c4:['bag',420000,65000,['Tiêu chuẩn']],
 c5:['grip',35000,5000,['Tiêu chuẩn']]
};
export function enrichCatalog(s){
 if(s.catalogVersion>=1)return s;
 for(const product of s.products){
  const photo=fbshopProducts.find(p=>p.category===product.category);
  if(photo&&/^p[1-6]$/.test(product.id))Object.assign(product,{image:photo.image,imageSource:photo.source,illustrativePhoto:true});
 }
 fbshopProducts.forEach((photo,index)=>{
  const [kind,base,step,sizes]=catalogKinds[photo.category];
  const id='fb-'+photo.id;
  s.products.push({
   id,name:photo.name,brand:photo.brand,sport:'Cầu lông',category:photo.category,kind,
   active:true,images:[],image:photo.image,imageSource:photo.source,
   description:'Sản phẩm mẫu dùng thử giỏ hàng, thanh toán và giao nhận.'
  });
  sizes.forEach((size,i)=>{
   const variant='v'+id+'-'+i;
   s.variants.push({id:variant,product:id,sku:'DEMO-'+photo.id+'-'+(i+1),size,color:'Theo ảnh',price:base+step*(index%11),active:true});
   for(const [j,store] of s.stores.entries()){
    s.stocks.push({id:store.id+'-'+variant,store:store.id,variant,actual:4+(index+i+j)%8,locked:false,version:1});
   }
  });
 });
 s.catalogVersion=1;
 return s;
}
export async function createSeed(){
 // Stable fixture keys connect orders and staff assignments. Login names and credentials are generated per dataset.
 const demoAccess={password:'Demo1-'+crypto.randomUUID().slice(0,8)};
 const password=await hash(demoAccess.password);
 // These zero-filled contact fields are placeholders for the checkout simulation.
 const demoPhone=index=>String(index).padStart(10,'0');
 const users=[
 {id:'u1',name:'Khách demo 01',phone:demoPhone(1),role:'customer'},
 {id:'u2',name:'Khách demo 02',phone:demoPhone(2),role:'customer'},
 {id:'s1',name:'Nhân viên Hà Đông',role:'staff',store:'HD',rights:[...RIGHTS]},
 {id:'s2',name:'Thu ngân Hà Đông',role:'staff',store:'HD',rights:['pickup','pos','orders']},
 {id:'s3',name:'Nhân viên Cầu Giấy',role:'staff',store:'CG',rights:[...RIGHTS]},
 {id:'a1',name:'Quản trị viên',role:'admin'},
 {id:'s4',name:'Nhân viên mới',role:'staff',store:'HD',rights:['orders','pickup'],state:'pending'},
 {id:'u3',name:'Tài khoản bị khóa',role:'customer',state:'blocked'},
 {id:'u4',name:'Tài khoản tạm khóa',role:'customer',failed:5,blockedUntil:CLOCK+15*60000},
 ].map(user=>{
  const identity=user.role+'-'+crypto.randomUUID().slice(0,12)+'@example.test';
  return {identity,email:identity,password,state:'active',version:1,failed:0,blockedUntil:0,...user};
 });
 const stores=[{id:'HD',name:'AEROSPORT Hà Đông',address:'Khu vực Hà Đông, Hà Nội',pickup:true,active:true},{id:'CG',name:'AEROSPORT Cầu Giấy',address:'Khu vực Cầu Giấy, Hà Nội',pickup:true,active:true},{id:'ON',name:'Kho bán hàng trực tuyến',address:'Kho trung tâm Hà Nội',pickup:false,active:true}];
 const categories=[{id:'c1',name:'Vợt cầu lông',parent:'',description:'Vợt dành cho luyện tập và thi đấu',active:true},{id:'c2',name:'Giày thể thao',parent:'',description:'Giày chuyên dụng trên sân',active:true},{id:'c3',name:'Quần áo',parent:'',description:'Trang phục vận động',active:true},{id:'c4',name:'Balo & phụ kiện',parent:'',description:'Đồng hành trong mỗi buổi tập',active:true},{id:'c5',name:'Phụ kiện cầu lông',parent:'c4',description:'Cuốn cán và phụ kiện',active:true},{id:'c6',name:'Bộ sưu tập cũ',parent:'',description:'Danh mục đã ngừng sử dụng',active:false}];
 const products=[
 {id:'p1',name:'Vợt cầu lông Aero Strike 900',brand:'AEROSPORT',sport:'Cầu lông',category:'c1',kind:'racket',color:'#df493b',description:'Khung carbon cân bằng, thiết kế cho lối chơi linh hoạt và những cú đánh chính xác.',active:true,images:['Toàn bộ sản phẩm','Chi tiết khung','Cán và tay cầm']},
 {id:'p2',name:'Giày Court Pro 65',brand:'COURT LAB',sport:'Cầu lông',category:'c2',kind:'shoe',color:'#d0db70',description:'Đệm đàn hồi, bám sân tốt. Cổ giày ôm chân để bạn tự tin đổi hướng.',active:true,images:['Góc nghiêng','Đế bám sân','Chi tiết vật liệu']},
 {id:'p3',name:'Áo Club Performance',brand:'COURT LAB',sport:'Cầu lông',category:'c3',kind:'shirt',color:'#d1b06e',description:'Chất liệu thoáng, đường may nhẹ, phù hợp tập luyện và thi đấu.',active:true,images:['Mặt trước','Mặt sau','Chi tiết vải']},
 {id:'p4',name:'Balo Everyday 28L',brand:'AEROSPORT',sport:'Đa môn',category:'c4',kind:'bag',color:'#526b4d',description:'Ngăn đựng trang bị riêng và không gian rộng cho một ngày trên sân.',active:true,images:['Mặt trước','Các ngăn','Quai đeo']},
 {id:'p5',name:'Cuốn cán Aero Grip',brand:'AEROSPORT',sport:'Cầu lông',category:'c5',kind:'grip',color:'#d9bd63',description:'Cảm giác cầm chắc, dễ thay thế.',active:true,images:['Bộ sản phẩm','Bề mặt cuốn cán']},
 {id:'p6',name:'Vợt cầu lông Aero Speed 700',brand:'AEROSPORT',sport:'Cầu lông',category:'c1',kind:'racket',color:'#427b9c',description:'Thân vợt nhẹ giúp xử lý nhanh trong những pha cầu liên tục.',active:true,images:['Toàn bộ sản phẩm','Chi tiết khung','Cán vợt']},
 ];
 const variants=[['v1','p1','AS900-4U-R','4U','Đỏ',2350000],['v2','p1','AS900-3U-B','3U','Đen',2450000],['v3','p2','CP65-40-W','40','Trắng',1590000],['v4','p2','CP65-41-W','41','Trắng',1590000],['v5','p2','CP65-42-Y','42','Vàng',1690000],['v6','p3','CLUB-M-B','M','Đen',390000],['v7','p3','CLUB-L-G','L','Xanh',420000],['v8','p4','EV28-G','28L','Rêu',690000],['v9','p4','EV28-B','28L','Đen',790000],['v10','p5','GRIP-Y','Tiêu chuẩn','Vàng',90000],['v11','p6','AS700-4U','4U','Xanh',1890000]].map(([id,product,sku,size,color,price])=>({id,product,sku,size,color,price,active:true}));
 const stocks=stores.flatMap((s,si)=>variants.map((v,i)=>({id:s.id+'-'+v.id,store:s.id,variant:v.id,actual:v.id==='v10'?0:8+(i*3+si)%12,locked:false,version:1})));
 const addresses=[{id:'ad1',user:'u1',recipient:users[0].name,address:'Hà Đông, Hà Nội',region:'Hà Nội',isDefault:true},{id:'ad2',user:'u1',recipient:users[0].name,address:'Cầu Giấy, Hà Nội',region:'Hà Nội',isDefault:false}];
 const promos=[{id:'km1',code:'CHAMSAN10',name:'Chạm sân cùng AEROSPORT',kind:'percent',value:10,max:300000,min:500000,start:CLOCK-7*86400000,end:CLOCK+7*86400000,limit:100,used:0,scope:'all',targets:[],active:true,version:1,history:[]},{id:'km2',code:'HETLUOT',name:'Ưu đãi đã hết lượt',kind:'amount',value:50000,max:null,min:0,start:CLOCK-86400000,end:CLOCK+86400000,limit:1,used:1,scope:'all',targets:[],active:true,version:1,history:[]},{id:'km3',code:'HETHAN',name:'Ưu đãi cũ',kind:'percent',value:5,max:100000,min:0,start:CLOCK-7*86400000,end:CLOCK-86400000,limit:20,used:0,scope:'all',targets:[],active:true,version:1,history:[]}];
 const orders=[];
 function order(n,mode,pay,state,vid,qty=1,opts={}){
  const v=variants.find(v=>v.id===vid),p=products.find(p=>p.id===v.product),id='AS260'+String(n).padStart(2,'0'),created=state===ST.DONE?CLOCK-2*86400000:state===ST.CANCELLED?CLOCK-3*86400000:pay==='online'&&state===ST.PENDING&&!opts.paid?CLOCK-5*60000:CLOCK-2*3600000;
  const o={id,user:'u1',store:'HD',mode,pay,state,paid:false,version:1,created,deadline:mode==='pickup'?created+48*3600000:null,paymentDeadline:pay==='online'?created+15*60000:null,recipient:users[0].name,phone:users[0].phone,address:mode==='delivery'?'Hà Đông, Hà Nội':'',items:[{id:id+'-1',variant:vid,qty,name:p.name,size:v.size,color:v.color,sku:v.sku,price:v.price,discount:0}],subtotal:v.price*qty,discount:0,fee:mode==='delivery'?30000:0,promo:null,promoReturned:false,cancelRequest:null,refund:null,issue:null,pickupCode:mode==='pickup'?'NHAN-'+id:null,pickupUsed:false,label:null,events:[{at:created,actor:'Hệ thống',text:'Tạo đơn và giữ đủ hàng tại cửa hàng xử lý'}],...opts};o.total=o.subtotal-o.discount+o.fee;if(state===ST.DONE)o.completed=CLOCK-86400000;if(state===ST.CANCELLED)o.cancelled=CLOCK-3600000;if(![ST.PENDING,ST.CANCELLED].includes(state))o.events.push({at:created+600000,actor:'Nhân viên cửa hàng',text:state});orders.push(o);return o;
 }
 order(1,'pickup','counter',ST.READY,'v1');order(2,'pickup','online',ST.READY,'v3',1,{paid:true});order(3,'delivery','cod',ST.PENDING,'v2');order(4,'delivery','online',ST.ACCEPTED,'v1',1,{paid:true});order(5,'delivery','cod',ST.PREPARING,'v4',2);order(6,'delivery','cod',ST.DISPATCH,'v3');order(7,'delivery','cod',ST.SHIPPING,'v5',1,{label:{id:'VD-AS26007',provider:'Đối tác vận chuyển demo',cod:1720000,status:'Đang giao',events:[{id:'evt-7-1',at:CLOCK-3600000,status:'Đang giao',source:'carrier',text:'Đã tiếp nhận kiện'}],collected:0,remitted:0}});
 order(8,'pickup','online',ST.DONE,'v2',1,{paid:true,pickupUsed:true});order(9,'delivery','online',ST.PENDING,'v6');order(10,'delivery','online',ST.PENDING,'v3',1,{paid:true,cancelRequest:{id:'YCH-10',status:'pending',reason:'Khách thay đổi kế hoạch nhận hàng',at:CLOCK-1800000}});order(11,'pickup','counter',ST.READY,'v8');order(12,'pickup','counter',ST.CANCELLED,'v1',1,{deadline:CLOCK-86400000,cancelSource:'SYSTEM',cancelReason:'Quá hạn nhận 48 giờ',pickupInvalid:true});order(13,'delivery','online',ST.CANCELLED,'v1',1,{paid:true,cancelSource:'CUSTOMER',cancelReason:'Khách đã yêu cầu hủy trước tiếp nhận',refund:{id:'HOAN-13',state:'success',amount:2380000,confirmed:CLOCK-3600000,reference:'RF-DEMO-13'}});order(14,'delivery','online',ST.PENDING,'v9');order(15,'pickup','counter',ST.READY,'v3',1,{store:'CG'});order(16,'delivery','cod',ST.DONE,'v11',1,{store:'CG',user:'u2',paid:true});order(17,'pickup','counter',ST.PREPARING,'v7',1,{issue:{text:'Kiểm kê phát hiện thiếu một áo đang giữ',resolved:false,at:CLOCK-3600000}});
 order(18,'pickup','counter',ST.READY,'v1',1,{paid:true});
 order(19,'pickup','counter',ST.DONE,'v8',1,{paid:true,pickupUsed:true});
 order(20,'delivery','online',ST.CANCELLED,'v9',1,{paid:true,cancelSource:'CUSTOMER',cancelReason:'Khách yêu cầu hủy trước tiếp nhận',refund:{id:'HOAN-20',state:'pending',amount:820000,requested:CLOCK-3600000,reference:null},pickupInvalid:true});
 order(21,'delivery','cod',ST.SHIPPING,'v6',1,{label:{id:'VD-AS26021',provider:'Đối tác vận chuyển demo',cod:420000,status:'Hàng hoàn',events:[{id:'evt-21-1',at:CLOCK-3600000,status:'Hàng hoàn',source:'carrier',text:'Khách không nhận, kiện đang hoàn về'}],collected:0,remitted:0}});
 order(22,'delivery','online',ST.PENDING,'v4',1,{paid:true,cancelRequest:{id:'YCH-22',status:'rejected',reason:'Muốn đổi thông tin nhận',decisionReason:'Khách thống nhất giữ đơn và cập nhật liên hệ qua hỗ trợ',at:CLOCK-1800000}});
 order(23,'delivery','cod',ST.DISPATCH,'v8',1,{label:{id:'VD-AS26023',request:'YCVĐ-AS26023',provider:'Đối tác vận chuyển demo',cod:720000,status:'Đã tạo',events:[],collected:0,remitted:0}});
 const holds=orders.filter(o=>![ST.DONE,ST.CANCELLED,ST.SHIPPING].includes(o.state)).flatMap(o=>o.items.map(i=>({id:o.id+':'+i.variant,order:o.id,store:o.store,variant:i.variant,qty:i.qty,active:true})));
 stocks.find(s=>s.id==='HD-v7').actual=0;stocks.find(s=>s.id==='HD-v7').locked=true;
 stocks.find(s=>s.id==='CG-v7').actual=0;stocks.find(s=>s.id==='ON-v7').actual=0;
 const transactions=orders.filter(o=>o.paid).map(o=>({id:'GD-'+o.id,order:o.id,type:'charge',attempt:'LAN-'+o.id,amount:o.total,currency:'VND',state:'success',channel:o.pay,reference:'REF-'+o.id,created:o.created,confirmed:o.created+60000}));
 transactions.push({id:'GD-AS26014',order:'AS26014',type:'charge',attempt:'LAN-AS26014',amount:orders.find(o=>o.id==='AS26014').total,currency:'VND',state:'unknown',channel:'online',reference:null,created:CLOCK-600000,partnerResult:'unknown'});
 transactions.push({id:'GD-AS26009',order:'AS26009',type:'charge',attempt:'LAN-AS26009',amount:orders.find(o=>o.id==='AS26009').total,currency:'VND',state:'failed',channel:'online',reference:null,created:CLOCK-180000,partnerResult:'failed'});
 const cash=transactions.find(t=>t.order==='AS26018');Object.assign(cash,{channel:'cash',tender:2500000,change:150000,owner:'s1',reference:'TM-DEMO-18'});
 const pos=[{id:'PHIEN-AS26011',order:'AS26011',owner:'s2',store:'HD',started:CLOCK-600000,state:'unknown',method:'qr',attempt:'POS-AS26011',reference:null},{id:'PHIEN-AS26001',order:'AS26001',owner:'s1',store:'HD',started:CLOCK-120000,state:'open',method:null,attempt:'POS-AS26001'}];
 transactions.push({id:'GD-POS-AS26011',order:'AS26011',type:'charge',attempt:'POS-AS26011',amount:orders.find(o=>o.id==='AS26011').total,currency:'VND',state:'unknown',channel:'qr',reference:null,created:CLOCK-600000,partnerResult:'unknown'});
 const reviews=[{id:'DG-8',order:'AS26008',line:'AS26008-1',user:'u1',product:'p1',stars:5,text:'Vợt cân bằng, nhận tại cửa hàng nhanh và được kiểm tra kỹ.',hidden:false,reply:'AEROSPORT cảm ơn bạn. Chúc bạn có nhiều trận đấu thật tốt!',history:[],created:CLOCK-86400000}];
 const codes=[{id:'KICHHOAT-'+crypto.randomUUID(),user:'s4',purpose:'activate',expires:CLOCK+86400000,used:false},{id:'KICHHOAT-'+crypto.randomUUID(),user:'s4',purpose:'activate',expires:CLOCK-86400000,used:false},{id:'DATLAI-'+crypto.randomUUID(),user:'u1',purpose:'reset',expires:CLOCK+15*60000,used:false}];
 const receipts={'THU-AS26018':{id:'THU-AS26018',order:'AS26018',amount:2350000,at:CLOCK-600000,owner:users.find(user=>user.id==='s1').name,reference:'TM-DEMO-18',change:150000},'GIAO-AS26008':{id:'GIAO-AS26008',order:'AS26008',at:CLOCK-86400000,owner:users.find(user=>user.id==='s1').name,amount:2450000}};
 return enrichCatalog({schema:2,rev:1,clock:CLOCK,demoAccess,users,stores,categories,products,variants,stocks,addresses,promos,orders,holds,transactions,pos,reviews,codes,carts:{u1:[{variant:'v1',qty:1,seenPrice:2350000,selected:true},{variant:'v3',qty:1,seenPrice:1490000,selected:false},{variant:'v10',qty:1,seenPrice:90000,selected:false}]},guest:{mergeId:'GOP-DEMO-01',items:[]},merged:[],requestKeys:{},movements:[],adminLogs:[{at:CLOCK-86400000,actor:'Quản trị viên',text:'Khởi tạo tài khoản Nhân viên mới, phân công Hà Đông'}],session:null,receipts,faults:{},notices:[]});
}
