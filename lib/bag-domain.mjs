import catalogue from './catalogue.json' with {type:'json'};
export function normaliseBag(raw){if(!Array.isArray(raw))return [];const entries=new Map();for(const item of raw){if(!item||!catalogue.products.some(p=>p.slug===item.slug)||!Number.isInteger(item.quantity)||item.quantity<1)continue;entries.set(item.slug,Math.min(3,(entries.get(item.slug)||0)+item.quantity))}return [...entries].map(([slug,quantity])=>({slug,quantity}))}
export function addBagItem(bag,slug,quantity=1){if(!catalogue.products.some(p=>p.slug===slug)||!Number.isInteger(quantity)||quantity<1||quantity>3)throw new Error('Choose a known set and a quantity from one to three.');return normaliseBag([...bag,{slug,quantity}])}

// Owner, 30 Nov 2026: the bag also lives in the address of the bag and checkout pages (?sets=padma.1,gully-cricket.2),
// so a page Instagram reopens with its storage and cookies wiped can rebuild the bag. Sets only, never contact details.
export function bagToParam(bag){return normaliseBag(bag).map(i=>i.slug+'.'+i.quantity).join(',')}
export function bagFromParam(value){return normaliseBag(String(value||'').split(',').slice(0,10).map(x=>{const [slug,q]=x.split('.');return {slug,quantity:Number(q)}}))}
