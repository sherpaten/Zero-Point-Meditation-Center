import React from 'react';
import { paymentMethods } from '../lib/paymentConfig';
export default function PaymentMethodPicker({value,onChange,disabled=false,lowercase=false,bankTransfer=false}){
 const methods=paymentMethods.map(m=>({value:lowercase?m.id.toLowerCase():m.id,label:m.id,description:m.id==='Zelle'?'Bank-to-bank payment':'QR or app payment'}));
 if(bankTransfer)methods.push({value:'bank_transfer',label:'Bank transfer',description:'Request transfer instructions'});
 return <fieldset disabled={disabled} className="my-4"><legend className="mb-2 text-sm font-semibold text-stone-700">Payment method</legend><div className="grid gap-2 sm:grid-cols-2">{methods.map(m=><button key={m.value} type="button" aria-pressed={value===m.value} onClick={()=>onChange(m.value)} className={'rounded-xl border p-3 text-left disabled:opacity-60 '+(value===m.value?'border-buddhist-burgundy bg-amber-50':'border-stone-300 bg-white')}><span className="block font-semibold text-buddhist-burgundy">{m.label}</span><span className="block text-xs text-stone-600">{m.description}</span></button>)}</div></fieldset>;
}
