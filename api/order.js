const PRODUCTS = [
  { id: 1, name: "Ko‘chat — ildizli buta", price: 45000, stock: 28 },
  { id: 2, name: "Olma daraxti ko‘chati", price: 85000, stock: 18 },
  { id: 3, name: "Daraxt ko‘chatlari — qator ekish uchun", price: 55000, stock: 40 },
  { id: 4, name: "Daraxt ko‘chati — ildiz qopli", price: 95000, stock: 16 },
  { id: 5, name: "Uzun bo‘yli daraxt ko‘chatlari", price: 125000, stock: 12 },
  { id: 6, name: "Issiqxona ko‘chatlari", price: 18000, stock: 75 },
  { id: 7, name: "Qulupnay ko‘chati", price: 12000, stock: 90 },
  { id: 8, name: "Yashil bargli nihollar", price: 15000, stock: 65 },
  { id: 9, name: "Issiqxona ko‘chatlari — qatorli", price: 17000, stock: 50 },
  { id: 10, name: "Bog‘ uchun mevali daraxtlar", price: 90000, stock: 20 },
  { id: 11, name: "Yalang‘och ildizli daraxt ko‘chatlari", price: 48000, stock: 35 },
  { id: 12, name: "Ildizli ko‘chatlar bog‘lami", price: 42000, stock: 30 },
  { id: 13, name: "Daraxt ko‘chati — qadoqlangan ildiz", price: 110000, stock: 14 },
  { id: 14, name: "Yashil bargli manzarali daraxt", price: 135000, stock: 10 },
  { id: 15, name: "Mevali ko‘chat — qizg‘ish mevali", price: 75000, stock: 9 },
  { id: 16, name: "Kassetadagi yosh nihollar", price: 10000, stock: 100 },
  { id: 17, name: "Mevali daraxt ko‘chatlari", price: 80000, stock: 24 },
  { id: 18, name: "Daraxt ko‘chatlari — bog‘lam", price: 60000, stock: 32 },
  { id: 19, name: "Manzarali ignabargli o‘simliklar to‘plami", price: 95000, stock: 15 },
  { id: 20, name: "Tuya (Thuja) manzarali butasi", price: 145000, stock: 22 },
  { id: 21, name: "Yashil bargli ko‘chatlar", price: 16000, stock: 80 },
  { id: 22, name: "Payvandlangan daraxt ko‘chatlari", price: 105000, stock: 18 },
  { id: 23, name: "Qulupnay ko‘chati — ildizli", price: 13000, stock: 95 }
];
const seenKeys = new Map();
const recentByIp = new Map();
const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function send(res,status,body){res.status(status).setHeader('Content-Type','application/json; charset=utf-8').setHeader('Cache-Control','no-store').end(JSON.stringify(body));}
module.exports = async (req,res) => {
  if(req.method !== 'POST'){res.setHeader('Allow','POST');return send(res,405,{error:'Faqat POST so‘rovi qabul qilinadi.'});}
  if(!String(req.headers['content-type']||'').includes('application/json')) return send(res,415,{error:'So‘rov JSON formatida bo‘lishi kerak.'});
  const token=process.env.BOT_TOKEN, chatId=process.env.CHAT_ID;
  if(!token||!chatId) return send(res,503,{error:'Buyurtma xizmati hali sozlanmagan. Iltimos, keyinroq urinib ko‘ring yoki telefon orqali bog‘laning.'});
  const ip=String(req.headers['x-forwarded-for']||'unknown').split(',')[0].trim();
  const now=Date.now(), last=recentByIp.get(ip)||0;
  if(now-last<2500) return send(res,429,{error:'Juda tez so‘rov yuborildi. Biroz kuting.'});
  recentByIp.set(ip,now);
  const body=req.body||{};
  const customer=body.customer||{}, items=body.items;
  const name=String(customer.name||'').trim(), phone=String(customer.phone||'').trim(), address=String(customer.address||'').trim(), note=String(customer.note||'').trim();
  if(name.length<3||name.length>100||phone.length<9||phone.length>25||!/^[+0-9() -]+$/.test(phone)||address.length<5||address.length>500||note.length>1000)
    return send(res,400,{error:'Ism, telefon yoki manzil ma’lumotlarini tekshiring.'});
  if(!Array.isArray(items)||items.length<1||items.length>30) return send(res,400,{error:'Buyurtma tarkibi noto‘g‘ri.'});
  const orderKey=String(body.orderKey||'');
  if(!/^[a-zA-Z0-9-]{12,80}$/.test(orderKey)) return send(res,400,{error:'Buyurtma identifikatori noto‘g‘ri.'});
  if(seenKeys.has(orderKey)) return send(res,200,{ok:true,orderId:seenKeys.get(orderKey),duplicate:true});
  let total=0, lines=[];
  for(const item of items){
    const p=PRODUCTS.find(x=>x.id===Number(item.id)), qty=Number(item.quantity);
    if(!p||!Number.isInteger(qty)||qty<1||qty>p.stock) return send(res,400,{error:'Mahsulot yoki uning miqdori mavjud emas.'});
    total+=p.price*qty;
    lines.push(`${lines.length+1}. ${escapeHtml(p.name)}\n   Miqdori: ${qty} dona\n   Narxi: ${(p.price*qty).toLocaleString('uz-UZ')} so‘m`);
  }
  if(total>100000000) return send(res,400,{error:'Buyurtma summasi ruxsat etilgan chegaradan oshdi.'});
  const orderId='NH-'+Date.now().toString(36).toUpperCase();
  const message=`🌱 <b>YANGI BUYURTMA — NIH OLZOR</b>\n\n🧾 Buyurtma: <code>${orderId}</code>\n👤 Mijoz: ${escapeHtml(name)}\n📞 Telefon: ${escapeHtml(phone)}\n📍 Manzil: ${escapeHtml(address)}\n\n🛒 <b>BUYURTMA MAHSULOTLARI:</b>\n${lines.join('\n')}\n\n💰 <b>JAMI: ${total.toLocaleString('uz-UZ')} so‘m</b>\n\n📝 Izoh: ${escapeHtml(note||'Izoh yo‘q')}`;
  try{
    const tg=await fetch(`https://api.telegram.org/bot${token}/sendMessage`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:chatId,text:message,parse_mode:'HTML',disable_web_page_preview:true})});
    const result=await tg.json();
    if(!tg.ok||!result.ok) return send(res,502,{error:'Telegramga yuborishda xatolik yuz berdi. Savatchangiz saqlandi, qayta urinib ko‘ring.'});
    seenKeys.set(orderKey,orderId);
    if(seenKeys.size>500) seenKeys.delete(seenKeys.keys().next().value);
    return send(res,200,{ok:true,orderId});
  }catch(err){
    return send(res,502,{error:'Server Telegram bilan bog‘lana olmadi. Savatchangiz saqlandi, keyinroq qayta urinib ko‘ring.'});
  }
};
