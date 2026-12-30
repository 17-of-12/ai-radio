(function(){var o=Object.create,s=Object.defineProperty,c=Object.getOwnPropertyDescriptor,ax=Object.getOwnPropertyNames,i=Object.getPrototypeOf,a=Object.prototype.hasOwnProperty,e=(e,t,n)=>()=>{if(n)throw n[0];try{return e&&(t=e(e=0)),t}catch(e){throw n=[e],e}},t=(e,t)=>()=>(t||(e((t={exports:{}}).exports,t,t.exports),e=null),t.exports),n=(e,t)=>{let n=Object.setPrototypeOf({},null);for(var r in e)s(n,r,{get:e[r],enumerable:!0});return t&1||s(n,Symbol.toStringTag,{value:`Module`}),t&2?n:Object.preventExtensions(n)},l=(e,t,n,r)=>{if(t&&typeof t==`object`||typeof t==`function`)for(let i of ax(t))!a.call(e,i)&&i!==n&&(r=c(t,i),s(e,i,{get:r&&r.get&&!r.configurable?r.get:()=>t[i],enumerable:!r||r.enumerable}));return e},u=(e,t,n)=>(n=e==null?{}:o(i(e)),l(t||!e||!e.__esModule||!a.call(e,`default`)?s(n,`default`,{value:e,enumerable:!0}):n,e)),d,f,p,m=e((()=>{d=`End-Of-Stream`,f=class extends Error{constructor(){super(d),this.name=`EndOfStreamError`}},p=class extends Error{constructor(e=`The operation was aborted`){super(e),this.name=`AbortError`}}}));function h(e){if(e?.aborted)throw new p}var g=e((()=>{m()}));function _(e){let t=e?.maxBufferSize??1/0;if(t!==1/0&&(!Number.isSafeInteger(t)||t<=0))throw RangeError(`maxBufferSize must be a positive safe integer or Infinity`);return t}var v,y=e((()=>{v=class extends RangeError{constructor(e,t){super(`Requested buffer size ${e} exceeds maxBufferSize ${t}`),this.requestedSize=e,this.maxBufferSize=t,this.name=`BufferSizeError`}}})),b=e((()=>{m()}));function x(e,t){if(!Number.isSafeInteger(e)||e<0)throw RangeError(`${t} must be a non-negative safe integer`)}function S(e,t){if(e<t)throw Error("`options.position` must be equal or greater than `tokenizer.position`")}function C(e,t){if(!t.mayBeLess&&e<t.length)throw new f;return e}var w=e((()=>{m()}));function T(e,t,n){if(n<e.len)throw new f;return e.get(t,0)}var E,D=e((()=>{g(),y(),b(),w(),E=class{constructor(e){this.numBuffer=new Uint8Array(10),this.position=0,this.maxBufferSize=_(e),h(e?.abortSignal),this.onClose=e?.onClose,e?.abortSignal&&(this.abortSignal=e.abortSignal,this.abortListener=()=>{this.abort().catch(()=>{})},this.abortSignal.addEventListener(`abort`,this.abortListener,{once:!0}))}removeAbortListener(){this.abortListener&&this.abortSignal?.removeEventListener(`abort`,this.abortListener),this.abortSignal=void 0,this.abortListener=void 0}async readToken(e,t=this.position){this.validateTokenRead(e.len,t);let n=new Uint8Array(e.len);return T(e,n,await this.readBuffer(n,{position:t}))}async peekToken(e,t=this.position){let n=t??this.position;this.validateTokenRead(e.len,n,!0);let r=new Uint8Array(e.len);return T(e,r,await this.peekBuffer(r,{position:n}))}async readNumber(e){return T(e,this.numBuffer,await this.readBuffer(this.numBuffer,{length:e.len}))}async peekNumber(e){return T(e,this.numBuffer,await this.peekBuffer(this.numBuffer,{length:e.len}))}async ignore(e){if(e<0)throw RangeError(`ignore length must be ≥ 0 bytes`);if(this.validateLength(e,`ignore length`),this.validateLength(this.position+e,`end position`),this.fileInfo.size!==void 0){let t=Math.max(0,this.fileInfo.size-this.position);if(e>t)return this.position+=t,t}return this.position+=e,e}close(){return this.closePromise||=(this.removeAbortListener(),Promise.resolve().then(()=>this.closeOnce())),this.closePromise}async closeOnce(){await this.abort(),await this.onClose?.()}validateLength(e,t){x(e,t)}validateBufferSize(e){if(this.validateLength(e,`buffer length`),e>this.maxBufferSize)throw new v(e,this.maxBufferSize)}validateTokenRead(e,t,n=!1){if(this.validateBufferSize(e),this.validateLength(t,`position`),this.validateLength(t+e,`end position`),this.supportsRandomAccess()||(S(t,this.position),n&&this.validateBufferSize(e+t-this.position)),this.fileInfo.size!==void 0&&e>this.fileInfo.size-t)throw new f}normalizeOptions(e,t){let n=t?.length??e.length,r=t?.position??this.position;if(this.validateLength(n,`length`),this.validateLength(r,`position`),this.validateLength(r+n,`end position`),n>e.length)throw RangeError(`length must not exceed the target buffer length`);return this.supportsRandomAccess()||S(r,this.position),{length:n,position:r,mayBeLess:t?.mayBeLess??!1}}abort(){return this.removeAbortListener(),Promise.resolve()}}})),O,ee=e((()=>{D(),O=class extends E{async readBuffer(e,t){let n=this.normalizeOptions(e,t),r=await this.peekBuffer(e,n);return this.position=n.position+r,r}async peekBuffer(e,t){return this.readAt(e,this.normalizeOptions(e,t))}supportsRandomAccess(){return!0}setPosition(e){this.validateLength(e,`position`),this.position=e}}})),k,A=e((()=>{ee(),b(),k=class extends O{constructor(){super(...arguments),this.aborted=!1,this.cleanedUp=!1}assertNotAborted(){if(this.aborted)throw new p}async readBuffer(e,t){return this.assertNotAborted(),super.readBuffer(e,t)}async peekBuffer(e,t){this.assertNotAborted();let n=await super.peekBuffer(e,t);return this.assertNotAborted(),n}async readToken(e,t){return this.assertNotAborted(),super.readToken(e,t)}async peekToken(e,t){return this.assertNotAborted(),super.peekToken(e,t)}async ignore(e){return this.assertNotAborted(),super.ignore(e)}abort(){return this.aborted||=!this.cleanedUp,super.abort()}async closeOnce(){this.cleanedUp=!0,await super.closeOnce()}}})),te,j=e((()=>{A(),w(),te=class extends k{constructor(e,t){super(t),this.blob=e,this.fileInfo={...t?.fileInfo,size:e.size,mimeType:e.type}}async readAt(e,t){let n=C(Math.max(0,Math.min(this.blob.size-t.position,t.length)),t);for(let r=0;r<n;){this.assertNotAborted();let i=Math.min(this.maxBufferSize,n-r),a=t.position+r,o=await this.blob.slice(a,a+i).arrayBuffer();e.set(new Uint8Array(o),r),r+=i}return n}}})),ne,re=e((()=>{A(),w(),ne=class extends k{constructor(e,t){super(t),this.uint8Array=e,this.fileInfo={...t?.fileInfo,size:e.length}}async readAt(e,t){let n=C(Math.max(0,Math.min(this.uint8Array.length-t.position,t.length)),t);return e.set(this.uint8Array.subarray(t.position,t.position+n)),n}}}));function M(e){return e.supportsRandomAccess()&&`setPosition`in e&&typeof e.setPosition==`function`&&typeof e.fileInfo.size==`number`}var ie,ae=e((()=>{ie=class extends RangeError{constructor(e,t,n){super(`Range at position ${e} with length ${t} exceeds tokenizer view size ${n}`),this.position=e,this.length=t,this.size=n,this.name=`TokenizerBoundaryError`}}}));function oe(e,t){return M(e)?new ce(e,t):new se(e,t)}var se,ce,le=e((()=>{b(),ae(),w(),se=class e{constructor(t,n){this.source=t,this.size=n,this.closed=!1,this.closedPosition=0,this.busy=!1,x(n,`length`),x(t.position,`source position`),x(t.position+n,`end position`),t instanceof e&&t.translateRange(n,t.position),this.start=t.position,this.fileInfo={size:n}}get position(){return this.closed?this.closedPosition:this.source.position-this.start}get remaining(){return this.size-this.position}supportsRandomAccess(){return!1}createView(e){return this.assertAvailable(),oe(this,e)}async readBuffer(e,t){return this.bufferOperation(`readBuffer`,e,t)}async peekBuffer(e,t){return this.bufferOperation(`peekBuffer`,e,t)}async bufferOperation(e,t,n){let r=n?.length??t.length,i=n?.position??this.position,a=this.translateRange(r,i);if(r>t.length)throw RangeError(`length must not exceed the target buffer length`);return this.run(()=>this.source[e](t,{...n,length:r,position:a}))}async readToken(e,t=this.position){let n=this.translateRange(e.len,t);return this.run(()=>this.source.readToken(e,n))}async peekToken(e,t=this.position){let n=this.translateRange(e.len,t??this.position);return this.run(()=>this.source.peekToken(e,n))}async readNumber(e){return this.translateRange(e.len,this.position),this.run(()=>this.source.readNumber(e))}async peekNumber(e){return this.translateRange(e.len,this.position),this.run(()=>this.source.peekNumber(e))}async ignore(e){return this.translateRange(e,this.position),this.run(()=>this.source.ignore(e))}async consumeRemainder(){let e=this.remaining,t=this.translateRange(e,this.position)+e;return this.run(async()=>{if(e===0)return 0;if(M(this.source)){if(await this.source.peekBuffer(new Uint8Array(1),{position:t-1})!==1)throw new f;this.source.setPosition(t)}else if(await this.source.ignore(e)!==e)throw new f;return e})}async close(){if(!this.closed){if(this.busy)throw Error(`Cannot close a tokenizer view during an active operation`);this.closedPosition=this.position,this.closed=!0}}async abort(){if(!this.closed)try{await this.source.abort()}finally{this.closedPosition=this.position,this.closed=!0}}assertAvailable(){if(this.closed)throw Error(`Tokenizer view is closed`);if(this.busy)throw Error(`Tokenizer views require sequential operations`);this.source instanceof e&&this.source.assertAvailable()}translateRange(e,t){if(this.assertAvailable(),x(e,`length`),x(t,`position`),x(t+e,`end position`),t>this.size||e>this.size-t)throw new ie(t,e,this.size);return this.supportsRandomAccess()||S(t,this.position),this.start+t}async run(e){this.busy=!0;try{return await e()}finally{this.busy=!1}}},ce=class extends se{supportsRandomAccess(){return!0}setPosition(e){this.source.setPosition(this.translateRange(0,e))}createView(e){return this.assertAvailable(),oe(this,e)}}}));function ue(e,t){return new ne(e,t)}function de(e,t){return new te(e,t)}var fe=e((()=>{j(),re(),ee(),D(),y(),A(),g(),w(),b(),ae(),le()})),pe,me,he,ge,_e,ve,ye,N=e((()=>{pe=e=>class extends Error{name;constructor(t){super(t),this.name=e}},me=class extends pe(`CouldNotDetermineFileTypeError`){},he=class extends pe(`UnsupportedFileTypeError`){},ge=class extends pe(`UnexpectedFileContentError`){fileType;constructor(e,t){super(t),this.fileType=e}toString(){return`${this.name} (FileType: ${this.fileType}): ${this.message}`}},_e=class extends pe(`FieldDecodingError`){},ve=class extends pe(`InternalParserError`){},ye=e=>class extends ge{constructor(t){super(e,t)}}}));function be(e){let t=e.maxMemoryAllocation??67108864;if(!Number.isSafeInteger(t)||t<=0)throw RangeError(`maxMemoryAllocation must be a positive safe integer`);return t}function xe(e){let t=e.maxMetadataEntries??1e5;if(!Number.isSafeInteger(t)||t<=0)throw RangeError(`maxMetadataEntries must be a positive safe integer`);return t}function Se(e){return Math.max(xe(e),L)}function Ce(e){if(Array.isArray(e))return Math.max(1,e.length);let t=0;if(e&&typeof e==`object`&&!ArrayBuffer.isView(e)){let n=e instanceof Map;for(let r of n?e.values():Object.values(e))t+=n||r instanceof Map?Ce(r):Array.isArray(r)?r.length:0}return Math.max(1,t)}function we(e){let t=e.maxWarnings??1e3;if(!Number.isSafeInteger(t)||t<=0)throw RangeError(`maxWarnings must be a positive safe integer`);return t}function P(e){let t=e.maxChapterCount??1e3;if(!Number.isSafeInteger(t)||t<=0)throw RangeError(`maxChapterCount must be a positive safe integer`);return t}function Te(e,t){return{maxBufferSize:be(e),fileInfo:t}}function Ee(e,t,n=it){if(!Number.isSafeInteger(e)||e<0)throw n(`Invalid allocation size: ${e}`);let r=be(t);if(e>r)throw n(`Metadata size ${e} exceeds allocation limit ${r} (buffering limit)`)}function et(e,t,n){if(e.fileInfo.size!==void 0&&t>e.fileInfo.size-n)throw new f}async function F(e,t,n,r=e.position,i=it){if(Ee(t,n,i),et(e,t,r),!M(e)&&t>rt){let n=[];for(let i=t;i>0;){let t=new Uint8Array(Math.min(i,rt));if(await e.readBuffer(t,{position:r})!==t.length)throw new f;n.push(t),i-=t.length,r+=t.length}let i=new Uint8Array(t),a=0;for(let e of n)i.set(e,a),a+=e.length;return i}let a=new Uint8Array(t);if(await e.readBuffer(a,{position:r})!==t)throw new f;return a}async function tt(e,t,n,r=e.position,i=it){return Ee(t.len,n,i),et(e,t.len,r),t.len<=rt?e.readToken(t,r):t.get(await F(e,t.len,n,r,i),0)}var I,L,nt,rt,it,at=e((()=>{fe(),N(),I=67108864,L=1e5,nt=1e3,rt=65536,it=e=>new ge(`metadata`,e)}));function ot(e){if(!st.test(e))throw TypeError(`Invalid media type: ${e}`);let t=e.indexOf(`/`),n=e.slice(0,t).toLowerCase(),r=e.slice(t+1).toLowerCase(),i,a=r.lastIndexOf(`+`);return a!==-1&&(i=r.slice(a+1),r=r.slice(0,a)),{type:n,subtype:r,suffix:i}}var st,ct=e((()=>{st=/^[A-Za-z0-9][A-Za-z0-9!#$&^_-]{0,126}\/[A-Za-z0-9][A-Za-z0-9!#$&^_.+-]{0,126}$/}));function lt(){if(rn===void 0)try{rn=globalThis.TextDecoder===void 0?null:new globalThis.TextDecoder(`utf-8`)}catch{rn=null}return rn??void 0}function ut(){if(an===void 0)try{an=globalThis.TextEncoder===void 0?null:new globalThis.TextEncoder}catch{an=null}return an??void 0}function dt(e,t=`utf-8`){switch(t.toLowerCase()){case`utf-8`:case`utf8`:{let t=lt();return t?t.decode(e):gt(e)}case`utf-16le`:return _t(e);case`us-ascii`:case`ascii`:return vt(e);case`latin1`:case`iso-8859-1`:return yt(e);case`windows-1252`:return xt(e);case`windows-874`:case`windows-1250`:case`windows-1251`:case`windows-1253`:case`windows-1254`:case`windows-1255`:case`windows-1256`:case`windows-1257`:case`windows-1258`:return bt(e,nn[t.toLowerCase().slice(8)]);default:throw RangeError(`Encoding '${t}' not supported`)}}function ft(e=``,t=`utf-8`){switch(t.toLowerCase()){case`utf-8`:case`utf8`:{let t=ut();return t?t.encode(e):St(e)}case`utf-16le`:return Ct(e);case`us-ascii`:case`ascii`:return wt(e);case`latin1`:case`iso-8859-1`:return Tt(e);case`windows-1252`:return Et(e);default:throw RangeError(`Encoding '${t}' not supported`)}}function pt(e,t){t.length!==0&&(e.push(String.fromCharCode.apply(null,t)),t.length=0)}function mt(e,t,n){t.push(n),t.length>=on&&pt(e,t)}function ht(e,t,n){n<=65535?mt(e,t,n):(n-=65536,mt(e,t,55296+(n>>10)),mt(e,t,56320+(n&1023)))}function gt(e){let t=[],n=[],r=0;for(e.length>=3&&e[0]===239&&e[1]===187&&e[2]===191&&(r=3);r<e.length;){let i=e[r];if(i<=127){mt(t,n,i),r++;continue}if(i<194||i>244){mt(t,n,sn),r++;continue}let a=i<=223?2:i<=239?3:4,o=i&127>>a,s=i===224?160:i===240?144:128,c=i===237?159:i===244?143:191,l=1;for(r++;l<a&&r<e.length;){let t=e[r];if(t<s||t>c)break;o=o<<6|t&63,l++,r++,s=128,c=191}ht(t,n,l===a?o:sn)}return pt(t,n),t.join(``)}function _t(e){let t=[],n=[],r=e.length,i=0;for(r>=2&&e[0]===255&&e[1]===254&&(i=2);i+1<r;){let a=e[i]|e[i+1]<<8;if(i+=2,a>=55296&&a<=56319){if(i+1<r){let r=e[i]|e[i+1]<<8;r>=56320&&r<=57343?(mt(t,n,a),mt(t,n,r),i+=2):mt(t,n,sn)}else mt(t,n,sn)}else a>=56320&&a<=57343?mt(t,n,sn):mt(t,n,a)}return i<r&&mt(t,n,sn),pt(t,n),t.join(``)}function vt(e){let t=[];for(let n=0;n<e.length;n+=on){let r=Math.min(e.length,n+on),i=Array(r-n);for(let t=n,a=0;t<r;t++,a++)i[a]=e[t]&127;t.push(String.fromCharCode.apply(null,i))}return t.join(``)}function yt(e){let t=[];for(let n=0;n<e.length;n+=on){let r=Math.min(e.length,n+on),i=Array(r-n);for(let t=n,a=0;t<r;t++,a++)i[a]=e[t];t.push(String.fromCharCode.apply(null,i))}return t.join(``)}function bt(e,t){let n=[];for(let r=0;r<e.length;r+=on){let i=Math.min(e.length,r+on),a=Array(i-r);for(let n=r,o=0;n<i;n++,o++){let r=e[n];a[o]=r<128?r:t.charCodeAt(r-128)}n.push(String.fromCharCode.apply(null,a))}return n.join(``)}function xt(e){let t=[],n=``;for(let r=0;r<e.length;r++){let i=e[r],a=i>=128&&i<=159?en[i]:void 0;(n+=a??String.fromCharCode(i)).length>=on&&(t.push(n),n=``)}return n&&t.push(n),t.join(``)}function St(e){let t=[];for(let n=0;n<e.length;n++){let r=e.charCodeAt(n);if(r>=55296&&r<=56319){if(n+1<e.length){let t=e.charCodeAt(n+1);t>=56320&&t<=57343?(r=65536+(r-55296<<10)+(t-56320),n++):r=sn}else r=sn}else r>=56320&&r<=57343&&(r=sn);r<128?t.push(r):r<2048?t.push(192|r>>6,128|r&63):r<65536?t.push(224|r>>12,128|r>>6&63,128|r&63):t.push(240|r>>18,128|r>>12&63,128|r>>6&63,128|r&63)}return new Uint8Array(t)}function Ct(e){let t=[];for(let n=0;n<e.length;n++){let r=e.charCodeAt(n);if(r>=55296&&r<=56319){if(n+1<e.length){let i=e.charCodeAt(n+1);i>=56320&&i<=57343?(t.push(r,i),n++):t.push(sn)}else t.push(sn)}else r>=56320&&r<=57343?t.push(sn):t.push(r)}let n=new Uint8Array(t.length*2);for(let e=0;e<t.length;e++){let r=t[e],i=e*2;n[i]=r&255,n[i+1]=r>>>8}return n}function wt(e){let t=new Uint8Array(e.length);for(let n=0;n<e.length;n++)t[n]=e.charCodeAt(n)&127;return t}function Tt(e){let t=new Uint8Array(e.length);for(let n=0;n<e.length;n++)t[n]=e.charCodeAt(n)&255;return t}function Et(e){let t=new Uint8Array(e.length);for(let n=0;n<e.length;n++){let r=e[n],i=r.charCodeAt(0);tn[r]===void 0?i>=0&&i<=127||i>=160&&i<=255?t[n]=i:t[n]=63:t[n]=tn[r]}return t}var en,tn,nn,rn,an,on,sn,cn=e((()=>{en={128:`€`,130:`‚`,131:`ƒ`,132:`„`,133:`…`,134:`†`,135:`‡`,136:`ˆ`,137:`‰`,138:`Š`,139:`‹`,140:`Œ`,142:`Ž`,145:`‘`,146:`’`,147:`“`,148:`”`,149:`•`,150:`–`,151:`—`,152:`˜`,153:`™`,154:`š`,155:`›`,156:`œ`,158:`ž`,159:`Ÿ`},tn={};for(let[e,t]of Object.entries(en))tn[t]=Number.parseInt(e,10);nn={874:`€…‘’“”•–—\xA0กขฃคฅฆงจฉชซฌญฎฏฐฑฒณดตถทธนบปผฝพฟภมยรฤลฦวศษสหฬอฮฯะัาำิีึืฺุู����฿เแโใไๅๆ็่้๊๋์ํ๎๏๐๑๒๓๔๕๖๗๘๙๚๛����`,1250:`€‚„…†‡‰Š‹ŚŤŽŹ‘’“”•–—™š›śťžź\xA0ˇ˘Ł¤Ą¦§¨©Ş«¬­®Ż°±˛ł´µ¶·¸ąş»Ľ˝ľżŔÁÂĂÄĹĆÇČÉĘËĚÍÎĎĐŃŇÓÔŐÖ×ŘŮÚŰÜÝŢßŕáâăäĺćçčéęëěíîďđńňóôőö÷řůúűüýţ˙`,1251:`ЂЃ‚ѓ„…†‡€‰Љ‹ЊЌЋЏђ‘’“”•–—™љ›њќћџ\xA0ЎўЈ¤Ґ¦§Ё©Є«¬­®Ї°±Ііґµ¶·ё№є»јЅѕїАБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдежзийклмнопрстуфхцчшщъыьэюя`,1253:`€‚ƒ„…†‡‰‹‘’“”•–—™›\xA0΅Ά£¤¥¦§¨©�«¬­®―°±²³΄µ¶·ΈΉΊ»Ό½ΎΏΐΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡ�ΣΤΥΦΧΨΩΪΫάέήίΰαβγδεζηθικλμνξοπρςστυφχψωϊϋόύώ�`,1254:`€‚ƒ„…†‡ˆ‰Š‹Œ‘’“”•–—˜™š›œŸ\xA0¡¢£¤¥¦§¨©ª«¬­®¯°±²³´µ¶·¸¹º»¼½¾¿ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏĞÑÒÓÔÕÖ×ØÙÚÛÜİŞßàáâãäåæçèéêëìíîïğñòóôõö÷øùúûüışÿ`,1255:`€‚ƒ„…†‡ˆ‰‹‘’“”•–—˜™›\xA0¡¢£₪¥¦§¨©×«¬­®¯°±²³´µ¶·¸¹÷»¼½¾¿ְֱֲֳִֵֶַָֹֺֻּֽ־ֿ׀ׁׂ׃װױײ׳״�������אבגדהוזחטיךכלםמןנסעףפץצקרשת��‎‏�`,1256:`€پ‚ƒ„…†‡ˆ‰ٹ‹Œچژڈگ‘’“”•–—ک™ڑ›œ‌‍ں\xA0،¢£¤¥¦§¨©ھ«¬­®¯°±²³´µ¶·¸¹؛»¼½¾؟ہءآأؤإئابةتثجحخدذرزسشصض×طظعغـفقكàلâمنهوçèéêëىيîïًٌٍَôُِ÷ّùْûü‎‏ے`,1257:`€‚„…†‡‰‹¨ˇ¸‘’“”•–—™›¯˛\xA0�¢£¤�¦§Ø©Ŗ«¬­®Æ°±²³´µ¶·ø¹ŗ»¼½¾æĄĮĀĆÄÅĘĒČÉŹĖĢĶĪĻŠŃŅÓŌÕÖ×ŲŁŚŪÜŻŽßąįāćäåęēčéźėģķīļšńņóōõö÷ųłśūüżž˙`,1258:`€‚ƒ„…†‡ˆ‰‹Œ‘’“”•–—˜™›œŸ\xA0¡¢£¤¥¦§¨©ª«¬­®¯°±²³´µ¶·¸¹º»¼½¾¿ÀÁÂĂÄÅÆÇÈÉÊË̀ÍÎÏĐÑ̉ÓÔƠÖ×ØÙÚÛÜỮßàáâăäåæçèéêë́íîïđṇ̃óôơö÷øùúûüư₫ÿ`},on=32768,sn=65533})),ln=t((e=>{e.read=function(e,t,n,r,i){var a,o,s=i*8-r-1,c=(1<<s)-1,l=c>>1,u=-7,d=n?i-1:0,f=n?-1:1,p=e[t+d];for(d+=f,a=p&(1<<-u)-1,p>>=-u,u+=s;u>0;a=a*256+e[t+d],d+=f,u-=8);for(o=a&(1<<-u)-1,a>>=-u,u+=r;u>0;o=o*256+e[t+d],d+=f,u-=8);if(a===0)a=1-l;else if(a===c)return o?NaN:(p?-1:1)*(1/0);else o+=2**r,a-=l;return(p?-1:1)*o*2**(a-r)}})),un=n({AnsiStringType:()=>vr,Float16_BE:()=>cr,Float16_LE:()=>lr,Float32_BE:()=>ur,Float32_LE:()=>dr,Float64_BE:()=>fr,Float64_LE:()=>pr,Float80_BE:()=>mr,Float80_LE:()=>hr,INT16_BE:()=>Tn,INT16_LE:()=>En,INT24_BE:()=>tr,INT24_LE:()=>er,INT32_BE:()=>nr,INT32_LE:()=>rr,INT64_BE:()=>sr,INT64_LE:()=>ar,INT8:()=>wn,IgnoreType:()=>gr,StringType:()=>U,UINT16_BE:()=>xn,UINT16_LE:()=>B,UINT24_BE:()=>Cn,UINT24_LE:()=>Sn,UINT32_BE:()=>H,UINT32_LE:()=>V,UINT64_BE:()=>or,UINT64_LE:()=>ir,UINT8:()=>z,Uint8ArrayType:()=>_r});function R(e){return new DataView(e.buffer,e.byteOffset,e.byteLength)}function dn(e){let t=Math.floor(e),n=e-t;return n>.5?t+1:n<.5||t%2==0?t:t+1}function fn(e,t){if(t>64)return BigInt(0);let n=BigInt(t),r=e>>n,i=e&(BigInt(1)<<n)-BigInt(1),a=BigInt(1)<<n-BigInt(1);return i>a||i===a&&(r&BigInt(1))===BigInt(1)?r+BigInt(1):r}function pn(e){bn.setFloat64(0,e);let t=bn.getUint32(0),n=bn.getUint32(4),r=t>>>20&2047,i=(t&0xfffff)*2**32+n;if(r!==0)return{significand:2**52+i,exponent:r-1075};let a=i,o=-1074;for(;a<2**52;)a*=2,o--;return{significand:a,exponent:o}}function mn(e,t,n){let r=R(e);return n?r.getBigUint64(t,!0)|BigInt(r.getUint16(t+8,!0))<<BigInt(64):BigInt(r.getUint16(t))<<BigInt(64)|r.getBigUint64(t+2)}function hn(e,t,n,r){let i=R(e),a=n&(BigInt(1)<<BigInt(64))-BigInt(1),o=Number(n>>BigInt(64));r?(i.setBigUint64(t,a,!0),i.setUint16(t+8,o,!0)):(i.setUint16(t,o),i.setBigUint64(t+2,a))}function gn(e,t,n){let r=mn(e,t,n),i=(r>>BigInt(79)&BigInt(1))===BigInt(1),a=Number(r>>BigInt(64)&BigInt(32767)),o=r&(BigInt(1)<<BigInt(64))-BigInt(1);if(a===32767)return o===BigInt(1)<<BigInt(63)?i?-1/0:1/0:NaN;let s=a===0?-16382:a-16383,c;if(s<-1022){let e=-s-1011;c=Number(fn(o,e))*Number.MIN_VALUE}else c=Number(o)/2**63*2**s;return i?-c:c}function _n(e,t,n,r){let i=BigInt(n<0||Object.is(n,-0)?1:0)<<BigInt(79),a;if(Number.isNaN(n))a=i|BigInt(32767)<<BigInt(64)|BigInt(1)<<BigInt(63)|BigInt(1)<<BigInt(62);else if(!Number.isFinite(n))a=i|BigInt(32767)<<BigInt(64)|BigInt(1)<<BigInt(63);else if(n===0)a=i;else{let{significand:e,exponent:t}=pn(Math.abs(n));a=i|BigInt(t+16435)<<BigInt(64)|BigInt(e)<<BigInt(11)}return hn(e,t,a,r),t+10}function vn(e,t,n,r){let i=n<0||Object.is(n,-0)?32768:0,a=Math.abs(n),o;if(Number.isNaN(n))o=i|32256;else if(!Number.isFinite(n))o=i|31744;else if(a===0)o=i;else{let{significand:e,exponent:t}=pn(a),n=t+52;if(n<-14)o=i|dn(a*2**24);else{let t=n+15,r=dn(e/2**42);r===2048&&(r=1024,t++),o=t>=31?i|31744:i|t<<10|r-1024}}return R(e).setUint16(t,o,r),t+2}var yn,bn,z,B,xn,Sn,Cn,V,H,wn,Tn,En,er,tr,nr,rr,ir,ar,or,sr,cr,lr,ur,dr,fr,pr,mr,hr,gr,_r,U,vr,W=e((()=>{cn(),yn=u(ln(),1),bn=new DataView(new ArrayBuffer(8)),z={len:1,get(e,t){return R(e).getUint8(t)},put(e,t,n){return R(e).setUint8(t,n),t+1}},B={len:2,get(e,t){return R(e).getUint16(t,!0)},put(e,t,n){return R(e).setUint16(t,n,!0),t+2}},xn={len:2,get(e,t){return R(e).getUint16(t)},put(e,t,n){return R(e).setUint16(t,n),t+2}},Sn={len:3,get(e,t){let n=R(e);return n.getUint8(t)+(n.getUint16(t+1,!0)<<8)},put(e,t,n){let r=R(e);return r.setUint8(t,n&255),r.setUint16(t+1,n>>8,!0),t+3}},Cn={len:3,get(e,t){let n=R(e);return(n.getUint16(t)<<8)+n.getUint8(t+2)},put(e,t,n){let r=R(e);return r.setUint16(t,n>>8),r.setUint8(t+2,n&255),t+3}},V={len:4,get(e,t){return R(e).getUint32(t,!0)},put(e,t,n){return R(e).setUint32(t,n,!0),t+4}},H={len:4,get(e,t){return R(e).getUint32(t)},put(e,t,n){return R(e).setUint32(t,n),t+4}},wn={len:1,get(e,t){return R(e).getInt8(t)},put(e,t,n){return R(e).setInt8(t,n),t+1}},Tn={len:2,get(e,t){return R(e).getInt16(t)},put(e,t,n){return R(e).setInt16(t,n),t+2}},En={len:2,get(e,t){return R(e).getInt16(t,!0)},put(e,t,n){return R(e).setInt16(t,n,!0),t+2}},er={len:3,get(e,t){let n=Sn.get(e,t);return n>8388607?n-16777216:n},put(e,t,n){let r=R(e);return r.setUint8(t,n&255),r.setUint16(t+1,n>>8,!0),t+3}},tr={len:3,get(e,t){let n=Cn.get(e,t);return n>8388607?n-16777216:n},put(e,t,n){let r=R(e);return r.setUint16(t,n>>8),r.setUint8(t+2,n&255),t+3}},nr={len:4,get(e,t){return R(e).getInt32(t)},put(e,t,n){return R(e).setInt32(t,n),t+4}},rr={len:4,get(e,t){return R(e).getInt32(t,!0)},put(e,t,n){return R(e).setInt32(t,n,!0),t+4}},ir={len:8,get(e,t){return R(e).getBigUint64(t,!0)},put(e,t,n){return R(e).setBigUint64(t,n,!0),t+8}},ar={len:8,get(e,t){return R(e).getBigInt64(t,!0)},put(e,t,n){return R(e).setBigInt64(t,n,!0),t+8}},or={len:8,get(e,t){return R(e).getBigUint64(t)},put(e,t,n){return R(e).setBigUint64(t,n),t+8}},sr={len:8,get(e,t){return R(e).getBigInt64(t)},put(e,t,n){return R(e).setBigInt64(t,n),t+8}},cr={len:2,get(e,t){return yn.read(e,t,!1,10,this.len)},put(e,t,n){return vn(e,t,n,!1)}},lr={len:2,get(e,t){return yn.read(e,t,!0,10,this.len)},put(e,t,n){return vn(e,t,n,!0)}},ur={len:4,get(e,t){return R(e).getFloat32(t)},put(e,t,n){return R(e).setFloat32(t,n),t+4}},dr={len:4,get(e,t){return R(e).getFloat32(t,!0)},put(e,t,n){return R(e).setFloat32(t,n,!0),t+4}},fr={len:8,get(e,t){return R(e).getFloat64(t)},put(e,t,n){return R(e).setFloat64(t,n),t+8}},pr={len:8,get(e,t){return R(e).getFloat64(t,!0)},put(e,t,n){return R(e).setFloat64(t,n,!0),t+8}},mr={len:10,get(e,t){return gn(e,t,!1)},put(e,t,n){return _n(e,t,n,!1)}},hr={len:10,get(e,t){return gn(e,t,!0)},put(e,t,n){return _n(e,t,n,!0)}},gr=class{constructor(e){this.len=e}get(e,t){}},_r=class{constructor(e){this.len=e}get(e,t){return e.subarray(t,t+this.len)}put(e,t,n){if(n.length!==this.len)throw RangeError(`Expected a value of ${this.len} byte(s), got ${n.length}`);return e.set(n,t),t+this.len}},U=class{constructor(e,t){this.len=e,this.encoding=t}get(e,t=0){return dt(e.subarray(t,t+this.len),this.encoding)}put(e,t,n){let r=ft(n,this.encoding);if(r.length!==this.len)throw RangeError(`Expected an encoded value of ${this.len} byte(s), got ${r.length}`);return e.set(r,t),t+this.len}},vr=class extends U{constructor(e){super(e,`windows-1252`)}}})),yr,br=e((()=>{at(),yr=class{metadata;tokenizer;options;constructor(e,t,n){be(n),this.metadata=e,this.tokenizer=t,this.options=n}readToken(e,t){return tt(this.tokenizer,e,this.options,t)}}}));function xr(e){let t=Object.create(null);for(let{id:n,value:r}of e)(t[n]||=[]).push(r);return t}function Sr(e){let t=Object.create(null);for(let[n,r]of Object.entries(e))t[n]=xr(r);return t}function Cr(e,t,n){return!!(e[t]&1<<n)}function wr(e,t){let n=e.length;if(t===`utf-16le`||t===`utf-16be`){for(let t=0;t+1<n;t+=2)if(e[t]===0&&e[t+1]===0)return t;return n}for(let t=0;t<n;t++)if(e[t]===0)return t;return n}function Tr(e){let t=e.indexOf(`\0`);return t===-1?e:e.substring(0,t)}function Er(e,t,n,r,{keepEmpty:i=!1}={}){if(t.length===0)throw RangeError(`Text separator must not be empty`);let a=0,o=0;for(let n=e.indexOf(t);n>=0;n=e.indexOf(t,o))(i||n>o)&&++a,o=n+t.length;(i||o<e.length)&&++a,r(Math.max(a,1),n);let s=[];o=0;for(let n=e.indexOf(t);n>=0;n=e.indexOf(t,o))(i||n>o)&&s.push(e.slice(o,n)),o=n+t.length;return i||o<e.length?s.push(e.slice(o)):s.length===0&&s.push(``),s}function ei(e){let t=e.length;if(t&1)throw new _e(`Buffer length must be even`);for(let n=0;n<t;n+=2){let t=e[n];e[n]=e[n+1],e[n+1]=t}return e}function ti(e,t){if(e[0]===255&&e[1]===254)return ti(e.subarray(2),t);if(t===`utf-16le`&&e[0]===254&&e[1]===255){if(e.length&1)throw new _e(`Expected even number of octets for 16-bit unicode string`);return ti(ei(e),t)}if(t===`utf-16be`){if(e.length&1)throw new _e(`Expected even number of octets for 16-bit unicode string`);return dt(ei(Uint8Array.from(e)),`utf-16le`)}return dt(e,t)}function ni(e,t,n=!0){let r=``,i=t===`utf-16be`;for(let t=0,a=0;t<=e.length;t=a+2){for(a=t;a+1<e.length&&(e[a]!==0||e[a+1]!==0);)a+=2;a+1>=e.length&&(a=e.length);let o=e.subarray(t,a);for(;o[0]===255&&o[1]===254||o[0]===254&&o[1]===255;)i=o[0]===254,o=o.subarray(2);let s=``;if(i&&o.length&1){if(n)throw new _e(`Expected even number of octets for 16-bit unicode string`);o=o.subarray(0,-1),s=`�`}let c=dt(i?ei(Uint8Array.from(o)):o,`utf-16le`)+s;r+=t===0?c:`\0${c}`}return r}function ri(e){return e=e.replace(/^\x00+/g,``),e=e.replace(/\x00+$/g,``)}function ii(e,t,n,r){let i=t+~~(n/8),a=n%8,o=e[i]&255>>a,s=r+a-8;return s<=0?o>>-s:o*2**s+ii(e,i+1,0,s)}function ai(e,t,n){return ii(e,t,n,1)===1}function oi(e){let t=[];for(let n=0,r=e.length;n<r;n++){let r=Number(e.charCodeAt(n)).toString(16);t.push(r.length===1?`0${r}`:r)}return t.join(` `)}function si(e){return 10*Math.log10(e)}function ci(e){return 10**(e/10)}function li(e){let t=e.trim().match(/^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)\s*(dB)?$/i);if(!t)return;let n=Number(t[1]);if(!Number.isFinite(n))return;let r=t[2]?ci(n):n;if(!(!Number.isFinite(r)||r<0))return{dB:t[2]?n:si(r),ratio:r}}function ui(e){if(e.length===0)throw new _e(`decodeUintBE: empty Uint8Array`);let t=0;for(let n of e)if(t=t*256+n,!Number.isSafeInteger(t))throw new _e(`decodeUintBE: value exceeds Number.MAX_SAFE_INTEGER`);return t}function di(e){let t=``;for(let n of e)t+=n.toString(16).padStart(2,`0`);return t}function fi(e){let t=!1;for(let n=0;n<e.length;){let r=e[n++];if(r<128)continue;let i=r<194||r>244?0:r<224?1:r<240?2:3;if(i===0)return!1;let a=r===224?160:r===240?144:128,o=r===237?159:r===244?143:191;for(let t=0;t<i;++t){let t=e[n++];if(t===void 0||t<a||t>o)return!1;a=128,o=191}t=!0}return t}var pi=e((()=>{cn(),N()})),mi,hi,gi=e((()=>{cn(),N(),pi(),mi=/^[\x21-\x7e©][\x20-\x7e\x00()]{3}/,hi={len:4,get:(e,t)=>{let n=dt(e.subarray(t,t+hi.len),`latin1`);if(!n.match(mi))throw new _e(`FourCC contains invalid characters: ${oi(n)} "${n}"`);return n},put:(e,t,n)=>{let r=ft(n,`latin1`);if(r.length!==4)throw new ve(`Invalid length`);return e.set(r,t),t+4}}}));function _i(e,t,n=0){if(n+t.length>e.length)return!1;for(let r=0;r<t.length;++r){let i=typeof t==`string`?t.charCodeAt(r):t[r];if(e[n+r]!==i)return!1}return!0}function vi(e){return _i(e,`ftyp`,4)?e[0]*16777216+e[1]*65536+e[2]*256+e[3]:0}function yi(e){if(_i(e,[255,216,255]))return`image/jpeg`;if(_i(e,[137,80,78,71,13,10,26,10]))return`image/png`;if(_i(e,`GIF87a`)||_i(e,`GIF89a`))return`image/gif`;if(_i(e,`RIFF`)&&_i(e,`WEBP`,8))return`image/webp`;if(_i(e,`BM`))return`image/bmp`;if(_i(e,[73,73,42,0])||_i(e,[77,77,0,42]))return`image/tiff`}function bi(e){if(_i(e,`ftyp`,4)){if(_i(e,`avif`,8)||_i(e,`avis`,8))return`image/avif`;let t=Math.min(vi(e),e.length);for(let n=16;n+4<=t;n+=4)if(_i(e,`avif`,n)||_i(e,`avis`,n))return`image/avif`}return yi(e)}async function xi(e){let t=new Uint8Array(2048);for(;;){let n;try{n=await e.peekBuffer(t,{mayBeLess:!0})}catch(e){if(!(e instanceof v)||e.maxBufferSize>=t.length)throw e;t=t.subarray(0,e.maxBufferSize);continue}if(n===0||t[0]!==0)return;let r=t.subarray(0,n).findIndex(e=>e!==0);if(await e.ignore(r<0?n:r),r>=0)return}}async function Si(e,t){let n=new Uint8Array(Math.min(wi,t)),r=await e.peekBuffer(n,{mayBeLess:!0});if(r===0)return null;let i=n.subarray(0,r),a=Ci(i,0);if(a)return{type:a};let o=bi(i);if(o)throw new he(`Guessed MIME-type not supported: ${o}`);return{fallbackType:Ci(i)}}function Ci(e,t=10){if(_i(e,`ID3`))return`id3v2`;if(_i(e,`APETAGEX`))return`ape-tag`;if(_i(e,`fLaC`))return`flac`;if(_i(e,`OggS`))return`ogg`;if(_i(e,`RIFF`)&&(_i(e,`WAVE`,8)||_i(e,`AVI `,8))||(_i(e,`RF64`)||_i(e,`BW64`))&&_i(e,`WAVE`,8))return`riff`;if(_i(e,`FORM`)&&(_i(e,`AIFF`,8)||_i(e,`AIFC`,8)))return`aiff`;if(_i(e,`MAC `))return`apev2`;if(_i(e,`wvpk`))return`wavpack`;if(_i(e,`MPCK`)||_i(e,`MP+`))return`musepack`;if(_i(e,`DSD `))return`dsf`;if(_i(e,`FRM8`)&&_i(e,`DSD `,12))return`dsdiff`;if(_i(e,`caff`))return`caf`;if(_i(e,`#!AMR`))return`amr`;if(_i(e,[48,38,178,117,142,102,207,17,166,217,0,170,0,98,206,108]))return`asf`;if(_i(e,[26,69,223,163]))return`matroska`;if(_i(e,`ftyp`,4))return e.length<12||[`avif`,`avis`,`heic`,`heix`,`hevc`,`hevx`,`mif1`,`msf1`].some(t=>_i(e,t,8))?void 0:`mp4`;if(e.length>=8&&Ei.some(t=>_i(e,t,4)))return`mp4`;for(let n=0;n<=t&&n+4<=e.length;++n){if(e[n]!==255)continue;let t=e[n+1],r=e[n+2];if((t&246)==240&&(r&60)<52)return`adts`;if((t&224)==224&&(t&24)!=8&&t&6&&(r&240)!=240&&(r&12)!=12)return`mpeg`}}var wi,Ti,Ei,ea=e((()=>{fe(),N(),wi=16,Ti=`APETAGEX`,Ei=[`ftyp`,`moov`,`mdat`,`wide`,`free`,`skip`,`styp`,`uuid`]}));async function ta(e){if(e.fileInfo.size>=128){let t=new Uint8Array(3);return await e.peekBuffer(t,{position:e.fileInfo.size-128}),na(t,0)}return!1}function na(e,t){return e[t]===84&&e[t+1]===65&&e[t+2]===71}var ra=e((()=>{}));function ia(e){if(e.length>=15){let t=dt(e.subarray(-15),`latin1`);if(t.substring(6)===`LYRICS200`)return Number.parseInt(t.substring(0,6),10)+15}return 0}var aa=e((()=>{cn()}));function oa(e){return{containsHeader:sa(e,31),containsFooter:sa(e,30),isHeader:sa(e,29),readOnly:sa(e,0),dataType:(e&6)>>1}}function sa(e,t){return!!(e&1<<t)}var ca,la,ua,da,fa,pa=e((()=>{W(),gi(),ca={text_utf8:0,binary:1,external_info:2,reserved:3},la={len:52,get:(e,t)=>({ID:hi.get(e,t),version:V.get(e,t+4)/1e3,descriptorBytes:V.get(e,t+8),headerBytes:V.get(e,t+12),seekTableBytes:V.get(e,t+16),headerDataBytes:V.get(e,t+20),apeFrameDataBytes:V.get(e,t+24),apeFrameDataBytesHigh:V.get(e,t+28),terminatingDataBytes:V.get(e,t+32),fileMD5:new _r(16).get(e,t+36)})},ua={len:24,get:(e,t)=>({compressionLevel:B.get(e,t),formatFlags:B.get(e,t+2),blocksPerFrame:V.get(e,t+4),finalFrameBlocks:V.get(e,t+8),totalFrames:V.get(e,t+12),bitsPerSample:B.get(e,t+16),channel:B.get(e,t+18),sampleRate:V.get(e,t+20)})},da={len:32,get:(e,t)=>({ID:new U(8,`ascii`).get(e,t),version:V.get(e,t+8),size:V.get(e,t+12),fields:V.get(e,t+16),flags:oa(V.get(e,t+20))})},fa={len:8,get:(e,t)=>({size:V.get(e,t),flags:oa(V.get(e,t+4))})}})),ma=n({APEv2Parser:()=>ya,APEv2TagParser:()=>ba,ApeContentError:()=>va,tryParseApeHeader:()=>ga});function ha(e,t){return t>=da.len&&da.get(e,t-da.len).ID===`APETAGEX`}function ga(e,t,n){return new ya(e,t,n).tryParseApeHeader()}var _a,va,ya,ba,xa=e((()=>{cn(),fe(),W(),at(),br(),ea(),pi(),ra(),aa(),N(),pa(),_a=`APEv2`,va=class extends ye(`APEv2`){},ya=class e extends yr{static calculateDuration(e){let t=e.totalFrames>1?e.blocksPerFrame*(e.totalFrames-1):0;return(t+=e.finalFrameBlocks)/e.sampleRate}static parseTagFooter(t,n,r){let i=da.get(n,n.length-da.len);if(i.ID!==`APETAGEX`)throw new va(`Unexpected APEv2 Footer ID preamble value`);let a=n.subarray(Math.max(0,n.length-i.size));return new e(t,ue(a,Te(r)),r).parseTags(i)}ape={};async tryParseApeHeader(){if(this.tokenizer.fileInfo.size&&this.tokenizer.fileInfo.size-this.tokenizer.position<da.len)return;let t=await this.tokenizer.peekToken(da);if(t.ID===`APETAGEX`)return await this.tokenizer.ignore(da.len),this.parseTags(t);if(this.tokenizer.fileInfo.size){let t=this.tokenizer.fileInfo.size-this.tokenizer.position;Ee(t,this.options,e=>new va(e));let n=new Uint8Array(t);await this.tokenizer.peekBuffer(n);let r=n.length;if(!ha(n,r)&&r>=128&&na(n,r-128)&&(r-=128,r-=ia(n.subarray(0,r))),ha(n,r))return await this.tokenizer.ignore(r),e.parseTagFooter(this.metadata,n.subarray(0,r),this.options)}}async parse(){let e=await this.tokenizer.readToken(la);if(e.ID!==`MAC `)throw new va(`Unexpected descriptor ID`);this.ape.descriptor=e;let t=e.descriptorBytes-la.len,n=await(t>0?this.parseDescriptorExpansion(t):this.parseHeader());return this.metadata.setAudioOnly(),await this.tokenizer.ignore(n.forwardBytes),this.tryParseApeHeader()}async parseTags(e){if(e.fields>xe(this.options))throw new va(`Tag item count ${e.fields} exceeds entry limit ${xe(this.options)}`);let t=new Uint8Array(256),n=e.size-da.len;for(let r=0;r<e.fields;r++){if(n<fa.len){this.metadata.addWarning(`APEv2 Tag-header: ${e.fields-r} items remaining, but no more tag data to read.`);break}let i=await this.tokenizer.readToken(fa);if(n-=fa.len,i.size>=n)throw new va(`Invalid tag item size: ${i.size}`);let a=await this.tokenizer.peekBuffer(t,{length:Math.min(t.length,n-i.size),mayBeLess:!0}),o=t.subarray(0,a).indexOf(0);if(o===-1)throw new va(`Unterminated tag item key`);let s=await this.tokenizer.readToken(new U(o,`ascii`));if(await this.tokenizer.ignore(1),n-=s.length+1,this.tokenizer.fileInfo.size!==void 0&&i.size>this.tokenizer.fileInfo.size-this.tokenizer.position)throw new va(`Invalid tag item size: ${i.size}`);switch(n-=i.size,i.flags.dataType){case ca.text_utf8:{let e=dt(await this.readTagValue(i.size),`utf-8`),t=1;for(let n=e.indexOf(`\0`);n>=0;n=e.indexOf(`\0`,n+1))++t;if(t>xe(this.options))throw new va(`Text value count ${t} exceeds entry limit ${xe(this.options)}`);let n=e.split(/\x00/g);await Promise.all(n.map(e=>this.metadata.addTag(_a,s,e)));break}case ca.binary:if(this.options.skipCovers)await this.tokenizer.ignore(i.size);else{let e=await this.readTagValue(i.size);o=wr(e);let t=dt(e.subarray(0,o),`utf-8`),n=e.subarray(o+1);await this.metadata.addTag(_a,s,{description:t,data:n})}break;case ca.external_info:await this.tokenizer.ignore(i.size);break;case ca.reserved:this.metadata.addWarning(`APEv2 header declares a reserved datatype for "${s}"`),await this.tokenizer.ignore(i.size)}}}async readTagValue(e){return F(this.tokenizer,e,this.options,void 0,e=>new va(e))}async parseDescriptorExpansion(e){return await this.tokenizer.ignore(e),this.parseHeader()}async parseHeader(){let t=await this.tokenizer.readToken(ua);if(this.metadata.setFormat(`lossless`,!0),this.metadata.setFormat(`container`,`Monkey's Audio`),this.metadata.setFormat(`codec`,`Monkey's Audio`),this.metadata.setFormat(`bitsPerSample`,t.bitsPerSample),this.metadata.setFormat(`sampleRate`,t.sampleRate),this.metadata.setFormat(`numberOfChannels`,t.channel),this.metadata.setFormat(`duration`,e.calculateDuration(t)),!this.ape.descriptor)throw new va(`Missing APE descriptor`);return{forwardBytes:this.ape.descriptor.seekTableBytes+this.ape.descriptor.headerDataBytes+this.ape.descriptor.apeFrameDataBytes+this.ape.descriptor.terminatingDataBytes}}},ba=class extends ya{async parse(){let e=await this.tokenizer.readToken(da);if(e.ID!==`APETAGEX`||e.version!==2e3||!e.flags.isHeader||e.size<da.len)throw new va(`Invalid leading APEv2 tag header`);let t=this.tokenizer.position+e.size-da.len,n=this.tokenizer.fileInfo.size;if(n!==void 0&&t>n)throw new va(`Leading APEv2 tag exceeds file size`);await this.parseTags(e);let r=t-this.tokenizer.position;if(r>0&&await this.tokenizer.ignore(r)!==r)throw new va(`Truncated leading APEv2 tag`);let i=new Uint8Array(da.len);if(await this.tokenizer.peekBuffer(i,{mayBeLess:!0})===da.len){let t=da.get(i,0);t.ID===e.ID&&!t.flags.isHeader&&t.version===e.version&&t.size===e.size&&t.fields===e.fields&&await this.tokenizer.ignore(da.len)}}}})),Sa,Ca,wa,Ta,Ea=e((()=>{fe(),W(),xa(),br(),pi(),ra(),Sa=`Blues,Classic Rock,Country,Dance,Disco,Funk,Grunge,Hip-Hop,Jazz,Metal,New Age,Oldies,Other,Pop,R&B,Rap,Reggae,Rock,Techno,Industrial,Alternative,Ska,Death Metal,Pranks,Soundtrack,Euro-Techno,Ambient,Trip-Hop,Vocal,Jazz+Funk,Fusion,Trance,Classical,Instrumental,Acid,House,Game,Sound Clip,Gospel,Noise,Alt. Rock,Bass,Soul,Punk,Space,Meditative,Instrumental Pop,Instrumental Rock,Ethnic,Gothic,Darkwave,Techno-Industrial,Electronic,Pop-Folk,Eurodance,Dream,Southern Rock,Comedy,Cult,Gangsta Rap,Top 40,Christian Rap,Pop/Funk,Jungle,Native American,Cabaret,New Wave,Psychedelic,Rave,Showtunes,Trailer,Lo-Fi,Tribal,Acid Punk,Acid Jazz,Polka,Retro,Musical,Rock & Roll,Hard Rock,Folk,Folk/Rock,National Folk,Swing,Fast-Fusion,Bebob,Latin,Revival,Celtic,Bluegrass,Avantgarde,Gothic Rock,Progressive Rock,Psychedelic Rock,Symphonic Rock,Slow Rock,Big Band,Chorus,Easy Listening,Acoustic,Humour,Speech,Chanson,Opera,Chamber Music,Sonata,Symphony,Booty Bass,Primus,Porn Groove,Satire,Slow Jam,Club,Tango,Samba,Folklore,Ballad,Power Ballad,Rhythmic Soul,Freestyle,Duet,Punk Rock,Drum Solo,A Cappella,Euro-House,Dance Hall,Goa,Drum & Bass,Club-House,Hardcore,Terror,Indie,BritPop,Negerpunk,Polsk Punk,Beat,Christian Gangsta Rap,Heavy Metal,Black Metal,Crossover,Contemporary Christian,Christian Rock,Merengue,Salsa,Thrash Metal,Anime,JPop,Synthpop,Abstract,Art Rock,Baroque,Bhangra,Big Beat,Breakbeat,Chillout,Downtempo,Dub,EBM,Eclectic,Electro,Electroclash,Emo,Experimental,Garage,Global,IDM,Illbient,Industro-Goth,Jam Band,Krautrock,Leftfield,Lounge,Math Rock,New Romantic,Nu-Breakz,Post-Punk,Post-Rock,Psytrance,Shoegaze,Space Rock,Trop Rock,World Music,Neoclassical,Audiobook,Audio Theatre,Neue Deutsche Welle,Podcast,Indie Rock,G-Funk,Dubstep,Garage Rock,Psybient`.split(`,`),Ca={len:128,get:(e,t)=>{if(!na(e,t))return null;let n=z.get(e,t+125),r=z.get(e,t+126),i=n===0&&r!==0;return{title:new wa(30).get(e,t+3),artist:new wa(30).get(e,t+33),album:new wa(30).get(e,t+63),year:new wa(4).get(e,t+93),comment:new wa(i?28:30).get(e,t+97),track:i?r:void 0,genre:z.get(e,t+127)}}},wa=class{len;stringType;constructor(e){this.len=e,this.stringType=new U(e,`latin1`)}get(e,t){let n=this.stringType.get(e,t);return n=Tr(n),(n=n.trim()).length>0?n:void 0}},Ta=class e extends yr{apeHeader;constructor(e,t,n){super(e,t,n),this.apeHeader=n.apeHeader}static getGenre(e){if(e<Sa.length)return Sa[e]}async parse(){if(!this.tokenizer.fileInfo.size)return;this.apeHeader&&M(this.tokenizer)&&(this.tokenizer.position<=this.apeHeader.offset||!this.metadata.native.APEv2)&&(this.tokenizer.setPosition(this.apeHeader.offset),await new ya(this.metadata,this.tokenizer,this.options).parseTags(this.apeHeader.footer));let t=this.tokenizer.fileInfo.size-Ca.len;if(this.tokenizer.position>t)return;if(this.options.hasID3v1===!1&&M(this.tokenizer)){this.tokenizer.setPosition(this.tokenizer.fileInfo.size);return}let n=await this.tokenizer.readToken(Ca,t);if(n){for(let e of[`title`,`artist`,`album`,`comment`,`track`,`year`])n[e]&&n[e]!==``&&await this.addTag(e,n[e]);let t=e.getGenre(n.genre??255);t&&await this.addTag(`genre`,t)}}async addTag(e,t){await this.metadata.addTag(`ID3v1`,e,t)}}}));function eo(e){return ro[e]}function to(e,t,n){if(!Number.isSafeInteger(t)||!Number.isSafeInteger(n)||t<0||n<0||t+n>e.length)throw RangeError(`Cannot read ${n} byte(s) at offset ${t} from a ${e.length}-byte buffer`)}var no,ro,io,ao=e((()=>{ro=no={0:`Other`,1:`32x32 pixels 'file icon' (PNG only)`,2:`Other file icon`,3:`Cover (front)`,4:`Cover (back)`,5:`Leaflet page`,6:`Media (e.g. label side of CD)`,7:`Lead artist/lead performer/soloist`,8:`Artist/performer`,9:`Conductor`,10:`Band/Orchestra`,11:`Composer`,12:`Lyricist/text writer`,13:`Recording Location`,14:`During recording`,15:`During performance`,16:`Movie/video screen capture`,17:`A bright coloured fish`,18:`Illustration`,19:`Band/artist logotype`,20:`Publisher/Studio logotype`},io={len:4,get(e,t){return to(e,t,io.len),e[t+3]&127|e[t+2]<<7|e[t+1]<<14|e[t]<<21},put(e,t,n){if(to(e,t,io.len),!Number.isSafeInteger(n)||n<0||n>0xfffffff)throw RangeError(`Sync-safe integer must be between 0 and 268435455, got ${n}`);return e[t]=n>>>21&127,e[t+1]=n>>>14&127,e[t+2]=n>>>7&127,e[t+3]=n&127,t+io.len}}})),oo,so,co,lo,uo,fo,po=e((()=>{W(),pi(),ao(),oo={other:0,lyrics:1,text:2,movement_part:3,events:4,chord:5,trivia_pop:6},so={notSynchronized:0,mpegFrameNumber:1,milliseconds:2},co={len:10,get:(e,t)=>({fileIdentifier:new U(3,`ascii`).get(e,t),version:{major:wn.get(e,t+3),revision:wn.get(e,t+4)},flags:{unsynchronisation:Cr(e,t+5,7),isExtendedHeader:Cr(e,t+5,6),expIndicator:Cr(e,t+5,5),footer:Cr(e,t+5,4)},size:io.get(e,t+6)})},lo={len:1,get:(e,t)=>{switch(e[t]){case 0:return{encoding:`latin1`};case 1:return{encoding:`utf-16le`,bom:!0};case 2:return{encoding:`utf-16be`,bom:!1};default:return{encoding:`utf8`,bom:!1}}}},uo={len:4,get:(e,t)=>{let n=new U(3,`latin1`).get(e,t+1);return{encoding:lo.get(e,t),.../^[a-zA-Z]{3}$/.test(n)&&n.toUpperCase()!==`XXX`?{language:n}:{}}}},fo={len:6,get:(e,t)=>({...uo.get(e,t),timeStampFormat:z.get(e,t+4),contentType:z.get(e,t+5)})}}));function mo(e){if(e[3]!==`\0`)return e;let t=e.slice(0,3);return ho[t]??go[t]??e}var ho,go,_o=e((()=>{ho={BUF:`RBUF`,CNT:`PCNT`,CRA:`AENC`,ETC:`ETCO`,GEO:`GEOB`,MCI:`MCDI`,MLL:`MLLT`,REV:`RVRB`,SLT:`SYLT`,STC:`SYTC`,TBP:`TBPM`,TDY:`TDLY`,TFT:`TFLT`,TKE:`TKEY`,TLE:`TLEN`,TMT:`TMED`,TOA:`TOPE`,TOF:`TOFN`,TOL:`TOLY`,TP4:`TPE4`,TRC:`TSRC`,TXX:`TXXX`,UFI:`UFID`,WAF:`WOAF`,WAS:`WOAS`,WCM:`WCOM`,WPB:`WPUB`,WXX:`WXXX`},go={GP1:`GRP1`,IPL:`IPLS`,PCS:`PCST`,TAL:`TALB`,TCM:`TCOM`,TCO:`TCON`,TCP:`TCMP`,TCR:`TCOP`,TDA:`TDAT`,TEN:`TENC`,TIM:`TIME`,TLA:`TLAN`,TOR:`TORY`,TOT:`TOAL`,TP1:`TPE1`,TP2:`TPE2`,TP3:`TPE3`,TPA:`TPOS`,TPB:`TPUB`,TRK:`TRCK`,TS2:`TSO2`,TSA:`TSOA`,TSC:`TSOC`,TSP:`TSOP`,TSS:`TSSE`,TST:`TSOT`,TT1:`TIT1`,TT2:`TIT2`,TT3:`TIT3`,TXT:`TEXT`,TYE:`TYER`,ULT:`USLT`,WAR:`WOAR`,WCP:`WCOP`,WFD:`WFED`}}));function vo(e){switch(e){case 2:return 6;case 3:case 4:return 10;default:throw Eo(e)}}function yo(e,t){return t===3?{status:{tag_alter_preservation:Cr(e,0,7),file_alter_preservation:Cr(e,0,6),read_only:Cr(e,0,5)},format:{compression:Cr(e,1,7),encryption:Cr(e,1,6),grouping_identity:Cr(e,1,5),unsynchronisation:!1,data_length_indicator:!1}}:{status:{tag_alter_preservation:Cr(e,0,6),file_alter_preservation:Cr(e,0,5),read_only:Cr(e,0,4)},format:{grouping_identity:Cr(e,1,6),compression:Cr(e,1,3),encryption:Cr(e,1,2),unsynchronisation:Cr(e,1,1),data_length_indicator:Cr(e,1,0)}}}function bo(e){let t=0,n=0;for(;t<e.length-1;)t!==n&&(e[n]=e[t]),t+=e[t]===255&&e[t+1]===0?2:1,n++;return t<e.length&&(e[n++]=e[t]),e.subarray(0,n)}function xo(e,t,n){if(!t)return e;let{format:r}=t;r.unsynchronisation&&(e=bo(e));let i=n===3?r.compression:r.data_length_indicator;return e.subarray(+!!r.grouping_identity+ +!!r.encryption+(i?4:0))}function So(e,t,n){switch(t){case 2:return wo(e,t,n);case 3:case 4:return To(e,t,n);default:throw Eo(t)}}function Co(e,t){return e[t]&127}function wo(e,t,n){let r={id:String.fromCharCode(Co(e,0),Co(e,1),Co(e,2)),length:e[3]<<16|e[4]<<8|e[5]};return ts.test(r.id)||n.addWarning(`Invalid ID3v2.${t} frame-header-ID: ${r.id}`),r}function To(e,t,n){let r={id:String.fromCharCode(Co(e,0),Co(e,1),Co(e,2),Co(e,3)),length:t===4?io.get(e,4):e[4]*16777216+(e[5]<<16|e[6]<<8|e[7]),flags:yo(e.subarray(8,10),t)};return ns.test(r.id)||(n.addWarning(`Invalid ID3v2.${t} frame-header-ID: ${r.id}`),t===3&&(r.id=mo(r.id))),r}function Eo(e){throw new vs(`Unexpected majorVer: ${e}`)}var es,ts,ns,rs=e((()=>{cn(),W(),pi(),bs(),po(),_o(),es=class{data;paddingStart;frameSequences=new Map;examinationsLeft;constructor(e,t){this.data=e,this.examinationsLeft=4*t}getFrameLength(e,t,n){let r=H.get(t,4);if(r===n)return n;if(t.subarray(4,8).some(e=>e&128))return r;let i=e+n,a=e+r,o=this.isFrameSequence(i),s=this.isFrameSequence(a);return o?n:s&&o===!1||this.frameLengthsAt(i)===void 0&&this.frameLengthsAt(a)?r:n}isFrameSequence(e){let t=this.frameSequences,n=[e];for(;n.length>0;){let e=n[n.length-1];if(!t.has(e)){if(this.examinationsLeft<=0)return;this.examinationsLeft--;let r=this.frameLengthsAt(e);if(typeof r==`object`){let i=r.map(t=>e+10+t),a=i.find(e=>!t.has(e));if(a!==void 0&&!i.some(e=>t.get(e))){n.push(a);continue}t.set(e,i.some(e=>t.get(e)))}else t.set(e,r===!0)}n.pop()}return t.get(e)}frameLengthsAt(e){let t=this.data;if(e>=t.length)return e===t.length||void 0;if(t[e]===0)return e>=this.getPaddingStart()||void 0;if(e+10>t.length||!/^[A-Z0-9]{4}$/.test(dt(t.subarray(e,e+4),`ascii`)))return;let n=t.length-e-10,r=[H.get(t,e+4)];if(!t.subarray(e+4,e+8).some(e=>e&128)){let n=io.get(t,e+4);n!==r[0]&&r.push(n)}let i=r.filter(e=>e<=n);return i.length>0?i:void 0}getPaddingStart(){if(this.paddingStart===void 0){let e=this.data.length;for(;e>0&&this.data[e-1]===0;)e--;this.paddingStart=e}return this.paddingStart}},ts=/^[A-Z0-9]{3}$/,ns=/^[A-Z0-9]{4}$/})),is,as=e((()=>{W(),is={len:16,get:(e,t)=>{let n=H.get(e,t+8),r=H.get(e,t+12);return{startTime:H.get(e,t),endTime:H.get(e,t+4),startOffset:n===0xffffffff?void 0:n,endOffset:r===0xffffffff?void 0:r}}}}));function os(e){return new U(e.length,fs).get(e,0)}function ss(e,t=L){let n=[],r=e=>{if(n.length>=t)throw new ys(`TCON value count ${n.length+1} exceeds entry limit ${t}`);n.push(e)},i=/\s*\((\d*|RX|CR)\)/y,a=0;for(let t=i.exec(e);t;t=i.exec(e)){a=i.lastIndex;let e=cs(t[1]);e&&r(e)}let o=e.slice(a).trim();return o.startsWith(`((`)&&(o=o.slice(1)),a===0&&/^\d+$/.test(o)&&(o=cs(o)??o),o&&r(o),n}function cs(e){return e===`RX`?`Remix`:e===`CR`?`Cover`:Sa[Number.parseInt(e,10)]}function ls(e,t,n){return us(e,t)?n??(gs.has(e)||e.startsWith(`TX`)&&t.toUpperCase()===`ALBUMARTISTS`?``:`/`):``}function us(e,t=``){return ms.has(e)||(e===`TXXX`||e===`TXX`)&&hs.has(t.toUpperCase())}function ds(e){throw new vs(`Unexpected majorVer: ${e}`)}var fs,ps,ms,hs,gs,_s,vs,ys,bs=e((()=>{W(),at(),pi(),Ea(),N(),rs(),as(),po(),fs=`latin1`,ps={encoding:fs,bom:!1},ms=new Set([`TPE1`,`TPE2`,`TPE3`,`TPE4`,`TCOM`,`TEXT`,`TOLY`,`TOPE`,`TP1`,`TCM`,`TXT`,`TOA`,`TOL`,`TSRC`,`IPL`,`IPLS`]),hs=new Set([`ARTISTS`,`ALBUMARTISTS`,`MUSICBRAINZ ARTIST ID`,`MUSICBRAINZ COMPOSER ID`,`MUSICBRAINZ ORIGINAL ARTIST ID`,`MUSICBRAINZ ALBUM ARTIST ID`,`MUSICBRAINZ ALBUM TYPE`,`ISRC`]),gs=new Set([`TPE2`,`TPE3`,`TPE4`,`TP1`,`TCM`,`TXT`,`TOA`,`TOL`]),_s=class e{maxEntries;id3v23Separator;embeddedFrameDepth=0;embeddedEntries=0;major;warningCollector;constructor(e,t,n=L,r){this.maxEntries=n,this.id3v23Separator=r,this.major=e,this.warningCollector=t}validateTextValues=(e,t)=>{if(e>this.maxEntries)throw new ys(`${t} value count ${e} exceeds entry limit ${this.maxEntries}`)};readData(t,n,r){if(this.embeddedFrameDepth===0&&(this.embeddedEntries=0),t.length===0){if(n===`CHAP`||n===`CTOC`)throw new vs(`Truncated ${n} header`);this.warningCollector.addWarning(`id3v2.${this.major} header has empty tag type=${n}`);return}let{encoding:i,bom:a}=lo.get(t,0),o=t.length,s=0,c=[],l=e.getNullTerminatorLength(i),u;switch(n!==`TXXX`&&n!==`TXX`&&n[0]===`T`?`T*`:n){case`T*`:case`GRP1`:case`GP1`:case`IPL`:case`IPLS`:case`MVIN`:case`MVNM`:case`PCS`:case`PCST`:{let r;try{r=e.trimNullPadding(e.decodeText(t.subarray(1),i))}catch(e){if(e instanceof Error){this.warningCollector.addWarning(`id3v2.${this.major} type=${n} header has invalid string value: ${e.message}`);break}throw e}switch(n){case`TMCL`:case`TIPL`:case`IPL`:case`IPLS`:c=this.functionList(this.splitValue(n,r));break;case`TRK`:case`TRCK`:case`TPOS`:case`TIT1`:case`TIT2`:case`TIT3`:c=r;break;case`TCOM`:case`TEXT`:case`TOLY`:case`TOPE`:case`TPE1`:case`TPE2`:case`TPE3`:case`TPE4`:case`TSRC`:c=this.splitValue(n,r);break;case`TCO`:case`TCON`:{let e=[];for(let t of this.splitValue(n,r))for(let n of ss(t,this.maxEntries))this.validateTextValues(e.length+1,`TCON`),e.push(n);c=e;break}case`PCS`:case`PCST`:c=this.major>=4?this.splitValue(n,r):[r],c=Array.isArray(c)&&c[0]===``?1:0;break;default:c=this.splitValue(n,r)}break}case`TXX`:case`TXXX`:{let r,a;try{let n=e.readIdentifierAndData(t.subarray(1),i);r=n.id,a=e.trimNullPadding(e.decodeText(n.data,i))}catch(e){this.warningCollector.addWarning(`id3v2.${this.major} type=${n} header has invalid string value: ${e.message}`),c=null;break}c={description:r,text:this.splitValue(n,a,r)};break}case`PIC`:case`APIC`:if(r){let n={};switch(t=t.subarray(1),this.major){case 2:n.format=ti(t.subarray(0,3),`latin1`),t=t.subarray(3);break;case 3:case 4:u=wr(t,fs),n.format=ti(t.subarray(0,u),fs),t=t.subarray(u+1);break;default:throw ds(this.major)}n.format=e.fixPictureMimeType(n.format),n.type=no[t[0]],t=t.subarray(1),u=wr(t,i),n.description=ti(t.subarray(0,u),i),t=t.subarray(u+l),n.data=t,c=n}break;case`CNT`:case`PCNT`:c=ui(t);break;case`SYLT`:{if(t.length<fo.len){this.warningCollector.addWarning(`id3v2.${this.major} type=${n} frame has a truncated header`);break}let r=fo.get(t,0);t=t.subarray(fo.len);let i={descriptor:``,...r.language===void 0?{}:{language:r.language},contentType:r.contentType,timeStampFormat:r.timeStampFormat,syncText:[]},a=!1;for(;t.length>0;){let o=e.readNullTerminatedString(t,r.encoding);if(t=t.subarray(o.len),a){if(t.length<H.len){this.warningCollector.addWarning(`id3v2.${this.major} type=${n} frame has a truncated timestamp`);break}this.validateTextValues(i.syncText.length+1,`SYLT`);let e=H.get(t,0);t=t.subarray(H.len),i.syncText.push({text:o.text,timestamp:e})}else i.descriptor=o.text,a=!0}c=i;break}case`ULT`:case`USLT`:case`COM`:case`COMM`:{let n=uo.get(t,s);s+=uo.len;let r=e.readNullTerminatedString(t.subarray(s),n.encoding);s+=r.len;let i=e.readNullTerminatedString(t.subarray(s),n.encoding);c={...n.language===void 0?{}:{language:n.language},descriptor:r.text,text:i.text};break}case`UFID`:{let n=e.readIdentifierAndData(t,fs);c={owner_identifier:n.id,identifier:n.data};break}case`PRIV`:{let n=e.readIdentifierAndData(t,fs);c={owner_identifier:n.id,data:n.data};break}case`POPM`:{t=t.subarray(s);let r=e.readNullTerminatedString(t,ps),i=r.text;if((t=t.subarray(r.len)).length===0){this.warningCollector.addWarning(`id3v2.${this.major} type=${n} POPM frame missing rating byte`),c={email:i,rating:0,counter:void 0};break}let a=z.get(t,0),o=t.subarray(z.len);c={email:i,rating:a,counter:o.length>0?ui(o):void 0};break}case`GEOB`:{let n=lo.get(t,0);t=t.subarray(1);let r=e.readNullTerminatedString(t,ps),i=r.text;t=t.subarray(r.len);let a=e.readNullTerminatedString(t,n),o=a.text;t=t.subarray(a.len);let s=e.readNullTerminatedString(t,n),l=s.text;t=t.subarray(s.len),c={type:i,filename:o,description:l,data:t};break}case`WAF`:case`WAR`:case`WAS`:case`WCM`:case`WCP`:case`WPB`:case`WCOM`:case`WCOP`:case`WOAF`:case`WOAR`:case`WOAS`:case`WORS`:case`WPAY`:case`WPUB`:c=e.readNullTerminatedString(t,ps).text;break;case`WXX`:case`WXXX`:{let n=lo.get(t,0);t=t.subarray(1);let r=e.readNullTerminatedString(t,n),i=r.text;t=t.subarray(r.len),c={description:i,url:e.trimNullPadding(ti(t,fs))};break}case`WFD`:case`WFED`:c=t[0]<=3?e.readNullTerminatedString(t.subarray(1),{encoding:i,bom:a}).text:e.readNullTerminatedString(t,ps).text;break;case`MCDI`:c=t.subarray(0,o);break;case`CHAP`:if((u=t.indexOf(0))<0)throw new vs(`Missing CHAP element ID terminator`);if(o-u-1<is.len)throw new vs(`Truncated CHAP header`);c={label:os(t.subarray(0,u)),info:is.get(t,u+1),frames:this.readEmbeddedFrames(t,u+1+is.len,r)};break;case`CTOC`:{let e=t.indexOf(0);if(e<0)throw new vs(`Missing CTOC element ID terminator`);if(o-e-1<2)throw new vs(`Truncated CTOC header`);let n=os(t.subarray(0,e));s=e+1;let i=z.get(t,s++),a=!!(i&2),l=!!(i&1),u=z.get(t,s++),d=[];for(let e=0;e<u;e++){let e=t.indexOf(0,s);if(e<0)throw new vs(`Truncated CTOC child element ID`);let n=os(t.subarray(s,e));d.push(n),s=e+1}c={label:n,flags:{topLevel:a,ordered:l},childElementIds:d,frames:this.readEmbeddedFrames(t,s,r)}}}return c}readEmbeddedFrames(e,t,n){let r=new Map,i=vo(this.major);for(;t<e.length;){if(e.length-t<i)throw new vs(`Truncated embedded ID3v2 frame header`);let a=So(e.subarray(t),this.major,this.warningCollector);if(t+=i,a.length>e.length-t)throw new vs(`Embedded ID3v2 frame ${a.id} size ${a.length} exceeds remaining chapter data`);if(this.validateTextValues(r.size+1,`Embedded frame`),this.embeddedFrameDepth>=32)throw new vs(`Embedded ID3v2 frame nesting exceeds limit 32`);let o=e.subarray(t,t+a.length);if(a.flags?.format.compression||a.flags?.format.encryption){this.warningCollector.addWarning(`Compressed or encrypted embedded ID3v2 frame ${a.id} skipped`),t+=a.length;continue}++this.embeddedFrameDepth;let s=this.embeddedEntries,c;try{c=this.readData(xo(o,a.flags,this.major),a.id,n)}finally{--this.embeddedFrameDepth}t+=a.length,this.embeddedEntries=s+Ce(c);let l=Math.max(this.maxEntries,L);if(this.embeddedEntries>l)throw new ys(`Embedded frame value count exceeds limit ${l}`);r.set(a.id,c)}return r}static readNullTerminatedString(t,n){let r=t.length,i=wr(t,n.encoding);return i>=r?{text:ti(t,n.encoding),len:r}:{text:ti(t.subarray(0,i),n.encoding),len:i+e.getNullTerminatorLength(n.encoding)}}static fixPictureMimeType(e){switch(e=e.toLocaleLowerCase()){case`jpg`:return`image/jpeg`;case`png`:return`image/png`}return e}functionList(t){let n=new Map;for(let r=0;r<t.length;r+=2){let i=t[r],a=t[r+1];if(i===void 0||a===void 0)break;let o=Er(a,`,`,`people-list`,this.validateTextValues,{keepEmpty:!0});n.set(i,(n.get(i)??[]).concat(e.trimArray(o)))}return Object.fromEntries(n)}splitValue(t,n,r=``){let i;if(this.major<4){if((i=Er(n,`\0`,t,this.validateTextValues,{keepEmpty:!0})).length>1)t!==`IPL`&&t!==`IPLS`&&this.warningCollector.addWarning(`ID3v2.${this.major} ${t} uses non standard null-separator.`);else{let e=ls(t,r,this.id3v23Separator);e!==``&&(i=Er(n,e,t,this.validateTextValues,{keepEmpty:!0}))}}else i=Er(n,`\0`,t,this.validateTextValues,{keepEmpty:!0});return e.trimArray(i)}static trimArray(t){return t.map(t=>e.trimNullPadding(t).trim())}static trimNullPadding(e){let t=e.length;for(;t>0&&e.charCodeAt(t-1)===0;)t--;return t===e.length?e:e.slice(0,t)}static readIdentifierAndData(t,n){let r=e.readNullTerminatedString(t,{encoding:n,bom:!1});return{id:r.text,data:t.subarray(r.len)}}static decodeText(e,t){return t===`utf-16le`||t===`utf-16be`?ni(e,t):ti(e,t)}static getNullTerminatorLength(e){return e.startsWith(`utf-16`)?2:1}},vs=class extends ye(`id3v2`){},ys=class extends vs{}}));async function xs(e,t){if(typeof DecompressionStream>`u`)throw Error(`this runtime cannot decompress`);if(t.left<=0)throw Error(Cs);let n=new Blob([new Uint8Array(e)]).stream().pipeThrough(new DecompressionStream(`deflate`)).getReader(),r=[],i=0;try{for(;;){let{done:e,value:a}=await n.read();if(e)break;if((i+=a.length)>t.left)throw await n.cancel(),Error(Cs);r.push(a)}}catch(n){throw t.left-=e.length*Ss,n}t.left-=i;let a=new Uint8Array(i),o=0;for(let e of r)a.set(e,o),o+=e.length;return a}var Ss,Cs,ws=e((()=>{Ss=1032,Cs=`decompressed data exceeds allocation limit`}));function Ts({id:e,value:t,skipped:n}){if(n||nc.has(e))return;if(!Object.hasOwn(tc,e))return e;if(typeof t!=`object`||!t||Array.isArray(t))return;let r=t,i=tc[e].map(e=>{let t=String(r[e]??``);return e===`description`||e===`descriptor`?t.toLowerCase():t});return JSON.stringify([e,...i])}function Es({id:e,value:t}){let n=t;if(typeof t==`object`&&t){if([`IPL`,`IPLS`,`TIPL`,`TMCL`].includes(e))return Object.keys(t).length===0;`syncText`in t?n=t.syncText:`text`in t?n=t.text:`url`in t&&(n=t.url)}return n===``||Array.isArray(n)&&n.every(e=>e===``)}function ec(e){if(e.length===1)return e[0];let t=e.map(e=>e.map(Ts)),n=new Map;e.forEach((e,r)=>{e.forEach((e,i)=>{let a=t[r][i];if(a!==void 0){let t=Es(e);t&&n.has(a)||n.set(a,{tag:r,empty:t})}})});let r=n.get(`TYER`);return e.flatMap((e,i)=>e.filter((e,a)=>{let o=t[i][a];return(o===`TDAT`||o===`TIME`)&&r&&!r.empty&&i<r.tag?!1:o===void 0||n.get(o)?.tag===i}))}var tc,nc,rc=e((()=>{tc={APIC:[`type`,`description`],CHAP:[`label`],COMM:[`language`,`descriptor`],CTOC:[`label`],GEOB:[`description`],POPM:[`email`],PRIV:[`owner_identifier`],SYLT:[`language`,`descriptor`],TXXX:[`description`],UFID:[`owner_identifier`],USLT:[`language`,`descriptor`],WXXX:[`description`],COM:[`language`,`descriptor`],PIC:[`type`,`description`],TXX:[`description`],ULT:[`language`,`descriptor`],WXX:[`description`]},nc=new Set([`AENC`,`COMR`,`ENCR`,`EQU2`,`GRID`,`LINK`,`RVA2`,`SIGN`,`USER`])})),ic=n({ID3v2Parser:()=>sc});function ac({flags:e}){let t=e?.format;return t!==void 0&&(t.grouping_identity||t.compression||t.encryption||t.unsynchronisation||t.data_length_indicator)}function oc(e){throw new vs(`Unexpected majorVer: ${e}`)}var sc,cc=e((()=>{W(),at(),br(),ws(),rc(),rs(),bs(),po(),sc=class e extends yr{static removeUnsyncBytes=bo;static readFrameData(e,t,n,r,i,a,o){let s=new _s(n,i,a,o);switch(n){case 2:case 3:case 4:return s.readData(e,t.id,r);default:throw oc(n)}}static makeDescriptionTagName(e,t){return e+(t?`:${t}`:``)}id3Header;headerType;tags=new Map;entryCount=0;chapterMajor;async parse(){await this.readTag(),await this.addTags()}async readTag(){let e=await this.tokenizer.readToken(co);if(e.fileIdentifier!==`ID3`)throw new vs(`expected ID3-header file-identifier 'ID3' was not found`);let t=this.tokenizer.fileInfo.size;if(t!==void 0){let n=t-this.tokenizer.position;if(e.size>n)throw new vs(`ID3v2 tag size ${e.size} exceeds remaining file size ${n}`)}this.id3Header=e;let{major:n}=e.version,r=await this.parseId3Data(e.size);r.some(({id:e})=>e===`CHAP`)&&(this.chapterMajor=n);let i=this.tags.get(n);i?i.push(r):this.tags.set(n,[r]),e.version.major===4&&e.flags.footer&&await this.tokenizer.ignore(10)}async addTags(){for(let[e,t]of this.tags){let n=ec(t);this.headerType=`ID3v2.${e}`,await this.addFrames(n),e===3&&await this.mapRecordingDate(n);let r=n.findLast(e=>e.id===`TDRL`)?.value;Array.isArray(r)&&r.at(-1)&&await this.metadata.postMap(this.headerType,{id:`releaseDate`,value:r.at(-1)}),e===this.chapterMajor&&this.metadata.setFormat(`chapters`,this.mapId3v2Chapters(this.metadata.native[this.headerType]))}this.tags.clear()}static getExtendedHeaderSize(e,t){if(e.length<H.len)throw new vs(`ID3v2 extended header size field exceeds tag boundary`);let n=t===4?io.get(e,0):H.get(e,0)+4;if(n<(t===4?6:10)||n>e.length)throw new vs(`Invalid ID3v2 extended header size: ${n}`);return n}async parseId3Data(e){let t=await F(this.tokenizer,e,this.options,void 0,e=>new vs(e));return this.parseMetadata(t)}async addFrames(e){for(let t of e)switch(t.id){case`TXX`:case`TXXX`:t.value&&await this.handleTag(t,t.value.text,()=>t.value.description);break;default:await(Array.isArray(t.value)?Promise.all(t.value.map(e=>this.addTag(t.id,e))):this.addTag(t.id,t.value))}}async mapRecordingDate(e){let t=t=>e.findLast(e=>e.id===t&&e.value.at(-1))?.value?.at(-1),n=e.findLast(e=>e.id===`TXXX`&&e.value.description.toUpperCase()===`DISCOGS_RELEASED`&&e.value.text.at(-1)),r=t(`TDRC`)??t(`TDRV`)??n?.value?.text.at(-1);if(r){await this.metadata.postMap(this.headerType,{id:`date`,value:r});return}let i=t(`TYER`);if(!i||!/^\d{4}$/.test(i))return;let a=i,o=t(`TDAT`);if(o&&/^\d{4}$/.test(o)){let e=Number(o.slice(0,2)),n=Number(o.slice(2)),r=Number(i),s=[31,r%4==0&&(r%100!=0||r%400==0)?29:28,31,30,31,30,31,31,30,31,30,31];if(e>=1&&e<=s[n-1]){a+=`-${o.slice(2)}-${o.slice(0,2)}`;let e=t(`TIME`);e&&/^([01]\d|2[0-3])[0-5]\d$/.test(e)&&(a+=`T${e.slice(0,2)}:${e.slice(2)}`)}}await this.metadata.postMap(this.headerType,{id:`date`,value:a})}async handleTag(t,n,r,i=e=>e){await Promise.all(n.map(n=>this.addTag(e.makeDescriptionTagName(t.id,r(n)),i(n))))}async addTag(e,t){await this.metadata.addTag(this.headerType,e,t)}static*frames(t,n,r,i){n.flags.unsynchronisation&&n.version.major<4&&(t=e.removeUnsyncBytes(t)),n.flags.isExtendedHeader&&(t=t.subarray(e.getExtendedHeaderSize(t,n.version.major)));let a=new es(t,i),o=0,s=0;for(;o!==t.length;){if(t[o]===0){t.subarray(o).some(e=>e!==0)&&r.addWarning(`Non-zero bytes found in ID3v2 padding`);break}let e=vo(n.version.major);if(o+e>t.length){r.addWarning(`Illegal ID3v2 tag length`);break}let c=t.subarray(o,o+e);o+=e;let l=So(c,n.version.major,r);if(n.version.major===4){let e=a.getFrameLength(o,c,l.length);e!==l.length&&(r.addWarning(`ID3v2.4 frame ${l.id} size is not a synchsafe integer, read it as a plain 32-bit integer`,`plain-frame-length`),l.length=e)}if(++s>i)throw new ys(`Frame count exceeds entry limit`);let u=t.subarray(o,o+l.length);o+=l.length,yield{frameHeader:l,frameDataBytes:u}}}async decodeFrame(e,{id:t,flags:n},r){if(n?.format.encryption){this.metadata.addWarning(`Encrypted ID3v2 frame ${t} skipped`);return}let i=xo(e,n,this.id3Header.version.major);if(!n?.format.compression)return i;if(!(t===`APIC`&&this.options.skipCovers))try{return await xs(i,r)}catch(e){this.metadata.addWarning(`Compressed ID3v2 frame ${t} skipped: ${e instanceof Error?e.message:String(e)}`)}}async parseMetadata(t){let n=[];this.options.inflateBudget??={left:be(this.options)};let{inflateBudget:r}=this.options;for(let{frameHeader:i,frameDataBytes:a}of e.frames(t,this.id3Header,this.metadata,xe(this.options))){let t=a;if(ac(i)&&!(t=await this.decodeFrame(a,i,r)))continue;let o=e.readFrameData(t,i,this.id3Header.version.major,!this.options.skipCovers,this.metadata,xe(this.options),this.options.id3v23Separator);if(o){if(this.entryCount+=Ce(o),this.entryCount>Se(this.options))throw new ys(`Total frame value count exceeds limit`);n.push({id:i.id,value:o})}}return n}mapId3v2Chapters(e){if(!e)return;let t=e.filter(e=>e.id===`CHAP`).map(e=>e.value);if(!t.length)return;let n=e.filter(e=>e.id===`CTOC`).map(e=>e.value).find(e=>e.flags.topLevel),r=new Map;for(let e of t)r.set(e.label,e);let i=n?.childElementIds,a=[],o=P(this.options),s=i??[...r.keys()].sort((e,t)=>(r.get(e)?.info.startTime??0)-(r.get(t)?.info.startTime??0));for(let e of s){let t=r.get(e);if(!t)continue;let n=t.frames,i=n.get(`TIT2`)??``;if(a.length>=o){this.metadata.addWarning(`Chapter count exceeds the ${o} chapter limit`);break}a.push({id:e,title:i,url:n.get(`WXXX`),start:t.info.startTime/1e3,end:t.info.endTime/1e3,image:n.get(`APIC`)})}return a.length?a:void 0}}}));async function lc(e,t,n){await new(await(dc.load()))(e,t,n).parse()}var uc,dc,fc=e((()=>{dc={parserType:`id3v2`,leadingHeader:!0,extensions:[],mimeTypes:[],async load(){return uc??=(await Promise.resolve().then(()=>(cc(),ic))).ID3v2Parser}}}));async function pc(e,t,n,r){if(Ee(r,n),r<co.len||t.fileInfo.size!==void 0&&r>t.fileInfo.size-t.position)throw new f;let i=oe(t,r);try{await lc(e,i,n),await i.consumeRemainder()}catch(e){throw e instanceof ie?new vs(`Embedded ID3v2 read exceeds chunk boundary: ${e.message}`):e}finally{await i.close()}}var mc=e((()=>{fe(),at(),bs(),fc(),po()})),hc,gc=e((()=>{W(),gi(),hc={len:8,get:(e,t)=>({chunkID:hi.get(e,t),chunkSize:Number(BigInt(H.get(e,t+4)))})}})),_c,vc,yc,bc,xc=e((()=>{W(),gi(),N(),_c={ima4:`IMA4 ADPCM`,NONE:`not compressed	PCM	Apple Computer`,sowt:`PCM (byte swapped)`,fl32:`32-bit floating point IEEE 32-bit float`,fl64:`64-bit floating point IEEE 64-bit float	Apple Computer`,alaw:`ALaw 2:1	8-bit ITU-T G.711 A-law`,ulaw:`µLaw 2:1	8-bit ITU-T G.711 µ-law	Apple Computer`,ULAW:`CCITT G.711 u-law 8-bit ITU-T G.711 µ-law`,ALAW:`CCITT G.711 A-law 8-bit ITU-T G.711 A-law`,FL32:`Float 32	IEEE 32-bit float `},vc=class extends ye(`AIFF`){},yc={len:8,get:(e,t)=>({offset:H.get(e,t),blockSize:H.get(e,t+4)})},bc=class{len;isAifc;constructor(e,t){this.isAifc=t;let n=t?22:18;if(e.chunkSize<n)throw new vc(`COMMON CHUNK size should always be at least ${n}`);this.len=e.chunkSize}get(e,t){let n={numChannels:xn.get(e,t),numSampleFrames:H.get(e,t+2),sampleSize:xn.get(e,t+6),sampleRate:mr.get(e,t+8)};if(this.isAifc){if(n.compressionType=hi.get(e,t+18),this.len>22){let r=z.get(e,t+22);if(r>0){let i=(r+1)%2;if(23+r+i===this.len)n.compressionName=new U(r,`latin1`).get(e,t+23);else throw new vc(`Illegal pstring length`)}else n.compressionName=void 0}}else n.compressionName=`PCM`;return n}}})),Sc=n({AIFFParser:()=>Cc}),Cc,wc=e((()=>{fe(),W(),at(),br(),gi(),mc(),gc(),xc(),Cc=class extends yr{isCompressed=null;soundDataBytes;soundDataComplete=!1;common;async parse(){let e=await this.readToken(hc);if(e.chunkID!==`FORM`)throw new vc(`Invalid Chunk-ID, expected 'FORM'`);let t=await this.readToken(hi);switch(t){case`AIFF`:this.metadata.setFormat(`container`,t),this.isCompressed=!1;break;case`AIFC`:this.metadata.setFormat(`container`,`AIFF-C`),this.isCompressed=!0;break;default:throw new vc(`Unsupported AIFF type: ${t}`)}this.metadata.setFormat(`lossless`,!this.isCompressed),this.metadata.setAudioOnly();let n=e.chunkSize-hi.len;if(n<0)throw new vc(`Invalid FORM chunk size: ${e.chunkSize}`);try{for(;n>=hc.len;){let e=await this.readToken(hc);n-=hc.len;let t=this.tokenizer.fileInfo.size;if(e.chunkSize>n||t!==void 0&&e.chunkSize>t-this.tokenizer.position)throw new vc(`Chunk ${e.chunkID} size ${e.chunkSize} exceeds remaining FORM data`);let r=2*Math.round(e.chunkSize/2),i=await this.readData(e),a=await this.tokenizer.ignore(r-i);e.chunkID===`SSND`&&(this.soundDataComplete=a===r-i),n-=r}}catch(e){if(!(e instanceof f))throw e}let r=this.common;r?.compressionType===`ima4`&&r.numChannels>0&&r.numSampleFrames>0&&r.sampleRate>0&&this.soundDataComplete&&this.soundDataBytes===r.numSampleFrames*r.numChannels*34&&this.setFrameCount(r.numSampleFrames*64);let i=this.metadata.format.duration;if(this.soundDataBytes!==void 0&&i!==void 0&&i>0){let e=8*this.soundDataBytes/i;Number.isFinite(e)&&this.metadata.setFormat(`bitrate`,e)}}setFrameCount(e){this.metadata.setFormat(`numberOfSamples`,e);let t=this.metadata.format.sampleRate,n=t===void 0?void 0:e/t;this.metadata.setFormat(`duration`,Number.isFinite(n)?n:void 0)}async readData(e){switch(e.chunkID){case`COMM`:{if(this.isCompressed===null)throw new vc(`Failed to parse AIFF.COMM chunk when compression type is unknown`);let t=await this.readToken(new bc(e,this.isCompressed));this.common=t,this.metadata.setFormat(`bitsPerSample`,t.sampleSize);let n=t.sampleRate;return this.metadata.setFormat(`sampleRate`,Number.isFinite(n)&&n>0?n:void 0),this.metadata.setFormat(`numberOfChannels`,t.numChannels),this.setFrameCount(t.numSampleFrames),(t.compressionName||t.compressionType)&&this.metadata.setFormat(`codec`,t.compressionName??_c[t.compressionType]),e.chunkSize}case`ID3 `:return await pc(this.metadata,this.tokenizer,this.options,e.chunkSize),e.chunkSize;case`SSND`:{if(this.soundDataComplete=!1,e.chunkSize<yc.len)throw new vc(`SSND chunk is too small to contain its header`);let t=await this.readToken(yc),n=e.chunkSize-yc.len;if(t.offset>n)throw new vc(`SSND alignment offset exceeds its payload size`);return this.soundDataBytes=n-t.offset,yc.len}case`NAME`:case`AUTH`:case`(c) `:case`ANNO`:return this.readTextChunk(e);default:return 0}}async readTextChunk(e){let t=await this.readToken(new U(e.chunkSize,`ascii`)),n=1;for(let e=t.indexOf(`\0`);e>=0;e=t.indexOf(`\0`,e+1))++n;if(n>xe(this.options))throw new vc(`Text value count ${n} exceeds entry limit ${xe(this.options)}`);let r=t.split(`\0`).map(e=>e.trim()).filter(e=>e?.length);return await Promise.all(r.map(t=>this.metadata.addTag(`AIFF`,e.chunkID,t))),e.chunkSize}}})),Tc,Ec,el=e((()=>{Ec={parserType:`aiff`,extensions:[`.aif`,`.aiff`,`.aifc`],mimeTypes:[`audio/aiff`,`audio/aif`,`audio/aifc`,`application/aiff`],async load(){return Tc??=(await Promise.resolve().then(()=>(wc(),Sc))).AIFFParser}}})),tl,nl,rl,il=e((()=>{pi(),tl={len:1,get:(e,t)=>({frameType:ii(e,t,1,4)})},nl=[13,14,16,18,20,21,27,32,6,void 0,void 0,void 0,void 0,void 0,void 0,1],rl=[18,24,33,37,41,47,51,59,61,6,void 0,void 0,void 0,void 0,1,1]})),al=n({AmrContentError:()=>ol,AmrParser:()=>dl}),ol,sl,cl,ll,ul,dl,fl=e((()=>{cn(),fe(),W(),at(),br(),N(),il(),ol=class extends ye(`AMR`){},sl=50,cl=[{magic:`#!AMR-WB_MC1.0
`,codec:`AMR-WB`,multiChannel:!0,sampleRate:16e3,frameSizes:rl},{magic:`#!AMR_MC1.0
`,codec:`AMR`,multiChannel:!0,sampleRate:8e3,frameSizes:nl},{magic:`#!AMR-WB
`,codec:`AMR-WB`,multiChannel:!1,sampleRate:16e3,frameSizes:rl},{magic:`#!AMR
`,codec:`AMR`,multiChannel:!1,sampleRate:8e3,frameSizes:nl}],ll=Math.max(...cl.map(e=>e.magic.length)),ul=4096,dl=class extends yr{async parse(){let e=new Uint8Array(ll),t=await this.tokenizer.peekBuffer(e,{mayBeLess:!0}),n=dt(e.subarray(0,t),`latin1`),r=cl.find(e=>n.startsWith(e.magic));if(!r)throw new ol(`Invalid AMR magic number`);await this.tokenizer.ignore(r.magic.length);let i=1;if(r.multiChannel&&(i=await this.tokenizer.readToken(H)&15)==0)throw new ol(`Invalid number of channels: 0`);this.metadata.setFormat(`container`,r.codec),this.metadata.setFormat(`codec`,r.codec),this.metadata.setFormat(`lossless`,!1),this.metadata.setFormat(`sampleRate`,r.sampleRate),this.metadata.setFormat(`numberOfChannels`,i),this.metadata.setAudioOnly();let a=this.tokenizer.position,o=this.tokenizer.fileInfo.size;if(this.options.duration&&!(this.options.estimateDuration&&o!==void 0&&M(this.tokenizer))){let e=await this.walkFrames(r,o===void 0?void 0:o-a);this.setDuration(r,Math.floor(e.frames/i),e.bytes);return}if(o===void 0)return;let s=o-a,c=s>ul,l=await this.walkFrames(r,Math.min(s,ul),c);if(!c){this.setDuration(r,Math.floor(l.frames/i),l.bytes);return}if(l.frames===0||!l.constantType||!l.valid){if(this.options.duration&&M(this.tokenizer)){this.tokenizer.setPosition(a);let e=await this.walkFrames(r,s);this.setDuration(r,Math.floor(e.frames/i),e.bytes)}return}let u=l.bytes/l.frames;this.setDuration(r,Math.floor(s/u/i),s)}setDuration(e,t,n){if(t===0)return;let r=t/sl;this.metadata.setFormat(`numberOfSamples`,t*e.sampleRate/sl),this.metadata.setFormat(`duration`,r),this.metadata.setFormat(`bitrate`,8*n/r)}async walkFrames(e,t,n=!1){let r=new Uint8Array(Math.min(65536,be(this.options))),i=t??1/0,a=0,o=0,s,c=!0,l=0,u=0;for(;i>0;){let t=await this.tokenizer.readBuffer(r,{length:Math.min(r.length,i),mayBeLess:!0});if(t===0)break;i-=t;let n=l;for(;n<t;){let{frameType:i}=tl.get(r,n),l=e.frameSizes[i];if(l===void 0)return this.metadata.addWarning(`Invalid ${e.codec} frame type ${i} at offset ${this.tokenizer.position-t+n}`),{frames:a,bytes:o,constantType:c,valid:!1};s??=i,c&&=i===s,++a,o+=l,u=l,n+=l}l=n-t}return l>0&&(n||this.metadata.addWarning(`Truncated ${e.codec} frame at the end of the audio`),--a,o-=u),{frames:a,bytes:o,constantType:c,valid:!0}}}})),pl,ml,hl=e((()=>{ml={parserType:`amr`,extensions:[`.amr`,`.awb`],mimeTypes:[`audio/amr`,`audio/amr-wb`],async load(){return pl??=(await Promise.resolve().then(()=>(fl(),al))).AmrParser}}})),gl,_l,vl,yl,bl=e((()=>{vl={parserType:`apev2`,extensions:[`.ape`],mimeTypes:[`audio/ape`,`audio/monkeys-audio`],async load(){return gl??=(await Promise.resolve().then(()=>(xa(),ma))).APEv2Parser}},yl={parserType:`ape-tag`,leadingHeader:!0,extensions:[],mimeTypes:[],async load(){return _l??=(await Promise.resolve().then(()=>(xa(),ma))).APEv2TagParser}}})),xl,Sl=e((()=>{po(),(xl={video:1,audio:2,complex:3,logo:4,subtitle:17,button:18,control:32,metadata:33}).video,xl.audio,xl.complex,xl.logo,xl.subtitle,xl.button,xl.control,xl.metadata}));function Cl(e,t){for(let n=0;n<ru.length;n++)if(e[t+n]!==ru[n])return!1;return!0}function wl(e){return eu[e]?.lossless??!1}function Tl(e){return e.wFormatTag===tu&&e.wValidBitsPerSample!==void 0&&e.wValidBitsPerSample>0&&e.wValidBitsPerSample<=e.wBitsPerSample?e.wValidBitsPerSample:e.wBitsPerSample}var El,eu,tu,nu,ru,iu,au,ou,su=e((()=>{W(),N(),El=class extends ye(`Wave`){},eu={1:{name:`PCM`,lossless:!0},2:{name:`ADPCM`,lossless:!1},3:{name:`IEEE_FLOAT`,lossless:!0},6:{name:`ALAW`,lossless:!1},7:{name:`MULAW`,lossless:!1},9:{name:`DRM`,lossless:!1},10:{name:`WMA_VOICE`,lossless:!1},17:{name:`DVI_ADPCM`,lossless:!1},49:{name:`GSM610`,lossless:!1},80:{name:`MPEG`,lossless:!1},85:{name:`MPEGLAYER3`,lossless:!1},146:{name:`DOLBY_AC3_SPDIF`,lossless:!1},255:{name:`RAW_AAC1`,lossless:!1},352:{name:`WMA_V1`,lossless:!1},353:{name:`WMA_V2`,lossless:!1},354:{name:`WMA_PRO`,lossless:!1},355:{name:`WMA_LOSSLESS`,lossless:!0},576:{name:`RAW_SPORT`,lossless:!1},577:{name:`ESST_AC3`,lossless:!1},5632:{name:`MPEG_ADTS_AAC`,lossless:!1},5634:{name:`MPEG_LOAS`,lossless:!1},8192:{name:`DVM`,lossless:!1},8193:{name:`DTS2`,lossless:!1},61868:{name:`FLAC`,lossless:!0}},tu=1,nu=65534,ru=new Uint8Array([0,0,0,0,16,0,128,0,0,170,0,56,155,113]),iu=class{len;constructor(e){if(e.chunkSize<16)throw new El(`Invalid chunk size`);this.len=e.chunkSize}get(e,t){let n=B.get(e,t),r;return n===nu&&this.len>=40&&t+40<=e.length&&B.get(e,t+16)>=22&&(r=B.get(e,t+18),Cl(e,t+26)&&(n=B.get(e,t+24))),{wFormatTag:n,nChannels:B.get(e,t+2),nSamplesPerSec:V.get(e,t+4),nAvgBytesPerSec:V.get(e,t+8),nBlockAlign:B.get(e,t+12),wBitsPerSample:B.get(e,t+14),wValidBitsPerSample:r}}},au=class{len;constructor(e){if(e.chunkSize<4)throw new El(`Invalid fact chunk size.`);this.len=e.chunkSize}get(e,t){return{dwSampleLength:V.get(e,t)}}},ou=class{len;constructor(e){if(e.chunkSize<24)throw new El(`Invalid ds64 chunk size.`);this.len=e.chunkSize}get(e,t){let n=n=>Number(ir.get(e,t+n)),r=new Map,i=this.len<28?0:Math.min(V.get(e,t+24),Math.floor((this.len-28)/12));for(let a=28;a<28+i*12;a+=12)r.set(new U(4,`latin1`).get(e,t+a),n(a+4));return r.set(`data`,n(8)),{riffSize:n(0),sampleCount:n(16),chunkSizes:r}}}}));function cu(e){let t=e.trim();if(t.length!==36||t[8]!==`-`||t[13]!==`-`||t[18]!==`-`||t[23]!==`-`)throw Error(`Invalid GUID format: ${e}`);let n,r=new Uint8Array(16);n=parseInt(t.slice(0,8),16),r[0]=n&255,r[1]=n>>>8&255,r[2]=n>>>16&255,r[3]=n>>>24&255,n=parseInt(t.slice(9,13),16),r[4]=n&255,r[5]=n>>>8&255,n=parseInt(t.slice(14,18),16),r[6]=n&255,r[7]=n>>>8&255,n=parseInt(t.slice(19,23),16),r[8]=n>>>8&255,r[9]=n&255,n=parseInt(t.slice(24,32),16),r[10]=n>>>24&255,r[11]=n>>>16&255,r[12]=n>>>8&255,r[13]=n&255,n=parseInt(t.slice(32,36),16),r[14]=n>>>8&255,r[15]=n&255;for(let t=0;t<16;t++)if(!Number.isFinite(r[t]))throw Error(`Invalid GUID format: ${e}`);if(!/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(t))throw Error(`Invalid GUID format: ${e}`);return r}var lu,uu=e((()=>{lu=class e{constructor(e){if(e.length!==16)throw Error(`GUID must be exactly 16 bytes`);this.bytes=e}static fromString(t){return new e(cu(t))}toString(){let e=this.bytes,t=e=>e.toString(16).padStart(2,`0`);return`${t(e[3])+t(e[2])+t(e[1])+t(e[0])}-${t(e[5])+t(e[4])}-${t(e[7])+t(e[6])}-${t(e[8])+t(e[9])}-${t(e[10])+t(e[11])+t(e[12])+t(e[13])+t(e[14])+t(e[15])}`.toUpperCase()}equals(e,t=0){if(t<0||e.length-t<16)return!1;let n=this.bytes;for(let r=0;r<16;r++)if(e[t+r]!==n[r])return!1;return!0}}})),du,fu=e((()=>{uu(),du=class e{static HeaderObject=new e(`75B22630-668E-11CF-A6D9-00AA0062CE6C`);static DataObject=new e(`75B22636-668E-11CF-A6D9-00AA0062CE6C`);static SimpleIndexObject=new e(`33000890-E5B1-11CF-89F4-00A0C90349CB`);static IndexObject=new e(`D6E229D3-35DA-11D1-9034-00A0C90349BE`);static MediaObjectIndexObject=new e(`FEB103F8-12AD-4C64-840F-2A1D2F7AD48C`);static TimecodeIndexObject=new e(`3CB73FD0-0C4A-4803-953D-EDF7B6228F0C`);static FilePropertiesObject=new e(`8CABDCA1-A947-11CF-8EE4-00C00C205365`);static StreamPropertiesObject=new e(`B7DC0791-A9B7-11CF-8EE6-00C00C205365`);static HeaderExtensionObject=new e(`5FBF03B5-A92E-11CF-8EE3-00C00C205365`);static CodecListObject=new e(`86D15240-311D-11D0-A3A4-00A0C90348F6`);static ScriptCommandObject=new e(`1EFB1A30-0B62-11D0-A39B-00A0C90348F6`);static MarkerObject=new e(`F487CD01-A951-11CF-8EE6-00C00C205365`);static BitrateMutualExclusionObject=new e(`D6E229DC-35DA-11D1-9034-00A0C90349BE`);static ErrorCorrectionObject=new e(`75B22635-668E-11CF-A6D9-00AA0062CE6C`);static ContentDescriptionObject=new e(`75B22633-668E-11CF-A6D9-00AA0062CE6C`);static ExtendedContentDescriptionObject=new e(`D2D0A440-E307-11D2-97F0-00A0C95EA850`);static ContentBrandingObject=new e(`2211B3FA-BD23-11D2-B4B7-00A0C955FC6E`);static StreamBitratePropertiesObject=new e(`7BF875CE-468D-11D1-8D82-006097C9A2B2`);static ContentEncryptionObject=new e(`2211B3FB-BD23-11D2-B4B7-00A0C955FC6E`);static ExtendedContentEncryptionObject=new e(`298AE614-2622-4C17-B935-DAE07EE9289C`);static DigitalSignatureObject=new e(`2211B3FC-BD23-11D2-B4B7-00A0C955FC6E`);static PaddingObject=new e(`1806D474-CADF-4509-A4BA-9AABCB96AAE8`);static ExtendedStreamPropertiesObject=new e(`14E6A5CB-C672-4332-8399-A96952065B5A`);static AdvancedMutualExclusionObject=new e(`A08649CF-4775-4670-8A16-6E35357566CD`);static GroupMutualExclusionObject=new e(`D1465A40-5A79-4338-B71B-E36B8FD6C249`);static StreamPrioritizationObject=new e(`D4FED15B-88D3-454F-81F0-ED5C45999E24`);static BandwidthSharingObject=new e(`A69609E6-517B-11D2-B6AF-00C04FD908E9`);static LanguageListObject=new e(`7C4346A9-EFE0-4BFC-B229-393EDE415C85`);static MetadataObject=new e(`C5F8CBEA-5BAF-4877-8467-AA8C44FA4CCA`);static MetadataLibraryObject=new e(`44231C94-9498-49D1-A141-1D134E457054`);static IndexParametersObject=new e(`D6E229DF-35DA-11D1-9034-00A0C90349BE`);static MediaObjectIndexParametersObject=new e(`6B203BAD-3F11-48E4-ACA8-D7613DE2CFA7`);static TimecodeIndexParametersObject=new e(`F55E496D-9797-4B5D-8C8B-604DFE9BFB24`);static CompatibilityObject=new e(`26F18B5D-4584-47EC-9F5F-0E651F0452C9`);static AdvancedContentEncryptionObject=new e(`43058533-6981-49E6-9B74-AD12CB86D58C`);static AudioMedia=new e(`F8699E40-5B4D-11CF-A8FD-00805F5C442B`);static VideoMedia=new e(`BC19EFC0-5B4D-11CF-A8FD-00805F5C442B`);static CommandMedia=new e(`59DACFC0-59E6-11D0-A3AC-00A0C90348F6`);static JFIF_Media=new e(`B61BE100-5B4E-11CF-A8FD-00805F5C442B`);static Degradable_JPEG_Media=new e(`35907DE0-E415-11CF-A917-00805F5C442B`);static FileTransferMedia=new e(`91BD222C-F21C-497A-8B6D-5AA86BFC0185`);static BinaryMedia=new e(`3AFB65E2-47EF-40F2-AC2C-70A90D71D343`);static ASF_Index_Placeholder_Object=new e(`D9AADE20-7C17-4F9C-BC28-8555DD98E2A2`);static fromBin(t,n=0){return new e(e.decode(t,n))}static decode(e,t=0){return new lu(e.subarray(t,t+16)).toString()}static decodeMediaType(t){switch(t.str){case e.AudioMedia.str:return`audio`;case e.VideoMedia.str:return`video`;case e.CommandMedia.str:return`command`;case e.Degradable_JPEG_Media.str:return`degradable-jpeg`;case e.FileTransferMedia.str:return`file-transfer`;case e.BinaryMedia.str:return`binary`}}static encode(e){return cu(e)}str;constructor(e){this.str=e}equals(e){return this.str===e.str}toBin(){return e.encode(this.str)}}}));function pu(e){return bu[e]}function mu(e){return ri(ti(e,`utf-16le`))}function hu(e){return new Uint8Array(e)}function gu(e,t=0){return yu(e,t)===1}function _u(e,t=0){return V.get(e,t)}function vu(e,t=0){return ir.get(e,t)}function yu(e,t=0){return B.get(e,t)}var bu,xu=e((()=>{W(),pi(),bu=[mu,hu,gu,_u,vu,yu,hu]}));async function Su(e){let t=await e.readNumber(B);return(await e.readToken(new U(t*2,`utf-16le`))).replace(`\0`,``)}async function Cu(e,t,n=L){let r=oe(e,t),i=[];try{let e=await r.readToken(cd);if(e.entryCount>n)throw new Eu(`ASF Codec List entry count ${e.entryCount} exceeds entry limit ${n}`);for(let t=0;t<e.entryCount;++t)i.push(await Tu(r));await r.consumeRemainder()}catch(e){throw e instanceof f||e instanceof ie?new Eu(`Unexpected end of ASF Codec List Object: ${e.message}`):e}finally{await r.close()}return i}async function wu(e){let t=await e.readNumber(B);return e.readToken(new _r(t))}async function Tu(e){let t=await e.readNumber(B);return{type:{videoCodec:(t&1)==1,audioCodec:(t&2)==2},codecName:await Su(e),description:await Su(e),information:await wu(e)}}var Eu,ed,td,nd,rd,id,ad,od,sd,cd,ld,ud,dd,fd,pd,md,hd,gd=e((()=>{at(),fe(),W(),po(),N(),fu(),xu(),Eu=class extends ye(`ASF`){},ed=class{context;data;position=0;constructor(e,t,n,r){if(this.context=r,t<0||n<0||n>e.length-t)throw new Eu(`Truncated ${r}`);this.data=e.subarray(t,t+n)}get remaining(){return this.data.length-this.position}require(e,t=`Truncated ${this.context}`){if(e>this.remaining)throw new Eu(t)}read(e){this.require(e.len);let t=e.get(this.data,this.position);return this.position+=e.len,t}bytes(e,t){this.require(e,t);let n=this.position;return this.position+=e,this.data.subarray(n,this.position)}},td={UnicodeString:0,ByteArray:1,Bool:2,DWord:3,QWord:4,Word:5},nd={len:30,get:(e,t)=>{let n=rd.get(e,t);if(n.objectSize<nd.len)throw new Eu(`Invalid ASF top-level header object size: ${n.objectSize}`);return{...n,numberOfHeaderObjects:V.get(e,t+24)}}},rd={len:24,get:(e,t)=>{let n=ir.get(e,t+16);if(n<BigInt(rd.len)||n>BigInt(2**53-1))throw new Eu(`Invalid ASF header object size: ${n}`);return{objectId:du.fromBin(e,t),objectSize:Number(n)}}},id=class{len;constructor(e){this.len=e.objectSize-rd.len}postProcessTag(e,t,n,r){if(t===`WM/Picture`)e.push({id:t,value:hd.fromBuffer(r)});else{let i=pu(n);if(!i)throw new Eu(`unexpected value headerType: ${n}`);let a=n===td.QWord?8:n===td.DWord?4:n===td.Bool||n===td.Word?2:0;if(r.length<a)throw new Eu(`Truncated ASF attribute ${t} of type ${n}`);e.push({id:t,value:i(r)})}}},ad=class extends id{static guid=du.FilePropertiesObject;get(e,t){let n=V.get(e,t+64);return{fileId:du.fromBin(e,t),fileSize:ir.get(e,t+16),creationDate:ir.get(e,t+24),dataPacketsCount:ir.get(e,t+32),playDuration:ir.get(e,t+40),sendDuration:ir.get(e,t+48),preroll:ir.get(e,t+56),flags:{broadcast:!!(n&1),seekable:!!(n&2)},minimumDataPacketSize:V.get(e,t+68),maximumDataPacketSize:V.get(e,t+72),maximumBitrate:V.get(e,t+76)}}},od=class extends id{static guid=du.StreamPropertiesObject;get(e,t){let n=Math.min(this.len,e.length-t);if(n<54)throw new Eu(`Truncated Stream Properties Object`);let r=V.get(e,t+40);if(r+V.get(e,t+44)>n-54)throw new Eu(`ASF stream data exceeds Stream Properties Object payload`);let i={streamType:du.decodeMediaType(du.fromBin(e,t)),errorCorrectionType:du.fromBin(e,t+16),streamNumber:B.get(e,t+48)&127},a=t+54;if(i.streamType===`audio`&&r>=16){i.codecId=`0x${B.get(e,a).toString(16).padStart(4,`0`)}`,i.audio={channels:B.get(e,a+2),samplingFrequency:V.get(e,a+4)};let t=B.get(e,a+14);t>0&&(i.audio.bitDepth=t);let n=V.get(e,a+8);n>0&&(i.bitrate=n*8)}else if(i.streamType===`video`&&r>=11){i.video={pixelWidth:V.get(e,a),pixelHeight:V.get(e,a+4)};let t=B.get(e,a+9);if(t>r-11)throw new Eu(`ASF video format data exceeds stream data`);t>=20&&(i.codecId=new U(4,`ascii`).get(e,a+27))}return i}},sd=class{static guid=du.HeaderExtensionObject;len;constructor(){this.len=22}get(e,t){if(t<0||this.len>e.length-t)throw new Eu(`Truncated Header Extension Object`);let n=new DataView(e.buffer,e.byteOffset+t,this.len);return{reserved1:du.fromBin(e,t),reserved2:n.getUint16(16,!0),extensionDataSize:n.getUint32(18,!0)}}},cd={len:20,get:(e,t)=>({entryCount:new DataView(e.buffer,t).getUint16(16,!0)})},ld=class e extends id{static guid=du.ContentDescriptionObject;static contentDescTags=[`Title`,`Author`,`Copyright`,`Description`,`Rating`];get(t,n){let r=new ed(t,n,this.len,`Content Description Object`),i=r.bytes(10,`Truncated Content Description Object`),a=[];for(let[t,n]of e.contentDescTags.entries()){let e=B.get(i,t*2),o=r.bytes(e,`${n} length ${e} exceeds Content Description payload`);e>0&&a.push({id:n,value:mu(o)})}return a}},ud=class extends id{static guid=du.ExtendedContentDescriptionObject;get(e,t){let n=new ed(e,t,this.len,`Extended Content Description Object`),r=[],i=n.read(B);if(i>n.remaining/6)throw new Eu(`Extended Content Description count exceeds payload`);for(let e=0;e<i;e+=1){n.require(6,`Truncated Extended Content Description record`);let e=n.read(B);n.require(e+4,`Extended Content Description name exceeds payload`);let t=mu(n.bytes(e,`Extended Content Description name exceeds payload`)),i=n.read(B),a=n.read(B),o=n.bytes(a,`Extended Content Description value exceeds payload`);this.postProcessTag(r,t,i,o)}return r}},dd=class extends id{static guid=du.ExtendedStreamPropertiesObject;get(e,t){let n=t+Math.min(this.len,e.length-t);if(n-t<64)throw new Eu(`Truncated Extended Stream Properties Object`);let r=V.get(e,t+44),i={startTime:ir.get(e,t),endTime:ir.get(e,t+8),dataBitrate:V.get(e,t+16),bufferSize:V.get(e,t+20),initialBufferFullness:V.get(e,t+24),alternateDataBitrate:V.get(e,t+28),alternateBufferSize:V.get(e,t+32),alternateInitialBufferFullness:V.get(e,t+36),maximumObjectSize:V.get(e,t+40),flags:{reliableFlag:!!(r&1),seekableFlag:!!(r&2),resendLiveCleanpointsFlag:!!(r&8)},streamNumber:B.get(e,t+48)&127,streamLanguageId:B.get(e,t+50),averageTimePerFrame:Number(ir.get(e,t+52)),streamNameCount:B.get(e,t+60),payloadExtensionSystems:B.get(e,t+62),streamNames:[],streamPropertiesObject:null},a=t+64,o=e=>{if(e>n-a)throw new Eu(`ASF extended stream data exceeds object payload`)};for(let t=0;t<i.streamNameCount;++t){o(4);let t=B.get(e,a),n=B.get(e,a+2);a+=4,o(n),i.streamNames.push({streamLanguageId:t,streamName:mu(e.subarray(a,a+n))}),a+=n}for(let t=0;t<i.payloadExtensionSystems;++t){o(22);let t=V.get(e,a+18);a+=22,o(t),a+=t}if(a<n){o(rd.len);let t=rd.get(e,a);if(!t.objectId.equals(du.StreamPropertiesObject)||t.objectSize!==n-a)throw new Eu(`Invalid embedded ASF Stream Properties Object`);i.streamPropertiesObject=new od(t).get(e,a+rd.len)}return i}},fd=class extends id{static guid=du.LanguageListObject;get(e,t){let n=new ed(e,t,this.len,`Language List Object`),r=n.read(B),i=[];for(let e=0;e<r;e+=1){let e=n.read(z);i.push(mu(n.bytes(e,`Language List entry exceeds payload`)))}return i}},pd=class extends id{static guid=du.MetadataObject;get(e,t){let n=new ed(e,t,this.len,`Metadata Object`),r=[],i=n.read(B);if(i>n.remaining/12)throw new Eu(`Metadata record count exceeds payload`);for(let e=0;e<i;e+=1){n.require(12,`Truncated Metadata record header`),n.read(V);let e=n.read(B),t=n.read(B),i=n.read(V),a=mu(n.bytes(e,`Metadata name exceeds payload`)),o=n.bytes(i,`Metadata value exceeds payload`);this.postProcessTag(r,a,t,o)}return r}},md=class extends pd{static guid=du.MetadataLibraryObject},hd=class e{static fromBuffer(t){return new e(t.length).get(t,0)}len;constructor(e){this.len=e}get(e,t){let n=e.subarray(t,t+this.len);if(n.length<5)throw new Eu(`Truncated ASF picture header`);let r=new DataView(n.buffer,n.byteOffset,n.byteLength),i=r.getUint8(0),a=r.getUint32(1,!0),o=5,s=e=>{let t=o;for(;o+2<=n.length;){let e=r.getUint16(o,!0);if(o+=2,e===0)return new U(o-t-2,`utf-16le`).get(n,t)}throw new Eu(`Unterminated ASF picture ${e}`)},c=s(`MIME type`),l=s(`description`);return{type:no[i],format:c,description:l,size:a,data:n.slice(o)}}}})),_d=n({AsfParser:()=>bd});function vd(e){return eu[Number(e.codecId)]?.lossless}var yd,bd,xd=e((()=>{fe(),W(),at(),br(),Sl(),su(),fu(),gd(),yd=`asf`,bd=class extends yr{streams=new Map;codecs=[];extendedStreams=new Map;streamBitrates=new Map;languages=[];async parse(){let e=await this.readToken(nd);if(!e.objectId.equals(du.HeaderObject))throw new Eu(`expected asf header; but was not found; got: ${e.objectId.str}`);if(e.numberOfHeaderObjects<1||e.numberOfHeaderObjects>1e4)throw new Eu(`Unrealistic number of ASF header objects: ${e.numberOfHeaderObjects}`);await this.parseObjectHeaders(e.numberOfHeaderObjects,e.objectSize-nd.len);for(let e of this.streams.values()){let t=e.streamType===`audio`?xl.audio:e.streamType===`video`?xl.video:e.streamType===`command`?xl.control:e.streamType===`binary`?xl.metadata:void 0,n=this.codecs.find(n=>t===xl.audio&&n.type.audioCodec&&n.information.length>=2?e.codecId===`0x${B.get(n.information,0).toString(16).padStart(4,`0`)}`:t===xl.video&&n.type.videoCodec&&n.information.length>=4&&e.codecId===new U(4,`ascii`).get(n.information,0)),r={id:e.streamNumber,type:t},i=this.extendedStreams.get(e.streamNumber);if(e.codecId!==void 0&&(r.codecId=e.codecId),n&&(r.codecName=n.codecName),e.audio&&(r.audio=e.audio,r.lossless=vd(e)),e.video&&(r.video=e.video),i){i.endTime>i.startTime&&(r.duration=Number(i.endTime-i.startTime)/1e3);let e=i.streamNames[0]?.streamName;e&&(r.name=e);let t=this.languages[i.streamLanguageId];t&&(r.language=t),r.video&&i.averageTimePerFrame>0&&(r.video.frameRate=1e7/i.averageTimePerFrame)}let a=this.streamBitrates.get(e.streamNumber)??(i&&i.dataBitrate>0?i.dataBitrate:e.bitrate);a!==void 0&&(r.bitrate=a),this.metadata.addStreamInfo(r)}let t=[...this.streams.values()].find(e=>e.audio);if(t?.audio){let{audio:e}=t;this.metadata.setFormat(`lossless`,vd(t)),this.metadata.setFormat(`sampleRate`,e.samplingFrequency),this.metadata.setFormat(`numberOfChannels`,e.channels),e.bitDepth!==void 0&&this.metadata.setFormat(`bitsPerSample`,e.bitDepth)}}async parseObjectHeaders(e,t){let n;for(let r=0;r<e;++r){let{header:e,payloadSize:r}=await this.readObjectHeader(t,`header`);switch(e.objectId.str){case ad.guid.str:{this.validateAllocationSize(r,`File Properties Object`);let t=await this.readToken(new ad(e));if(!t.flags.broadcast){let e=Number(t.playDuration)/1e7-Number(t.preroll)/1e3;Number.isFinite(e)&&e>0&&(this.metadata.setFormat(`duration`,e),this.metadata.setFormat(`containerDuration`,e))}this.metadata.setFormat(`bitrate`,t.maximumBitrate);break}case od.guid.str:{this.validateAllocationSize(r,`Stream Properties Object`);let t=await this.readToken(new od(e));this.metadata.setFormat(`container`,`ASF/${t.streamType}`),t.streamType===`audio`?this.metadata.setFormat(`hasAudio`,!0):t.streamType===`video`&&this.metadata.setFormat(`hasVideo`,!0),this.streams.set(t.streamNumber,t);break}case sd.guid.str:{let e=new sd;if(r<e.len)throw new Eu(`ASF Header Extension Object payload is too small: ${r} bytes`);let t=await this.readToken(e),n=r-e.len;if(t.extensionDataSize!==n)throw new Eu(`ASF extension data size ${t.extensionDataSize} does not match enclosing payload size ${n}`);await this.parseExtensionObject(t.extensionDataSize);break}case ld.guid.str:this.validateAllocationSize(r,`Content Description Object`),n=await this.readToken(new ld(e)),await this.addTags(n);break;case ud.guid.str:this.validateAllocationSize(r,`Extended Content Description Object`),n=await this.readToken(new ud(e)),await this.addTags(n);break;case du.CodecListObject.str:{this.validateAllocationSize(r,`Codec List Object`);let e;try{e=await Cu(this.tokenizer,r,Math.min(xe(this.options),Se(this.options)-this.codecs.length))}catch(e){let t=e instanceof Error?e.message:String(e);throw new Eu(`Invalid ASF Codec List Object: ${t}`)}for(let t of e)this.codecs.push(t);let t=e.filter(e=>e.type.audioCodec).map(e=>e.codecName).join(`/`);this.metadata.setFormat(`codec`,t);break}case du.StreamBitratePropertiesObject.str:{if(r<2)throw new Eu(`Truncated Stream Bitrate Properties Object`);let e=await this.readToken(B);if(e*6>r-2)throw new Eu(`ASF stream bitrate records exceed object payload`);for(let t=0;t<e;++t){let e=await this.readToken(B)&127;this.streamBitrates.set(e,await this.readToken(V))}await this.ignorePayload(r-2-e*6,`Stream Bitrate Properties Object`);break}case du.PaddingObject.str:await this.ignorePayload(r,`Padding Object`);break;default:this.metadata.addWarning(`Ignore ASF-Object-GUID: ${e.objectId.str}`),await this.ignorePayload(r,`object ${e.objectId.str}`)}t-=e.objectSize}if(t!==0)throw new Eu(`ASF header child objects leave ${t} payload byte(s) unaccounted`)}async addTags(e){for(let{id:t,value:n}of e)await this.metadata.addTag(yd,t,n)}async readObjectHeader(e,t){if(e<rd.len)throw new Eu(`Insufficient ASF ${t} data for an object header: ${e} bytes`);let n=await this.readToken(rd);if(n.objectSize>e)throw new Eu(`ASF ${t} object size ${n.objectSize} exceeds remaining ${t} payload size ${e}`);return{header:n,payloadSize:this.validatePayloadAvailability(n,`${t} object`)}}validatePayloadAvailability(e,t){let n=e.objectSize-rd.len,r=this.tokenizer.fileInfo.size;if(r!==void 0){let e=r-this.tokenizer.position;if(n>e)throw new Eu(`ASF ${t} payload size ${n} exceeds available input size ${e}`)}return n}validateAllocationSize(e,t){Ee(e,this.options,e=>new Eu(`ASF ${t}: ${e}`))}async ignorePayload(e,t){let n;try{n=await this.tokenizer.ignore(e)}catch(e){throw e instanceof f?new Eu(`Unexpected end of ASF ${t}`):e}if(n!==e)throw new Eu(`Unexpected end of ASF ${t}; missing ${e-n} bytes`)}async parseExtensionObject(e){for(;e>0;){let{header:t,payloadSize:n}=await this.readObjectHeader(e,`extension`);switch(t.objectId.str){case dd.guid.str:{this.validateAllocationSize(n,`Extended Stream Properties Object`);let e=await this.readToken(new dd(t));if(this.extendedStreams.set(e.streamNumber,e),e.streamPropertiesObject){let t=e.streamPropertiesObject;this.streams.set(t.streamNumber,t),this.metadata.setFormat(`container`,`ASF/${t.streamType}`)}break}case fd.guid.str:this.validateAllocationSize(n,`Language List Object`),this.languages=await this.readToken(new fd(t));break;case pd.guid.str:{this.validateAllocationSize(n,`Metadata Object`);let e=await this.readToken(new pd(t));await this.addTags(e);break}case md.guid.str:{this.validateAllocationSize(n,`Metadata Library Object`);let e=await this.readToken(new md(t));await this.addTags(e);break}case du.PaddingObject.str:await this.ignorePayload(n,`extension Padding Object`);break;case du.CompatibilityObject.str:await this.ignorePayload(n,`Compatibility Object`);break;case du.ASF_Index_Placeholder_Object.str:await this.ignorePayload(n,`Index Placeholder Object`);break;default:this.metadata.addWarning(`Ignore ASF-Object-GUID: ${t.objectId.str}`),await this.ignorePayload(n,`extension object ${t.objectId.str}`)}e-=t.objectSize}}}})),Sd,Cd,wd=e((()=>{Cd={parserType:`asf`,extensions:[`.asf`,`.wma`,`.wmv`],mimeTypes:[`audio/ms-wma`,`video/ms-wmv`,`audio/ms-asf`,`video/ms-asf`,`application/vnd.ms-asf`],async load(){return Sd??=(await Promise.resolve().then(()=>(xd(),_d))).AsfParser}}}));function Td(e,t,n,r){if(!Number.isSafeInteger(t)||!Number.isSafeInteger(n)||t<0||n<0||t+n>e.length)throw r(`Cannot read ${n} byte(s) at offset ${t} from a ${e.length}-byte buffer`)}function Ed(e,t=0,n={}){let r=n.createError??(e=>RangeError(e));Td(e,t,32,r);let i=t,a=H.get(e,i);i+=4;let o=H.get(e,i);i+=4,Td(e,i,o,r);let s=dt(e.subarray(i,i+o),`utf-8`);i+=o,Td(e,i,4,r);let c=H.get(e,i);i+=4,Td(e,i,c,r);let l=dt(e.subarray(i,i+c),`utf-8`);i+=c,Td(e,i,20,r);let u=H.get(e,i);i+=4;let d=H.get(e,i);i+=4;let f=H.get(e,i);i+=4;let p=H.get(e,i);i+=4;let m=H.get(e,i);i+=4,Td(e,i,m,r);let h=n.shareData?e.subarray(i,i+m):new Uint8Array(e.subarray(i,i+m));if(i+=m,n.requireExactData&&i!==e.length)throw r(`FLAC PICTURE has ${e.length-i} trailing byte(s)`);return{typeId:a,type:eo(a),format:s,description:l,width:u,height:d,colour_depth:f,indexed_color:p,colourDepth:f,colours:p,data:h}}var ef,tf,nf,rf=e((()=>{cn(),W(),ao(),ef={STREAMINFO:0,PADDING:1,APPLICATION:2,SEEKTABLE:3,VORBIS_COMMENT:4,CUESHEET:5,PICTURE:6},tf=0xffffff,nf={len:4,get(e,t){return Td(e,t,nf.len,e=>RangeError(e)),{lastBlock:!!(e[t]&128),type:e[t]&127,length:Cn.get(e,t+1)}},put(e,t,n){if(Td(e,t,nf.len,e=>RangeError(e)),!Number.isSafeInteger(n.length)||n.length<0||n.length>tf)throw RangeError(`FLAC metadata block length must be between 0 and ${tf}, got ${n.length}`);if(!Number.isSafeInteger(n.type)||n.type<0||n.type>126)throw RangeError(`FLAC metadata block type must be between 0 and 126, got ${n.type}`);return e[t]=(n.lastBlock?128:0)|n.type,Cn.put(e,t+1,n.length)}}}));function af(e,t,n){let r=0;for(let i=t;i<n;++i)r=df[r^e[i]];return r}function of(e,t){if(t>=e.length)throw new lf(`Missing UTF-8 coded number`);let n=e[t];if(n<128)return{value:n,bytesRead:1};let r=0,i=128;for(;(n&i)!==0;)if(++r,i>>=1,r>7)throw new lf(`UTF-8 coded number exceeds 7 bytes`);if(r<2||t+r>e.length)throw new lf(`Invalid or truncated UTF-8 coded number`);let a=n&127>>r;for(let n=1;n<r;++n){let r=e[t+n];if((r&192)!=128)throw new lf(`Invalid UTF-8 coded number continuation byte`);a=a*64+(r&63)}return{value:a,bytesRead:r}}function sf(e,t){if(!Number.isSafeInteger(t)||t<0||e.length-t<6)throw new lf(`Truncated or invalid FLAC frame header at offset ${t}`);if(e[t]!==255)throw new lf(`Invalid FLAC frame sync byte at offset ${t}: 0x${e[t].toString(16)}`);let n=e[t+1];if((n&252)!=248)throw new lf(`Invalid FLAC frame sync code at offset ${t}`);if(n&2)throw new lf(`FLAC frame reserved bit set at offset ${t}`);let r=!!(n&1),i=e[t+2],a=i>>4&15,o=i&15,s=e[t+3],c=s>>4&15,l=s>>1&7,u=s&1,d;if(c>10||l===3)throw new lf(`FLAC frame reserved channel assignment or sample size at offset ${t}`);if(u!==0)throw new lf(`FLAC frame sample size reserved bit set at offset ${t}`);if(a===0)throw new lf(`FLAC frame block size bits reserved at offset ${t}`);d=a===1?192:a>=2&&a<=5?576*2**(a-2):2**a;let f,p={1:88200,2:176400,3:192e3,4:8e3,5:16e3,6:22050,7:24e3,8:32e3,9:44100,10:48e3,11:96e3};if(o>=1&&o<=11)f=p[o];else if(o===15)throw new lf(`FLAC frame sample rate bits forbidden at offset ${t}`);let m=t+4,h=of(e,m),g=h.value;if(m+=h.bytesRead,!r&&g>0x7fffffff)throw new lf(`FLAC frame number exceeds 31 bits`);let _=a===6?1:a===7?2:0,v=o===12?1:o===13||o===14?2:0;if(m+_+v>=e.length)throw new lf(`Truncated FLAC frame extensions or missing CRC-8`);if(a===6)d=e[m]+1;else if(a===7&&(d=xn.get(e,m)+1)===65536)throw new lf(`FLAC frame block size 65536 is forbidden`);m+=_,o===12?f=e[m]*1e3:(o===13||o===14)&&(f=xn.get(e,m)*(o===14?10:1)),m+=v;let y=m,b=e[m++];return{blockingStrategy:r,blockSize:d,sampleRate:f,channelAssignment:c,sampleSizeBits:l,number:g,headerBytes:m-t,crc8Position:y,storedCrc8:b}}function cf(e,t,n){return!Number.isSafeInteger(t)||t<0||t>=e.length?!1:af(e,0,t)===n}var lf,uf,df,ff=e((()=>{W(),pi(),N(),rf(),lf=class extends ye(`FLAC`){},uf={len:34,get:(e,t)=>({minimumBlockSize:xn.get(e,t),maximumBlockSize:xn.get(e,t+2),minimumFrameSize:Cn.get(e,t+4),maximumFrameSize:Cn.get(e,t+7),sampleRate:Cn.get(e,t+10)>>4,channels:ii(e,t+12,4,3)+1,bitsPerSample:ii(e,t+12,7,5)+1,totalSamples:ii(e,t+13,4,36),fileMD5:new _r(16).get(e,t+18)})},df=(()=>{let e=new Uint8Array(256);for(let t=0;t<256;++t){let n=t;for(let e=0;e<8;++e)n=n&128?(n<<1^7)&255:n<<1&255;e[t]=n}return e})()}));function pf(e){return+(e.bytesPerPacket===0)+ +(e.framesPerPacket===0)}function mf(e,t,n){let r=n*pf(t);if(r===0)return 0;if(r>e.length)throw new vf(`Packet Table data section holds ${e.length} byte(s) for ${r} packet table entries`);let i=0;for(let t=0;t<r;++t){let t;do{if(i>=e.length)throw new vf(`Packet Table data section ends in the middle of a variable length integer`);t=e[i++]}while(t&128)}return i}function hf(e,t){switch(e){case`alac`:{let e=yf(t,4)===`frma`?24:0;if(t.length<e+Tf)return;let n=t[e+5];return Ef.includes(n)?n:void 0}case`flac`:{let e=wf+nf.len,n=e+uf.len;if(t.length<n||yf(t,4)!==`dfLa`||H.get(t,0)<n)return;let r=nf.get(t,wf);if(r.type!==ef.STREAMINFO||r.length!==uf.len)return;let{bitsPerSample:i}=uf.get(t,e);return i<4?void 0:i}}}function gf(e,t,n=L){if(t*20>e.length)throw new vf(`Channel Layout chunk declares ${t} description(s) for ${e.length} byte(s)`);if(t>n)throw new vf(`Channel Layout description count ${t} exceeds entry limit ${n}`);let r=[];for(let n=0;n<t;++n){let t=n*20;r.push({channelLabel:H.get(e,t),channelFlags:H.get(e,t+4),coordinates:[ur.get(e,t+8),ur.get(e,t+12),ur.get(e,t+16)]})}return r}function _f(e,t=L){let n=t=>{let n=e.indexOf(0,t);if(n<0)throw new vf(`Information chunk contains an unterminated string`);return{value:dt(e.subarray(t,n),`utf8`),next:n+1}},r=H.get(e,0);if(r>t)throw new vf(`Information entry count ${r} exceeds entry limit ${t}`);let i=[],a=4;for(let e=0;e<r;++e){let e=n(a),t=n(e.next);i.push({key:e.value,value:t.value}),a=t.next}return i}var vf,yf,bf,xf,Sf,Cf,wf,Tf,Ef,ep,tp=e((()=>{cn(),W(),at(),ff(),N(),vf=class extends ye(`CAF`){},yf=(e,t)=>dt(e.subarray(t,t+4),`latin1`),bf={len:8,get:(e,t)=>({fileType:yf(e,t),fileVersion:xn.get(e,t+4),fileFlags:xn.get(e,t+6)})},xf={len:12,get:(e,t)=>({chunkType:yf(e,t),chunkSize:Number(sr.get(e,t+4))})},Sf={len:32,get:(e,t)=>({sampleRate:fr.get(e,t),formatId:yf(e,t+8),formatFlags:H.get(e,t+12),bytesPerPacket:H.get(e,t+16),framesPerPacket:H.get(e,t+20),channelsPerFrame:H.get(e,t+24),bitsPerChannel:H.get(e,t+28)})},Cf={len:24,get:(e,t)=>({numberPackets:Number(sr.get(e,t)),numberValidFrames:Number(sr.get(e,t+8)),primingFrames:nr.get(e,t+16),remainderFrames:nr.get(e,t+20)})},wf=12,Tf=24,Ef=[16,20,24,32],ep={len:12,get:(e,t)=>({channelLayoutTag:H.get(e,t),channelBitmap:H.get(e,t+4),numberChannelDescriptions:H.get(e,t+8)})}})),np=n({CafParser:()=>op}),rp,ip,ap,op,sp=e((()=>{fe(),W(),at(),br(),tp(),rp={lpcm:{codec:`PCM`,lossless:!0},ima4:{codec:`IMA4 ADPCM`,lossless:!1},alac:{codec:`ALAC`,lossless:!0},flac:{codec:`FLAC`,lossless:!0},ulaw:{codec:`ITU-T G.711 mu-law`,lossless:!1},alaw:{codec:`ITU-T G.711 A-law`,lossless:!1},".mp1":{codec:`MPEG-1 Layer I`,lossless:!1},".mp2":{codec:`MPEG-1 Layer II`,lossless:!1},".mp3":{codec:`MPEG-1 Layer III`,lossless:!1},"aac ":{codec:`AAC`,lossless:!1},aace:{codec:`AAC`,lossless:!1},aacf:{codec:`AAC`,lossless:!1},aacg:{codec:`AAC`,lossless:!1},aach:{codec:`AAC`,lossless:!1},aacl:{codec:`AAC`,lossless:!1},aacp:{codec:`AAC`,lossless:!1}},ap=ip=4,op=class extends yr{desc;packetTable;dataBytes;expectedFirstChunk=!0;reachedEndOfFile=!1;async parse(){let e=await this.tokenizer.readToken(bf);if(e.fileType!==`caff`)throw new vf(`Invalid file-type, expected 'caff', found '${e.fileType}'`);for(this.metadata.setFormat(`container`,`CAF`),this.metadata.setAudioOnly();!this.reachedEndOfFile&&!this.endOfFileReached();){let e;try{e=await this.tokenizer.readToken(xf)}catch(e){if(e instanceof f)break;throw e}if(this.expectedFirstChunk&&(this.expectedFirstChunk=!1,e.chunkType!==`desc`))throw new vf(`Expected an Audio Description chunk, found '${e.chunkType}'`);await this.readChunk(e)}if(!this.desc)throw new vf(`Missing Audio Description chunk`);this.applyDerivedFormat()}endOfFileReached(){let{size:e}=this.tokenizer.fileInfo;return e!==void 0&&e-this.tokenizer.position<xf.len}async readChunk(e){switch(e.chunkType){case`desc`:return this.readAudioDescription(e.chunkSize);case`kuki`:return this.readMagicCookie(e.chunkSize);case`pakt`:return this.readPacketTable(e.chunkSize);case`data`:return this.readAudioData(e.chunkSize);case`info`:return this.readInfo(e.chunkSize);case`chan`:return this.readChannelLayout(e.chunkSize);default:return this.skipUnknownChunk(e.chunkSize)}}async readAudioDescription(e){if(e<Sf.len)throw new vf(`Audio Description chunk size ${e} is smaller than ${Sf.len}`);this.desc=await this.tokenizer.readToken(Sf),await this.tokenizer.ignore(e-Sf.len),this.applyAudioDescription(this.desc)}applyAudioDescription(e){this.metadata.setFormat(`sampleRate`,e.sampleRate),this.metadata.setFormat(`numberOfChannels`,e.channelsPerFrame),e.bitsPerChannel>0&&this.metadata.setFormat(`bitsPerSample`,e.bitsPerChannel);let t=rp[e.formatId];this.metadata.setFormat(`codec`,t?t.codec:e.formatId),t&&this.metadata.setFormat(`lossless`,t.lossless)}async readMagicCookie(e){if(!this.desc||this.desc.bitsPerChannel>0||e<0)return this.skipUnknownChunk(e);let t=new Uint8Array(Math.min(e,64)),n=await this.tokenizer.readBuffer(t,{mayBeLess:!0}),r=hf(this.desc.formatId,t.subarray(0,n));r&&this.metadata.setFormat(`bitsPerSample`,r),await this.tokenizer.ignore(e-n)}async readPacketTable(e){let t=this.desc;if(!t)throw new vf(`Packet Table chunk found before the Audio Description chunk`);if(e<Cf.len)throw new vf(`Packet Table chunk size ${e} is smaller than ${Cf.len}`);this.validateChunkAvailability(e,`Packet Table`);let n=await this.tokenizer.readToken(Cf);mf(await this.readChunkBody(e-Cf.len,`Packet Table`),t,n.numberPackets),this.packetTable=n}async readAudioData(e){if(e>=0&&e<ip)throw new vf(`Audio Data chunk size ${e} is too small to hold mEditCount`);if(e>=0&&this.validateChunkAvailability(e,`Audio Data`),await this.tokenizer.ignore(ip)!==ip)throw new f;if(e===-1){this.reachedEndOfFile=!0;let{size:e}=this.tokenizer.fileInfo;if(e!==void 0){this.dataBytes=e-this.tokenizer.position,await this.tokenizer.ignore(this.dataBytes);return}if(!this.options.duration)return;let t=this.desc;if(!t||t.sampleRate<=0||this.deriveFrameCount(t)!==void 0||t.bytesPerPacket<=0||t.framesPerPacket<=0)return;this.dataBytes=await this.readToPhysicalEof();return}let t=e-ip;if(await this.tokenizer.ignore(t)!==t)throw new f;this.dataBytes=t}async readToPhysicalEof(){let e=new Uint8Array(65536),t=0;for(;;){let n=await this.tokenizer.readBuffer(e,{mayBeLess:!0});if(n===0)return t;t+=n}}async readInfo(e){if(e<ap)throw new vf(`Information chunk size ${e} is too small to hold mNumEntries`);let t=_f(await this.readChunkBody(e,`Information`),xe(this.options));for(let{key:e,value:n}of t){if([`artist`,`composer`,`lyricist`,`genre`].includes(e)){let e=1;for(let t=n.indexOf(`,`);t>=0;t=n.indexOf(`,`,t+1))++e;if(e>xe(this.options))throw new vf(`Comma-separated value count ${e} exceeds entry limit ${xe(this.options)}`)}await this.metadata.addTag(`CAF`,e,n)}}async readChannelLayout(e){if(e<ep.len)throw new vf(`Channel Layout chunk size ${e} is smaller than ${ep.len}`);this.validateChunkAvailability(e,`Channel Layout`);let t=await this.tokenizer.readToken(ep),n=t.numberChannelDescriptions*20,r=ep.len+n;if(r>e)throw new vf(`Channel Layout chunk declares ${t.numberChannelDescriptions} description(s) which exceed its size of ${e}`);let i=n>0?gf(await this.readChunkBody(n,`Channel Layout`),t.numberChannelDescriptions,xe(this.options)):[];await this.addChannelLayout(t,i),await this.tokenizer.ignore(e-r)}async addChannelLayout(e,t){await this.metadata.addTag(`CAF`,`channelLayoutTag`,e.channelLayoutTag),await this.metadata.addTag(`CAF`,`channelLayoutBitmap`,e.channelBitmap),t.length>0&&await this.metadata.addTag(`CAF`,`channelLayoutDescriptions`,t)}validateChunkAvailability(e,t){let{size:n}=this.tokenizer.fileInfo;if(n!==void 0){let r=n-this.tokenizer.position;if(e>r)throw new vf(`${t} chunk size ${e} exceeds available input size ${r}`)}}async readChunkBody(e,t){return this.validateChunkAvailability(e,t),this.readToken(new _r(e))}async skipUnknownChunk(e){if(e<0)throw new vf(`Chunk size ${e} may only be -1 for an Audio Data chunk`);await this.tokenizer.ignore(e)}applyDerivedFormat(){let e=this.desc;if(!e||e.sampleRate<=0)return;let t=this.deriveFrameCount(e);if(t===void 0)return;let n=t/e.sampleRate;this.metadata.setFormat(`numberOfSamples`,t),this.metadata.setFormat(`duration`,n),this.dataBytes!==void 0&&this.metadata.setFormat(`bitrate`,8*this.dataBytes/n)}deriveFrameCount(e){let t=this.packetTable;if(t&&t.numberValidFrames>0)return t.numberValidFrames;if(e.bytesPerPacket>0&&e.framesPerPacket>0&&this.dataBytes!==void 0){let t=Math.floor(this.dataBytes/e.bytesPerPacket)*e.framesPerPacket;if(t>0)return t}}}})),cp,lp,up=e((()=>{lp={parserType:`caf`,extensions:[`.caf`,`.caff`],mimeTypes:[`audio/caf`,`application/caf`],async load(){return cp??=(await Promise.resolve().then(()=>(sp(),np))).CafParser}}}));function dp(e){return yp.test(e)}function fp(e,t=L,n=I){return dp(e)?_p(e,t,n):mp(e)}function pp(e){return{...e,contentType:e.contentType??oo.lyrics,timeStampFormat:e.timeStampFormat??so.notSynchronized,syncText:e.syncText??[]}}function mp(e){return{contentType:oo.lyrics,timeStampFormat:so.notSynchronized,text:e.trim(),syncText:[]}}function hp(e,t,n){let r=n?Number.parseInt(n.padEnd(3,`0`),10):0;return(Number.parseInt(e,10)*60+Number.parseInt(t,10))*1e3+r}function gp(e,t){let n=[],r=e=>{if(n.length>=t)throw new Tp(`Word count exceeds entry limit`);n.push(e)},i,a=0,o=!1;for(let t of e.matchAll(Cp))o=!0,t.index>a&&r({timestamp:i,text:e.slice(a,t.index)}),i=hp(t[1],t[2],t[3]),a=t.index+t[0].length;if(!o)return;a<e.length&&r({timestamp:i,text:e.slice(a)});let s=0,c=n.length;for(;s<c&&n[s].text.trim()===``;)++s;for(;c>s&&n[c-1].text.trim()===``;)--c;let l=n.slice(s,c);return l.length>0&&(l[0].text=l[0].text.trimStart(),l[l.length-1].text=l[l.length-1].text.trimEnd()),l}function _p(e,t=L,n=I,r=!1){let i=1;for(let t=0;t<e.length;++t){let n=e.charCodeAt(t);(n===10||n===13&&e.charCodeAt(t+1)!==10)&&++i}if(i>t)throw new Tp(`Line count ${i} exceeds entry limit ${t}`);let a=[],o=[],s=!1,c=0,l=!1,u=0,d=0,f=e=>{if((u+=e.length+ +(d++>0))>n)throw new Tp(`Lyrics text length exceeds allocation limit ${n}`)};for(let n of e.split(bp)){let e=n.match(xp);if(!e){let e=n.trim();e.length>0&&!wp.test(e)&&(f(e),(a.length>0?a[a.length-1].untimed:o).push(e));continue}let i=n.slice(e[0].length).trim(),u=0,d=r?gp(i,t-c):void 0;for(let[,n,r,o]of e[1].matchAll(Sp)){let e=hp(n,r,o);if((c+=d?.length||1)>t)throw new Tp(`Line count ${c} exceeds entry limit ${t}`);let s=d?.map(t=>({timestamp:t.timestamp??e,text:t.text})),p=s?s.map(e=>e.text).join(``):i;f(p),a.push({timestamp:s?.[0]?.timestamp??e,text:p,untimed:[],...s&&{words:s}}),l||=s!==void 0,++u}s||=u>1}s&&a.sort((e,t)=>e.timestamp-t.timestamp);let p=o,m=[];for(let{timestamp:e,text:t,untimed:n,words:r}of a){if(l){let n=m.length>0?`
`:``;(r?.length?r:[{timestamp:e,text:t}]).forEach((e,t)=>{m.push({timestamp:e.timestamp,text:t===0?n+e.text:e.text})})}else m.push({timestamp:e,text:t});p.push(t);for(let e of n)p.push(e)}return l&&a.length===1&&m.length>1&&(m[m.length-1].text+=`
`),{contentType:oo.lyrics,timeStampFormat:so.milliseconds,text:p.join(`
`),syncText:m}}var vp,yp,bp,xp,Sp,Cp,wp,Tp,Ep=e((()=>{at(),N(),Sl(),vp=`\\[\\d{1,3}:\\d{2}(?:[.:]\\d{1,3})?]`,yp=RegExp(`(?:^\\uFEFF?|[\\r\\n])[ \\t]*${vp}`),bp=/\r\n?|\n/,xp=RegExp(`^\\uFEFF?[ \\t]*((?:${vp}[ \\t]*)+)`),Sp=/\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?]/g,Cp=/<(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?>/g,wp=/^\[(?:al|ar|au|by|id|la|length|lr|offset|re|ti|tool|ve|#):[^\]]*]$/i,Tp=class extends ye(`lyrics`){}}));function em(e){let t=/^(\d{4})\D(0[1-9]|1[0-2])\D(0[1-9]|[12]\d|3[01])$/.exec(e);return t&&t[1]!==`0000`?t.slice(1).join(`-`):void 0}var tm=e((()=>{}));function nm(e){let{artist:t,artists:n}=e,r=n!==void 0&&n.length>1&&n[0]===t;return t!==void 0&&!r?t:n?.length?n.join(`, `):t}function rm(e){return e.artists??(e.artist===void 0?void 0:[e.artist])}var im,am=e((()=>{im=class{static maxRatingScore=1;static toIntOrNull(e){let t=Number.parseInt(e,10);return Number.isNaN(t)?null:t}static normalizeTrack(e){let t=e.toString().split(`/`,2);return{no:Number.parseInt(t[0],10)||null,of:Number.parseInt(t[1],10)||null}}tagTypes;tagMap;constructor(e,t){this.tagTypes=e,this.tagMap=t}mapGenericTag(e,t){e={id:e.id,value:e.value},this.postMap(e,t);let n=this.getCommonName(e.id);if(n)return{id:n,value:e.value};let r=this.getCustomName(e);return r===void 0?null:{id:`customTags`,value:{name:r,value:e.value}}}getCustomName(e){}getCommonName(e){return Object.hasOwn(this.tagMap,e)?this.tagMap[e]:void 0}postMap(e,t){}}})),om,sm,cm=e((()=>{am(),om={NAME:`title`,AUTH:`artist`,"(c) ":`copyright`,ANNO:`comments`},sm=class extends im{constructor(){super([`AIFF`],om)}}}));function lm(e){let t=um.get(e);if(t)return t;let n=Object.create(null);for(let[t,r]of Object.entries(e))n[t.toUpperCase()]=r;return um.set(e,Object.freeze(n)),n}var um,dm,fm=e((()=>{am(),um=new WeakMap,dm=class extends im{constructor(e,t){super(e,lm(t))}getCommonName(e){return super.getCommonName(e.toUpperCase())}}}));function pm(e,t){let n={};for(let[r,i]of Object.entries(t))n[e+r]=i;return n}var mm,hm,gm,_m,vm=e((()=>{mm={"MusicBrainz Composer Id":`mbComposerId`,"MusicBrainz Original Artist Id":`mbOriginalArtistId`,"MusicBrainz Original Album Id":`mbOriginalReleaseId`,"MusicBrainz Album Status":`releaseStatus`,"MusicBrainz Album Type":`releaseType`,"MusicBrainz Album Release Country":`releaseCountry`,"MusicBrainz Release Track Id":`mbReleaseTrackId`,"MusicBrainz Album Id":`mbReleaseId`,"MusicBrainz Artist Id":`mbArtistId`,"MusicBrainz Album Artist Id":`mbAlbumArtistId`,"MusicBrainz Release Group Id":`mbReleaseGroupId`,"MusicBrainz Work Id":`mbWorkId`,"MusicBrainz Disc Id":`mbDiscId`,"MusicBrainz TRM Id":`mbTrmId`},hm={MUSICBRAINZ_COMPOSERID:`mbComposerId`,MUSICBRAINZ_ORIGINALARTISTID:`mbOriginalArtistId`,MUSICBRAINZ_ORIGINALALBUMID:`mbOriginalReleaseId`,MUSICBRAINZ_ALBUMID:`mbReleaseId`,MUSICBRAINZ_ARTISTID:`mbArtistId`,MUSICBRAINZ_ALBUMARTISTID:`mbAlbumArtistId`,MUSICBRAINZ_RELEASEGROUPID:`mbReleaseGroupId`,MUSICBRAINZ_WORKID:`mbWorkId`,MUSICBRAINZ_TRMID:`mbTrmId`,MUSICBRAINZ_DISCID:`mbDiscId`},gm={REPLAYGAIN_ALBUM_RANGE:`replayGainAlbumRange`,REPLAYGAIN_TRACK_RANGE:`replayGainTrackRange`,REPLAYGAIN_REFERENCE_LOUDNESS:`replayGainReferenceLoudness`,REPLAYGAIN_TRACK_GAIN:`replayGainTrackGain`,REPLAYGAIN_TRACK_PEAK:`replayGainTrackPeak`,REPLAYGAIN_ALBUM_GAIN:`replayGainAlbumGain`,REPLAYGAIN_ALBUM_PEAK:`replayGainAlbumPeak`},_m={DISCOGS_ARTIST_ID:`discogsArtistId`,DISCOGS_ARTISTS:`artists`,DISCOGS_ARTIST_NAME:`artists`,DISCOGS_ALBUM_ARTISTS:`albumArtists`,DISCOGS_CATALOG:`catalogNumber`,DISCOGS_COUNTRY:`releaseCountry`,DISCOGS_DATE:`originalDate`,DISCOGS_LABEL:`labels`,DISCOGS_LABEL_ID:`discogsLabelId`,DISCOGS_MASTER_RELEASE_ID:`discogsMasterReleaseId`,DISCOGS_RATING:`discogsRating`,DISCOGS_RELEASED:`date`,DISCOGS_RELEASE_ID:`discogsReleaseId`,DISCOGS_VOTES:`discogsVotes`}})),ym,bm,xm=e((()=>{am(),vm(),ym={...hm,DIRECTOR:`directors`,ORIGINALFILENAME:`originalFilename`,ITUNES_CDDB_1:`itunesCddb1`,...gm,TECHNICIAN:`technicians`,LONGDESCRIPTION:`longDescription`,TVSHOW:`tvShow`,TVSHOWSORT:`tvShowSort`,TVSEASON:`tvSeason`,TVEPISODE:`tvEpisode`,TVEPISODEID:`tvEpisodeId`,TVNETWORK:`tvNetwork`,PODCAST:`podcast`,PODCASTURL:`podcastUrl`,GAPLESS:`gapless`,MUSICIP_FINGERPRINT:`musicIpFingerprint`,"PERFORMER:INSTRUMENT":`performer:instrument`,AVERAGELEVEL:`averageLevel`,PEAKLEVEL:`peakLevel`,ORIGINALALBUM:`originalAlbum`,ORIGINALARTIST:`originalArtist`,CATEGORY:`categories`,HDVIDEO:`hdVideo`,KEYWORDS:`keywords`,MOVEMENTNAME:`movement`,MOVEMENT:`movement`,MOVEMENTNUMBER:`movementNumber`,MOVEMENTTOTAL:`movementTotal`,PODCASTID:`podcastId`,SHOWMOVEMENT:`showMovement`,STIK:`stik`,PLAYCOUNTER:`playCounter`,TITLE:`title`,ARTIST:`artist`,ARTISTS:`artists`,ALBUMARTISTS:`albumArtists`,ALBUMARTIST:`albumArtist`,"ALBUM ARTIST":`albumArtist`,ALBUM:`album`,DATE:`date`,ORIGINALDATE:`originalDate`,ORIGINALYEAR:`originalYear`,RELEASEDATE:`releaseDate`,RECORDINGDATE:`recordingDate`,COMMENT:`comments`,DESCRIPTION:`description`,TRACKNUMBER:`trackNumber`,DISCNUMBER:`discNumber`,GENRE:`genres`,METADATA_BLOCK_PICTURE:`picture`,COMPOSER:`composers`,LYRICS:`lyrics`,UNSYNCEDLYRICS:`lyrics`,ALBUMSORT:`albumSort`,TITLESORT:`titleSort`,WORK:`work`,ARTISTSORT:`artistSort`,ALBUMARTISTSORT:`albumArtistSort`,COMPOSERSORT:`composerSort`,LYRICIST:`lyricists`,WRITER:`writers`,CONDUCTOR:`conductors`,PERFORMER:`performer:instrument`,REMIXER:`remixers`,ARRANGER:`arrangers`,ENGINEER:`engineers`,PRODUCER:`producers`,DJMIXER:`djMixers`,MIXER:`mixers`,LABEL:`labels`,ORGANIZATION:`labels`,PUBLISHER:`labels`,GROUPING:`grouping`,SUBTITLE:`subtitles`,DISCSUBTITLE:`discSubtitle`,TRACKTOTAL:`trackTotal`,DISCTOTAL:`discTotal`,COMPILATION:`compilation`,RATING:`rating`,BPM:`bpm`,KEY:`key`,MOOD:`mood`,MEDIA:`media`,CATALOGNUMBER:`catalogNumber`,RELEASESTATUS:`releaseStatus`,RELEASETYPE:`releaseType`,RELEASECOUNTRY:`releaseCountry`,SCRIPT:`script`,LANGUAGE:`language`,COPYRIGHT:`copyright`,LICENSE:`license`,ENCODEDBY:`encodedBy`,ENCODERSETTINGS:`encoderSettings`,BARCODE:`barcode`,ISRC:`isrcs`,ASIN:`asin`,MUSICBRAINZ_TRACKID:`mbRecordingId`,MUSICBRAINZ_RELEASETRACKID:`mbReleaseTrackId`,ACOUSTID_ID:`acoustId`,ACOUSTID_FINGERPRINT:`acoustIdFingerprint`,ACOUSTID_ID_FINGERPRINT:`acoustIdFingerprint`,MUSICIP_PUID:`musicIpPuid`,FINGERPRINT:`musicIpFingerprint`,WEBSITE:`website`,NOTES:`notes`,TOTALTRACKS:`trackTotal`,TOTALDISCS:`discTotal`,..._m,CATALOGID:`catalogNumber`,STYLE:`genres`,REPLAYGAIN_MINMAX:`replayGainTrackMinMax`,REPLAYGAIN_ALBUM_MINMAX:`replayGainAlbumMinMax`,REPLAYGAIN_UNDO:`replayGainUndo`},bm=class e extends im{hasStandardDate=!1;static toRating(e,t,n){return{source:e?e.toLowerCase():void 0,rating:Number.parseFloat(t)/n*im.maxRatingScore}}constructor(){super([`vorbis`],ym)}mapGenericTag(e,t){if(e.id===`FINGERPRINT`&&(typeof e.value!=`string`||!e.value.startsWith(`MusicMagic Fingerprint`)))return null;if(e.id===`DATE`){if(typeof e.value!=`string`||e.value.trim().length===0)return null;this.hasStandardDate=!0}else if(e.id===`DISCOGS_RELEASED`&&this.hasStandardDate)return null;return super.mapGenericTag(e,t)}postMap(t){if(t.id===`FINGERPRINT`&&(t.value=t.value.slice(22).trimStart()),t.id===`RATING`)t.value=e.toRating(void 0,t.value,100);else if(t.id.indexOf(`RATING:`)===0){let n=t.id.split(`:`,2);t.value=e.toRating(n[1],t.value,1),t.id=n[0]}}}})),Sm,Cm,wm,Tm=e((()=>{fm(),vm(),xm(),Sm={...hm,DIRECTOR:`directors`,ORIGINALFILENAME:`originalFilename`,ITUNES_CDDB_1:`itunesCddb1`,...gm,Title:`title`,Artist:`artist`,Artists:`artists`,"Album Artist":`albumArtist`,Key:`key`,"Original Artist":`originalArtist`,Originalalbum:`originalAlbum`,MOVEMENTNAME:`movement`,MOVEMENT:`movementNumber`,MOVEMENTNUMBER:`movementNumber`,MOVEMENTTOTAL:`movementTotal`,SHOWMOVEMENT:`showMovement`,"Album Artists":`albumArtists`,ALBUMARTISTS:`albumArtists`,Album:`album`,Year:`date`,Date:`date`,Originalyear:`originalYear`,Originaldate:`originalDate`,Releasedate:`releaseDate`,Recordingdate:`recordingDate`,Comment:`comments`,Track:`trackNumber`,Disc:`discNumber`,DISCNUMBER:`discNumber`,Genre:`genres`,"Cover Art (Front)":`picture`,"Cover Art (Back)":`picture`,Composer:`composers`,Lyrics:`lyrics`,ALBUMSORT:`albumSort`,TITLESORT:`titleSort`,WORK:`work`,ARTISTSORT:`artistSort`,ALBUMARTISTSORT:`albumArtistSort`,COMPOSERSORT:`composerSort`,Lyricist:`lyricists`,Writer:`writers`,Conductor:`conductors`,Performer:`performer:instrument`,MixArtist:`remixers`,Arranger:`arrangers`,Engineer:`engineers`,Producer:`producers`,DJMixer:`djMixers`,Mixer:`mixers`,Label:`labels`,Grouping:`grouping`,Subtitle:`subtitles`,DiscSubtitle:`discSubtitle`,Compilation:`compilation`,BPM:`bpm`,Mood:`mood`,Media:`media`,CatalogNumber:`catalogNumber`,MUSICBRAINZ_ALBUMSTATUS:`releaseStatus`,MUSICBRAINZ_ALBUMTYPE:`releaseType`,RELEASECOUNTRY:`releaseCountry`,Script:`script`,Language:`language`,Copyright:`copyright`,LICENSE:`license`,EncodedBy:`encodedBy`,EncoderSettings:`encoderSettings`,Barcode:`barcode`,ISRC:`isrcs`,ASIN:`asin`,musicbrainz_trackid:`mbRecordingId`,musicbrainz_releasetrackid:`mbReleaseTrackId`,Acoustid_Id:`acoustId`,ACOUSTID_FINGERPRINT:`acoustIdFingerprint`,MUSICIP_PUID:`musicIpPuid`,Weblink:`website`,MP3GAIN_ALBUM_MINMAX:`replayGainAlbumMinMax`,MP3GAIN_MINMAX:`replayGainTrackMinMax`,MP3GAIN_UNDO:`replayGainUndo`,RATING:`rating`},Cm=new Set([`ITUNPGAP`,`ITUNES_CDDB_1`]),wm=class extends dm{constructor(){super([`APEv2`],Sm)}postMap(e){let t=e.id.toUpperCase();(t===`COVER ART (FRONT)`||t===`COVER ART (BACK)`)&&typeof e.value==`object`&&e.value!==null&&(e.value.type=t===`COVER ART (FRONT)`?`Cover (front)`:`Cover (back)`),t.startsWith(`COMMENT `)&&!Cm.has(t.slice(8))&&typeof e.value==`string`&&(e.value={descriptor:e.id.slice(8),text:e.value},e.id=`Comment`),t===`RATING`?e.value=bm.toRating(void 0,e.value,100):t.startsWith(`RATING:`)&&(e.value=bm.toRating(e.id.slice(7),e.value,1),e.id=`RATING`)}}})),Em,eh,th=e((()=>{am(),vm(),pi(),Em={"MusicBrainz/Composer Id":`mbComposerId`,"MusicBrainz/Original Artist Id":`mbOriginalArtistId`,"MusicBrainz/Original Album Id":`mbOriginalReleaseId`,"WM/Director":`directors`,"WM/OriginalFilename":`originalFilename`,...gm,replaygain_album_range:`replayGainAlbumRange`,replaygain_track_range:`replayGainTrackRange`,replaygain_reference_loudness:`replayGainReferenceLoudness`,Title:`title`,Author:`artist`,"WM/AlbumArtist":`albumArtist`,"WM/ALBUMARTISTS":`albumArtists`,"WM/AlbumArtists":`albumArtists`,"WM/AlbumTitle":`album`,"WM/Year":`date`,"WM/OriginalReleaseTime":`originalDate`,"WM/RecordingDate":`recordingDate`,"WM/OriginalReleaseYear":`originalYear`,Description:`comments`,"WM/TrackNumber":`trackNumber`,TotalTracks:`trackTotal`,"WM/PartOfSet":`discNumber`,"WM/Genre":`genres`,"WM/Composer":`composers`,"WM/Lyrics_Synchronised":`lyrics`,"WM/Lyrics":`lyrics`,"WM/AlbumSortOrder":`albumSort`,"WM/TitleSortOrder":`titleSort`,"WM/ArtistSortOrder":`artistSort`,"WM/AlbumArtistSortOrder":`albumArtistSort`,"WM/ComposerSortOrder":`composerSort`,"WM/Writer":`lyricists`,"WM/Conductor":`conductors`,"WM/ModifiedBy":`remixers`,"WM/Engineer":`engineers`,"WM/Producer":`producers`,"WM/DJMixer":`djMixers`,"WM/Mixer":`mixers`,"WM/Publisher":`labels`,"WM/ContentGroupDescription":`grouping`,"WM/SubTitle":`subtitles`,"WM/SetSubTitle":`discSubtitle`,replaygain_track_gain:`replayGainTrackGain`,replaygain_track_peak:`replayGainTrackPeak`,replaygain_album_gain:`replayGainAlbumGain`,replaygain_album_peak:`replayGainAlbumPeak`,"WM/IsCompilation":`compilation`,"WM/SharedUserRating":`rating`,POPULARIMETER:`rating`,"WM/BeatsPerMinute":`bpm`,"WM/Mood":`mood`,"WM/Media":`media`,"WM/CatalogNo":`catalogNumber`,"MusicBrainz/Album Status":`releaseStatus`,"MusicBrainz/Album Type":`releaseType`,"MusicBrainz/Album Release Country":`releaseCountry`,"WM/Script":`script`,"WM/Language":`language`,Copyright:`copyright`,LICENSE:`license`,"WM/EncodedBy":`encodedBy`,"WM/EncodingSettings":`encoderSettings`,"WM/Barcode":`barcode`,"WM/ISRC":`isrcs`,"MusicBrainz/Track Id":`mbRecordingId`,"MusicBrainz/Release Track Id":`mbReleaseTrackId`,"MusicBrainz/Album Id":`mbReleaseId`,"MusicBrainz/Artist Id":`mbArtistId`,"MusicBrainz/Album Artist Id":`mbAlbumArtistId`,"MusicBrainz/Release Group Id":`mbReleaseGroupId`,"MusicBrainz/Work Id":`mbWorkId`,"MusicBrainz/TRM Id":`mbTrmId`,"MusicBrainz/Disc Id":`mbDiscId`,"Acoustid/Id":`acoustId`,"Acoustid/Fingerprint":`acoustIdFingerprint`,"MusicIP/PUID":`musicIpPuid`,"WM/ARTISTS":`artists`,ARTISTS:`artists`,"WM/InitialKey":`key`,ASIN:`asin`,"WM/Work":`work`,"WM/AuthorURL":`website`,"WM/Picture":`picture`},eh=class e extends im{static toRating(e){let t=typeof e==`number`?e:Number.parseFloat(e);return!Number.isFinite(t)||t<=0?{rating:void 0}:{rating:t/99}}constructor(){super([`asf`],Em)}postMap(t,n){if(/^replayGain(Track|Album)(Gain|Peak)$/.test(this.getCommonName(t.id)??``)){let e=typeof t.value==`string`?t.value.trim().match(/^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)\s*(dB)?$/i):null,r=e?`${e[1]}${e[2]?` dB`:``}`:void 0,i=r?li(r):void 0;!i||!Number.isFinite(i.ratio)||Number.isNaN(i.dB)?(n.addWarning(`Invalid ASF ReplayGain value for ${t.id}`),t.id=``):t.value=r}switch(t.id===`WM/Lyrics_Synchronised`&&typeof t.value!=`string`&&(n.addWarning(`Unsupported binary ASF synchronized lyrics`),t.id=``),t.id){case`POPULARIMETER`:{let[e,r]=t.value.split(`|`,2),i=Number(r),a=/^\d+$/.test(r)&&Number.isInteger(i)&&i>=0&&i<=255;a||n.addWarning(`Invalid ASF POPULARIMETER rating: ${r}`),t.value={source:e,rating:a&&i>0?(i-1)/254*im.maxRatingScore:void 0};break}case`WM/SharedUserRating`:{let n=t.id.split(`:`,2);t.value=e.toRating(t.value),t.id=n[0]}}}}})),nh,rh,ih,ah=e((()=>{am(),nh={tempo:`bpm`,"key signature":`key`,artist:`artist`,album:`album`,"track number":`trackNumber`,year:`year`,composer:`composers`,lyricist:`lyricists`,genre:`genres`,title:`title`,"recorded date":`date`,comments:`comments`,copyright:`copyright`,"source encoder":`encoderSettings`,"encoding application":`encodedBy`},rh=new Set([`artist`,`composer`,`lyricist`,`genre`]),ih=class extends im{constructor(){super([`CAF`],nh)}mapGenericTag(e,t){return rh.has(e.id)&&typeof e.value==`string`&&(e={id:e.id,value:e.value.split(`,`).map(e=>e.trim()).filter(e=>e.length>0)}),super.mapGenericTag(e,t)}}})),oh,sh,ch=e((()=>{am(),oh={title:`title`,artist:`artist`,album:`album`,year:`year`,comment:`comments`,track:`trackNumber`,genre:`genres`},sh=class extends im{constructor(){super([`ID3v1`],oh)}}}));function lh(e){if(e.id===`WXXX`||e.id===`WXX`){let{url:t,description:n}=e.value;return{type:`user`,url:t,description:n}}return Object.hasOwn(mh,e.id)?{type:mh[e.id],url:e.value}:void 0}function uh(e){return(e===`TXXX`||e.startsWith(`TXXX:`))&&!hh.has(e.toUpperCase())}var dh,fh,ph,mh,hh,gh,_h=e((()=>{W(),fm(),am(),vm(),pi(),dh={arranger:`arrangers`,engineer:`engineers`,producer:`producers`,"DJ-mix":`djMixers`,mix:`mixers`},fh={...mm,...gm,DIRECTOR:`directors`,iTunes_CDDB_1:`itunesCddb1`,WORK:`work`,TECHNICIAN:`technicians`,LONGDESCRIPTION:`longDescription`,TVSHOW:`tvShow`,TVSHOWSORT:`tvShowSort`,TVSEASON:`tvSeason`,TVEPISODE:`tvEpisode`,TVEPISODEID:`tvEpisodeId`,TVNETWORK:`tvNetwork`,GAPLESS:`gapless`,PERFORMER:`performer:instrument`,"PERFORMER:INSTRUMENT":`performer:instrument`,NOTES:`notes`,HDVIDEO:`hdVideo`,SHOWMOVEMENT:`showMovement`,STIK:`stik`,Artists:`artists`,ALBUMARTISTS:`albumArtists`,Writer:`writers`,CATALOGNUMBER:`catalogNumber`,RELEASECOUNTRY:`releaseCountry`,SCRIPT:`script`,LICENSE:`license`,BARCODE:`barcode`,ISRC:`isrcs`,ASIN:`asin`,originalyear:`originalYear`,ACOUSTID_ID:`acoustId`,"Acoustid Id":`acoustId`,"Acoustid Fingerprint":`acoustIdFingerprint`,"MusicIP PUID":`musicIpPuid`,"MusicMagic Fingerprint":`musicIpFingerprint`,MOOD:`mood`,RELEASEDATE:`releaseDate`,..._m,CATALOGID:`catalogNumber`,STYLE:`genres`,MP3GAIN_MINMAX:`replayGainTrackMinMax`,MP3GAIN_ALBUM_MINMAX:`replayGainAlbumMinMax`,MP3GAIN_UNDO:`replayGainUndo`,RECORDINGDATE:`recordingDate`},ph={TOFN:`originalFilename`,TIT2:`title`,TPE1:`artist`,TPE2:`albumArtist`,TALB:`album`,TDRV:`date`,TORY:`originalYear`,TPOS:`discNumber`,TCON:`genres`,APIC:`picture`,TCOM:`composers`,USLT:`lyrics`,TSOA:`albumSort`,TSOT:`titleSort`,TOAL:`originalAlbum`,TSOP:`artistSort`,TSO2:`albumArtistSort`,TSOC:`composerSort`,TEXT:`lyricists`,TPE3:`conductors`,TPE4:`remixers`,...pm(`IPLS:`,dh),TPUB:`labels`,TIT1:`grouping`,TIT3:`subtitles`,TRCK:`trackNumber`,TCMP:`compilation`,POPM:`rating`,TBPM:`bpm`,TMED:`media`,TLAN:`language`,TCOP:`copyright`,TENC:`encodedBy`,TSSE:`encoderSettings`,"UFID:http://musicbrainz.org":`mbRecordingId`,WOAR:`website`,TDRC:`date`,TYER:`year`,TDOR:`originalDate`,...pm(`TIPL:`,dh),TMOO:`mood`,...pm(`TXXX:`,fh),WCOP:`license`,TSRC:`isrcs`,SYLT:`lyrics`,TSST:`discSubtitle`,TKEY:`key`,COMM:`comments`,TOPE:`originalArtist`,"PRIV:AverageLevel":`averageLevel`,"PRIV:PeakValue":`peakLevel`,"PRIV:PeakLevel":`peakLevel`,MVNM:`movement`,MVIN:`movementNumber`,PCST:`podcast`,TCAT:`categories`,TDES:`description`,TDRL:`releaseDate`,TGID:`podcastId`,TKWD:`keywords`,WFED:`podcastUrl`,WCOM:`urls`,WOAF:`urls`,WOAS:`urls`,WORS:`urls`,WPAY:`urls`,WPUB:`urls`,WXXX:`urls`,GRP1:`grouping`,PCNT:`playCounter`},mh={WCOM:`commercial`,WOAF:`audioFile`,WOAS:`audioSource`,WORS:`radioStation`,WPAY:`payment`,WPUB:`publisher`,WCM:`commercial`,WAF:`audioFile`,WAS:`audioSource`,WPB:`publisher`},hh=new Set(Object.keys(ph).map(e=>e.toUpperCase())),gh=class e extends dm{static toRating(e){return{source:e.email,rating:e.rating>0?(e.rating-1)/254*im.maxRatingScore:void 0}}constructor(){super([`ID3v2.3`,`ID3v2.4`],ph)}getCustomName(e){return uh(e.id)&&typeof e.value==`string`?e.id.slice(5):void 0}postMap(t,n){switch(t.id){case`UFID`:{let e=t.value;e.owner_identifier===`http://musicbrainz.org`&&(t.id+=`:${e.owner_identifier}`,t.value=ti(e.identifier,`latin1`))}break;case`PRIV`:{let e=t.value;switch(e.owner_identifier){case`AverageLevel`:case`PeakValue`:case`PeakLevel`:t.id+=`:${e.owner_identifier}`,t.value=e.data.length===4?V.get(e.data,0):null,t.value===null&&n.addWarning(`Failed to parse PRIV:${e.owner_identifier}`);break;default:n.addWarning(`Unknown PRIV owner-identifier: ${e.owner_identifier.slice(0,128)}`)}}break;case`POPM`:t.value=e.toRating(t.value);break;default:t.value=lh(t)??t.value}}}})),vh,yh,bh=e((()=>{fm(),vm(),_h(),vh={TT2:`title`,TP1:`artist`,TP2:`albumArtist`,TAL:`album`,TYE:`year`,COM:`comments`,ULT:`lyrics`,...pm(`IPL:`,dh),TRK:`trackNumber`,TPA:`discNumber`,TCO:`genres`,PIC:`picture`,TCM:`composers`,TOR:`originalDate`,TOT:`originalAlbum`,TXT:`lyricists`,TP3:`conductors`,TPB:`labels`,TT1:`grouping`,TT3:`subtitles`,TLA:`language`,TCR:`copyright`,WCP:`license`,TEN:`encodedBy`,TSS:`encoderSettings`,WAR:`website`,PCS:`podcast`,TCP:`compilation`,TDR:`date`,TS2:`albumArtistSort`,TSA:`albumSort`,TSC:`composerSort`,TSP:`artistSort`,TST:`titleSort`,WFD:`podcastUrl`,TBP:`bpm`,GP1:`grouping`,WCM:`urls`,WAF:`urls`,WAS:`urls`,WPB:`urls`,WXX:`urls`,...pm(`TXX:`,fh)},yh=class extends dm{constructor(){super([`ID3v2.2`],vh)}getCustomName(e){let t=e.id===`TXX`||e.id.startsWith(`TXX:`)?`TXXX${e.id.slice(3)}`:void 0;return t&&uh(t)&&typeof e.value==`string`?t.slice(5):void 0}postMap(e){e.value=lh(e)??e.value}}})),xh,Sh,Ch=e((()=>{fm(),xh={"segment:title":`title`,"album:ARTIST":`albumArtist`,"album:ARTISTSORT":`albumArtistSort`,"album:TITLE":`album`,"album:DATE_RECORDED":`originalDate`,"album:DATE_RELEASED":`releaseDate`,"album:PART_NUMBER":`discNumber`,"album:TOTAL_PARTS":`trackTotal`,"track:ALBUM":`album`,"track:ALBUM_ARTIST":`albumArtist`,"track:COMPOSER":`composers`,"track:DATE":`date`,"track:DISC":`discNumber`,"track:ARTIST":`artist`,"track:ARTISTSORT":`artistSort`,"track:TITLE":`title`,"track:PART_NUMBER":`trackNumber`,"track:COMMENT":`comments`,"track:DESCRIPTION":`description`,"track:LANGUAGE":`language`,"track:MUSICBRAINZ_TRACKID":`mbRecordingId`,"track:MUSICBRAINZ_ALBUMID":`mbReleaseId`,"track:MUSICBRAINZ_ARTISTID":`mbArtistId`,"track:PUBLISHER":`labels`,"track:GENRE":`genres`,"track:ENCODER":`encodedBy`,"track:ENCODER_OPTIONS":`encoderSettings`,"edition:TOTAL_PARTS":`discTotal`,picture:`picture`},Sh=class extends dm{constructor(){super([`matroska`],xh)}mapGenericTag(e,t){return e.id!==`picture`&&typeof e.value!=`string`?null:super.mapGenericTag(e,t)}}})),wh,Th,Eh=e((()=>{vm(),wh=`----:com.apple.iTunes:`,Th={catg:`categories`,egid:`podcastId`,purl:`podcastUrl`,tvsh:`tvShow`,sosn:`tvShowSort`,tven:`tvEpisodeId`,tvnn:`tvNetwork`,keyw:`keywords`,"©nam":`title`,"©ART":`artist`,aART:`albumArtist`,"©alb":`album`,"©day":`date`,"©gen":`genres`,"©wrt":`composers`,"©cmt":`comments`,cprt:`copyright`,desc:`description`,ldes:`longDescription`,"©wrk":`work`,"©mvn":`movement`,"©dir":`directors`,"©too":`encodedBy`,"©grp":`grouping`,soal:`albumSort`,sonm:`titleSort`,soar:`artistSort`,soaa:`albumArtistSort`,soco:`composerSort`,...pm(wh,{...mm,iTunes_CDDB_1:`itunesCddb1`,REPLAYGAIN_ALBUM_RANGE:`replayGainAlbumRange`,REPLAYGAIN_TRACK_RANGE:`replayGainTrackRange`,REPLAYGAIN_REFERENCE_LOUDNESS:`replayGainReferenceLoudness`,ARRANGER:`arrangers`,PERFORMER:`performer:instrument`,ARTISTS:`artists`,ALBUMARTISTS:`albumArtists`,LYRICIST:`lyricists`,CONDUCTOR:`conductors`,REMIXER:`remixers`,DJMIXER:`djMixers`,ENGINEER:`engineers`,PRODUCER:`producers`,ORIGINALDATE:`originalDate`,ORIGINALYEAR:`originalYear`,RELEASEDATE:`releaseDate`,RECORDINGDATE:`recordingDate`,MOOD:`mood`,MEDIA:`media`,SUBTITLE:`subtitles`,DISCSUBTITLE:`discSubtitle`,SCRIPT:`script`,ASIN:`asin`,MIXER:`mixers`,LABEL:`labels`,LANGUAGE:`language`,initialkey:`key`,ISRC:`isrcs`,CATALOGNUMBER:`catalogNumber`,BARCODE:`barcode`,LICENSE:`license`,"MusicBrainz Track Id":`mbRecordingId`,"Acoustid Id":`acoustId`,"Acoustid Fingerprint":`acoustIdFingerprint`,"MusicIP PUID":`musicIpPuid`,fingerprint:`musicIpFingerprint`,replaygain_track_gain:`replayGainTrackGain`,replaygain_track_peak:`replayGainTrackPeak`,replaygain_album_gain:`replayGainAlbumGain`,replaygain_album_peak:`replayGainAlbumPeak`,replaygain_track_minmax:`replayGainTrackMinMax`,replaygain_album_minmax:`replayGainAlbumMinMax`,replaygain_undo:`replayGainUndo`})}})),eg,tg,ng,rg=e((()=>{fm(),Eh(),eg={"mdta:title":`title`,"mdta:album":`album`,"mdta:artist":`artist`,"mdta:album_artist":`albumArtist`,"mdta:albumartist":`albumArtist`,"mdta:composer":`composers`,"mdta:date":`date`,"mdta:comment":`comments`,"mdta:description":`description`,"mdta:synopsis":`longDescription`,"mdta:genre":`genres`,"mdta:track":`trackNumber`,"mdta:disc":`discNumber`,"mdta:publisher":`labels`,"mdta:subtitle":`subtitles`,"mdta:language":`language`,"mdta:copyright":`copyright`,"mdta:encoder":`encodedBy`,"mdta:asin":`asin`,"mdta:com.apple.quicktime.title":`title`,"mdta:com.apple.quicktime.album":`album`,"mdta:com.apple.quicktime.artist":`artist`,"mdta:com.apple.quicktime.creationdate":`date`,"mdta:com.apple.quicktime.comment":`comments`,"mdta:com.apple.quicktime.description":`description`,"mdta:com.apple.quicktime.genre":`genres`,"mdta:com.apple.quicktime.copyright":`copyright`,[`${wh}Movement Name`]:`movement`,[`${wh}Movement`]:`movementNumber`,[`${wh}Movement Total`]:`movementTotal`,...Th,[`${wh}Band`]:`albumArtist`,"©com":`comments`,trkn:`trackNumber`,disk:`discNumber`,covr:`picture`,"©lyr":`lyrics`,cpil:`compilation`,tmpo:`bpm`,tvsn:`tvSeason`,tves:`tvEpisode`,pcst:`podcast`,"©cpy":`copyright`,pgap:`gapless`,[`${wh}NOTES`]:`comments`,gnre:`genres`,[`${wh}ALBUMARTISTSORT`]:`albumArtistSort`,"©mvi":`movementNumber`,"©mvc":`movementTotal`,hdvd:`hdVideo`,shwm:`showMovement`,stik:`stik`,rate:`rating`},tg=`iTunes`,ng=class extends dm{constructor(){super([tg],eg)}postMap(e,t){e.id.toUpperCase()===`----:COM.APPLE.ITUNES:FINGERPRINT`&&typeof e.value==`string`&&e.value.startsWith(`MusicMagic Fingerprint`)&&(e.value=e.value.slice(22).trimStart()),e.id===`rate`&&(e.value={source:void 0,rating:Number.parseFloat(e.value)/100})}}})),ig,ag,og=e((()=>{am(),ig={IART:`artist`,ICRD:`date`,"bext.originationDate":`recordingDate`,INAM:`title`,TITL:`title`,IPRD:`album`,ITRK:`trackNumber`,IPRT:`trackNumber`,COMM:`comments`,ICMT:`comments`,ICOP:`copyright`,ICNT:`releaseCountry`,GNRE:`genres`,IWRI:`writers`,RATE:`rating`,YEAR:`year`,ISFT:`encodedBy`,CODE:`encodedBy`,TURL:`website`,IGNR:`genres`,IENG:`engineers`,ITCH:`technicians`,IMED:`media`,IRPD:`album`},ag=class extends im{constructor(){super([`exif`],ig)}}})),sg,cg=e((()=>{cm(),Tm(),th(),ah(),ch(),bh(),_h(),Ch(),rg(),xm(),N(),og(),sg=class{tagMappers={};constructor(){[new sh,new yh,new gh,new ng,new bm,new wm,new eh,new ag,new Sh,new sm,new ih].forEach(e=>{this.registerTagMapper(e)})}mapTag(e,t,n){if(this.tagMappers[e])return this.tagMappers[e].mapGenericTag(t,n);throw new ve(`No generic tag mapper defined for tag-format: ${e}`)}registerTagMapper(e){for(let t of e.tagTypes)this.tagMappers[t]=e}}}));function lg(e){return!Object.hasOwn(hg,e)}function ug(e){return mg[e]?.multiple===!1}function dg(e){return mg[e]?.unique!==!1}var G,fg,pg,mg,hg,gg=e((()=>{G={multiple:!1,unique:!0},fg={multiple:!0,unique:!1},pg={multiple:!0,unique:!0},mg={chapters:fg,customTags:fg,urls:fg,year:G,trackNumber:G,discNumber:G,title:G,artist:G,artists:pg,albumArtist:G,albumArtists:pg,album:G,date:G,originalDate:G,originalYear:G,releaseDate:G,recordingDate:G,comments:fg,genres:pg,picture:pg,composers:pg,lyrics:fg,albumSort:G,titleSort:G,work:G,artistSort:G,albumArtistSort:G,composerSort:G,lyricists:pg,writers:pg,conductors:pg,remixers:pg,arrangers:pg,engineers:pg,publishers:pg,producers:pg,djMixers:pg,mixers:pg,technicians:pg,labels:pg,grouping:G,subtitles:fg,description:fg,longDescription:G,discSubtitle:fg,trackTotal:G,discTotal:G,movementTotal:G,compilation:G,rating:fg,bpm:G,mood:G,media:G,catalogNumber:pg,tvShow:G,tvShowSort:G,tvSeason:G,tvEpisode:G,tvEpisodeId:G,tvNetwork:G,podcast:G,podcastUrl:G,releaseStatus:G,releaseType:fg,releaseCountry:G,script:G,language:G,copyright:G,license:G,encodedBy:G,encoderSettings:G,gapless:G,barcode:G,isrcs:fg,asin:G,mbComposerId:fg,mbOriginalArtistId:fg,mbOriginalReleaseId:G,directors:fg,originalFilename:G,itunesCddb1:G,replayGainAlbumRange:G,replayGainTrackRange:G,replayGainReferenceLoudness:G,mbRecordingId:G,mbReleaseTrackId:G,mbReleaseId:G,mbArtistId:fg,mbAlbumArtistId:fg,mbReleaseGroupId:G,mbWorkId:G,mbTrmId:G,mbDiscId:G,acoustId:G,acoustIdFingerprint:G,musicIpPuid:G,musicIpFingerprint:G,website:G,"performer:instrument":pg,averageLevel:G,peakLevel:G,notes:fg,originalAlbum:G,originalArtist:G,discogsArtistId:pg,discogsReleaseId:G,discogsLabelId:G,discogsMasterReleaseId:G,discogsVotes:G,discogsRating:G,replayGainTrackGainRatio:G,replayGainTrackPeakRatio:G,replayGainTrackGain:G,replayGainTrackPeak:G,replayGainAlbumGain:G,replayGainAlbumPeak:G,replayGainUndo:G,replayGainTrackMinMax:G,replayGainAlbumMinMax:G,key:G,categories:fg,hdVideo:G,keywords:fg,movement:G,movementNumber:G,podcastId:G,showMovement:G,stik:G,playCounter:G},hg={chapters:!0,trackNumber:!0,trackTotal:!0,discNumber:!0,discTotal:!0,discSubtitle:!0,album:!0,albumSort:!0,albumArtist:!0,albumArtists:!0,albumArtistSort:!0,compilation:!0,originalDate:!0,originalYear:!0,releaseDate:!0,labels:!0,publishers:!0,media:!0,catalogNumber:!0,releaseStatus:!0,releaseType:!0,releaseCountry:!0,barcode:!0,asin:!0,tvShow:!0,tvShowSort:!0,tvSeason:!0,tvEpisode:!0,tvEpisodeId:!0,tvNetwork:!0,podcast:!0,podcastUrl:!0,podcastId:!0,categories:!0,keywords:!0,originalAlbum:!0,originalFilename:!0,itunesCddb1:!0,gapless:!0,showMovement:!0,hdVideo:!0,stik:!0,playCounter:!0,replayGainAlbumRange:!0,replayGainAlbumGain:!0,replayGainAlbumPeak:!0,replayGainAlbumMinMax:!0,mbReleaseTrackId:!0,mbReleaseId:!0,mbAlbumArtistId:!0,mbReleaseGroupId:!0,mbDiscId:!0,mbOriginalReleaseId:!0,discogsReleaseId:!0,discogsLabelId:!0,discogsMasterReleaseId:!0,discogsVotes:!0,discogsRating:!0}})),_g,vg=e((()=>{am(),_g=class{name;numeric;text;legacy;total;add(e,t){switch(e.toUpperCase()){case`MOVEMENTNAME`:this.name=t;break;case`MOVEMENT`:/^\d+(?:\/\d+)?$/.test(t)?this.numeric=t:this.text=t;break;case`MOVEMENTNUMBER`:{let e=im.normalizeTrack(t);e.of=this.legacy?.of??e.of,this.legacy=e;break}case`MOVEMENTTOTAL`:this.total=im.toIntOrNull(t);break;default:return!1}return!0}get value(){let e=this.name!==void 0||this.legacy===void 0,t=e&&this.numeric!==void 0?im.normalizeTrack(this.numeric):{...this.legacy??{no:null,of:null}};return this.total!==void 0&&(t.of=this.total),{name:this.name??this.text??(e?void 0:this.numeric),index:t}}}}));function yg(){return Object.defineProperties({},{getArtist:{value(){return nm(this)}},getArtists:{value(){return rm(this)}}})}function bg(e){return e.length>2?`${e.slice(0,e.length-1).join(`, `)} & ${e[e.length-1]}`:e.join(` & `)}var xg,Sg,Cg,wg=e((()=>{Ep(),tm(),at(),cg(),am(),gg(),ea(),pi(),vg(),xg={matroska:1,APEv2:2,vorbis:3,"ID3v2.4":4,"ID3v2.3":5,"ID3v2.2":6,exif:7,asf:8,iTunes:9,AIFF:10,CAF:11,ID3v1:12,artificial:500},Sg=new Set([`date`,`replayGainTrackGain`,`replayGainTrackPeak`,`replayGainAlbumGain`,`replayGainAlbumPeak`,`replayGainTrackMinMax`,`replayGainAlbumMinMax`,`replayGainUndo`]),Cg=class{context;opts;common=yg();vorbisMovement=new _g;commonOrigin={};yearTag;tagMapper=new sg;constructor(e,t){this.context=e,this.opts=t}reserveLyricLines({syncText:e}){this.context.reserveEntries(Math.max(0,e.length-1))}mapCommon(e,t){if(!(Sg.has(t.id)&&typeof t.value!=`string`)){switch(t.id){case`artist`:this.handleSingularArtistTag(e,t,`artist`,`artists`);return;case`albumArtist`:this.handleSingularArtistTag(e,t,`albumArtist`,`albumArtists`);return;case`artists`:this.handlePluralArtistTag(e,t,`artist`,`artists`);return;case`albumArtists`:this.handlePluralArtistTag(e,t,`albumArtist`,`albumArtists`);return;case`picture`:{let n=this.postFixPicture(t.value);n!==null&&(t.value=n,this.setGenericTag(e,t));return}case`trackTotal`:case`discTotal`:case`movementTotal`:{let n=im.toIntOrNull(t.value);n!==null&&this.setGenericTag(e,{id:t.id,value:n});return}case`trackNumber`:case`discNumber`:case`movementNumber`:{let n=im.normalizeTrack(t.value);n.no!==null&&this.setGenericTag(e,{id:t.id,value:n.no});let r=t.id===`trackNumber`?`trackTotal`:t.id===`discNumber`?`discTotal`:`movementTotal`;n.of!==null&&(this.common[r]===void 0||xg[e]<this.commonOrigin[r])&&this.setGenericTag(e,{id:r,value:n.of});return}case`year`:{let n=im.toIntOrNull(t.value);if(n===null)return;let r=xg[e];(!this.yearTag||r<=this.yearTag.priority)&&(this.yearTag={priority:r,value:n}),this.updateYear();return}case`bpm`:case`originalYear`:t.value=im.toIntOrNull(t.value);break;case`date`:this.setGenericTag(e,t),this.updateYear();return;case`recordingDate`:if(e===`exif`){let e=em(String(t.value));if(e===void 0)return;t.value=e}break;case`tvSeason`:case`tvEpisode`:case`hdVideo`:case`stik`:case`playCounter`:case`discogsLabelId`:case`discogsReleaseId`:case`discogsMasterReleaseId`:case`discogsArtistId`:case`discogsVotes`:t.value=typeof t.value==`string`?im.toIntOrNull(t.value):t.value;break;case`averageLevel`:case`peakLevel`:{let e=typeof t.value==`string`&&t.value.trim()?Number(t.value):t.value;if(typeof e!=`number`||!Number.isFinite(e))return;t.value=e;break}case`discogsRating`:if(t.value=typeof t.value==`string`?Number.parseFloat(t.value):t.value,Number.isNaN(t.value))return;break;case`replayGainTrackGain`:case`replayGainTrackPeak`:case`replayGainAlbumGain`:case`replayGainAlbumPeak`:{let n=li(t.value);if(!n){this.context.addWarning(`Invalid ReplayGain value for ${e}.${t.id}`);return}t.value=n;break}case`replayGainAlbumRange`:case`replayGainTrackRange`:case`replayGainReferenceLoudness`:{let n=t.id===`replayGainReferenceLoudness`?`dB`:`(?:dB|LU)`,r=typeof t.value==`string`?t.value.trim().match(RegExp(`^([+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)(?:e[+-]?\\d+)?)\\s*(?:${n})?$`,`i`)):null,i=typeof t.value==`number`?t.value:r?Number(r[1]):NaN;if(!Number.isFinite(i)||t.id!==`replayGainReferenceLoudness`&&i<0){this.context.addWarning(`Invalid ReplayGain value for ${e}.${t.id}`);return}t.value=i;break}case`replayGainAlbumMinMax`:case`replayGainTrackMinMax`:{let n=t.value.split(`,`,2).map(e=>Number.parseInt(e,10));if(n.length!==2||n.some(Number.isNaN)){this.context.addWarning(`Invalid ReplayGain value for ${e}.${t.id}`);return}t.value=n;break}case`replayGainUndo`:{let[n,r,i]=t.value.split(`,`,3),a=Number.parseInt(n,10),o=Number.parseInt(r,10);if(Number.isNaN(a)||Number.isNaN(o)){this.context.addWarning(`Invalid ReplayGain value for ${e}.${t.id}`);return}t.value={leftChannel:a,rightChannel:o,...i?.trim().toUpperCase()===`W`?{wrap:!0}:{}};break}case`rating`:{if(typeof t.value!=`object`||t.value===null)return;let{rating:e}=t.value;if(e!==void 0&&!(Number.isFinite(e)&&e>=0&&e<=1))return;break}case`gapless`:case`compilation`:case`podcast`:case`showMovement`:t.value=t.value===`1`||t.value===1||t.value===!0;break;case`isrcs`:{let e=this.common[t.id];if(e&&e.indexOf(t.value)!==-1)return;break}case`comments`:if(typeof t.value==`string`&&(t.value={text:t.value}),t.value.descriptor===`iTunes_CDDB_1`&&this.setGenericTag(e,{id:`itunesCddb1`,value:t.value.text??``}),t.value.descriptor===`iTunPGAP`){this.setGenericTag(e,{id:`gapless`,value:t.value.text===`1`});return}break;case`lyrics`:if(typeof t.value==`string`)t.value=fp(t.value,xe(this.opts),be(this.opts)),this.reserveLyricLines(t.value);else if(t.value&&typeof t.value==`object`&&!Array.isArray(t.value)){let e=t.value;e.syncText===void 0&&typeof e.text==`string`&&dp(e.text)?(t.value={...e,..._p(e.text,xe(this.opts),be(this.opts))},this.reserveLyricLines(t.value)):t.value=pp(e)}}t.value!==null&&this.setGenericTag(e,t)}}handleSingularArtistTag(e,t,n,r){let i=this.commonOrigin[n],a=xg[e];if(i===a){let e=this.common[n];!this.common[r]&&typeof e==`string`&&this.setGenericTag(`artificial`,{id:r,value:e}),this.mapCommon(`artificial`,{id:r,value:t.value})}else a<i&&this.commonOrigin[r]===xg.artificial&&(delete this.common[r],delete this.commonOrigin[r]),this.setGenericTag(e,t)}handlePluralArtistTag(e,t,n,r){if((!this.common[n]||this.commonOrigin[n]===xg.artificial)&&(!this.common[r]||this.common[r].indexOf(t.value)===-1)){let e=bg((this.common[r]||[]).concat([t.value]));this.setGenericTag(`artificial`,{id:n,value:e})}this.setGenericTag(e,t)}postFixPicture(e){if(e.data&&e.data.length>0){if(!e.format){let t=bi(e.data);if(t)e.format=t;else return null}return e.format=e.format.toLocaleLowerCase(),e.format===`image/jpg`&&(e.format=`image/jpeg`),e}return this.context.addWarning(`Empty picture tag found`),null}addTag(e,t,n){if((e===`ID3v2.2`&&t===`IPL`||e===`ID3v2.3`&&t===`IPLS`||e===`ID3v2.4`&&(t===`TIPL`||t===`TMCL`))&&typeof n==`object`&&n){for(let[r,i]of Object.entries(n))if(Array.isArray(i)){for(let n of i)if(typeof n==`string`&&n.length>0){let i=this.tagMapper.mapTag(e,{id:`${t}:${r}`,value:n},this.context);i?this.mapCommon(e,i):t!==`TIPL`&&this.mapCommon(e,{id:`performer:instrument`,value:r&&r.toLowerCase()!==`performer`?`${n} (${r})`:n})}}return}if(e===`vorbis`&&this.vorbisMovement.add(t,String(n))){let t=this.vorbisMovement.value;t.name!==void 0&&this.mapCommon(e,{id:`movement`,value:t.name}),t.index.of===null?delete this.common.movementTotal:this.mapCommon(e,{id:`movementTotal`,value:String(t.index.of)}),this.mapCommon(e,{id:`movementNumber`,value:String(t.index.no??``)});return}let r={id:t,value:n},i=this.tagMapper.mapTag(e,r,this.context);if(i){if(Array.isArray(i.value))for(let t of i.value)this.mapCommon(e,{id:i.id,value:t});else this.mapCommon(e,i)}}setGenericTag(e,t){if(this.context.accepts&&!this.context.accepts(t.id))return;let n=this.commonOrigin[t.id]||1e3,r=xg[e];if(ug(t.id)){if(r<=n)this.common[t.id]=t.value,this.commonOrigin[t.id]=r;else return}else if(r===n){if(!dg(t.id)||this.common[t.id].indexOf(t.value)===-1)this.common[t.id].push(t.value);else return}else if(r<n)this.common[t.id]=[t.value],this.commonOrigin[t.id]=r;else return;this.context.onCommonTag?.(t)}updateYear(){let e=Number.parseInt(this.common.date?.substring(0,4)??``,10),t=Number.isNaN(e)?this.yearTag?.value:e;Object.is(t,this.common.year)||(t===void 0?delete this.common.year:(this.common.year=t,this.context.onCommonTag?.({id:`year`,value:t})))}}}));function Tg(e){return e!==void 0&&Number.isFinite(e)&&e>0?e:void 0}function Eg(e){let t={},n={type:xl.audio,audio:t};e.codec!==void 0&&(n.codecName=e.codec),e.codecProfile!==void 0&&(n.codecProfile=e.codecProfile),e.duration!==void 0&&(n.duration=e.duration);let r=Tg(e.bitrate);return r!==void 0&&(n.bitrate=r),e.lossless!==void 0&&(n.lossless=e.lossless),e.sampleRate!==void 0&&(t.samplingFrequency=e.sampleRate),e.numberOfChannels!==void 0&&(t.channels=e.numberOfChannels),e.bitsPerSample!==void 0&&(t.bitDepth=e.bitsPerSample),e.numberOfSamples!==void 0&&(t.numberOfSamples=e.numberOfSamples),n}function e_(e,t){let{format:n}=e,r=n.containerDuration;if(r===void 0){let e=n.trackInfo.filter(e=>e.type===xl.audio||e.type===xl.video).map(e=>e.duration);e.length>0&&e.every(e=>e!==void 0&&e>0&&Number.isFinite(e))?r=e.reduce((e,t)=>Math.max(e,t),0):n.hasVideo||(r=n.duration)}if(r!==void 0&&Number.isFinite(r)&&r>0&&(e.setFormat(`containerDuration`,r),n.duration===void 0&&e.setFormat(`duration`,r),t!==void 0&&Number.isSafeInteger(t)&&t>0)){let n=8*t/r;Number.isFinite(n)&&e.setFormat(`overallBitrate`,n)}}function t_(e,t,n){let r=new Set;for(let{id:i,value:a}of t){let t=n(i);t&&typeof a==`string`&&a!==``&&!r.has(t)&&((!e[t]||t===`language`&&e.language===`und`)&&(e[t]=a),r.add(t))}}var n_=e((()=>{Sl()})),r_,i_=e((()=>{N(),at(),wg(),gg(),n_(),pi(),r_=class{format={tagTypes:[],trackInfo:[]};native={};get nativeTyped(){return Sr(this.native)}quality={warnings:[]};common;builder;trackTags=new Map;opts;entryCount=0;maxTotalEntries;maxWarnings;constructor(e){this.opts=e,this.maxTotalEntries=Se(e??{}),this.maxWarnings=we(e??{}),this.builder=new Cg({addWarning:e=>this.addWarning(e),reserveEntries:e=>this.reserveEntries(e),onCommonTag:({id:e,value:t})=>this.opts?.observer?.({metadata:this,tag:{type:`common`,id:e,value:t}})},e??{}),this.common=this.builder.common}hasAny(){return Object.keys(this.native).length>0}addStreamInfo(e){Tg(e.bitrate)===void 0&&delete e.bitrate;let t=this.maxTotalEntries;if(this.format.trackInfo.length>=t)throw new ge(`metadata`,`Track count exceeds limit ${t}`);this.format.trackInfo.push(e)}addTrackTags(e,t,n,r){let i=new Set(this.quality.warnings.map(({message:e})=>e)),a=new Cg({addWarning:e=>{i.has(e)||(i.add(e),this.addWarning(e))},accepts:lg,reserveEntries:e=>this.reserveEntries(e)},this.opts??{});for(let e of n){let n=r?r(e):e.id;n!==void 0&&a.addTag(t,n,e.value)}this.trackTags.set(e,{common:a.common,native:{[t]:n}})}get tracks(){return this.format.trackInfo.map(e=>{let{tags:t,comment:n,description:r,...i}=e;return{...i,...this.trackTags.get(e)??{common:yg(),native:{}}}})}setFormat(e,t){(typeof t==`object`&&t||!Object.is(this.format[e],t))&&(this.format[e]=t,e===`chapters`&&(this.common.chapters=this.format.chapters,this.opts?.observer?.({metadata:this,tag:{type:`common`,id:`chapters`,value:t}})),this.opts?.observer&&this.opts.observer({metadata:this,tag:{type:`format`,id:e,value:t}}))}setAudioOnly(){this.setFormat(`hasAudio`,!0),this.setFormat(`hasVideo`,!1)}registerTagType(e){this.format.tagTypes.includes(e)||this.format.tagTypes.push(e)}async addTag(e,t,n){this.addNativeTag(e,t,n),this.builder.addTag(e,t,n)}reserveTagValue(e){this.reserveEntries(Ce(e))}addNativeTag(e,t,n){this.reserveEntries(Ce(n)),this.native[e]||(this.registerTagType(e),this.native[e]=[]),this.native[e].push({id:t,value:n})}reserveEntries(e){let t=this.maxTotalEntries;if(this.entryCount+=e,this.entryCount>t)throw new ge(`metadata`,`Total metadata entry count exceeds limit ${t}`)}addWarning(e){let{warnings:t}=this.quality;t.length<this.maxWarnings?t.push({message:e}):t.length===this.maxWarnings&&t.push({message:`Warning limit of ${this.maxWarnings} exceeded, further warnings are omitted`})}async postMap(e,t){this.builder.mapCommon(e,t)}toCommonMetadata(){return{format:this.format,native:this.native,get nativeTyped(){return Sr(this.native)},quality:this.quality,common:this.common,tracks:this.tracks}}}})),a_,o_=e((()=>{W(),gi(),a_={len:12,get:(e,t)=>({chunkID:hi.get(e,t),chunkSize:sr.get(e,t+4)})}})),s_=n({DsdiffContentParseError:()=>c_,DsdiffParser:()=>l_}),c_,l_,u_=e((()=>{fe(),W(),at(),br(),gi(),mc(),N(),o_(),c_=class extends ye(`DSDIFF`){},l_=class extends yr{input=this.tokenizer;readToken(e){return tt(this.input,e,this.options)}async parse(){let e=await this.readToken(a_);if(e.chunkID!==`FRM8`)throw new c_(`Unexpected chunk-ID`);this.validateChunkSize(e),this.requireChunkSize(e,hi.len),this.metadata.setAudioOnly();let t=(await this.readToken(hi)).trim();if(t===`DSD`)this.metadata.setFormat(`container`,`DSDIFF/${t}`),this.metadata.setFormat(`lossless`,!0),await this.readChunks(e.chunkSize-BigInt(hi.len),e=>this.readData(e));else throw new c_(`Unsupported DSDIFF type: ${t}`)}validateChunkSize(e,t){let n=e.chunkSize;if(n<0n||n>BigInt(2**53-1))throw new c_(`Invalid chunk size: ${n}`);let r=n+(n&1n);if(t!==void 0&&r>t)throw new c_(`Chunk ${e.chunkID} size ${n} exceeds its enclosing chunk`);let i=this.input.fileInfo.size;if(i!==void 0&&r>BigInt(i-this.input.position))throw new c_(`Chunk ${e.chunkID} size ${n} exceeds remaining file size`)}requireChunkSize(e,t){if(e.chunkSize<BigInt(t))throw new c_(`Chunk ${e.chunkID} is too small: ${e.chunkSize}`)}async ignoreBytes(e){if(await this.input.ignore(Number(e))!==Number(e))throw new c_(`Unexpected end of chunk`)}async readChunks(e,t){for(;e>=a_.len;){let n=await this.readToken(a_);this.validateChunkSize(n,e-BigInt(a_.len));let r=this.input,i=oe(r,Number(n.chunkSize));this.input=i;try{await t(n),await this.ignoreBytes(BigInt(i.remaining))}finally{this.input=r,await i.close()}let a=n.chunkSize&1n;await this.ignoreBytes(a),e-=BigInt(a_.len)+n.chunkSize+a}return e}async readData(e){switch(e.chunkID.trim()){case`FVER`:this.requireChunkSize(e,V.len),await this.readToken(V);break;case`PROP`:if(this.requireChunkSize(e,hi.len),await this.readToken(hi)!==`SND `)throw new c_(`Unexpected PROP-chunk ID`);await this.handleSoundPropertyChunks(e.chunkSize-BigInt(hi.len));break;case`ID3`:await pc(this.metadata,this.input,this.options,Number(e.chunkSize));break;case`DSD`:this.metadata.format.numberOfChannels&&this.metadata.setFormat(`numberOfSamples`,Number(e.chunkSize*BigInt(8)/BigInt(this.metadata.format.numberOfChannels))),this.metadata.format.numberOfSamples&&this.metadata.format.sampleRate&&this.metadata.setFormat(`duration`,this.metadata.format.numberOfSamples/this.metadata.format.sampleRate)}}async handleSoundPropertyChunks(e){if((e=await this.readChunks(e,async e=>{switch(e.chunkID.trim()){case`FS`:{this.requireChunkSize(e,H.len);let t=await this.readToken(H);this.metadata.setFormat(`sampleRate`,t);break}case`CHNL`:{this.requireChunkSize(e,xn.len);let t=await this.readToken(xn);this.metadata.setFormat(`numberOfChannels`,t),await this.handleChannelChunks(e.chunkSize-BigInt(xn.len));break}case`CMPR`:{this.requireChunkSize(e,hi.len+z.len);let t=(await this.readToken(hi)).trim(),n=await this.readToken(z);this.requireChunkSize(e,hi.len+z.len+n);let r=await this.readToken(new U(n,`ascii`));t===`DSD`&&(this.metadata.setFormat(`lossless`,!0),this.metadata.setFormat(`bitsPerSample`,1)),this.metadata.setFormat(`codec`,`${t} (${r})`);break}case`ABSS`:this.requireChunkSize(e,8),await this.readToken(xn),await this.readToken(z),await this.readToken(z),await this.readToken(H);break;case`LSCO`:this.requireChunkSize(e,xn.len),await this.readToken(xn)}}))!==0n)throw new c_(`Incomplete sound-property chunk header`);if(this.metadata.format.lossless&&this.metadata.format.sampleRate&&this.metadata.format.numberOfChannels&&this.metadata.format.bitsPerSample){let e=this.metadata.format.sampleRate*this.metadata.format.numberOfChannels*this.metadata.format.bitsPerSample;this.metadata.setFormat(`bitrate`,e)}}async handleChannelChunks(e){for(;e>=hi.len;)await this.readToken(hi),e-=BigInt(hi.len)}}})),d_,f_,p_=e((()=>{f_={parserType:`dsdiff`,extensions:[`.dff`],mimeTypes:[`audio/dsf`,`audio/dsd`,`audio/dff`],async load(){return d_??=(await Promise.resolve().then(()=>(u_(),s_))).DsdiffParser}}}));async function m_(e,t={}){let n=e.fileInfo.size;if(t.hasID3v1=!1,t.apeHeader=void 0,n<=da.len)return;let r=new Uint8Array(Math.min(n,128+da.len)),i=n-r.length;await e.peekBuffer(r,{position:i});let a=r.length-128,o=da.get(r,r.length-da.len).ID===Ti;t.hasID3v1=a>=0&&na(r,a)&&!o;let s=t.hasID3v1?n-128-ia(r.subarray(0,a)):n;if(Number.isNaN(s)||s<=da.len)return;let c=s-da.len,l=r,u=c-i;(u<0||s>n)&&(l=new Uint8Array(da.len),await e.peekBuffer(l,{position:c}),u=0);let d=da.get(l,u);d.ID===`APETAGEX`&&(t.apeHeader={footer:d,offset:d.flags.isHeader?s:s-d.size})}var h_=e((()=>{pa(),ea(),aa(),ra()})),g_,__=e((()=>{fe(),br(),Ea(),h_(),g_=class extends yr{async parse(){let e=M(this.tokenizer);e&&!this.options.skipPostHeaders&&await m_(this.tokenizer,this.options),await this.untilEndOfStream(()=>this.parseAudioData())&&(this.options.skipPostHeaders&&this.metadata.hasAny()?this.finalize():(e&&this.options.skipPostHeaders&&await m_(this.tokenizer,this.options),await this.untilEndOfStream(()=>new Ta(this.metadata,this.tokenizer,this.options).parse())&&this.finalize()))}async untilEndOfStream(e){try{return await e(),!0}catch(e){if(e instanceof f)return!1;throw e}}finalize(){}}})),v_,y_,b_,x_=e((()=>{W(),gi(),v_={len:12,get:(e,t)=>({id:hi.get(e,t),size:ir.get(e,t+4)})},y_={len:16,get:(e,t)=>({fileSize:ir.get(e,t),metadataPointer:ir.get(e,t+8)})},b_={len:40,get:(e,t)=>({formatVersion:rr.get(e,t),formatID:rr.get(e,t+4),channelType:rr.get(e,t+8),channelNum:rr.get(e,t+12),samplingFrequency:rr.get(e,t+16),bitsPerSample:rr.get(e,t+20),sampleCount:ar.get(e,t+24),blockSizePerChannel:rr.get(e,t+32)})}})),S_=n({DsdContentParseError:()=>C_,DsfParser:()=>w_}),C_,w_,T_=e((()=>{__(),fc(),po(),N(),x_(),C_=class extends ye(`DSD`){},w_=class extends g_{async parseAudioData(){let e=this.tokenizer.position,t=await this.tokenizer.readToken(v_);if(t.id!==`DSD `)throw new C_(`Invalid chunk signature`);if(t.size!==BigInt(v_.len+y_.len))throw new C_(`Invalid DSD chunk size: ${t.size}`);this.metadata.setFormat(`container`,`DSF`),this.metadata.setFormat(`lossless`,!0),this.metadata.setAudioOnly();let n=await this.tokenizer.readToken(y_);if(n.fileSize<t.size)throw new C_(`Invalid DSF file size: ${n.fileSize}`);if(await this.parseChunks(n.fileSize-t.size),n.metadataPointer===0n)return;let r=n.metadataPointer-BigInt(this.tokenizer.position-e);if(r<0n||r>BigInt(2**53-1)||n.metadataPointer+BigInt(co.len)>n.fileSize)throw new C_(`Invalid metadata pointer: ${n.metadataPointer}`);return await this.tokenizer.ignore(Number(r)),lc(this.metadata,this.tokenizer,this.options)}async parseChunks(e){let t=BigInt(v_.len);for(;e>=t;){let n=await this.tokenizer.readToken(v_);if(n.size<t)throw new C_(`Invalid ${n.id} chunk size: ${n.size}`);if(n.size>e)throw new C_(`${n.id} chunk exceeds remaining file size`);let r=n.size-t;if(n.id===`fmt `){if(r<BigInt(b_.len))throw new C_(`Invalid fmt chunk size: ${n.size}`);let e=await this.tokenizer.readToken(b_);this.metadata.setFormat(`numberOfChannels`,e.channelNum),this.metadata.setFormat(`sampleRate`,e.samplingFrequency),this.metadata.setFormat(`bitsPerSample`,e.bitsPerSample),this.metadata.setFormat(`numberOfSamples`,Number(e.sampleCount)),this.metadata.setFormat(`duration`,Number(e.sampleCount)/e.samplingFrequency);let t=e.bitsPerSample*e.samplingFrequency*e.channelNum;this.metadata.setFormat(`bitrate`,t);return}await this.tokenizer.ignore(Number(r)),e-=n.size}}}})),E_,e1,t1=e((()=>{e1={parserType:`dsf`,extensions:[`.dsf`],mimeTypes:[`audio/dsf`],async load(){return E_??=(await Promise.resolve().then(()=>(T_(),S_))).DsfParser}}}));function n1(e){if(typeof Buffer<`u`){let t=Buffer.from(e,`base64`);return new Uint8Array(t.buffer,t.byteOffset,t.byteLength)}let t=atob(e.replace(/\s/g,``)),n=new Uint8Array(t.length);for(let e=0;e<t.length;e++)n[e]=t.charCodeAt(e);return n}var r1,i1,a1,o1=e((()=>{W(),rf(),r1=class e{options;static fromBase64(t){return e.fromBuffer(n1(t))}static fromBuffer(t){return new e(t.length).get(t,0)}len;constructor(e,t={}){this.options=t,this.len=e}get(e,t){let n=Ed(e.subarray(t,t+this.len),0,{...this.options,shareData:!0});return{...n,type:n.type??`Other`}}},i1={len:7,get:(e,t)=>({packetType:z.get(e,t),vorbis:new U(6,`ascii`).get(e,t+1)})},a1={len:23,get:(e,t)=>({version:V.get(e,t+0),channelMode:z.get(e,t+4),sampleRate:V.get(e,t+5),bitrateMax:rr.get(e,t+9),bitrateNominal:rr.get(e,t+13),bitrateMin:rr.get(e,t+17)})}}));function s1(e,t,n,r){if(n.length===0)return;n.sort((e,t)=>e.start-t.start),n.forEach((e,t)=>{let i=t+1<n.length?n[t+1].start:r;i!==void 0&&i>e.start&&(e.end=i)});let i=P(t);n.length>i&&(e.addWarning(`Chapter count exceeds the ${i} chapter limit`),n=n.slice(0,i)),e.setFormat(`chapters`,n)}var c1=e((()=>{at()}));function l1(e){let t=/^(\d{1,6}):([0-5]?\d):([0-5]?\d)(?:\.(\d+))?$/.exec(e.trim());if(!t)return;let[,n,r,i,a=`0`]=t;return Number(`${Number(n)*3600+Number(r)*60+Number(i)}.${a}`)}function u1(e,t){let n=new Map;for(let{id:t,value:r}of e.native.vorbis??[]){let e=d1.exec(t);if(!e||typeof r!=`string`)continue;let i=Number(e[1]),a=n.get(i)??{};n.set(i,a),a[e[2]?.toLowerCase()??`time`]=r}let r=[];for(let[t,{time:i,name:a,url:o}]of n){let n=i===void 0?void 0:l1(i);n===void 0?e.addWarning(`Vorbis chapter ${t} has no valid start time`):r.push({title:a??``,start:n,...o?{url:{url:o,description:``}}:{}})}s1(e,t,r,e.format.duration)}var d1,f1=e((()=>{c1(),d1=/^CHAPTER(\d{2,})(NAME|URL)?$/i}));function p1(e){if(e!==1/0&&(!Number.isSafeInteger(e)||e<0))throw RangeError(`maxComments must be a non-negative safe integer or Infinity`)}var m1,h1,g1=e((()=>{cn(),W(),m1=class extends Error{constructor(e){super(e),this.name=`VorbisCommentError`}},h1=class{data;offset;createError;maxComments;constructor(e,t=0,n={}){if(!Number.isSafeInteger(t)||t<0||t>e.length)throw RangeError(`Invalid Vorbis Comment offset ${t} for a ${e.length}-byte buffer`);this.data=e,this.offset=t,this.createError=n.createError??(e=>new m1(e)),this.maxComments=n.maxComments??1e5,p1(this.maxComments)}get remaining(){return this.data.length-this.offset}readInt32(){if(this.remaining<4)throw this.createError(`Truncated Vorbis comment length`);let e=V.get(this.data,this.offset);return this.offset+=4,e}readStringUtf8(){let e=this.readInt32();if(e>this.remaining)throw this.createError(`Vorbis comment length ${e} exceeds remaining data ${this.remaining}`);let t=dt(this.data.subarray(this.offset,this.offset+e),`utf-8`);return this.offset+=e,t}parseCommentList(e=this.createError,t=this.maxComments){p1(t);let n=this.readStringUtf8(),r=this.readInt32();if(r>Math.floor(this.remaining/4))throw e(`Vorbis comment count ${r} exceeds remaining data`);if(r>t)throw e(`Vorbis comment count ${r} exceeds entry limit ${t}`);return{vendor:n,comments:this.parseUserComments(r)}}parseUserComment(){let e=this.offset,t=this.readStringUtf8(),n=t.indexOf(`=`);return{key:t.substring(0,n),value:t.substring(n+1),len:this.offset-e}}*parseUserComments(e){for(let t=0;t<e;t++)yield this.parseUserComment()}}})),_1,v1,y1=e((()=>{at(),N(),g1(),_1=class extends ye(`Vorbis`){},v1=class extends h1{constructor(e,t=0,n={}){super(e,t,{createError:e=>new _1(e),maxComments:n.maxComments??1e5})}parseUserComment(){let e=super.parseUserComment();return{...e,key:e.key.toUpperCase()}}parseCommentList(e,t){return super.parseCommentList(e,t)}}}));async function b1(e,t,n,r){if(n===`METADATA_BLOCK_PICTURE`&&typeof r==`string`){if(t.skipCovers)return;try{r=r1.fromBase64(r)}catch(t){if(typeof t==`object`&&t&&`name`in t&&t.name===`InvalidCharacterError`){e.addWarning(`Invalid base64 in METADATA_BLOCK_PICTURE; picture skipped`);return}if(t instanceof RangeError){e.addWarning(`Malformed METADATA_BLOCK_PICTURE; picture skipped: ${t.message}`);return}throw t}}await e.addTag(`vorbis`,n,r)}var x1=e((()=>{o1()}));function S1(e){if(e.length<T1)return;let t=e[395],n=[],r=T1,i=0;for(let a=0;a<t;++a){if(r+E1>e.length)return;let t=Number(or.get(e,r)),a={number:e[r+8],isAudio:!(e[r+21]&128),start:t};if(i=e[r+35],(r+=E1)+i*e0>e.length)return;for(let n=0;n<i;++n,r+=e0)e[r+8]===1&&(a.start=t+Number(or.get(e,r)));if(!Number.isSafeInteger(a.start))return;n.push(a)}let a=i===0?n.pop():void 0;return a&&{tracks:n,leadOut:a.start}}function C1(e){let t=new Map,n;for(let r of e.split(/[\r\n]+/)){let[,e,i]=/^(TRACK|TITLE)\s+(.*)$/i.exec(r.trim())??[];e?.toUpperCase()===`TRACK`?n=Number.parseInt(i,10):e&&n!==void 0&&t.set(n,i.replace(/^"|"$/g,``))}return t}function w1(e,t,{tracks:n,leadOut:r}){let{sampleRate:i}=e.format;if(!i)return;let a=e.native.vorbis?.find(({id:e})=>e.toUpperCase()===`CUESHEET`)?.value,o=C1(typeof a==`string`?a:``);s1(e,t,n.filter(({isAudio:e})=>e).map(({number:e,start:t})=>({title:o.get(e)??``,start:t/i,sampleOffset:t})),r/i)}var T1,E1,e0,t0=e((()=>{W(),c1(),T1=396,E1=36,e0=12})),n0=n({FlacParser:()=>o0,malformedPicture:()=>a0}),r0,i0,a0,o0,s0=e((()=>{fe(),W(),at(),gi(),__(),o1(),f1(),y1(),x1(),N(),t0(),ff(),r0=class extends ye(`FLAC`){},i0=class extends Error{},a0=e=>new i0(e),o0=class extends g_{streamInfo;cueSheet;metadataBuffer;async parseAudioData(){if(M(this.tokenizer)&&(this.metadataBuffer={tokenizer:this.tokenizer,data:new Uint8Array(Math.min(4096,be(this.options))),position:this.tokenizer.position,length:0}),(await this.readToken(hi)).toString()!==`fLaC`)throw new r0(`Invalid FLAC preamble`);let e;do e=await this.readToken(nf),await this.parseDataBlock(e);while(!e.lastBlock);this.metadataBuffer=void 0;let t=this.tokenizer.position;if(this.options.duration&&!this.metadata.format.duration&&this.streamInfo)try{await this.scanFramesForDuration()}finally{M(this.tokenizer)&&this.tokenizer.setPosition(t)}if(this.tokenizer.fileInfo.size&&this.metadata.format.duration){let e=this.tokenizer.fileInfo.size-t;this.metadata.setFormat(`bitrate`,8*e/this.metadata.format.duration)}u1(this.metadata,this.options),this.metadata.format.chapters||this.mapCueSheet()}async readToken(e,t){let n=this.metadataBuffer;if(!n||t!==void 0||e.len>n.data.length)return super.readToken(e,t);Ee(e.len,this.options);let r=this.tokenizer.fileInfo.size;if(r!==void 0&&e.len>r-this.tokenizer.position)throw new f;let i=this.tokenizer.position-n.position;if(i<0||i+e.len>n.length){if(n.position=this.tokenizer.position,n.length=await this.tokenizer.peekBuffer(n.data,{length:Math.min(n.data.length,r===void 0?n.data.length:r-n.position),mayBeLess:!0}),n.length<e.len)return super.readToken(e,t);i=0}return n.tokenizer.setPosition(this.tokenizer.position+e.len),e instanceof r1?e.get(n.data.slice(i,i+e.len),0):e.get(n.data,i)}async scanFramesForDuration(){let e=this.metadata.format.sampleRate,t=this.streamInfo;if(!e||!t)return;let n=t.minimumBlockSize>0&&t.minimumBlockSize===t.maximumBlockSize?t.minimumBlockSize:void 0,r=-1,i=-1,a,o=n,s=!1,c=0,l=new Uint8Array(Math.min(65536,be(this.options))),u=0,d;for(;;){let e=this.tokenizer.fileInfo.size===void 0?l.length-u:Math.max(0,this.tokenizer.fileInfo.size-this.tokenizer.position),t=await this.tokenizer.readBuffer(l.subarray(u),{length:Math.min(l.length-u,e),mayBeLess:!0}),n=t===0||this.tokenizer.position===this.tokenizer.fileInfo.size,d=l.subarray(0,u+t),f=n?d.length:Math.max(0,d.length-15);for(let e=d.indexOf(255);e>=0&&e<f;e=d.indexOf(255,e+1))try{let t=sf(d,e);if(!cf(d.subarray(e,e+t.headerBytes),t.crc8Position-e,t.storedCrc8)||c>0&&(t.blockingStrategy!==s||t.number<=(s?i:r)))continue;++c,s=t.blockingStrategy,t.blockingStrategy?i=t.number:(r=t.number,o??=t.blockSize),a=t.blockSize}catch{}if(n)break;u=d.length-f,l.copyWithin(0,f,d.length)}!s&&r>=0&&o&&a?d=r*o+a:s&&i>=0&&a&&(d=i+a),d&&d>0&&(this.metadata.setFormat(`numberOfSamples`,d),this.metadata.setFormat(`duration`,d/e))}async parseDataBlock(e){switch(e.type){case ef.STREAMINFO:return this.readBlockStreamInfo(e.length);case ef.PADDING:case ef.APPLICATION:case ef.SEEKTABLE:break;case ef.VORBIS_COMMENT:return this.readComment(e.length);case ef.CUESHEET:if(this.options.includeChapters)return this.addCueSheet(await this.readToken(new _r(e.length)));break;case ef.PICTURE:await this.parsePicture(e.length);return;default:this.metadata.addWarning(`Unknown block type: ${e.type}`)}return this.tokenizer.ignore(e.length).then()}async readBlockStreamInfo(e){if(e!==uf.len)throw new r0(`Unexpected block-stream-info length`);let t=await this.readToken(uf);this.metadataBuffer&&(t.fileMD5=new Uint8Array(t.fileMD5)),this.streamInfo=t,this.metadata.setFormat(`container`,`FLAC`),this.processsStreamInfo(t)}processsStreamInfo(e){this.metadata.setFormat(`codec`,`FLAC`),this.metadata.setFormat(`hasAudio`,!0),this.metadata.setFormat(`lossless`,!0),this.metadata.setFormat(`numberOfChannels`,e.channels),this.metadata.setFormat(`bitsPerSample`,e.bitsPerSample),this.metadata.setFormat(`sampleRate`,e.sampleRate),e.totalSamples>0&&this.metadata.setFormat(`duration`,e.totalSamples/e.sampleRate)}async readComment(e){let t=await this.readToken(new _r(e));return this.parseComment(t)}async parseComment(e){let{vendor:t,comments:n}=new v1(e,0).parseCommentList(e=>new r0(e),xe(this.options));t.length>0&&this.metadata.setFormat(`tool`,t);for(let e of n)e.key===`ENCODER`&&this.metadata.setFormat(`tool`,e.value),await this.addTag(e.key,e.value)}addCueSheet(e){let t=S1(e);t?this.cueSheet??=t:this.metadata.addWarning(`Malformed FLAC cue sheet skipped`)}mapCueSheet(){this.cueSheet&&w1(this.metadata,this.options,this.cueSheet)}async parsePicture(e){return this.options.skipCovers?this.tokenizer.ignore(e):this.addPicture(()=>this.readToken(new r1(e,{createError:a0})))}async addPicture(e){let t;try{t=await e()}catch(e){if(e instanceof i0){this.metadata.addWarning(`Malformed FLAC picture skipped: ${e.message}`);return}throw e}return this.addPictureTag(t)}addPictureTag(e){return this.addTag(`METADATA_BLOCK_PICTURE`,e)}addTag(e,t){return b1(this.metadata,this.options,e,t)}}})),c0,l0,u0=e((()=>{l0={parserType:`flac`,extensions:[`.flac`],mimeTypes:[`audio/flac`],async load(){return c0??=(await Promise.resolve().then(()=>(s0(),n0))).FlacParser}}}));function d0(e){if(e.length<20||e[0]!==0)return;let[t,n,r,i]=[4,8,12,16].map(t=>H.get(e,t)/2**32);return{top:t,bottom:n,left:r,right:i}}var f0,p0=e((()=>{W(),f0=[`rectangular`,`equirectangular`,`cubemap`,`mesh`]})),K,m0=e((()=>{K={string:0,uint:1,uid:2,bool:3,binary:4,float:5,int:6}}));function h0(e){return e[0]===255>>e.length&&e.subarray(1).every(e=>e===255)?-1:g0(e,e.length)}function g0(e,t){return Number(_0(e,t))}function _0(e,t){let n=new Uint8Array(8),r=e.subarray(0,t);try{return n.set(r,8-t),or.get(n,0)}catch{return BigInt(-1)}}var v0,y0,b0,x0=e((()=>{fe(),W(),at(),N(),m0(),v0=class extends ye(`EBML`){},y0={ReadNext:0,IgnoreElement:2,SkipSiblings:3,TerminateParsing:4,SkipElement:5},b0=class{options;parserMap=new Map;ebmlMaxIDLength=4;ebmlMaxSizeLength=8;tokenizer;elementHeader;pendingElement;truncatedPayload=!1;stopTraversal=!1;get hasTruncatedPayload(){return this.truncatedPayload}constructor(e,t={}){this.options=t,this.tokenizer=e;let n=be(t);this.elementHeader=new Uint8Array(Math.min(12,n)),this.parserMap.set(K.uint,e=>this.readUint(e)),this.parserMap.set(K.int,e=>this.readInt(e)),this.parserMap.set(K.string,e=>this.readString(e)),this.parserMap.set(K.binary,e=>this.readBuffer(e)),this.parserMap.set(K.uid,async e=>this.readBuffer(e)),this.parserMap.set(K.bool,e=>this.readFlag(e)),this.parserMap.set(K.float,e=>this.readFloat(e))}async iterate(e,t,n){let r={...e,id:0,parent:void 0};return await this.parseContainer(r,t,{startNext:n.startNext,collect:n.collect??(()=>!0),binaryPrefixLength:n.binaryPrefixLength,elementValue:async(e,t,r)=>{await n.elementValue?.(e,t,r),await n.onElement?.({id:e.id,element:e,value:t,offset:r})}},n.collect?.(r)??!0,t===2**53-1||t===1/0)}async parseContainer(e,t,n,r,i=!1){let a={};for(;this.pendingElement||this.tokenizer.position<t;){let o,s=this.pendingElement?.position??this.tokenizer.position;try{this.pendingElement?(o=this.pendingElement.header,this.pendingElement=void 0):o=await this.readElement()}catch(e){if(e instanceof f){this.truncatedPayload||=!i&&s<t||this.tokenizer.position>s||await this.tokenizer.peekBuffer(this.elementHeader,{mayBeLess:!0})>0;break}throw e}let c=e.container?.[o.id];if(!c&&i){let t=e.parent;for(;t;){if(t.container?.[o.id])return this.pendingElement={header:o,position:s},a;t=t.parent}}if(c){let i={...c,id:o.id,parent:e,length:o.len};switch(await n.startNext(i)){case y0.ReadNext:if(i.container){let e=o.len>=0?this.tokenizer.position+o.len:t,c=Math.min(t,this.tokenizer.fileInfo.size??1/0,e);this.truncatedPayload||=o.len>=0&&e>c;let l=await this.parseContainer(i,c,n,r||n.collect(i),o.len<0);if(r&&this.collect(a,i,l),this.stopTraversal)return a;await n.elementValue(i,l,s)}else{let e=i.value===void 0?void 0:this.parserMap.get(i.value);if(typeof e==`function`){let c=Math.min(t,this.tokenizer.fileInfo.size??1/0);if(!Number.isSafeInteger(o.len)||o.len<0||o.len>c-this.tokenizer.position)throw new v0(`Invalid element length: ${o.len}`);let l=i.value===K.binary?n.binaryPrefixLength?.(i):void 0;if(l!==void 0&&(!Number.isSafeInteger(l)||l<0))throw new v0(`Invalid binary prefix length: ${l}`);let u=l===void 0?o.len:Math.min(o.len,l),d;try{d=await e({...o,len:u})}catch(e){if(l===void 0||!(e instanceof f))throw e;return this.truncatedPayload=!0,this.stopTraversal=!0,a}if(u<o.len&&!await this.ignore(o.len-u,t))return a;r&&this.collect(a,i,d),await n.elementValue(i,d,s)}else if(!await this.ignore(o.len,t))return a}break;case y0.SkipElement:break;case y0.IgnoreElement:if(!await this.ignore(o.len,t))return a;break;case y0.SkipSiblings:if(!await this.ignore(t-this.tokenizer.position,t))return a;break;case y0.TerminateParsing:return this.stopTraversal=!0,a}}else switch(o.id){default:if(!await this.ignore(o.len,t))return a}}return a}collect(e,t,n){if(t.multiple){let r=e[t.name]??=[];if(Array.isArray(r)){if(r.length>=xe(this.options))throw new v0(`Collected EBML element count exceeds entry limit`);r.push(n)}}else e[t.name]=n}async ignore(e,t){let n=Math.min(t,this.tokenizer.fileInfo.size??1/0),r=e<0?n-this.tokenizer.position:Math.min(e,n-this.tokenizer.position);if(!Number.isSafeInteger(r)||r<0)throw new v0(`Invalid element length: ${e}`);this.truncatedPayload||=e>=0&&r<e;try{let e=await this.tokenizer.ignore(r)===r;return this.truncatedPayload||=!e,e}catch(e){if(e instanceof f)return this.truncatedPayload=!0,!1;throw e}}async readVintData(e){let t=await this.tokenizer.peekNumber(z),n=128,r=1;for(;(t&n)===0;){if(r>=e)throw new v0(`VINT value exceeding maximum size`);++r,n>>=1}let i=new Uint8Array(r);return await this.tokenizer.readBuffer(i),i}async readElement(){if(M(this.tokenizer)&&this.elementHeader.length===12){let e=await this.tokenizer.peekBuffer(this.elementHeader,{mayBeLess:!0}),t=(t,n)=>{if(t>=e)throw new f;for(let r=1;r<=n;++r)if(this.elementHeader[t]&128>>r-1){if(t+r>e)throw new f;return r}throw new v0(`VINT value exceeding maximum size`)},n=t(0,this.ebmlMaxIDLength),r=t(n,this.ebmlMaxSizeLength),i=g0(this.elementHeader.subarray(0,n),n),a=this.elementHeader.subarray(n,n+r);return a[0]^=128>>r-1,this.tokenizer.setPosition(this.tokenizer.position+n+r),{id:i,len:h0(a)}}let e=await this.readVintData(this.ebmlMaxIDLength),t=await this.readVintData(this.ebmlMaxSizeLength);return t[0]^=128>>t.length-1,{id:g0(e,e.length),len:h0(t)}}async readFloat(e){switch(e.len){case 0:return 0;case 4:return this.tokenizer.readNumber(ur);case 8:return this.tokenizer.readNumber(fr);default:throw new v0(`Invalid IEEE-754 float length: ${e.len}`)}}async readFlag(e){return await this.readUint(e)===1}async readUint(e){return g0(await this.readBuffer(e),e.len)}async readInt(e){let t=await this.readBuffer(e),n=_0(t,e.len);return Number(t[0]&128?n-(1n<<BigInt(8*e.len)):n)}async readString(e){let t=await this.readBuffer(e);return new U(e.len,`utf-8`).get(t,0).replace(/\x00.*$/g,``)}async readBuffer(e){return F(this.tokenizer,e.len,this.options,void 0,e=>new v0(e))}}})),S0,C0=e((()=>{m0(),S0={name:`dtd`,container:{440786851:{name:`ebml`,container:{17030:{name:`ebmlVersion`,value:K.uint},17143:{name:`ebmlReadVersion`,value:K.uint},17138:{name:`ebmlMaxIDWidth`,value:K.uint},17139:{name:`ebmlMaxSizeWidth`,value:K.uint},17026:{name:`docType`,value:K.string},17031:{name:`docTypeVersion`,value:K.uint},17029:{name:`docTypeReadVersion`,value:K.uint}}},408125543:{name:`segment`,container:{290298740:{name:`seekHead`,multiple:!0,container:{19899:{name:`seek`,multiple:!0,container:{21419:{name:`id`,value:K.binary},21420:{name:`position`,value:K.uint}}}}},357149030:{name:`info`,container:{29604:{name:`uid`,value:K.uid},29572:{name:`filename`,value:K.string},3979555:{name:`prevUID`,value:K.uid},3965867:{name:`prevFilename`,value:K.string},4110627:{name:`nextUID`,value:K.uid},4096955:{name:`nextFilename`,value:K.string},2807729:{name:`timecodeScale`,value:K.uint},17545:{name:`duration`,value:K.float},17505:{name:`dateUTC`,value:K.int},31657:{name:`title`,value:K.string},19840:{name:`muxingApp`,value:K.string},22337:{name:`writingApp`,value:K.string}}},524531317:{name:`cluster`,multiple:!0,container:{231:{name:`timecode`,value:K.uint},22612:{name:`silentTracks`,container:{22743:{name:`trackNumber`,value:K.uint,multiple:!0}}},167:{name:`position`,value:K.uint},171:{name:`prevSize`,value:K.uint},160:{name:`blockGroup`,multiple:!0,container:{161:{name:`block`,value:K.binary},162:{name:`blockVirtual`,value:K.binary},155:{name:`blockDuration`,value:K.uint},30114:{name:`discardPadding`,value:K.int}}},163:{name:`simpleBlock`,value:K.binary,multiple:!0}}},374648427:{name:`tracks`,container:{174:{name:`entries`,multiple:!0,container:{215:{name:`trackNumber`,value:K.uint},29637:{name:`uid`,value:K.uid},131:{name:`trackType`,value:K.uint},185:{name:`flagEnabled`,value:K.bool},136:{name:`flagDefault`,value:K.bool},21930:{name:`flagForced`,value:K.bool},156:{name:`flagLacing`,value:K.bool},28135:{name:`minCache`,value:K.uint},28152:{name:`maxCache`,value:K.uint},2352003:{name:`defaultDuration`,value:K.uint},2306383:{name:`trackTimecodeScale`,value:K.float},22186:{name:`codecDelay`,value:K.uint},21358:{name:`name`,value:K.string},2274716:{name:`language`,value:K.string},2274717:{name:`languageIETF`,value:K.string},134:{name:`codecID`,value:K.string},25506:{name:`codecPrivate`,value:K.binary},2459272:{name:`codecName`,value:K.string},3839639:{name:`codecSettings`,value:K.string},3883072:{name:`codecInfoUrl`,value:K.string,multiple:!0},2536e3:{name:`codecDownloadUrl`,value:K.string,multiple:!0},170:{name:`codecDecodeAll`,value:K.bool},28587:{name:`trackOverlay`,value:K.uint,multiple:!0},224:{name:`video`,container:{154:{name:`flagInterlaced`,value:K.uint},21432:{name:`stereoMode`,value:K.uint},176:{name:`pixelWidth`,value:K.uint},186:{name:`pixelHeight`,value:K.uint},21680:{name:`displayWidth`,value:K.uint},21690:{name:`displayHeight`,value:K.uint},21682:{name:`displayUnit`,value:K.uint},21683:{name:`aspectRatioType`,value:K.uint},3061028:{name:`colourSpace`,value:K.binary},3126563:{name:`gammaValue`,value:K.float},30320:{name:`projection`,container:{30321:{name:`type`,value:K.uint},30322:{name:`private`,value:K.binary},30323:{name:`poseYaw`,value:K.float},30324:{name:`posePitch`,value:K.float},30325:{name:`poseRoll`,value:K.float}}}}},225:{name:`audio`,container:{181:{name:`samplingFrequency`,value:K.float},30901:{name:`outputSamplingFrequency`,value:K.float},159:{name:`channels`,value:K.uint},32123:{name:`channelPositions`,value:K.binary},25188:{name:`bitDepth`,value:K.uint}}},28032:{name:`contentEncodings`,container:{25152:{name:`contentEncoding`,multiple:!0,container:{20529:{name:`order`,value:K.uint},20530:{name:`scope`,value:K.uint},20531:{name:`type`,value:K.uint},20532:{name:`contentCompression`,container:{16980:{name:`contentCompAlgo`,value:K.uint},16981:{name:`contentCompSettings`,value:K.binary}}},20533:{name:`contentEncryption`,container:{18401:{name:`contentEncAlgo`,value:K.uint},18402:{name:`contentEncKeyID`,value:K.binary},18403:{name:`contentSignature`,value:K.binary},18404:{name:`contentSigKeyID`,value:K.binary},18405:{name:`contentSigAlgo`,value:K.uint},18406:{name:`contentSigHashAlgo`,value:K.uint}}}}}}}}}}},475249515:{name:`cues`,container:{187:{name:`cuePoint`,multiple:!0,container:{179:{name:`cueTime`,value:K.uint},183:{name:`positions`,multiple:!0,container:{247:{name:`track`,value:K.uint},241:{name:`clusterPosition`,value:K.uint},21368:{name:`blockNumber`,value:K.uint},234:{name:`codecState`,value:K.uint},219:{name:`reference`,multiple:!0,container:{150:{name:`time`,value:K.uint},151:{name:`cluster`,value:K.uint},21343:{name:`number`,value:K.uint},235:{name:`codecState`,value:K.uint}}},240:{name:`relativePosition`,value:K.uint}}}}}}},423732329:{name:`attachments`,container:{24999:{name:`attachedFiles`,multiple:!0,container:{18046:{name:`description`,value:K.string},18030:{name:`name`,value:K.string},18016:{name:`mimeType`,value:K.string},18012:{name:`data`,value:K.binary},18094:{name:`uid`,value:K.uid}}}}},272869232:{name:`chapters`,container:{17849:{name:`editionEntry`,multiple:!0,container:{182:{name:`chapterAtom`,multiple:!0,container:{29636:{name:`uid`,value:K.uid},145:{name:`timeStart`,value:K.uint},146:{name:`timeEnd`,value:K.uint},152:{name:`hidden`,value:K.bool},17816:{name:`enabled`,value:K.bool},143:{name:`track`,container:{137:{name:`trackUID`,value:K.uid,multiple:!0}}},128:{name:`display`,multiple:!0,container:{133:{name:`string`,value:K.string},17276:{name:`language`,value:K.string,multiple:!0},17278:{name:`country`,value:K.string,multiple:!0}}}}}}}}},307544935:{name:`tags`,multiple:!0,container:{29555:{name:`tag`,multiple:!0,container:{25536:{name:`target`,container:{25541:{name:`tagTrackUID`,value:K.uid,multiple:!0},25540:{name:`tagChapterUID`,value:K.uid,multiple:!0},25542:{name:`tagAttachmentUID`,value:K.uid,multiple:!0},25546:{name:`targetType`,value:K.string},26826:{name:`targetTypeValue`,value:K.uint},25545:{name:`tagEditionUID`,value:K.uid,multiple:!0}}},26568:{name:`simpleTags`,multiple:!0,container:{17827:{name:`name`,value:K.string},17543:{name:`string`,value:K.string},17541:{name:`binary`,value:K.binary},17530:{name:`language`,value:K.string},17531:{name:`languageIETF`,value:K.string},17540:{name:`default`,value:K.bool}}}}}}}}}}}})),w0,T0=e((()=>{Sl(),w0={10:`shot`,20:`scene`,30:`track`,40:`part`,50:`album`,60:`edition`,70:`collection`}})),E0=n({MatroskaParser:()=>uv});function ev(e){let t=({value:e})=>e!==``&&typeof e==`string`,n=new Set(e.filter(t).map(({id:e})=>e.toUpperCase()).filter(e=>e.startsWith(`TRACK:`)));return e=>{if(!t(e))return;let[r,i]=e.id.toUpperCase().split(`:`,2);return r!==`ALBUM`||lv.has(i)&&n.size>0||n.has(`TRACK:${i}`)?e.id:`track:${i}`}}function tv(e){let t=e?.match(/^(\d+):([0-5]\d):([0-5]\d(?:\.\d+)?)$/);if(t){let e=Number(t[1])*3600+Number(t[2])*60+Number(t[3]);if(Number.isFinite(e)&&e>0)return e}}function nv(e){return typeof e.trackNumber==`number`&&Number.isSafeInteger(e.trackNumber)&&e.trackNumber>0&&typeof e.codecID==`string`&&e.codecID.length>0&&Object.values(xl).some(t=>t===e.trackType)}function rv(e){return typeof e.name==`string`&&typeof e.mimeType==`string`&&e.data instanceof Uint8Array&&e.uid instanceof Uint8Array}function iv(e){if(/^A_(PCM\/.+|FLAC|ALAC|TRUEHD|MLP|TTA1|DTS\/LOSSLESS)$/.test(e))return!0;if(/^A_(AAC|AC3|EAC3|OPUS|VORBIS|MPC|MPEG\/L[123]|DTS\/EXPRESS)(\/|$)/.test(e))return!1}function av(e){let t=f0[e.type??0];if(!t)return{};let n={projectionType:t,projectionPose:{yaw:e.poseYaw??0,pitch:e.posePitch??0,roll:e.poseRoll??0}};if(t===`equirectangular`){let t=e.private?d0(e.private):{top:0,bottom:0,left:0,right:0};t&&(n.projectionBounds=t)}return n}function ov(e){let{flagInterlaced:t,projection:n,...r}=e,i={...r,...n&&av(n)};return(t===1||t===2)&&(i.flagInterlaced=t===1),i}var sv,cv,lv,uv,dv=e((()=>{at(),br(),p0(),n_(),x0(),C0(),T0(),sv=w0,cv={TITLE:`name`,COMMENT:`comment`,DESCRIPTION:`description`,LANGUAGE:`language`},lv=new Set([`ARTIST`,`ARTISTSORT`,`TITLE`]),uv=class extends yr{tracksByUid=new Map;trackStatistics=new Map;trackTags=new Map;seekOffsets=[];nextSeek=0;seekHeadCount=0;seekHeadOffset=0;selectedAudioTrackUid;albumCandidates=[];heldFileTags=[];flagUseIndexToSkipClusters=this.options.mkvUseIndex??!1;flagScanClusterTiming=!1;skippedClusterTiming=!1;timecodeScaleNs=1e6;clusterTimecode;clusterBytes=0;clusterTracks=new Map;selectedAudioTrackNumber;tracksRead=!1;pendingClusterBlocks=[];pendingTrackBlocks=[];async parse(){let e=this.tokenizer.fileInfo.size??2**53-1,t=new WeakMap,n=new b0(this.tokenizer,this.options);await n.iterate(S0,e,{collect:e=>[290298740,357149030,374648427,29555,24999].includes(e.id)||this.flagScanClusterTiming&&e.id===160,binaryPrefixLength:e=>e.id===161||e.id===163?12:e.id===30322?20:void 0,startNext:async e=>{switch(e.id){case 408125543:return this.seekHeadOffset=this.tokenizer.position,this.seekOffsets=[],this.seekHeadCount=0,y0.ReadNext;case 423732329:return this.options.skipCovers?y0.IgnoreElement:y0.ReadNext;case 18012:{let n=e.parent&&t.get(e.parent);return n!==void 0&&!n.startsWith(`image/`)?y0.IgnoreElement:y0.ReadNext}case 290298740:return this.flagUseIndexToSkipClusters&&++this.seekHeadCount<=2?y0.ReadNext:y0.IgnoreElement;case 25506:case 28032:case 272869232:case 475249515:return y0.IgnoreElement;case 524531317:if(this.clusterTimecode=void 0,this.pendingClusterBlocks=[],this.addClusterBytes(e.length),this.flagScanClusterTiming=!!this.options.duration&&this.metadata.format.duration===void 0&&tv(this.selectedAudioTrackUid?this.trackStatistics.get(this.selectedAudioTrackUid)?.get(`DURATION`):void 0)===void 0,this.skippedClusterTiming||=!this.flagScanClusterTiming,this.options.skipPostHeaders&&this.tracksRead&&!this.flagScanClusterTiming)return this.clusterBytes=void 0,y0.TerminateParsing;if(this.flagScanClusterTiming||e.length===-1)return y0.ReadNext;if(this.flagUseIndexToSkipClusters){for(;this.nextSeek<this.seekOffsets.length&&this.seekOffsets[this.nextSeek]<=this.tokenizer.position;)++this.nextSeek;let e=this.seekOffsets[this.nextSeek];if(e!==void 0){let t=e-this.tokenizer.position;return this.clusterBytes=void 0,await this.tokenizer.ignore(t),y0.SkipElement}}return y0.IgnoreElement;case 160:return this.flagScanClusterTiming?y0.ReadNext:y0.IgnoreElement;case 161:case 163:return e.length!==void 0&&e.length>(this.tokenizer.fileInfo.size??1/0)-this.tokenizer.position?y0.IgnoreElement:this.flagScanClusterTiming?y0.ReadNext:y0.IgnoreElement;case 162:return y0.IgnoreElement;default:return y0.ReadNext}},onElement:async e=>{switch(e.id){case 17026:this.metadata.setFormat(`container`,`EBML/${e.value}`);break;case 290298740:{let t=(e.value.seek??[]).flatMap(({position:e})=>e===void 0?[]:[e+this.seekHeadOffset]);this.seekOffsets=[...this.seekOffsets,...t].sort((e,t)=>e-t),this.nextSeek=0;break}case 357149030:{let t=e.value;t.title!==void 0&&await this.addTag(`segment:title`,t.title);let n=t.timecodeScale?t.timecodeScale:1e6;if(this.timecodeScaleNs=n,typeof t.duration==`number`){let e=t.duration*n/1e9;Number.isFinite(e)&&e>0&&(this.metadata.setFormat(`duration`,e),this.metadata.setFormat(`containerDuration`,e))}}break;case 374648427:{let t=e.value;if(t?.entries){let e=t.entries.filter(e=>nv(e)?!0:(this.clusterBytes=void 0,this.metadata.addWarning(`Ignoring Matroska track without valid TrackNumber, TrackType or CodecID`),!1)).filter(nv);e.forEach(e=>{let t={id:e.trackNumber,codecId:e.codecID,codecName:e.codecName??e.codecID.replace(/^[AV]_/,``),codecSettings:e.codecSettings,lossless:e.trackType===xl.audio?iv(e.codecID):void 0,flagDefault:e.flagDefault??!0,flagLacing:e.flagLacing??!0,flagEnabled:e.flagEnabled??!0,flagForced:e.flagForced??!1,language:e.languageIETF??e.language??`eng`,name:e.name,type:e.trackType,audio:e.trackType===xl.audio?{...e.audio,samplingFrequency:e.audio?.samplingFrequency??8e3,channels:e.audio?.channels??1}:void 0,video:e.trackType===xl.video&&e.video?ov(e.video):void 0};if(t.video&&e.defaultDuration&&e.defaultDuration>0&&(t.video={...t.video,frameRate:1e9/e.defaultDuration}),this.clusterTracks.set(e.trackNumber,{stream:t,defaultDurationNs:e.defaultDuration&&e.defaultDuration>0?e.defaultDuration:void 0,timestampScale:e.trackTimecodeScale&&e.trackTimecodeScale>0?e.trackTimecodeScale:1,codecDelayNs:e.codecDelay??0,maxEnds:new Map,maxEstimatedEnds:new Map}),e.uid){let n=this.uidKey(e.uid);this.tracksByUid.set(n,t)}this.metadata.addStreamInfo(t)}),this.tracksRead=!0;for(let{block:e,clusterTimestamp:t}of this.pendingTrackBlocks)this.processBlockTiming(e,t);this.pendingTrackBlocks=[];let n=e.filter(e=>e.trackType===xl.audio&&e.flagEnabled!==!1).reduce((e,t)=>{if(!e)return t;let n=t.flagDefault??!0;return n===(e.flagDefault??!0)?t.trackNumber<e.trackNumber?t:e:n?t:e},null);n&&(this.selectedAudioTrackNumber=n.trackNumber,n.uid&&(this.selectedAudioTrackUid=this.uidKey(n.uid)),this.metadata.setFormat(`codec`,n.codecID.replace(/^A_/,``)),this.metadata.setFormat(`lossless`,iv(n.codecID)),this.metadata.setFormat(`hasAudio`,!0),this.metadata.setFormat(`sampleRate`,n.audio?.outputSamplingFrequency??n.audio?.samplingFrequency??8e3),this.metadata.setFormat(`numberOfChannels`,n.audio?.channels??1),n.audio?.bitDepth!==void 0&&this.metadata.setFormat(`bitsPerSample`,n.audio.bitDepth));for(let[e,t]of[[`hasAudio`,xl.audio],[`hasVideo`,xl.video]])this.metadata.setFormat(e,this.metadata.format.trackInfo.some(e=>e.type===t));await this.releaseFileTags()}}break;case 29555:{let t=e.value,n=t.target;for(let e of n?.tagTrackUID??[]){let n=this.uidKey(e);if(n!==`0`){let e=this.trackStatistics.get(n)??new Map;for(let n of t.simpleTags??[])n.name&&typeof n.string==`string`&&e.set(n.name.toUpperCase(),n.string);this.trackStatistics.set(n,e)}}let r=n?.targetTypeValue===void 0?n?.targetType??`track`:sv[n.targetTypeValue]??`track`,i=(n?.tagTrackUID??[]).map(e=>this.uidKey(e)),a=i.length===0||i.includes(`0`),o=i.filter(e=>e!==`0`);for(let e of t.simpleTags??[]){let t=e.string??e.binary;if(e.name&&t!==void 0){for(let n of o){this.metadata.reserveTagValue(t);let i=this.trackTags.get(n)??[];i.push({id:`${r}:${e.name}`,value:t}),this.trackTags.set(n,i)}let n={targetType:r,name:e.name,value:t,targetUIDs:o,untargeted:a};!this.tracksRead&&(!a||this.heldFileTags.length>0)?this.holdFileTag(n):await this.addFileTag(n)}}break}case 18016:e.element.parent&&t.set(e.element.parent,e.value);break;case 24999:{let t=e.value;t.mimeType?.startsWith(`image/`)&&(rv(t)?await this.addTag(`picture`,{data:t.data,format:t.mimeType,description:t.description,name:t.name}):this.metadata.addWarning(`Ignoring incomplete Matroska image attachment`));break}case 231:if(this.flagScanClusterTiming){this.clusterTimecode=e.value;for(let t of this.pendingClusterBlocks)this.processBlockTiming(t,e.value);this.pendingClusterBlocks=[]}break;case 524531317:this.skippedClusterTiming||=this.pendingClusterBlocks.length>0,this.pendingClusterBlocks=[];break;case 163:this.flagScanClusterTiming&&this.processBlockPayload(e.value);break;case 160:this.flagScanClusterTiming&&e.value.block&&this.processBlockPayload(e.value.block,e.value.blockDuration,e.value.discardPadding)}}}),await this.releaseFileTags(),this.skippedClusterTiming||=n.hasTruncatedPayload,this.applyTrackStatistics(),this.applyClusterTiming(),n.hasTruncatedPayload&&(this.clusterBytes=void 0),this.applyBitrate(),await this.resolveTrackAlbum()}processBlockPayload(e,t,n=0){if(e.length<4)return;let r=e[0],i=1,a=128;for(;(r&a)===0;)if(++i,a>>=1,i>8)return;if(i+3>e.length)return;let o=r&127>>i-1;for(let t=1;t<i;++t)o=o*256+e[t];if(!Number.isSafeInteger(o)||o<=0)return;let s=i,c=e[s]<<8|e[s+1],l=c&32768?c-65536:c,u=e[s+2]>>1&3;if(u&&e.length<s+4)return;let d=u?e[s+3]+1:1,f={trackNumber:o,timestamp:l,frameCount:d,duration:t,padding:Math.max(0,n)};this.clusterTimecode===void 0?(this.checkTimingEntryLimit(this.pendingClusterBlocks.length),this.pendingClusterBlocks.push(f)):this.processBlockTiming(f,this.clusterTimecode)}processBlockTiming(e,t){let n=this.clusterTracks.get(e.trackNumber);if(!n){this.tracksRead||(this.checkTimingEntryLimit(this.pendingTrackBlocks.length),this.pendingTrackBlocks.push({block:e,clusterTimestamp:t}));return}let r=t+e.timestamp*n.timestampScale;if(!Number.isFinite(r))return;let i=n.lastTimestamp;if(i!==void 0){let e=r-i;if(e>0){let t=n.minDelta;(t===void 0||e<t)&&(n.minDelta=e)}}n.lastTimestamp=r,e.duration===void 0?n.defaultDurationNs===void 0?this.recordTimingEnd(n.maxEstimatedEnds,r,-e.padding):this.recordTimingEnd(n.maxEnds,r,n.defaultDurationNs*e.frameCount-e.padding):this.recordTimingEnd(n.maxEnds,r+e.duration*n.timestampScale,-e.padding)}checkTimingEntryLimit(e){if(e>=xe(this.options))throw new v0(`Matroska timing entry count exceeds entry limit`)}recordTimingEnd(e,t,n){if(!Number.isFinite(t)||!Number.isFinite(n))return;let r=e.get(n);r===void 0&&this.checkTimingEntryLimit(e.size),e.set(n,Math.max(r??-1/0,t))}applyClusterTiming(){for(let e of this.clusterTracks.values()){if(this.skippedClusterTiming)break;let t=0;for(let[n,r]of e.maxEnds)t=Math.max(t,r*this.timecodeScaleNs+n-e.codecDelayNs);if(e.minDelta!==void 0)for(let[n,r]of e.maxEstimatedEnds)t=Math.max(t,(r+e.minDelta)*this.timecodeScaleNs+n-e.codecDelayNs);let n=t/1e9;Number.isFinite(n)&&n>0&&(e.stream.duration??=n)}let e=this.selectedAudioTrackNumber===void 0?void 0:this.clusterTracks.get(this.selectedAudioTrackNumber)?.stream.duration;e!==void 0&&this.metadata.format.duration===void 0&&this.metadata.setFormat(`duration`,e)}addClusterBytes(e){let t=this.tokenizer.fileInfo.size;e===void 0||e<0||t!==void 0&&e>t-this.tokenizer.position?this.clusterBytes=void 0:this.clusterBytes!==void 0&&(this.clusterBytes+=e)}applyBitrate(){let e=this.selectedAudioTrackNumber===void 0?void 0:this.clusterTracks.get(this.selectedAudioTrackNumber)?.stream;if(!e)return;let t=e.duration??this.metadata.format.duration,n=Tg(e.bitrate);n===void 0&&this.metadata.format.trackInfo.length===1&&this.clusterBytes&&t&&(n=Tg(this.clusterBytes*8/t)),n!==void 0&&(e.bitrate=n,this.metadata.setFormat(`bitrate`,n))}holdFileTag(e){let t=Se(this.options);if(this.heldFileTags.length>=t)throw new v0(`Number of tags in front of the tracks exceeds limit ${t}`);this.heldFileTags.push(e)}async releaseFileTags(){let e=this.heldFileTags;this.heldFileTags=[];for(let t of e)await this.addFileTag(t)}async addFileTag({targetType:e,name:t,value:n,targetUIDs:r,untargeted:i}){let a=this.selectedAudioTrackUid,o=a!==void 0&&r.includes(a);(i||o||!this.tracksRead)&&(e.toLowerCase()===`track`&&t.toUpperCase()===`ALBUM`?(this.metadata.addNativeTag(`matroska`,`track:ALBUM`,n),typeof n==`string`&&this.albumCandidates.push({value:n,targetUIDs:r,untargeted:i})):await this.addTag(`${e}:${t}`,n))}async resolveTrackAlbum(){if(this.albumCandidates.length===0)return;let e=this.selectedAudioTrackUid,t=this.albumCandidates.findLast(t=>e!==void 0&&t.targetUIDs.includes(e))??this.albumCandidates.findLast(e=>e.untargeted)??this.albumCandidates[this.albumCandidates.length-1];this.metadata.common.album===void 0&&await this.metadata.postMap(`matroska`,{id:`album`,value:t.value})}uidKey(e){return Array.from(e,e=>e.toString(16).padStart(2,`0`)).join(``).replace(/^0+/,``)||`0`}applyTrackStatistics(){for(let[e,t]of this.trackTags){let n=this.tracksByUid.get(e);n&&(n.tags=t,this.metadata.addTrackTags(n,`matroska`,t,ev(t)),t_(n,t,e=>cv[e.slice(e.indexOf(`:`)+1).toUpperCase()]))}for(let[e,t]of this.trackStatistics){let n=this.tracksByUid.get(e);if(!n)continue;let r=t.get(`SPHERICAL-VIDEO`);n.type===xl.video&&r&&(n.video??={},n.video.sphericalXml=r);let i=tv(t.get(`DURATION`));i!==void 0&&(n.duration=i);let a=e=>{let n=t.get(e);if(n&&/^\d+$/.test(n)){let e=Number(n);if(Number.isSafeInteger(e)&&e>=0)return e}},o=a(`BPS`),s=a(`NUMBER_OF_BYTES`);o!==void 0&&o>0?n.bitrate=o:s!==void 0&&n.duration&&(n.bitrate=s*8/n.duration);let c=a(`NUMBER_OF_FRAMES`);n.video&&c!==void 0&&c>0&&n.duration&&(n.video.frameRate??=c/n.duration)}}async addTag(e,t){await this.metadata.addTag(`matroska`,e,t)}}})),fv,pv,mv=e((()=>{pv={parserType:`matroska`,extensions:[`.mka`,`.mkv`,`.mk3d`,`.mks`,`.webm`],mimeTypes:[`audio/matroska`,`video/matroska`,`audio/webm`,`video/webm`],async load(){return fv??=(await Promise.resolve().then(()=>(dv(),E0))).MatroskaParser}}}));function hv(e,t){let n=z.get(e,t),r=n===1,i=r?wv:Cv;return{version:n,flags:Cn.get(e,t+1),creationTime:i.get(e,t+4),modificationTime:i.get(e,t+(r?12:8)),timeScale:H.get(e,t+(r?20:12)),duration:r?Number(or.get(e,t+24)):H.get(e,t+16)}}function gv(e,t){let[n,r,i,a,o,s,c]=[0,4,8,12,16,20,32].map(n=>nr.get(e,t+n));if(i!==0||s!==0||c!==0x40000000)return;let l=[`1,0,0,1`,`0,1,-1,0`,`-1,0,0,-1`,`0,-1,1,0`].indexOf([n,r,a,o].map(e=>e/65536).join());return l<0?void 0:l*90}function _v(e,t,n,r,i,a=vv){if(r===0)return[];if(r!==i*t.len)throw new q(`mismatch number-of-entries with remaining atom-length`);if(i>a)throw new q(`MP4 table entry count ${i} exceeds entry limit ${a}`);let o=[];for(let r=0;r<i;++r)o.push(t.get(e,n)),n+=t.len;return o}var q,vv,yv,bv,xv,Sv,Cv,wv,Tv,Ev,ey,ty,ny,ry,iy,ay,oy,sy,cy,ly,uy,dy,fy,py,my,hy,gy,_y,vy,yy,by,xy,Sy,Cy=e((()=>{cn(),W(),at(),gi(),pi(),N(),q=class extends ye(`MP4`){},vv=5e6,yv={len:8,get:(e,t)=>{let n=H.get(e,t);if(n<0)throw new q(`Invalid atom header length`);return{length:BigInt(n),name:new U(4,`latin1`).get(e,t+4)}},put:(e,t,n)=>(H.put(e,t,Number(n.length)),hi.put(e,t+4,n.name))},bv=or,xv={len:4,get:(e,t)=>({type:new U(4,`ascii`).get(e,t)})},Sv=class{len;constructor(e,t,n){if(e<t)throw new q(`Atom ${n} expected to be ${t}, but specifies ${e} bytes long.`);this.len=e}},Cv={len:4,get:(e,t)=>{let n=H.get(e,t)-0x7c25b080;return new Date(n*1e3)}},wv={len:8,get:(e,t)=>{let n=Number(or.get(e,t))-0x7c25b080;return new Date(n*1e3)}},Tv=class extends Sv{constructor(e){super(e,24,`mdhd`)}get(e,t){let n=z.get(e,t);if(n!==0&&n!==1)throw new _e(`Invalid mdhd version header`);let r=t+(n===1?32:20);return{...hv(e,t),language:xn.get(e,r),quality:xn.get(e,r+2)}}},Ev=class extends Sv{constructor(e){super(e,100,`mvhd`)}get(e,t){let n=t+(z.get(e,t)===1?32:20);return{...hv(e,t),preferredRate:H.get(e,n),preferredVolume:xn.get(e,n+4),previewTime:H.get(e,n+52),previewDuration:H.get(e,n+56),posterTime:H.get(e,n+60),selectionTime:H.get(e,n+64),selectionDuration:H.get(e,n+68),currentTime:H.get(e,n+72),nextTrackID:H.get(e,n+76)}}},ey={len:8,get(e,t){if(t<0||e.length-t<8)throw new q(`Truncated data atom header`);return{type:{set:z.get(e,t),type:Cn.get(e,t+1)},locale:H.get(e,t+4)}}},ty=class{len;constructor(e){this.len=e}get(e,t){return{version:z.get(e,t),flags:Cn.get(e,t+1),name:new U(this.len-4,`utf-8`).get(e,t+4)}}},ny=class{len;constructor(e){this.len=e}get(e,t){let n=Math.min(this.len,e.length-t);if(n<4)throw new q(`Truncated tkhd header`);let r=z.get(e,t);if(r===0&&n<38||r===1&&n<50)throw new q(`Truncated tkhd header`);let i=Cn.get(e,t+1);switch(r){case 0:return{version:r,flags:i,creationTime:Cv.get(e,t+4),modificationTime:Cv.get(e,t+8),trackId:H.get(e,t+12),duration:H.get(e,t+20),layer:xn.get(e,t+32),alternateGroup:xn.get(e,t+34),volume:xn.get(e,t+36),...n>=84?{displayWidth:H.get(e,t+76)/65536,displayHeight:H.get(e,t+80)/65536,rotation:gv(e,t+40)}:{}};case 1:return{version:r,flags:i,creationTime:wv.get(e,t+4),modificationTime:wv.get(e,t+12),trackId:H.get(e,t+20),duration:Number(or.get(e,t+28)),layer:xn.get(e,t+44),alternateGroup:xn.get(e,t+46),volume:xn.get(e,t+48),...n>=96?{displayWidth:H.get(e,t+88)/65536,displayHeight:H.get(e,t+92)/65536,rotation:gv(e,t+52)}:{}};default:throw new _e(`Invalid tkhd version header`)}}},ry={len:8,get:(e,t)=>({version:z.get(e,t),flags:Cn.get(e,t+1),numberOfEntries:H.get(e,t+4)})},iy=class{len;constructor(e){this.len=e}get(e,t){let n=this.len-12;return{dataFormat:dt(e.subarray(t,t+4),`latin1`),dataReferenceIndex:xn.get(e,t+10),description:n>0?new _r(n).get(e,t+12):void 0}}},ay=class{maxEntries;len;constructor(e,t=vv){this.maxEntries=t,this.len=e}get(e,t){let n=Math.min(t+this.len,e.length);if(n-t<ry.len)throw new q(`Truncated stsd header`);let r=ry.get(e,t);t+=ry.len;let i=[];for(let a=0;a<r.numberOfEntries;++a){if(n-t<H.len)throw new q(`Truncated stsd sample entry`);let o=H.get(e,t);if(o<16||o>n-t)throw new q(`Invalid stsd sample entry size: ${o}`);if(a>=this.maxEntries)throw new q(`stsd entry count ${r.numberOfEntries} exceeds entry limit ${this.maxEntries}`);t+=H.len,i.push(new iy(o-H.len).get(e,t)),t+=o-H.len}return{header:r,table:i}}},oy={len:8,get(e,t){return{version:Tn.get(e,t),revision:Tn.get(e,t+2),vendor:nr.get(e,t+4)}}},sy={len:12,get(e,t){return{numAudioChannels:Tn.get(e,t+0),sampleSize:Tn.get(e,t+2),compressionId:Tn.get(e,t+4),packetSize:Tn.get(e,t+6),sampleRate:xn.get(e,t+8)+xn.get(e,t+10)/65536}}},cy={len:48,get(e,t){return{sampleRate:fr.get(e,t+16),numAudioChannels:H.get(e,t+24),sampleSize:H.get(e,t+32)||void 0}}},ly=class{maxEntries;len;token;constructor(e,t,n=vv){this.maxEntries=n,this.len=e,this.token=t}get(e,t){let n=nr.get(e,t+4);return{version:wn.get(e,t+0),flags:tr.get(e,t+1),numberOfEntries:n,entries:_v(e,this.token,t+8,this.len-8,n,this.maxEntries)}}},uy={len:8,get(e,t){return{count:H.get(e,t+0),duration:H.get(e,t+4)}}},dy=class extends ly{constructor(e,t){super(e,uy,t)}},fy={len:12,get(e,t){return{firstChunk:H.get(e,t),samplesPerChunk:H.get(e,t+4),sampleDescriptionId:H.get(e,t+8)}}},py=class extends ly{constructor(e,t){super(e,fy,t)}},my=class{maxRetainedEntries;len;constructor(e,t=0){this.maxRetainedEntries=t,this.len=e}get(e,t){if(this.len<12)throw new q(`Invalid stsz payload length`);let n=H.get(e,t+4),r=H.get(e,t+8),i=this.len-12;if(i!==0&&i!==r*H.len)throw new q(`mismatch number-of-entries with remaining atom-length`);let a=i/H.len,o=Math.min(a,this.maxRetainedEntries),s=[],c=n*r,l=new DataView(e.buffer,e.byteOffset+t+12,i);for(let e=0;e<a;++e){let t=l.getUint32(e*H.len);n===0&&(c+=t),e<o&&s.push(t)}return{version:wn.get(e,t),flags:tr.get(e,t+1),sampleSize:n,numberOfEntries:r,totalSize:n>0||a>0?c:void 0,entries:s}}},hy=class extends ly{constructor(e,t){super(e,H,t)}},gy=class extends ly{constructor(e,t){super(e,{len:8,get(e,t){let n=or.get(e,t);if(n>BigInt(2**53-1))throw new q(`Chunk offset exceeds Number.MAX_SAFE_INTEGER`);return Number(n)}},t)}},_y=class{len;constructor(e){this.len=e}get(e,t){let n=Math.min(this.len,e.length-t);if(n<2)return``;let r=Math.min(xn.get(e,t),n-2),i=e.subarray(t+2,t+2+r);if(i[0]===254&&i[1]===255){let e=new Uint8Array(i.length-2);for(let t=2;t+1<i.length;t+=2)e[t-2]=i[t+1],e[t-1]=i[t];return dt(e,`utf-16le`)}return i[0]===255&&i[1]===254?dt(i.subarray(2),`utf-16le`):dt(i)}},vy=class{len;maxChapters;onLimit;isComplete=!1;constructor(e,t=nt,n){this.len=e,this.maxChapters=t,this.onLimit=n}get(e,t){this.isComplete=!1;let n=t+Math.min(this.len,e.length-t);if(n-t<5)return[];let r=z.get(e,t);if(r>1)throw new q(`Unsupported chpl version: ${r}`);let i=t+(r===1?8:4);if(i>=n)return[];let a=z.get(e,i++);a>this.maxChapters&&this.onLimit?.();let o=[];for(let t=0;t<Math.min(a,this.maxChapters+1)&&i+9<=n;++t){let r=or.get(e,i),a=z.get(e,i+8);if((i+=9)+a>n)break;if(r>BigInt(2**53-1)){if(t===this.maxChapters)break;throw new q(`Chapter start exceeds Number.MAX_SAFE_INTEGER`)}let s=o.at(-1);if(s&&Number(r)>s.start&&(s.end=Number(r)),t===this.maxChapters)break;o.push({title:dt(e.subarray(i,i+a)),start:Number(r),timeScale:1e7}),i+=a}return this.isComplete=o.length===a,o}},yy=class{len;constructor(e){this.len=e}get(e,t){let n=t+1,r={version:wn.get(e,t),flags:{baseDataOffsetPresent:Cr(e,n+2,0),sampleDescriptionIndexPresent:Cr(e,n+2,1),defaultSampleDurationPresent:Cr(e,n+2,3),defaultSampleSizePresent:Cr(e,n+2,4),defaultSampleFlagsPresent:Cr(e,n+2,5),defaultDurationIsEmpty:Cr(e,n,0),defaultBaseIsMoof:Cr(e,n,1)},trackId:H.get(e,4)},i=8;return r.flags.baseDataOffsetPresent&&(r.baseDataOffset=or.get(e,i),i+=8),r.flags.sampleDescriptionIndexPresent&&(r.sampleDescriptionIndex=H.get(e,i),i+=4),r.flags.defaultSampleDurationPresent&&(r.defaultSampleDuration=H.get(e,i),i+=4),r.flags.defaultSampleSizePresent&&(r.defaultSampleSize=H.get(e,i),i+=4),r.flags.defaultSampleFlagsPresent&&(r.defaultSampleFlags=H.get(e,i)),r}},by=class{maxSampleCount;len;constructor(e,t=vv){this.maxSampleCount=t,this.len=e}get(e,t){let n=t+1,r={version:wn.get(e,t),flags:{dataOffsetPresent:Cr(e,n+2,0),firstSampleFlagsPresent:Cr(e,n+2,2),sampleDurationPresent:Cr(e,n+1,0),sampleSizePresent:Cr(e,n+1,1),sampleFlagsPresent:Cr(e,n+1,2),sampleCompositionTimeOffsetsPresent:Cr(e,n+1,3)},sampleCount:H.get(e,t+4),duration:0,size:0,timingComplete:!0,explicitSampleCount:0},i=t+8;r.flags.dataOffsetPresent&&(r.dataOffset=H.get(e,i),i+=4),r.flags.firstSampleFlagsPresent&&(r.firstSampleFlags=H.get(e,i),i+=4);let a=Number(r.flags.sampleDurationPresent)+Number(r.flags.sampleSizePresent)+Number(r.flags.sampleFlagsPresent)+Number(r.flags.sampleCompositionTimeOffsetsPresent);if(i+a*4*r.sampleCount>t+this.len)throw new q(`Invalid trun sample count`);if(a===0)return r;if(r.sampleCount>this.maxSampleCount)throw new q(`trun sample count ${r.sampleCount} exceeds entry limit ${this.maxSampleCount}`);for(let t=0;t<r.sampleCount;++t){if(r.flags.sampleDurationPresent){let t=H.get(e,i);r.duration+=t,r.timingComplete&&=t>0,i+=4}r.flags.sampleSizePresent&&(r.size+=H.get(e,i),i+=4),i+=4*(Number(r.flags.sampleFlagsPresent)+Number(r.flags.sampleCompositionTimeOffsetsPresent))}return r.explicitSampleCount=r.sampleCount,r}},xy=class{len;constructor(e){this.len=e}get(e,t){t+1;let n=new U(4,`utf-8`);return{version:wn.get(e,t),flags:Cn.get(e,t+1),componentType:n.get(e,t+4),handlerType:n.get(e,t+8),componentName:new U(this.len-28,`utf-8`).get(e,t+28)}}},Sy=class{maxEntries;len;constructor(e,t=vv){this.maxEntries=t,this.len=e}get(e,t){if(this.len%H.len!==0)throw new q(`Invalid chapter track-reference length`);let n=this.len/H.len;if(n>this.maxEntries)throw new q(`Chapter track-reference count ${n} exceeds entry limit ${this.maxEntries}`);let r=0,i=[];for(;r<this.len;)i.push(H.get(e,t+r)),r+=4;return i}}})),wy,Ty,Ey,e2=e((()=>{Cy(),wy=64,Ty=4,Ey=class e{payloadLength;reserveAtom;static async readAtom(t,n,r,i,a=()=>void 0){let o=0;for(let e=r;e;e=e.parent)if(++o>=wy)throw new q(`MP4 atom nesting exceeds limit ${wy}`);let s=t.position;if((i=Math.min(i,(t.fileInfo.size??1/0)-s))<yv.len)throw new q(`Truncated atom header`);let c=await t.readToken(yv),l=c.length===1n;if(l){if(i<16)throw new q(`Truncated extended atom header`);c.length=await t.readToken(bv)}let u=l?16:8;if((l||c.length!==0n)&&c.length<BigInt(u))throw new q(`Invalid atom size: ${c.length}`);if(c.length>BigInt(2**53-1))throw new q(`Atom size exceeds Number.MAX_SAFE_INTEGER: ${c.length}`);let d=c.length===0n?i:Number(c.length);if(d>i)throw new q(`Atom '${c.name}' at offset ${s} exceeds remaining bytes: ${c.length} > ${i}`);let f=d-u;a();let p=new e(c,l,r,f,a);return await p.readData(t,n,f),p}atomPath;header;extended;parent;constructor(e,t,n,r,i=()=>void 0){this.payloadLength=r,this.reserveAtom=i,this.header=e,this.extended=t,this.parent=n,this.atomPath=(this.parent?`${this.parent.atomPath}.`:``)+this.header.name}getHeaderLength(){return this.extended?16:8}getPayloadLength(){return this.payloadLength}async readAtoms(t,n,r){for(;r>0;){if(r===1/0){let e=new Uint8Array(yv.len),n=await t.peekBuffer(e,{mayBeLess:!0});if(n===0)return;if(n<yv.len){if(this.isUserDataTerminator(e,n)){await t.ignore(n);return}throw new q(`Truncated atom header`)}}if(r===Ty&&this.header.name===`udta`){let e=new Uint8Array(Ty),n=await t.peekBuffer(e,{mayBeLess:!0});if(this.isUserDataTerminator(e,n)){await t.ignore(n);return}}let i=await e.readAtom(t,n,this,r,this.reserveAtom);r=i.header.length===0n?0:r-Number(i.header.length)}}isUserDataTerminator(e,t){return this.header.name===`udta`&&t===Ty&&e.subarray(0,t).every(e=>e===0)}async readData(e,t,n){switch(this.header.name){case`moov`:case`udta`:case`mdia`:case`minf`:case`stbl`:case`<id>`:case`ilst`:case`tref`:case`mvex`:case`moof`:return this.readAtoms(e,t,n);case`meta`:{if(n<8)throw new q(`Truncated meta atom`);let r=(await e.peekToken(yv)).name===`hdlr`?0:4;return await e.ignore(r),this.readAtoms(e,t,n-r)}default:return t(this,n)}}}}));function t2(e,t,n){if(!e||e.length<8||!Number.isSafeInteger(t)||t<=0||!Number.isSafeInteger(n)||n<=0)throw new q(`Unsupported chapter edit list`);let r=e[0],i=r===1,a=i?8:4,o=2*a+4,s=H.get(e,4);if(r>1||Cn.get(e,1)!==0||s<1||s>2||e.length!==8+s*o)throw new q(`Unsupported chapter edit list`);let c=0,l=0,u=0;for(let r=0;r<s;r++){let d=8+r*o,f=i?or.get(e,d):BigInt(H.get(e,d)),p=i?Number(sr.get(e,d+a)):nr.get(e,d+a);if(H.get(e,d+2*a)!==65536)throw new q(`Unsupported chapter edit list`);if(s===2&&r===0&&p===-1){let e=f*BigInt(n),r=BigInt(t),i=e/r;if(e%r!==0n||i>BigInt(2**53-1))throw new q(`Unsafe chapter edit timestamp`);c=Number(i)}else if(r!==s-1||p!==0)throw new q(`Unsupported chapter edit list`);else{let e=BigInt(t),r=BigInt(c)*e+f*BigInt(n);if(r>BigInt(2**53-1)*e)throw new q(`Unsafe chapter edit timestamp`);l=Number(r/e),u=Number(r%e)}}return{start:c,endTick:l,endRemainder:u}}function n2(e,t){let n=e[0]===1,r=n?8:4,i=2*r+4;if(e.length<8||e[0]>1||Cn.get(e,1)!==0||e.length!==8+H.get(e,4)*i)return;let a=0;for(let t=8;t<e.length;t+=i){let i=n?Number(or.get(e,t)):H.get(e,t),o=n?Number(sr.get(e,t+r)):nr.get(e,t+r);if(i===0||H.get(e,t+2*r)!==65536)return;o!==-1&&(a+=i)}return a>0&&t>0?a/t:void 0}var r2=e((()=>{W(),Cy()})),i2,a2=e((()=>{i2=class{tracks;isImageTrack;imageTracks;nextImageTrack=0;chapters;constructor(e,t){this.tracks=e,this.isImageTrack=t}reset(){this.imageTracks=void 0,this.nextImageTrack=0,this.chapters=void 0}getImageTracks(){return this.imageTracks||(this.imageTracks=[...this.tracks.values()].filter(e=>this.isImageTrack(e)&&e.chunkOffsetTable.length>0).sort((e,t)=>e.chunkOffsetTable[0]-t.chunkOffsetTable[0]),this.nextImageTrack=0),this.imageTracks}async readImageTracksBefore(e,t,n){let r=this.getImageTracks(),i=this.nextImageTrack,a;for(;i<r.length&&r[i].chunkOffsetTable[0]<e;++i){let e=r[i];await n(e),a===void 0&&!e.picture&&e.chunkOffsetTable[0]>=t()&&(a=i)}this.nextImageTrack=a??i}getChapterTrack(){return this.getChapters().track}getFirstChapterOffset(){return this.getChapters().firstOffset}getChapters(){if(!this.chapters){this.chapters={firstOffset:1/0};for(let e of this.tracks.values())for(let t of e.chapterList??[]){let n=this.tracks.get(t);n&&(this.chapters.firstOffset=Math.min(this.chapters.firstOffset,n.chunkOffsetTable[0]??1/0),this.chapters.track||n===e||n.handler&&![`text`,`sbtl`].includes(n.handler.handlerType)||(this.chapters.track=n))}}return this.chapters}}})),o2=n({MP4Parser:()=>e4});function s2(e){return e.supportsRandomAccess()&&`setPosition`in e&&typeof e.setPosition==`function`}function*c2(e,t){for(;t<e.length;){let n=e.length-t;if(n<yv.len)throw new q(`Truncated child box header in sample entry`);let r=H.get(e,t),i=yv.len;if(r===1?(i+=or.len,r=n<i?0:Number(or.get(e,t+yv.len))):r===0&&(r=n),r<i||r>n)throw new q(`Invalid child box size in sample entry`);yield{name:yv.get(e,t).name,payload:e.subarray(t+i,t+r)},t+=r}}function l2(e,t,n){try{for(let{name:r,payload:i}of c2(t,n)){let t=i.subarray(4);switch(r){case`wave`:return l2(e,i,0);case`alac`:return e===`alac`&&t.length>=24?{sampleRate:H.get(t,20)||void 0,bitsPerSample:t[5]||void 0}:{};case`dfLa`:{if(e!==`fLaC`||t.length<nf.len+uf.len)return{};let n=nf.get(t,0);if(n.type!==ef.STREAMINFO||n.length!==uf.len)return{};let{sampleRate:r,bitsPerSample:i}=uf.get(t,nf.len);return{sampleRate:r||void 0,bitsPerSample:i<4?void 0:i}}case`dmlp`:{let e=i.length>0?i[0]>>>4:15;return{sampleRate:e===15?void 0:(e&8?44100:48e3)<<(e&7)}}case`pcmC`:return{bitsPerSample:t[1]||void 0}}}}catch{}return{}}function u2(e){let[t]=e.soundSampleDescription??[];return t?e.handler?e.handler.handlerType===`soun`||e.handler.handlerType===`audi`:!!t.description&&t.description.numAudioChannels>0:!1}function d2(e){if(!e.startsWith(`ms`))return;let t=e.charCodeAt(2)<<8|e.charCodeAt(3),n=t===85?`MPEG-1 layer 3`:eu[t]?.name,r=t===2||t===17?4:void 0;return n?{lossy:!wl(t),format:n,bitsPerSample:r}:void 0}function f2(e,t){return t.encoder??v2[t.dataFormat]??(u2(e)?t.dataFormat in b2?y2:d2(t.dataFormat):void 0)}function p2(e,t){if(e!==2||t.length<2)return;let n=(t[0]&7)<<1|t[1]>>>7,r=1;if(n===15){if(t.length<5)return;r=4}let i=t[r]>>>3&15;if(i>=1&&i<=7)return i===7?8:i;if(i===0&&t.length>r+1){let e=r+1;if(t[e]&128&&!(t[e]>>>6)){let n=t[e]>>1&7;if(n>0)return n}}}var m2,h2,g2,_2,v2,y2,b2,x2,S2,C2,w2,T2,E2,e4,t4=e((()=>{cn(),fe(),W(),at(),br(),ea(),p0(),n_(),pi(),ff(),Ea(),Sl(),su(),e2(),Cy(),r2(),a2(),m2=`iTunes`,h2=`ffcc8263f8554a938814587a02521fdd`,g2={"©nam":`name`,"mdta:title":`name`,"mdta:com.apple.quicktime.title":`name`,"©cmt":`comment`,"mdta:comment":`comment`,"mdta:com.apple.quicktime.comment":`comment`,desc:`description`,"mdta:description":`description`,"mdta:com.apple.quicktime.description":`description`,"----:com.apple.itunes:language":`language`,"mdta:language":`language`},_2=65537,v2={MAC3:{lossy:!0,format:`MACE 3:1`},MAC6:{lossy:!0,format:`MACE 6:1`},ima4:{lossy:!0,format:`IMA 4:1`,bitsPerSample:4},ulaw:{lossy:!0,format:`uLaw 2:1`,bitsPerSample:8},alaw:{lossy:!0,format:`ALaw 2:1`,bitsPerSample:8},agsm:{lossy:!0,format:`GSM 06.10`},Qclp:{lossy:!0,format:`QUALCOMM PureVoice`},".mp2":{lossy:!0,format:`MPEG-1 layer 2`},".mp3":{lossy:!0,format:`MPEG-1 layer 3`},samr:{lossy:!0,format:`AMR`},sawb:{lossy:!0,format:`AMR-WB`},alac:{lossy:!1,format:`ALAC`},"ac-3":{lossy:!0,format:`AC-3`},"ac-4":{lossy:!0,format:`AC-4`},"ec-3":{lossy:!0,format:`E-AC-3`},fLaC:{lossy:!1,format:`FLAC`},mlpa:{lossy:!1,format:`Dolby TrueHD`},Opus:{lossy:!0,format:`Opus`},mp4a:{lossy:!0,format:`MPEG-4/AAC`},mp4s:{lossy:!0,format:`MP4S`},c608:{lossy:!0,format:`CEA-608`},c708:{lossy:!0,format:`CEA-708`}},y2={lossy:!1,format:`PCM`},b2={"raw ":{},NONE:{},twos:{},sowt:{},lpcm:{},ipcm:{},fpcm:{},in24:{bitsPerSample:24},in32:{bitsPerSample:32},fl32:{bitsPerSample:32},fl64:{bitsPerSample:64}},x2={105:{lossy:!0,format:`MPEG-2 layer 3`},107:{lossy:!0,format:`MPEG-1 layer 3`},169:{lossy:!0,format:`DTS`}},S2={jpeg:`JPEG`,"png ":`PNG`},C2={32:`MPEG-4 Visual`,96:`MPEG-2 Video`,97:`MPEG-2 Video`,98:`MPEG-2 Video`,99:`MPEG-2 Video`,100:`MPEG-2 Video`,101:`MPEG-2 Video`,106:`MPEG-1 Video`,108:`JPEG`,109:`PNG`},w2={equi:`equirectangular`,cbmp:`cubemap`,mshp:`mesh`},T2=[0,3,1,15,11],E2=70,e4=class e extends yr{maxChapterCount=P(this.options);static read_BE_Integer(e,t){let n=(t?`INT`:`UINT`)+e.length*8+(e.length>1?`_BE`:``),r=un[n];if(!r)throw new q(`Token for integer type not found: "${n}"`);return Number(r.get(e,0))}validatePayloadLength(e){Ee(e,this.options,e=>new q(e))}async readToken(e,t){return tt(this.tokenizer,e,this.options,t,e=>new q(e))}movieHeader;trackDefaults=new Map;tracks=new Map;mediaDataRanges=[];fragmentIndexUsable=!1;skippedFragments;fragmentTracks=new Set;statisticsBeforeSkipping=new Map;skippedTimingNeeded=!1;fragmentsOnly=!1;streamedChapters=new Map;streamedChapterCount;neroChapters=[];neroChaptersComplete=!1;quickTimeChapters;pictureBytesRead=0;mediaDataTracks=new i2(this.tracks,e=>this.isImageTrack(e));nextStreamedChapterOffset;hasVideoTrack=!1;hasAudioTrack=!1;remainingAtoms=0;maxMetadataEntries=0;metadataKeys=new WeakMap;pendingTags=[];tagTrack;async parse(){if(this.hasVideoTrack=!1,this.hasAudioTrack=!1,this.maxMetadataEntries=xe(this.options),this.remainingAtoms=vv,this.tracks.clear(),this.mediaDataRanges=[],this.streamedChapters.clear(),this.streamedChapterCount=void 0,this.neroChapters=[],this.neroChaptersComplete=!1,this.quickTimeChapters=void 0,this.pictureBytesRead=0,this.mediaDataTracks.reset(),this.nextStreamedChapterOffset=void 0,this.trackDefaults.clear(),this.movieHeader=void 0,this.pendingTags=[],this.metadataKeys=new WeakMap,this.skippedFragments=void 0,this.skippedTimingNeeded=!1,this.fragmentsOnly=!1,this.fragmentTracks.clear(),this.fragmentIndexUsable=(!this.options.duration||!!this.options.estimateDuration)&&this.tokenizer.fileInfo.size!==void 0&&s2(this.tokenizer),await this.parseRootAtoms(this.tokenizer.fileInfo.size??1/0),await this.parseSkippedFragments(),s2(this.tokenizer)){let e=this.tokenizer,t=e.position;try{this.mediaDataRanges.length>0&&await this.parseChapters(this.mediaDataRanges),await this.readTrackPictures()}finally{e.setPosition(t)}}if(this.streamedChapterCount!==void 0&&this.streamedChapters.size!==this.streamedChapterCount){if(this.neroChapters.length===0)throw new q(`Chapter chunk exceeding media data bounds`);this.addWarning(`Cannot read chapter track: Chapter chunk exceeding media data bounds`)}let e=[];this.tracks.forEach(t=>{let n=[];for(let e of t.soundSampleDescription){let r=f2(t,e);r&&n.push(r.format)}n.length>=1&&e.push(n.join(`/`))}),e.length>0&&this.metadata.setFormat(`codec`,[...new Set(e)].join(`+`));let t=[...this.tracks.values()].filter(u2);for(let e of this.tracks.values())this.calculateTrackTiming(e);for(let e of t){let n=e.soundSampleDescription[0];this.metadata.setFormat(`codecProfile`,n.codecProfile),t.length>1&&!(n.description&&e.media.header)&&(this.metadata.setFormat(`sampleRate`,void 0),this.metadata.setFormat(`bitsPerSample`,void 0),this.metadata.setFormat(`numberOfChannels`,void 0)),n.description&&e.media.header&&(this.metadata.setFormat(`sampleRate`,n.description.sampleRate),this.metadata.setFormat(`bitsPerSample`,n.description.sampleSize),this.metadata.setFormat(`numberOfChannels`,n.description.numAudioChannels),e.media.header.timeScale===0&&e.timeToSampleTable.length>0&&n.description.sampleRate>0&&(e.duration=e.timeToSampleTable.map(e=>e.count*e.duration).reduce((e,t)=>e+t)/n.description.sampleRate));let r=f2(e,n);r?this.metadata.setFormat(`lossless`,!r.lossy):t.length>1&&this.metadata.setFormat(`lossless`,void 0)}if(t.length>=1){let e=t[0];e.duration&&(this.metadata.setFormat(`duration`,e.duration),e.sizeInBytes&&this.metadata.setFormat(`bitrate`,8*e.sizeInBytes/e.duration))}for(let e of this.tracks.values())this.metadata.addStreamInfo(this.getTrackInfo(e));this.setTrackKinds();let n=this.getDuration(this.movieHeader),r=[...this.tracks.values()].filter(e=>u2(e)||e.handler?.handlerType===`vide`).map(e=>e.endTime),i=[...this.tracks.values()].some(e=>e.fragmentStatistics);(n===void 0||i)&&r.length>0&&r.every(e=>e!==void 0)?this.metadata.setFormat(`containerDuration`,r.reduce((e,t)=>Math.max(e,t),n??0)):n!==void 0&&this.metadata.setFormat(`containerDuration`,n);let a=this.quickTimeChapters;if(this.options.includeChapters&&this.neroChapters.length>0&&!a?.some(e=>e.title)){let e=this.neroChapters[this.neroChapters.length-1],t=this.metadata.format.containerDuration??this.metadata.format.duration;if(this.neroChaptersComplete&&t!==void 0){let n=Math.round(t*(e.timeScale??1));Number.isSafeInteger(n)&&n>e.start&&(e.end=n)}this.metadata.setFormat(`chapters`,this.neroChapters)}else if(a){for(let e of a){let t=this.chapterSampleOffset(e.start,e.timeScale,this.metadata.format.sampleRate);t!==void 0&&(e.sampleOffset=t)}this.metadata.setFormat(`chapters`,a)}}async parseRootAtoms(e){for(;e>0;){try{if((await this.tokenizer.peekToken(yv)).name===`\0\0\0\0`){let e=`Error at offset=${this.tokenizer.position}: box.id=0`;this.addWarning(e);break}}catch(e){if(e instanceof Error){let t=`Error at offset=${this.tokenizer.position}: ${e.message}`;this.addWarning(t)}else throw e;break}let t=this.remainingAtoms,n=await Ey.readAtom(this.tokenizer,(e,t)=>this.handleAtom(e,t),null,e,()=>this.reserveAtom());this.remainingAtoms=t,n.header.name===`moov`&&this.setTrackKinds(),e=n.header.length===0n?0:e-Number(n.header.length),n.header.name===`moof`&&await this.skipIndexedFragments()&&(e=this.tokenizer.fileInfo.size-this.tokenizer.position);let r=this.pendingTags.map(e=>{let t=e.id;if(e.scope&&t.length===4&&t.charCodeAt(0)===0){let n=[...t].reduce((e,t)=>e*256+t.charCodeAt(0),0),r=this.metadataKeys.get(e.scope)?.[n-1];r===void 0?this.addWarning(`Unresolved MP4 metadata key index ${n}`):t=r}return{...e,id:t}}),i=r.some(e=>e.track)&&[...this.tracks.values()].filter(u2).length===1,a=new Set(r.filter(e=>!e.track).map(e=>e.id));for(let e of r)e.track&&(this.metadata.reserveTagValue(e.value),e.track.tags.push({id:e.id,value:e.value}),!i||!u2(e.track)||a.has(e.id))||await this.metadata.addTag(m2,e.id,e.value);this.pendingTags=[],this.metadataKeys=new WeakMap}}async skipIndexedFragments(){let e=this.tokenizer,t=e.fileInfo.size;if(!this.fragmentIndexUsable||t===void 0||!s2(e))return!1;let n=[...this.tracks.values()];if(this.options.includeChapters&&n.some(e=>e.chapterList?.length))return this.fragmentIndexUsable=!1,!1;if([...this.trackDefaults.keys()].some(e=>!this.tracks.get(e)?.fragmentStatistics)||n.some(e=>e.sampleCount===0&&!e.fragmentStatistics))return!1;this.fragmentIndexUsable=!1;let r=e.position,i;try{i=await this.readLastIndexedFragmentOffset(r,t)}finally{e.setPosition(i??r)}return i!==void 0&&(this.skippedFragments={offset:r,end:i},this.statisticsBeforeSkipping=new Map(n.flatMap(e=>e.fragmentStatistics?[[e.header.trackId,{...e.fragmentStatistics}]]:[])),this.fragmentTracks.clear(),!0)}async readLastIndexedFragmentOffset(e,t){let n=this.tokenizer,r=yv.len;if(t-e<r+16)return;let i=new Uint8Array(24),a=async(e,t)=>(n.setPosition(e),await n.readBuffer(i,{length:t,mayBeLess:!0})===t),o=()=>dt(i.subarray(4,8),`latin1`);if(!await a(t-16,16)||H.get(i,0)!==16||o()!==`mfro`)return;let s=t-H.get(i,12),c=t-16;if(s<e||s+r>c||!await a(s,r)||H.get(i,0)!==t-s||o()!==`mfra`)return;let l,u=s+r;for(let e=this.tracks.size+1;u+r<=c;--e){if(e===0||!await a(u,r))return;let t=H.get(i,0);if(t<r||u+t>c)return;if(o()===`tfra`){let e=u+r+16;if(e>u+t||!await a(u+r,16))return;let n=i[0]===1,o=H.get(i,8),s=H.get(i,12),c=(n?16:8)+(o>>4&3)+(o>>2&3)+(o&3)+3;if(s>0){let r=e+(s-1)*c;if(r+c>u+t||!await a(r,n?16:8))return;let o=n?Number(or.get(i,8)):H.get(i,4);l=Math.min(l??o,o)}}u+=t}if(l===void 0||l<=e||l+r>s||!await a(l,r)||o()!==`moof`||H.get(i,0)<r||l+H.get(i,0)>s||!await a(e,r))return;let d=H.get(i,0);return d>=r&&d<l-e?l:void 0}async parseSkippedFragments(){let e=this.skippedFragments,t=this.tokenizer;if(!e||!s2(t))return;let n=this.statisticsBeforeSkipping;if(!this.skippedTimingNeeded&&n.size===this.fragmentTracks.size&&[...n.keys()].every(e=>this.fragmentTracks.has(e)))return;for(let e of this.tracks.values())e.fragmentStatistics=n.get(e.header.trackId);this.skippedFragments=void 0;let r=t.position;t.setPosition(e.offset);try{await this.parseRootAtoms(e.end-e.offset),this.fragmentsOnly=!0,t.setPosition(e.end),await this.parseRootAtoms(r-e.end)}finally{this.fragmentsOnly=!1,t.setPosition(r)}}setTrackKinds(){this.metadata.setFormat(`hasAudio`,this.hasAudioTrack||[...this.tracks.values()].some(u2)),this.metadata.setFormat(`hasVideo`,this.hasVideoTrack)}async handleAtom(e,t){if(this.fragmentsOnly&&!e.atomPath.startsWith(`moof`))await this.tokenizer.ignore(t);else{if(e.header.name===`keys`&&e.parent?.header.name===`meta`)return this.parseMetadataKeys(e.parent,t);if(e.parent)switch(e.parent.header.name){case`ilst`:case`<id>`:return this.parseMetadataItemData(e);case`moov`:switch(e.header.name){case`trak`:case`udta`:return this.parseTrackBox(e)}break;case`moof`:if(e.header.name===`traf`)return this.parseTrackFragmentBox(e)}if([`chap`,`stsd`,`stsz`].includes(e.header.name))this.validatePayloadLength(t),e.header.name===`stsd`?await this.readToken(new ay(t,vv)):e.header.name===`stsz`?await this.readToken(new my(t)):await this.tokenizer.ignore(t),this.addWarning(`Ignoring track-specific atom ${e.atomPath} outside a track`);else{if(this.atomParsers[e.header.name])return e.header.name!==`mdat`&&this.validatePayloadLength(t),this.atomParsers[e.header.name](t);await this.tokenizer.ignore(t)}}}reserveAtom(){if(this.remainingAtoms===0)throw new q(`MP4 atom count exceeds entry limit`);--this.remainingAtoms}assertRetainedEntryCapacity(e,t,n=vv){if(e>=n)throw new q(`${t} count exceeds entry limit ${n}`)}async addTag(e,t,n){this.assertRetainedEntryCapacity(this.pendingTags.length,`MP4 metadata value`,this.maxMetadataEntries),this.pendingTags.push({id:e,value:t,scope:n,track:this.tagTrack})}async parseMetadataKeys(e,t){if(t<8)throw new q(`Truncated metadata keys header`);let n=await this.readToken(new _r(t));if(H.get(n,0)!==0)throw new q(`Unsupported metadata keys version or flags`);let r=H.get(n,4);if(r>this.maxMetadataEntries||r>Math.floor((t-8)/8))throw new q(`Metadata keys count exceeds entry limit or payload bounds`);let i=[],a=8;for(let e=0;e<r;++e){if(a+8>t)throw new q(`Truncated metadata key entry`);let e=H.get(n,a);if(e<8||e>t-a)throw new q(`Invalid metadata key entry size`);let r=new U(4,`latin1`).get(n,a+4);i.push(`${r}:${dt(n.subarray(a+8,a+e))}`),a+=e}if(a!==t)throw new q(`Unexpected bytes after metadata keys`);this.metadataKeys.has(e)?this.addWarning(`Duplicate MP4 metadata keys table; keeping the first table`):this.metadataKeys.set(e,i)}addWarning(e){this.metadata.addWarning(e)}parseMetadataItemData(e){let t=e.header.name,n=e.parent;for(;n&&n.header.name!==`meta`;)n=n.parent;let r=n!==null&&t.charCodeAt(0)===0;return e.readAtoms(this.tokenizer,async e=>{let i=e.getPayloadLength();switch(e.header.name){case`data`:return this.parseValueAtom(t,e,n??void 0);case`name`:case`mean`:case`rate`:{let e=await this.readToken(new ty(i));r||(t+=`:${e.name}`);break}default:{let n=await this.readToken(new _r(i));this.addWarning(`Unsupported meta-item: ${t}[${e.header.name}] => value=${di(n)} ascii=${dt(n,`ascii`)}`)}}},e.getPayloadLength())}async parseValueAtom(t,n,r){let i=n.getPayloadLength();if(i<ey.len)throw new q(`Truncated data atom header`);let a=await this.readToken(ey);if(a.type.set!==0)throw new q(`Unsupported type-set != 0: ${a.type.set}`);let o=i-ey.len;if(this.options.skipCovers&&(a.type.type===13||a.type.type===14)){let e=oe(this.tokenizer,o);try{await e.consumeRemainder()}finally{await e.close()}return}this.validatePayloadLength(i);let s={...a,value:await this.readToken(new _r(o))};switch(s.type.type){case 0:switch(t){case`trkn`:case`disk`:{let{value:e}=s;if(e.length>=4){let n=xn.get(e,2),i=e.length>=6?`${n}/${xn.get(e,4)}`:`${n}`;await this.addTag(t,i,r)}break}case`gnre`:{let e=z.get(s.value,1),n=Sa[e-1];await this.addTag(t,n,r);break}case`rate`:{let e=dt(s.value,`ascii`);await this.addTag(t,e,r)}}break;case 1:case 18:await this.addTag(t,dt(s.value),r);break;case 13:await this.addTag(t,{format:`image/jpeg`,data:Uint8Array.from(s.value)},r);break;case 14:await this.addTag(t,{format:`image/png`,data:Uint8Array.from(s.value)},r);break;case 21:await this.addTag(t,e.read_BE_Integer(s.value,!0),r);break;case 22:await this.addTag(t,e.read_BE_Integer(s.value,!1),r);break;case 65:await this.addTag(t,wn.get(s.value,0),r);break;case 66:await this.addTag(t,Tn.get(s.value,0),r);break;case 67:await this.addTag(t,nr.get(s.value,0),r);break;default:this.addWarning(`atom key=${t}, has unknown well-known-type (data-type): ${s.type.type}`)}}getDuration(e){if(e&&e.timeScale>0&&e.duration>0&&e.duration!==0xffffffff&&e.duration!==Number(18446744073709551615n))return e.duration/e.timeScale}calculateTrackTiming(e){let t=e.soundSampleDescription,n=t?.length===1?t[0].packet:void 0;n&&e.sampleSize===1&&e.sizeInBytes!==void 0&&(e.sizeInBytes=Math.floor(e.sampleCount/n.samples)*n.bytes);let r=e.media.header?.timeScale;e.duration=this.getDuration(e.media.header),e.endTime=e.duration;let i=e.timeToSampleTable.reduce((e,t)=>e+t.count,0),a=e.timeToSampleTable.reduce((e,t)=>e+t.count*t.duration,0),o=e.fragmentStatistics;if(o){let t=(e.sizeInBytes??0)+o.size,n=(e.sampleCount===0||e.sizeInBytes!==void 0)&&o.sizesComplete&&!this.skippedFragments;i=this.skippedFragments?0:i+o.sampleCount,e.sizeInBytes=n&&Number.isSafeInteger(t)?t:void 0,o.timingComplete&&r&&o.start!==void 0&&Number.isSafeInteger(o.end)?(a+=o.end-o.start,e.duration=Math.max(e.duration??0,a/r),e.endTime=Math.max(o.end/r,e.duration)):a=0}else e.duration===void 0&&r&&a>0&&(e.duration=a/r,e.endTime=e.duration);if(r&&a>0&&i>0&&Number.isSafeInteger(i)&&(e.frameRate=i*r/a),e.duration===void 0&&this.movieHeader&&e.header.duration>0&&e.header.duration!==0xffffffff&&e.header.duration!==Number(18446744073709551615n)&&this.movieHeader.timeScale>0&&(e.duration=e.header.duration/this.movieHeader.timeScale,e.endTime=e.duration),e.chapterEdits&&this.movieHeader&&e.duration!==void 0&&!o){let t=n2(e.chapterEdits,this.movieHeader.timeScale);t!==void 0&&t<e.duration&&(e.presentedDuration=t)}}aggregateFragment(e,t,n,r){if(n.sampleCount===0)return;let i=this.trackDefaults.get(e.header.trackId),a=e.fragmentStatistics??={cursor:e.timeToSampleTable.reduce((e,t)=>e+t.count*t.duration,0),end:0,sampleCount:0,size:0,timingComplete:!0,sizesComplete:!0};a.cursor=r??a.cursor,a.start=a.start===void 0?a.cursor:Math.min(a.start,a.cursor);let o=t.defaultSampleDuration??i?.duration,s=t.defaultSampleSize??i?.size;n.flags.sampleDurationPresent?(a.cursor+=n.duration,a.timingComplete&&=n.timingComplete):o!==void 0&&o>0?a.cursor+=o*n.sampleCount:a.timingComplete=!1,n.flags.sampleSizePresent?a.size+=n.size:s===void 0?a.sizesComplete=!1:a.size+=s*n.sampleCount,a.sampleCount+=n.sampleCount,a.end=Math.max(a.end,a.cursor)}getTrackInfo(e){let t={id:e.header.trackId,flagEnabled:!!(e.header.flags&1)};switch(e.handler?.handlerType){case`soun`:case`audi`:t.type=xl.audio;break;case`vide`:t.type=xl.video;break;case`text`:case`sbtl`:case`subt`:case`clcp`:t.type=xl.subtitle;break;case`meta`:case`mdta`:t.type=xl.metadata;break;default:u2(e)&&(t.type=xl.audio)}let n=e.media.header;if(n){n.timeScale>0&&(t.timeBase={numerator:1,denominator:n.timeScale});let e=[10,5,0].map(e=>n.language>>e&31);e.every(e=>e>=1&&e<=26)&&(t.language=String.fromCharCode(...e.map(e=>e+96)))}e.tags.length>0&&(t.tags=e.tags,this.metadata.addTrackTags(t,m2,e.tags),t_(t,e.tags,e=>g2[e.toLowerCase()])),e.duration!==void 0&&(t.duration=e.presentedDuration??e.duration);let r=e.sizeInBytes;r!==void 0&&e.duration&&e.duration>0&&(t.bitrate=8*r/e.duration);let i=e.soundSampleDescription[0],a=e.sampleDescriptions?.[0]?.description;if(i){t.codecId=i.dataFormat;let n=f2(e,i),r=t.type===xl.video?this.readVideoCodecName(i,a):void 0;t.codecName=n?.format??r??`<${i.dataFormat}>`,t.type===xl.audio&&(n&&(t.lossless=!n.lossy),i.description&&(t.audio={},i.description.sampleRate>0&&(t.audio.samplingFrequency=i.description.sampleRate),i.description.numAudioChannels>0&&(t.audio.channels=i.description.numAudioChannels),i.description.sampleSize&&i.description.sampleSize>0&&(t.audio.bitDepth=i.description.sampleSize)))}if(t.type===xl.video&&(t.video={},e.sphericalXml&&(t.video.sphericalXml=e.sphericalXml),e.picture&&(t.video.picture=e.picture),e.frameRate!==void 0&&(t.video.frameRate=e.frameRate),e.header.displayWidth&&e.header.displayHeight&&(t.video.displayWidth=e.header.displayWidth,t.video.displayHeight=e.header.displayHeight),e.header.rotation&&(t.video.rotation=e.header.rotation)),t.video&&a&&this.readSphericalVideo(t.video,a),t.video&&a&&a.length>=20){let e=xn.get(a,16),n=xn.get(a,18);e>0&&n>0&&(t.video.pixelWidth=e,t.video.pixelHeight=n)}return t}async parseTrackBox(e){let t={media:{},tags:[],soundSampleDescription:[],chunkOffsetTable:[],sampleSize:0,sampleCount:0,sampleSizeTable:[],sampleToChunkTable:[],timeToSampleTable:[]};this.tagTrack=e.header.name===`trak`?t:void 0,await e.readAtoms(this.tokenizer,async n=>{let r=n.getPayloadLength();if(n.atomPath===`moov.trak.uuid`&&r>16){let e=await this.readToken(new _r(16)),n=r-e.length;di(e)===h2?(t.sphericalXml=await this.readToken(new U(n,`utf-8`)),this.metadata.reserveTagValue(t.sphericalXml)):await this.tokenizer.ignore(n)}else switch(n.header.name){case`chap`:{let e=await this.readToken(new Sy(r,vv));t.chapterList=e;break}case`tkhd`:t.header=await this.readToken(new ny(r));break;case`edts`:if(n.parent!==e||n.parent.header.name!==`trak`){await this.handleAtom(n,r);break}{let e=this.tokenizer.position+r;try{await n.readAtoms(this.tokenizer,async e=>{let r=e.getPayloadLength();if(e.header.name===`elst`&&e.parent===n){if(r<=48&&t.chapterEdits===void 0){t.chapterEdits=await this.readToken(new _r(r));return}t.chapterEdits=null}await this.tokenizer.ignore(r)},r)}catch(n){if(!(n instanceof q)||this.tokenizer.position>e)throw n;t.chapterEdits=null,await this.tokenizer.ignore(e-this.tokenizer.position)}}break;case`hdlr`:if(n.parent?.header.name!==`mdia`||n.parent.parent!==e){await this.tokenizer.ignore(r);break}t.handler=await this.readToken(new xy(r)),t.handler.handlerType===`audi`||t.handler.handlerType===`soun`?this.hasAudioTrack=!0:t.handler.handlerType===`vide`&&(this.hasVideoTrack=!0);break;case`mdhd`:{let e=await this.readToken(new Tv(r));t.media.header=e;break}case`stco`:case`co64`:{let e=n.header.name===`co64`?new gy(r,vv):new hy(r,vv),i=await this.readToken(e);t.chunkOffsetTable=i.entries;break}case`stsc`:{let e=await this.readToken(new py(r,vv));t.sampleToChunkTable=e.entries;break}case`stsd`:{let e=await this.readToken(new ay(r,vv));t.sampleDescriptions=e.table,t.soundSampleDescription=e.table.map(e=>this.parseSoundSampleDescription(e));break}case`stts`:{let e=await this.readToken(new dy(r,vv));t.timeToSampleTable=e.entries;break}case`stsz`:{let e=await this.readToken(new my(r,this.options.includeChapters?this.maxChapterCount:1));t.sampleSize=e.sampleSize,t.sampleCount=e.numberOfEntries,t.sampleSizeTable=e.entries,t.sizeInBytes=e.totalSize;break}case`dinf`:case`vmhd`:case`smhd`:await this.tokenizer.ignore(r);break;default:if(n.parent?.header.name===`ilst`||n.parent?.header.name===`<id>`||n.header.name===`keys`&&n.parent?.header.name===`meta`){await this.handleAtom(n,r);break}await this.tokenizer.ignore(r)}},e.getPayloadLength()),this.tagTrack=void 0,t.header&&(this.tracks.has(t.header.trackId)||this.assertRetainedEntryCapacity(this.tracks.size,`MP4 track`),this.tracks.set(t.header.trackId,{...t,header:t.header}),this.mediaDataTracks.reset(),this.nextStreamedChapterOffset=void 0)}async parseTrackFragmentBox(e){let t,n,r=[],i=vv;if(await e.readAtoms(this.tokenizer,async e=>{let a=e.getPayloadLength();switch(e.header.name){case`tfhd`:t=await this.readToken(new yy(a));break;case`tfdt`:{let e=await this.readToken(new _r(a));if(a<4||e[0]===0&&a<8||e[0]===1&&a<12)throw new q(`Truncated tfdt box`);if(e[0]===0)n=H.get(e,4);else if(e[0]===1)n=Number(or.get(e,4));else throw new q(`Invalid tfdt version`);if(!Number.isSafeInteger(n))throw new q(`Unsafe tfdt decode time`);break}case`trun`:{let e=await this.readToken(new by(a,i));i-=e.explicitSampleCount,r.push(e);break}default:await this.tokenizer.ignore(a)}},e.getPayloadLength()),t){let e=this.tracks.get(t.trackId);e&&n===void 0&&(this.fragmentIndexUsable=!1);let i=n===void 0;r.some(e=>e.sampleCount>0)&&this.fragmentTracks.add(t.trackId);for(let i of r)e&&this.aggregateFragment(e,t,i,n),i.sampleCount>0&&(n=void 0);i&&e&&this.skippedFragments&&(this.skippedTimingNeeded=!0)}}atomParsers={mvhd:async e=>{let t=await this.readToken(new Ev(e));this.movieHeader=t,this.nextStreamedChapterOffset=void 0,this.metadata.setFormat(`creationTime`,t.creationTime),this.metadata.setFormat(`modificationTime`,t.modificationTime)},chpl:async e=>{if(this.options.includeChapters){let t=new vy(e,this.maxChapterCount,()=>{this.addWarning(`Chapter count exceeds the ${this.maxChapterCount} chapter limit`)});this.neroChapters=await this.readToken(t),this.neroChaptersComplete=t.isComplete}else await this.tokenizer.ignore(e)},trex:async e=>{let t=await this.readToken(new _r(e));if(e<24)throw new q(`Truncated trex box`);let n=H.get(t,4);this.trackDefaults.has(n)||this.assertRetainedEntryCapacity(this.trackDefaults.size,`MP4 track-default`),this.trackDefaults.set(n,{duration:H.get(t,12),size:H.get(t,16)})},mdat:async e=>{let t={offset:this.tokenizer.position,end:this.tokenizer.position+e};if(s2(this.tokenizer))this.options.includeChapters&&(this.assertRetainedEntryCapacity(this.mediaDataRanges.length,`MP4 media-data range`),this.mediaDataRanges.push(t));else{if(this.options.includeChapters){let e=Math.min(t.end,this.mediaDataTracks.getFirstChapterOffset());await this.readTrackPictures({offset:t.offset,end:e}),await this.parseChapters([t],!0)}await this.readTrackPictures(t)}await this.tokenizer.ignore(t.end-this.tokenizer.position)},ftyp:async e=>{if(e<8||e%xv.len!==0)throw new q(`Invalid ftyp payload length: ${e}`);let t=e/xv.len;if(t>5e6)throw new q(`ftyp entry count ${t} exceeds entry limit ${vv}`);let n=[];for(;e>0;){let t=await this.readToken(xv);e-=xv.len;let r=t.type.replace(/\W/g,``);r.length>0&&n.push(r)}let r=[...new Set(n)].join(`/`);this.metadata.setFormat(`container`,r)},date:async e=>{let t=await this.readToken(new U(e,`utf-8`));await this.addTag(`date`,t)}};parseSoundSampleDescription(e){let t={dataFormat:e.dataFormat,dataReferenceIndex:e.dataReferenceIndex},n=0,{description:r}=e;if(r&&r.length>=oy.len){let e=oy.get(r,n);n+=oy.len;let i=[sy,sy,cy][e.version];if(i&&r.length>=n+i.len){t.description=i.get(r,n);let a=n+i.len+(e.version===1?16:0);if(e.version===1&&a<=r.length){let e=H.get(r,n+i.len),a=H.get(r,n+i.len+8);e>1&&a>0&&(t.packet={samples:e,bytes:a})}if(t.dataFormat===`mp4a`){if(a>r.length)throw new q(`Truncated mp4a sound sample description`);let e=this.readAudioConfig(r,a);t.encoder=e?.encoder,e?.objectType===36&&(t.encoder={format:`MPEG-4/ALS`,lossy:!1}),e?.objectType===42&&(t.codecProfile=`xHE-AAC`),e?.channels&&(t.description.numAudioChannels=e.channels)}else if(t.dataFormat===`mlpa`){let{sampleRate:n}=l2(t.dataFormat,r,a);t.description.sampleRate=n??t.description.sampleRate*(e.version===2?1:65536)}else if([`alac`,`fLaC`,`ipcm`,`fpcm`].includes(t.dataFormat)){let{sampleRate:e,bitsPerSample:n}=l2(t.dataFormat,r,a);t.description.sampleRate=e??t.description.sampleRate,t.description.sampleSize=n??t.description.sampleSize}else t.description.sampleSize=(b2[t.dataFormat]??v2[t.dataFormat]??d2(t.dataFormat))?.bitsPerSample??t.description.sampleSize}}return t}readAudioConfig(e,t){for(let{name:n,payload:r}of c2(e,t))if(this.reserveAtom(),n===`esds`)return this.readEsdsAudioConfig(r)}*readDescriptors(e,t){for(;t<e.length;){this.reserveAtom();let n=e[t++],r=0;for(let n=0;;n++){if(t>=e.length||n===4)throw new q(`Truncated or invalid MPEG-4 descriptor length`);let i=e[t++];if(r=r<<7|i&127,!(i&128))break}if(r>e.length-t)throw new q(`MPEG-4 descriptor exceeds its parent`);yield{tag:n,body:e.subarray(t,t+r)},t+=r}}readVideoCodecName({dataFormat:e},t){if(e!==`mp4v`||!t)return S2[e];try{for(let{name:e,payload:n}of c2(t,E2))if(this.reserveAtom(),e===`esds`)for(let[e,t]of this.readDecoderConfigs(n)){let n=C2[e];if(n&&t>>>2==4)return n}}catch{}}readSphericalVideo(e,t){try{for(let{name:n,payload:r}of c2(t,E2))if(this.reserveAtom(),n===`st3d`&&r.length>=5&&r[0]===0){let t=T2[r[4]];t!==void 0&&(e.stereoMode=t)}else if(n===`sv3d`)for(let t of c2(r,0))this.reserveAtom(),t.name===`proj`&&this.readProjection(e,t.payload)}catch{}}readProjection(e,t){let n={yaw:0,pitch:0,roll:0};for(let{name:r,payload:i}of c2(t,0))if(this.reserveAtom(),r===`prhd`&&i.length>=16&&i[0]===0)[n.yaw,n.pitch,n.roll]=[4,8,12].map(e=>nr.get(i,e)/65536);else if(w2[r]){e.projectionType=w2[r],e.projectionPose=n;let t=r===`equi`?d0(i):void 0;t&&(e.projectionBounds=t)}}*readDecoderConfigs(e){if(e.length<4)throw new q(`Truncated esds full-box header`);for(let t of this.readDescriptors(e,4)){if(t.tag!==3)continue;if(t.body.length<3)throw new q(`Truncated ES descriptor`);let e=t.body[2],n=3+(e&128?2:0);if(e&64){if(n>=t.body.length)throw new q(`Truncated ES URL length`);n+=1+t.body[n]}if((n+=e&32?2:0)>t.body.length)throw new q(`Truncated optional ES descriptor fields`);for(let e of this.readDescriptors(t.body,n))if(e.tag===4){if(e.body.length<13)throw new q(`Truncated decoder configuration`);yield e.body}}}readEsdsAudioConfig(e){for(let t of this.readDecoderConfigs(e)){let[e,n]=t;if(n>>>2!=5)continue;let r=x2[e];if(r)return{encoder:r};if(e===64)for(let e of this.readDescriptors(t,13)){if(e.tag!==5)continue;if(e.body.length===0||e.body[0]>>>3==31&&e.body.length<2)throw new q(`Truncated AudioSpecificConfig object type`);let t=e.body[0]>>>3;return t===31?{objectType:32+((e.body[0]&7)<<3)+(e.body[1]>>>5)}:{objectType:t,channels:p2(t,e.body)}}}}async readTrackPictures(e){if(!this.options.skipCovers){if(e)await this.mediaDataTracks.readImageTracksBefore(e.end,()=>this.tokenizer.position,t=>this.readTrackPicture(t,e));else for(let e of this.mediaDataTracks.getImageTracks())await this.readTrackPicture(e)}}async readTrackPicture(e,t){let[n]=e.chunkOffsetTable,r=e.sampleSize||e.sampleSizeTable[0];if(!(!r||t&&(n<this.tokenizer.position||r>t.end-n)))try{this.validatePayloadLength(this.pictureBytesRead+r),this.pictureBytesRead+=r;let t=await this.readToken(new _r(r),n),i=bi(t);(i===`image/jpeg`||i===`image/png`)&&(e.picture={format:i,data:t})}catch(t){if(!(t instanceof q||t instanceof f))throw t;this.addWarning(`Cannot read the picture of track ${e.header.trackId}: ${t.message}`)}}isImageTrack(e){let[t]=e.soundSampleDescription;if(!t||e.handler?.handlerType!==`vide`)return!1;let n=this.readVideoCodecName(t,e.sampleDescriptions?.[0]?.description);return n===`JPEG`||n===`PNG`}async parseChapters(e,t=!1){let n=this.mediaDataTracks.getChapterTrack();if(!(!n||t&&e[0].end<=(this.nextStreamedChapterOffset??0)))try{await this.parseChapterTrack(n,e,t)}catch(e){if(this.neroChapters.length===0||!(e instanceof q))throw e;this.streamedChapterCount=void 0,this.streamedChapters.clear(),this.nextStreamedChapterOffset=void 0,this.addWarning(`Cannot read chapter track: ${e.message}`)}}async parseChapterTrack(e,t,n){let r=e.media.header?.timeScale;if(r===void 0||r<=0)throw new q(`Invalid chapter track timescale`);let i=Math.min(e.sampleCount,this.maxChapterCount);e.sampleCount>this.maxChapterCount&&this.addWarning(`Chapter count exceeds the ${this.maxChapterCount} chapter limit`);let a=[],o=0,s=1/0,c=0,l=0,u=e.timeToSampleTable[0]?.count??0,d=0,f=this.movieHeader?.timeScale??0,p=1/0,m=0,h=1/0;if(e.chapterEdits!==void 0)try{let t=t2(e.chapterEdits,f,r);d=t.start,p=t.endTick,m=t.endRemainder,h=p+ +(m>0)}catch(e){if(!(e instanceof q))throw e;this.addWarning(`Cannot map chapter edit list: ${e.message}; retaining unedited chapter timestamps`)}let g=d,_=e.sampleToChunkTable;for(let v=0;v<_.length&&c<i;++v){let{firstChunk:y,samplesPerChunk:b}=_[v],x=_[v+1]?.firstChunk??e.chunkOffsetTable.length+1;if(v===0&&y!==1||y<1||b===0||x<=y||x>e.chunkOffsetTable.length+1)throw new q(`Invalid chapter sample-to-chunk table`);for(let _=y-1;_<x-1&&c<i;++_){let v=e.chunkOffsetTable[_];for(let _=0;_<b&&c<i;++_){for(;u===0&&l<e.timeToSampleTable.length;)u=e.timeToSampleTable[++l]?.count??0;let i=e.timeToSampleTable[l];if(!i)throw new q(`Missing chapter sample timing`);let _=e.sampleSize||e.sampleSizeTable[c],y=d<h||i.duration===0&&m===0&&g===p,b=y&&i.duration>=h-d,x=d;if(y&&(++o,x=b?h:d+i.duration,!Number.isSafeInteger(x)))throw new q(`Chapter end exceeds Number.MAX_SAFE_INTEGER`);let S=n&&this.streamedChapters.has(c),C=S||n&&v>=t[0].end;if(y&&C&&!S&&(s=Math.min(s,v)),y&&!C){if(!Number.isSafeInteger(v)||!Number.isSafeInteger(_)||_<0||!t.some(e=>v>=e.offset&&_<=e.end-v)||n&&v<this.tokenizer.position)throw new q(`Chapter chunk exceeding media data bounds`);let e={title:_<2?``:await this.readToken(new _y(Math.min(_,_2)),v),timeScale:r,start:d};if(b){let t=p+m/f;t>d&&(e.end=t)}else e.end=x;n?this.streamedChapters.set(c,e):a.push(e)}v+=_,d=x,g+=i.duration,--u,++c}}}if(c<i)throw new q(`Missing chapter sample-to-chunk entries`);n&&(this.streamedChapterCount=o,this.nextStreamedChapterOffset=s),n?this.streamedChapters.size===o&&(this.quickTimeChapters=[...this.streamedChapters].sort(([e],[t])=>e-t).map(([,e])=>e)):this.quickTimeChapters=a}chapterSampleOffset(e,t,n){if(n===void 0||!Number.isFinite(n)||n<=0||e<0)return;let r=n,i=1n,a;for(let e=0;!Number.isInteger(r)&&e<64;++e)r*=2,i*=2n;if(Number.isInteger(r)&&Number.isInteger(e)&&Number.isInteger(t)){let n=BigInt(t)*i,o=BigInt(e)*BigInt(r);a=Number((2n*o+n)/(2n*n))}else a=Math.round(e/t*n);return Number.isSafeInteger(a)?a:void 0}}})),n4,r4,i4=e((()=>{r4={parserType:`mp4`,extensions:[`.mp4`,`.m4a`,`.m4b`,`.m4pa`,`.m4v`,`.m4r`,`.3gp`,`.mov`,`.movie`,`.qt`],mimeTypes:[`audio/mp4`,`audio/m4a`,`video/m4v`,`video/mp4`,`video/quicktime`],async load(){return n4??=(await Promise.resolve().then(()=>(t4(),o2))).MP4Parser}}})),a4,o4=e((()=>{pi(),a4=class e{static profiles=[`AAC Main`,`AAC LC`,`AAC SSR`,`AAC LTP`];static samplingRates=[96e3,88200,64e3,48e3,44100,32e3,24e3,22050,16e3,12e3,11025,8e3,7350,null,null,null];static channelCounts=[void 0,1,2,3,4,5,6,8];container;codec=`AAC`;codecProfile;samplingRate;numberOfChannels;frameLength;headerLength;static matches(e){return(e[1]&22)==16}constructor(t){this.headerLength=t[1]&1?7:9,this.container=`ADTS/MPEG-${ai(t,1,4)?2:4}`,this.codecProfile=e.profiles[ii(t,2,0,2)],this.samplingRate=e.samplingRates[ii(t,2,2,4)],this.numberOfChannels=e.channelCounts[ii(t,2,7,3)],this.frameLength=ii(t,3,6,2)<<11}}})),s4,c4,l4=e((()=>{pi(),N(),s4=class extends ye(`MPEG`){},c4=class e{static len=4;static versions=[2.5,null,2,1];static layers=[0,3,2,1];static sideInfoLengths=[[17,32],[9,17]];static bitrates={1:{11:32,12:32,13:32,21:32,22:8,23:8},2:{11:64,12:48,13:40,21:48,22:16,23:16},3:{11:96,12:56,13:48,21:56,22:24,23:24},4:{11:128,12:64,13:56,21:64,22:32,23:32},5:{11:160,12:80,13:64,21:80,22:40,23:40},6:{11:192,12:96,13:80,21:96,22:48,23:48},7:{11:224,12:112,13:96,21:112,22:56,23:56},8:{11:256,12:128,13:112,21:128,22:64,23:64},9:{11:288,12:160,13:128,21:144,22:80,23:80},10:{11:320,12:192,13:160,21:160,22:96,23:96},11:{11:352,12:224,13:192,21:176,22:112,23:112},12:{11:384,12:256,13:224,21:192,22:128,23:128},13:{11:416,12:320,13:256,21:224,22:144,23:144},14:{11:448,12:384,13:320,21:256,22:160,23:160}};static samplingRates={1:{0:44100,1:48e3,2:32e3},2:{0:22050,1:24e3,2:16e3},2.5:{0:11025,1:12e3,2:8e3}};static samplesInFrameTable=[[0,384,1152,1152],[0,384,1152,576]];container=`MPEG`;codec;layer;isProtectedByCRC;bitrate;samplingRate;numberOfChannels;samplesPerFrame;frameSize;sideInfoLength;constructor(t){let n=e.versions[ii(t,1,3,2)];if(n===null)throw new s4(`Cannot determine bit-rate`);this.layer=e.layers[ii(t,1,5,2)],this.isProtectedByCRC=!ai(t,1,7);let r=ii(t,2,0,4),i=ii(t,2,4,2),a=ai(t,2,6);this.numberOfChannels=ii(t,3,0,2)===3?1:2,this.codec=`MPEG ${n} Layer ${this.layer}`;let o=e.bitrates[r]?.[10*Math.floor(n)+this.layer];if(!o)throw new s4(`Cannot determine bit-rate`);this.bitrate=o*1e3;let s=e.samplingRates[n][i];if(s==null)throw new s4(`Cannot determine sampling-rate`);this.samplingRate=s,this.samplesPerFrame=e.samplesInFrameTable[n===1?0:1][this.layer];let c=this.layer===1?4:1;this.frameSize=(Math.floor(this.samplesPerFrame/8*this.bitrate/(s*c))+ +!!a)*c,this.sideInfoLength=this.layer===3?e.sideInfoLengths[n===1?0:1][this.numberOfChannels===1?0:1]:2}}})),u4,d4,f4,p4=e((()=>{fe(),u4=16384,d4=1024,f4=class{tokenizer;buffer;length=0;start=0;validatedTokenLengths=new Set;constructor(e){this.tokenizer=e,this.buffer=new Uint8Array(M(e)?u4:d4)}get fileInfo(){return this.tokenizer.fileInfo}get position(){return this.tokenizer.position}async refresh(){this.length=0,this.start=this.tokenizer.position,this.length=await this.tokenizer.peekBuffer(this.buffer,{mayBeLess:!0})}cachedOffset(e){let t=this.tokenizer.position-this.start;return Number.isSafeInteger(e)&&e>=0&&t>=0&&t+e<=this.length?t:void 0}async peekBuffer(e,t){let n=t?.length??e.length,r=this.cachedOffset(n);return r===void 0||t?.position!==void 0&&t.position!==this.tokenizer.position?this.tokenizer.peekBuffer(e,t):(e.set(this.buffer.subarray(r,r+n)),n)}async readBuffer(e,t){let n=t?.length??e.length,r=this.cachedOffset(n),i=this.tokenizer.fileInfo.size;return r===void 0||t?.position!==void 0&&t.position!==this.tokenizer.position||i!==void 0&&this.tokenizer.position+n>i?this.tokenizer.readBuffer(e,t):(e.set(this.buffer.subarray(r,r+n)),await this.consume(n),n)}async peekToken(e,t,n){let r=this.tokenOffset(e.len);if(r===void 0||t!=null&&t!==this.tokenizer.position){let n=await this.tokenizer.peekToken(e,t);return this.validatedTokenLengths.add(e.len),n}return e.get(this.buffer.slice(r,r+e.len),0)}async readToken(e,t){let n=this.tokenOffset(e.len);if(n===void 0||t!==void 0&&t!==this.tokenizer.position){let n=await this.tokenizer.readToken(e,t);return this.validatedTokenLengths.add(e.len),n}return await this.consume(e.len),e.get(this.buffer.slice(n,n+e.len),0)}peekNumber(e){return this.tokenizer.peekNumber(e)}readNumber(e){return this.tokenizer.readNumber(e)}tokenOffset(e){if(!this.validatedTokenLengths.has(e))return;let t=this.tokenizer.fileInfo.size;return t!==void 0&&this.tokenizer.position+e>t?void 0:this.cachedOffset(e)}ignore(e){return this.tokenizer.ignore(e)}setPosition(e){let t=this.tokenizer;if(!M(t))throw Error(`Tokenizer does not support random access`);t.setPosition(e)}supportsRandomAccess(){return this.tokenizer.supportsRandomAccess()}close(){return this.tokenizer.close()}abort(){return this.tokenizer.abort()}async consume(e){if(await this.tokenizer.ignore(e)!==e)throw new f}}})),m4,h4=e((()=>{p4(),m4=class extends f4{ahead(e){let t=this.cachedOffset(e);return this.buffer.subarray(t===void 0?this.length:t+e,this.length)}syncBuffer(){let e=this.cachedOffset(164);if(e!==void 0&&this.buffer[e]===255&&(this.buffer[e+1]&224)==224)return this.buffer.subarray(e,this.length)}}})),g4,_4=e((()=>{pi(),g4={len:2,get:(e,t)=>{let n=ii(e,t,0,3),r=ii(e,t,6,1),i=ii(e,t,7,9)/10;if(n>0)return{type:ii(e,t,0,3),origin:ii(e,t,3,3),adjustment:r?-i:i}}}})),v4,y4=e((()=>{W(),pi(),_4(),v4={len:27,get:(e,t)=>{let n=H.get(e,t+2);return{revision:ii(e,t,0,4),vbr_method:ii(e,t,4,4),lowpass_filter:100*z.get(e,t+1),track_peak:n===0?null:n/2**23,track_gain:g4.get(e,6),album_gain:g4.get(e,8),music_length:H.get(e,t+20),music_crc:z.get(e,t+24),header_crc:xn.get(e,t+24)}}}}));async function b4(e){let t=await e.readToken(C4),n={numFrames:null,streamSize:null,vbrScale:null};if(t.frames&&(n.numFrames=await e.readToken(H)),t.bytes&&(n.streamSize=await e.readToken(H)),t.toc&&(n.toc=new Uint8Array(100),await e.readBuffer(n.toc)),t.vbrScale&&(n.vbrScale=await e.readToken(H)),await e.peekToken(new U(4,`ascii`))===`LAME`){await e.ignore(4),n.lame={version:await e.readToken(new U(5,`ascii`))};let t=n.lame.version.match(/\d+.\d+/g);if(t!==null){let r=t[0].split(`.`).map(e=>Number.parseInt(e,10));r[0]>=3&&r[1]>=90&&(n.lame.extended=await e.readToken(v4))}}return n}var x4,S4,C4,w4=e((()=>{W(),pi(),y4(),x4=new U(4,`ascii`),S4=new U(6,`ascii`),C4={len:4,get:(e,t)=>({frames:ai(e,t,31),bytes:ai(e,t,30),toc:ai(e,t,29),vbrScale:ai(e,t,28)})}})),T4=n({MpegContentError:()=>s4,MpegParser:()=>i3});function E4(e){return`V${Math.floor((100-e)/10)}`}var e3,t3,n3,r3,i3,a3=e((()=>{fe(),pa(),pi(),__(),ra(),o4(),l4(),h4(),w4(),e3=65536,t3=16,n3=16384,r3=3,i3=class extends g_{frameCount=0;frameEnd=0;priorFrameHeader;syncFrameCount=-1;totalDataLength=0;audioFrameHeader;firstBitrate;constantBitrate=!0;leadingBitrate;constantLeadingBitrate=!0;priorConstantBitrate=!0;frameBytes=0;durationOfFrames=!1;offset=0;frameSize=0;audioEnd;calculateEofDuration=!1;adts=!1;countAdts=!1;adtsProfile;countBuffer;sampleBuffer;sampledSize;countRetry=0;estimateVbr=!1;samplesPerFrame=null;frameHeaderBuffer=new Uint8Array(c4.len);frameHeaderTail=this.frameHeaderBuffer.subarray(1);adtsHeaderBuffer=new Uint8Array(3);sideInfoBuffer=new Uint8Array(32);mpegOffset=null;frameReader=new m4(this.tokenizer);async parseAudioData(){if(this.metadata.setFormat(`lossless`,!1),this.metadata.setAudioOnly(),this.options.duration&&M(this.tokenizer)){let e=this.options.hasID3v1??await ta(this.tokenizer);this.audioEnd=this.tokenizer.fileInfo.size-(e?128:0),this.estimateVbr=!!(this.options.estimateDuration||this.options.estimateVbrDuration)}try{let e=!1;for(;!e;)await this.sync(),!(e=await this.parseFrameHeader())&&this.calculateEofDuration&&this.frameCount>=4&&(this.vbrEstimateDue()?e=await this.estimateVbrDuration():this.countRetry>0?--this.countRetry:await this.countFrames()||(this.countRetry=4))}catch(e){if(e instanceof f){this.frameCount>0&&this.frameCount<4&&!await this.endsInFile(this.frameEnd)&&(--this.frameCount,this.frameBytes-=this.audioFrameHeader?.frameSize??0,this.constantBitrate=this.priorConstantBitrate,this.audioFrameHeader=this.priorFrameHeader,this.priorFrameHeader&&this.applyMpegFormat(this.priorFrameHeader));let e=this.audioFrameHeader;if(this.frameCount>0&&this.frameCount<4&&e!==void 0&&!this.metadata.format.duration&&(this.samplesPerFrame=e.samplesPerFrame,this.calculateEofDuration=!0),this.calculateEofDuration&&(this.adts||this.constantBitrate||this.metadata.format.codecProfile?.startsWith(`V`)||this.metadata.setFormat(`codecProfile`,`VBR`),this.samplesPerFrame!==null)){let e=this.frameCount*this.samplesPerFrame;if(this.metadata.setFormat(`numberOfSamples`,e),this.metadata.format.sampleRate){let t=e/this.metadata.format.sampleRate;this.metadata.setFormat(`duration`,t),this.durationOfFrames=!0}}}else throw e}this.metadata.format.codec===void 0&&(this.metadata.setFormat(`hasAudio`,!1),this.metadata.addWarning(`No MPEG audio frame found`))}finalize(){let e=this.metadata.format;this.adtsProfile!==void 0&&e.codecProfile===this.adtsProfile&&e.codec?.startsWith(`MPEG `)&&this.audioFrameHeader&&this.metadata.setFormat(`codecProfile`,void 0);let t=!!this.metadata.native.ID3v1;if(this.durationOfFrames&&e.duration&&!this.adts&&!this.constantBitrate)this.metadata.setFormat(`bitrate`,this.frameBytes*8/e.duration);else if(this.mpegOffset!==null&&this.tokenizer.fileInfo.size){let n=this.tokenizer.fileInfo.size-(t?128:0),r=this.leaveOutApeTag(this.mpegOffset,n),i=this.sampledSize??r-this.mpegOffset;if(e.duration&&e.codecProfile&&e.codecProfile[0]===`V`&&this.metadata.setFormat(`bitrate`,i*8/e.duration),e.codecProfile===`CBR`&&!this.calculateEofDuration&&this.samplesPerFrame!==null&&e.bitrate&&e.sampleRate){let t=Math.round(i*8*e.sampleRate/(e.bitrate*this.samplesPerFrame))*this.samplesPerFrame;if(this.metadata.setFormat(`numberOfSamples`,t),!e.duration){let n=t/e.sampleRate;this.metadata.setFormat(`duration`,n)}}}}async countFrames(){this.countBuffer??=new Uint8Array(M(this.tokenizer)?e3:this.frameReader.buffer.length);let e=this.countBuffer,t=!1;for(;;){let n=await this.tokenizer.peekBuffer(e,{mayBeLess:!0}),r=n;if(n<e.length?this.findTrailer(e,n):r-=128,this.audioEnd!==void 0&&(r=Math.min(r,this.audioEnd-this.tokenizer.position)),this.countAdts){let n=await this.countAdtsFrames(e,r);if(t||=n,!n)return t;continue}let i=this.walkFrames(e,r);if(!i.header)return t;let a=await this.tokenizer.ignore(i.offset),o=a!==i.offset;if(o&&(i=this.walkFrames(e,a)),i.header&&(t=!0,this.frameCount+=i.frames,this.frameBytes+=i.offset,this.constantBitrate=i.constantBitrate,this.frameSize=i.header.frameSize,this.audioFrameHeader=i.header,this.applyMpegFormat(i.header),!this.constantBitrate&&this.metadata.format.codecProfile===`CBR`&&this.metadata.setFormat(`codecProfile`,`VBR`)),o)throw new f;if(this.vbrEstimateDue())return t}}vbrEstimateDue(){return this.estimateVbr&&!this.constantBitrate&&!this.countAdts}async estimateVbrDuration(){this.estimateVbr=!1;let e=this.audioFrameHeader,t=this.sampleEnd();if(!e||this.mpegOffset===null||t===void 0)return!1;let n=t-this.mpegOffset;if(n<=t3*n3)return!1;let r=0;for(let t=0;t<t3;++t){let n=await this.sampleFrames((t+.5)/t3,e);if(!n)return!1;r+=n.frames/n.offset/t3}this.sampledSize=n;let i=Math.round(n*r)*e.samplesPerFrame;return this.metadata.format.codecProfile?.startsWith(`V`)||this.metadata.setFormat(`codecProfile`,`VBR`),this.metadata.setFormat(`numberOfSamples`,i),this.metadata.setFormat(`duration`,i/e.samplingRate),!0}sampleEnd(){let e=this.audioEnd??this.tokenizer.fileInfo.size;if(this.mpegOffset!==null&&e!==void 0)return this.leaveOutApeTag(this.mpegOffset,e)}leaveOutApeTag(e,t){let n=this.options.apeHeader;if(!n)return t;let r=n.offset-(n.footer.flags.containsHeader?da.len:0);return r>e?Math.min(t,r):t}async sampleFrames(e,t){let n=this.sampleEnd();if(this.mpegOffset===null||n===void 0||!M(this.tokenizer))return;this.sampleBuffer??=new Uint8Array(n3);let r=this.mpegOffset+Math.floor((n-this.mpegOffset)*e),i=await this.tokenizer.peekBuffer(this.sampleBuffer,{position:r,mayBeLess:!0});return this.findFrames(this.sampleBuffer.subarray(0,i),t)}findFrames(e,t){for(let n=e.indexOf(255);n!==-1;n=e.indexOf(255,n+1)){let r=this.walkFrames(e.subarray(n),e.length-n);if(r.frames>=r3&&r.header?.samplingRate===t.samplingRate&&r.header.samplesPerFrame===t.samplesPerFrame)return r}}walkFrames(e,t,n=!1){let r=0,i=0,a=this.constantBitrate,o;for(;r+c4.len<=t&&e[r]===255&&(e[r+1]&224)==224;){let s;try{s=new c4(e.subarray(r,r+c4.len))}catch{break}if(r+s.frameSize>t){a&&=!n||s.bitrate===this.firstBitrate;break}o=s,r+=s.frameSize,++i,a&&=s.bitrate===this.firstBitrate}return{offset:r,frames:i,constantBitrate:a,header:o}}async countAdtsFrames(e,t){let n=this.walkAdtsFrames(e,t);if(n.frames===0)return!1;let r=await this.tokenizer.ignore(n.offset),i=r!==n.offset;i&&(n=this.walkAdtsFrames(e,r)),this.frameCount+=n.frames,this.totalDataLength+=n.offset;let a=this.metadata.format.sampleRate;if(n.frames>0&&a!==void 0&&this.samplesPerFrame!==null){let e=this.totalDataLength/this.frameCount;this.metadata.setFormat(`bitrate`,8*e*(a/this.samplesPerFrame)+.5)}if(i)throw new f;return n.frames>0}walkAdtsFrames(e,t){let n=this.metadata.format.sampleRate,r=0,i=0;for(;r+7<=t&&e[r]===255&&(e[r+1]&224)==224&&a4.matches(e.subarray(r,r+4));){let a=new a4(e.subarray(r,r+4));if((a.samplingRate??void 0)!==n)break;let o=a.frameLength+ii(e,r+4,0,11);if(o<=a.headerLength||r+o>t)break;r+=o,++i}return{offset:r,frames:i}}findTrailer(e,t){let n=this.tokenizer.position+t;t>=128&&(this.tokenizer.fileInfo.size===void 0||this.tokenizer.fileInfo.size===n)&&na(e,t-128)&&(this.audioEnd=n-128)}async sync(){let e=!1;for(;;){let t=0,n=this.frameReader.syncBuffer();n||await this.frameReader.refresh();let r=n??this.frameReader.buffer.subarray(0,this.frameReader.length),i=r.length,a=!n&&i<this.frameReader.buffer.length;a&&this.findTrailer(r,i);let o=this.audioEnd!==void 0&&this.tokenizer.position>=this.audioEnd,s=this.frameCount<4||this.calculateEofDuration&&this.audioFrameHeader!==void 0,c=na(r,0);if(i<2||o||i<=163&&this.audioFrameHeader!==void 0&&(!s||c))throw new f;for(;;){if(e&&t===i){await this.tokenizer.ignore(t-1),e=!1;break}if(e&&(r[t]&224)==224){if(this.frameHeaderBuffer[0]=255,this.frameHeaderBuffer[1]=r[t],i<=163&&!a4.matches(this.frameHeaderBuffer)&&(!s||c))throw new f;await this.tokenizer.ignore(t),this.syncFrameCount===this.frameCount&&(this.frameCount=0,this.frameSize=0,this.frameBytes=0,this.firstBitrate=void 0,this.constantBitrate=!0),this.syncFrameCount=this.frameCount;return}if(e=!1,(t=r.indexOf(255,t))===-1){if(a)throw new f;await this.tokenizer.ignore(i);break}++t,e=!0}}}async parseFrameHeader(){this.frameCount===0&&(this.mpegOffset=this.tokenizer.position-1),await this.frameReader.peekBuffer(this.frameHeaderTail);let e;try{e=a4.matches(this.frameHeaderBuffer)?new a4(this.frameHeaderBuffer):new c4(this.frameHeaderBuffer)}catch(e){if(await this.tokenizer.ignore(1),e instanceof Error)return this.metadata.addWarning(`Parse error: ${e.message}`),!1;throw e}if(e instanceof c4&&this.options.duration&&this.audioEnd!==void 0&&this.tokenizer.position-1+e.frameSize>this.audioEnd)throw new f;if(await this.tokenizer.ignore(3),e instanceof a4)return this.metadata.setFormat(`container`,e.container),this.metadata.setFormat(`codec`,e.codec),this.metadata.setFormat(`lossless`,!1),this.parseAdts(e);this.metadata.setFormat(`container`,e.container),this.metadata.setFormat(`codec`,e.codec),this.metadata.setFormat(`lossless`,!1),this.countAdts=!1,this.frameCount++,this.frameBytes+=e.frameSize,this.priorConstantBitrate=this.constantBitrate;let t=this.audioFrameHeader;this.priorFrameHeader=t;try{return await this.parseMpegFrame(e)}catch(n){throw n instanceof f&&(--this.frameCount,this.frameBytes-=e.frameSize,this.constantBitrate=this.priorConstantBitrate,this.audioFrameHeader=t,t&&this.metadata.setFormat(`codec`,t.codec)),n}}async parseMpegFrame(e){if(this.frameSize=e.frameSize,this.audioFrameHeader=e,this.frameCount===1)return this.offset=c4.len,await this.readVbriHeader(e),await this.skipSideInformation(),this.applyMpegFormat(e),!1;if(this.frameCount===4){if(this.samplesPerFrame=e.samplesPerFrame,this.metadata.format.duration)return this.applyMpegFormat(e),!0;if(this.options.duration||this.applyMpegFormat(e),this.options.duration?this.constantBitrate:this.constantLeadingBitrate){this.samplesPerFrame=e.samplesPerFrame;let t=this.frameReader.ahead(e.frameSize-c4.len),n=this.frameReader.length===this.frameReader.buffer.length,r=this.options.duration&&(this.options.estimateDuration||this.options.estimateCbrDuration)&&this.tokenizer.fileInfo.size!==void 0,i=!this.options.duration||r,a=!i||e.bitrate===this.firstBitrate&&this.walkFrames(t,t.length,n).constantBitrate;if(a&&i){let t=await this.sampleFrames(.5,e);t?(a=t.constantBitrate,this.constantBitrate=a):(this.options.estimateDuration||this.options.estimateVbrDuration)&&(r=!1,this.estimateVbr=!1)}if(this.metadata.setFormat(`codecProfile`,a?`CBR`:`VBR`),r&&a)return this.calculateEofDuration=!1,this.applyMpegFormat(e),!0}if(!this.options.duration)return!0}return this.options.duration&&this.frameCount===4&&(this.samplesPerFrame=e.samplesPerFrame,this.calculateEofDuration=!0),this.offset=c4.len,e.isProtectedByCRC&&(await this.tokenizer.ignore(2),this.offset+=2),await this.skipSideInformation(),this.applyMpegFormat(e),this.calculateEofDuration&&!this.constantBitrate&&this.metadata.format.codecProfile===`CBR`&&this.metadata.setFormat(`codecProfile`,`VBR`),!1}async readVbriHeader(e){if(e.layer!==3||e.frameSize<62)return;let t=new Uint8Array(58);if(await this.frameReader.peekBuffer(t,{mayBeLess:!0})<t.length)return;let n=new DataView(t.buffer);if(n.getUint32(32)!==0x56425249||n.getUint16(36)!==1)return;let r=n.getUint32(42),i=n.getUint32(46);if(r<e.frameSize||i===0)return;let a=i*e.samplesPerFrame;this.metadata.setFormat(`numberOfSamples`,a),this.metadata.setFormat(`duration`,a/e.samplingRate),this.metadata.setFormat(`codecProfile`,`VBR`)}applyMpegFormat(e){this.metadata.setFormat(`container`,e.container),this.metadata.setFormat(`codec`,e.codec),this.metadata.setFormat(`lossless`,!1),this.metadata.setFormat(`sampleRate`,e.samplingRate),this.metadata.setFormat(`numberOfChannels`,e.numberOfChannels),this.metadata.setFormat(`bitrate`,e.bitrate),this.firstBitrate??=e.bitrate,this.constantBitrate&&=e.bitrate===this.firstBitrate,this.leadingBitrate??=e.bitrate,this.constantLeadingBitrate&&=e.bitrate===this.leadingBitrate}async parseAdts(e){await this.frameReader.readBuffer(this.adtsHeaderBuffer);let t=e.frameLength+ii(this.adtsHeaderBuffer,0,0,11);if(t<=e.headerLength)throw new s4(`Invalid ADTS frame length: ${t}`);let n=t-7;if(M(this.tokenizer)){if(await this.tokenizer.readBuffer(this.adtsHeaderBuffer,{position:this.tokenizer.position+n-1,length:1})!==1)throw new f}else if(await this.tokenizer.ignore(n)!==n)throw new f;if(this.metadata.setFormat(`sampleRate`,e.samplingRate??void 0),this.adts=!0,this.countAdts=!0,this.frameCount++,this.totalDataLength+=t,this.samplesPerFrame=1024,this.calculateEofDuration=this.options.duration??!1,e.samplingRate!==null){let t=e.samplingRate/this.samplesPerFrame,n=8*(this.totalDataLength/this.frameCount)*t+.5;this.metadata.setFormat(`bitrate`,n)}return this.frameCount===1&&(this.adtsProfile=e.codecProfile,this.metadata.setFormat(`codecProfile`,e.codecProfile),e.numberOfChannels&&this.metadata.setFormat(`numberOfChannels`,e.numberOfChannels)),this.frameCount===3&&!this.options.duration}async skipSideInformation(){if(this.audioFrameHeader){let e=this.audioFrameHeader.sideInfoLength;await this.frameReader.readBuffer(this.sideInfoBuffer,{length:e}),this.offset+=e,await this.readXtraInfoHeader()}}async readXtraInfoHeader(){let e=await this.frameReader.readToken(x4);switch(this.offset+=x4.len,e){case`Info`:return this.metadata.setFormat(`codecProfile`,`CBR`),this.readXingInfoHeader();case`Xing`:{let e=await this.readXingInfoHeader();if(e.vbrScale!==null){let t=E4(e.vbrScale);this.metadata.setFormat(`codecProfile`,t)}return null}case`LAME`:{let e=await this.frameReader.readToken(S4);if(this.frameSize>=this.offset+S4.len)return this.offset+=S4.len,this.metadata.setFormat(`tool`,`LAME ${e}`),await this.skipFrameData(this.frameSize-this.offset),null;this.metadata.addWarning(`Corrupt LAME header`)}}let t=this.frameSize-this.offset;return t<0?this.metadata.addWarning(`Frame ${this.frameCount}corrupt: negative frameDataLeft`):await this.skipFrameData(t),null}async readXingInfoHeader(){let e=this.tokenizer.position,t=await b4(this.frameReader);if(this.offset+=this.tokenizer.position-e,t.lame&&(this.metadata.setFormat(`tool`,`LAME ${ri(t.lame.version)}`),t.lame.extended&&(this.metadata.setFormat(`trackPeakLevel`,t.lame.extended.track_peak??void 0),t.lame.extended.track_gain&&this.metadata.setFormat(`trackGain`,t.lame.extended.track_gain.adjustment),t.lame.extended.album_gain&&this.metadata.setFormat(`albumGain`,t.lame.extended.album_gain.adjustment),this.metadata.setFormat(`duration`,t.lame.extended.music_length/1e3))),t.streamSize&&this.audioFrameHeader&&t.numFrames!==null){let e=t.numFrames*this.audioFrameHeader.samplesPerFrame/this.audioFrameHeader.samplingRate;this.metadata.setFormat(`duration`,e)}let n=this.frameSize-this.offset;return n<0?this.metadata.addWarning(`Frame ${this.frameCount} corrupt: negative frameDataLeft`):await this.skipFrameData(n),t}async skipFrameData(e){if(e<0)throw new s4(`frame-data-left cannot be negative`);if(e>0&&this.calculateEofDuration&&M(this.tokenizer)){if(await this.tokenizer.readBuffer(this.sideInfoBuffer,{position:this.tokenizer.position+e-1,length:1})!==1)throw new f}else if(await this.tokenizer.ignore(e)!==e)throw new f;this.frameEnd=this.tokenizer.position}async endsInFile(e){return e===0||!M(this.tokenizer)||await this.tokenizer.readBuffer(this.sideInfoBuffer,{position:e-1,length:1,mayBeLess:!0})===1}}})),o3,s3,c3=e((()=>{s3={parserType:`mpeg`,extensions:[`.mp1`,`.mp2`,`.mp3`,`.m2a`,`.aac`,`.aacp`],mimeTypes:[`audio/mpeg`,`audio/mp3`,`audio/aac`,`audio/aacs`,`audio/aacp`],async load(){return o3??=(await Promise.resolve().then(()=>(a3(),T4))).MpegParser}}})),l3,u3=e((()=>{N(),l3=class extends ye(`Musepack`){}})),d3,f3=e((()=>{W(),d3=class{pos=0;dword=null;tokenizer;constructor(e){this.tokenizer=e}async read(e){for(;this.dword===null;)this.dword=await this.tokenizer.readToken(V);let t=this.dword;return this.pos+=e,this.pos<32?(t>>>=32-this.pos)&(1<<e)-1:(this.pos-=32,this.pos===0?this.dword=null:(this.dword=await this.tokenizer.readToken(V),this.pos&&(t<<=this.pos,t|=this.dword>>>32-this.pos)),t&(1<<e)-1)}async ignore(e){if(this.pos>0){let t=32-this.pos;this.dword=null,e-=t,this.pos=0}let t=e%32,n=(e-t)/32;return await this.tokenizer.ignore(n*4),this.read(t)}}})),p3,m3=e((()=>{cn(),W(),pi(),p3={len:24,get:(e,t)=>{let n={signature:dt(e.subarray(t,t+3),`latin1`),streamMinorVersion:ii(e,t+3,0,4),streamMajorVersion:ii(e,t+3,4,4),frameCount:V.get(e,t+4),maxLevel:B.get(e,t+8),profile:ii(e,t+10,0,4),link:ii(e,t+10,4,2),sampleFrequency:[44100,48e3,37800,32e3][ii(e,t+10,6,2)],intensityStereo:ai(e,t+11,0),midSideStereo:ai(e,t+11,1),maxBand:ii(e,t+11,2,6),titlePeak:B.get(e,t+12),titleGain:B.get(e,t+14),albumPeak:B.get(e,t+16),albumGain:B.get(e,t+18),lastFrameLength:V.get(e,t+20)>>>20&2047,trueGapless:ai(e,t+23,0)};return n.lastFrameLength=n.trueGapless?V.get(e,20)>>>20&2047:0,n}}})),h3,g3=e((()=>{xa(),br(),u3(),f3(),m3(),h3=class extends yr{bitreader=null;audioLength=0;duration=null;async parse(){let e=await this.tokenizer.readToken(p3);if(e.signature!==`MP+`)throw new l3(`Unexpected magic number`);this.metadata.setFormat(`container`,`Musepack, SV7`),this.metadata.setFormat(`sampleRate`,e.sampleFrequency);let t=1152*(e.frameCount-1)+e.lastFrameLength;this.metadata.setFormat(`numberOfSamples`,t),this.duration=t/e.sampleFrequency,this.metadata.setFormat(`duration`,this.duration),this.bitreader=new d3(this.tokenizer),this.metadata.setFormat(`numberOfChannels`,2);let n=await this.bitreader.read(8);return this.metadata.setFormat(`codec`,(n/100).toFixed(2)),await this.skipAudioData(e.frameCount),ga(this.metadata,this.tokenizer,this.options)}async skipAudioData(e){for(;e-->0;){let e=await this.bitreader.read(20);this.audioLength+=20+e,await this.bitreader.ignore(e)}let t=await this.bitreader.read(11);this.audioLength+=t,this.duration!==null&&this.metadata.setFormat(`bitrate`,this.audioLength/this.duration)}}})),_3,v3,y3,b3,x3=e((()=>{W(),pi(),u3(),_3=new U(2,`latin1`),v3={len:5,get:(e,t)=>({crc:V.get(e,t),streamVersion:z.get(e,t+4)})},y3={len:2,get:(e,t)=>({sampleFrequency:[44100,48e3,37800,32e3][ii(e,t,0,3)],maxUsedBands:ii(e,t,3,5),channelCount:ii(e,t+1,0,4)+1,msUsed:ai(e,t+1,4),audioBlockFrames:ii(e,t+1,5,3)})},b3=class{_tokenizer;get tokenizer(){return this._tokenizer}set tokenizer(e){this._tokenizer=e}constructor(e){this._tokenizer=e}async readPacketHeader(){let e=await this.tokenizer.readToken(_3),t=await this.readVariableSizeField(),n=_3.len+t.len;if(t.value<n)throw new l3(`Invalid packet size: ${t.value}`);return{key:e,payloadLength:t.value-n}}async readStreamHeader(e){let t={},n=await this.tokenizer.readToken(v3);e-=v3.len,Object.assign(t,n);let r=await this.readVariableSizeField();e-=r.len,t.sampleCount=r.value;let i=await this.readVariableSizeField();e-=i.len,t.beginningOfSilence=i.value;let a=await this.tokenizer.readToken(y3);return e-=y3.len,Object.assign(t,a),await this.tokenizer.ignore(e),t}async readVariableSizeField(){let e=0;for(let t=1;t<=9;++t){let n=await this.tokenizer.readNumber(z),r=n&127;if(e>(2**53-1-r)/128)throw new l3(`Variable-size integer exceeds JavaScript safe integer range`);if(e=e*128+r,!(n&128))return{len:t,value:e}}throw new l3(`Variable-size integer exceeds 9 bytes`)}}})),S3,C3=e((()=>{xa(),br(),gi(),u3(),x3(),S3=class extends yr{audioLength=0;async parse(){if(await this.tokenizer.readToken(hi)!==`MPCK`)throw new l3(`Invalid Magic number`);return this.metadata.setFormat(`container`,`Musepack, SV8`),this.parsePacket()}async parsePacket(){let e=new b3(this.tokenizer);do{let t=await e.readPacketHeader();switch(t.key){case`SH`:{let n=await e.readStreamHeader(t.payloadLength);this.metadata.setFormat(`numberOfSamples`,n.sampleCount),this.metadata.setFormat(`sampleRate`,n.sampleFrequency),this.metadata.setFormat(`duration`,n.sampleCount/n.sampleFrequency),this.metadata.setFormat(`numberOfChannels`,n.channelCount);break}case`AP`:this.audioLength+=t.payloadLength,await this.tokenizer.ignore(t.payloadLength);break;case`RG`:case`EI`:case`SO`:case`ST`:case`CT`:await this.tokenizer.ignore(t.payloadLength);break;case`SE`:return this.metadata.format.duration&&this.metadata.setFormat(`bitrate`,this.audioLength*8/this.metadata.format.duration),ga(this.metadata,this.tokenizer,this.options);default:throw new l3(`Unexpected header: ${t.key}`)}}while(1)}}})),w3=n({MusepackParser:()=>T3}),T3,E3=e((()=>{W(),__(),u3(),g3(),C3(),T3=class extends g_{async parseAudioData(){let e=await this.tokenizer.peekToken(new U(3,`latin1`)),t;switch(e){case`MP+`:t=new h3(this.metadata,this.tokenizer,this.options);break;case`MPC`:t=new S3(this.metadata,this.tokenizer,this.options);break;default:throw new l3(`Invalid signature prefix`)}return this.metadata.setAudioOnly(),t.parse()}}})),e6,t6,n6=e((()=>{t6={parserType:`musepack`,extensions:[`.mpc`],mimeTypes:[`audio/musepack`],async load(){return e6??=(await Promise.resolve().then(()=>(E3(),w3))).MusepackParser}}})),r6,i6=e((()=>{i_(),r6=class extends r_{parent;constructor(e){super(),this.parent=e,this.native=e.native,this.quality=e.quality}setFormat(e,t){super.setFormat(e,t),(e!==`hasAudio`&&e!==`hasVideo`||t===!0)&&this.parent.setFormat(e,t)}registerTagType(e){this.parent.registerTagType(e)}addTag(e,t,n){return this.parent.addTag(e,t,n)}addNativeTag(e,t,n){this.parent.addNativeTag(e,t,n)}addWarning(e){this.parent.addWarning(e)}}})),a6,o6,s6=e((()=>{W(),pi(),a6={len:27,get:(e,t)=>{let n=ir.get(e,t+6);return{capturePattern:new U(4,`latin1`).get(e,t),version:z.get(e,t+4),headerType:{continued:Cr(e,t+5,0),firstPage:Cr(e,t+5,1),lastPage:Cr(e,t+5,2)},absoluteGranulePosition:n===18446744073709551615n?-1:Number(n),streamSerialNumber:V.get(e,t+14),pageSequenceNo:V.get(e,t+18),pageChecksum:V.get(e,t+22),page_segments:z.get(e,t+26)}}},o6=class{len;constructor(e){this.len=e.page_segments}get(e,t){let n=Uint8Array.from(e.subarray(t,t+this.len));return{totalPageSize:n.reduce((e,t)=>e+t,0),lacingValues:n}}}})),c6,l6,u6=e((()=>{at(),N(),o1(),y1(),x1(),c6=class extends ye(`Vorbis`){},l6=class{pageSegments=[];bufferedPageLength=0;metadata;options;lastPageHeader;parsePacketsOnPageEnd=!1;maxBufferedSegments;durationOnLastPage=!0;isMetadataComplete=!1;constructor(e,t){this.metadata=e,this.options=t,this.maxBufferedSegments=xe(t)}async parsePage(e,t,n){if(this.lastPageHeader=e,e.headerType.firstPage)this.parseFirstPage(e,t);else{let r=this.parsePacketsOnPageEnd&&n!==void 0;if(e.headerType.continued&&this.pageSegments.length===0)throw new c6(`Cannot continue on previous page`);if(e.headerType.continued||await this.flush(),!e.headerType.lastPage||e.headerType.continued||r){if(Ee(this.bufferedPageLength+t.length,this.options),e.headerType.continued&&this.pageSegments.length>=this.maxBufferedSegments)throw new c6(`Buffered Ogg page count exceeds entry limit`);this.pageSegments.push(t),this.bufferedPageLength+=t.length}(e.headerType.lastPage||r&&n.length>0&&n[n.length-1]<255)&&await this.flush()}}mergeUint8Arrays(e){if(e.length===1)return e[0];let t=e.reduce((e,t)=>e+t.length,0);Ee(t,this.options);let n=new Uint8Array(t),r=0;for(let t of e)n.set(t,r),r+=t.length;return n}async flush(){this.pageSegments.length!==0&&(await this.parseFullPage(this.mergeUint8Arrays(this.pageSegments)),this.pageSegments=[],this.bufferedPageLength=0)}async parseUserComment(e,t){let n=new v1(e,t).parseUserComment();return await this.addTag(n.key,n.value),n.len}addTag(e,t){return b1(this.metadata,this.options,e,t)}calculateDuration(e,t=this.lastPageHeader){t&&(e||t.headerType.lastPage)&&this.metadata.format.sampleRate&&t.absoluteGranulePosition>=0&&(this.metadata.setFormat(`numberOfSamples`,t.absoluteGranulePosition),this.metadata.setFormat(`duration`,t.absoluteGranulePosition/this.metadata.format.sampleRate))}parseFirstPage(e,t){if(this.metadata.setFormat(`codec`,`Vorbis I`),this.metadata.setFormat(`lossless`,!1),this.metadata.setFormat(`hasAudio`,!0),t.length<i1.len)throw new c6(`Truncated Vorbis packet header`);let n=i1.get(t,0);if(n.vorbis!==`vorbis`)throw new c6(`Metadata does not look like Vorbis`);if(n.packetType===1){if(t.length<i1.len+a1.len)throw new c6(`Truncated Vorbis identification header`);let e=a1.get(t,i1.len);this.metadata.setFormat(`sampleRate`,e.sampleRate),this.metadata.setFormat(`bitrate`,e.bitrateNominal),this.metadata.setFormat(`numberOfChannels`,e.channelMode)}else throw new c6(`First Ogg page should be type 1: the identification header`)}async parseFullPage(e){if(!(e.length>0&&!(e[0]&1))){if(e.length<i1.len)throw new c6(`Truncated Vorbis packet header`);if(i1.get(e,0).packetType===3)return this.parseUserCommentList(e,i1.len)}}async parseUserCommentList(e,t){let{comments:n}=new v1(e,t).parseCommentList(e=>new c6(e),xe(this.options));for(let e of n)await this.addTag(e.key,e.value);this.isMetadataComplete=!0}}})),d6,f6,p6=e((()=>{W(),N(),d6=class extends ye(`Opus`){},f6=class{len;constructor(e){if(e<19)throw new d6(`ID-header-page 0 should be at least 19 bytes long`);this.len=e}get(e,t){return{magicSignature:new U(8,`ascii`).get(e,t+0),version:z.get(e,t+8),channelCount:z.get(e,t+9),preSkip:B.get(e,t+10),inputSampleRate:V.get(e,t+12),outputGain:B.get(e,t+16),channelMapping:z.get(e,t+18)}}}})),m6,h6=e((()=>{W(),u6(),p6(),m6=class extends l6{idHeader=null;audioOffset=-1;tokenizer;constructor(e,t,n){super(e,t),this.tokenizer=n,this.durationOnLastPage=!0,this.parsePacketsOnPageEnd=!0}parseFirstPage(e,t){if(this.metadata.setFormat(`codec`,`Opus`),this.metadata.setFormat(`lossless`,!1),this.idHeader=new f6(t.length).get(t,0),this.idHeader.magicSignature!==`OpusHead`)throw new d6(`Illegal ogg/Opus magic-signature`);this.metadata.setFormat(`sampleRate`,this.idHeader.inputSampleRate),this.metadata.setFormat(`numberOfChannels`,this.idHeader.channelCount),this.metadata.setAudioOnly()}async parseFullPage(e){new U(8,`ascii`).get(e,0)===`OpusTags`&&(await this.parseUserCommentList(e,8),this.audioOffset=this.tokenizer.position)}calculateDuration(e,t=this.lastPageHeader){if(t&&(e||t.headerType.lastPage)&&t.absoluteGranulePosition>=0){let e=Math.max(0,t.absoluteGranulePosition-this.idHeader.preSkip);if(this.metadata.setFormat(`numberOfSamples`,e),this.metadata.setFormat(`duration`,e/48e3),this.audioOffset!==-1&&this.tokenizer.fileInfo.size&&this.metadata.format.duration){let e=this.tokenizer.fileInfo.size-this.audioOffset;this.metadata.setFormat(`bitrate`,8*e/this.metadata.format.duration)}}}}})),g6,_6=e((()=>{W(),pi(),g6={len:80,get:(e,t)=>({speex:new U(8,`ascii`).get(e,t+0),version:Tr(new U(20,`ascii`).get(e,t+8)),version_id:rr.get(e,t+28),header_size:rr.get(e,t+32),rate:rr.get(e,t+36),mode:rr.get(e,t+40),mode_bitstream_version:rr.get(e,t+44),nb_channels:rr.get(e,t+48),bitrate:rr.get(e,t+52),frame_size:rr.get(e,t+56),vbr:rr.get(e,t+60),frames_per_packet:rr.get(e,t+64),extra_headers:rr.get(e,t+68),reserved1:rr.get(e,t+72),reserved2:rr.get(e,t+76)})}})),v6,y6,b6=e((()=>{N(),u6(),_6(),v6=class extends ye(`Speex`){},y6=class extends l6{commentHeaderParsed=!1;constructor(e,t,n){super(e,t)}parseFirstPage(e,t){if(t.length<g6.len)throw new v6(`Truncated Speex identification header`);let n=g6.get(t,0);this.metadata.setFormat(`codec`,`Speex ${n.version}`),this.metadata.setFormat(`lossless`,!1),this.metadata.setFormat(`numberOfChannels`,n.nb_channels),this.metadata.setFormat(`sampleRate`,n.rate),n.bitrate!==-1&&this.metadata.setFormat(`bitrate`,n.bitrate),this.metadata.setAudioOnly()}async parseFullPage(e){this.commentHeaderParsed||(this.commentHeaderParsed=!0,await this.parseUserCommentList(e,0))}}})),x6,S6=e((()=>{W(),x6={len:42,get:(e,t)=>({id:new U(7,`ascii`).get(e,t),vmaj:z.get(e,t+7),vmin:z.get(e,t+8),vrev:z.get(e,t+9),vmbw:xn.get(e,t+10),vmbh:xn.get(e,t+12),picw:Cn.get(e,t+14),pich:Cn.get(e,t+17),frn:H.get(e,t+22),frd:H.get(e,t+26),aspn:Cn.get(e,t+30),aspd:Cn.get(e,t+33),nombr:Cn.get(e,t+37),nqual:xn.get(e,t+40)>>10,keyframeGranuleShift:xn.get(e,t+40)>>5&31})}})),C6,w6,T6=e((()=>{N(),Sl(),S6(),C6=class extends ye(`Theora`){},w6=class{metadata;durationOnLastPage=!0;identification;lastPageHeader;lastGranulePosition;constructor(e,t,n){this.metadata=e}async parsePage(e,t){this.lastPageHeader=e,Number.isSafeInteger(e.absoluteGranulePosition)&&e.absoluteGranulePosition>=0&&(this.lastGranulePosition=e.absoluteGranulePosition),e.headerType.firstPage&&await this.parseFirstPage(e,t)}calculateDuration(e,t){let n=this.identification,r=t??this.lastPageHeader,i=t?t.absoluteGranulePosition:this.lastGranulePosition;if(!n||!r||!(e||r.headerType.lastPage)||i===void 0||n.frn<=0||n.frd<=0)return;let a=2**n.keyframeGranuleShift,o=n.vmaj*65536+n.vmin*256+n.vrev<197121,s=Math.floor(i/a)+i%a+Number(o);if(s>0){let e=s*n.frd/n.frn;this.metadata.format.trackInfo[0].duration=e}}async parseFirstPage(e,t){if(this.metadata.setFormat(`codec`,`Theora`),t.length<x6.len)throw new C6(`Truncated Theora identification header`);let n=x6.get(t,0);this.identification=n,this.metadata.setFormat(`bitrate`,n.nombr),this.metadata.setFormat(`hasVideo`,!0);let r=n.aspn===0||n.aspd===0;this.metadata.addStreamInfo({type:xl.video,codecName:`Theora`,...n.nombr>0?{bitrate:n.nombr}:{},video:{pixelWidth:n.picw,pixelHeight:n.pich,displayWidth:r?n.picw:Math.round(n.picw*n.aspn/n.aspd),displayHeight:n.pich,...n.frd>0&&n.frn>0?{frameRate:n.frn/n.frd}:{}}})}flush(){return Promise.resolve()}}})),E6=n({FlacStream:()=>tb}),eb,tb,nb=e((()=>{at(),gi(),s0(),ff(),N(),o1(),eb=class extends ye(`FLAC`){},tb=class{metadata;options;flacParser;lastPageHeader;lastGranulePosition;durationOnLastPage=!0;isMetadataComplete=!1;identified=!1;packetParts=[];packetLength=0;constructor(e,t,n){this.metadata=e,this.options=t,this.flacParser=new o0(this.metadata,n,t)}async parsePage(e,t,n=new Uint8Array){if(this.lastPageHeader=e,e.absoluteGranulePosition>=0&&(this.lastGranulePosition=e.absoluteGranulePosition),this.isMetadataComplete)return;if(e.headerType.continued!==this.packetLength>0)throw new eb(`Invalid Ogg/FLAC packet continuation`);if(n.reduce((e,t)=>e+t,0)!==t.length)throw new eb(`Ogg/FLAC lacing does not match page data`);let r=0;for(let e of n){if(Ee(this.packetLength+e,this.options),e>0){if(this.packetParts.length>=xe(this.options))throw new eb(`Buffered Ogg/FLAC segment count exceeds entry limit`);this.packetParts.push(t.subarray(r,r+e)),this.packetLength+=e}if(r+=e,e<255){let e=new Uint8Array(this.packetLength),t=0;for(let n of this.packetParts)e.set(n,t),t+=n.length;if(this.packetParts=[],this.packetLength=0,await this.parsePacket(e),this.isMetadataComplete)break}}e.headerType.lastPage&&await this.flush()}async parsePacket(e){if(!this.identified){await this.parseFirstPage(e),this.identified=!0;return}if(e.length<nf.len)throw new eb(`Truncated Ogg/FLAC metadata header`);let t=nf.get(e,0);if(t.type===ef.STREAMINFO)throw new eb(`Unexpected repeated Ogg/FLAC STREAMINFO`);if(t.length!==e.length-nf.len)throw new eb(`Ogg/FLAC metadata block length does not match packet`);await this.parseDataBlock(t,e.subarray(nf.len)),this.isMetadataComplete=t.lastBlock}calculateDuration(e){this.lastPageHeader&&(e||this.lastPageHeader.headerType.lastPage)&&this.metadata.format.sampleRate&&this.lastGranulePosition!==void 0&&(this.metadata.setFormat(`numberOfSamples`,this.lastGranulePosition),this.metadata.setFormat(`duration`,this.lastGranulePosition/this.metadata.format.sampleRate))}mapCueSheet(){this.flacParser.mapCueSheet()}async parseFirstPage(e){if(e.length!==13+nf.len+uf.len)throw new eb(`Invalid Ogg/FLAC identification packet length`);if(e[0]!==127||hi.get(e,1)!==`FLAC`||e[5]!==1||hi.get(e,9)!==`fLaC`)throw new eb(`Invalid Ogg/FLAC preamble or mapping version`);let t=nf.get(e,13);if(t.type!==ef.STREAMINFO||t.length!==uf.len)throw new eb(`Invalid Ogg/FLAC STREAMINFO header`);await this.parseDataBlock(t,e.subarray(17)),this.isMetadataComplete=t.lastBlock}async parseDataBlock(e,t){switch(e.type){case ef.STREAMINFO:{let e=uf.get(t,0);return this.flacParser.processsStreamInfo(e)}case ef.PADDING:case ef.APPLICATION:case ef.SEEKTABLE:break;case ef.CUESHEET:this.options.includeChapters&&this.flacParser.addCueSheet(t);break;case ef.VORBIS_COMMENT:return this.flacParser.parseComment(t);case ef.PICTURE:if(!this.options.skipCovers){let e=new r1(t.length,{createError:a0,requireExactData:!0});return this.flacParser.addPicture(()=>e.get(t,0))}break;default:this.metadata.addWarning(`Unknown block type: ${e.type}`)}}async flush(){if(this.packetLength>0||this.identified&&!this.isMetadataComplete)throw new eb(`Truncated Ogg/FLAC metadata packet`)}}})),rb=n({OggContentError:()=>ab,OggParser:()=>cb});function ib(e){return e instanceof w6||(e instanceof m6||e?.constructor===l6)&&e.isMetadataComplete===!0}var ab,ob,sb,cb,lb=e((()=>{fe(),W(),at(),br(),i_(),n_(),N(),Sl(),i6(),s6(),h6(),b6(),T6(),f1(),u6(),ab=class extends ye(`Ogg`){},ob=a6.len+255+65025,sb=class{metadata;streamSerial;lastPageHeader;payloadBytes=0;pageBytes=0;headerBytes=0;sizeKnown=!0;closed=!1;options;pageConsumer;isSkeleton=!1;constructor(e,t,n){this.metadata=new r6(e),this.streamSerial=t,this.options=n}get audioBytes(){return this.pageBytes-this.headerBytes}async parsePage(e,t,n){if(n){if(await e.ignore(t.page_segments)!==t.page_segments)throw new f}else n=await e.readToken(new o6(t));if(!t.headerType.firstPage&&this.pageConsumer instanceof m6&&this.pageConsumer.isMetadataComplete){if(e.fileInfo.size!==void 0&&n.totalPageSize>e.fileInfo.size-e.position)throw new f;if(n.totalPageSize>0){if(await e.ignore(n.totalPageSize-1)!==n.totalPageSize-1)throw new f;await e.readNumber(z)}this.payloadBytes+=n.totalPageSize,this.pageBytes+=a6.len+t.page_segments+n.totalPageSize,this.lastPageHeader=t,this.closed||=t.headerType.lastPage;return}let r=await tt(e,new _r(n.totalPageSize),this.options);if(this.payloadBytes+=r.length,this.pageBytes+=a6.len+t.page_segments+r.length,t.absoluteGranulePosition===0&&(this.headerBytes=this.pageBytes),this.lastPageHeader=t,t.headerType.firstPage){this.metadata.setFormat(`container`,`Ogg`);let t=r.subarray(0,7),n=Array.from(t).filter(e=>e>=32&&e<=126).map(e=>String.fromCharCode(e)).join(``);switch(n){case`vorbis`:this.pageConsumer=new l6(this.metadata,this.options);break;case`OpusHea`:this.pageConsumer=new m6(this.metadata,this.options,e);break;case`Speex  `:this.pageConsumer=new y6(this.metadata,this.options,e);break;case`fishead`:this.isSkeleton=!0;break;case`theora`:this.pageConsumer=new w6(this.metadata,this.options,e);break;case`FLAC`:{let{FlacStream:t}=await Promise.resolve().then(()=>(nb(),E6));this.pageConsumer=new t(this.metadata,this.options,e);break}default:throw new ab(`Ogg codec not recognized (id=${n}`)}}if(t.headerType.lastPage&&(this.closed=!0),!this.isSkeleton){if(this.pageConsumer)await this.pageConsumer.parsePage(t,r,n.lacingValues);else throw new ge(`Ogg`,`pageConsumer should be initialized`)}}},cb=class e extends yr{streams=new Map;lastPageFound=!1;async parse(){await this.parseLink(),u1(this.metadata,this.options);for(let{pageConsumer:e}of this.streams.values()){if(this.metadata.format.chapters)break;e?.mapCueSheet?.()}await this.parseFollowingLinks()}async parseFollowingLinks(){if(!await this.atNextLink())return;if(!this.options.duration){this.metadata.addWarning(`Chained Ogg file: without the duration option, only the first part is read`);return}let[t]=this.metadata.format.trackInfo,n=this.getLinkAudio();if(this.metadata.format.trackInfo.length!==1||!n){this.metadata.addWarning(`Chained Ogg file: only the first part is read`);return}let r={...n};do{let t={...this.options,skipCovers:!0,observer:void 0},i=new e(new r_(t),this.tokenizer,t),a;try{await i.parseLink(),a=i.getLinkAudio()}catch(e){if(!(e instanceof ge||e instanceof _e))throw e}for(let{message:e}of i.metadata.quality.warnings)this.metadata.addWarning(e);if(!a){this.metadata.addWarning(`Chained Ogg file: the duration is incomplete, as a part could not be read`);break}r.duration+=a.duration,r.bytes+=a.bytes,r.trackBytes+=a.trackBytes,r.numberOfSamples=a.codec===n.codec&&(a.codec===`Opus`||a.sampleRate===n.sampleRate)&&a.numberOfSamples!==void 0&&r.numberOfSamples!==void 0?r.numberOfSamples+a.numberOfSamples:void 0}while(await this.atNextLink());let i=Tg(r.bytes*8/r.duration);this.metadata.setFormat(`numberOfSamples`,r.numberOfSamples),this.metadata.setFormat(`duration`,r.duration),this.metadata.setFormat(`bitrate`,i),t.duration=r.duration,t.bitrate=Tg(r.trackBytes*8/r.duration),t.audio&&(t.audio.numberOfSamples=r.numberOfSamples)}async atNextLink(){let{size:e}=this.tokenizer.fileInfo;if(this.lastPageFound||![...this.streams.values()].every(e=>e.closed)||(e===void 0?!this.options.duration:e-this.tokenizer.position<a6.len))return!1;try{let e=await this.tokenizer.peekToken(a6);return e.capturePattern===`OggS`&&e.headerType.firstPage}catch(e){if(e instanceof f)return!1;throw e}}getLinkAudio(){let[e,...t]=this.streams.values(),{duration:n,numberOfSamples:r,sampleRate:i,codec:a,hasAudio:o}=e?.metadata.format??{};if(t.length>0||!o||n===void 0)return;let s=e.audioBytes;return{duration:n,numberOfSamples:r,sampleRate:i,codec:a,bytes:s,trackBytes:a===`Opus`?e.pageBytes:s}}async parseLink(){this.streams=new Map;let e=xe(this.options),t=!1,n=!1,r=!1,i=!1,a,o=be(this.options)>=a6.len+255?new Uint8Array(a6.len+255):void 0;try{do{let{header:t,segmentTable:s}=await this.readPageHeader(o),c=this.streams.get(t.streamSerialNumber);if(!c){if(this.streams.size>=e)throw new ab(`Logical stream count exceeds entry limit`);c=new sb(this.metadata,t.streamSerialNumber,this.options),this.streams.set(t.streamSerialNumber,c)}!t.headerType.firstPage&&!i&&(i=!0,this.setTrackKinds());let l=c.pageConsumer?.isMetadataComplete;await c.parsePage(this.tokenizer,t,s);let u=[...this.streams.values()].filter(e=>!e.closed),d=u.some(e=>e.pageConsumer instanceof w6);if(!r&&(this.options.duration?u.length===1&&!d:d)&&!t.headerType.firstPage&&u.includes(c)&&u.every(e=>ib(e.pageConsumer))&&(d||c.pageConsumer?.constructor!==l6||t.absoluteGranulePosition>0)&&(r=!0,a=await this.peekTail(u))){for(let e of u)e.closed=!0,e.sizeKnown=!d;d||(c.pageBytes+=this.tokenizer.fileInfo.size-this.tokenizer.position),this.lastPageFound=!0,n=!0;break}if(t.pageSequenceNo>12&&!(c.pageConsumer instanceof m6&&l===!1)&&[...this.streams.values()].every(e=>e.pageConsumer?.isMetadataComplete!==!1)&&!(this.options.duration&&[...this.streams.values()].some(e=>e.pageConsumer?.durationOnLastPage))){n=!0;break}}while(![...this.streams.values()].every(e=>e.closed))}catch(e){if(e instanceof f)t=!0;else if(e instanceof ab)this.metadata.addWarning(`Corrupt Ogg content at ${this.tokenizer.position}`);else throw e}for(let e of this.streams.values()){e.closed||(n||this.metadata.addWarning(`End-of-stream reached before reaching last page in Ogg stream serial=${e.streamSerial}`),await e.pageConsumer?.flush());let r=a?.get(e);e.pageConsumer instanceof m6?e.pageConsumer.calculateDuration(t,r??e.lastPageHeader):(e.pageConsumer instanceof l6||e.pageConsumer instanceof w6)&&r?e.pageConsumer.calculateDuration(t,r):e.pageConsumer?.calculateDuration(t);let{duration:i}=e.metadata.format;this.options.duration&&i&&i>0&&e.sizeKnown&&e.pageConsumer?.constructor===l6&&e.metadata.setFormat(`bitrate`,e.audioBytes*8/i);let o=e.metadata.format;if(o.hasAudio){let t=Eg(o);t.id=e.streamSerial,o.codec===`Opus`&&(delete t.bitrate,t.duration&&t.duration>0&&e.closed&&e.sizeKnown&&(t.bitrate=e.pageBytes*8/t.duration)),o.codec===`Opus`&&t.audio&&(t.audio.outputSamplingFrequency=48e3),this.metadata.addStreamInfo(t)}else if(o.hasVideo){let n=o.trackInfo[0]??{type:xl.video,codecName:o.codec};n.id=e.streamSerial,n.duration&&n.duration>0&&(e.closed||t)&&e.sizeKnown&&(n.bitrate=e.payloadBytes*8/n.duration),this.metadata.addStreamInfo(n)}}this.setTrackKinds()}setTrackKinds(){for(let e of[`hasAudio`,`hasVideo`]){let t=[...this.streams.values()].some(t=>t.metadata.format[e]===!0);this.metadata.format[e]!==t&&this.metadata.setFormat(e,t)}}async readPageHeader(e){M(this.tokenizer)||(e=void 0);let t=e?await this.tokenizer.peekBuffer(e,{mayBeLess:!0}):0;if(e&&t<a6.len)throw new f;let n=e?a6.get(e,0):await this.tokenizer.readToken(a6);if(e&&await this.tokenizer.ignore(a6.len)!==a6.len)throw new f;if(n.capturePattern!==`OggS`)throw new ab(`Invalid Ogg capture pattern`);if(!e)return{header:n};let r=new o6(n);return t<a6.len+r.len?{header:n}:{header:n,segmentTable:r.get(e,a6.len)}}async peekTail(e){let t=this.tokenizer.fileInfo.size,n=ob;if(t===void 0||t-this.tokenizer.position<=n||n>be(this.options)||!M(this.tokenizer))return;let r=new Uint8Array(n);try{if(await this.tokenizer.peekBuffer(r,{position:t-n,mayBeLess:!0})!==n)return}catch(e){if(e instanceof f)return;throw e}for(let t=r.indexOf(79);t>=0&&t<=r.length-a6.len;t=r.indexOf(79,t+1)){let n=[],i=t;for(;i<=r.length-a6.len&&r[i]===79&&r[i+1]===103&&r[i+2]===103&&r[i+3]===83;){let e=a6.get(r,i);n.push(e);let t=i+a6.len+e.page_segments;i=t;for(let n=t-e.page_segments;n<Math.min(t,r.length);++n)i+=r[n]}if(i!==r.length)continue;let a=new Map;for(let t of e){let e=t.lastPageHeader,r=n.findLast(e=>e.streamSerialNumber===t.streamSerial);if(!r||r.version!==0||!r.headerType.lastPage||r.headerType.firstPage||r.pageSequenceNo<=e.pageSequenceNo||!Number.isSafeInteger(r.absoluteGranulePosition)||r.absoluteGranulePosition<Math.max(0,e.absoluteGranulePosition))return;a.set(t,r)}return e.some(e=>e.streamSerial===n[n.length-1].streamSerialNumber)?a:void 0}}}})),ub,db,fb=e((()=>{db={parserType:`ogg`,extensions:[`.ogg`,`.ogv`,`.oga`,`.ogm`,`.ogx`,`.opus`,`.spx`],mimeTypes:[`application/ogg`,`audio/ogg`,`audio/opus`,`audio/speex`,`video/ogg`],async load(){return ub??=(await Promise.resolve().then(()=>(lb(),rb))).OggParser}}}));function*pb(e,t,n){for(;t+_b<=n;){let r=V.get(e,t+4),i={id:xb.get(e,t),offset:t+_b,size:r};if(t=i.offset+r+(r&1),i.offset+r>n)return;yield i}}function mb(e){return Number.isFinite(e)&&e>0?e:void 0}function hb(e,t){let n,r;for(let i of pb(e,t.offset+4,t.offset+t.size)){let{offset:t,size:a}=i;switch(i.id){case`strh`:{if(a<vb)return;let i=xb.get(e,t),o=i===`vids`?xl.video:i===`auds`?xl.audio:void 0;if(o===void 0)return;n={type:o};let s=V.get(e,t+20),c=V.get(e,t+24),l=V.get(e,t+32),u=mb(l*s/c);if(u!==void 0&&(n.duration=u,r=(V.get(e,t+28)+l)*s/c),o===xl.video){n.video={};let e=mb(c/s);e!==void 0&&(n.video.frameRate=e)}break}case`strf`:if(n?.video&&a>=yb){n.video.pixelWidth=Math.abs(rr.get(e,t+4)),n.video.pixelHeight=Math.abs(rr.get(e,t+8));let r=xb.get(e,t+16);/^[\x20-\x7e]{4}$/.test(r)&&(n.codecId=r,n.codecName=r.trim())}else if(n?.type===xl.audio&&a>=bb){let r=new iu({chunkID:i.id,chunkSize:a}).get(e,t);n.codecId=`0x${r.wFormatTag.toString(16).padStart(4,`0`)}`,n.codecName=eu[r.wFormatTag]?.name??`non-PCM (${r.wFormatTag})`,n.lossless=wl(r.wFormatTag),n.bitrate=r.nAvgBytesPerSec*8,n.audio={samplingFrequency:r.nSamplesPerSec,channels:r.nChannels};let o=Tl(r);o>0&&(n.audio.bitDepth=o)}break;case`strn`:if(n){let r=new U(a,`latin1`).get(e,t).split(`\0`,1)[0];r&&(n.name=r)}}}return n&&{track:n,end:r}}function gb(e){let t=[],n=0,r=0,i=0,a=0;for(let o of pb(e,0,e.length))if(o.id===`avih`&&o.size>=20)n=V.get(e,o.offset),r=Math.max(r,V.get(e,o.offset+16));else if(Sb(e,o,`strl`)){let n=hb(e,o);n&&(n.track.id=i,t.push(n.track),a=Math.max(a,n.end??0)),++i}else if(Sb(e,o,`odml`))for(let t of pb(e,o.offset+4,o.offset+o.size))t.id===`dmlh`&&t.size>=4&&(r=Math.max(r,V.get(e,t.offset)));let o={tracks:t},s=mb(Math.max(r*n/1e6,a));return s!==void 0&&(o.duration=s),o}var _b,vb,yb,bb,xb,Sb,Cb=e((()=>{W(),Sl(),su(),_b=8,vb=36,yb=20,bb=16,xb=new U(4,`latin1`),Sb=(e,t,n)=>t.id===`LIST`&&t.size>=4&&xb.get(e,t.offset)===n})),wb,Tb,Eb=e((()=>{cn(),W(),wb={len:8,get:(e,t)=>({chunkID:new U(4,`latin1`).get(e,t),chunkSize:V.get(e,t+4)})},Tb=class{encoding;len;tagHeader;constructor(e,t=`latin1`){this.encoding=t,this.tagHeader=e,this.len=e.chunkSize,this.len+=this.len&1}get(e,t){return dt(e.subarray(t,t+this.tagHeader.chunkSize),this.encoding).split(`\0`,1)[0]}}})),e8,t8=e((()=>{W(),pi(),su(),e8=class{len;constructor(e){if(e<348)throw new El(`BWF extension is shorter than its 348-byte base header`);this.len=Math.min(e,422)}get(e,t){let n=B.get(e,t+346);if(n>=2&&this.len<422)throw new El(`BWF v2 extension is missing loudness fields`);let r={description:ri(new U(256,`ascii`).get(e,t)).trim(),originator:ri(new U(32,`ascii`).get(e,t+256)).trim(),originatorReference:ri(new U(32,`ascii`).get(e,t+288)).trim(),originationDate:ri(new U(10,`ascii`).get(e,t+320)).trim(),originationTime:ri(new U(8,`ascii`).get(e,t+330)).trim(),timeReferenceLow:V.get(e,t+338),timeReferenceHigh:V.get(e,t+342),version:n};if(n>=1&&this.len>=412&&(r.umid=new _r(64).get(e,t+348)),n>=2)for(let[n,i]of[`loudnessValue`,`loudnessRange`,`maxTruePeakLevel`,`maxMomentaryLoudness`,`maxShortTermLoudness`].entries()){let a=En.get(e,t+412+n*2);a>=(i===`loudnessRange`?0:-9999)&&a<=9999&&(r[i]=a)}return r}}})),n8=n({WaveParser:()=>r8}),r8,i8=e((()=>{fe(),W(),Cb(),at(),br(),gi(),pi(),mc(),bs(),po(),N(),Eb(),t8(),su(),r8=class extends yr{codePage;pendingInfoTags=[];utf8InfoWarned=!1;is64Bit=!1;ds64;fact;blockAlign=0;avgBytesPerSec=0;async parse(){let e=await this.readToken(wb).catch(e=>{if(!(e instanceof f))throw e});this.is64Bit=e?.chunkID===`RF64`||e?.chunkID===`BW64`,!e||e.chunkID!==`RIFF`&&!this.is64Bit?this.metadata.addWarning(`Not a RIFF file`):(await this.parseRiffChunk(e.chunkSize).catch(e=>{if(!(e instanceof f))throw e}),await this.flushInfoTags())}async parseRiffChunk(e){let t=await this.readToken(hi);switch(this.metadata.setFormat(`container`,t),t){case`WAVE`:return this.metadata.setAudioOnly(),this.readWaveChunk(e-hi.len);case`AVI `:return this.metadata.setFormat(`container`,`AVI`),this.readAviChunk(e-hi.len);default:throw new El(`Unsupported RIFF format: RIFF/${t}`)}}async readWaveChunk(e){let t=e+hi.len;for(;e>=wb.len;){let n=await this.readToken(wb);if(e-=wb.len,n.chunkSize===0xffffffff&&this.ds64){let e=this.ds64.chunkSizes.get(n.chunkID);(e||e===0&&this.ds64.riffSize)&&(n.chunkSize=e)}if(n.chunkSize>e&&(this.metadata.addWarning(`Data chunk size exceeds file size`),[`fact`,`fmt `].includes(n.chunkID)||n.chunkID===`ds64`&&this.is64Bit))throw new El(`Chunk ${n.chunkID} size ${n.chunkSize} exceeds remaining RIFF data ${e}`);if([`LIST`,`id3 `,`ID3 `].includes(n.chunkID)&&this.limitChunkSize(n,e),[`CSET`,`bext`].includes(n.chunkID)&&n.chunkSize>e){await this.tokenizer.ignore(e);return}switch(e-=n.chunkSize+(n.chunkSize&1),n.chunkID){case`CSET`:await this.readCharacterSet(n);break;case`LIST`:await this.parseListTag(n);break;case`ds64`:if(!this.is64Bit){await this.tokenizer.ignore(n.chunkSize);break}this.ds64=await this.readToken(new ou(n)),t===0xffffffff&&this.ds64.riffSize&&(e+=this.ds64.riffSize-t);break;case`fact`:this.fact=await this.readToken(new au(n));break;case`fmt `:{let e=await this.readToken(new iu(n)),t=eu[e.wFormatTag]?.name??`non-PCM (${e.wFormatTag})`;this.metadata.setFormat(`codec`,t),this.metadata.setFormat(`lossless`,wl(e.wFormatTag)),this.metadata.setFormat(`bitsPerSample`,Tl(e)),this.metadata.setFormat(`sampleRate`,e.nSamplesPerSec),this.metadata.setFormat(`numberOfChannels`,e.nChannels),this.blockAlign=e.nBlockAlign,this.avgBytesPerSec=e.nAvgBytesPerSec;break}case`id3 `:case`ID3 `:await this.readId3Chunk(n);break;case`data`:{let e=n.chunkSize;if(this.tokenizer.fileInfo.size){let t=this.tokenizer.fileInfo.size-this.tokenizer.position;t<e&&(this.metadata.addWarning(`data chunk length exceeding file length`),e=t)}let t=this.is64Bit&&this.fact?.dwSampleLength===0xffffffff?this.ds64?.sampleCount:this.fact?.dwSampleLength,r=this.fact?t:e===0xffffffff?void 0:e/this.blockAlign;r&&(this.metadata.setFormat(`numberOfSamples`,r),this.metadata.format.sampleRate&&this.metadata.setFormat(`duration`,r/this.metadata.format.sampleRate)),this.avgBytesPerSec>0?this.metadata.setFormat(`bitrate`,this.avgBytesPerSec*8):this.metadata.format.duration&&this.metadata.setFormat(`bitrate`,e*8/this.metadata.format.duration),await this.tokenizer.ignore(n.chunkSize);break}case`bext`:{let e=new e8(n.chunkSize),t=await this.readToken(e);for(let e of Object.keys(t))await this.metadata.addTag(`exif`,`bext.${e}`,t[e]);let r=n.chunkSize-e.len;await this.tokenizer.ignore(r);break}case`\0\0\0\0`:if(this.metadata.addWarning(`Ignore chunk: RIFF/${n.chunkID}`),await this.tokenizer.ignore(n.chunkSize),n.chunkSize===0){let t=await this.skipZeroChunkHeaders(e);t>0&&(e-=t,this.metadata.addWarning(`Ignore ${t/wb.len} more empty chunks: RIFF/${n.chunkID}`))}break;default:this.metadata.addWarning(`Ignore chunk: RIFF/${n.chunkID}`),await this.tokenizer.ignore(n.chunkSize)}n.chunkSize%2==1&&e>=0&&await this.tokenizer.ignore(1)}}limitChunkSize(e,t){let{size:n}=this.tokenizer.fileInfo,r=n===void 0?t:Math.min(t,n-this.tokenizer.position);e.chunkSize>r&&(this.metadata.addWarning(`Chunk ${e.chunkID} size ${e.chunkSize} exceeds the ${r} bytes available`),e.chunkSize=Math.max(0,r))}async readId3Chunk(e){if(e.chunkSize<co.len){this.metadata.addWarning(`Ignore malformed chunk: RIFF/${e.chunkID}: too short to hold an ID3v2 header`),await this.tokenizer.ignore(e.chunkSize);return}let t=this.tokenizer.position+e.chunkSize;try{await pc(this.metadata,this.tokenizer,this.options,e.chunkSize)}catch(n){if(!(n instanceof vs||n instanceof _e)||n instanceof ys)throw n;this.metadata.addWarning(`Ignore malformed chunk: RIFF/${e.chunkID}: ${n.message}`),await this.tokenizer.ignore(t-this.tokenizer.position)}}async skipZeroChunkHeaders(e){let t=0,n=new Uint8Array(Math.min(4096,be(this.options)));for(;e-t>=wb.len;){let r;try{r=await this.tokenizer.peekBuffer(n,{length:Math.min(n.length,e-t),mayBeLess:!0})}catch(e){if(!(e instanceof v)||e.maxBufferSize>=n.length)throw e;n=n.subarray(0,e.maxBufferSize);continue}let i=n.subarray(0,r).findIndex(e=>e!==0),a=Math.floor((i<0?r:i)/wb.len)*wb.len;if(await this.tokenizer.ignore(a),t+=a,i>=0||a===0)break}return t}async readAviChunk(e){for(;e>=wb.len;){let t=await this.readToken(wb);e-=wb.len+t.chunkSize+(t.chunkSize&1);let n=t.chunkSize+(t.chunkSize&1);if(t.chunkID===`CSET`&&e>=0)await this.readCharacterSet(t),n-=t.chunkSize;else if(t.chunkID===`LIST`&&t.chunkSize>=hi.len&&e>=0){let e=await this.readToken(hi),r=t.chunkSize-hi.len;n-=hi.len,e===`hdrl`?(this.addAviHeader(await F(this.tokenizer,r,this.options)),n-=r):e===`INFO`&&(await this.parseRiffInfoTags(r),n-=r)}await this.tokenizer.ignore(n)}}async readCharacterSet(e){if(e.chunkSize<8)throw new El(`CSET chunk must contain at least 8 bytes`);let t=await this.readToken(new _r(e.chunkSize));this.codePage=B.get(t,0),this.getInfoEncoding()||this.metadata.addWarning(`Unsupported RIFF CSET code page: ${this.codePage}; LIST/INFO tags will be omitted`),await this.flushInfoTags()}addAviHeader(e){let{duration:t,tracks:n}=gb(e);for(let e of n)this.metadata.addStreamInfo(e);t!==void 0&&this.metadata.setFormat(`containerDuration`,t);let r=n.find(e=>e.audio);r?.audio&&(this.metadata.setFormat(`codec`,r.codecName),this.metadata.setFormat(`lossless`,r.lossless),this.metadata.setFormat(`sampleRate`,r.audio.samplingFrequency),this.metadata.setFormat(`numberOfChannels`,r.audio.channels),r.audio.bitDepth!==void 0&&this.metadata.setFormat(`bitsPerSample`,r.audio.bitDepth),r.bitrate&&this.metadata.setFormat(`bitrate`,r.bitrate),r.duration!==void 0&&this.metadata.setFormat(`duration`,r.duration))}async parseListTag(e){if(e.chunkSize<hi.len){this.metadata.addWarning(`LIST chunk is too short to hold a list type`),await this.tokenizer.ignore(e.chunkSize);return}let t=await this.readToken(new U(4,`latin1`));return t===`INFO`?this.parseRiffInfoTags(e.chunkSize-4):(this.metadata.addWarning(`Ignore chunk: RIFF/WAVE/LIST/${t}`),this.tokenizer.ignore(e.chunkSize-4).then())}async parseRiffInfoTags(e){for(;e>=8;){let t=await this.readToken(wb),n=new Tb(t);if(this.codePage===void 0&&this.pendingInfoTags.length>=xe(this.options))throw new El(`Pending RIFF INFO tag count exceeds entry limit`);if(t.chunkSize>e-8){this.metadata.addWarning(`RIFF INFO tag ${t.chunkID} size exceeds remaining LIST data`),await this.tokenizer.ignore(e-8);return}let r=Math.min(n.len,e-8),i=await this.readToken(new _r(r));this.codePage===void 0?(this.metadata.registerTagType(`exif`),this.pendingInfoTags.push({header:t,bytes:i})):await this.addInfoTag(t,i),e-=8+r}e>0&&(this.metadata.addWarning(`Ignore ${e} bytes after the last RIFF INFO tag`),await this.tokenizer.ignore(e))}async addInfoTag(e,t){let n=this.getInfoEncoding();if(this.codePage===void 0){let r=t.indexOf(0);fi(t.subarray(0,Math.min(e.chunkSize,r<0?t.length:r)))&&(n=`utf-8`,this.utf8InfoWarned||(this.utf8InfoWarned=!0,this.metadata.addWarning(`RIFF INFO tags without a CSET chunk are read as UTF-8, not as ISO 8859-1`)))}if(n){let r=new Tb(e,n).get(t,0);await this.metadata.addTag(`exif`,e.chunkID,r)}}async flushInfoTags(){for(let{header:e,bytes:t}of this.pendingInfoTags.splice(0))await this.addInfoTag(e,t)}getInfoEncoding(){switch(this.codePage){case void 0:case 0:case 28591:return`latin1`;case 1252:return`windows-1252`;case 65001:return`utf-8`;case 874:case 1250:case 1251:case 1253:case 1254:case 1255:case 1256:case 1257:case 1258:return`windows-${this.codePage}`}}}})),a8,o8,s8=e((()=>{o8={parserType:`riff`,extensions:[`.wav`,`.wave`,`.bwf`,`.avi`],mimeTypes:[`audio/vnd.wave`,`audio/wav`,`audio/wave`,`video/vnd.avi`,`video/avi`,`video/msvideo`],async load(){return a8??=(await Promise.resolve().then(()=>(i8(),n8))).WaveParser}}}));function c8(e,t){return l8(e,t,1)===1}function l8(e,t,n){return e>>>t&0xffffffff>>>32-n}var u8,d8,f8,p8=e((()=>{W(),gi(),u8=[6e3,8e3,9600,11025,12e3,16e3,22050,24e3,32e3,44100,48e3,64e3,88200,96e3,192e3,-1],d8={len:32,get:(e,t)=>{let n=V.get(e,t+24),r=V.get(e,t+12),i={BlockID:hi.get(e,t),blockSize:V.get(e,t+4),version:B.get(e,t+8),totalSamples:r===0xffffffff?-1:r+e[t+11]*0xffffffff,blockIndex:V.get(e,t+16)+e[t+10]*4294967296,blockSamples:V.get(e,t+20),flags:{bitsPerSample:(1+l8(n,0,2))*8,isMono:c8(n,2),isHybrid:c8(n,3),isJointStereo:c8(n,4),crossChannel:c8(n,5),hybridNoiseShaping:c8(n,6),floatingPoint:c8(n,7),samplingRate:u8[l8(n,23,4)],isDSD:c8(n,31),isInitialBlock:c8(n,11),isFinalBlock:c8(n,12)},crc:new _r(4).get(e,t+28)};return i.flags.isDSD&&i.totalSamples>=0&&(i.totalSamples*=8),i}},f8={len:1,get:(e,t)=>({functionId:l8(e[t],0,6),isOptional:c8(e[t],5),isOddSize:c8(e[t],6),largeBlock:c8(e[t],7)})}})),m8=n({WavPackContentError:()=>h8,WavPackParser:()=>g8}),h8,g8,_8=e((()=>{cn(),fe(),W(),xa(),br(),N(),p8(),h8=class extends ye(`WavPack`){},g8=class extends yr{audioDataSize=0;sampleRate=0;dsdMultiplier=1;physicalEof=!1;async parse(){if(this.metadata.setAudioOnly(),this.audioDataSize=0,await this.parseWavPackBlocks(),!this.physicalEof)return ga(this.metadata,this.tokenizer,this.options)}async parseWavPackBlocks(){let e,t=0,n,r=0,i=0,a=!1,o=!0,s=!1,c=new Uint8Array(4);for(;;){if(await this.tokenizer.peekBuffer(c,{mayBeLess:!0})<4){this.physicalEof=!0;break}if(dt(c,`latin1`)!==`wvpk`)break;let l=await this.tokenizer.readToken(d8);if(l.BlockID!==`wvpk`)throw new h8(`Invalid WavPack Block-ID`);l.blockIndex===0&&!this.metadata.format.container&&(this.metadata.setFormat(`container`,`WavPack`),this.metadata.setFormat(`lossless`,!l.flags.isHybrid),this.metadata.setFormat(`bitsPerSample`,l.flags.bitsPerSample),this.sampleRate=l.flags.samplingRate,s=l.flags.isDSD,e=l.totalSamples>0?l.totalSamples:void 0,this.metadata.setFormat(`numberOfChannels`,l.flags.isMono?1:2),this.metadata.setFormat(`codec`,l.flags.isDSD?`DSD`:`PCM`));let u=l.blockSize-(d8.len-8);if(u<0||this.tokenizer.fileInfo.size!==void 0&&u>this.tokenizer.fileInfo.size-this.tokenizer.position)throw new h8(`WavPack block exceeds available input`);if(l.blockIndex===0)await this.parseMetadataSubBlock(l,u);else if(await this.tokenizer.ignore(u)!==u)throw new f;l.blockSamples>0&&(l.flags.isInitialBlock&&(o&&=n===void 0&&l.blockIndex===t,n=l.blockIndex,r=l.blockSamples,i=0),i+=l.flags.isMono?1:2,o&&=n===l.blockIndex&&r===l.blockSamples&&s===l.flags.isDSD,l.flags.isFinalBlock&&(t=l.blockIndex+l.blockSamples,n=void 0,a||=(this.metadata.setFormat(`numberOfChannels`,i),!0)),this.audioDataSize+=l.blockSize)}e===void 0&&o&&n===void 0&&t>0?e=t*(s?8:1):e!==void 0||o&&n===void 0||this.metadata.addWarning(`Cannot determine WavPack duration from incomplete or non-contiguous blocks`);let l=this.sampleRate*this.dsdMultiplier;if(l>0&&Number.isSafeInteger(l)&&this.metadata.setFormat(`sampleRate`,l),e!==void 0){this.metadata.setFormat(`numberOfSamples`,e);let t=this.metadata.format.sampleRate;t&&t>0&&this.metadata.setFormat(`duration`,e/t)}this.metadata.format.duration&&this.metadata.setFormat(`bitrate`,this.audioDataSize*8/this.metadata.format.duration)}async parseMetadataSubBlock(e,t){let n=t;for(;n>f8.len;){let t=await this.tokenizer.readToken(f8),r=await this.tokenizer.readNumber(t.largeBlock?Sn:z),i=f8.len+(t.largeBlock?Sn.len:z.len);if(r*2>n-i)throw new h8(`Metadata sub-block exceeds its enclosing block`);let a=await this.readToken(new _r(r*2-!!t.isOddSize));switch(t.functionId){case 14:{if(a.length<1)throw new h8(`Truncated WavPack DSD metadata`);let t=2**z.get(a,0);if(this.dsdMultiplier=t*8,!e.flags.isDSD)throw new h8(`Only expect DSD block if DSD-flag is set`);break}case 39:if(a.length<3)throw new h8(`Truncated WavPack sample rate`);this.sampleRate=Sn.get(a,0);break;case 38:this.metadata.setFormat(`audioMD5`,a)}n-=f8.len+(t.largeBlock?Sn.len:z.len)+r*2,t.isOddSize&&await this.tokenizer.ignore(1)}if(n!==0)throw new h8(`metadata-sub-block should fit it remaining length`)}}})),v8,y8,b8=e((()=>{y8={parserType:`wavpack`,extensions:[`.wv`,`.wvp`],mimeTypes:[`audio/wavpack`],async load(){return v8??=(await Promise.resolve().then(()=>(_8(),m8))).WavPackParser}}}));function x8(e){let t=e.indexOf(`;`),n=ot((t<0?e:e.slice(0,t)).trim()),r=Object.create(null),i=t<0?``:e.slice(t).trimEnd();for(;i.length>0;){let e=w8.exec(i);if(!e)throw TypeError(`invalid parameter format`);let[,t,n]=e;t!==void 0&&(r[t.toLowerCase()]=n.startsWith(`"`)?n.slice(1,-1).replace(/\\(.)/g,`$1`):n),i=i.slice(e[0].length)}return{type:n.type,subtype:n.subtype,suffix:n.suffix,parameters:r}}function S8(e){let t=e.lastIndexOf(`.`);return t===-1?``:e.substring(t)}var C8,w8,T8,E8=e((()=>{ct(),fe(),el(),hl(),bl(),wd(),up(),at(),ea(),i_(),n_(),p_(),t1(),u0(),fc(),mv(),i4(),c3(),n6(),fb(),N(),Sl(),s8(),b8(),C8="[!#$%&'*+.^_`|~0-9A-Za-z-]+",w8=RegExp(`^[ \\t]*;[ \\t]*(?:(${C8})=(${C8}|"(?:[\\t !#-\\[\\]-~\\x80-\\xff]|\\\\[\\t -~\\x80-\\xff])*"))?`),T8=class{parsers=[];constructor(){[dc,yl,l0,s3,vl,r4,pv,o8,db,Cd,Ec,y8,t6,e1,f_,lp,ml].forEach(e=>{this.registerParser(e)})}registerParser(e){this.parsers.push(e)}async parse(e,t={}){let{signal:n}=t;if(!n)return this.parseMetadata(e,t);n.throwIfAborted();let r=()=>{e.abort().catch(()=>void 0)};n.addEventListener(`abort`,r,{once:!0});try{return await this.parseMetadata(e,t)}finally{n.removeEventListener(`abort`,r),n.throwIfAborted()}}async parseMetadata(e,t){let n={...t},r=be(n);xe(n),P(n),we(n);let i=new r_(n),a=!1,o=!1,s,c=async()=>{await s?.addTags(),s=void 0},l=await Si(e,r);for(;l||!a;){let t=l?.type?this.findLoaderForParserType(l.type):this.findFallbackLoader(e,l?.fallbackType??(o?`mpeg`:void 0));if(!t)throw new me(`Failed to determine audio format`);if(t.parserType===`id3v2`){s??=new(await(dc.load()))(i,e,n);try{await s.readTag()}catch(e){if(e instanceof f)break;throw e}}else await c(),await new(await(t.load()))(i,e,n).parse();if(!t.leadingHeader)break;if(a=!0,l=await Si(e,r),t.parserType===`id3v2`&&(o=!0,l&&!l.type)){let t=e.position;await xi(e),e.position!==t&&(l=await Si(e,r))}}return await c(),i.format.trackInfo.length===0&&i.format.hasAudio===!0&&i.addStreamInfo(Eg(i.format)),i.format.trackInfo&&(i.format.hasAudio===void 0&&i.setFormat(`hasAudio`,!!i.format.trackInfo.find(e=>e.type===xl.audio)),i.format.hasVideo===void 0&&i.setFormat(`hasVideo`,!!i.format.trackInfo.find(e=>e.type===xl.video))),e_(i,e.fileInfo.size),i.toCommonMetadata()}findFallbackLoader(e,t){let{mimeType:n,path:r}=e.fileInfo;return n&&this.findLoaderForContentType(n)||this.findLoaderForExtension(r)||t&&this.findLoaderForParserType(t)}findLoaderForParserType(e){let t=e===`adts`?`mpeg`:e;return this.parsers.find(e=>e.parserType===t)}findLoaderForExtension(e){if(!e)return;let t=(S8(e)||`.${e}`).toLowerCase();return this.parsers.find(e=>e.extensions.includes(t))}findLoaderForContentType(e){let t;if(!e)return;try{t=x8(e)}catch{return}let n=t.subtype.replace(/^x-/,``),r=`${t.type}/${n}${t.suffix?`+${t.suffix}`:``}`;return this.parsers.find(e=>e.mimeTypes.includes(r))}getSupportedMimeTypes(){let e=new Set;return this.parsers.forEach(t=>{t.mimeTypes.forEach(t=>{e.add(t),e.add(t.replace(`/`,`/x-`))})}),Array.from(e)}}})),ex=e((()=>{rf(),cn(),fe(),W()})),tx=e((()=>{ex()}));async function nx(e,t={}){let n=de(e,Te(t));try{return await rx(n,t)}finally{await n.close()}}function rx(e,t){return new T8().parse(e,t)}function ix(e){return e?.find(e=>e.type&&[`front`,`cover`,`cover (front)`].includes(e.type.toLowerCase()))??e?.[0]??null}var r=e((()=>{fe(),at(),E8(),h_(),N(),Sl(),tx(),pi(),po(),Ep()}));r();var ox=e=>typeof e==`string`?e.replace(/\x00/g,``).trim():``,sx=new Intl.Collator(`en`,{numeric:!0,sensitivity:`base`}),cx=e=>/\.mp3$/i.test(e);function lx(e,t){let{common:n={},format:r={}}=e;return{title:ox(n.title)||t.replace(/\.mp3$/i,``).replace(/_/g,` `),artist:ox(n.artist)||ox(n.albumArtist)||ox(n.albumartist)||(n.artists||[]).map(ox).filter(Boolean).join(`, `),album:ox(n.album),genre:(n.genres||n.genre||[]).map(ox).filter(Boolean).join(` · `),duration:Number.isFinite(r.duration)&&r.duration>0?r.duration:0}}function ux(e){return ix((e.common?.picture||[]).map(({type:e,data:t})=>{if(!t||t.length<12)return;let n;if(t[0]===255&&t[1]===216&&t[2]===255?n=`jpg`:t[0]===137&&t[1]===80&&t[2]===78&&t[3]===71?n=`png`:String.fromCharCode(...t.slice(0,4))===`RIFF`&&String.fromCharCode(...t.slice(8,12))===`WEBP`?n=`webp`:String.fromCharCode(...t.slice(0,3))===`GIF`&&(n=`gif`),n)return{type:e,data:t,ext:n,mime:n===`jpg`?`image/jpeg`:`image/`+n}}).filter(Boolean))}function dx(e){if(!Number.isFinite(e)||e<0)return`0:00`;let t=Math.floor(e),n=e=>String(e).padStart(2,`0`);return(t>=3600?Math.floor(t/3600)+`:`+n(Math.floor(t/60)%60):Math.floor(t/60))+`:`+n(t%60)}var fx=1e3,px=1001,mx=1002,hx=1003,gx=1004,_x=1005,vx=1006,yx=1007,bx=1008,xx=1009,Sx=1010,Cx=1011,wx=1012,Tx=1013,Ex=1014,e5=1015,t5=1016,n5=1017,r5=1018,i5=1020,a5=35902,o5=35899,s5=1021,c5=1022,l5=1023,u5=1026,d5=1027,f5=1028,p5=1029,m5=1030,h5=1031,g5=1033,_5=33776,v5=33777,y5=33778,b5=33779,x5=35840,S5=35841,C5=35842,w5=35843,T5=36196,E5=37492,e7=37496,t7=37488,n7=37489,r7=37490,i7=37491,a7=37808,o7=37809,s7=37810,c7=37811,l7=37812,u7=37813,d7=37814,f7=37815,p7=37816,m7=37817,h7=37818,g7=37819,_7=37820,v7=37821,y7=36492,b7=36494,x7=36495,S7=36283,C7=36284,w7=36285,T7=36286,E7=2300,e9=2301,t9=2302,n9=2303,r9=2400,i9=2401,a9=2402,o9=3200,s9=`srgb`,c9=`srgb-linear`,l9=`linear`,u9=`srgb`,d9=7680,f9=35044,p9=2e3;function m9(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function h9(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function g9(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function _9(){let e=g9(`canvas`);return e.style.display=`block`,e}var v9={};function y9(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function b9(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function J(...e){e=b9(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function Y(...e){e=b9(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function x9(...e){let t=e.join(` `);t in v9||(v9[t]=!0,J(...e))}function S9(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var C9={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},w9=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},T9=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),E9=Math.PI/180,eS=180/Math.PI;function tS(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(T9[e&255]+T9[e>>8&255]+T9[e>>16&255]+T9[e>>24&255]+`-`+T9[t&255]+T9[t>>8&255]+`-`+T9[t>>16&15|64]+T9[t>>24&255]+`-`+T9[n&63|128]+T9[n>>8&255]+`-`+T9[n>>16&255]+T9[n>>24&255]+T9[r&255]+T9[r>>8&255]+T9[r>>16&255]+T9[r>>24&255]).toLowerCase()}function nS(e,t,n){return Math.max(t,Math.min(n,e))}function rS(e,t){return(e%t+t)%t}function iS(e,t,n){return(1-n)*e+n*t}function aS(e){return 2**Math.floor(Math.log2(e))}function oS(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127}}function sS(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=oS(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function cS(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=oS(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var lS=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=nS(this.x,e.x,t.x),this.y=nS(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=nS(this.x,e,t),this.y=nS(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(nS(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(nS(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},uS=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:J(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0):(this._x=0,this._y=-e.z,this._z=e.y)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x),this._w=n,this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(nS(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},X=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(fS.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(fS.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=nS(this.x,e.x,t.x),this.y=nS(this.y,e.y,t.y),this.z=nS(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=nS(this.x,e,t),this.y=nS(this.y,e,t),this.z=nS(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(nS(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return dS.copy(this).projectOnVector(e),this.sub(dS)}reflect(e){return this.sub(dS.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(nS(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},dS=new X,fS=new uS,Z=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return x9(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(pS.makeScale(e,t)),this}rotate(e){return x9(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(pS.makeRotation(-e)),this}translate(e,t){return x9(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(pS.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},pS=new Z,mS=new Z().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),hS=new Z().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),gS=function(){let e={enabled:!0,workingColorSpace:c9,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=_S(e.r),e.g=_S(e.g),e.b=_S(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=vS(e.r),e.g=vS(e.g),e.b=vS(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?l9:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[c9]:{primaries:t,whitePoint:r,transfer:l9,toXYZ:mS,fromXYZ:hS,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:s9},outputColorSpaceConfig:{drawingBufferColorSpace:s9}},[s9]:{primaries:t,whitePoint:r,transfer:u9,toXYZ:mS,fromXYZ:hS,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:s9}}}),e}();function _S(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function vS(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var yS,bS=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{yS===void 0&&(yS=g9(`canvas`)),yS.width=e.width,yS.height=e.height;let t=yS.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=yS}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=g9(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=_S(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(_S(t[e]/255)*255):t[e]=_S(t[e]);return{data:t,width:e.width,height:e.height}}return J(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},xS=0,SS=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:xS++}),this.uuid=tS(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(CS(r[t].image)):e.push(CS(r[t]))}else e=CS(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function CS(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?bS.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(J(`Texture: Unable to serialize Texture.`),{})}var wS=0,TS=new X,ES=class e extends w9{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=px,i=px,a=vx,o=bx,s=l5,c=xx,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:wS++}),this.uuid=tS(),this.name=``,this.source=new SS(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new lS(0,0),this.repeat=new lS(1,1),this.center=new lS(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Z,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(TS).x}get height(){return this.source.getSize(TS).y}get depth(){return this.source.getSize(TS).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){J(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?J(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case fx:e.x-=Math.floor(e.x);break;case px:e.x=e.x<0?0:1;break;case mx:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case fx:e.y-=Math.floor(e.y);break;case px:e.y=e.y<0?0:1;break;case mx:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};ES.DEFAULT_IMAGE=null,ES.DEFAULT_MAPPING=300,ES.DEFAULT_ANISOTROPY=1;var eC=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=nS(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=e.elements,o=a[0],s=a[4],c=a[8],l=a[1],u=a[5],d=a[9],f=a[2],p=a[6],m=a[10];if(Math.abs(s-l)<.01&&Math.abs(c-f)<.01&&Math.abs(d-p)<.01){if(Math.abs(s+l)<.1&&Math.abs(c+f)<.1&&Math.abs(d+p)<.1&&Math.abs(o+u+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let e=(o+1)/2,a=(u+1)/2,h=(m+1)/2,g=(s+l)/4,_=(c+f)/4,v=(d+p)/4;return e>a&&e>h?e<.01?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=g/n,i=_/n):a>h?a<.01?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(a),n=g/r,i=v/r):h<.01?(r=n=.707106781,i=0):(i=Math.sqrt(h),n=_/i,r=v/i),this.set(n,r,i,t),this}let h=Math.sqrt((p-d)*(p-d)+(c-f)*(c-f)+(l-s)*(l-s));return Math.abs(h)<.001&&(h=1),this.x=(p-d)/h,this.y=(c-f)/h,this.z=(l-s)/h,this.w=Math.acos((o+u+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=nS(this.x,e.x,t.x),this.y=nS(this.y,e.y,t.y),this.z=nS(this.z,e.z,t.z),this.w=nS(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=nS(this.x,e,t),this.y=nS(this.y,e,t),this.z=nS(this.z,e,t),this.w=nS(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(nS(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},tC=class extends w9{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:vx,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new eC(0,0,e,t),this.scissorTest=!1,this.viewport=new eC(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new ES({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:vx,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++){let i=this.textures[r],a=i.images?i.images[0]:i.image;a.width=e,a.height=t,a.depth=n,i.isData3DTexture!==!0&&(i.isArrayTexture=a.depth>1)}let r=this._depthTexture;this.textures.length===0&&r!==null&&r.renderTarget===this&&(r.image.width=e,r.image.height=t,r.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new SS(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},nC=class extends tC{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},rC=class extends ES{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=hx,this.minFilter=hx,this.wrapR=px,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},iC=class extends ES{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=hx,this.minFilter=hx,this.wrapR=px,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},aC=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1)):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2)),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/oC.setFromMatrixColumn(e,0).length(),i=1/oC.setFromMatrixColumn(e,1).length(),a=1/oC.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(cC,e,lC)}lookAt(e,t,n){let r=this.elements;return fC.subVectors(e,t),fC.lengthSq()===0&&(fC.z=1),fC.normalize(),uC.crossVectors(n,fC),uC.lengthSq()===0&&(Math.abs(n.z)===1?fC.x+=1e-4:fC.z+=1e-4,fC.normalize(),uC.crossVectors(n,fC)),uC.normalize(),dC.crossVectors(fC,uC),r[0]=uC.x,r[4]=dC.x,r[8]=fC.x,r[1]=uC.y,r[5]=dC.y,r[9]=fC.y,r[2]=uC.z,r[6]=dC.z,r[10]=fC.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],ee=r[2],k=r[6],A=r[10],te=r[14],j=r[3],ne=r[7],re=r[11],M=r[15];return i[0]=a*x+o*T+s*ee+c*j,i[4]=a*S+o*E+s*k+c*ne,i[8]=a*C+o*D+s*A+c*re,i[12]=a*w+o*O+s*te+c*M,i[1]=l*x+u*T+d*ee+f*j,i[5]=l*S+u*E+d*k+f*ne,i[9]=l*C+u*D+d*A+f*re,i[13]=l*w+u*O+d*te+f*M,i[2]=p*x+m*T+h*ee+g*j,i[6]=p*S+m*E+h*k+g*ne,i[10]=p*C+m*D+h*A+g*re,i[14]=p*w+m*O+h*te+g*M,i[3]=_*x+v*T+y*ee+b*j,i[7]=_*S+v*E+y*k+b*ne,i[11]=_*C+v*D+y*A+b*re,i[15]=_*w+v*O+y*te+b*M,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,ee=_*O-v*D+y*E+b*T-x*w+S*C;if(ee===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let k=1/ee;return e[0]=(o*O-s*D+c*E)*k,e[1]=(r*D-n*O-i*E)*k,e[2]=(m*S-h*x+g*b)*k,e[3]=(d*x-u*S-f*b)*k,e[4]=(s*T-a*O-c*w)*k,e[5]=(t*O-r*T+i*w)*k,e[6]=(h*y-p*S-g*v)*k,e[7]=(l*S-d*y+f*v)*k,e[8]=(a*D-o*T+c*C)*k,e[9]=(n*T-t*D-i*C)*k,e[10]=(p*x-m*y+g*_)*k,e[11]=(u*y-l*x-f*_)*k,e[12]=(o*w-a*E-s*C)*k,e[13]=(t*E-n*w+r*C)*k,e[14]=(m*v-p*b-h*_)*k,e[15]=(l*b-u*v+d*_)*k,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=oC.set(r[0],r[1],r[2]).length(),o=oC.set(r[4],r[5],r[6]).length(),s=oC.set(r[8],r[9],r[10]).length();i<0&&(a=-a),sC.copy(this);let c=1/a,l=1/o,u=1/s;return sC.elements[0]*=c,sC.elements[1]*=c,sC.elements[2]*=c,sC.elements[4]*=l,sC.elements[5]*=l,sC.elements[6]*=l,sC.elements[8]*=u,sC.elements[9]*=u,sC.elements[10]*=u,t.setFromRotationMatrix(sC),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=p9,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=p9,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},oC=new X,sC=new aC,cC=new X(0,0,0),lC=new X(1,1,1),uC=new X,dC=new X,fC=new X,pC=new aC,mC=new uS,hC=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(nS(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-nS(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(nS(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-nS(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(nS(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-nS(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:J(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return pC.makeRotationFromQuaternion(e),this.setFromRotationMatrix(pC,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return mC.setFromEuler(this),this.setFromQuaternion(mC,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};hC.DEFAULT_ORDER=`XYZ`;var gC=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},_C=0,vC=new X,yC=new uS,bC=new aC,xC=new X,SC=new X,CC=new X,wC=new uS,TC=new X(1,0,0),EC=new X(0,1,0),ew=new X(0,0,1),tw={type:`added`},nw={type:`removed`},rw={type:`childadded`,child:null},iw={type:`childremoved`,child:null},aw=!0,ow=!0,sw=class e extends w9{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:_C++}),this.uuid=tS(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new X,n=new hC,r=new uS,i=new X(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new aC},normalMatrix:{value:new Z}}),this.matrix=new aC,this.matrixWorld=new aC,this.matrixAutoUpdate=aw,this.matrixWorldAutoUpdate=ow,this.matrixWorldNeedsUpdate=!1,this.layers=new gC,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return yC.setFromAxisAngle(e,t),this.quaternion.multiply(yC),this}rotateOnWorldAxis(e,t){return yC.setFromAxisAngle(e,t),this.quaternion.premultiply(yC),this}rotateX(e){return this.rotateOnAxis(TC,e)}rotateY(e){return this.rotateOnAxis(EC,e)}rotateZ(e){return this.rotateOnAxis(ew,e)}translateOnAxis(e,t){return vC.copy(e).applyQuaternion(this.quaternion),this.position.add(vC.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(TC,e)}translateY(e){return this.translateOnAxis(EC,e)}translateZ(e){return this.translateOnAxis(ew,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(bC.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?xC.copy(e):xC.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),SC.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?bC.lookAt(SC,xC,this.up):bC.lookAt(xC,SC,this.up),this.quaternion.setFromRotationMatrix(bC),r&&(bC.extractRotation(r.matrixWorld),yC.setFromRotationMatrix(bC),this.quaternion.premultiply(yC.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?Y(`Object3D.add: object can't be added as a child of itself.`,e):e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(tw),rw.child=e,this.dispatchEvent(rw),rw.child=null):Y(`Object3D.add: object not an instance of THREE.Object3D.`,e),this}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(nw),iw.child=e,this.dispatchEvent(iw),iw.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),bC.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),bC.multiply(e.parent.matrixWorld)),e.applyMatrix4(bC),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(tw),rw.child=e,this.dispatchEvent(rw),rw.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(SC,e,CC),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(SC,wC,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,r.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(r.count=this.count),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(r.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return x9(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),aw}static set DEFAULT_MATRIX_AUTO_UPDATE(e){x9(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),aw=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return x9(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),ow}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){x9(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),ow=e}};sw.DEFAULT_UP=new X(0,1,0);var cw=class extends sw{constructor(){super(),this.isGroup=!0,this.type=`Group`}},lw={type:`move`},uw=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new cw,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new cw,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new X,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new X),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new cw,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new X,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new X,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n))!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this}));o!==null&&((r=t.getPose(e.targetRaySpace,n))===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(lw)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new cw;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},dw={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},fw={h:0,s:0,l:0},pw={h:0,s:0,l:0};function mw(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var hw=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){return t===void 0&&n===void 0?e&&e.isColor?this.copy(e):typeof e==`number`?this.setHex(e):typeof e==`string`&&this.setStyle(e):this.setRGB(e,t,n),this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=s9){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,gS.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=gS.workingColorSpace){return this.r=e,this.g=t,this.b=n,gS.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=gS.workingColorSpace){if(e=rS(e,1),t=nS(t,0,1),n=nS(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=mw(i,r,e+1/3),this.g=mw(i,r,e),this.b=mw(i,r,e-1/3)}return gS.colorSpaceToWorking(this,r),this}setStyle(e,t=s9){function n(t){t!==void 0&&parseFloat(t)<1&&J(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:J(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);J(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=s9){let n=dw[e.toLowerCase()];return n===void 0?J(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=_S(e.r),this.g=_S(e.g),this.b=_S(e.b),this}copyLinearToSRGB(e){return this.r=vS(e.r),this.g=vS(e.g),this.b=vS(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=s9){return gS.workingToColorSpace(gw.copy(this),e),Math.round(nS(gw.r*255,0,255))*65536+Math.round(nS(gw.g*255,0,255))*256+Math.round(nS(gw.b*255,0,255))}getHexString(e=s9){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=gS.workingColorSpace){gS.workingToColorSpace(gw.copy(this),t);let n=gw.r,r=gw.g,i=gw.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=gS.workingColorSpace){return gS.workingToColorSpace(gw.copy(this),t),e.r=gw.r,e.g=gw.g,e.b=gw.b,e}getStyle(e=s9){gS.workingToColorSpace(gw.copy(this),e);let t=gw.r,n=gw.g,r=gw.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(fw),this.setHSL(fw.h+e,fw.s+t,fw.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(fw),e.getHSL(pw),fw.s===0&&(fw.h=pw.h),pw.s===0&&(pw.h=fw.h);let n=iS(fw.h,pw.h,t),r=iS(fw.s,pw.s,t),i=iS(fw.l,pw.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},gw=new hw;hw.NAMES=dw;var _w=class extends sw{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new hC,this.environmentIntensity=1,this.environmentRotation=new hC,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},vw=new X,yw=new X,bw=new X,xw=new X,Sw=new X,Cw=new X,ww=new X,Tw=new X,Ew=new X,eT=new X,tT=new eC,nT=new eC,rT=new eC,iT=class e{constructor(e=new X,t=new X,n=new X){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),vw.subVectors(e,t),r.cross(vw);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){vw.subVectors(r,t),yw.subVectors(n,t),bw.subVectors(e,t);let a=vw.dot(vw),o=vw.dot(yw),s=vw.dot(bw),c=yw.dot(yw),l=yw.dot(bw),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,xw)!==null&&xw.x>=0&&xw.y>=0&&xw.x+xw.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,xw)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,xw.x),s.addScaledVector(a,xw.y),s.addScaledVector(o,xw.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return tT.setScalar(0),nT.setScalar(0),rT.setScalar(0),tT.fromBufferAttribute(e,t),nT.fromBufferAttribute(e,n),rT.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(tT,i.x),a.addScaledVector(nT,i.y),a.addScaledVector(rT,i.z),a}static isFrontFacing(e,t,n,r){return vw.subVectors(n,t),yw.subVectors(e,t),vw.cross(yw).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return vw.subVectors(this.c,this.b),yw.subVectors(this.a,this.b),vw.cross(yw).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;Sw.subVectors(r,n),Cw.subVectors(i,n),Tw.subVectors(e,n);let s=Sw.dot(Tw),c=Cw.dot(Tw);if(s<=0&&c<=0)return t.copy(n);Ew.subVectors(e,r);let l=Sw.dot(Ew),u=Cw.dot(Ew);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(Sw,a);eT.subVectors(e,i);let f=Sw.dot(eT),p=Cw.dot(eT);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(Cw,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return ww.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(ww,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(Sw,a).addScaledVector(Cw,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},aT=class{constructor(e=new X(1/0,1/0,1/0),t=new X(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(sT.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(sT.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=sT.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,sT):sT.fromBufferAttribute(r,t),sT.applyMatrix4(e.matrixWorld),this.expandByPoint(sT);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),cT.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),cT.copy(e.boundingBox)),cT.applyMatrix4(e.matrixWorld),this.union(cT)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return!e.isEmpty()&&(this.clampPoint(e.center,sT),sT.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(hT),gT.subVectors(this.max,hT),lT.subVectors(e.a,hT),uT.subVectors(e.b,hT),dT.subVectors(e.c,hT),!bT(yT,lT,uT,dT,gT)))return!1;fT.subVectors(uT,lT),pT.subVectors(dT,uT),mT.subVectors(lT,dT);let t=[0,-fT.z,fT.y,0,-pT.z,pT.y,0,-mT.z,mT.y,fT.z,0,-fT.x,pT.z,0,-pT.x,mT.z,0,-mT.x,-fT.y,fT.x,0,-pT.y,pT.x,0,-mT.y,mT.x,0];return bT(t,lT,uT,dT,gT)?(_T.crossVectors(fT,pT),t=[_T.x,_T.y,_T.z],bT(t,lT,uT,dT,gT)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,sT).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(sT).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(oT[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),oT[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),oT[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),oT[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),oT[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),oT[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),oT[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),oT[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(oT)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},oT=[new X,new X,new X,new X,new X,new X,new X,new X],sT=new X,cT=new aT,lT=new X,uT=new X,dT=new X,fT=new X,pT=new X,mT=new X,hT=new X,gT=new X,_T=new X,vT=new X,yT=[1,0,0,0,1,0,0,0,1];function bT(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){vT.fromArray(e,a);let o=i.x*Math.abs(vT.x)+i.y*Math.abs(vT.y)+i.z*Math.abs(vT.z),s=t.dot(vT),c=n.dot(vT),l=r.dot(vT);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var xT=new X,ST=new lS,CT=0,wT=class extends w9{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:CT++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=f9,this.updateRanges=[],this.gpuType=e5,this.version=0,this._normalizationScale=e===void 0?void 0:oS(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)ST.fromBufferAttribute(this,t),ST.applyMatrix3(e),this.setXY(t,ST.x,ST.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)xT.fromBufferAttribute(this,t),xT.applyMatrix3(e),this.setXYZ(t,xT.x,xT.y,xT.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)xT.fromBufferAttribute(this,t),xT.applyMatrix4(e),this.setXYZ(t,xT.x,xT.y,xT.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)xT.fromBufferAttribute(this,t),xT.applyNormalMatrix(e),this.setXYZ(t,xT.x,xT.y,xT.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)xT.fromBufferAttribute(this,t),xT.transformDirection(e),this.setXYZ(t,xT.x,xT.y,xT.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?sS(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?cS(e,this.array):Math.round(e*t)}},TT=class extends wT{constructor(e,t,n){super(new Uint16Array(e),t,n)}},ET=class extends wT{constructor(e,t,n){super(new Uint32Array(e),t,n)}},eE=class extends wT{constructor(e,t,n){super(new Float32Array(e),t,n)}},tE=new aT,nE=new X,rE=new X,iE=class{constructor(e=new X,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?tE.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?e.makeEmpty():(e.set(this.center,this.center),e.expandByScalar(this.radius)),e}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;nE.subVectors(e,this.center);let t=nE.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(nE,n/e),this.radius+=n}return this}union(e){return e.isEmpty()||(this.isEmpty()?this.copy(e):this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(rE.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(nE.copy(e.center).add(rE)),this.expandByPoint(nE.copy(e.center).sub(rE)))),this}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},aE=0,oE=new aC,sE=new sw,cE=new X,lE=new aT,uE=new aT,dE=new X,fE=new X,pE=new X,mE=class e extends w9{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:aE++}),this.uuid=tS(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(m9(e)?ET:TT)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new Z().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return oE.makeRotationFromQuaternion(e),this.applyMatrix4(oE),this}rotateX(e){return oE.makeRotationX(e),this.applyMatrix4(oE),this}rotateY(e){return oE.makeRotationY(e),this.applyMatrix4(oE),this}rotateZ(e){return oE.makeRotationZ(e),this.applyMatrix4(oE),this}translate(e,t,n){return oE.makeTranslation(e,t,n),this.applyMatrix4(oE),this}scale(e,t,n){return oE.makeScale(e,t,n),this.applyMatrix4(oE),this}lookAt(e){return sE.lookAt(e),sE.updateMatrix(),this.applyMatrix4(sE.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(cE).negate(),this.translate(cE.x,cE.y,cE.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new eE(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&J(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new aT);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)Y(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new X(-1/0,-1/0,-1/0),new X(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];lE.setFromBufferAttribute(n),this.morphTargetsRelative?(fE.addVectors(this.boundingBox.min,lE.min),pE.addVectors(this.boundingBox.max,lE.max),this.boundingBox.expandByPoint(fE),this.boundingBox.expandByPoint(pE)):(this.boundingBox.expandByPoint(lE.min),this.boundingBox.expandByPoint(lE.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Y(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new iE);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)Y(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new X,1/0);else if(e){let n=this.boundingSphere.center;if(lE.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];uE.setFromBufferAttribute(n),this.morphTargetsRelative?(fE.addVectors(lE.min,uE.min),pE.addVectors(lE.max,uE.max),lE.expandByPoint(fE),lE.expandByPoint(pE)):(lE.expandByPoint(uE.min),lE.expandByPoint(uE.max))}lE.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)dE.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(dE));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)dE.fromBufferAttribute(a,t),o&&(cE.fromBufferAttribute(e,t),dE.add(cE)),r=Math.max(r,n.distanceToSquared(dE))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&Y(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Y(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new wT(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new X,s[e]=new X;let l=new X,u=new X,d=new X,f=new lS,p=new lS,m=new lS,h=new X,g=new X;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=Math.min(e.count,r+i);t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new X,b=new X,x=new X,S=new X;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),y.lengthSq()===0&&(Math.abs(S.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(S,y).normalize()),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new wT(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new X,i=new X,a=new X,o=new X,s=new X,c=new X,l=new X,u=new X;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)dE.fromBufferAttribute(e,t),dE.normalize(),e.setXYZ(t,dE.x,dE.y,dE.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new wT(a,r,i)}if(this.index===null)return J(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},hE=new X,gE=new X,_E=new Z,vE=class{constructor(e=new X(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=hE.subVectors(n,t).cross(gE.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(hE),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||_E.getNormalMatrix(e),r=this.coplanarPoint(hE).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},yE=0,bE=class extends w9{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:yE++}),this.uuid=tS(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new hw(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=d9,this.stencilZFail=d9,this.stencilZPass=d9,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){J(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?J(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new hw().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new vE().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new lS().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new lS().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},xE=new X,SE=new X,CE=new X,wE=new X,TE=class{constructor(e=new X,t=new X(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,xE)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=xE.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(xE.copy(this.origin).addScaledVector(this.direction,t),xE.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){SE.copy(e).add(t).multiplyScalar(.5),CE.copy(t).sub(e).normalize(),wE.copy(this.origin).sub(SE);let i=e.distanceTo(t)*.5,a=-this.direction.dot(CE),o=wE.dot(this.direction),s=-wE.dot(CE),c=wE.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(SE).addScaledVector(CE,d),f}intersectSphere(e,t){if(e.radius<0)return null;xE.subVectors(e.center,this.origin);let n=xE.dot(this.direction),r=xE.dot(xE)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,xE)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,ee,k,A,te,j;if(y>=b&&y>=x?(w=s,D=u,k=p,j=g,s>=0?(S=c,C=l,T=d,E=f,O=m,ee=h,A=_,te=v):(S=l,C=c,T=f,E=d,O=h,ee=m,A=v,te=_)):b>=x?(w=c,D=d,k=m,j=_,c>=0?(S=l,C=s,T=f,E=u,O=h,ee=p,A=v,te=g):(S=s,C=l,T=u,E=f,O=p,ee=h,A=g,te=v)):(w=l,D=f,k=h,j=v,l>=0?(S=s,C=c,T=u,E=d,O=p,ee=m,A=g,te=_):(S=c,C=s,T=d,E=u,O=m,ee=p,A=_,te=g)),w===0)return null;let ne=S/w,re=C/w,M=1/w,ie=T-ne*D,ae=E-re*D,oe=O-ne*k,se=ee-re*k,ce=A-ne*j,le=te-re*j,ue=ce*se-le*oe,de=ie*le-ae*ce,fe=oe*ae-se*ie;if(r){if(ue<0||de<0||fe<0)return null}else if((ue<0||de<0||fe<0)&&(ue>0||de>0||fe>0))return null;let pe=ue+de+fe;if(pe===0)return null;let me=M*(ue*D+de*k+fe*j);return(pe>0?me<0:me>0)?null:this.at(me/pe,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},EE=class extends bE{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new hw(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new hC,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},eD=new aC,tD=new TE,nD=new iE,rD=new X,iD=new X,aD=new X,oD=new X,sD=new X,cD=new X,lD=new X,uD=new lS,dD=new lS,fD=new lS,pD=new eC,mD=new eC,hD=new X,gD=new X,_D=class extends sw{constructor(e=new mE,t=new EE){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){return this.getVertexAttribute(`position`,e,t)}getVertexAttribute(e,t,n){let r=this.geometry,i=r.attributes[e],a=r.morphAttributes[e],o=r.morphTargetsRelative;n.fromBufferAttribute(i,t);let s=this.morphTargetInfluences;if(a&&s){mD.setScalar(0);for(let e=0,r=a.length;e<r;e++){let r=s[e];r!==0&&(pD.fromBufferAttribute(a[e],t),o?mD.addScaledVector(pD,r):mD.addScaledVector(pD.sub(n),r))}n.add(mD)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),nD.copy(n.boundingSphere),nD.applyMatrix4(i),tD.copy(e.ray).recast(e.near),nD.containsPoint(tD.origin)===!1&&(tD.intersectSphere(nD,rD)===null||tD.origin.distanceToSquared(rD)>(e.far-e.near)**2)||(eD.copy(i).invert(),tD.copy(e.ray).applyMatrix4(eD),(n.boundingBox===null||tD.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,tD)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=yD(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=yD(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=yD(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=yD(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function vD(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;gD.copy(s),gD.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(gD);return c<n.near||c>n.far?null:{distance:c,point:gD.clone(),object:e}}function yD(e,t,n,r,i,a,o,s,c,l){e.getVertexAttribute(`position`,s,iD),e.getVertexAttribute(`position`,c,aD),e.getVertexAttribute(`position`,l,oD);let u=vD(e,t,n,r,iD,aD,oD,hD);if(u){let t=new X;iT.getBarycoord(hD,iD,aD,oD,t),i&&(e.getVertexAttribute(`uv`,s,uD),e.getVertexAttribute(`uv`,c,dD),e.getVertexAttribute(`uv`,l,fD),u.uv=new lS().addScaledVector(uD,t.x).addScaledVector(dD,t.y).addScaledVector(fD,t.z)),a&&(e.getVertexAttribute(`uv1`,s,uD),e.getVertexAttribute(`uv1`,c,dD),e.getVertexAttribute(`uv1`,l,fD),u.uv1=new lS().addScaledVector(uD,t.x).addScaledVector(dD,t.y).addScaledVector(fD,t.z)),o&&(e.getVertexAttribute(`normal`,s,sD),e.getVertexAttribute(`normal`,c,cD),e.getVertexAttribute(`normal`,l,lD),u.normal=new X().addScaledVector(sD,t.x).addScaledVector(cD,t.y).addScaledVector(lD,t.z),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let n={a:s,b:c,c:l,normal:new X,materialIndex:0};iT.getNormal(iD,aD,oD,n.normal),u.face=n,u.barycoord=t}return u}var bD=class extends ES{constructor(e=null,t=1,n=1,r,i,a,o,s,c=hx,l=hx,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},xD=new iE,SD=new lS(.5,.5),CD=new X,wD=class{constructor(e=new vE,t=new vE,n=new vE,r=new vE,i=new vE,a=new vE){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=p9,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),xD.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),xD.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(xD)}intersectsSprite(e){return xD.center.set(0,0,0),xD.radius=.7071067811865476+SD.distanceTo(e.center),xD.applyMatrix4(e.matrixWorld),this.intersectsSphere(xD)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(CD.x=r.normal.x>0?e.max.x:e.min.x,CD.y=r.normal.y>0?e.max.y:e.min.y,CD.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(CD)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},TD=new aC,ED=class e{constructor(){this.coordinateSystem=p9,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];TD.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new wD),n[e].setFromProjectionMatrix(TD,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new wD),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},eO=class extends bE{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new hw(0xffffff),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},tO=new X,nO=new X,rO=new aC,iO=new TE,aO=new iE,oO=new X,sO=new X,cO=class extends sw{constructor(e=new mE,t=new eO){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)tO.fromBufferAttribute(t,e-1),nO.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=tO.distanceTo(nO);e.setAttribute(`lineDistance`,new eE(n,1))}else J(`Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),aO.copy(n.boundingSphere),aO.applyMatrix4(r),aO.radius+=i,e.ray.intersectsSphere(aO)===!1)return;rO.copy(r).invert(),iO.copy(e.ray).applyMatrix4(rO);let o=i/r.getMaxScaleOnAxis(),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=lO(this,e,iO,s,n,r,i);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=lO(this,e,iO,s,i,a,r-1);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=lO(this,e,iO,s,i,i+1,i);n&&t.push(n)}if(this.isLineLoop){let i=lO(this,e,iO,s,r-1,n,r-1);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function lO(e,t,n,r,i,a,o){let s=e.geometry.attributes.position;if(tO.fromBufferAttribute(s,i),nO.fromBufferAttribute(s,a),n.distanceSqToSegment(tO,nO,oO,sO)>r)return;oO.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(oO);if(!(c<t.near||c>t.far))return{distance:c,point:sO.clone().applyMatrix4(e.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:e}}var uO=new X,dO=new X,fO=class extends cO{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type=`LineSegments`}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let e=0,r=t.count;e<r;e+=2)uO.fromBufferAttribute(t,e),dO.fromBufferAttribute(t,e+1),n[e]=e===0?0:n[e-1],n[e+1]=n[e]+uO.distanceTo(dO);e.setAttribute(`lineDistance`,new eE(n,1))}else J(`LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}},pO=class extends bE{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new hw(0xffffff),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},mO=new aC,hO=new TE,gO=new iE,_O=new X,vO=class extends sw{constructor(e=new mE,t=new pO){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),gO.copy(n.boundingSphere),gO.applyMatrix4(r),gO.radius+=i,e.ray.intersectsSphere(gO)===!1)return;mO.copy(r).invert(),hO.copy(e.ray).applyMatrix4(mO);let o=i/r.getMaxScaleOnAxis(),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);_O.fromBufferAttribute(l,n),yO(_O,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)_O.fromBufferAttribute(l,a),yO(_O,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function yO(e,t,n,r,i,a,o){let s=hO.distanceSqToPoint(e);if(s<n){let n=new X;hO.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var bO=class extends ES{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},xO=class extends ES{constructor(e,t,n=Ex,r,i,a,o=hx,s=hx,c,l=u5,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new SS(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},SO=class extends xO{constructor(e,t=Ex,n=301,r,i,a=hx,o=hx,s,c=u5){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},CO=class extends ES{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},wO=class e extends mE{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new eE(c,3)),this.setAttribute(`normal`,new eE(l,3)),this.setAttribute(`uv`,new eE(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new X;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},TO=class e extends mE{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new eE(p,3)),this.setAttribute(`normal`,new eE(m,3)),this.setAttribute(`uv`,new eE(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},EO=class e extends mE{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new X,d=new X,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new eE(p,3)),this.setAttribute(`normal`,new eE(m,3)),this.setAttribute(`uv`,new eE(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};function ek(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(nk(i))i.isRenderTargetTexture?(J(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(nk(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function tk(e){let t={};for(let n=0;n<e.length;n++){let r=ek(e[n]);for(let e in r)t[e]=r[e]}return t}function nk(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function rk(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function ik(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:gS.workingColorSpace}var ak={clone:ek,merge:tk},ok=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,sk=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,ck=class extends bE{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ok,this.fragmentShader=sk,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ek(e.uniforms),this.uniformsGroups=rk(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new hw().setHex(r.value);break;case`v2`:this.uniforms[n].value=new lS().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new X().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new eC().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new Z().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new aC().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},lk=class extends ck{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},uk=class extends bE{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=o9,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},dk=class extends bE{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function fk(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function pk(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var mk=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},hk=class extends mk{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:r9,endingEnd:r9}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case i9:i=e,o=2*t-n;break;case a9:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case i9:a=e,s=2*n-t;break;case a9:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},gk=class extends mk{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},_k=class extends mk{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},vk=class extends mk{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=xk(n,t,g,y,r);i[p]=yk(x,o,_,b,m)}return i}};function yk(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function bk(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function xk(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=yk(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=bk(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var Sk=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=fk(t,this.TimeBufferType),this.values=fk(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:fk(e.times,Array),values:fk(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),pk(e.settings)&&(n.settings={inTangents:fk(e.settings.inTangents,Array),outTangents:fk(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new _k(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new gk(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new hk(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new vk(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case E7:t=this.InterpolantFactoryMethodDiscrete;break;case e9:t=this.InterpolantFactoryMethodLinear;break;case t9:t=this.InterpolantFactoryMethodSmooth;break;case n9:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return J(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return E7;case this.InterpolantFactoryMethodLinear:return e9;case this.InterpolantFactoryMethodSmooth:return t9;case this.InterpolantFactoryMethodBezier:return n9}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;pk(this.settings)&&(Ck(this.settings.inTangents,e),Ck(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;pk(this.settings)&&(wk(this.settings.inTangents,e),wk(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Y(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(Y(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){Y(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){Y(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&h9(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){Y(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===t9,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,pk(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function Ck(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function wk(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}Sk.prototype.ValueTypeName=``,Sk.prototype.TimeBufferType=Float32Array,Sk.prototype.ValueBufferType=Float32Array,Sk.prototype.DefaultInterpolation=e9;var Tk=class extends Sk{constructor(e,t,n){super(e,t,n)}};Tk.prototype.ValueTypeName=`bool`,Tk.prototype.ValueBufferType=Array,Tk.prototype.DefaultInterpolation=E7,Tk.prototype.InterpolantFactoryMethodLinear=void 0,Tk.prototype.InterpolantFactoryMethodSmooth=void 0;var Ek=class extends Sk{constructor(e,t,n,r){super(e,t,n,r)}};Ek.prototype.ValueTypeName=`color`;var eA=class extends Sk{constructor(e,t,n,r){super(e,t,n,r)}};eA.prototype.ValueTypeName=`number`;var tA=class extends mk{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)uS.slerpFlat(i,0,a,c-o,a,c,s);return i}},nA=class extends Sk{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new tA(this.times,this.values,this.getValueSize(),e)}};nA.prototype.ValueTypeName=`quaternion`,nA.prototype.InterpolantFactoryMethodSmooth=void 0;var rA=class extends Sk{constructor(e,t,n){super(e,t,n)}};rA.prototype.ValueTypeName=`string`,rA.prototype.ValueBufferType=Array,rA.prototype.DefaultInterpolation=E7,rA.prototype.InterpolantFactoryMethodLinear=void 0,rA.prototype.InterpolantFactoryMethodSmooth=void 0;var iA=class extends Sk{constructor(e,t,n,r){super(e,t,n,r)}};iA.prototype.ValueTypeName=`vector`;var aA=new X,oA=new uS,sA=new X,cA=class extends sw{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new aC,this.projectionMatrix=new aC,this.projectionMatrixInverse=new aC,this.coordinateSystem=p9,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(aA,oA,sA),sA.x===1&&sA.y===1&&sA.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(aA,oA,sA.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let r=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(aA,oA,sA),sA.x===1&&sA.y===1&&sA.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(aA,oA,sA.set(1,1,1)).invert(),r}clone(){return new this.constructor().copy(this)}},lA=new X,uA=new lS,dA=new lS,fA=class extends cA{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=eS*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(E9*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return eS*2*Math.atan(Math.tan(E9*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){lA.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(lA.x,lA.y).multiplyScalar(-e/lA.z),lA.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(lA.x,lA.y).multiplyScalar(-e/lA.z)}getViewSize(e,t){return this.getViewBounds(e,uA,dA),t.subVectors(dA,uA)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(E9*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},pA=class extends cA{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},mA=-90,hA=1,gA=class extends sw{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new fA(mA,hA,e,t);r.layers=this.layers,this.add(r);let i=new fA(mA,hA,e,t);i.layers=this.layers,this.add(i);let a=new fA(mA,hA,e,t);a.layers=this.layers,this.add(a);let o=new fA(mA,hA,e,t);o.layers=this.layers,this.add(o);let s=new fA(mA,hA,e,t);s.layers=this.layers,this.add(s);let c=new fA(mA,hA,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},_A=class extends fA{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},vA=RegExp(`[\\[\\]\\.:\\/]`,`g`),yA=`[^\\[\\]\\.:\\/]`,bA=`((?:WC+[\\/:])*)`.replace(`WC`,yA),xA=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,yA),SA=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,yA),CA=RegExp(`^`+bA+`([^\\[\\]:\\/]+)?`+xA+SA+`$`),wA=[`material`,`materials`,`bones`,`map`],TA=[`__proto__`,`constructor`,`prototype`],EA=class{constructor(e,t,n){let r=n||ej.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},ej=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(vA,``)}static parseTrackName(e){let t=CA.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);wA.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){J(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(TA.includes(r)||TA.includes(n.objectIndex)||TA.includes(i)||TA.includes(a)){Y(`PropertyBinding: Can not bind to unsafe property for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){Y(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){Y(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){Y(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){Y(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){Y(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){Y(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){Y(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){Y(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){Y(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){Y(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}if(o[a]===void 0){Y(`PropertyBinding: Trying to update property index for track: `+this.path+` but it wasn't found.`,t);return}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};function tj(e,t,n,r){let i=nj(r);switch(n){case s5:return e*t;case f5:case p5:return e*t/i.components*i.byteLength;case m5:case h5:return e*t*2/i.components*i.byteLength;case c5:return e*t*3/i.components*i.byteLength;case l5:case g5:return e*t*4/i.components*i.byteLength;case _5:case v5:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case y5:case b5:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case S5:case w5:return Math.max(e,16)*Math.max(t,8)/4;case x5:case C5:return Math.max(e,8)*Math.max(t,8)/2;case T5:case E5:case t7:case n7:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case e7:case r7:case i7:case a7:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case o7:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case s7:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case c7:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case l7:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case u7:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case d7:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case f7:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case p7:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case m7:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case h7:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case g7:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case _7:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case v7:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case y7:case b7:case x7:return Math.ceil(e/4)*Math.ceil(t/4)*16;case S7:case C7:return Math.ceil(e/4)*Math.ceil(t/4)*8;case w7:case T7:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function nj(e){switch(e){case xx:case Sx:return{byteLength:1,components:1};case wx:case Cx:case t5:return{byteLength:2,components:1};case n5:case r5:return{byteLength:2,components:4};case Ex:case Tx:case e5:return{byteLength:4,components:1};case a5:case o5:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}ej.Composite=EA,ej.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},ej.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},ej.prototype.GetterByBindingType=[ej.prototype._getValue_direct,ej.prototype._getValue_array,ej.prototype._getValue_arrayElement,ej.prototype._getValue_toArray],ej.prototype.SetterByBindingTypeAndVersioning=[[ej.prototype._setValue_direct,ej.prototype._setValue_direct_setNeedsUpdate,ej.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ej.prototype._setValue_array,ej.prototype._setValue_array_setNeedsUpdate,ej.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ej.prototype._setValue_arrayElement,ej.prototype._setValue_arrayElement_setNeedsUpdate,ej.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ej.prototype._setValue_fromArray,ej.prototype._setValue_fromArray_setNeedsUpdate,ej.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`188`}})),typeof window<`u`&&(window.__THREE__?J(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`188`);function rj(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function ij(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let a=n.array,o=n.updateRanges;if(e.bindBuffer(r,t),o.length===0)e.bufferSubData(r,0,a);else{o.sort(i);let t=0;for(let e=1;e<o.length;e++){let n=o[t],r=o[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,o[t]=r)}o.length=t+1;for(let t=0,n=o.length;t<n;t++){let n=o[t];e.bufferSubData(r,n.start*a.BYTES_PER_ELEMENT,a,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e,t){return e.start-t.start}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}}}var aj={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},oj=class extends nC{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new bO(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new wO(5,5,5),i=new ck({name:`CubemapFromEquirect`,uniforms:ek(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new _D(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=vx),new gA(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},sj=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new gA(1,10,null),this._boxMesh=new _D(new wO(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=dj(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=uj(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=dj(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=uj(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function cj(e,t,n){return new oj(e,{minFilter:bx,generateMipmaps:t,type:t5,colorSpace:c9,depthBuffer:n})}function lj(e,t,n){return new ck({name:e,uniforms:t,vertexShader:aj.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function uj(e){return lj(e+`EquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function dj(e){return lj(e+`CubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var fj=256,pj=256,mj=512,hj=class{constructor(e){this._cubeMapGenerator=new sj(e,`BackgroundBlur`),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let r=t*9-1,i=(r<0?Math.max(r+1,0):2**r)/64,a=Math.min(Math.max(aS(6/i),16),fj),o=Math.min(2*a,pj),s=2/o,c=2/a,l=Math.max(Math.sqrt(Math.max(i*i-c*c/3-s*s/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=cj(a,!1,!1),n.texture.minFilter=vx);let u=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=gj());let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(l*l),d.level.value=Math.log2(u.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*l/s):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,n=e.mapping===301||e.mapping===302?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(aS(n),pj),mj);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=cj(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function gj(){return lj(`BackgroundBlur`,{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var Q={common:{diffuse:{value:new hw(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new Z},alphaMap:{value:null},alphaMapTransform:{value:new Z},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Z}},envmap:{envMap:{value:null},envMapRotation:{value:new Z},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Z}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Z}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Z},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Z},normalScale:{value:new lS(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Z},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Z}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Z}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Z}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new hw(0xffffff)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new hw(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Z},alphaTest:{value:0},uvTransform:{value:new Z}},sprite:{diffuse:{value:new hw(0xffffff)},opacity:{value:1},center:{value:new lS(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Z},alphaMap:{value:null},alphaMapTransform:{value:new Z},alphaTest:{value:0}}},_j={basic:{uniforms:tk([Q.common,Q.specularmap,Q.envmap,Q.aomap,Q.lightmap,Q.fog]),vertexShader:aj.meshbasic_vert,fragmentShader:aj.meshbasic_frag},lambert:{uniforms:tk([Q.common,Q.specularmap,Q.envmap,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.fog,Q.lights,{emissive:{value:new hw(0)},envMapIntensity:{value:1}}]),vertexShader:aj.meshlambert_vert,fragmentShader:aj.meshlambert_frag},phong:{uniforms:tk([Q.common,Q.specularmap,Q.envmap,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.fog,Q.lights,{emissive:{value:new hw(0)},specular:{value:new hw(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:aj.meshphong_vert,fragmentShader:aj.meshphong_frag},standard:{uniforms:tk([Q.common,Q.envmap,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.roughnessmap,Q.metalnessmap,Q.fog,Q.lights,{emissive:{value:new hw(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:aj.meshphysical_vert,fragmentShader:aj.meshphysical_frag},toon:{uniforms:tk([Q.common,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.gradientmap,Q.fog,Q.lights,{emissive:{value:new hw(0)}}]),vertexShader:aj.meshtoon_vert,fragmentShader:aj.meshtoon_frag},matcap:{uniforms:tk([Q.common,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.fog,{matcap:{value:null}}]),vertexShader:aj.meshmatcap_vert,fragmentShader:aj.meshmatcap_frag},points:{uniforms:tk([Q.points,Q.fog]),vertexShader:aj.points_vert,fragmentShader:aj.points_frag},dashed:{uniforms:tk([Q.common,Q.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:aj.linedashed_vert,fragmentShader:aj.linedashed_frag},depth:{uniforms:tk([Q.common,Q.displacementmap]),vertexShader:aj.depth_vert,fragmentShader:aj.depth_frag},normal:{uniforms:tk([Q.common,Q.bumpmap,Q.normalmap,Q.displacementmap,{opacity:{value:1}}]),vertexShader:aj.meshnormal_vert,fragmentShader:aj.meshnormal_frag},sprite:{uniforms:tk([Q.sprite,Q.fog]),vertexShader:aj.sprite_vert,fragmentShader:aj.sprite_frag},background:{uniforms:{uvTransform:{value:new Z},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:aj.background_vert,fragmentShader:aj.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Z}},vertexShader:aj.backgroundCube_vert,fragmentShader:aj.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:aj.cube_vert,fragmentShader:aj.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:aj.equirect_vert,fragmentShader:aj.equirect_frag},distance:{uniforms:tk([Q.common,Q.displacementmap,{referencePosition:{value:new X},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:aj.distance_vert,fragmentShader:aj.distance_frag},shadow:{uniforms:tk([Q.lights,Q.fog,{color:{value:new hw(0)},opacity:{value:1}}]),vertexShader:aj.shadow_vert,fragmentShader:aj.shadow_frag}};_j.physical={uniforms:tk([_j.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Z},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Z},clearcoatNormalScale:{value:new lS(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Z},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Z},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Z},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Z},sheen:{value:0},sheenColor:{value:new hw(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Z},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Z},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Z},transmissionSamplerSize:{value:new lS},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Z},attenuationDistance:{value:0},attenuationColor:{value:new hw(0)},specularColor:{value:new hw(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Z},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Z},anisotropyVector:{value:new lS},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Z}}]),vertexShader:aj.meshphysical_vert,fragmentShader:aj.meshphysical_frag};var vj={r:0,b:0,g:0},yj=new aC,bj=new Z;bj.set(-1,0,0,0,1,0,0,0,1);function xj(e,t,n,r,i,a){let o=new hw(0),s=i===!0?0:1,c,l,u=null,d=0,f=null,p=new WeakMap,m=null;function h(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=n.mapping;n=(r===301||r===302||r===303||r===304)&&e.backgroundBlurriness>0&&n.isPMREMTexture===!1?g(e):t.get(n)}return n}function g(t){let n=t.background,r=p.get(t);r===void 0&&(r={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){r.texture.removeEventListener(`dispose`,r.onTextureDispose),r.texture=null,r.renderTarget.dispose(),r.renderTarget=null}},p.set(t,r));let i=t.backgroundBlurriness;if(r.texture!==n||r.version!==n.pmremVersion||r.blurriness!==i){let t=n.image;if(!(t&&(n.isCubeTexture===!0?t.length===6&&t.includes(void 0)===!1:t.height>0)))return null;m===null&&(m=new hj(e)),r.renderTarget=m.fromTexture(n,i,r.renderTarget),r.texture!==n&&(r.texture!==null&&r.texture.removeEventListener(`dispose`,r.onTextureDispose),n.addEventListener(`dispose`,r.onTextureDispose),r.texture=n),r.version=n.pmremVersion,r.blurriness=i}return r.renderTarget.texture}function _(t,r){t.getRGB(vj,ik(e)),n.buffers.color.setClear(vj.r,vj.g,vj.b,r,a)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,_(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,_(o,s)},render:function(t){let r=!1,i=h(t);i===null?_(o,s):i&&i.isColor&&(_(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=h(n);i&&i.isCubeTexture?(l===void 0&&(l=new _D(new wO(1,1,1),new ck({name:`BackgroundCubeMaterial`,uniforms:ek(_j.backgroundCube.uniforms),vertexShader:_j.backgroundCube.vertexShader,fragmentShader:_j.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(yj.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(bj),l.material.toneMapped=gS.getTransfer(i.colorSpace)!==u9,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new _D(new TO(2,2),new ck({name:`BackgroundMaterial`,uniforms:ek(_j.background.uniforms),vertexShader:_j.background.vertexShader,fragmentShader:_j.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=gS.getTransfer(i.colorSpace)!==u9,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))},dispose:function(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),p=new WeakMap,m!==null&&(m.dispose(),m=null)}}}function Sj(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=d(null),a=i,o=!1;function s(){return e.createVertexArray()}function c(t){return e.bindVertexArray(t)}function l(t){return e.deleteVertexArray(t)}function u(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let c=e.isInstancedMesh===!0?e.id:0,l=o[c];l===void 0&&(l={},o[c]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let f=u[a];return f===void 0&&(f=d(s()),u[a]=f),f}function d(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function f(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function p(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function m(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function h(e){g(e,0)}function g(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function _(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function v(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function y(n,r,i,a){m();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)g(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)h(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)v(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)g(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)h(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)v(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}_()}function b(){x(),o=!0,a!==i&&(a=i,c(a.object))}function x(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,r,i,s,l){let d=!1,m=u(n,s,i,r);a!==m&&(a=m,c(a.object)),(d=f(n,s,i,l))&&p(n,s,i,l),l!==null&&t.update(l,e.ELEMENT_ARRAY_BUFFER),(d||o)&&(o=!1,y(n,r,i,s),l!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(l).buffer))},reset:b,resetDefaultState:x,dispose:function(){b();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)l(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)l(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)l(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)l(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:m,enableAttribute:h,disableUnusedAttributes:_}}function Cj(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function wj(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(J(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&J(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&J(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function Tj(e){let t=this,n=null,r=0,i=!1,a=!1,o=new vE,s=new Z,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var Ej=256,eM=3,tM=20,nM=256,rM=16,iM=3,aM=new X,oM=new hw,sM=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new sj(e,`PMREM`),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=aM}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(oM));let h=new gA(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Ej,aS(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?Ej:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=cj(e,!1,!1),n=Math.log2(e)-eM;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=cj(t,!0,e)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=cM(),this._integrationMaterial=lM());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/rM);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-iM)a.roughness.value=s,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(nM*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=uM());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._cubeMapGenerator.render(e,0,n),r.envMap.value=e.texture,this._cubeMapGenerator.render(i,0,n)}};function cM(){return lj(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${nM}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function lM(){return lj(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:rM}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function uM(){return lj(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${tM}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function dM(e){let t=new WeakMap,n=new WeakMap,r=null;function i(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return o(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new oj(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,c),o(i.texture,n.mapping)}return null}}}return n}function a(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new sM(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||o&&c&&s(c)?(r===null&&(r=new sM(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,l),i.texture):null}}}return t}function o(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function s(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function c(e){let n=e.target;n.removeEventListener(`dispose`,c);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function l(e){let t=e.target;t.removeEventListener(`dispose`,l);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(e,t=!1){return e==null?null:t?a(e):i(e)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function fM(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&x9(`WebGLRenderer: `+e+` extension not supported.`),t}}}function pM(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.count-1:n.count,s=new(r.count>=65535?ET:TT)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}}}function mM(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function hM(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:Y(`WebGLInfo: Unknown draw mode:`,r)}}}}function gM(e,t,n){let r=new WeakMap,i=new eC;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],p=0;e===!0&&(p=1),n===!0&&(p=2),a===!0&&(p=3);let m=o.attributes.position.count*p,h=1;m>t.maxTextureSize&&(h=Math.ceil(m/t.maxTextureSize),m=t.maxTextureSize);let g=new Float32Array(m*h*4*u),_=new rC(g,m,h,u);_.type=e5,_.needsUpdate=!0;let v=p*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=m*h*4*t;for(let t=0;t<r.count;t++){let s=t*v;e===!0&&(i.fromBufferAttribute(r,t),g[d+s+0]=i.x,g[d+s+1]=i.y,g[d+s+2]=i.z,g[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),g[d+s+4]=i.x,g[d+s+5]=i.y,g[d+s+6]=i.z,g[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),g[d+s+8]=i.x,g[d+s+9]=i.y,g[d+s+10]=i.z,g[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:_,size:new lS(m,h)},r.set(o,d);function f(){_.dispose(),r.delete(o),o.removeEventListener(`dispose`,f)}o.addEventListener(`dispose`,f)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function _M(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var vM={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function yM(e,t,n,r,i,a){let o=new nC(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new mE;u.setAttribute(`position`,new eE([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new eE([0,2,0,0,2,0],2));let d=new lk({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new _D(u,d),p=new pA(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1,x=performance.now();this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new nC(t,n,{type:t5,depthBuffer:!1,stencilBuffer:!1}),c=new nC(t,n,{type:t5,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new xO(t,n),a===!0&&(l.format=d5,l.type=i5)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e){e.toneMapping=_,g=!0;let t=performance.now(),n=(t-x)/1e3;x=t;let r=o,i=s;for(let t=0;t<y.length;t++){let a=y[t];a.enabled!==!1&&(a.render(e,i,r,n),a.needsSwap!==!1&&(r=i,i=i===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},gS.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=vM[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=r.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),u.dispose(),d.dispose()}}var bM=new ES,xM=new xO(1,1),SM=new SO(1),CM=new rC,wM=new iC,TM=new bO,EM=[],eN=[],tN=new Float32Array(16),nN=new Float32Array(9),rN=new Float32Array(4);function iN(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=EM[i];if(a===void 0&&(a=new Float32Array(i),EM[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function aN(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function oN(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function sN(e,t){let n=eN[t];n===void 0&&(n=new Int32Array(t),eN[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function cN(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function lN(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(aN(n,t))return;e.uniform2fv(this.addr,t),oN(n,t)}}function uN(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(aN(n,t))return;e.uniform3fv(this.addr,t),oN(n,t)}}function dN(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(aN(n,t))return;e.uniform4fv(this.addr,t),oN(n,t)}}function fN(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(aN(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),oN(n,t)}else{if(aN(n,r))return;rN.set(r),e.uniformMatrix2fv(this.addr,!1,rN),oN(n,r)}}function pN(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(aN(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),oN(n,t)}else{if(aN(n,r))return;nN.set(r),e.uniformMatrix3fv(this.addr,!1,nN),oN(n,r)}}function mN(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(aN(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),oN(n,t)}else{if(aN(n,r))return;tN.set(r),e.uniformMatrix4fv(this.addr,!1,tN),oN(n,r)}}function hN(e,t){let n=this.cache;t=Number(t),n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function gN(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(aN(n,t))return;e.uniform2iv(this.addr,t),oN(n,t)}}function _N(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(aN(n,t))return;e.uniform3iv(this.addr,t),oN(n,t)}}function vN(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(aN(n,t))return;e.uniform4iv(this.addr,t),oN(n,t)}}function yN(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function bN(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(aN(n,t))return;e.uniform2uiv(this.addr,t),oN(n,t)}}function xN(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(aN(n,t))return;e.uniform3uiv(this.addr,t),oN(n,t)}}function SN(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(aN(n,t))return;e.uniform4uiv(this.addr,t),oN(n,t)}}function CN(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function wN(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?CN(xM):bM,n.setTexture2D(t||a,i)}function TN(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||wM,i)}function EN(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?CN(SM):TM,n.setTextureCube(t||a,i)}function eP(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||CM,i)}function tP(e){switch(e){case 5126:return cN;case 35664:return lN;case 35665:return uN;case 35666:return dN;case 35674:return fN;case 35675:return pN;case 35676:return mN;case 5124:case 35670:return hN;case 35667:case 35671:return gN;case 35668:case 35672:return _N;case 35669:case 35673:return vN;case 5125:return yN;case 36294:return bN;case 36295:return xN;case 36296:return SN;case 35678:case 36198:case 36298:case 36306:case 35682:return wN;case 35679:case 36299:case 36307:return TN;case 35680:case 36300:case 36308:case 36293:return EN;case 36289:case 36303:case 36311:case 36292:return eP}}function nP(e,t){e.uniform1fv(this.addr,t)}function rP(e,t){let n=iN(t,this.size,2);e.uniform2fv(this.addr,n)}function iP(e,t){let n=iN(t,this.size,3);e.uniform3fv(this.addr,n)}function aP(e,t){let n=iN(t,this.size,4);e.uniform4fv(this.addr,n)}function oP(e,t){let n=iN(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function sP(e,t){let n=iN(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function cP(e,t){let n=iN(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function lP(e,t){e.uniform1iv(this.addr,t)}function uP(e,t){e.uniform2iv(this.addr,t)}function dP(e,t){e.uniform3iv(this.addr,t)}function fP(e,t){e.uniform4iv(this.addr,t)}function pP(e,t){e.uniform1uiv(this.addr,t)}function mP(e,t){e.uniform2uiv(this.addr,t)}function hP(e,t){e.uniform3uiv(this.addr,t)}function gP(e,t){e.uniform4uiv(this.addr,t)}function _P(e,t,n){let r=this.cache,i=t.length,a=sN(n,i),o;aN(r,a)||(e.uniform1iv(this.addr,a),oN(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?CN(xM):bM;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function vP(e,t,n){let r=this.cache,i=t.length,a=sN(n,i);aN(r,a)||(e.uniform1iv(this.addr,a),oN(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||wM,a[e])}function yP(e,t,n){let r=this.cache,i=t.length,a=sN(n,i),o;aN(r,a)||(e.uniform1iv(this.addr,a),oN(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?CN(SM):TM;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function bP(e,t,n){let r=this.cache,i=t.length,a=sN(n,i);aN(r,a)||(e.uniform1iv(this.addr,a),oN(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||CM,a[e])}function xP(e){switch(e){case 5126:return nP;case 35664:return rP;case 35665:return iP;case 35666:return aP;case 35674:return oP;case 35675:return sP;case 35676:return cP;case 5124:case 35670:return lP;case 35667:case 35671:return uP;case 35668:case 35672:return dP;case 35669:case 35673:return fP;case 5125:return pP;case 36294:return mP;case 36295:return hP;case 36296:return gP;case 35678:case 36198:case 36298:case 36306:case 35682:return _P;case 35679:case 36299:case 36307:return vP;case 35680:case 36300:case 36308:case 36293:return yP;case 36289:case 36303:case 36311:case 36292:return bP}}var SP=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=tP(t.type)}},CP=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=xP(t.type)}},wP=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},TP=/(\w+)(\])?(\[|\.)?/g;function EP(e,t){e.seq.push(t),e.map[t.id]=t}function eF(e,t,n){let r=e.name,i=r.length;for(TP.lastIndex=0;;){let a=TP.exec(r),o=TP.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){EP(n,l===void 0?new SP(s,e,t):new CP(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new wP(s),EP(n,e)),n=e}}}var tF=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);eF(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function nF(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var rF=37297,iF=0;function aF(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var oF=new Z;function sF(e){gS._getMatrix(oF,gS.workingColorSpace,e);let t=`mat3( ${oF.elements.map(e=>e.toFixed(4))} )`;switch(gS.getTransfer(e)){case l9:return[t,`LinearTransferOETF`];case u9:return[t,`sRGBTransferOETF`];default:return J(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function cF(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+aF(e.getShaderSource(t),r)}return i}function lF(e,t){let n=sF(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}var uF={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function dF(e,t){let n=uF[t];return n===void 0?(J(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var fF=new X;function pF(){return gS.getLuminanceCoefficients(fF),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${fF.x.toFixed(4)}, ${fF.y.toFixed(4)}, ${fF.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function mF(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(_F).join(`
`)}function hF(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function gF(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function _F(e){return e!==``}function vF(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function yF(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var bF=/^[ \t]*#include +<([\w\d./]+)>/gm;function xF(e){return e.replace(bF,SF)}function SF(e,t){let n=aj[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return xF(n)}var CF=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function wF(e){return e.replace(CF,TF)}function TF(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function EF(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var eI={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function tI(e){return eI[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var nI={302:`ENVMAP_MODE_REFRACTION`};function rI(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:nI[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var iI={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function aI(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:iI[e.combine]||`ENVMAP_BLENDING_NONE`}function oI(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=tI(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=rI(n),d=aI(n),f=mF(n),p=hF(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(_F).join(`
`)).length>0&&(h+=`
`),(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(_F).join(`
`)).length>0&&(g+=`
`)):(h=[EF(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(_F).join(`
`),g=[EF(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:aj.tonemapping_pars_fragment,n.toneMapping===0?``:dF(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,aj.colorspace_pars_fragment,lF(`linearToOutputTexel`,n.outputColorSpace),pF(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(_F).join(`
`)),o=xF(o),o=vF(o,n),o=yF(o,n),s=xF(s),s=vF(s,n),s=yF(s,n),o=wF(o),s=wF(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=nF(i,i.VERTEX_SHADER,v),x=nF(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=cF(i,b,`vertex`),n=cF(i,x,`fragment`);Y(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):J(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new tF(i,m),w=gF(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,rF)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=iF++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var sI=0,cI=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new lI(e),t.set(e,n)),n}},lI=class{constructor(e){this.id=sI++,this.code=e,this.usedTimes=0}};function uI(e){return e===1030||e===37490||e===36285}function dI(e,t,n,r,i,a){let o=new gC,s=new cI,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function h(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}return{getParameters:function(i,o,l,u,m,h){let g=u.fog,_=m.geometry,v=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,b=t.get(i.envMap||v,y),x=f[i.type],S=r.precision;i.precision!==null&&(S=r.getMaxPrecision(i.precision))!==i.precision&&J(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,S,`instead.`);let C=_.morphAttributes.position||_.morphAttributes.normal||_.morphAttributes.color,w=C===void 0?0:C.length,T=0,E,D,O,ee;if(_.morphAttributes.position!==void 0&&(T=1),_.morphAttributes.normal!==void 0&&(T=2),_.morphAttributes.color!==void 0&&(T=3),x){let e=_j[x];E=e.vertexShader,D=e.fragmentShader}else{E=i.vertexShader,D=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),O=e.id,ee=t.id}let k=e.getRenderTarget(),A=e.state.buffers.depth.getReversed(),te=m.isInstancedMesh===!0,j=m.isBatchedMesh===!0,ne=!!i.map,re=!!i.matcap,M=!!b,ie=M&&b.isPMREMTexture===!0,ae=!!i.aoMap,oe=!!i.lightMap,se=!!i.bumpMap&&i.wireframe===!1,ce=!!i.normalMap,le=!!i.displacementMap,ue=!!i.emissiveMap,de=!!i.metalnessMap,fe=!!i.roughnessMap,pe=i.anisotropy>0,me=i.clearcoat>0,he=i.diffuseRoughness>0,ge=i.dispersion>0,_e=i.retroreflectivity>0,ve=i.iridescence>0,ye=i.sheen>0,N=i.transmission>0,be=pe&&!!i.anisotropyMap,xe=me&&!!i.clearcoatMap,Se=me&&!!i.clearcoatNormalMap,Ce=me&&!!i.clearcoatRoughnessMap,we=he&&!!i.diffuseRoughnessMap,P=ve&&!!i.iridescenceMap,Te=ve&&!!i.iridescenceThicknessMap,Ee=ye&&!!i.sheenColorMap,et=ye&&!!i.sheenRoughnessMap,F=!!i.specularMap,tt=!!i.specularColorMap,I=!!i.specularIntensityMap,L=N&&!!i.transmissionMap,nt=N&&!!i.thicknessMap,rt=!!i.gradientMap,it=!!i.alphaMap,at=i.alphaTest>0,ot=!!i.alphaHash,st=!!i.extensions,ct=0;i.toneMapped&&(k===null||k.isXRRenderTarget===!0)&&(ct=e.toneMapping);let lt=ie?b.isCompressedCubeTexture?b.image[0].mipmaps:b.mipmaps:null,ut={shaderID:x,shaderType:i.type,shaderName:i.name,vertexShader:E,fragmentShader:D,defines:i.defines,customVertexShaderID:O,customFragmentShaderID:ee,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:S,batching:j,batchingColor:j&&m._colorsTexture!==null,instancing:te,instancingColor:te&&m.instanceColor!==null,instancingMorph:te&&m.morphTexture!==null,outputColorSpace:k===null?e.outputColorSpace:k.isXRRenderTarget===!0?k.texture.colorSpace:gS.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:ne,matcap:re,envMap:M,envMapMode:M&&b.mapping,envMapPMREM:ie,envMapMaxLod:ie?lt.length-1:null,envMapSize:ie?lt[0].width:null,aoMap:ae,lightMap:oe,bumpMap:se,normalMap:ce,displacementMap:le,emissiveMap:ue,normalMapObjectSpace:ce&&i.normalMapType===1,normalMapTangentSpace:ce&&i.normalMapType===0,packedNormalMap:ce&&i.normalMapType===0&&uI(i.normalMap.format),metalnessMap:de,roughnessMap:fe,anisotropy:pe,anisotropyMap:be,clearcoat:me,clearcoatMap:xe,clearcoatNormalMap:Se,clearcoatRoughnessMap:Ce,diffuseRoughness:he,diffuseRoughnessMap:we,dispersion:ge,retroreflection:_e,iridescence:ve,iridescenceMap:P,iridescenceThicknessMap:Te,sheen:ye,sheenColorMap:Ee,sheenRoughnessMap:et,specularMap:F,specularColorMap:tt,specularIntensityMap:I,transmission:N,transmissionMap:L,thicknessMap:nt,gradientMap:rt,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:it,alphaTest:at,alphaHash:ot,combine:i.combine,mapUv:ne&&p(i.map.channel),aoMapUv:ae&&p(i.aoMap.channel),lightMapUv:oe&&p(i.lightMap.channel),bumpMapUv:se&&p(i.bumpMap.channel),normalMapUv:ce&&p(i.normalMap.channel),displacementMapUv:le&&p(i.displacementMap.channel),emissiveMapUv:ue&&p(i.emissiveMap.channel),metalnessMapUv:de&&p(i.metalnessMap.channel),roughnessMapUv:fe&&p(i.roughnessMap.channel),anisotropyMapUv:be&&p(i.anisotropyMap.channel),clearcoatMapUv:xe&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:Se&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ce&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:we&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:P&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:Te&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:Ee&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:et&&p(i.sheenRoughnessMap.channel),specularMapUv:F&&p(i.specularMap.channel),specularColorMapUv:tt&&p(i.specularColorMap.channel),specularIntensityMapUv:I&&p(i.specularIntensityMap.channel),transmissionMapUv:L&&p(i.transmissionMap.channel),thicknessMapUv:nt&&p(i.thicknessMap.channel),alphaMapUv:it&&p(i.alphaMap.channel),vertexTangents:!!_.attributes.tangent&&(ce||pe),vertexNormals:!!_.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!_.attributes.color&&_.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!_.attributes.uv&&(ne||it),fog:!!g,useFog:i.fog===!0,fogExp2:!!g&&g.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||_.attributes.normal===void 0&&ce===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:A,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:_.attributes.position!==void 0,morphTargets:_.morphAttributes.position!==void 0,morphNormals:_.morphAttributes.normal!==void 0,morphColors:_.morphAttributes.color!==void 0,morphTargetsCount:w,morphTextureStride:T,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:ct,decodeVideoTexture:ne&&i.map.isVideoTexture===!0&&gS.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:ue&&i.emissiveMap.isVideoTexture===!0&&gS.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:st&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(st&&i.extensions.multiDraw===!0||j)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return ut.vertexUv1s=c.has(1),ut.vertexUv2s=c.has(2),ut.vertexUv3s=c.has(3),c.clear(),ut},getProgramCacheKey:function(e){let t=[];if(e.shaderID?t.push(e.shaderID):(t.push(e.customVertexShaderID),t.push(e.customFragmentShaderID)),e.defines!==void 0)for(let n in e.defines)t.push(n),t.push(e.defines[n]);return e.isRawShaderMaterial===!1&&(m(t,e),h(t,e)),t.push(e.customProgramCacheKey),t.join()},getUniforms:function(e){let t=f[e.type],n;if(t){let e=_j[t];n=ak.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=u.get(n);return r===void 0?(r=new oI(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){s.remove(e)},programs:l,dispose:function(){s.dispose()}}}function fI(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function pI(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function mI(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function hI(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||pI),r.length>1&&r.sort(t||mI),i.length>1&&i.sort(t||mI)}}}function gI(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new hI,e.set(t,[i])):n>=r.length?(i=new hI,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function _I(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new X,color:new hw};break;case`SpotLight`:n={position:new X,direction:new X,color:new hw,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new X,color:new hw,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new X,skyColor:new hw,groundColor:new hw};break;case`RectAreaLight`:n={color:new hw,position:new X,halfWidth:new X,halfHeight:new X}}return e[t.id]=n,n}}}function vI(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new lS};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new lS,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var yI=0;function bI(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function xI(e){let t=new _I,n=vI(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new X,a=new aC,o=new aC;return{setup:function(i){let a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0;i.sort(bI);for(let e=0,x=i.length;e<x;e++){let x=i[e],S=x.color,C=x.intensity,w=x.distance,T=null;if(x.shadow&&x.shadow.map&&(T=x.shadow.map.texture.format===1030?x.shadow.map.texture:x.shadow.map.depthTexture||x.shadow.map.texture),x.isAmbientLight)a+=S.r*C,o+=S.g*C,s+=S.b*C;else if(x.isSunLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=T;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(x.isDirectionalLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=T,r.directionalShadowMatrix[d]=x.shadow.matrix,g++}r.directional[d]=e,d++}else if(x.isSpotLight){let e=t.get(x);e.position.setFromMatrixPosition(x.matrixWorld),e.color.copy(S).multiplyScalar(C),e.distance=w,e.coneCos=Math.cos(x.angle),e.penumbraCos=Math.cos(x.angle*(1-x.penumbra)),e.decay=x.decay,r.spot[p]=e;let i=x.shadow;if(x.map&&(r.spotLightMap[y]=x.map,y++,i.updateMatrices(x),x.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,x.castShadow){let e=n.get(x);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=T,v++}p++}else if(x.isRectAreaLight){let e=t.get(x);e.color.copy(S).multiplyScalar(C),e.halfWidth.set(x.width*.5,0,0),e.halfHeight.set(0,x.height*.5,0),r.rectArea[m]=e,m++}else if(x.isPointLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),e.distance=x.distance,e.decay=x.decay,x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=T,r.pointShadowMatrix[f]=x.shadow.matrix,_++}r.point[f]=e,f++}else if(x.isHemisphereLight){let e=t.get(x);e.skyColor.copy(x.color).multiplyScalar(C),e.groundColor.copy(x.groundColor).multiplyScalar(C),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=Q.LTC_FLOAT_1,r.rectAreaLTC2=Q.LTC_FLOAT_2):(r.rectAreaLTC1=Q.LTC_HALF_1,r.rectAreaLTC2=Q.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let x=r.hash;(x.sunLength!==c||x.directionalLength!==d||x.pointLength!==f||x.spotLength!==p||x.rectAreaLength!==m||x.hemiLength!==h||x.numSunShadows!==l||x.numDirectionalShadows!==g||x.numPointShadows!==_||x.numSpotShadows!==v||x.numSpotMaps!==y)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,x.sunLength=c,x.directionalLength=d,x.pointLength=f,x.spotLength=p,x.rectAreaLength=m,x.hemiLength=h,x.numSunShadows=l,x.numDirectionalShadows=g,x.numPointShadows=_,x.numSpotShadows=v,x.numSpotMaps=y,r.version=yI++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function SI(e){let t=new xI(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function CI(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new SI(e),t.set(n,[a])):r>=i.length?(a=new SI(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var wI=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,TI=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,EI=[new X(1,0,0),new X(-1,0,0),new X(0,1,0),new X(0,-1,0),new X(0,0,1),new X(0,0,-1)],eL=[new X(0,-1,0),new X(0,-1,0),new X(0,0,1),new X(0,0,-1),new X(0,-1,0),new X(0,-1,0)],tL=new aC,nL=new X,rL=new X;function iL(e,t,n){let r=new wD,i=new lS,a=new lS,o=new eC,s=new uk,c=new dk,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new ck({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new lS},radius:{value:4}},vertexShader:wI,fragmentShader:TI}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new mE;m.setAttribute(`position`,new wT(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new _D(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(J(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){J(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){J(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new nC(i.x,i.y,{format:m5,type:t5,minFilter:vx,magFilter:vx,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new xO(i.x,i.y,e5),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=u5,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=hx,d.map.depthTexture.magFilter=hx}else l.isPointLight?(d.map=new oj(i.x),d.map.depthTexture=new SO(i.x,Ex)):(d.map=new nC(i.x,i.y),d.map.depthTexture=new xO(i.x,i.y,Ex)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=u5,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=vx,d.map.depthTexture.magFilter=vx):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=hx,d.map.depthTexture.magFilter=hx);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&0xfffffffe?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),nL.setFromMatrixPosition(l.matrixWorld),e.position.copy(nL),rL.copy(e.position),rL.add(EI[t]),e.up.copy(eL[t]),e.lookAt(rL),e.updateMatrixWorld(),n.makeTranslation(-nL.x,-nL.y,-nL.z),tL.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(tL,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new nC(i.x,i.y,{format:m5,type:t5}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)b(l[e],i,a,o,s,c)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function aL(e,t){let n=new function(){let t=!1,n=new eC,r=null,i=new eC(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?ce(e.DEPTH_TEST):le(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=C9[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?ce(e.STENCIL_TEST):le(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a={},o=new WeakMap,s={},c={},l={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new hw(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,ee=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),k=!1,A=0,te=e.getParameter(e.VERSION);te.indexOf(`WebGL`)===-1?te.indexOf(`OpenGL ES`)!==-1&&(A=parseFloat(/^OpenGL ES (\d)/.exec(te)[1]),k=A>=2):(A=parseFloat(/^WebGL (\d)/.exec(te)[1]),k=A>=1);let j=null,ne={},re=e.getParameter(e.SCISSOR_BOX),M=e.getParameter(e.VIEWPORT),ie=new eC().fromArray(re),ae=new eC().fromArray(M);function oe(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let se={};se[e.TEXTURE_2D]=oe(e.TEXTURE_2D,e.TEXTURE_2D,1),se[e.TEXTURE_CUBE_MAP]=oe(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),se[e.TEXTURE_2D_ARRAY]=oe(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),se[e.TEXTURE_3D]=oe(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),ce(e.DEPTH_TEST),r.setFunc(3),pe(!1),me(1),ce(e.CULL_FACE),fe(0);function ce(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function le(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let ue={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};ue[103]=e.MIN,ue[104]=e.MAX;let de={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function fe(t,n,r,i,a,o,s,c,l,u){if(t===0)p===!0&&(le(e.BLEND),p=!1);else if(p===!1&&(ce(e.BLEND),p=!0),t!==5){if(t!==m||u!==C){if((h!==100||v!==100)&&(e.blendEquation(e.FUNC_ADD),h=100,v=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:Y(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:Y(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:Y(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:Y(`WebGLState: Invalid blending: `,t)}g=null,_=null,y=null,b=null,x.set(0,0,0),S=0,m=t,C=u}}else a||=n,o||=r,s||=i,(n!==h||a!==v)&&(e.blendEquationSeparate(ue[n],ue[a]),h=n,v=a),(r!==g||i!==_||o!==y||s!==b)&&(e.blendFuncSeparate(de[r],de[i],de[o],de[s]),g=r,_=i,y=o,b=s),(c.equals(x)===!1||l!==S)&&(e.blendColor(c.r,c.g,c.b,l),x.copy(c),S=l),m=t,C=!1}function pe(t){w!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),w=t)}function me(t){t===0?le(e.CULL_FACE):(ce(e.CULL_FACE),t!==T&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),T=t}function he(t,n,i){t?(ce(e.POLYGON_OFFSET_FILL),(D!==n||O!==i)&&(D=n,O=i,r.getReversed()&&(n=-n,i=-i),e.polygonOffset(n,i))):le(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:ce,disable:le,bindFramebuffer:function(t,n){return t===e.FRAMEBUFFER?l[e.DRAW_FRAMEBUFFER]===n&&l[e.READ_FRAMEBUFFER]===n?!1:(e.bindFramebuffer(e.FRAMEBUFFER,n),l[e.DRAW_FRAMEBUFFER]=n,l[e.READ_FRAMEBUFFER]=n,!0):l[t]!==n&&(e.bindFramebuffer(t,n),l[t]=n,!0)},getBoundFramebuffer:function(t){return t===e.FRAMEBUFFER&&(t=e.DRAW_FRAMEBUFFER),l[t]||null},drawBuffers:function(t,n){let r=d,i=!1;if(t){(r=u.get(n))===void 0&&(r=[],u.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return f!==t&&(e.useProgram(t),f=t,!0)},setBlending:fe,setMaterial:function(t,a){t.side===2?le(e.CULL_FACE):ce(e.CULL_FACE);let o=t.side===1;a&&(o=!o),pe(o),t.blending===1&&t.transparent===!1?fe(0):fe(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),he(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?ce(e.SAMPLE_ALPHA_TO_COVERAGE):le(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:pe,setCullFace:me,setLineWidth:function(t){t!==E&&(k&&e.lineWidth(t),E=t)},setPolygonOffset:he,setScissorTest:function(t){t?ce(e.SCISSOR_TEST):le(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+ee-1),j!==t&&(e.activeTexture(t),j=t)},bindTexture:function(t,n,r){r===void 0&&(r=j===null?e.TEXTURE0+ee-1:j);let i=ne[r];i===void 0&&(i={type:void 0,texture:void 0},ne[r]=i),(i.type!==t||i.texture!==n)&&(j!==r&&(e.activeTexture(r),j=r),e.bindTexture(t,n||se[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=ne[j];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){Y(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){Y(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){Y(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){Y(`WebGLState:`,e)}},pixelStorei:function(t,n){c[t]!==n&&(e.pixelStorei(t,n),c[t]=n)},getParameter:function(t){return c[t]===void 0?e.getParameter(t):c[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=o.get(n).get(t);a[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),a[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){Y(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){Y(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){Y(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){Y(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){Y(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){Y(`WebGLState:`,e)}},scissor:function(t){ie.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ie.copy(t))},viewport:function(t){ae.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),ae.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},c={},j=null,ne={},l={},a={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new hw(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,ie.set(0,0,e.canvas.width,e.canvas.height),ae.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function oL(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new lS,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):g9(`canvas`)}function v(e,t,n){let r=1,i=Se(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),J(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&J(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function y(e){return e.type===1015&&(t.has(`OES_texture_float_linear`)===!1||t.has(`EXT_color_buffer_float`)===!1)?!1:e.generateMipmaps}function b(t){e.generateMipmap(t)}function x(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function S(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];J(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&((c=t.get(`EXT_texture_norm16`))||J(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?l9:gS.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function C(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,J(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function w(e,t){return y(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function T(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function E(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function D(e){ee(e.target)}function O(e){k(e.target)}function ee(e){e.removeEventListener(`dispose`,D),E(e),A(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function k(e){e.removeEventListener(`dispose`,O),E(e),j(e)}function A(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&te(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}function te(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}function j(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&ee(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}let ne=0;function re(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function M(t,i){let a=r.get(t);if(t.isVideoTexture&&be(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)J(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)J(`WebGLRenderer: Texture marked for update but image is incomplete`);else{fe(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function ie(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?pe(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let ae={[fx]:e.REPEAT,[px]:e.CLAMP_TO_EDGE,[mx]:e.MIRRORED_REPEAT},oe={[hx]:e.NEAREST,[gx]:e.NEAREST_MIPMAP_NEAREST,[_x]:e.NEAREST_MIPMAP_LINEAR,[vx]:e.LINEAR,[yx]:e.LINEAR_MIPMAP_NEAREST,[bx]:e.LINEAR_MIPMAP_LINEAR},se={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function ce(n,a){let o=a.magFilter,s=a.minFilter;if(a.type===1015&&a.format!==1026&&a.format!==1027&&t.has(`OES_texture_float_linear`)===!1&&((o!==1003||s!==1003&&s!==1004)&&x9(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering.`),o=hx,s=s!==1003&&s!==1006&&a.mipmaps.length>0?gx:hx),e.texParameteri(n,e.TEXTURE_WRAP_S,ae[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,ae[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,ae[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,oe[o]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,oe[s]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,se[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function le(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,D),T(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=re(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&te(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function ue(e,t,n){return Math.floor(Math.floor(e/n)/t)}function de(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=ue(n.start,r.width,4),c=ue(t.start,r.width,4);n.start<=i+1&&a===c&&ue(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function fe(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=le(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=gS.getPrimaries(gS.workingColorSpace),r=o.colorSpace===``?null:gS.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let r=v(o.image,!1,i.maxTextureSize);r=xe(o,r);let p=a.convert(o.format,o.colorSpace),m=a.convert(o.type),h=S(o.internalFormat,p,m,o.normalized,o.colorSpace,o.isVideoTexture);ce(c,o);let g,_=o.mipmaps,x=o.isVideoTexture!==!0,T=f.__version===void 0||l===!0,E=u.dataReady,D=w(o,r);if(o.isDepthTexture)h=C(o.format===d5,o.type),T&&(x?n.texStorage2D(e.TEXTURE_2D,1,h,r.width,r.height):n.texImage2D(e.TEXTURE_2D,0,h,r.width,r.height,0,p,m,null));else if(o.isDataTexture){if(_.length>0){x&&T&&n.texStorage2D(e.TEXTURE_2D,D,h,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)g=_[t],x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,m,g.data):n.texImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,p,m,g.data);o.generateMipmaps=!1}else x?(T&&n.texStorage2D(e.TEXTURE_2D,D,h,r.width,r.height),E&&de(o,r,p,m)):n.texImage2D(e.TEXTURE_2D,0,h,r.width,r.height,0,p,m,r.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){x&&T&&n.texStorage3D(e.TEXTURE_2D_ARRAY,D,h,_[0].width,_[0].height,r.depth);for(let t=0,i=_.length;t<i;t++)if(g=_[t],o.format!==1023){if(p!==null){if(x){if(E){if(o.layerUpdates.size>0){let r=tj(g.width,g.height,o.format,o.type);for(let i of o.layerUpdates){let a=g.data.subarray(i*r/g.data.BYTES_PER_ELEMENT,(i+1)*r/g.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,i,g.width,g.height,1,p,a)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,g.width,g.height,r.depth,p,g.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,h,g.width,g.height,r.depth,0,g.data,0,0)}else J(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else x?E&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,g.width,g.height,r.depth,p,m,g.data):n.texImage3D(e.TEXTURE_2D_ARRAY,t,h,g.width,g.height,r.depth,0,p,m,g.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{x&&T&&n.texStorage2D(e.TEXTURE_2D,D,h,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)g=_[t],o.format===1023?x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,m,g.data):n.texImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,p,m,g.data):p===null?J(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):x?E&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,g.data):n.compressedTexImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,g.data)}}else if(o.isDataArrayTexture){if(x){if(T&&n.texStorage3D(e.TEXTURE_2D_ARRAY,D,h,r.width,r.height,r.depth),E){if(o.layerUpdates.size>0){let t=tj(r.width,r.height,o.format,o.type);for(let i of o.layerUpdates){let a=r.data.subarray(i*t/r.data.BYTES_PER_ELEMENT,(i+1)*t/r.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,i,r.width,r.height,1,p,m,a)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,r.width,r.height,r.depth,p,m,r.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,h,r.width,r.height,r.depth,0,p,m,r.data)}else if(o.isData3DTexture)x?(T&&n.texStorage3D(e.TEXTURE_3D,D,h,r.width,r.height,r.depth),E&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,r.width,r.height,r.depth,p,m,r.data)):n.texImage3D(e.TEXTURE_3D,0,h,r.width,r.height,r.depth,0,p,m,r.data);else if(o.isFramebufferTexture){if(T){if(x)n.texStorage2D(e.TEXTURE_2D,D,h,r.width,r.height);else{let t=r.width,i=r.height;for(let r=0;r<D;r++)n.texImage2D(e.TEXTURE_2D,r,h,t,i,0,p,m,null),t>>=1,i>>=1}}}else if(o.isHTMLTexture){if(typeof e.texElementSubImage2D==`function`){let i=e.canvas,a;if(i.getAttribute(`content`)!==`drawable`&&i.setAttribute(`content`,`drawable`),r.hasAttribute(`drawable`)||r.setAttribute(`drawable`,``),r.parentNode!==i){i.appendChild(r),d.add(o),i.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},i.requestPaint();return}try{a=i.getElementImageDefaultSize(r)}catch(e){if(e.name!==`InvalidStateError`)throw e;i.requestPaint();return}let s=Math.ceil(a.width),c=Math.ceil(a.height);if(s===0||c===0)return;(T||t.__width!==s||t.__height!==c)&&(n.texImage2D(e.TEXTURE_2D,0,e.RGBA8,s,c,0,e.RGBA,e.UNSIGNED_BYTE,null),t.__width=s,t.__height=c),e.texElementSubImage2D(e.TEXTURE_2D,0,0,0,r,{width:s,height:c}),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(_.length>0){if(x&&T){let t=Se(_[0]);n.texStorage2D(e.TEXTURE_2D,D,h,t.width,t.height)}for(let t=0,r=_.length;t<r;t++)g=_[t],x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,p,m,g):n.texImage2D(e.TEXTURE_2D,t,h,p,m,g);o.generateMipmaps=!1}else if(x){if(T){let t=Se(r);n.texStorage2D(e.TEXTURE_2D,D,h,t.width,t.height)}E&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,p,m,r)}else n.texImage2D(e.TEXTURE_2D,0,h,p,m,r);y(o)&&o.mipmapsAutoUpdate===!0&&b(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function pe(t,o,s){if(o.image.length!==6)return;let c=le(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=gS.getPrimaries(gS.workingColorSpace),r=o.colorSpace===``?null:gS.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=v(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=xe(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),x=S(o.internalFormat,g,_,o.normalized,o.colorSpace),T=o.isVideoTexture!==!0,E=u.__version===void 0||c===!0,D=l.dataReady,O=w(o,h),ee;if(ce(e.TEXTURE_CUBE_MAP,o),o.isDepthTexture){if(x=C(o.format===d5,o.type),E){if(T)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,x,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,h.width,h.height,0,g,_,null)}}else if(f){T&&E&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,h.width,h.height);for(let t=0;t<6;t++){ee=m[t].mipmaps;for(let r=0;r<ee.length;r++){let i=ee[r];o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,_,i.data):g===null?J(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(ee=o.mipmaps,T&&E){ee.length>0&&O++;let t=Se(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<ee.length;r++){let i=ee[r].image[t].image;T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,_,i.data)}}else{T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,_,m[t]);for(let r=0;r<ee.length;r++){let i=ee[r];T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,_,i.image[t])}}}y(o)&&o.mipmapsAutoUpdate===!0&&b(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function me(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=S(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),N(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,ye(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function he(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=C(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;N(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,ye(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,ye(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=S(o.internalFormat,c,l,o.normalized,o.colorSpace);N(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,ye(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,ye(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function ge(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?ie(i.depthTexture,0):M(i.depthTexture,0);let u=c.__webglTexture,d=ye(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)N(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)N(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function _e(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)ge(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?ge(i.__webglFramebuffer[0],t,0):ge(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),he(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),he(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let ve=[];function ye(e){return Math.min(i.maxSamples,e.samples)}function N(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function be(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}function xe(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(gS.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&J(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):Y(`WebGLTextures: Unsupported texture color space:`,n)),t}function Se(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=ne;return e>=i.maxTextures&&J(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),ne+=1,e},this.resetTextureUnits=function(){ne=0},this.getTextureUnits=function(){return ne},this.setTextureUnits=function(e){ne=e},this.setTexture2D=M,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?fe(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?fe(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=ie,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&me(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&_e(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,O),T(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&N(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=S(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=ye(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),he(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),ce(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)me(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else me(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);y(i)?b(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),ce(c,a),me(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),y(a)&&b(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),ce(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)me(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else me(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);y(i)?b(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&_e(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(y(a)&&a.mipmapsAutoUpdate===!0){let t=x(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),b(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(N(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(ve.length=0,ve.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&ve.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,ve))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=_e,this.setupFrameBufferTexture=me,this.useMultisampledRTT=N,this.dispose=function(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?k(t):ee(t))}m.clear(),d.clear()}}function sL(e,t){return{convert:function(n,r=``){let i,a=gS.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var cL=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,lL=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,uL=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new CO(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new ck({vertexShader:cL,fragmentShader:lL,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new _D(new TO(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},dL=class extends w9{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new uL,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new lS,C=null,w=null,T=new fA;T.viewport=new eC;let E=new fA;E.viewport=new eC;let D=[T,E],O=new _A,ee=null,k=null;function A(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function te(){r.removeEventListener(`select`,A),r.removeEventListener(`selectstart`,A),r.removeEventListener(`selectend`,A),r.removeEventListener(`squeeze`,A),r.removeEventListener(`squeezestart`,A),r.removeEventListener(`squeezeend`,A),r.removeEventListener(`end`,te),r.removeEventListener(`inputsourceschange`,j);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}ee=null,k=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,M.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(S.width,S.height,!1),w!==null){let e=w.camera;e.fov=w.fov,e.zoom=w.zoom,e.updateProjectionMatrix(),w=null}n.dispatchEvent({type:`sessionend`})}function j(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function ne(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new uw,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new uw,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new uw,b[e]=t),t.getHandSpace()},this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&J(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&J(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if((r=l)!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,A),r.addEventListener(`selectstart`,A),r.addEventListener(`selectend`,A),r.addEventListener(`squeeze`,A),r.addEventListener(`squeezestart`,A),r.addEventListener(`squeezeend`,A),r.addEventListener(`end`,te),r.addEventListener(`inputsourceschange`,j),_.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?d5:u5,a=_.stencil?i5:Ex);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new nC(d.textureWidth,d.textureHeight,{format:l5,type:xx,depthTexture:new xO(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new nC(f.framebufferWidth,f.framebufferHeight,{format:l5,type:xx,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),M.setContext(r),M.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()},this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),O.near=E.near=T.near=t,O.far=E.far=T.far=n,(ee!==O.near||k!==O.far)&&(r.updateRenderState({depthNear:O.near,depthFar:O.far}),ee=O.near,k=O.far),O.layers.mask=e.layers.mask|6,T.layers.mask=O.layers.mask&-5,E.layers.mask=O.layers.mask&-3;let i=e.parent,a=O.cameras;ne(O,i);for(let e=0;e<a.length;e++)ne(a[e],i);O.projectionMatrix.copy(T.projectionMatrix),O.projectionMatrixInverse.copy(T.projectionMatrixInverse),w===null&&e.isPerspectiveCamera&&(w={camera:e,fov:e.fov,zoom:e.zoom}),function(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=eS*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}(e,O,i)},this.getCamera=function(){return O},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(O)},this.getCameraTexture=function(e){return g[e]};let re=null,M=new rj;M.setAnimationLoop(function(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==O.cameras.length&&(O.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=D[n];o===void 0&&(o=new fA,o.layers.enable(n),o.viewport=new eC,D[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(O.matrix.copy(o.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),i===!0&&O.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new CO,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}re&&re(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}),this.setAnimationLoop=function(e){re=e},this.dispose=function(){}}},fL=new aC,pL=new Z;pL.set(-1,0,0,0,1,0,0,0,1);function mL(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(fL.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(pL),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function i(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function a(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function o(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function s(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function c(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function l(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function u(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function d(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function f(e,t){t.matcap&&(e.matcap.value=t.matcap)}function p(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,ik(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,t,n,m,h){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?r(e,t):t.isMeshLambertMaterial?(r(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(r(e,t),l(e,t)):t.isMeshPhongMaterial?(r(e,t),c(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(r(e,t),u(e,t),t.isMeshPhysicalMaterial&&d(e,t,h)):t.isMeshMatcapMaterial?(r(e,t),f(e,t)):t.isMeshDepthMaterial?r(e,t):t.isMeshDistanceMaterial?(r(e,t),p(e,t)):t.isMeshNormalMaterial?r(e,t):t.isLineBasicMaterial?(i(e,t),t.isLineDashedMaterial&&a(e,t)):t.isPointsMaterial?o(e,t,n,m):t.isSpriteMaterial?s(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}}}function hL(e,t,n,r){let i={},a={};function o(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}function s(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)c(t[n],e,n,a);else c(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function c(t,n,r,i){if(u(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=p(i,!0);l(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else l(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function l(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function u(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)d(i[n],e,n)===!0&&(t=!0);return t}return d(i,r,a)}function d(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function f(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=p(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function p(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?J(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):J(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function m(t){let n=t.target;n.removeEventListener(`dispose`,m),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(e,n){let c=i[e.id];c===void 0&&(f(e),c=o(e),i[e.id]=c,e.addEventListener(`dispose`,m));let l=n.program;r.updateUBOMapping(e,l);let u=t.render.frame;a[e.id]!==u&&(s(e),a[e.id]=u)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var gL=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),_L=null;function vL(){return _L===null&&(_L=new bD(gL,16,16,m5,t5),_L.name=`DFG_LUT`,_L.minFilter=vx,_L.magFilter=vx,_L.wrapS=px,_L.wrapT=px,_L.generateMipmaps=!1,_L.needsUpdate=!0),_L}var yL=class{constructor(e={}){let{canvas:t=_9(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=xx}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([g5,h5,p5]),g=new Set([xx,Ex,wx,i5,n5,r5]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[],intensity:[]},b=null,x=null,S=[],C=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,E=!1,D=null,O=null,ee=null,k=null;this._outputColorSpace=s9;let A=0,te=0,j=null,ne=-1,re=null,M=new eC,ie=new eC,ae=null,oe=new hw(0),se=0,ce=t.width,le=t.height,ue=1,de=null,fe=null,pe=new eC(0,0,ce,le),me=new eC(0,0,ce,le),he=!1,ge=new wD,_e=new ED,ve=!1,ye=!1,N=new aC,be=new X,xe=new eC,Se={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ce=!1;function we(){return j===null?ue:1}let P=n;function Te(e,n){return t.getContext(e,n)}let Ee,et,F,tt,I,L,nt,rt,it,at,ot,st,ct,lt,ut,dt,ft,pt,mt,ht,gt,_t,vt;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r188`),t.addEventListener(`webglcontextlost`,xt,!1),t.addEventListener(`webglcontextrestored`,St,!1),t.addEventListener(`webglcontextcreationerror`,Ct,!1),P===null){let t=`webgl2`;if((P=Te(t,e))===null)throw Te(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}yt()}catch(e){throw t.removeEventListener(`webglcontextlost`,xt,!1),t.removeEventListener(`webglcontextrestored`,St,!1),t.removeEventListener(`webglcontextcreationerror`,Ct,!1),Y(`WebGLRenderer: `+e.message),e}function yt(){Ee=new fM(P),Ee.init(),gt=new sL(P,Ee),et=new wj(P,Ee,e,gt),F=new aL(P,Ee),et.reversedDepthBuffer&&d&&F.buffers.depth.setReversed(!0),O=P.createFramebuffer(),ee=P.createFramebuffer(),k=P.createFramebuffer(),tt=new hM(P),I=new fI,L=new oL(P,Ee,F,I,et,gt,tt),nt=new dM(T),rt=new ij(P),_t=new Sj(P,rt),it=new pM(P,rt,tt,_t),at=new _M(P,it,rt,_t,tt),pt=new gM(P,et,L),ut=new Tj(I),ot=new dI(T,nt,Ee,et,_t,ut),st=new mL(T,I),ct=new gI,lt=new CI(Ee),ft=new xj(T,nt,F,at,p,s),dt=new iL(T,at,et),vt=new hL(P,tt,et,F),mt=new Cj(P,Ee,tt),ht=new mM(P,Ee,tt),tt.programs=ot.programs,T.capabilities=et,T.extensions=Ee,T.properties=I,T.renderLists=ct,T.shadowMap=dt,T.state=F,T.info=tt}m!==1009&&(w=new yM(m,t.width,t.height,o,r,i));let bt=new dL(T,P);function xt(e){e.preventDefault(),y9(`WebGLRenderer: Context Lost.`),E=!0}function St(){y9(`WebGLRenderer: Context Restored.`),E=!1;let e=tt.autoReset,t=dt.enabled,n=dt.autoUpdate,r=dt.needsUpdate,i=dt.type;yt(),tt.autoReset=e,dt.enabled=t,dt.autoUpdate=n,dt.needsUpdate=r,dt.type=i}function Ct(e){Y(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function wt(e){let t=e.target;t.removeEventListener(`dispose`,wt),function(e){(function(e){let t=I.get(e).programs;t!==void 0&&(t.forEach(function(e){ot.releaseProgram(e)}),e.isShaderMaterial||e.isNodeMaterial)&&ot.releaseShaderCache(e)})(e),I.remove(e)}(t)}function Tt(e,t,n,r){D!==null&&e.isNodeMaterial&&D.setObject(r,e),ve===!0&&ut.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,un(e,t,r),e.side=0,e.needsUpdate=!0,un(e,t,r),e.side=2):un(e,t,r)}this.xr=bt,this.getContext=function(){return P},this.getContextAttributes=function(){return P.getContextAttributes()},this.forceContextLoss=function(){let e=Ee.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=Ee.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return ue},this.setPixelRatio=function(e){e!==void 0&&e!==ue&&(ue=e,this.setSize(ce,le,!1))},this.getSize=function(e){return e.set(ce,le)},this.setSize=function(e,n,r=!0){bt.isPresenting?J(`WebGLRenderer: Can't change size while VR device is presenting.`):(ce=e,le=n,t.width=Math.floor(e*ue),t.height=Math.floor(n*ue),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(ce*ue,le*ue).floor()},this.setDrawingBufferSize=function(e,n,r){ce=e,le=n,ue=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)Y(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){J(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}w.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(M)},this.getViewport=function(e){return e.copy(pe)},this.setViewport=function(e,t,n,r){e.isVector4?pe.set(e.x,e.y,e.z,e.w):pe.set(e,t,n,r),F.viewport(M.copy(pe).multiplyScalar(we()).round())},this.getScissor=function(e){return e.copy(me)},this.setScissor=function(e,t,n,r){e.isVector4?me.set(e.x,e.y,e.z,e.w):me.set(e,t,n,r),F.scissor(ie.copy(me).multiplyScalar(we()).round())},this.getScissorTest=function(){return he},this.setScissorTest=function(e){F.setScissorTest(he=e)},this.setOpaqueSort=function(e){de=e},this.setTransparentSort=function(e){fe=e},this.getClearColor=function(e){return e.copy(ft.getClearColor())},this.setClearColor=function(){ft.setClearColor(...arguments)},this.getClearAlpha=function(){return ft.getClearAlpha()},this.setClearAlpha=function(){ft.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(j!==null){let t=j.texture.format;e=h.has(t)}if(e){let e=j.texture.type,t=g.has(e),n=ft.getClearColor(),r=ft.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,P.clearBufferuiv(P.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,P.clearBufferiv(P.COLOR,0,v))}else r|=P.COLOR_BUFFER_BIT}t&&(r|=P.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=P.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&P.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),D=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,xt,!1),t.removeEventListener(`webglcontextrestored`,St,!1),t.removeEventListener(`webglcontextcreationerror`,Ct,!1),w!==null&&w.dispose(),ft.dispose(),ct.dispose(),lt.dispose(),L.dispose(),I.dispose(),nt.dispose(),at.dispose(),it.dispose(),_t.dispose(),vt.dispose(),ot.dispose(),bt.dispose(),bt.removeEventListener(`sessionstart`,en),bt.removeEventListener(`sessionend`,tn),nn.stop()},this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=Se);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=function(e,t,n,r,i){t.isScene!==!0&&(t=Se),L.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=j===null?T.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:gS.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=nt.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(h=T.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=I.get(r),b=x.state.lights;if(ve===!0&&(ye===!0||e!==re)){let t=e===re&&r.id===ne;ut.setState(r,e,t)}let S=!1,C=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?S=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==ut.numPlanes||v.numIntersection!==ut.numIntersection)?S=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===ln(x.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(C=!0):S=!0:S=!0:(S=!0,v.__version=r.version);let w=v.currentProgram;(S===!0||C===!0)&&(w=C===!0?function(e,t,n,r,i){let a=I.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=un(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}(r,t,i,s,h):un(r,t,i),D&&r.isNodeMaterial&&D.onUpdateProgram(r,w,v));let E=!1,O=!1,ee=!1,k=w.getUniforms(),A=v.uniforms;if(F.useProgram(w.program)&&(ee=O=E=!0),r.id!==ne&&(ne=r.id,O=!0),E||re!==e){F.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),k.setValue(P,`projectionMatrix`,e.projectionMatrix),k.setValue(P,`viewMatrix`,e.matrixWorldInverse);let t=k.map.cameraPosition;t!==void 0&&t.setValue(P,be.setFromMatrixPosition(e.matrixWorld)),et.logarithmicDepthBuffer&&k.setValue(P,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&k.setValue(P,`isOrthographic`,e.isOrthographicCamera===!0),re!==e&&(re=e,ee=O=!0)}if(v.needsLights&&(b.state.sunShadowMap.length>0&&k.setValue(P,`sunShadowMap`,b.state.sunShadowMap,L),b.state.directionalShadowMap.length>0&&k.setValue(P,`directionalShadowMap`,b.state.directionalShadowMap,L),b.state.spotShadowMap.length>0&&k.setValue(P,`spotShadowMap`,b.state.spotShadowMap,L),b.state.pointShadowMap.length>0&&k.setValue(P,`pointShadowMap`,b.state.pointShadowMap,L)),i.isSkinnedMesh){k.setOptional(P,i,`bindMatrix`),k.setOptional(P,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),k.setValue(P,`boneTexture`,e.boneTexture,L))}i.isBatchedMesh&&(k.setOptional(P,i,`batchingTexture`),k.setValue(P,`batchingTexture`,i._matricesTexture,L),k.setOptional(P,i,`batchingIdTexture`),k.setValue(P,`batchingIdTexture`,i._indirectTexture,L),k.setOptional(P,i,`batchingColorTexture`),i._colorsTexture!==null&&k.setValue(P,`batchingColorTexture`,i._colorsTexture,L));let te=n.morphAttributes;if((te.position!==void 0||te.normal!==void 0||te.color!==void 0)&&pt.update(i,n,w),(O||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,k.setValue(P,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(A.envMapIntensity.value=t.environmentIntensity),A.dfgLUT!==void 0&&(A.dfgLUT.value=vL()),O){if(k.setValue(P,`toneMappingExposure`,T.toneMappingExposure),v.needsLights&&function(e,t){e.ambientLightColor.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}(A,ee),a&&r.fog===!0&&st.refreshFogUniforms(A,a),st.refreshMaterialUniforms(A,r,ue,le,x.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=y,t=0;for(let n of x.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,e.intensity[t]=n.intensity,t++);for(let n in e)e[n].length=t;A.probesSH.value=e.textures,A.probesMin.value=e.min,A.probesMax.value=e.max,A.probesResolution.value=e.resolution,A.probesIntensity.value=e.intensity}tF.upload(P,R(v),A,L)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(tF.upload(P,R(v),A,L),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&k.setValue(P,`center`,i.center),k.setValue(P,`modelViewMatrix`,i.modelViewMatrix),k.setValue(P,`normalMatrix`,i.normalMatrix),k.setValue(P,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];vt.update(n,w),vt.bind(n,w)}}return w}(e,t,n,r,i);F.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=it.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;_t.setup(i,r,s,n,c);let h,g=mt;if(c!==null&&(h=rt.get(c),(g=ht).setIndex(h)),i.isMesh)r.wireframe===!0?(F.setLineWidth(r.wireframeLinewidth*we()),g.setMode(P.LINES)):g.setMode(P.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),F.setLineWidth(e*we()),i.isLineSegments?g.setMode(P.LINES):i.isLineLoop?g.setMode(P.LINE_LOOP):g.setMode(P.LINE_STRIP)}else i.isPoints?g.setMode(P.POINTS):i.isSprite&&g.setMode(P.TRIANGLES);if(i.isBatchedMesh){if(Ee.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?rt.get(c).bytesPerElement:1,o=I.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(P,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)},this.compile=function(e,t,n=null){n===null&&(n=e),D!==null&&D.renderStart(e,t,n),x=lt.get(n),x.init(t),C.push(x),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),x.setupLights(),D!==null&&D.updateLights(x.state.lightsArray),ye=this.localClippingEnabled,(ve=ut.init(this.clippingPlanes,ye))===!0&&ut.setGlobalState(this.clippingPlanes,t),D!==null&&dt.render(x.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];Tt(o,n,t,e),r.add(o)}else Tt(i,n,t,e),r.add(i)}}),x=C.pop(),D!==null&&D.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=I.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}Ee.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let Et=null;function en(){nn.stop()}function tn(){nn.start()}let nn=new rj;function rn(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)x.pushLight(e),e.castShadow&&x.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?_e:ge;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&xe.setFromMatrixPosition(e.matrixWorld).applyMatrix4(N);let i=at.update(e),a=e.material;a.visible&&b.push(e,i,a,n,xe.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?_e:ge;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=at.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),xe.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),xe.copy(e.boundingSphere.center)),xe.applyMatrix4(e.matrixWorld).applyMatrix4(N)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,xe.z,s,t)}}else a.visible&&b.push(e,i,a,n,xe.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)rn(i[e],t,n,r)}function an(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;x.setupLightsView(n),ve===!0&&ut.setGlobalState(T.clippingPlanes,n),r&&F.viewport(M.copy(r)),i.length>0&&sn(i,t,n),a.length>0&&sn(a,t,n),o.length>0&&sn(o,t,n),F.buffers.depth.setTest(!0),F.buffers.depth.setMask(!0),F.buffers.color.setMask(!0),F.setPolygonOffset(!1)}function on(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[r.id]===void 0){let e=Ee.has(`EXT_color_buffer_half_float`)||Ee.has(`EXT_color_buffer_float`);x.state.transmissionRenderTarget[r.id]=new nC(1,1,{generateMipmaps:!0,type:e?t5:xx,minFilter:bx,samples:Math.max(4,et.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:gS.workingColorSpace})}let a=x.state.transmissionRenderTarget[r.id],o=r.viewport||M;a.setSize(o.z*T.transmissionResolutionScale,o.w*T.transmissionResolutionScale);let s=T.getRenderTarget(),c=T.getActiveCubeFace(),l=T.getActiveMipmapLevel();T.setRenderTarget(a),T.getClearColor(oe),(se=T.getClearAlpha())<1&&T.setClearColor(0xffffff,.5),T.clear(),Ce&&ft.render(n);let u=T.toneMapping;T.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),x.setupLightsView(r),ve===!0&&ut.setGlobalState(T.clippingPlanes,r),sn(e,n,r),L.updateMultisampleRenderTarget(a),L.updateRenderTargetMipmap(a),Ee.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,cn(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(L.updateMultisampleRenderTarget(a),L.updateRenderTargetMipmap(a))}T.setRenderTarget(s,c,l),T.setClearColor(oe,se),d!==void 0&&(r.viewport=d),T.toneMapping=u}function sn(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&cn(o,t,n,s,l,c)}}function cn(e,t,n,r,i,a){D!==null&&i.isNodeMaterial&&D.setObject(e,i),e.onBeforeRender(T,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(T,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=2):T.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(T,t,n,r,i,a)}function ln(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function un(e,t,n){t.isScene!==!0&&(t=Se);let r=I.get(e),i=x.state.lights,a=x.state.shadowsArray,o=i.state.version,s=ot.getParameters(e,i.state,a,t,n,x.state.lightProbeGridArray),c=ot.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=nt.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,wt),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return dn(e,s),d}else s.uniforms=ot.getUniforms(e),D!==null&&e.isNodeMaterial&&D.build(e,n,s),e.onBeforeCompile(s,T),d=ot.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=ut.uniform),dn(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=ln(x.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function R(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=tF.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function dn(e,t){let n=I.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function fn(e){let t=I.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=et.textureFormatReadable(e.format),t.__typeReadable=et.textureTypeReadable(e.type)),t}nn.setAnimationLoop(function(e){Et&&Et(e)}),typeof self<`u`&&nn.setContext(self),this.setAnimationLoop=function(e){Et=e,bt.setAnimationLoop(e),e===null?nn.stop():nn.start()},bt.addEventListener(`sessionstart`,en),bt.addEventListener(`sessionend`,tn),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){Y(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(E===!0)return;D!==null&&D.renderStart(e,t);let n=bt.enabled===!0&&bt.isPresenting===!0,r=w!==null&&(j===null||n)&&w.begin(T,j);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),bt.enabled===!0&&bt.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(bt.cameraAutoUpdate===!0&&bt.updateCamera(t),t=bt.getCamera()),e.isScene===!0&&e.onBeforeRender(T,e,t,j),x=lt.get(e,C.length),x.init(t),x.state.textureUnits=L.getTextureUnits(),C.push(x),N.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?_e.setFromArrayCamera(t):ge.setFromProjectionMatrix(N,p9,t.reversedDepth),ye=this.localClippingEnabled,ve=ut.init(this.clippingPlanes,ye),b=ct.get(e,S.length),b.init(),S.push(b),this.info.render.frame++,bt.enabled===!0&&bt.isPresenting===!0){let e=T.xr.getDepthSensingMesh();e!==null&&rn(e,t,-1/0,T.sortObjects)}rn(e,t,0,T.sortObjects),b.finish(),D!==null&&D.updateLights(x.state.lightsArray),T.sortObjects===!0&&b.sort(de,fe),(Ce=bt.enabled===!1||bt.isPresenting===!1||bt.hasDepthSensing()===!1)&&ft.addToRenderList(b,e),this.info.autoReset===!0&&this.info.reset(),ve===!0&&ut.beginShadows();let i=x.state.shadowsArray;if(dt.render(i,e,t),ve===!0&&ut.endShadows(),(r&&w.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(x.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)on(n,r,e,i[t]);Ce&&ft.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];an(b,e,n,n.viewport)}}else r.length>0&&on(n,r,e,t),Ce&&ft.render(e),an(b,e,t)}j!==null&&te===0&&(L.updateMultisampleRenderTarget(j),L.updateRenderTargetMipmap(j)),r&&w.end(T),e.isScene===!0&&e.onAfterRender(T,e,t),_t.resetDefaultState(),ne=-1,re=null,C.pop(),C.length>0?(x=C[C.length-1],L.setTextureUnits(x.state.textureUnits),ve===!0&&ut.setGlobalState(T.clippingPlanes,x.state.camera)):x=null,S.pop(),b=S.length>0?S[S.length-1]:null,D!==null&&D.renderEnd()},this.getActiveCubeFace=function(){return A},this.getActiveMipmapLevel=function(){return te},this.getRenderTarget=function(){return j},this.setRenderTargetTextures=function(e,t,n){let r=I.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),I.get(e.texture).__webglTexture=t,I.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=I.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){j=e,A=t,te=n;let r=null,i=!1,a=!1;if(e){let o=I.get(e);if(o.__useDefaultFramebuffer!==void 0){F.bindFramebuffer(P.FRAMEBUFFER,o.__webglFramebuffer),M.copy(e.viewport),ie.copy(e.scissor),ae=e.scissorTest,F.viewport(M),F.scissor(ie),F.setScissorTest(ae),ne=-1;return}if(o.__webglFramebuffer===void 0)L.setupRenderTarget(e);else if(o.__hasExternalTextures)L.rebindTextures(e,I.get(e.texture).__webglTexture,I.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&I.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);L.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=I.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&L.useMultisampledRTT(e)===!1?I.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,M.copy(e.viewport),ie.copy(e.scissor),ae=e.scissorTest}else M.copy(pe).multiplyScalar(ue).round(),ie.copy(me).multiplyScalar(ue).round(),ae=he;if(n!==0&&(r=O),F.bindFramebuffer(P.FRAMEBUFFER,r)&&F.drawBuffers(e,r),F.viewport(M),F.scissor(ie),F.setScissorTest(ae),i){let r=I.get(e.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a)for(let r=0;r<e.textures.length;r++){let i=I.get(e.textures[r]);P.framebufferTextureLayer(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0+r,i.__webglTexture,n,t)}else if(e!==null&&n!==0){let t=I.get(e.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,t.__webglTexture,n)}ne=-1},this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){Y(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=I.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){let o=F.getBoundFramebuffer(P.READ_FRAMEBUFFER);F.bindFramebuffer(P.READ_FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+s);let u=fn(o);if(u.__formatReadable===!1){Y(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){Y(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&P.readPixels(t,n,r,i,gt.convert(c),gt.convert(l),a)}finally{F.bindFramebuffer(P.READ_FRAMEBUFFER,o)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=I.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){let o=F.getBoundFramebuffer(P.READ_FRAMEBUFFER);F.bindFramebuffer(P.READ_FRAMEBUFFER,c);let l=e.textures[s],u=l.format,d=l.type;e.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+s);let f=fn(l);if(f.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(f.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let p=P.createBuffer();P.bindBuffer(P.PIXEL_PACK_BUFFER,p),P.bufferData(P.PIXEL_PACK_BUFFER,a.byteLength,P.STREAM_READ),P.readPixels(t,n,r,i,gt.convert(u),gt.convert(d),0),P.bindBuffer(P.PIXEL_PACK_BUFFER,null),F.bindFramebuffer(P.READ_FRAMEBUFFER,o);let m=P.fenceSync(P.SYNC_GPU_COMMANDS_COMPLETE,0);return P.flush(),await S9(P,m,4),P.bindBuffer(P.PIXEL_PACK_BUFFER,p),P.getBufferSubData(P.PIXEL_PACK_BUFFER,0,a),P.bindBuffer(P.PIXEL_PACK_BUFFER,null),P.deleteBuffer(p),P.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;L.setTexture2D(e,0),F.activeTexture(P.TEXTURE0),P.copyTexSubImage2D(P.TEXTURE_2D,n,0,0,o,s,i,a),F.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(e.width*t),s=Math.floor(e.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=gt.convert(t.format),_=gt.convert(t.type),v;t.isData3DTexture?(L.setTexture3D(t,0),v=P.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(L.setTexture2DArray(t,0),v=P.TEXTURE_2D_ARRAY):(L.setTexture2D(t,0),v=P.TEXTURE_2D),F.activeTexture(P.TEXTURE0),F.pixelStorei(P.UNPACK_FLIP_Y_WEBGL,t.flipY),F.pixelStorei(P.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),F.pixelStorei(P.UNPACK_ALIGNMENT,t.unpackAlignment);let y=F.getParameter(P.UNPACK_ROW_LENGTH),b=F.getParameter(P.UNPACK_IMAGE_HEIGHT),x=F.getParameter(P.UNPACK_SKIP_PIXELS),S=F.getParameter(P.UNPACK_SKIP_ROWS),C=F.getParameter(P.UNPACK_SKIP_IMAGES);F.pixelStorei(P.UNPACK_ROW_LENGTH,h.width),F.pixelStorei(P.UNPACK_IMAGE_HEIGHT,h.height),F.pixelStorei(P.UNPACK_SKIP_PIXELS,l),F.pixelStorei(P.UNPACK_SKIP_ROWS,u),F.pixelStorei(P.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=I.get(e),r=I.get(t),h=I.get(n.__renderTarget),g=I.get(r.__renderTarget);F.bindFramebuffer(P.READ_FRAMEBUFFER,h.__webglFramebuffer),F.bindFramebuffer(P.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,I.get(e).__webglTexture,i,d+n),P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,I.get(t).__webglTexture,a,m+n)),P.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,P.DEPTH_BUFFER_BIT,P.NEAREST);F.bindFramebuffer(P.READ_FRAMEBUFFER,null),F.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||I.has(e)){let n=I.get(e),r=I.get(t);F.bindFramebuffer(P.READ_FRAMEBUFFER,ee),F.bindFramebuffer(P.DRAW_FRAMEBUFFER,k);for(let e=0;e<c;e++)w?P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):P.framebufferTexture2D(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,n.__webglTexture,i),T?P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):P.framebufferTexture2D(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,r.__webglTexture,a),i===0?T?P.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):P.copyTexSubImage2D(v,a,f,p,l,u,o,s):P.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,P.COLOR_BUFFER_BIT,P.NEAREST);F.bindFramebuffer(P.READ_FRAMEBUFFER,null),F.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?P.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?P.compressedTexSubImage3D(v,a,f,p,m,h.width,h.height,c,g,h.data):P.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?P.texSubImage2D(P.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?P.compressedTexSubImage2D(P.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):P.texSubImage2D(P.TEXTURE_2D,a,f,p,o,s,g,_,h);F.pixelStorei(P.UNPACK_ROW_LENGTH,y),F.pixelStorei(P.UNPACK_IMAGE_HEIGHT,b),F.pixelStorei(P.UNPACK_SKIP_PIXELS,x),F.pixelStorei(P.UNPACK_SKIP_ROWS,S),F.pixelStorei(P.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&P.generateMipmap(v),F.unbindTexture()},this.initRenderTarget=function(e){I.get(e).__webglFramebuffer===void 0&&L.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?L.setTextureCube(e,0):e.isData3DTexture?L.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?L.setTexture2DArray(e,0):L.setTexture2D(e,0),F.unbindTexture()},this.resetState=function(){A=0,te=0,j=null,F.reset(),_t.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return p9}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=gS._getDrawingBufferColorSpace(e),t.unpackColorSpace=gS._getUnpackColorSpace()}},bL=`
uniform float uTime, uBass, uMid, uHigh, uShape, uScale, uPulse;
varying vec3 tint;
varying float energy;
const float TAU=6.28318530718;
vec3 field(float a, float s, float f, float halo){
  float phase=uTime*.47+uShape;
  float spin=3.*a+1.28*sin(2.*a+phase)+phase*.94;
  float arc=spin+s*TAU+f*.25;
  float r=.97+uBass*.072 + .041*cos(5.*a+phase) + .033*sin(3.*a+uShape);
  float width=.118+.065*sin(4.*a-1.4*phase)+.044*uMid;
  float strand=width*(.45+.49*f)+halo*(.23+uHigh*.32);
  float outwards=r+strand*cos(arc);
  float height=.067*sin(3.*a+phase)+.058*cos(5.*a-1.38*phase)
    +.035*sin(8.*a+phase*2.) + strand*sin(arc)*1.14
    +uMid*.05*sin(15.*a+phase*2.+s);
  return vec3(outwards*cos(a),height,outwards*sin(a));
}
vec3 palette(float x){
  vec3 left=vec3(.03,.8,1.);
  vec3 right=vec3(.71,.23,1.);
  return mix(mix(left,vec3(.23,.28,1.),smoothstep(-.63,.04,x)),
             right,smoothstep(-.14,.62,x));
}`,xL=bL+`
attribute vec3 seeds;
void main(){
  float f=position.z;
  float halo=seeds.z;
  float a=position.x+uTime*(.087+.029*f+.091*halo)+uPulse*.12;
  vec3 p=field(a,position.y,f,halo);
  p+=vec3(seeds.x,seeds.y,sin(position.y*200.))*(.003+.014*abs(f)+.08*halo);
  vec4 eye=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*eye;
  float glint=pow(.5+.5*sin(position.x*78.+f*137.+uTime*(2.1+2.*seeds.x)),5.);
  float size=1.2+2.85*pow(abs(seeds.x),6.)+glint*(.55+uHigh*2.1);
  gl_PointSize=clamp(size*uScale*(1.+p.z*.19),1.,13.);
  tint=palette(eye.x)*(.78+.25*glint)+vec3(.23,.17,.17)*glint;
  energy=(.60+.52*glint+.29*uHigh)*(1.0-.43*halo);
}`,SL=bL+`
void main(){
  float a=position.x;
  float s=position.y;
  float f=position.z;
  vec3 p=field(a,s,f,0.);
  if(f>2.){
    // Curves from the core to points on the inner surface of the torus.
    float t=position.x;
    float end=position.y;
    p=field(end+.45*sin(3.14159*t+uTime*.16),s,0.,0.)*t;
    p.y+=sin(3.14159*t)*(.15+.18*sin(3.*end+uTime*.19));
    p.z+=.17*sin(3.14159*t);
    energy=.10+.06*sin(end*28.+uTime)+.08*uBass;
  }else{
    energy=.086+.03*sin(a*3.+uTime)+uMid*.034;
  }
  vec4 eye=modelViewMatrix*vec4(p,1.);
  tint=palette(eye.x);
  gl_Position=projectionMatrix*eye;
}`;function CL(e,t,n){let r=(n?Math.min:Math.max)(e/1672,t/941);return{cx:(e-1672*r)/2+850.5*r,cy:(t-941*r)/2+423*r,unit:116*r/.184}}function wL(e,t,n){let r=new yL({canvas:e,context:t,alpha:!0,antialias:!0,powerPreference:`low-power`});r.setClearColor(0,0);let i=new _w,a=new pA(-1,1,1,-1,.1,20);a.position.z=5;let o=new cw;i.add(o);let s=Object.fromEntries([`Time`,`Bass`,`Mid`,`High`,`Shape`,`Scale`,`Pulse`].map(e=>[`u`+e,{value:0}])),c=(e,t)=>new ck({uniforms:s,vertexShader:e,fragmentShader:t,transparent:!0,depthWrite:!1,blending:2}),l=[],u=[],d=n?12500:29e3;for(let e=0;e<d;e++){let t=e%63;l.push(Math.random()*Math.PI*2,t/63,Math.sin(t*87.67)+Math.random()*.09),u.push(Math.random()*2-1,Math.random()*2-1,e%9==0?Math.random()**2:0)}let f=new mE;f.setAttribute(`position`,new eE(l,3)),f.setAttribute(`seeds`,new eE(u,3));let p=new vO(f,c(xL,`
varying vec3 tint;
varying float energy;
void main(){
  float d=length(gl_PointCoord-.5)*2.;
  float intensity=(1.-smoothstep(.05,.9,d))*.65+exp(-d*d*7.)*.55;
  gl_FragColor=vec4(tint,energy*intensity);
}`));p.frustumCulled=!1,o.add(p);let m=[],h=n?36:63;for(let e=0;e<h;e++){let t=e/h,r=Math.sin(e*87.67),i=n?160:240;for(let e=0;e<i;e++)m.push(e*2*Math.PI/i,t,r,(e+1)*2*Math.PI/i,t,r)}for(let e=0;e<32;e++)for(let t=0;t<54;t++){let n=Math.PI*2*e/32;m.push(t/54,n,3,(t+1)/54,n,3)}let g=new mE;g.setAttribute(`position`,new eE(m,3));let _=new fO(g,c(SL,`varying vec3 tint;varying float energy;
void main(){gl_FragColor=vec4(tint,energy);}`));_.frustumCulled=!1,o.add(_);let v=new _D(new EO(.184,64,40),new ck({uniforms:s,vertexShader:`varying vec3 N;void main(){N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
varying vec3 N;
uniform float uBass,uTime;
void main(){
  vec3 n=normalize(N);
  float edge=pow(1.-abs(n.z),1.25);
  vec3 col=vec3(.029,.048,.105)+max(n.y,0.)*vec3(.048,.065,.103);
  vec3 key=normalize(vec3(-.87,.52,.36));
  vec3 rim=normalize(vec3(.73,.7,.19));
  vec3 blue=vec3(.045,.68,1.);
  vec3 purple=vec3(.54,.17,1.);
  col+=mix(blue,purple,smoothstep(-.79,.79,n.x))*edge*(.92+.34*uBass);
  col+=blue*pow(max(0.,dot(n,key)),9.)*.65;
  col+=vec3(.60,.87,1.)*pow(max(0.,dot(n,key)),58.)*.78;
  col+=purple*pow(max(0.,dot(n,rim)),18.)*.64;
  col+=purple*pow(max(0.,dot(n,normalize(vec3(.73,-.8,.32)))),10.)*.45;
  float seam=abs(dot(n,normalize(vec3(-.46,.88,.23)))+.31*sin(n.x*3.+.5+n.z*2.+uTime*.11));
  col*=.47+.53*smoothstep(.005,.021,abs(seam-.54));
  col+=.05*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))));
  gl_FragColor=vec4(col,1.);
}`}));return i.add(v),{resize:function(e,t,{cx:i,cy:o,unit:c}){let l=Math.min(window.devicePixelRatio||1,n?1.4:1.75,1750/e);r.setPixelRatio(l),r.setSize(e,t,!1),Object.assign(a,{left:-i/c,right:(e-i)/c,top:o/c,bottom:(o-t)/c}),a.updateProjectionMatrix(),s.uScale.value=Math.max(.88,Math.min(1.9,e/880))*l},draw(e,t,n,c,l,u,d,f){s.uTime.value=e,s.uBass.value=t,s.uMid.value=n,s.uHigh.value=c,s.uPulse.value=f,s.uShape.value=d,o.rotation.set(.405+u+.025*Math.sin(e*.41),l,.034*Math.sin(.38*e+d),`XYZ`),r.render(i,a)}}}function TL(e){let t=e.getContext(`2d`);if(!t)return null;let n,r,i,a,o;return{resize(t,s,c){let l=Math.min(devicePixelRatio||1,1.5);e.width=n=Math.round(t*l),e.height=r=Math.round(s*l),i=c.cx*n/t,a=c.cy*r/s,o=c.unit*n/t},draw(e,s,c,l,u,d,f){t.clearRect(0,0,n,r),t.globalCompositeOperation=`lighter`;for(let n=0;n<1650;n++){let r=n*2.39996+e*.12+u,p=n%43/43,m=3*r+p*6.28+e*.42+f,h=.077*Math.sin(r*3+e*.4)+.07*Math.cos(r*5-.52*e),g=o*(1+s*.07+.08*Math.cos(m)+Math.sin(n*84.23)*.025),_=Math.cos(r)*g,v=Math.sin(r)*g*(.41+d)+o*(h+.109*Math.sin(m)+c*.05*Math.cos(r*11+e)),y=(n%9==0?3.4:1.7)+l;t.fillStyle=_<0?`rgba(29,204,255,.54)`:`rgba(176,87,255,.59)`,t.fillRect(i+_,a+v,y,y)}}}}function EL({canvas:e,scene:t,button:n,sample:r,playing:i,trackIndex:a,label:o}){let s=matchMedia(`(max-width: 800px)`).matches,c;try{let t=e.getContext(`webgl2`,{alpha:!0,antialias:!0,powerPreference:`low-power`});t&&(c=wL(e,t,s))}catch(e){console.warn(`3D visualization unavailable.`,e)}if(!c){let t=document.createElement(`canvas`);t.id=e.id,e.replaceWith(t),e=t,c=TL(e)}let l=t.querySelector(`.poster`),u=t.querySelector(`.engraving`),d=!matchMedia(`(prefers-reduced-motion: reduce)`).matches,f=!0,p=0,m=0,h=0,g=0,_=0,v=null,y=0,b=0,x=0,S=0;function C(){!p&&d&&f&&!document.hidden&&(p=requestAnimationFrame(w))}function w(e){if(p=0,!d||!f||document.hidden)return;let n=i(),o=v?45:n?s?30:48:18;if(e-m<1e3/o-1){C();return}let l=Math.min(.1,(e-m)/1e3);m=e;let[u,w,T]=r();if(h+=l*(n?.84+u*.5:.34),b+=T*l*2,y+=(Math.max(0,a())*1.47-y)*Math.min(1,l*1.8),v||(g*=Math.exp(-l*1.1),_*=Math.exp(-l*1.4)),x&&S)try{c.draw(h,u,w,T,g,_,y,b),t.classList.add(`live`),t.classList.toggle(`energized`,n||!!v)}catch(e){console.warn(`Visualizer paused.`,e),D();return}C()}function T(){if(!x||!S)return;let e=getComputedStyle(l).backgroundSize===`contain`,t=CL(x,S,e);u.style.left=t.cx+`px`,u.style.top=t.cy+`px`,c&&(c.resize(x,S,t),C())}if(new ResizeObserver(([e])=>{x=e.contentRect.width,S=e.contentRect.height,T()}).observe(t),new MutationObserver(T).observe(t.parentElement,{attributes:!0,attributeFilter:[`class`]}),!c)return;function E(){t.classList.toggle(`interactive`,d),d||(t.classList.remove(`live`,`energized`),v=null),o(n,d?`Pause animation`:`Enable animation`,d?`sound`:`off`),C()}function D(){d=!1,E(),n.hidden=!0}window.IntersectionObserver&&new IntersectionObserver(([e])=>{f=e.isIntersecting,C()}).observe(t),document.addEventListener(`visibilitychange`,C),e.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),D()}),e.addEventListener(`webglcontextrestored`,()=>{n.hidden=!1,d=!0,E()}),t.addEventListener(`pointerdown`,e=>{d&&e.button===0&&(v={x:e.clientX,y:e.clientY,yaw:g,tilt:_},t.setPointerCapture(e.pointerId))}),t.addEventListener(`pointermove`,e=>{v&&(g=v.yaw+(e.clientX-v.x)/x*5,_=Math.min(.54,Math.max(-.69,v.tilt+(e.clientY-v.y)/S*1.9)))});for(let e of[`pointerup`,`pointercancel`,`lostpointercapture`])t.addEventListener(e,()=>{v=null});n.hidden=!1,n.onclick=()=>{d=!d,E()},E()}r();var _rb=window.RADIO_BASE||`./`,bx=u=>{if(!u)return u;return /^(?:[a-z][a-z0-9+.-]*:|\/)/i.test(String(u))?u:_rb+String(u).replace(/^\.\//,``)},nx2=e=>{if(!e||typeof e!==`object`)return e;var c={};for(var k in e)c[k]=e[k];c.src=bx(e.src);if(e.cover)c.cover=bx(e.cover);return c},bcl=()=>window.RADIO_INLINE&&document.getElementById(`radio-root`)||document.body,eR=e=>document.getElementById(e),tR=e=>[...document.querySelectorAll(e)],$=eR(`audio`),nR=eR(`progress`),rR=eR(`rows`),iR=eR(`pick`),aR=eR(`stage`),oR=_rb+`assets/reactor.jpg`,sR=Array.isArray(window.FUSION_PLAYLIST)?window.FUSION_PLAYLIST.map(nx2):[],cR=!window.RADIO_INLINE&&(sR.length===0||new URLSearchParams(location.search).has(`local`)),lR=(window.FUSION_PLAYLIST=sR,cR?[]:sR.slice()),uR=-1,dR=0,fR,pR=0,mR=()=>lR[uR],hR=()=>!!mR()&&!$.paused&&!$.ended,gR=e=>[e.artist,e.album,e.genre].filter(Boolean).join(` · `),_R,vR,yR,bR,xR,SR=new Float32Array(3);function CR(){let e=hR()&&vR&&_R.state===`running`;e&&vR.getByteFrequencyData(bR);function t(t,n){if(!e)return 0;let r=vR.fftSize/_R.sampleRate,i=Math.max(1,Math.floor(t*r)),a=Math.min(bR.length,Math.ceil(n*r)),o=0;for(let e=i;e<a;e++)o+=bR[e]*bR[e];return Math.sqrt(o/Math.max(a-i,1))/255}let n=[t(35,200),t(240,2500),t(3600,13500)];for(let e=0;e<3;e++)SR[e]+=(n[e]-SR[e])*(n[e]>SR[e]?.55:.14);return SR}function wR(){let e=window.AudioContext||window.webkitAudioContext;if(e&&(cR||location.protocol!==`file:`))try{_R||(_R=new e,vR=_R.createAnalyser(),vR.fftSize=2048,vR.smoothingTimeConstant=.67,bR=new Uint8Array(vR.frequencyBinCount),yR=_R.createGain(),(xR=_R.createMediaElementSource($)).connect(vR),vR.connect(yR),yR.connect(_R.destination),$.volume=1,mz()),_R.state!==`running`&&_R.resume().catch(()=>ER(`Tap Play to resume audio.`))}catch(e){console.warn(`Using standard media playback.`,e),xR&&_R&&(xR.disconnect(),xR.connect(_R.destination)),vR=yR=null,mz()}}function TR(e,t,n,r=``){e.title=t+(r?` (`+r+`)`:``),e.setAttribute(`aria-label`,t),e.querySelector(`use`).setAttribute(`href`,`#i-`+n)}function ER(e){clearTimeout(fR),eR(`error`).textContent=e,eR(`error`).hidden=!1,fR=setTimeout(()=>eR(`error`).hidden=!0,5e3)}function ez(e,t){e.onerror=()=>{e.onerror=null,e.src=oR},e.src=t||oR}function tz(e,t,n){let r=document.createElement(e);return n&&(r.className=n),r.textContent=t,r}function nz(e){let t=document.createElement(`div`);t.className=`row`;let n=document.createElement(`button`);n.className=`track`,n.title=[e.title,gR(e)].filter(Boolean).join(` — `);let r=new Image;r.alt=``,r.loading=`lazy`,r.decoding=`async`,ez(r,e.cover);let i=tz(`span`,``,`copy`);i.append(tz(`strong`,e.title));let a=[e.artist,e.genre||e.album].filter(Boolean).join(` · `);a&&i.append(tz(`span`,a));let o=tz(`span`,``,`eq`);o.setAttribute(`aria-hidden`,`true`);for(let e=0;e<4;e++)o.append(document.createElement(`i`));if(n.append(r,i,o,tz(`span`,e.duration?dx(e.duration):`–:––`,`length`)),n.onclick=()=>e===mR()?uz():sz(lR.indexOf(e),!0),t.append(n),cR&&!window.RADIO_INLINE){let n=document.createElement(`button`);n.className=`remove`,n.innerHTML=`<svg class="icon"><use href="#i-close"/></svg>`,n.title=`Remove `+e.title,n.setAttribute(`aria-label`,n.title),n.onclick=()=>cz(e),t.append(n)}return t}function rz(){rR.replaceChildren(...lR.map(nz)),rR.hidden=!lR.length,eR(`empty`).hidden=!!lR.length,eR(`add`).hidden=!cR||!lR.length,iz()}function iz(){let e=mR(),t=hR();bcl().classList.toggle(`playing`,t),eR(`status`).textContent=e?$.error?`Unavailable`:t?`Now playing`:$.ended?`Finished`:$.currentTime>0?`Paused`:`Ready to play`:`Visualizer`;for(let n of tR(`.play`))TR(n,e?t?`Pause`:`Play`:`Choose MP3s`,t?`pause`:`play`,`Space`);for(let e of tR(`.next,.prev`))e.disabled=lR.length<2;if(Array.from(rR.children).forEach((e,n)=>{e.classList.toggle(`active`,n===uR);let r=e.firstElementChild;n===uR?r.setAttribute(`aria-current`,`true`):r.removeAttribute(`aria-current`),r.setAttribute(`aria-label`,(t&&n===uR?`Pause `:`Play `)+r.title)}),`mediaSession`in navigator)try{navigator.mediaSession.playbackState=e?t?`playing`:`paused`:`none`}catch{}}function az(){let e=mR();if(eR(`song`).textContent=e?.title||`AI Fusion Radio`,eR(`byline`).textContent=e?[e.artist,e.album].filter(Boolean).join(` · `)||e.genre||`MP3`:`17 of 12`,eR(`full-title`).textContent=e?.title||`AI Fusion Radio`,eR(`song`).parentElement.title=e?[e.title,gR(e)].filter(Boolean).join(` — `):``,ez(eR(`art`),e?.cover),window.RADIO_INLINE||(document.title=(e?e.title+` · `:``)+`AI Fusion Radio · 17 of 12`),`mediaSession`in navigator&&window.MediaMetadata)try{navigator.mediaSession.metadata=e?new MediaMetadata({title:e.title,artist:e.artist,album:e.album,artwork:[{src:new URL(e.cover||oR,location.href).href}]}):null}catch{}}function oz(){let e=Number.isFinite($.duration)?$.duration:mR()?.duration||0,t=Number.isFinite($.currentTime)?$.currentTime:0;nR.max=e||1,nR.disabled=!mR()||!e||$.readyState<1,nR.value=t,nR.style.setProperty(`--level`,(e?100*t/e:0)+`%`),eR(`elapsed`).textContent=dx(t),eR(`duration`).textContent=dx(e),nR.setAttribute(`aria-valuetext`,dx(t)+` of `+dx(e))}function sz(e,t=!1){dR++,$.pause(),uR=e;let n=mR();n?$.src=n.src:$.removeAttribute(`src`),$.load(),az(),iz(),oz();let r=rR.children[e];r&&(r.offsetTop<rR.scrollTop||r.offsetTop+r.offsetHeight>rR.scrollTop+rR.clientHeight)&&(rR.scrollTop=r.offsetTop-(rR.clientHeight-r.offsetHeight)/2),n&&t&&lz()}function cz(e){let t=lR.indexOf(e);if(t<0)return;let n=hR(),r=t===uR;lR.splice(t,1),t<uR&&uR--,rz(),r&&sz(lR.length?Math.min(t,lR.length-1):-1,n),e.cover&&URL.revokeObjectURL(e.cover),URL.revokeObjectURL(e.src)}async function lz(){if(!mR()){iR.click();return}let e=++dR;wR(),$.error&&$.load(),$.ended&&($.currentTime=0);try{await $.play()}catch(t){e===dR&&t.name!==`AbortError`&&ER(t.name===`NotAllowedError`?`Press Play to enable audio.`:`This MP3 could not be played. Try another track.`)}iz()}function uz(){hR()?(dR++,$.pause()):lz()}function dz(e){lR.length&&sz((uR+e+lR.length)%lR.length,!0)}for(let e of tR(`.play`))e.onclick=uz;for(let e of tR(`.prev`))e.onclick=()=>dz(-1);for(let e of tR(`.next`))e.onclick=()=>dz(1);for(let e of[`play`,`pause`,`playing`,`emptied`])$.addEventListener(e,iz);function fz(e){Number.isFinite($.duration)&&($.currentTime=Math.max(0,Math.min($.duration,e)),oz())}$.addEventListener(`ended`,()=>{uR<lR.length-1?sz(uR+1,!0):iz()}),$.addEventListener(`error`,()=>{mR()&&$.hasAttribute(`src`)&&$.error&&(ER(`Could not load “`+mR().title+`”. Check the MP3 or select another track.`),iz())}),$.addEventListener(`timeupdate`,oz),$.addEventListener(`durationchange`,()=>{mR()&&Number.isFinite($.duration)&&$.duration>0&&(mR().duration=$.duration,rR.children[uR].querySelector(`.length`).textContent=dx($.duration)),oz()}),$.addEventListener(`loadedmetadata`,oz),nR.oninput=()=>fz(Number(nR.value));var pz=!1;function mz(){let e=Number(eR(`volume`).value),t=pz||e===0;yR?(yR.gain.setTargetAtTime(t?0:e,_R.currentTime,.01),$.muted=!1):($.volume=e,$.muted=t),TR(eR(`mute`),t?`Unmute`:`Mute`,t?`mute`:`volume`,`M`),eR(`volume`).style.setProperty(`--level`,(t?0:e*100)+`%`),eR(`volume`).setAttribute(`aria-valuetext`,t?`Muted`:Math.round(e*100)+`%`)}eR(`volume`).oninput=()=>{pz=!1,mz()},eR(`mute`).onclick=()=>{Number(eR(`volume`).value)===0?(eR(`volume`).value=.75,pz=!1):pz=!pz,mz()};async function hz(e){let t=[...e].filter(e=>cx(e.name)).sort((e,t)=>sx.compare(e.name,t.name));if(!t.length){ER(`Select MP3 files to add to the playlist.`);return}let n=eR(`notice`);pR++,n.hidden=!1,n.textContent=`Reading MP3 tags…`;let r=0;try{for(let e of t){if(lR.some(t=>t.key===e.name+`|`+e.size+`|`+e.lastModified))continue;let t={};try{t=await nx(e,{duration:!0})}catch{r++}let n=lx(t,e.name),i=ux(t);i&&(n.cover=URL.createObjectURL(new Blob([i.data],{type:i.mime}))),n.src=URL.createObjectURL(e),n.key=e.name+`|`+e.size+`|`+e.lastModified,lR.push(n),rR.append(nz(n)),rR.hidden=!1,eR(`empty`).hidden=!0,eR(`add`).hidden=!1,uR<0&&sz(0)}iz(),r&&ER(`Some tags were unreadable. Using filenames where needed.`)}finally{--pR===0&&(n.hidden=!0)}}if(cR&&!window.RADIO_INLINE){eR(`browse`).onclick=eR(`add`).onclick=()=>iR.click(),iR.onchange=()=>{let e=[...iR.files];iR.value=``,hz(e)};let e=eR(`drop`);document.addEventListener(`dragover`,t=>{[...t.dataTransfer.types].includes(`Files`)&&(t.preventDefault(),t.dataTransfer.dropEffect=`copy`,e.hidden=!1)}),document.addEventListener(`dragleave`,t=>{t.relatedTarget||(e.hidden=!0)}),document.addEventListener(`drop`,t=>{t.preventDefault(),e.hidden=!0,hz(t.dataTransfer.files)})}function gz(e){aR.classList.toggle(`expanded`,e),bcl().classList.toggle(`full`,e),TR(eR(`expand`),e?`Exit fullscreen`:`Enter fullscreen`,e?`collapse`:`expand`,`F`);for(let t of document.querySelectorAll(`header,.intro,#queue,.transport,footer`))t.inert=e;e&&eR(`expand`).focus({preventScroll:!0})}async function _z(){if(document.fullscreenElement)await document.exitFullscreen().catch(()=>gz(!1));else if(aR.classList.contains(`expanded`))gz(!1);else if(gz(!0),aR.requestFullscreen)try{await aR.requestFullscreen()}catch{}}if(document.addEventListener(`fullscreenchange`,()=>gz(document.fullscreenElement===aR)),eR(`expand`).onclick=_z,document.addEventListener(`keydown`,e=>{if(document.querySelector&&document.querySelector(`dialog[open],#modal:not(.hidden),#lib-picker:not(.hidden),#lightbox:not(.hidden),#job-modal:not(.hidden)`))return;if(e.target&&e.target.closest&&e.target.closest(`input,textarea,select,[contenteditable],dialog[open],#track-info,#modal,#lib-picker,#lightbox,#job-modal`))return;if(window.RADIO_INLINE&&!window.RADIO_TAB_ACTIVE)return;e.ctrlKey||e.altKey||e.metaKey||(e.key===`Escape`&&aR.classList.contains(`expanded`)&&!document.fullscreenElement&&gz(!1),e.target.matches(`input`)||e.target.isContentEditable||(e.key===` `&&!e.target.closest(`a,button`)&&(e.preventDefault(),uz()),e.key.toLowerCase()===`m`&&eR(`mute`).click(),e.key.toLowerCase()===`f`&&!e.repeat&&_z(),(e.key===`ArrowRight`||e.key===`ArrowLeft`)&&(e.preventDefault(),fz($.currentTime+(e.key===`ArrowRight`?5:-5)))))}),`mediaSession`in navigator){let e={play:lz,pause:()=>$.pause(),previoustrack:()=>dz(-1),nexttrack:()=>dz(1),seekto:e=>fz(e.seekTime),seekbackward:e=>fz($.currentTime-(e.seekOffset||10)),seekforward:e=>fz($.currentTime+(e.seekOffset||10))};for(let[t,n]of Object.entries(e))try{navigator.mediaSession.setActionHandler(t,n)}catch{}}mz(),rz(),lR.length&&sz(0);window.FUSION_PLAYER={get entries(){return lR.slice()},get index(){return uR},select:function(i){if(typeof i==="number"&&i>=0&&i<lR.length)sz(i,!1)},current(){var e=mR();return e?{index:uR,src:e.src,title:e.title,artist:e.artist,time:Number.isFinite($.currentTime)?$.currentTime:0,duration:$.duration,playing:hR(),paused:$.paused}:null},setPlaylist:function(list){var fe=null;try{var ae=document.activeElement;if(ae&&rR.contains&&rR.contains(ae)&&ae.closest){var ar=ae.closest(`.row`),ai=ar?Array.prototype.indexOf.call(rR.children,ar):-1;if(ai>=0){fe={src:(ar&&ar.dataset&&ar.dataset.src)||(lR[ai]?lR[ai].src:null),cls:String(ae.className||``).split(/\s+/)[0]}}}}catch(e){}var next=(Array.isArray(list)?list:[]).map(nx2),cur=mR(),curSrc=cur?cur.src:null,curTime=Number.isFinite($.currentTime)?$.currentTime:0,wasPlaying=hR(),idx=-1,i;if(curSrc)for(i=0;i<next.length;i++)if(next[i]&&next[i].src===curSrc){idx=i;break}if(idx<0&&cur){for(i=0;i<next.length;i++)if(next[i]&&next[i].title===cur.title&&next[i].artist===cur.artist){idx=i;break}}lR=next;sR=next.slice();window.FUSION_PLAYLIST=sR;var st=rR.scrollTop;rz();rR.scrollTop=st;if(fe){var nfi=-1,fk;for(fk=0;fk<next.length;fk++)if(next[fk]&&next[fk].src===fe.src){nfi=fk;break}if(nfi>=0){var focusIt=function(){try{var row=rR.children[nfi];if(!row)return;var el=(fe.cls?row.querySelector(`.${fe.cls}`):null)||row.querySelector(`.track`);if(el&&el.focus)el.focus({preventScroll:true})}catch(e){}};if(typeof queueMicrotask===`function`)queueMicrotask(focusIt);else setTimeout(focusIt,0)}}if(idx<0){if(!next.length){uR=-1;if(cur){dR++;$.pause();$.removeAttribute(`src`);$.load()}az();iz();oz();return}if(cur){dR++;var j=Math.min(uR<0?0:uR,next.length-1),n0=next[j];uR=j;$.src=n0.src;$.load();az();iz();oz();if(wasPlaying)lz()}else{iz()}return}uR=idx;var n=next[idx];if(curSrc&&n.src===curSrc){iz();oz();return}dR++;var myTok=dR;$.pause();$.src=n.src;$.load();az();iz();oz();var seek=curTime,wantPlay=wasPlaying,done=false,cleanup=function(){try{$.removeEventListener(`loadedmetadata`,onMeta)}catch(e){}try{$.removeEventListener(`error`,onMetaErr)}catch(e){}try{$.removeEventListener(`abort`,onMetaErr)}catch(e){}};var onMeta=function(){if(done||myTok!==dR)return;done=true;cleanup();try{if(seek>0&&Number.isFinite($.duration)&&$.duration>0)$.currentTime=Math.min(seek,Math.max(0,$.duration-.05))}catch(e){}if(wantPlay)lz();else iz()};var onMetaErr=function(){if(done||myTok!==dR)return;done=true;cleanup()};try{$.addEventListener(`loadedmetadata`,onMeta);$.addEventListener(`error`,onMetaErr);$.addEventListener(`abort`,onMetaErr)}catch(e){}}};try{EL({canvas:eR(`reactor`),scene:eR(`scene`),button:eR(`motion`),sample:CR,playing:hR,trackIndex:()=>uR,label:TR})}catch(e){console.warn(`Static visualizer in use.`,e)}})();