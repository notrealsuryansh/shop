"use strict";
const catalog = [
  {id:"rice",cat:"pantry",hi:"बासमती चावल",en:"Basmati rice",alias:"chawal chaawal rice",pack:["1 किलो","1 kg"],price:105,art:"grain"},
  {id:"milk",cat:"pantry",hi:"अमूल दूध",en:"Amul milk",alias:"दूध dudh doodh milk",pack:["500 मिली","500 ml"],price:35,art:"bottle"},
  {id:"salt",cat:"pantry",hi:"टाटा नमक",en:"Tata salt",alias:"namak salt",pack:["1 किलो","1 kg"],price:30,art:"packet"},
  {id:"tea",cat:"pantry",hi:"चाय पत्ती",en:"Tea leaves",alias:"chai chay chaipatti tea",pack:["250 ग्राम","250 g"],price:80,art:"tea"},
  {id:"biscuit",cat:"snacks",hi:"पार्ले-जी बिस्कुट",en:"Parle-G biscuits",alias:"parle parle-g biscuit biskut",pack:["1 पैकेट","1 pack"],price:5,art:"biscuit"},
  {id:"chocolate",cat:"snacks",hi:"कैडबरी चॉकलेट",en:"Cadbury chocolate",alias:"dairy milk chocolate choklet",pack:["1 पैकेट","1 pack"],price:45,art:"chocolate"},
  {id:"soap",cat:"care",hi:"डेटॉल साबुन",en:"Dettol soap",alias:"dettol sabun saabun soap",pack:["75 ग्राम","75 g"],price:35,art:"soap"},
  {id:"herbal",cat:"care",hi:"पतंजलि साबुन",en:"Patanjali soap",alias:"patanjali sabun saabun soap",pack:["75 ग्राम","75 g"],price:25,art:"soap"}
];
const lang = {
  hi:{skip:"सामान पर जाएँ",catalog:"सामान",visit:"दुकान का पता",hero:"रोज़मर्रा का सामान, घर के पास",intro:"घर के ज़रूरी सामान की सूची बनाएँ और WhatsApp पर दुकान से उपलब्धता पूछें।",browse:"सामान देखें",directions:"रास्ता देखें",priceNote:"कीमतें अनुमानित हैं। अंतिम कीमत और उपलब्धता दुकान से पूछें।",searchLabel:"सामान खोजें",placeholder:"चावल, दूध या साबुन खोजें",noResults:"यह सामान नहीं मिला। दूसरा नाम खोजें।",address:"गुरवलिया, कुशीनगर, उत्तर प्रदेश 274302",visitNote:"उपलब्धता और अंतिम कीमत के लिए दुकान से पूछें।",call:"कॉल करें",cart:"कार्ट",estimatedSubtotal:"अनुमानित रकम",note:"दुकान के लिए नोट (वैकल्पिक)",reviewNotice:"WhatsApp में सिर्फ़ ड्राफ़्ट खुलेगा। भेजने से पहले सूची जाँच लें। कीमत और डिलीवरी दुकान से तय करें।",send:"भेजने के लिए WhatsApp खोलें",add:"जोड़ें",remove:"घटाएँ",close:"कार्ट बंद करें",empty:"कार्ट खाली है।",items:"सामान",category:"श्रेणियाँ",nav:"मुख्य मेनू",greeting:"नमस्ते, कृपया इन सामानों की उपलब्धता और अंतिम कीमत बताएं:",updated:"कार्ट में",all:"सभी",pantry:"रोज़मर्रा",snacks:"नाश्ता",care:"देखभाल"},
  en:{skip:"Skip to groceries",catalog:"Groceries",visit:"Visit the store",hero:"Everyday groceries, close to home",intro:"Make your grocery list and ask the shop what’s available on WhatsApp.",browse:"Browse groceries",directions:"Get directions",priceNote:"Prices are estimates. Confirm the final price and availability with the shop.",searchLabel:"Search groceries",placeholder:"Search rice, milk or soap",noResults:"No matching groceries. Try another name.",address:"Gurwalia, Kushinagar, Uttar Pradesh 274302",visitNote:"Ask the shop about availability and final prices.",call:"Call the shop",cart:"Cart",estimatedSubtotal:"Estimated subtotal",note:"Note for the shop (optional)",reviewNotice:"This opens a WhatsApp draft. Check the list before you send it. Confirm prices and delivery with the shop.",send:"Open WhatsApp to send",add:"Add",remove:"Remove one",close:"Close cart",empty:"Your cart is empty.",items:"items",category:"Categories",nav:"Main navigation",greeting:"Hello, please confirm availability and the final price for these items:",updated:"Items in cart:",all:"All",pantry:"Essentials",snacks:"Snacks",care:"Personal care"}
};
const get = id => document.getElementById(id);
const sku = new Map(catalog.map(item => [item.id,item]));
const groups = ["all","pantry","snacks","care"];
const quantities = new Map();
const money = new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0});
const normalize = x => x.normalize("NFKC").toLocaleLowerCase().replace(/[-–]/g," ").trim();
const lookup = new Map(catalog.map(x=>[x.id, normalize([x.hi,x.en,x.alias].join(" "))]));
let locale = "hi";
let category = "all";
let cartOpener;
const t = key => lang[locale][key];
const pack = item => item.pack[Number(locale === "en")];
const cap = 99;
const svgNS = "http://www.w3.org/2000/svg";

