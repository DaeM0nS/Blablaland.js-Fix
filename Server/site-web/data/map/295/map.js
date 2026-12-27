({w:750,h:425,fps:12,bg:52479,classes:{"Map":12},
sym:{"0":{"t":3,"n":1,"f":[[]]},"1":{"t":5,"w":750,"h":425,"u":"/data/media/ceb1e32446efe4a8.jpg"},"2":{"t":1,"b":[0,0,750,425],"d":[[[4,1,[20,0,0,20,0,0],0,0],"m0 0 15000 0 0 8500-15000 0 0-8500z"]]},"3":{"t":3,"n":1,"f":[[]]},"4":{"t":5,"w":750,"h":425,"u":"/data/media/873f55a41e46f419.jpg","a":"/data/media/95d897156706a48e.png"},"5":{"t":1,"b":[0,0,750,425],"d":[[[4,4,[20,0,0,20,0,0],0,0],"m0 0 15000 0 0 8500-15000 0 0-8500z"]]},"6":{"t":3,"n":1,"f":[[{"d":1,"c":2,"m":[1,0,0,1,0,0]},{"d":2,"c":3,"m":[1,0,0,1,0,0],"n":"userContent_A"},{"d":4,"c":5,"m":[1,0,0,1,0,0]}]]},"7":{"t":3,"n":1,"f":[[{"d":1,"c":6,"m":[1,0,0,1,0,0],"n":"plan_5"}]]},"8":{"t":3,"n":1,"f":[[]]},"9":{"t":1,"b":[0,0,750,425],"d":[[[0,16711935,255],"m1856 3391q-49 36-76 169l-240 0 0 3399 520 0 0-357 1273 3 27 280 270 35 10 280 637 78q827 94 1774 176 829 39 1069-20 198-91 261-97 95-9 206 83 23 19 53 37l131 14 519 4 31 6 749 4q403 6 548 34l260 17 7 15q25 49 83 49 26 0 46-11l14 1q53 0 80-40l9-15 462 0 0 195 1720 0 0-161 180 8 70 3 290 14 297 16 228 23q27 47 84 47l5 0q21 10 50 10 146 0 208-30l67-3 10 0 260 43 157 0q219 39 476 54l319 0 0 746-15000 0 0-8500 15000 0 0 140-13755 0-31 2300 383-35q420-26 603 15l14 282q3 217-27 332-96 116-161 236-32 60-46 97l-64 4q-37 3-60 20z"],[[0,16776960,255],"m14054 6409 198-1 280 12q22 18 35 25l-854 44-42-25q-19-16-9-29l90-2 112-23q39-2 190-1zm-6714-3794q36-27 34-2-3 25-64 62-154 94-382 129-403 61-918-89-299-108-492-121-219-16-373 81-145 91-218 113l-177 27q-88 11-123 22-75 22-161 84-218 155-626 649-35 70-66 68-31-3 16-83 140-195 332-395 384-400 643-425l199-29q37-9 86-51 87-75 248-100 247-39 592 65 431 115 734 131 430 22 716-136zm-479 1490q-7 25-24 25l-91 1q-107 14-279 83-410 165-773 288-612 207-874 215-122 0-201 23l-102 40q-38 17-51-12-14-27 8-54l2-8q4-11 21-19 51-28 197-30 151-2 281-31l265-72q201-54 628-190 483-154 622-217 155-70 236-90 81-19 131 0 10 23 4 48z"],[[0,16711680,255],"m2060 6602 0 357-520 0 0-3399 240 0-13 80q-28 218-21 1413 7 1176 35 1548l279 1z"],[[0,10027008,255],"m12299 7569 0 161-1720 0 0-195 529 0 33 6 467 4 531 19 116 3 44 2z"]]},"10":{"t":3,"n":1,"f":[[{"d":1,"c":9,"m":[1,0,0,1,0,0]}]]},"11":{"t":3,"n":1,"f":[[{"d":1,"c":8,"m":[1,0,0,1,0,0],"n":"environmentMap"},{"d":3,"c":10,"m":[1,0,0,1,0,0],"n":"surfaceMap"}]]},"12":{"t":3,"n":1,"f":[[{"d":1,"c":7,"m":[1,0,0,1,0,0],"n":"graphic"},{"d":3,"c":11,"m":[1,0,0,1,0,0],"n":"physic"}]]}},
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
b23:{r2=false;
if(!this.camera){break b23;}
if(!this.camera.haveBlablaland()){break b23;}
r2=true;
}
b38:{t0=(!!r1.certified);
t1=t0;
s0=t0;
if(t1){break b38;}
s0=(!r2);
}
b62:{t2=!s0;
if(t2){break b62;}
t3=(r1.eventType==10);
t4=t3;
s0=t3;
if(t4){break b62;}
t5=(r1.eventType==21);
s0=t5;
}
b75:{if(!s0){break b75;}
r1.walker.landdingFx(r1.lastSpeed);
}
b90:{if(r1.eventType!=40){break b90;}
r1.walker.startWalkFx();
}
b105:{if(r1.eventType!=41){break b105;}
r1.walker.stopWalkFx();
}
b120:{if(r1.eventType!=50){break b120;}
r1.walker.startGrimpeFx();
}
b135:{if(r1.eventType!=51){break b135;}
r1.walker.stopGrimpeFx();
}
b153:{t6=(r1.eventType==60);
t7=!t6;
s0=t6;
if(t7){break b153;}
t8=(!!r1.walker.clientControled);
s0=t8;
}
b163:{if(!s0){break b163;}
r1.walker.startSwimFx();
}
b181:{t9=(r1.eventType==61);
t10=!t9;
s0=t9;
if(t10){break b181;}
t11=(!!r1.walker.clientControled);
s0=t11;
}
b191:{if(!s0){break b191;}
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
constructor(){super();this.transport=null}
onInitMap(){
this.camera.physic.addCloudTileColor(16776960);
this.dispatchEvent($.n(D.flash$events$Event,"onMapReady"));
return;
}
onStartMap(){
this.camera.addPreloadList(158);
this.camera.addPreloadList(277);
this.camera.addPreloadList(330);
super.onStartMap();
return;
}
onInteractivEvent(r1){let t0,t1,s0,t2;
b23:{t0=(r1.walker.interactiv==1010);
t1=!t0;
s0=t0;
if(t1){break b23;}
t2=(!!r1.walker.clientControled);
s0=t2;
}
b85:{if(!s0){break b85;}
r1.walker.interactiv=0;
r1.walker.speed.x=0;
r1.walker.speed.y=0;
r1.walker.position.x=110;
r1.walker.position.y=380;
r1.walker.onFloor=false;
this.camera.movePersoToMap(330);
}
return;
}
onFloorEvent(r1){let t0,t1,s0,t2,t3,t4,t5;
b20:{t0=(r1.newColor==16711680);
t1=!t0;
s0=t0;
if(t1){break b20;}
t2=(!!r1.walker.clientControled);
s0=t2;
}
b83:{if(!s0){break b83;}
r1.walker.interactiv=0;
r1.walker.speed.x=0;
r1.walker.speed.y=0;
r1.walker.position.x=237;
r1.walker.position.y=224;
r1.walker.onFloor=false;
this.camera.movePersoToMap(277);
}
b101:{t3=(r1.eventType<40);
t4=!t3;
s0=t3;
if(t4){break b101;}
t5=(!!r1.walker.clientControled);
s0=t5;
}
b133:{if(!s0){break b133;}
if(r1.newColor!=10027008){r1.walker.interactiv=0;
break b133;}
r1.walker.interactiv=1010;
}
super.onFloorEvent(r1);
return;
}
onOverLimitEvent(r1){let r2;
b21:{r2=false;
if(!this.camera){break b21;}
if(!this.camera.haveBlablaland()){break b21;}
r2=true;
}
b32:{if(r1.walker.clientControled){break b32;}
r2=false;
}
b89:{if(!r2){break b89;}
if(!(r1.walker.position.x<0)){if(!(r1.walker.position.x>=this.mapWidth)){break b89;}
r1.walker.position.x=0;
this.camera.movePersoToMap(158);
break b89;}
this.camera.teleportToRespawn();
}
return;
}
$ctor(){
super.$ctor();
this.mapWidth=750;
this.mapHeight=425;
this.horizonHeight=425;
this.lightEffect=false;
this.fogEffect=false;
this.skyLayer=false;
this.rainEffect=false;
return;
}
},0);
}})
