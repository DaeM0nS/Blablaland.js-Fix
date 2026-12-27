({w:750,h:425,fps:12,bg:52479,classes:{"Map":13},
sym:{"0":{"t":3,"n":1,"f":[[]]},"1":{"t":5,"w":950,"h":425,"u":"/data/media/77e9c741ec20a1d4.png"},"2":{"t":1,"b":[0,0,950,425],"d":[[[4,1,[20,0,0,20,0,0],0,1],"m0 0 19000 0 0 8500-19000 0 0-8500z"]]},"3":{"t":3,"n":1,"f":[[{"d":1,"c":2,"m":[1,0,0,1,0,0]}]]},"4":{"t":3,"n":1,"f":[[{"d":1,"c":3,"m":[1,0,0,1,0,0],"fl":[["glow",0,1,10,10,10,3,0,0]]}]]},"5":{"t":5,"w":950,"h":425,"u":"/data/media/d1c84381b17c7d6f.png"},"6":{"t":1,"b":[0,0,950,425],"d":[[[4,5,[20,0,0,20,0,0],0,1],"m0 0 19000 0 0 8500-19000 0 0-8500z"]]},"7":{"t":3,"n":1,"f":[[{"d":1,"c":6,"m":[1,0,0,1,0,0]}]]},"8":{"t":3,"n":1,"f":[[{"d":1,"c":4,"m":[1,0,0,1,0,0],"n":"plan_5"},{"d":3,"c":7,"m":[1,0,0,1,0,0]}]]},"9":{"t":3,"n":1,"f":[[]]},"10":{"t":1,"b":[0,0,664.25,188.55],"d":[[[0,16776960,255],"m13285 2493q0 93-79 547-90 522-166 711-25-18-32-35-7-15-7-50 0-24 63-308 63-283 63-338 38-179 60-356 19-154 19-236 0-121-82-270-81-148-220-283-322-312-708-354l-351 0q-431 185-628 472-157 227-191 571-20 200-17 609-11 364-107 587l-25 11q-23-17-31-39-7-18-7-55 0-67 48-225 47-159 47-245 0-315 15-466 24-292 59-446 60-272 265-465 81-76 187-208 103-104 275-157 404-124 710-27 108 35 214 101l149 102q243 142 368 390 109 216 109 462zm-13259-711q1424 554 2922 446 88 0 216-30l37-9q1558-110 2957-732 860-382 1628-929 420-299 873-523 351-43 432 258l0 16q-514-303-1017 167l-67 62q55 113 56 249 297 403 731 575l9-2 224-19 28-7q456-31 865 75l16-7q155 9 280 71l8-3q238 90 172 371l-2 11q336 73 284 359-370-219-456-639-776 94-1419-50-263 99-534-278-82-114-183-214-112-111-87-225-87-82-40-225-109 95-225 182-2075 1563-4604 1586l-277-2q-1593 429-2848-514-17-13 21-20zm8673-353q99 39-2-3l2 3zm-5777 868 101-10-101 10z"]]},"11":{"t":3,"n":1,"f":[[{"d":1,"c":10,"m":[1.26666,0,0,1,-7.5,241.45]}]]},"12":{"t":3,"n":1,"f":[[{"d":1,"c":9,"m":[1,0,0,1,231.85,-3.25],"n":"environmentMap"},{"d":3,"c":11,"m":[0.99998,0,0,1,0,0],"n":"surfaceMap"}]]},"13":{"t":3,"n":1,"f":[[{"d":1,"c":8,"m":[1,0,0,1,0,0],"n":"graphic"},{"d":5,"c":12,"m":[1,0,0,1,0,0],"x":[1,1,1,0.5,0,0,0,0],"n":"physic"}]]}},
code($,D){
$.cls(D,"map$mapContent$prehistoire$Prehistoire","map.mapContent.prehistoire.Prehistoire",()=>D.flash$events$EventDispatcher,[],S=>class map$mapContent$prehistoire$Prehistoire extends S{
constructor(){super();this.map=null;this.fxLoader=null;this.fxManager=null}
init(){let r1;
b71:{r1=null;
if(this.map.camera.persistentData.PREHISTOIRE){this.map.camera.persistentData.PREHISTOIRE.starter=this;
break b71;}
r1=this.map.camera.getClassByName("fx.FxLoader");
this.fxLoader=$.n(r1);
this.fxLoader.addEventListener("onFxLoaded",$.m(this,"onFxLoaded"));
this.fxLoader.loadFx(24);
}
return;
}
onFxLoaded(r1){
this.fxManager=$.n(this.fxLoader.lastLoad.classRef);
this.fxManager.startPrehistoire(this.map,this);
return;
}
dispose(){
b20:{if(!this.fxLoader){break b20;}
this.fxLoader.removeEventListener("onFxLoaded",$.m(this,"onFxLoaded"));
}
return;
}
$ctor(){
super.$ctor();
return;
}
},0);
$.cls(D,"bbl$ExternalSecurity","bbl.ExternalSecurity",()=>D.flash$display$MovieClip,[],S=>class bbl$ExternalSecurity extends S{
$ctor(){
super.$ctor();
return;
}
static _securityInit=null;
static securityInit(){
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
b38:{if(!this.camera){break b38;}
b28:{t0=(!!this.camera.haveBlablaland());
t1=!t0;
s0=t0;
if(t1){break b28;}
t2=(!!this.camera.mainUser);
s0=t2;
}
if(!s0){break b38;}
this.camera.teleportToRespawn();
}
return;
}
executeFxActivity(r1){let r2,t0,t1,s0,t2,t3,t4,t5,t6,t7,t8,t9,t10,t11;
b25:{r2=false;
if(!this.camera){break b25;}
if(!this.camera.haveBlablaland()){break b25;}
r2=true;
}
b40:{t0=(!!r1.certified);
t1=t0;
s0=t0;
if(t1){break b40;}
s0=(!r2);
}
b64:{t2=!s0;
if(t2){break b64;}
t3=(r1.eventType==10);
t4=t3;
s0=t3;
if(t4){break b64;}
t5=(r1.eventType==21);
s0=t5;
}
b77:{if(!s0){break b77;}
r1.walker.landdingFx(r1.lastSpeed);
}
b92:{if(r1.eventType!=40){break b92;}
r1.walker.startWalkFx();
}
b107:{if(r1.eventType!=41){break b107;}
r1.walker.stopWalkFx();
}
b122:{if(r1.eventType!=50){break b122;}
r1.walker.startGrimpeFx();
}
b137:{if(r1.eventType!=51){break b137;}
r1.walker.stopGrimpeFx();
}
b155:{t6=(r1.eventType==60);
t7=!t6;
s0=t6;
if(t7){break b155;}
t8=(!!r1.walker.clientControled);
s0=t8;
}
b165:{if(!s0){break b165;}
r1.walker.startSwimFx();
}
b183:{t9=(r1.eventType==61);
t10=!t9;
s0=t9;
if(t10){break b183;}
t11=(!!r1.walker.clientControled);
s0=t11;
}
b193:{if(!s0){break b193;}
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
$.cls(D,"Map","Map",()=>D.map$MapBase,[],S=>class Map extends S{
constructor(){super();this.prehistoire=null}
dispose(){
b15:{if(!this.prehistoire){break b15;}
this.prehistoire.dispose();
}
return;
}
onPrehistoireReady(r1){
this.dispatchEvent($.n(D.flash$events$Event,"onMapReady"));
return;
}
onInitMap(){
this.camera.physic.addCloudTileColor(16776960);
this.prehistoire=$.n(D.map$mapContent$prehistoire$Prehistoire);
this.prehistoire.addEventListener("onFxReady",$.m(this,"onPrehistoireReady"));
this.prehistoire.map=this;
this.prehistoire.init();
return;
}
onStartMap(){
return;
}
onOverLimitEvent(r1){let r2;
b23:{r2=false;
if(!this.camera){break b23;}
if(!this.camera.haveBlablaland()){break b23;}
r2=true;
}
b35:{if(r1.walker.clientControled){break b35;}
r2=false;
}
b156:{if(!r2){break b156;}
if(!(r1.walker.position.x<0)){if(!(r1.walker.position.x>=this.mapWidth)){if(!(r1.walker.position.y>=this.mapHeight)){if(!(r1.walker.position.y<0)){break b156;}
break b156;}
r1.walker.position.y=0;
this.camera.movePersoToMap(814);
break b156;}
r1.walker.position.x=0;
this.camera.movePersoToMap(817);
break b156;}
r1.walker.position.x=(this.mapWidth-1);
this.camera.movePersoToMap(813);
}
return;
}
$ctor(){
super.$ctor();
this.mapWidth=950;
this.mapHeight=425;
this.horizonHeight=425;
this.skyLayer=false;
this.lightEffect=false;
this.fogEffect=false;
this.rainEffect=true;
return;
}
},0);
}})