function el(tag, cls, label) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (label !== undefined) node.textContent = label;
  return node;
}
function button(label, cls, id, delta, title) {
  const b = el("button", cls, label);
  b.type = "button";
  b.dataset.change = id;
  b.dataset.delta = String(delta);
  b.setAttribute("aria-label", title);
  return b;
}
function step(item, quantity) {
  const holder = el("div","step");
  holder.setAttribute("role","group");
  holder.setAttribute("aria-label",item[locale]);
  const plus = button("+","",item.id,1,t("add")+" "+item[locale]);
  // Keep the focused button mounted and focusable even when the cap is reached.
  if(quantity >= cap) plus.setAttribute("aria-disabled","true");
  holder.append(button("−","",item.id,-1,t("remove")+" "+item[locale]),el("span","",quantity),plus);
  return holder;
}
function purchase(item) {
  const q = quantities.get(item.id) || 0;
  return q ? step(item,q) : button(t("add"),"add",item.id,1,t("add")+" "+item[locale]);
}
function drawCatalog() {
  const search = normalize(get("query").value).split(/\s+/).filter(Boolean);
  const matches = catalog.filter(item => (category === "all" || item.cat === category) && search.every(q=>lookup.get(item.id).includes(q)));
  const cards = matches.map(item => {
    const card = el("article","product");
    const tile = el("div","tile"); tile.dataset.sku = item.id;
    const svg = document.createElementNS(svgNS,"svg"); svg.setAttribute("viewBox","0 0 130 100"); svg.setAttribute("aria-hidden","true");
    const use = document.createElementNS(svgNS,"use"); use.setAttribute("href","./art.svg#"+item.art); svg.append(use); tile.append(svg);
    const details = el("div","details"), controls = el("div","buy");
    controls.append(el("span","price",money.format(item.price)),purchase(item));
    details.append(el("h3","",item[locale]),el("p","pack",pack(item)),controls);
    card.append(tile,details);
    return card;
  });
  get("products").replaceChildren(...cards);
  get("empty-results").hidden = matches.length !== 0;
  get("matches").textContent = matches.length + " " + t("items");
}
function drawCategories() {
  get("categories").replaceChildren(...groups.map(key=> {
    const b = el("button","",t(key));
    b.type = "button"; b.dataset.group = key;
    b.setAttribute("aria-pressed", String(category===key));
    return b;
  }));
}
function addLocale() {
  document.documentElement.lang = locale;
  document.querySelectorAll("[data-t]").forEach(node=>{ node.textContent = t(node.dataset.t); });
  get("locale").textContent = locale === "hi" ? "English" : "हिंदी";
  get("locale").setAttribute("aria-label", locale === "hi" ? "Switch to English" : "हिंदी में देखें");
  get("query").placeholder = t("placeholder");
  get("categories").setAttribute("aria-label", t("category"));
  document.querySelector("nav").setAttribute("aria-label", t("nav"));
  get("cart-close").setAttribute("aria-label", t("close"));
  drawCategories(); drawCatalog(); drawCart();
}
function snapshot() {
  return catalog.filter(item => quantities.has(item.id)).map(item => ({item,q:quantities.get(item.id)}));
}
function totals(entries) {
  return entries.reduce((acc, {item,q}) => ({qty:acc.qty+q,total:acc.total+item.price*q}), {qty:0,total:0});
}
function updateDraft() {
  const entries = snapshot();
  if (!entries.length) { get("send").removeAttribute("href"); return; }
  const {total} = totals(entries);
  const lines = entries.map(({item,q})=>item[locale] + " ("+pack(item)+") × "+q+" = "+money.format(item.price*q));
  const note = get("note").value.trim();
  const draft = [t("greeting"), ...lines, "", t("estimatedSubtotal")+": "+money.format(total), note ? t("note")+": "+note : ""].filter((x,i)=>x || i===entries.length+1).join("\n");
  // Existing ordering number retained on this preview only; no browser send/receipt API.
  get("send").href = "https://wa.me/919838660814?text="+encodeURIComponent(draft);
}
function drawCart() {
  const entries = snapshot();
  const {qty,total} = totals(entries);
  const items = get("cart-items");
  get("dock").hidden = !qty;
  get("cart-count").textContent = "(" + qty + ")";
  const value = money.format(total);
  get("cart-total").textContent = value;
  get("review-total").textContent = value;
  get("cart-draft").hidden = !qty;
  if (!qty) items.replaceChildren(el("p","",t("empty")));
  else items.replaceChildren(...entries.map(({item,q}) => {
    const row = el("div","cart-row");
    const copy = el("div");
    copy.append(el("strong","",item[locale]),el("small","",pack(item)+" · "+money.format(item.price*q)));
    row.append(copy,step(item,q));
    return row;
  }));
  updateDraft();
}
function applyChange(b, root, inCart) {
  const id=b.dataset.change;
  if (!sku.has(id)) return;
  const q = Math.min(cap, Math.max(0,(quantities.get(id)||0)+Number(b.dataset.delta)));
  if (q) quantities.set(id,q);
  else quantities.delete(id);
  const returnFocus = document.activeElement === b;
  drawCatalog(); drawCart();
  get("cart-status").textContent = t("updated")+" "+totals(snapshot()).qty;
  if (returnFocus) {
    const same = root.querySelector('[data-change="'+id+'"][data-delta="'+b.dataset.delta+'"]');
    const alternate = root.querySelector('[data-change="'+id+'"]') || (inCart ? get("cart-close") : get("query"));
    (same || alternate).focus();
  }
}
get("categories").addEventListener("click", e=>{
  const b=e.target.closest("[data-group]"); if (!b) return;
  category=b.dataset.group;
  [...get("categories").children].forEach(node=>node.setAttribute("aria-pressed",String(node===b)));
  drawCatalog();
});
get("products").addEventListener("click", e=>{const b=e.target.closest("[data-change]"); if(b) applyChange(b,get("products"),false);});
get("cart-items").addEventListener("click", e=>{const b=e.target.closest("[data-change]"); if(b) applyChange(b,get("cart-items"),true);});
get("query").addEventListener("input",drawCatalog);
get("locale").addEventListener("click",()=>{locale=locale==="hi"?"en":"hi";addLocale();});
get("cart-open").addEventListener("click",e=>{cartOpener=e.currentTarget;get("cart-dialog").showModal();get("cart-close").focus();});
get("cart-close").addEventListener("click",()=>get("cart-dialog").close());
get("cart-dialog").addEventListener("close",()=>{if(get("dock").hidden)get("query").focus();else if(cartOpener)cartOpener.focus();});
get("note").addEventListener("input",updateDraft);
addLocale();
