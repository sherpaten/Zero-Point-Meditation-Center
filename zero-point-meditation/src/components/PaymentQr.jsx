import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
export default function PaymentQr({value,size=260}){
 return <div className="mx-auto w-full max-w-[300px] rounded-xl border border-stone-200 bg-white p-3"><QRCodeSVG value={value} size={size} level="H" includeMargin bgColor="#ffffff" fgColor="#000000" style={{width:'100%',height:'auto',display:'block'}}/><p className="mt-2 text-center text-xs text-stone-600">Scan with your phone or payment app</p></div>;
}
