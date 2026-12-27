({w:950,h:450,fps:12,bg:52479,classes:{"Map":13},
sym:{"0":{"t":3,"n":1,"f":[[]]},"1":{"t":5,"w":951,"h":426,"u":"/data/media/0d8e327209638498.jpg","a":"/data/media/90519405c7977d8e.png"},"2":{"t":1,"b":[0,0,951,426],"d":[[[4,1,[20,0,0,20,0,0],0,0],"m19020 8520-19020 0 0-8520 19020 0 0 8520z"]]},"3":{"t":3,"n":1,"f":[[]]},"4":{"t":5,"w":951,"h":426,"u":"/data/media/e48d66013e226b2d.jpg","a":"/data/media/8156717555195fc7.png"},"5":{"t":5,"w":136,"h":425,"u":"/data/media/8c6952173c5522e5.jpg","a":"/data/media/d606c6b4892a358e.png"},"6":{"t":1,"b":[0,0,951,426],"d":[[[4,5,[20,0,0,20,814,0],1,0],"m19000 0 0 8500-2720 0 0-4300 1019 0 0-4200 1701 0z"],[[4,4,[20,0,0,20,0,0],0,0],"m19020 8520-19020 0 0-8520 19020 0 0 8520z"]]},"7":{"t":3,"n":1,"f":[[{"d":1,"c":2,"m":[1,0,0,1,0,0]},{"d":2,"c":3,"m":[1,0,0,1,0,0],"n":"userContent"},{"d":5,"c":6,"m":[1,0,0,1,0,0]}]]},"8":{"t":3,"n":1,"f":[[{"d":1,"c":7,"m":[1,0,0,1,0,0],"n":"plan_5"}]]},"9":{"t":3,"n":1,"f":[[]]},"10":{"t":1,"b":[0,0,1092.45,425],"d":[[[0,16711935,255],"m21849 2090 0 4679-1560 0 0-4679 1560 0zm-4550 5089-70 0 0-2315-1288 0 0-4606-12800 62 0 7282 3859-65q177-28 365-148l376-251q289-167 540-121 88 16 198 63l177 78 298 123q138 59 177 67 35 8 129 44 142 40 451 71 92 9 209 38l147 35 6292-3 0 346 940 0 0-700zm-17299-7179 18999 0 0 8500-18999 0 0-8500z"],[[0,16776960,255],"m13854 6098q13 17 7 53l-14 53q-623-241-1540-389-280-46-580-81l-260-30q-46-9 17-37 56-26 137-43 704 38 1539 260 417 111 694 214zm-5473-511-274 44q-6-73 0-100 963-204 1895-109 466 48 739 136l-9 46q-9 50-5 67-739-224-1727-155-302 21-619 71zm-1815 221q18-10 95 17 74 26 80 38-511 53-1464 380-853 315-870 315-26 0-29-18-3-20 16-82 916-375 1636-550 360-87 536-100z"],[[0,16711680,255],"m17229 7179 70 0 0 700-940 0 0-346 870-1 0-353z"]]},"11":{"t":3,"n":1,"f":[[{"d":1,"c":10,"m":[1,0,0,1,0,0]}]]},"12":{"t":3,"n":1,"f":[[{"d":1,"c":9,"m":[1,0,0,1,0,0],"n":"environmentMap"},{"d":3,"c":11,"m":[1,0,0,1,0,0],"n":"surfaceMap"}]]},"13":{"t":3,"n":1,"f":[[{"d":1,"c":8,"m":[1,0,0,1,0,0],"n":"graphic"},{"d":3,"c":12,"m":[1,0,0,1,0,0],"n":"physic"}]]}},
code($,D){
$.cls(D,"bbl$ExternalSecurity","bbl.ExternalSecurity",()=>D.flash$display$MovieClip,[],S=>class bbl$ExternalSecurity extends S{
$ctor(){
super.$ctor();
return;
}
static _securityInit=undefined;
static securityInit(){
D.flash$system$Security.allowDomain("*.niveau99.com");
D.flash$system$Security.allowDomain("*.blablaland.com");
D.flash$system$Security.allowDomain("niveau99.com");
D.flash$system$Security.allowDomain("blablaland.com");
return;
}
},function(){
this._securityInit=this.securityInit();
return;
});
$.cls(D,"map$MapBase","map.MapBase",()=>D.bbl$ExternalSecurity,[],S=>class map$MapBase extends S{
constructor(){super();this.$_mapWidth=NaN;this.$_mapHeight=NaN;this.$_horizonHeight=NaN;this.$_fogEffect=true;this.$_skyLayer=true;this.$_lightEffect=true;this.$_rainEffect=true;this.$_rainEffectVolume=1;this.$_depthScrollEffect=true;this.$_walkSpeed=1;this.$_swimSpeed=1;this.$_jumpStrength=1;this.$_gravity=1;this.graphic=null;this.physic=null;this.camera=null}
get mapWidth(){return this.$_mapWidth}set mapWidth(v){this.$_mapWidth=(+v)}
get mapHeight(){return this.$_mapHeight}set mapHeight(v){this.$_mapHeight=(+v)}
get horizonHeight(){return this.$_horizonHeight}set horizonHeight(v){this.$_horizonHeight=(+v)}
get fogEffect(){return this.$_fogEffect}set fogEffect(v){this.$_fogEffect=(!!v)}
get skyLayer(){return this.$_skyLayer}set skyLayer(v){this.$_skyLayer=(!!v)}
get lightEffect(){return this.$_lightEffect}set lightEffect(v){this.$_lightEffect=(!!v)}
get rainEffect(){return this.$_rainEffect}set rainEffect(v){this.$_rainEffect=(!!v)}
get rainEffectVolume(){return this.$_rainEffectVolume}set rainEffectVolume(v){this.$_rainEffectVolume=(+v)}
get depthScrollEffect(){return this.$_depthScrollEffect}set depthScrollEffect(v){this.$_depthScrollEffect=(!!v)}
get walkSpeed(){return this.$_walkSpeed}set walkSpeed(v){this.$_walkSpeed=(+v)}
get swimSpeed(){return this.$_swimSpeed}set swimSpeed(v){this.$_swimSpeed=(+v)}
get jumpStrength(){return this.$_jumpStrength}set jumpStrength(v){this.$_jumpStrength=(+v)}
get gravity(){return this.$_gravity}set gravity(v){this.$_gravity=(+v)}
dispose(){
return;
}
onInitMap(){
this.dispatchEvent($.n(D.flash$events$Event,"onMapReady"));
return;
}
onStartMap(){
return;
}
onMeteoGenerated(){
return;
}
onNewUser(r1,r2){r2=(r2>>>0);
return;
}
onLostUser(r1,r2){r2=(r2>>>0);
return;
}
onOverLimitEvent(r1){
return;
}
onFloorEvent(r1){
this.executeFxActivity(r1);
return;
}
onEnvironmentEvent(r1){
return;
}
onInteractivEvent(r1){
return;
}
onSocketMessage(r1){
return;
}
onUserFxActivity(r1,r2,r3,r4,r5){r3=(r3>>>0);r4=(!!r4);r5=(!!r5);
return;
}
onMapFxActivity(r1,r2,r3,r4){r2=(r2>>>0);r3=(!!r3);r4=(!!r4);
return;
}
onChangeMapError(r1){let t0,t1,s0,t2;r1=(r1>>>0);
b34:{if(!this.camera){break b34;}
b25:{t0=(!!this.camera.haveBlablaland());
t1=!t0;
s0=t0;
if(t1){break b25;}
t2=(!!this.camera.mainUser);
s0=t2;
}
if(!s0){break b34;}
this.camera.teleportToRespawn();
}
return;
}
executeFxActivity(r1){let r2,t0,t1,s0,t2,t3,t4,t5,t6,t7,t8,t9,t10,t11;
b21:{r2=false;
if(!this.camera){break b21;}
if(!this.camera.haveBlablaland()){break b21;}
r2=true;
}
b36:{t0=(!!r1.certified);
t1=t0;
s0=t0;
if(t1){break b36;}
s0=(!r2);
}
b60:{t2=!s0;
if(t2){break b60;}
t3=(r1.eventType==10);
t4=t3;
s0=t3;
if(t4){break b60;}
t5=(r1.eventType==21);
s0=t5;
}
b73:{if(!s0){break b73;}
r1.walker.landdingFx(r1.lastSpeed);
}
b88:{if(r1.eventType!=40){break b88;}
r1.walker.startWalkFx();
}
b103:{if(r1.eventType!=41){break b103;}
r1.walker.stopWalkFx();
}
b118:{if(r1.eventType!=50){break b118;}
r1.walker.startGrimpeFx();
}
b133:{if(r1.eventType!=51){break b133;}
r1.walker.stopGrimpeFx();
}
b151:{t6=(r1.eventType==60);
t7=!t6;
s0=t6;
if(t7){break b151;}
t8=(!!r1.walker.clientControled);
s0=t8;
}
b161:{if(!s0){break b161;}
r1.walker.startSwimFx();
}
b179:{t9=(r1.eventType==61);
t10=!t9;
s0=t9;
if(t10){break b179;}
t11=(!!r1.walker.clientControled);
s0=t11;
}
b189:{if(!s0){break b189;}
r1.walker.stopSwimFx();
}
return;
}
$ctor(){
super.$ctor();
this.physic.visible=false;
return;
}
},0);
$.cls(D,"map$mapContent$house$HouseBase","map.mapContent.house.HouseBase",()=>D.map$MapBase,[],S=>class map$mapContent$house$HouseBase extends S{
constructor(){super();this.GB=null;this.SM=null;this.mapList=null;this.$_fxFileId=0;this.$_fxObjectId=0;this.fxLoader=null}
get fxFileId(){return this.$_fxFileId}set fxFileId(v){this.$_fxFileId=(v>>>0)}
get fxObjectId(){return this.$_fxObjectId}set fxObjectId(v){this.$_fxObjectId=(v>>>0)}
getCurMapIndex(){let r1;
r1=(0>>>0);
l30:for(;;){if(r1<this.mapList.length){if($.g(this.mapList,r1)!=this.camera.mapId){r1=((+r1+1)>>>0);
continue l30;}
return (r1|0);
}
return -1;
}}
getOutFromHouse(){let r1;
r1=$.n(this.SM);
r1.bitWriteUnsignedInt(this.GB.BIT_TYPE,10);
r1.bitWriteUnsignedInt(this.GB.BIT_STYPE,1);
this.camera.blablaland.send(r1);
return;
}
onInitMap(){let r1;
this.GB=this.camera.getClassByName("bbl.GlobalProperties");
this.SM=this.camera.getClassByName("net.SocketMessage");
r1=this.camera.getClassByName("fx.FxLoader");
this.fxLoader=$.n(r1);
this.fxLoader.addEventListener("onFxLoaded",$.m(this,"onFxLoadedEvt"));
this.fxLoader.loadFx(this.fxFileId);
return;
}
subInitMap(){
super.onInitMap();
return;
}
onFxLoadedEvt(r1){let r2;
r2=$.n(this.fxLoader.lastLoad.classRef);
r2.camera=this.camera;
r2.setHouseParam(this.fxObjectId);
return;
}
dispose(){
super.dispose();
return;
}
onStartMap(){
super.onStartMap();
return;
}
$ctor(){
super.$ctor();
this.mapList=[];
return;
}
},0);
$.cls(D,"Map","Map",()=>D.map$mapContent$house$HouseBase,[],S=>class Map extends S{
onInitMap(){
this.camera.physic.addCloudTileColor(16776960);
super.onInitMap();
return;
}
onInteractivEvent(r1){let t0,t1,s0,t2,t3,t4;
b26:{t0=(r1.walker.interactiv==1200);
t1=!t0;
s0=t0;
if(t1){break b26;}
t2=(!!r1.walker.clientControled);
s0=t2;
}
b40:{t3=!s0;
if(t3){break b40;}
t4=(r1.walker.walking==0);
s0=t4;
}
b56:{if(!s0){break b56;}
r1.walker.interactiv=0;
this.getOutFromHouse();
}
return;
}
onFloorEvent(r1){let t0,t1,s0,t2,t3,t4,t5,t6,t7,t8,t9;
b18:{t0=(r1.eventType<40);
t1=!t0;
s0=t0;
if(t1){break b18;}
t2=(!!r1.certified);
s0=t2;
}
b90:{if(!s0){break b90;}
b43:{t3=(r1.newColor==16711680);
t4=!t3;
s0=t3;
if(t4){break b43;}
t5=(!!r1.walker.clientControled);
s0=t5;
}
b67:{t6=!s0;
if(t6){break b67;}
t7=(r1.eventType==10);
t8=t7;
s0=t7;
if(t8){break b67;}
t9=(r1.eventType==30);
s0=t9;
}
if(!s0){r1.walker.interactiv=0;
break b90;}
r1.walker.interactiv=1200;
}
super.onFloorEvent(r1);
return;
}
$ctor(){
super.$ctor();
this.mapWidth=950;
this.mapHeight=425;
this.horizonHeight=425;
this.fxFileId=33;
this.fxObjectId=224;
this.lightEffect=false;
this.fogEffect=false;
this.skyLayer=false;
this.rainEffect=false;
return;
}
},0);
}})
