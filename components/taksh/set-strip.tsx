import {SiteLink} from './site-link';
import {products,productMoney,type Product} from '@/lib/shop';
import {imageAsset} from '@/lib/images';
import './set-strip.css';

// Owner, 29 Nov 2026 (Clarity: "See all sets" is a top tap on Padma and Gully): a small row of the other sets
// right under the buy box, with All sets one tap away. Catalogue order from lib/catalogue.json.
export function SetStrip({p}:{p:Product}){
 const others=products.filter(x=>x.slug!==p.slug&&!x.catalogueOnly).slice(0,6);
 return <nav className="set-strip" aria-label="Other sets"><div className="set-strip-head"><span>Build another</span><SiteLink href="/sets">See all sets <span aria-hidden="true">→</span></SiteLink></div>
  <ul>{others.map(x=><li key={x.slug} data-set={x.slug}><SiteLink href={'/sets/'+x.slug}><img src={imageAsset(x.image||'','thumb')} width={160} height={160} alt="" loading="lazy" decoding="async"/><span>{x.shortName||x.name}</span><strong>{productMoney(x)}</strong></SiteLink></li>)}</ul></nav>;
}
