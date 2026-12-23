// Local demonstration only. The guild's balance is reconstructed from
// delivered orders. Neither combat score nor challenge codes carry a balance.
export const allowance=5000;
export function guildName(s){
 const name=String(s??'').trim();
 return /^[\p{L}\p{N} ·_-]{1,16}$/u.test(name)&&/[\p{L}\p{N}]/u.test(name)?name:'';
}
function validPrice(price){return Number.isSafeInteger(price)&&price>=100&&price<=allowance&&price%10===0}
export function balances(book){
 const paid=book.delivered.reduce((sum,row)=>sum+row.price,0);
 return {guild:allowance-paid,creator:paid*9/10,ops:paid/10};
}
export function readBook(data,valid){
 let parsed;try{parsed=JSON.parse(data)}catch{}
 let book={delivered:[],draft:null};
 if(Array.isArray(parsed?.delivered))for(const item of parsed.delivered.slice(0,50)){
  if(!item||!validPrice(item.price)||!guildName(item.name)||typeof item.code!=='string'||!valid(item.code))continue;
  if(book.delivered.some(row=>row.code===item.code)||item.price>balances(book).guild)continue;
  book.delivered.push({price:item.price,name:guildName(item.name),code:item.code});
 }
 if(parsed?.draft)commission(book,parsed.draft.name,parsed.draft.price);
 return book;
}
export function commission(book,name,price){
 const n=guildName(name);
 if(!n||!validPrice(price)||price>balances(book).guild||book.draft)return false;
 book.draft={name:n,price};return true;
}
export function settle(book,code,cleared){
 if(!cleared||!code||!book.draft||book.delivered.some(row=>row.code===code))return false;
 const {name,price}=book.draft;
 if(!guildName(name)||!validPrice(price)||price>balances(book).guild)return false;
 book.delivered.push({name,price,code});book.draft=null;return true;
}

