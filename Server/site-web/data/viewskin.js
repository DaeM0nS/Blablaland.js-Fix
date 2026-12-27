({w:90,h:90,fps:30,bg:3355545,classes:{"Mcache":2,"Viewskin":0},
sym:{"0":{"t":3,"n":1,"f":[[]]},"1":{"t":1,"b":[0,0,90,90],"d":[[[0,16777215,255],"m1800 188q-6-182-187-188l187 0 0 188zm0 1612-187 0q181-6 187-187l0 187zm-1800-1612 0-188 188 0q-182 6-188 188zm188 1612-188 0 0-187q6 181 188 187z"]]},"2":{"t":3,"n":1,"f":[[{"d":1,"c":1,"m":[1,0,0,1,0,0]}]]}},
code($,D){
$.cls(D,"bbl$GlobalProperties","bbl.GlobalProperties",0,[],S=>class bbl$GlobalProperties extends S{
static get qualityVersion(){return this.$_qualityVersion}static set qualityVersion(v){this.$_qualityVersion=(v>>>0)}
static get socketHost(){return this.$_socketHost}static set socketHost(v){this.$_socketHost=$.s(v)}
static get socketPort(){return this.$_socketPort}static set socketPort(v){this.$_socketPort=(+v)}
static get keepAliveDelay(){return this.$_keepAliveDelay}static set keepAliveDelay(v){this.$_keepAliveDelay=(+v)}
static get scriptAdr(){return this.$_scriptAdr}static set scriptAdr(v){this.$_scriptAdr=$.s(v)}
static get BIT_TYPE(){return this.$_BIT_TYPE}static set BIT_TYPE(v){this.$_BIT_TYPE=(v>>>0)}
static get BIT_STYPE(){return this.$_BIT_STYPE}static set BIT_STYPE(v){this.$_BIT_STYPE=(v>>>0)}
static get BIT_MAP_ID(){return this.$_BIT_MAP_ID}static set BIT_MAP_ID(v){this.$_BIT_MAP_ID=(v>>>0)}
static get BIT_MAP_FILEID(){return this.$_BIT_MAP_FILEID}static set BIT_MAP_FILEID(v){this.$_BIT_MAP_FILEID=(v>>>0)}
static get BIT_MAP_REGIONID(){return this.$_BIT_MAP_REGIONID}static set BIT_MAP_REGIONID(v){this.$_BIT_MAP_REGIONID=(v>>>0)}
static get BIT_SWF_TYPE(){return this.$_BIT_SWF_TYPE}static set BIT_SWF_TYPE(v){this.$_BIT_SWF_TYPE=(v>>>0)}
static get BIT_ERROR_ID(){return this.$_BIT_ERROR_ID}static set BIT_ERROR_ID(v){this.$_BIT_ERROR_ID=(v>>>0)}
static get BIT_CAMERA_ID(){return this.$_BIT_CAMERA_ID}static set BIT_CAMERA_ID(v){this.$_BIT_CAMERA_ID=(v>>>0)}
static get BIT_USER_ID(){return this.$_BIT_USER_ID}static set BIT_USER_ID(v){this.$_BIT_USER_ID=(v>>>0)}
static get BIT_USER_PID(){return this.$_BIT_USER_PID}static set BIT_USER_PID(v){this.$_BIT_USER_PID=(v>>>0)}
static get BIT_METHODE_ID(){return this.$_BIT_METHODE_ID}static set BIT_METHODE_ID(v){this.$_BIT_METHODE_ID=(v>>>0)}
static get BIT_FX_ID(){return this.$_BIT_FX_ID}static set BIT_FX_ID(v){this.$_BIT_FX_ID=(v>>>0)}
static get BIT_FX_SID(){return this.$_BIT_FX_SID}static set BIT_FX_SID(v){this.$_BIT_FX_SID=(v>>>0)}
static get BIT_FX_OID(){return this.$_BIT_FX_OID}static set BIT_FX_OID(v){this.$_BIT_FX_OID=(v>>>0)}
static get BIT_SKIN_ID(){return this.$_BIT_SKIN_ID}static set BIT_SKIN_ID(v){this.$_BIT_SKIN_ID=(v>>>0)}
static get BIT_TRANSPORT_ID(){return this.$_BIT_TRANSPORT_ID}static set BIT_TRANSPORT_ID(v){this.$_BIT_TRANSPORT_ID=(v>>>0)}
static get BIT_SMILEY_ID(){return this.$_BIT_SMILEY_ID}static set BIT_SMILEY_ID(v){this.$_BIT_SMILEY_ID=(v>>>0)}
static get BIT_SMILEY_PACK_ID(){return this.$_BIT_SMILEY_PACK_ID}static set BIT_SMILEY_PACK_ID(v){this.$_BIT_SMILEY_PACK_ID=(v>>>0)}
static get BIT_GRADE(){return this.$_BIT_GRADE}static set BIT_GRADE(v){this.$_BIT_GRADE=(v>>>0)}
static get BIT_SKIN_ACTION(){return this.$_BIT_SKIN_ACTION}static set BIT_SKIN_ACTION(v){this.$_BIT_SKIN_ACTION=(v>>>0)}
static get BIT_SERVER_ID(){return this.$_BIT_SERVER_ID}static set BIT_SERVER_ID(v){this.$_BIT_SERVER_ID=(v>>>0)}
static get lastTime(){return this.$_lastTime}static set lastTime(v){this.$_lastTime=(+v)}
static get serverTimeOffset(){return this.$_serverTimeOffset}static set serverTimeOffset(v){this.$_serverTimeOffset=(+v)}
$ctor(){
super.$ctor();
return;
}
static mainApplication=null;
static $_qualityVersion=4;
static $_socketHost=null;
static $_socketPort=12301;
static $_keepAliveDelay=900000;
static $_scriptAdr="/scripts/";
static $_BIT_TYPE=5;
static $_BIT_STYPE=5;
static $_BIT_MAP_ID=9;
static $_BIT_MAP_FILEID=9;
static $_BIT_MAP_REGIONID=4;
static $_BIT_SWF_TYPE=2;
static $_BIT_ERROR_ID=5;
static $_BIT_CAMERA_ID=9;
static $_BIT_USER_ID=24;
static $_BIT_USER_PID=24;
static $_BIT_METHODE_ID=6;
static $_BIT_FX_ID=6;
static $_BIT_FX_SID=16;
static $_BIT_FX_OID=2;
static $_BIT_SKIN_ID=10;
static $_BIT_TRANSPORT_ID=10;
static $_BIT_SMILEY_ID=6;
static $_BIT_SMILEY_PACK_ID=5;
static $_BIT_GRADE=10;
static $_BIT_SKIN_ACTION=3;
static $_BIT_SERVER_ID=2;
static stage=null;
static sharedObject=null;
static cursor=null;
static debugger=null;
static screenSteper=null;
static $_lastTime=NaN;
static $_serverTimeOffset=0;
static _init=undefined;
static garbageTimer=null;
static initGlobal(){
D.bbl$GlobalProperties.garbageTimer=$.n(D.flash$utils$Timer,10000);
D.bbl$GlobalProperties.garbageTimer.reset();
D.bbl$GlobalProperties.garbageTimer.start();
D.bbl$GlobalProperties.garbageTimer.addEventListener("timer",D.bbl$GlobalProperties.garbageTimerEvt,false,0,true);
return;
}
static garbageTimerEvt(r1){let r2,c0,r3;const act={$1:null};
let pc=0,ex;for(;;){try{switch(pc){case 0:act.$1=r1;
{pc=11;continue;}
case 11:$.n(D.flash$net$LocalConnection).connect("foo");
$.n(D.flash$net$LocalConnection).connect("foo");
{pc=39;continue;}
case 39:
{pc=59;continue;}
case 43:c0={};
c0.$1=ex;
{pc=59;continue;}
case 59:return;
}return;}catch(e){ex=$.err(e);if(pc>=11&&pc<39){pc=43;continue;}throw e;}}}
static getClassByName(r1){r1=$.s(r1);
return D.flash$utils$getDefinitionByName(r1);
}
static getTimer(){
return (new Date().getTime()-D.bbl$GlobalProperties.lastTime);
}
static getSteper(){
return $.n(D.engine$SyncSteperClock);
}
static get serverTime(){
return (new Date().getTime()-D.bbl$GlobalProperties.serverTimeOffset);
}
static set serverTime(r1){let t0,t1,s0,t2,t3;r1=(+r1);
b31:{t0=((new Date().getTime()-r1)<D.bbl$GlobalProperties.serverTimeOffset);
t1=t0;
s0=t0;
if(t1){break b31;}
t2=(D.bbl$GlobalProperties.serverTimeOffset==0);
s0=t2;
}
b41:{t3=s0;
if(t3){break b41;}
s0=(r1==0);
}
b64:{if(!s0){break b64;}
D.bbl$GlobalProperties.serverTimeOffset=(new Date().getTime()-r1);
}
return;
}
static htmlEncode(r1){r1=$.s(r1);
return $.s(r1.split("&").join("&amp;").split("<").join("&lt;"));
}
static loadSharedData(r1){r1=$.s(r1);
b43:{D.bbl$GlobalProperties.sharedObject=D.flash$net$SharedObject.getLocal(r1);
if(D.bbl$GlobalProperties.sharedObject.data.POPUP){break b43;}
D.bbl$GlobalProperties.sharedObject.data.POPUP={};
}
D.bbl$GlobalProperties.initQuality();
return;
}
static initQuality(){let r1;
b29:{if(D.bbl$GlobalProperties.sharedObject.data.QUALITY){break b29;}
D.bbl$GlobalProperties.sharedObject.data.QUALITY={};
}
b76:{if(D.bbl$GlobalProperties.sharedObject.data.QUALITY.qualityVersion==D.bbl$GlobalProperties.qualityVersion){break b76;}
D.bbl$GlobalProperties.sharedObject.data.QUALITY.quality=null;
D.bbl$GlobalProperties.sharedObject.data.QUALITY.qualityVersion=D.bbl$GlobalProperties.qualityVersion;
}
b278:{r1=$.n(D.bbl$Quality);
if(D.bbl$GlobalProperties.sharedObject.data.QUALITY.quality){r1.scrollMode=D.bbl$GlobalProperties.sharedObject.data.QUALITY.quality.scrollMode;
r1.rainRateQuality=D.bbl$GlobalProperties.sharedObject.data.QUALITY.quality.rainRateQuality;
r1.graphicQuality=D.bbl$GlobalProperties.sharedObject.data.QUALITY.quality.graphicQuality;
r1.persoMoveQuality=D.bbl$GlobalProperties.sharedObject.data.QUALITY.quality.persoMoveQuality;
r1.generalVolume=D.bbl$GlobalProperties.sharedObject.data.QUALITY.quality.generalVolume;
r1.ambiantVolume=D.bbl$GlobalProperties.sharedObject.data.QUALITY.quality.ambiantVolume;
r1.interfaceVolume=D.bbl$GlobalProperties.sharedObject.data.QUALITY.quality.interfaceVolume;
r1.actionVolume=D.bbl$GlobalProperties.sharedObject.data.QUALITY.quality.actionVolume;
D.bbl$GlobalProperties.sharedObject.data.QUALITY.quality=r1;
break b278;}
D.bbl$GlobalProperties.sharedObject.data.QUALITY.quality=r1;
r1.autoDetect();
}
return;
}
},function(){
this.qualityVersion=4;
this.socketHost=null;
this.socketPort=12301;
this.keepAliveDelay=((1000*60)*15);
this.scriptAdr="/scripts/";
this.BIT_TYPE=5;
this.BIT_STYPE=5;
this.BIT_MAP_ID=9;
this.BIT_MAP_FILEID=9;
this.BIT_MAP_REGIONID=4;
this.BIT_SWF_TYPE=2;
this.BIT_ERROR_ID=5;
this.BIT_CAMERA_ID=9;
this.BIT_USER_ID=24;
this.BIT_USER_PID=24;
this.BIT_METHODE_ID=6;
this.BIT_FX_ID=6;
this.BIT_FX_SID=16;
this.BIT_FX_OID=2;
this.BIT_SKIN_ID=10;
this.BIT_TRANSPORT_ID=10;
this.BIT_SMILEY_ID=6;
this.BIT_SMILEY_PACK_ID=5;
this.BIT_GRADE=10;
this.BIT_SKIN_ACTION=3;
this.BIT_SERVER_ID=2;
this.screenSteper=this.getSteper();
this.lastTime=new Date().getTime();
this.serverTimeOffset=0;
this._init=this.initGlobal();
return;
});
$.cls(D,"perso$SkinColor","perso.SkinColor",0,[],S=>class perso$SkinColor extends S{
constructor(){super();this.$_nbSlot=0;this.color=null}
get nbSlot(){return this.$_nbSlot}set nbSlot(v){this.$_nbSlot=(v>>>0)}
duplicate(){let r1;
r1=$.n(D.perso$SkinColor);
r1.readSkinColor(this);
return r1;
}
readSkinColor(r1){let r2;
r2=(0>>>0);
l28:for(;;){if(r2<this.nbSlot){$.p(this.color,r2,$.g(r1.color,r2));
r2=((+r2+1)>>>0);
continue l28;}
return;
}}
setAllColor(r1){let r2;r1=(r1>>>0);
r2=(0>>>0);
l22:for(;;){if(r2<this.nbSlot){$.p(this.color,r2,r1);
r2=((+r2+1)>>>0);
continue l22;}
return;
}}
setValue(r1){let r2,t0,t1,s0,t2;
r2=(0>>>0);
l26:for(;;){b42:{t0=(r2<r1.length);
t1=!t0;
s0=t0;
if(t1){break b42;}
t2=(r2<this.nbSlot);
s0=t2;
}
if(s0){$.p(this.color,r2,$.g(r1,r2));
r2=((+r2+1)>>>0);
continue l26;}
return;
}}
readStringColor(r1){let r2,t0,t1,s0,t2;r1=$.s(r1);
r2=(0>>>0);
l28:for(;;){b44:{t0=(r2<this.nbSlot);
t1=!t0;
s0=t0;
if(t1){break b44;}
t2=(r2<r1.length);
s0=t2;
}
if(s0){$.p(this.color,r2,(r1.charCodeAt(r2)-1));
r2=((+r2+1)>>>0);
continue l28;}
return;
}}
exportStringColor(){let r1,r2;
r1="";
r2=(0>>>0);
l37:for(;;){if(r2<this.nbSlot){r1=$.s((r1+String.fromCharCode(($.g(this.color,r2)+1))));
r2=((+r2+1)>>>0);
continue l37;}
return $.s(r1);
}}
readBinaryColor(r1){let r2;
r2=(0>>>0);
l28:for(;;){if(r2<this.nbSlot){$.p(this.color,r2,r1.bitReadUnsignedInt(8));
r2=((+r2+1)>>>0);
continue l28;}
return;
}}
exportBinaryColor(r1){let r2;
r2=(0>>>0);
l28:for(;;){if(r2<this.nbSlot){r1.bitWriteUnsignedInt(8,$.g(this.color,r2));
r2=((+r2+1)>>>0);
continue l28;}
return;
}}
$ctor(){let r1;
super.$ctor();
this.nbSlot=10;
this.color=[];
r1=(0>>>0);
l41:for(;;){if(r1<this.nbSlot){this.color.push(0);
r1=((+r1+1)>>>0);
continue l41;}
return;
}}
},0);
$.cls(D,"perso$SkinFrameControl","perso.SkinFrameControl",0,[],S=>class perso$SkinFrameControl extends S{
constructor(){super();this.itemList=null;this._action=null;this.$__step=0}
get _step(){return this.$__step}set _step(v){this.$__step=(v>>>0)}
addItem(){let r1;
r1=$.n(D.perso$SkinFrameItem);
this.itemList.push(r1);
return r1;
}
nextFrame(){let r1,r2,r3;
b52:{r1=undefined;
if(!(this._step>=2)){break b52;}
r1=0;
l36:for(;;){if(r1<this.itemList.length){$.g(this.itemList,r1).nextFrame();
r1=(+r1+1);
continue l36;}
this._step=0;
break b52;}}
r2=this;
r3=(this._step+1);
r2._step=r3;
r3=undefined;
r2=undefined;
return;
}
removeAllItem(){
this.itemList.splice(0,this.itemList.length);
return;
}
get action(){
return (this._action.v>>>0);
}
set action(r1){let r2;r1=(r1>>>0);
this._action=({"v":r1});
this._step=0;
r2=0;
l41:for(;;){if(r2<this.itemList.length){$.g(this.itemList,r2).action=r1;
r2=(+r2+1);
continue l41;}
return;
}}
$ctor(){
super.$ctor();
this.itemList=[];
this._step=0;
return;
}
},0);
$.cls(D,"perso$SkinCacheControl","perso.SkinCacheControl",0,[],S=>class perso$SkinCacheControl extends S{
constructor(){super();this.itemList=null;this.$_scale=NaN;this._action=null;this.$__step=0}
get scale(){return this.$_scale}set scale(v){this.$_scale=(+v)}
get _step(){return this.$__step}set _step(v){this.$__step=(v>>>0)}
addItem(){let r1;
r1=$.n(D.perso$SkinCacheItem);
this.itemList.push(r1);
return r1;
}
updateCache(){let r1;
r1=0;
l46:for(;;){if(r1<this.itemList.length){$.g(this.itemList,r1).clearCache();
$.g(this.itemList,r1).scale=this.scale;
$.g(this.itemList,r1).redraw();
r1=(+r1+1);
continue l46;}
return;
}}
nextFrame(){let r1,r2,r3;
b52:{r1=undefined;
if(!(this._step>=2)){break b52;}
r1=0;
l36:for(;;){if(r1<this.itemList.length){$.g(this.itemList,r1).nextFrame();
r1=(+r1+1);
continue l36;}
this._step=0;
break b52;}}
r2=this;
r3=(this._step+1);
r2._step=r3;
r3=undefined;
r2=undefined;
return;
}
removeAllItem(){let r1;
r1=0;
l57:for(;;){if(r1<this.itemList.length){b43:{if(!$.g(this.itemList,r1).parent){break b43;}
$.g(this.itemList,r1).parent.removeChild($.g(this.itemList,r1));
}
$.g(this.itemList,r1).dispose();
r1=(+r1+1);
continue l57;}
this.itemList.splice(0,this.itemList.length);
return;
}}
get action(){
return (this._action.v>>>0);
}
set action(r1){let r2;r1=(r1>>>0);
this._action=({"v":r1});
this._step=0;
r2=0;
l41:for(;;){if(r2<this.itemList.length){$.g(this.itemList,r2).action=r1;
r2=(+r2+1);
continue l41;}
return;
}}
$ctor(){
super.$ctor();
this.scale=1;
this._action=({"v":0});
this.itemList=[];
this._step=0;
return;
}
},0);
$.cls(D,"perso$SkinLoader","perso.SkinLoader",()=>D.flash$events$EventDispatcher,[],S=>class perso$SkinLoader extends S{
constructor(){super();this.lastLoad=null;this.currentLoad=null;this.$_maxTry=0;this.retryTimer=null}
get maxTry(){return this.$_maxTry}set maxTry(v){this.$_maxTry=(v>>>0)}
static get skinAdr(){return this.$_skinAdr}static set skinAdr(v){this.$_skinAdr=$.s(v)}
static get cacheVersion(){return this.$_cacheVersion}static set cacheVersion(v){this.$_cacheVersion=(v>>>0)}
initSkinEvent(r1){
this.lastLoad=this.currentLoad;
this.removeItemListener(this.currentLoad);
this.currentLoad=null;
this.retryTimer.stop();
this.dispatchEvent($.n(D.flash$events$Event,"onSkinLoaded"));
return;
}
retryTimerEvt(r1){
b30:{this.retryTimer.stop();
if(!this.currentLoad){break b30;}
this.currentLoad.loader.load(this.currentLoad.urlr,this.currentLoad.ldc);
}
return;
}
errLoader(r1){let r2,t0,r3,r4;
b127:{r2=(0>>>0);
if(!this.currentLoad){break b127;}
if(!(this.currentLoad.nbTry>=this.maxTry)){t0=this.currentLoad;
r3=t0;
r4=(+t0.nbTry+1);
r3.nbTry=r4;
r4=undefined;
r3=undefined;
this.retryTimer.reset();
this.retryTimer.start();
break b127;}
this.dispatchEvent(r1);
r2=(0>>>0);
l70:for(;;){b81:{if(r2<D.perso$SkinLoader.skinList.length){if($.g(D.perso$SkinLoader.skinList,r2)!=this.currentLoad){r2=((+r2+1)>>>0);
continue l70;}
D.perso$SkinLoader.skinList.splice(r2,1);
break b81;}
}
this.removeItemListener(this.currentLoad);
this.currentLoad=null;
break b127;}}
return;
}
getSkinById(r1){let r3,r2;r1=(+r1);
r3=null;
r2=(0>>>0);
l64:for(;;){if(r2<D.perso$SkinLoader.skinList.length){if($.g(D.perso$SkinLoader.skinList,r2).id!=r1){r2=((+r2+1)>>>0);
continue l64;}
r3=$.g(D.perso$SkinLoader.skinList,r2);
D.perso$SkinLoader.skinList.splice(r2,1);
D.perso$SkinLoader.skinList.push(r3);
return r3;
}
return null;
}}
loadSkin(r1){let r2,t0,t1,t2,s0,s2,t3,s3;r1=(+r1);
b26:{if(!this.currentLoad){break b26;}
this.removeItemListener(this.currentLoad);
this.retryTimer.stop();
this.currentLoad=null;
}
b239:{r2=this.getSkinById(r1);
if(!r2){b168:{this.currentLoad=$.n(D.perso$SkinLoaderItem);
this.addItemListener(this.currentLoad);
this.currentLoad.id=r1;
D.perso$SkinLoader.skinList.push(this.currentLoad);
this.currentLoad.ldc=$.n(D.flash$system$LoaderContext);
if(D.bbl$GlobalProperties.stage.loaderInfo.url.search(new RegExp("^file:\\/\\/\\/"))!=-1){break b168;}
this.currentLoad.ldc.securityDomain=D.flash$system$SecurityDomain.currentDomain;
}
b217:{this.currentLoad.ldc.applicationDomain=$.n(D.flash$system$ApplicationDomain);
t0=!D.perso$SkinLoader.cacheVersion;
t1=this.currentLoad;
t2=((D.perso$SkinLoader.skinAdr+r1)+"/skin.js");
s0=t1;
s2=t2;
if(t0){s3="";
break b217;}
t3=("?cacheVersion="+D.perso$SkinLoader.cacheVersion);
s3=t3;
}
s0.urlr=$.n(D.flash$net$URLRequest,(s2+s3));
this.currentLoad.loader.load(this.currentLoad.urlr,this.currentLoad.ldc);
break b239;}
b83:{if(!r2.loaded){this.currentLoad=r2;
this.addItemListener(this.currentLoad);
break b83;}
this.lastLoad=r2;
this.dispatchEvent($.n(D.flash$events$Event,"onSkinLoaded"));
}
}
return;
}
addItemListener(r1){
r1.addEventListener(D.flash$events$Event.INIT,$.m(this,"initSkinEvent"),false,0,false);
r1.addEventListener(D.flash$events$IOErrorEvent.IO_ERROR,$.m(this,"errLoader"),false,0,false);
return;
}
removeItemListener(r1){
r1.removeEventListener(D.flash$events$Event.INIT,$.m(this,"initSkinEvent"),false);
r1.removeEventListener(D.flash$events$IOErrorEvent.IO_ERROR,$.m(this,"errLoader"),false);
return;
}
$ctor(){
super.$ctor();
this.lastLoad=null;
this.currentLoad=null;
this.maxTry=3;
this.retryTimer=$.n(D.flash$utils$Timer,4000);
this.retryTimer.addEventListener("timer",$.m(this,"retryTimerEvt"));
return;
}
static skinList=null;
static $_skinAdr="../data/skin/";
static $_cacheVersion=0;
static clearAll(){
D.perso$SkinLoader.skinList.splice(0,D.perso$SkinLoader.skinList.length);
return;
}
static clearById(r1){let r2;r1=(r1>>>0);
r2=(0>>>0);
l44:for(;;){b55:{if(r2<D.perso$SkinLoader.skinList.length){if($.g(D.perso$SkinLoader.skinList,r2).id!=r1){r2=((+r2+1)>>>0);
continue l44;}
D.perso$SkinLoader.skinList.splice(r2,1);
break b55;}
}
return;
}}
},function(){
this.skinList=[];
this.skinAdr="../data/skin/";
this.cacheVersion=0;
return;
});
$.cls(D,"engine$SyncSteperClock","engine.SyncSteperClock",()=>D.flash$events$EventDispatcher,[],S=>class engine$SyncSteperClock extends S{
constructor(){super();this.$_counter=NaN}
get counter(){return this.$_counter}set counter(v){this.$_counter=(+v)}
dispose(){
D.engine$SyncSteperClock.emetteur.removeEventListener(D.flash$events$Event.ENTER_FRAME,$.m(this,"step"),false);
return;
}
step(r1){let r2,r3;
r2=this;
r3=(this.counter+1);
r2.counter=r3;
r3=undefined;
r2=undefined;
this.dispatchEvent($.n(D.flash$events$Event,"onStep"));
return;
}
$ctor(){
b23:{super.$ctor();
if(D.engine$SyncSteperClock.emetteur){break b23;}
D.engine$SyncSteperClock.emetteur=$.n(D.flash$display$Sprite);
}
this.counter=0;
D.engine$SyncSteperClock.emetteur.addEventListener(D.flash$events$Event.ENTER_FRAME,$.m(this,"step"),false,0,true);
return;
}
static emetteur=null;
},0);
$.cls(D,"perso$SkinLoaderItem","perso.SkinLoaderItem",()=>D.flash$events$EventDispatcher,[],S=>class perso$SkinLoaderItem extends S{
constructor(){super();this.$_id=NaN;this.$_loaded=false;this.classRef=null;this.loader=null;this.ldc=null;this.urlr=null;this.$_nbTry=0}
get id(){return this.$_id}set id(v){this.$_id=(+v)}
get loaded(){return this.$_loaded}set loaded(v){this.$_loaded=(!!v)}
get nbTry(){return this.$_nbTry}set nbTry(v){this.$_nbTry=(v>>>0)}
initSkinEvent(r1){
this.loader.contentLoaderInfo.removeEventListener(D.flash$events$Event.INIT,$.m(this,"initSkinEvent"),false);
this.loader.contentLoaderInfo.removeEventListener(D.flash$events$IOErrorEvent.IO_ERROR,$.m(this,"errLoader"),false);
this.classRef=this.loader.contentLoaderInfo.applicationDomain.getDefinition("Skin");
this.loader=null;
this.loaded=true;
this.dispatchEvent(r1);
return;
}
errLoader(r1){
this.dispatchEvent(r1);
return;
}
$ctor(){
super.$ctor();
this.nbTry=0;
this.loaded=false;
this.loader=$.n(D.flash$display$Loader);
this.loader.contentLoaderInfo.addEventListener(D.flash$events$Event.INIT,$.m(this,"initSkinEvent"),false,0,false);
this.loader.contentLoaderInfo.addEventListener(D.flash$events$IOErrorEvent.IO_ERROR,$.m(this,"errLoader"),false,0,false);
return;
}
},0);
$.cls(D,"bbl$Quality","bbl.Quality",()=>D.flash$events$EventDispatcher,[],S=>class bbl$Quality extends S{
constructor(){super();this.$__scrollMode=0;this.$__rainRateQuality=0;this.$__graphicQuality=NaN;this.$__persoMoveQuality=0;this.$__generalVolume=NaN;this.$__ambiantVolume=NaN;this.$__interfaceVolume=NaN;this.$__actionVolume=NaN;this.$_lastPowerTest=0}
get _scrollMode(){return this.$__scrollMode}set _scrollMode(v){this.$__scrollMode=(v>>>0)}
get _rainRateQuality(){return this.$__rainRateQuality}set _rainRateQuality(v){this.$__rainRateQuality=(v>>>0)}
get _graphicQuality(){return this.$__graphicQuality}set _graphicQuality(v){this.$__graphicQuality=(+v)}
get _persoMoveQuality(){return this.$__persoMoveQuality}set _persoMoveQuality(v){this.$__persoMoveQuality=(v>>>0)}
get _generalVolume(){return this.$__generalVolume}set _generalVolume(v){this.$__generalVolume=(+v)}
get _ambiantVolume(){return this.$__ambiantVolume}set _ambiantVolume(v){this.$__ambiantVolume=(+v)}
get _interfaceVolume(){return this.$__interfaceVolume}set _interfaceVolume(v){this.$__interfaceVolume=(+v)}
get _actionVolume(){return this.$__actionVolume}set _actionVolume(v){this.$__actionVolume=(+v)}
get lastPowerTest(){return this.$_lastPowerTest}set lastPowerTest(v){this.$_lastPowerTest=(v>>>0)}
autoDetect(){let r1,t0,s1;
b30:{r1=this.getPower();
t0=!(r1>30000);
if(t0){s1=(0>>>0);
break b30;}
s1=(1>>>0);
}
this._scrollMode=s1;
this._rainRateQuality=Math.min(Math.max(Math.round((((r1-30000)/(180000-30000))*5)),1),5);
this._persoMoveQuality=Math.min(Math.max(Math.round((((r1-20000)/(90000-20000))*5)),1),5);
this._graphicQuality=Math.min(Math.max(Math.round((((r1-10000)/(50000-10000))*3)),2),3);
this.updateQuality();
this.dispatchEvent($.n(D.flash$events$Event,"onChanged"));
return;
}
getPower(){let r3,r1,r2;
r3=undefined;
r1=D.bbl$GlobalProperties.getTimer();
r2=0;
l52:for(;;){if(D.bbl$GlobalProperties.getTimer()<(r1+500)){r3=[];
r3.push("string");
r3.splice(0,r3.length);
r2=(+r2+1);
continue l52;}
this.lastPowerTest=r2;
return (r2>>>0);
}}
updateQuality(){let t0,t1,s0,s1,t2;
b42:{t0=!(this._graphicQuality==1);
t1=D.bbl$GlobalProperties.stage;
s0=t1;
if(t0){t2=!(this._graphicQuality==2);
if(t2){s1="best";
break b42;}
s1="medium";
break b42;}
s1="low";
}
s0.quality=s1;
return;
}
set scrollMode(r1){r1=(r1>>>0);
this._scrollMode=r1;
this.dispatchEvent($.n(D.flash$events$Event,"onChanged"));
return;
}
get scrollMode(){
return this._scrollMode;
}
set rainRateQuality(r1){r1=(r1>>>0);
this._rainRateQuality=r1;
this.dispatchEvent($.n(D.flash$events$Event,"onChanged"));
return;
}
get rainRateQuality(){
return this._rainRateQuality;
}
set graphicQuality(r1){r1=(r1>>>0);
this._graphicQuality=r1;
this.updateQuality();
this.dispatchEvent($.n(D.flash$events$Event,"onChanged"));
return;
}
get graphicQuality(){
return (this._graphicQuality>>>0);
}
set persoMoveQuality(r1){r1=(r1>>>0);
this._persoMoveQuality=r1;
this.dispatchEvent($.n(D.flash$events$Event,"onChanged"));
return;
}
get persoMoveQuality(){
return this._persoMoveQuality;
}
set ambiantVolume(r1){r1=(+r1);
this._ambiantVolume=r1;
this.dispatchEvent($.n(D.flash$events$Event,"onSoundChanged"));
return;
}
get ambiantVolume(){
return this._ambiantVolume;
}
set interfaceVolume(r1){r1=(+r1);
this._interfaceVolume=r1;
this.dispatchEvent($.n(D.flash$events$Event,"onSoundChanged"));
return;
}
get interfaceVolume(){
return this._interfaceVolume;
}
set actionVolume(r1){r1=(+r1);
this._actionVolume=r1;
this.dispatchEvent($.n(D.flash$events$Event,"onSoundChanged"));
return;
}
get actionVolume(){
return this._actionVolume;
}
set generalVolume(r1){let r2;r1=(+r1);
this._generalVolume=r1;
r2=D.flash$media$SoundMixer.soundTransform;
r2.volume=r1;
D.flash$media$SoundMixer.soundTransform=r2;
return;
}
get generalVolume(){
return this._generalVolume;
}
$ctor(){
super.$ctor();
this._scrollMode=0;
this._rainRateQuality=3;
this._graphicQuality=3;
this._persoMoveQuality=5;
this._generalVolume=0.8;
this._ambiantVolume=1;
this._actionVolume=1;
this._interfaceVolume=1;
this.lastPowerTest=0;
return;
}
},0);
$.cls(D,"perso$SkinCacheItem","perso.SkinCacheItem",()=>D.flash$display$Bitmap,[],S=>class perso$SkinCacheItem extends S{
constructor(){super();this._target=null;this._action=null;this._actionObj=null;this._labelMemory=null;this.$_scale=NaN;this.$_curPos=0}
get scale(){return this.$_scale}set scale(v){this.$_scale=(+v)}
get curPos(){return this.$_curPos}set curPos(v){this.$_curPos=(v>>>0)}
dispose(){
this.clearCache();
return;
}
clearCache(){let r1,r2,r3;
r1=undefined;
r2=0;
r3=this._labelMemory;
l33:for(;;){r2=$.next(r3,r2);
if((r2!==0)){r1=$.nextname(r3,r2);
this.clearCacheObject($.g(this._labelMemory,r1));
continue l33;}
r3=undefined;
r2=undefined;
return;
}}
clearCacheObject(r1){let r2,r3,r4;
r2=undefined;
r3=0;
r4=r1.cache;
l41:for(;;){r3=$.next(r4,r3);
if((r3!==0)){r2=$.nextname(r4,r3);
$.g(r1.cache,r2).bitmapData.dispose();
continue l41;}
r4=undefined;
r3=undefined;
r1.cache={};
return;
}}
redraw(){let r2,r3,r4,r1,t0,t1,r5,t2,t3,t4;
b254:{r2=undefined;
r3=undefined;
r4=undefined;
r1=$.g(this._actionObj.cache,this.curPos);
if(r1){break b254;}
r1={};
$.p(this._actionObj.cache,this.curPos,r1);
this._target.gotoAndStop((this.curPos+this._actionObj.startAt));
r2=this._target.getBounds(this._target);
r1.bitmapData=$.n(D.flash$display$BitmapData,(Math.ceil((r2.width*this.scale))+2),(Math.ceil((r2.height*this.scale))+2),true,0);
r3=$.n(D.flash$geom$Matrix);
r3.translate(((-Math.floor(r2.left))+1),((-Math.floor(r2.top))+1));
t0=$.n(D.flash$geom$Matrix);
r4=t0;
t0.scale(this.scale,this.scale);
r3.concat(r4);
r1.bitmapData.draw(this._target,r3);
r1.x=(Math.floor(r2.left)-1);
r1.y=(Math.floor(r2.top)-1);
t1=(1/this.scale);
r5=t1;
r1.scaleY=t1;
t2=r5;
r5=undefined;
r1.scaleX=t2;
}
this.bitmapData=r1.bitmapData;
this.x=r1.x;
this.y=r1.y;
t3=r1.scaleX;
r5=t3;
this.scaleY=t3;
t4=r5;
r5=undefined;
this.scaleX=t4;
return;
}
nextFrame(){let r1,r2;
b60:{if(this._actionObj.startAt==this._actionObj.endAt){break b60;}
b55:{r1=this;
r2=(this.curPos+1);
r1.curPos=r2;
r2=undefined;
r1=undefined;
if(!((this._actionObj.startAt+this.curPos)>this._actionObj.endAt)){break b55;}
this.curPos=0;
}
this.redraw();
}
return;
}
get action(){
return (this._action.v>>>0);
}
set action(r1){r1=(r1>>>0);
this._action=({"v":r1});
this.curPos=0;
this._actionObj=$.g(this._labelMemory,r1);
this.redraw();
return;
}
get target(){
return this._target;
}
set target(r1){let r4,r5,r2,r3,t0,t1;
r4=undefined;
r5=undefined;
this._target=r1;
this._labelMemory={};
this._actionObj=null;
this.curPos=0;
r2=null;
r3=0;
l157:for(;;){if(r3<this._target.currentLabels.length){b153:{t0=$.g(this._target.currentLabels,r3).name.split("action_");
r4=t0;
if(t0.length!=2){break b153;}
b129:{t1={};
r5=t1;
t1.cache={};
r5.startAt=$.g(this._target.currentLabels,r3).frame;
if(!r2){break b129;}
r2.endAt=(r5.startAt-1);
}
$.p(this._labelMemory,($.g(r4,1)>>>0),r5);
r2=r5;
}
r3=(+r3+1);
continue l157;}
r2.endAt=this._target.totalFrames;
return;
}}
$ctor(){
super.$ctor();
this.scale=1;
this._action=({"v":0});
return;
}
},0);
$.cls(D,"perso$SkinManager","perso.SkinManager",()=>D.flash$display$Sprite,[],S=>class perso$SkinManager extends S{
constructor(){super();this.skin=null;this.skinLoader=null;this._skinColor=null;this.popiereTimer=null;this._direction=null;this._skinId=null;this.$__skinScale=NaN;this._action=null;this.$__useCache=false;this._cacheControl=null;this._frameControl=null;this.content=null}
get _skinScale(){return this.$__skinScale}set _skinScale(v){this.$__skinScale=(+v)}
get _useCache(){return this.$__useCache}set _useCache(v){this.$__useCache=(!!v)}
getClassByName(r1){r1=$.s(r1);
return D.flash$utils$getDefinitionByName(r1);
}
popiereTimerEvent(r1){let r2,r3,r4,t0,t1,s0,t2,t3,t4,t5,t6,t7,t8,t9,t10;
b40:{r2=null;
r3=undefined;
r4=null;
t0=(Math.random()<0.4);
t1=!t0;
s0=t0;
if(t1){break b40;}
t2=(!(this._action.v==50));
s0=t2;
}
b55:{t3=!s0;
if(t3){break b55;}
t4=(!(this._action.v==51));
s0=t4;
}
b70:{t5=!s0;
if(t5){break b70;}
t6=(!(this._action.v==2));
s0=t6;
}
b153:{if(!s0){break b153;}
r2=this.getChildList(this.skin.body);
r3=0;
l144:for(;;){if(r3<r2.length){b125:{t7=$.g(r2,r3);
r4=t7;
t8=(t7.name=="popiere");
t9=!t8;
s0=t8;
if(t9){break b125;}
t10=$.is(r4,D.flash$display$MovieClip);
s0=t10;
}
b140:{if(!s0){break b140;}
$.cast(r4,D.flash$display$MovieClip).play();
}
r3=(+r3+1);
continue l144;}
break b153;}}
return;
}
getChildList(r1,r2=null){let r4,r3,t0;
b21:{r4=null;
if(r2){break b21;}
r2=[];
}
r3=0;
l73:for(;;){if(r3<r1.numChildren){b69:{t0=r1.getChildAt(r3);
r4=t0;
if(!$.is(t0,D.flash$display$DisplayObjectContainer)){break b69;}
r2.push(r4);
this.getChildList($.cast(r4,D.flash$display$DisplayObjectContainer),r2);
}
r3=(+r3+1);
continue l73;}
return r2;
}}
onSkinReady(r1){let r2;
r2=this.skinLoader.getSkinById(this._skinId.v).classRef;
this.skin=$.n(r2);
this.content.addChild($.cast(this.skin,D.flash$display$DisplayObject));
this.skin.cacheAsBitmap=(!this._useCache);
this.updateAll();
this.popiereTimer.start();
this.dispatchEvent($.n(D.flash$events$Event,"onSkinReady"));
return;
}
onClickUser(r1){
this.dispatchEvent($.n(D.flash$events$Event,"onClickUser"));
return;
}
onOverUser(r1){
this.dispatchEvent($.n(D.flash$events$Event,"onOverUser"));
return;
}
onOutUser(r1){
this.dispatchEvent($.n(D.flash$events$Event,"onOutUser"));
return;
}
dispose(){
b48:{this.unloadSkin();
this.skinLoader.removeEventListener("onSkinLoaded",$.m(this,"onSkinReady"),false);
this.popiereTimer.removeEventListener("timer",$.m(this,"popiereTimerEvent"),false);
if(!this.parent){break b48;}
this.parent.removeChild(this);
}
return;
}
getSkinColorSlot(){let r1,r3,r4,r5,r6,r2,t0,t1,t2,t3,s0,t4;
r1=(0>>>0);
r3=undefined;
r4=null;
r5=null;
r6=undefined;
r2=[];
r1=(0>>>0);
l50:for(;;){if(r1<this.skinColor.nbSlot){r2.push(false);
r1=((+r1+1)>>>0);
continue l50;}
b182:{if(!this.skin){break b182;}
r3=this.getChildList(this.skin.body);
r1=(0>>>0);
l173:for(;;){if(r1<r3.length){b144:{t0=$.g(r3,r1);
r4=t0;
t1=t0.name.split("_");
r5=t1;
r6=$.g(t1,0).charCodeAt();
t2=(r5.length==2);
t3=!t2;
s0=t2;
if(t3){break b144;}
s0=(r6>=65);
}
b155:{t4=!s0;
if(t4){break b155;}
s0=(r6<=82);
}
b169:{if(!s0){break b169;}
$.p(r2,(r6-65),true);
}
r1=((+r1+1)>>>0);
continue l173;}
break b182;}}
return r2;
}}
unloadSkin(){
b35:{this.popiereTimer.stop();
if(!this.skin){break b35;}
this.skin.dispose();
this.content.removeChild($.cast(this.skin,D.flash$display$DisplayObject));
}
this.skin=null;
return;
}
updateAll(){
this.updateColor();
this.updateSkinScale();
this.updateCache();
this.updateState();
this.updateDirection();
return;
}
forceReload(){
this.unloadSkin();
this.skinLoader.loadSkin(this._skinId.v);
return;
}
step(){
this._frameControl.nextFrame();
this._cacheControl.nextFrame();
return;
}
updateState(){
b26:{if(!this.skin){break b26;}
this._frameControl.action=this._action.v;
this._cacheControl.action=this._action.v;
}
return;
}
updateCache(){let r1,r2,r3,r4,t0,t1,s0,t2,t3;
b176:{r1=undefined;
r2=null;
r3=undefined;
r4=undefined;
if(!this.skin){break b176;}
this._frameControl.removeAllItem();
this._cacheControl.removeAllItem();
r1=0;
l163:for(;;){if(r1<this.skin.body.numChildren){b85:{r2=this.skin.body.getChildAt(r1);
t0=($.g(r2.name.split("_"),0)=="cached");
t1=!t0;
s0=t0;
if(t1){break b85;}
t2=this._useCache;
s0=t2;
}
b159:{if(!s0){r2.visible=true;
t3=this._frameControl.addItem();
r4=t3;
t3.target=r2;
break b159;}
r2.visible=false;
r3=this._cacheControl.addItem();
r3.scale=Math.max(this.skinScale,0.1);
r3.target=r2;
this.skin.body.addChildAt(r3,r1);
r1=(+r1+1);
}
r1=(+r1+1);
continue l163;}
break b176;}}
return;
}
updateDirection(){
b27:{if(!this.skin){break b27;}
this.content.scaleX=((Number(this._direction.v)*2)-1);
}
return;
}
updateSkinScale(){let t0,t1,t2,r1,t3;
b34:{if(!this.skin){break b34;}
t0=this.skin;
t1=this.skin;
t2=Math.max(this._skinScale,0.1);
r1=t2;
t1.scaleY=t2;
t3=r1;
r1=undefined;
t0.scaleX=t3;
}
return;
}
updateSkinColor(){
this.updateColor();
this._cacheControl.updateCache();
return;
}
updateColor(){let r1,r2,r3,r4,r5,r6,t0,t1,t2,s0,t3;
b218:{r1=undefined;
r2=undefined;
r3=null;
r4=null;
r5=undefined;
r6=undefined;
if(!this.skin){break b218;}
r1=this.getChildList(this.skin.body);
r2=0;
l209:for(;;){if(r2<r1.length){b109:{r3=$.g(r1,r2);
t0=r3.name.split("_");
r4=t0;
r5=$.g(t0,0).charCodeAt();
t1=(r4.length==2);
t2=!t1;
s0=t1;
if(t2){break b109;}
s0=(r5>=65);
}
b120:{t3=!s0;
if(t3){break b120;}
s0=(r5<=82);
}
b205:{if(!s0){break b205;}
r6=$.m(r3.transform,"colorTransform");
if(!(D.perso$SkinManager.colorList.length>$.g(this.skinColor.color,(r5-65)))){break b205;}
r6.color=$.g($.g(D.perso$SkinManager.colorList,$.g(this.skinColor.color,(r5-65))),Number($.g(r4,1)));
r3.transform.colorTransform=r6;
}
r2=(+r2+1);
continue l209;}
break b218;}}
return;
}
get clickable(){
return (!!this.content.buttonMode);
}
set clickable(r1){r1=(!!r1);
b107:{if(!r1){this.content.removeEventListener("click",$.m(this,"onClickUser"),false);
this.content.removeEventListener("mouseOver",$.m(this,"onOverUser"),false);
this.content.removeEventListener("mouseOut",$.m(this,"onOutUser"),false);
this.content.buttonMode=false;
this.content.mouseChildren=true;
break b107;}
this.content.addEventListener("click",$.m(this,"onClickUser"),false);
this.content.addEventListener("mouseOver",$.m(this,"onOverUser"),false);
this.content.addEventListener("mouseOut",$.m(this,"onOutUser"),false);
this.content.buttonMode=true;
this.content.mouseChildren=false;
}
return;
}
set skinColor(r1){
this._skinColor=r1;
this.updateSkinColor();
return;
}
get skinColor(){
return this._skinColor;
}
set skinId(r1){r1=(r1|0);
b37:{if(this._skinId.v==r1){break b37;}
this._skinId=({"v":r1});
this.unloadSkin();
this.skinLoader.loadSkin(this._skinId.v);
}
return;
}
get skinId(){
return (this._skinId.v|0);
}
set action(r1){r1=(r1|0);
b27:{if(this._action.v==r1){break b27;}
this._action=({"v":r1});
this.updateState();
}
return;
}
get action(){
return (this._action.v|0);
}
set direction(r1){r1=(!!r1);
b27:{if(this._direction.v==r1){break b27;}
this._direction=({"v":r1});
this.updateDirection();
}
return;
}
get direction(){
return (!!this._direction.v);
}
set skinScale(r1){r1=(+r1);
b31:{if(this._skinScale==r1){break b31;}
this._skinScale=r1;
this.updateSkinScale();
this._cacheControl.scale=r1;
this._cacheControl.updateCache();
}
return;
}
get skinScale(){
return this._skinScale;
}
get useCache(){
return this._useCache;
}
set useCache(r1){r1=(!!r1);
b46:{if(this._useCache==r1){break b46;}
this._useCache=r1;
this.updateCache();
this.updateState();
this.content.cacheAsBitmap=(!this._useCache);
if(!this.skin){break b46;}
this.skin.cacheAsBitmap=(!this._useCache);
}
return;
}
$ctor(){
super.$ctor();
this._skinId=({"v":-1});
this._action=({"v":0});
this.skin=null;
this._skinColor=$.n(D.perso$SkinColor);
this.skinLoader=$.n(D.perso$SkinLoader);
this._direction=({"v":true});
this._useCache=true;
this._skinScale=1;
this.skinLoader.addEventListener("onSkinLoaded",$.m(this,"onSkinReady"),false,0,true);
this.content=$.n(D.flash$display$Sprite);
this.clickable=true;
this.addChild(this.content);
this._cacheControl=$.n(D.perso$SkinCacheControl);
this._frameControl=$.n(D.perso$SkinFrameControl);
this.popiereTimer=$.n(D.flash$utils$Timer,4000);
this.popiereTimer.addEventListener("timer",$.m(this,"popiereTimerEvent"),false,0,true);
return;
}
static colorList=undefined;
},function(){
this.colorList=[[987679,2074],[1973820,1315890],[3289670,2631750],[4605530,3289680],[5921390,4605540],[7237250,5921410],[8553120,7237280],[9868980,8553150],[11184850,9211080],[12500720,9869010],[0,0],[1973790,1315860],[5263440,2631720],[5063995,3945010],[8157566,4012082],[6051663,5391682],[10461090,7829369],[14606046,10986668],[15790320,13158600],[16448250,14803425],[2834954,1517066],[4016650,2700810],[6056202,4015370],[7968010,5329740],[12764527,8814979],[12244559,7968010],[10074634,7243530],[12244490,9876746],[13757706,10930442],[15597386,12112138],[24064,16384],[31744,20992],[45824,27392],[58112,31744],[65280,47616],[8453888,57344],[12123904,6551296],[14942039,11792384],[14745530,10939768],[9615045,5143698],[194,115],[255,169],[24319,255],[44031,24319],[50687,30686],[65535,48594],[11141119,60927],[11330047,8632050],[7988180,7972782],[8490495,5137088],[6029521,3539097],[8913151,4653263],[12845311,8192222],[12872191,11206911],[14585343,10310098],[13602303,11885012],[16777215,11246847],[16777215,12105983],[16777215,14280959],[16777215,16777215],[16711751,11862067],[16711797,12386358],[16711856,14221411],[16711935,13893803],[16730879,16711935],[16748543,16734719],[16759021,16745408],[16772572,16766131],[16777215,15589837],[16777182,14931906],[10878976,8192000],[14090240,9118464],[16711680,11599872],[16731392,16717568],[16751872,16734976],[16765440,16749056],[16776960,16760064],[16777039,16765952],[16777123,16771113],[16777175,16769938],[6039040,4199424],[7619584,4467991],[10694144,8525568],[11096320,7945472],[16742240,12281967],[14585219,11300205],[14789816,11437707],[15777436,11959647],[16766399,14463373],[15589837,13087150]];
return;
});
$.cls(D,"ui$Cursor","ui.Cursor",()=>D.flash$display$Sprite,[],S=>class ui$Cursor extends S{
constructor(){super();this.source=null;this.cursor=null}
setCursor(r1=null){r1=$.s(r1);
b89:{if(!r1){this.clear();
break b89;}
b70:{if(this.cursor){break b70;}
this.cursor=$.n(this.source);
this.addChild(this.cursor);
D.flash$ui$Mouse.hide();
this.stage.addEventListener(D.flash$events$MouseEvent.MOUSE_MOVE,$.m(this,"moveEvent"),false,0,true);
this.moveEvent();
}
this.cursor.gotoAndStop(r1);
}
return;
}
moveEvent(r1=null){
b30:{this.cursor.x=this.mouseX;
this.cursor.y=this.mouseY;
if(!r1){break b30;}
r1.updateAfterEvent();
}
return;
}
clear(){
b47:{if(!this.cursor){break b47;}
D.flash$ui$Mouse.show();
this.stage.removeEventListener(D.flash$events$MouseEvent.MOUSE_MOVE,$.m(this,"moveEvent"),false);
this.removeChild(this.cursor);
this.cursor=null;
}
return;
}
$ctor(){
super.$ctor();
this.mouseEnabled=false;
this.mouseChildren=false;
return;
}
},0);
$.cls(D,"perso$SkinFrameItem","perso.SkinFrameItem",()=>D.flash$display$Sprite,[],S=>class perso$SkinFrameItem extends S{
constructor(){super();this._target=null;this._action=null;this._actionObj=null;this._labelMemory=null;this.$_curPos=0}
get curPos(){return this.$_curPos}set curPos(v){this.$_curPos=(v>>>0)}
set action(r1){r1=(r1>>>0);
this._action=({"v":r1});
this.curPos=0;
this._actionObj=$.g(this._labelMemory,r1);
this._target.gotoAndStop(this._actionObj.startAt);
return;
}
nextFrame(){let r1,r2;
b75:{if(this._actionObj.startAt==this._actionObj.endAt){break b75;}
b59:{r1=this;
r2=(this.curPos+1);
r1.curPos=r2;
r2=undefined;
r1=undefined;
if(!((this._actionObj.startAt+this.curPos)>this._actionObj.endAt)){break b59;}
this.curPos=0;
}
this._target.gotoAndStop((this._actionObj.startAt+this.curPos));
}
return;
}
get target(){
return this._target;
}
set target(r1){let r4,r5,r2,r3,t0,t1;
r4=undefined;
r5=undefined;
this._target=r1;
this._labelMemory={};
this._actionObj=null;
this.curPos=0;
r2=null;
r3=0;
l156:for(;;){if(r3<this._target.currentLabels.length){b152:{t0=$.g(this._target.currentLabels,r3).name.split("action_");
r4=t0;
if(t0.length!=2){break b152;}
b127:{t1={};
r5=t1;
t1.startAt=$.g(this._target.currentLabels,r3).frame;
if(!r2){break b127;}
r2.endAt=(r5.startAt-1);
}
$.p(this._labelMemory,($.g(r4,1)>>>0),r5);
r2=r5;
}
r3=(+r3+1);
continue l156;}
r2.endAt=this._target.totalFrames;
return;
}}
$ctor(){
super.$ctor();
this.curPos=0;
this._action=({"v":0});
this._actionObj=null;
return;
}
},0);
$.cls(D,"Mcache","Mcache",()=>D.flash$display$MovieClip,[],S=>class Mcache extends S{
$ctor(){
super.$ctor();
return;
}
},0);
$.cls(D,"Viewskin","Viewskin",()=>D.flash$display$MovieClip,[],S=>class Viewskin extends S{
constructor(){super();this.skin=null;this.$_dataAdr=null;this.$_initialized=false}
get dataAdr(){return this.$_dataAdr}set dataAdr(v){this.$_dataAdr=$.s(v)}
get initialized(){return this.$_initialized}set initialized(v){this.$_initialized=(!!v)}
startAppli(){let r2,r3,t0,t1,s0,t2,s1,t3,t4,t5,r1,t6,t7,t8;
b59:{r2=undefined;
r3=null;
this.initialized=true;
if(!this.loaderInfo.url.search(new RegExp("\\/\\/\\/"))){this.dataAdr="";
break b59;}
this.dataAdr="";
}
b163:{D.perso$SkinLoader.skinAdr=(this.dataAdr+"skin/");
this.skin=$.n(D.perso$SkinManager);
this.addChild(this.skin);
this.skin.useCache=false;
this.skin.addEventListener("onSkinReady",$.m(this,"onSkinReady"),false,0,true);
this.skin.addEventListener("onClickUser",$.m(this,"onClickUserEvt"),false,0,true);
t0=!this.stage.loaderInfo.parameters.ACTION;
t1=this.skin;
s0=t1;
if(t0){s1=0;
break b163;}
t2=(this.stage.loaderInfo.parameters.ACTION|0);
s1=t2;
}
b205:{s0.action=s1;
t3=!this.stage.loaderInfo.parameters.SKINCOLOR;
t4=this.skin.skinColor;
s0=t4;
if(t3){s1="";
break b205;}
t5=$.s(this.stage.loaderInfo.parameters.SKINCOLOR);
s1=t5;
}
b241:{s0.readStringColor(s1);
this.skin.updateSkinColor();
if(this.stage.loaderInfo.parameters.SHOWSKIN!="0"){s0=true;
break b241;}
s0=false;
}
b288:{r1=s0;
if(!r1){break b288;}
b285:{t6=!this.stage.loaderInfo.parameters.SKINID;
t7=this.skin;
s0=t7;
if(t6){s1=0;
break b285;}
t8=(this.stage.loaderInfo.parameters.SKINID|0);
s1=t8;
}
s0.skinId=s1;
}
b372:{if(!Number(this.stage.loaderInfo.parameters.FONDID)){break b372;}
r2=$.n(D.flash$display$Loader);
r2.contentLoaderInfo.addEventListener(D.flash$events$Event.INIT,$.m(this,"onFondLoaded"),false,0,true);
r2.load($.n(D.flash$net$URLRequest,("/scripts/download.php?&ID="+this.stage.loaderInfo.parameters.FONDID)));
this.addChildAt(r2,0);
}
b404:{if(!this.stage.loaderInfo.parameters.CLICKURL){this.skin.clickable=false;
break b404;}
this.skin.clickable=true;
}
b446:{if(Number(this.stage.loaderInfo.parameters.SHOWBIG)){break b446;}
r3=$.n(D.Mcache);
this.addChildAt(r3,1);
}
return;
}
onClickUserEvt(r1){
D.flash$net$navigateToURL($.n(D.flash$net$URLRequest,this.stage.loaderInfo.parameters.CLICKURL),"_self");
return;
}
onFondLoaded(r1){
r1.currentTarget.content.width=this.stage.stageWidth;
r1.currentTarget.content.height=this.stage.stageHeight;
return;
}
onSkinReady(r1){let r3,r4,r5,t0,t1,t2,r2,t3,t4,t5,t6;
b133:{r3=NaN;
r4=NaN;
t0=this.skin;
t1=this.skin;
r5=0;
t1.x=0;
t2=r5;
r5=undefined;
t0.y=t2;
r2=this.skin.getBounds(this);
if(Number(this.stage.loaderInfo.parameters.SHOWBIG)!=1){break b133;}
b114:{r3=15;
t3=((this.stage.stageWidth-r3)/r2.width);
r4=t3;
if(!((t3*r2.height)>(this.stage.stageHeight-r3))){break b114;}
r4=((this.stage.stageHeight-r3)/r2.height);
}
t4=this.skin;
t5=this.skin;
r5=r4;
t5.scaleY=r4;
t6=r5;
r5=undefined;
t4.scaleX=t6;
}
r2=this.skin.getBounds(this);
this.skin.x=(this.skin.x+Math.round((((this.stage.stageWidth-r2.width)/2)-r2.x)));
this.skin.y=(this.skin.y+Math.round((((this.stage.stageHeight-r2.height)/2)-r2.y)));
return;
}
EnterFrame(r1){let t0,t1,s0,t2,t3,t4;
b21:{t0=(!this.initialized);
t1=!t0;
s0=t0;
if(t1){break b21;}
t2=(this.stage.stageWidth>50);
s0=t2;
}
b36:{t3=!s0;
if(t3){break b36;}
t4=(this.stage.stageHeight>0);
s0=t4;
}
b47:{if(!s0){break b47;}
this.startAppli();
}
b58:{if(!this.skin){break b58;}
this.skin.step();
}
return;
}
$ctor(){
super.$ctor();
D.bbl$GlobalProperties.stage=this.stage;
this.initialized=false;
this.addEventListener("enterFrame",$.m(this,"EnterFrame"),false,0,true);
return;
}
},0);
}})
